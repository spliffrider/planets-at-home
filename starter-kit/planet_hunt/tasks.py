"""Versioned worklist of public TESS-Gaia Light Curves (TGLC) products."""
import csv
import hashlib
from importlib.resources import files
from io import BytesIO

from astropy.io import fits

from .archive import BUCKET, get
from .curves import prepare


def worklist():
    with files("planet_hunt").joinpath("worklist.csv").open(encoding="utf-8") as stream:
        return {f"PH1-{row['tic']}": row for row in csv.DictReader(stream)}


def product(row, stage):
    sector, cam, ccd = (int(row[stage + suffix]) for suffix in ("", "_camera", "_ccd"))
    sid = row["gaia_dr3"]
    if (not sid.isdecimal() or not 1 <= sector <= 55 or not 1 <= cam <= 4
            or not 1 <= ccd <= 4):
        raise ValueError("Invalid archive identifier.")
    slug = "00" + sid[:14]
    folder = "/".join(slug[i:i+4] for i in range(0, 16, 4))
    chip = f"cam{cam}-ccd{ccd}"
    filename = f"hlsp_tglc_tess_ffi_gaiaid-{sid}-s{sector:04d}-{chip}_tess_v1_llc.fits"
    return f"{BUCKET}mast/hlsp/tglc/s{sector:04d}/{chip}/{folder}/{filename}"


def observe(row, stage):
    url = product(row, stage)
    data = get(url, 4 * 1024**2)
    if not data.startswith(b"SIMPLE  ="):
        raise ValueError("Expected a TGLC FITS product.")
    with fits.open(BytesIO(data), memmap=False) as hdus:
        head, table, time = hdus[0].header, hdus[1].data, hdus[1].header
        sector = int(row[stage])
        if (head["TELESCOP"] != "TESS" or int(head["SECTOR"]) != sector
                or str(head["GAIADR3"]) != row["gaia_dr3"] or str(head["TICID"]) != row["tic"]):
            raise ValueError("TGLC identity does not match the worklist.")
        if (head["TIMESYS"] != "TDB" or time["BJDREFI"] != 2457000
                or time.get("BJDREFF", 0) != 0 or time["TIMEUNIT"] != "d"):
            raise ValueError("Incompatible TGLC time reference.")
        good = (table["TESS_flags"] == 0) & (table["TGLC_flags"] == 0)
        meta = dict(tic=int(row["tic"]), sector=sector, gaia_dr3=row["gaia_dr3"],
                    sha256=hashlib.sha256(data).hexdigest(), url=url, rows=len(table),
                    ra_deg=float(head["RA_OBJ"]), dec_deg=float(head["DEC_OBJ"]))
        return prepare(table["time"][good], table["cal_aper_flux"][good], meta,
                       expected_seconds=1800 if sector <= 26 else 600)
