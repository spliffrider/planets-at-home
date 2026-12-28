"""Append one page of a blind sky field. Repeat python seed_queue.py 120 -20 to resume."""
import argparse
import csv
import hashlib
import io
import json
import math
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path
from urllib.error import HTTPError

from epochs import decode_epochs, ENDPOINT, PARAMETERS

DEST = Path(__file__).resolve().parents[1] / "planet-relay/data/survey.json"
TAP = "https://gea.esac.esa.int/tap-server/tap/sync"
PAGE_SIZE = 8


class UnexpectedProductPage(ValueError):
    """The public data service returned a web page instead of epoch data."""


class _ProductRedirect(urllib.request.HTTPRedirectHandler):
    """Allow a single public download handoff, never a login or another origin."""
    max_redirections = 1
    max_repeats = 1

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        target = urllib.parse.urlsplit(newurl)
        path = urllib.parse.unquote(target.path).lower()
        if (newurl == req.full_url or headers.get("Retry-After") is not None
                or target.scheme != "https" or target.netloc != urllib.parse.urlsplit(ENDPOINT).netloc
                or not path.startswith("/data-server/") or ".." in path.split("/")
                or any(word in path for word in ("login", "signin", "auth", "sso"))
                or "login" in urllib.parse.unquote_plus(target.query).lower()):
            return None
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(endpoint, params):
    url = endpoint + "?" + urllib.parse.urlencode(params)
    open_url = (urllib.request.build_opener(_ProductRedirect()).open
                if endpoint == ENDPOINT else urllib.request.urlopen)
    try:
        with open_url(url, timeout=300) as response:
            if endpoint == ENDPOINT and response.headers.get_content_type() == "text/html":
                raise UnexpectedProductPage("Expected public Gaia data, received HTML")
            body = response.read(8_000_001)
    except HTTPError as exc:
        exc.close()
        raise
    if len(body) > 8_000_000:
        raise ValueError("Unexpected archive response size")
    return body


def selection_query(ra, dec, after=None):
    if not (0 <= ra < 360 and -90 <= dec <= 90):
        raise ValueError("RA must be in [0, 360) and declination in [-90, 90] degrees")
    cursor = "" if after is None else f" AND source_id > {int(after)}"
    return f"""SELECT TOP {PAGE_SIZE} source_id FROM gaiadr4.gaia_source
WHERE 1=CONTAINS(POINT('ICRS',ra,dec),CIRCLE('ICRS',{float(ra)},{float(dec)},0.5))
AND phot_g_mean_mag BETWEEN 10 AND 15 AND phot_g_n_obs >= 600
AND phot_variable_best_class IS NULL{cursor} ORDER BY source_id"""


def select_page(query, after):
    response = fetch(TAP, dict(REQUEST="doQuery", LANG="ADQL", FORMAT="csv", QUERY=query))
    rows = csv.DictReader(io.StringIO(response.decode("utf-8-sig")), strict=True)
    if rows.fieldnames != ["source_id"]:
        raise ValueError("Unexpected Gaia source list header")
    ids = []
    previous = int(after or 0)
    for row in rows:
        sid = row["source_id"]
        if (None in row or not sid or not sid.isascii() or not sid.isdecimal() or sid.startswith("0")
                or not previous < int(sid) < 2**63 or len(ids) >= PAGE_SIZE):
            raise ValueError("Invalid or unordered Gaia source list")
        previous = int(sid)
        ids.append(sid)
    return ids


def read_visits(ids):
    blob = fetch(ENDPOINT, {**PARAMETERS, "ID": ",".join(ids)})
    with zipfile.ZipFile(io.BytesIO(blob)) as archive:
        member, = archive.namelist()
    stars = {sid: {} for sid in ids}
    for row in decode_epochs(blob, member):
        source = str(row["source_id"])
        if source not in stars:
            raise ValueError("Unexpected source in Gaia photometry")
        if (row["g_n_obs"] or 0) < 5:
            continue
        t, mag, snr = (row[key] for key in ("g_obs_time", "g_mag", "g_flux_over_error"))
        if any(v is None or not math.isfinite(v) for v in (t, mag, snr)) or snr <= 0:
            continue
        if row["transit_id"] in stars[source]:
            raise ValueError("Duplicate visit")
        stars[source][row["transit_id"]] = (t, mag, 2500/(math.log(10)*snr))
    return hashlib.sha256(blob).hexdigest(), stars


def append_page(data, ra, dec):
    # Legacy batches record only IDs sent to DataLink, including failed quality cuts.
    # Their requested list can be short after deduplication, so only trust explicit end markers.
    selection = selection_query(ra, dec)
    prior = [b for b in data["batches"] if b.get("selectionQuery", b["query"]) == selection]
    if any(b.get("complete") for b in prior):
        return None
    seen = {sid for b in prior for sid in b.get("selected", b["requested"])}
    after = max(seen, key=int, default=None)
    query = selection_query(ra, dec, after)
    selected = select_page(query, after)
    existing = {t["source"] for t in data["targets"]}
    requested = {sid for b in data["batches"] for sid in b["requested"]}
    ids = [sid for sid in selected if sid not in existing and sid not in requested]
    skipped = [dict(source=sid, reason="already_queued" if sid in existing else "already_requested")
               for sid in selected if sid in existing or sid in requested]
    digest, stars = read_visits(ids) if ids else (None, {})
    accepted = []
    for sid, observations in stars.items():
        visits = sorted(observations.values())
        if len(visits) < 50:
            skipped.append(dict(source=sid, reason="too_few_visits", visits=len(visits)))
            continue
        t0 = visits[0][0]
        rows = [[round(t-t0,7),round(m,6),round(err,3)] for t,m,err in visits]
        early = sum(day <= rows[-1][0]*2/3 for day,_,_ in rows)
        later = len(rows)-early
        if early < 30 or later < 12:
            reason = "too_few_early_visits" if early < 30 else "too_few_later_visits"
            skipped.append(dict(source=sid, reason=reason, early=early, later=later))
            continue
        accepted.append(dict(id=f"dr4-{sid}-v1", source=sid, batch=digest, epoch=t0, rows=rows))
    batch = dict(query=query, selectionQuery=selection, selected=selected, requested=ids,
                 archiveSha256=digest, accepted=[t["source"] for t in accepted], skipped=skipped,
                 complete=len(selected) < PAGE_SIZE)
    data["targets"].extend(accepted)
    data["batches"].append(batch)
    return batch


def save_catalog(path, original, data):
    # Avoid losing a different field imported while the archive requests were in flight.
    tmp = path.with_suffix(".tmp")
    stream = tmp.open("x", encoding="utf-8")
    try:
        with stream:
            if (path.read_bytes() if path.exists() else None) != original:
                raise RuntimeError("The survey catalog changed. Retry this page.")
            json.dump(data, stream, separators=(",", ":"), allow_nan=False)
            stream.write("\n")
        tmp.replace(path)
    except BaseException:
        tmp.unlink(missing_ok=True)
        raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ra", type=float)
    parser.add_argument("dec", type=float)
    args = parser.parse_args()
    original = DEST.read_bytes() if DEST.exists() else None
    data = json.loads(original) if original is not None else {"batches": [], "targets": []}
    if data.get("synthetic"):
        raise ValueError("Keep the demo separate. Start the field in a fresh checkout.")
    offline = DEST.with_name("blind-pilot.json")
    if not offline.exists():
        with offline.open("x", encoding="utf-8") as stream:
            json.dump({"manifestSha256": "", "scoreSha256": "", "entries": []}, stream)
    batch = append_page(data, args.ra, args.dec)
    if batch is None:
        print("This field selection is already complete.")
        return
    save_catalog(DEST, original, data)
    print(f"Page selected {len(batch['selected'])} sources, added {len(batch['accepted'])}, "
          f"skipped {len(batch['skipped'])}. Survey catalog contains {len(data['targets'])} packets.")
    print("Field selection complete." if batch["complete"] else "Repeat the same command for the next page.")


if __name__ == "__main__":
    main()
