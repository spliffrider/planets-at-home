"""Opt-in public TESS downloads. No uploads, credentials or background jobs."""
import hashlib
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlencode
from urllib.request import urlopen
from xml.etree import ElementTree

from .curves import read_spoc

BUCKET = "https://stpubdata.s3.amazonaws.com/"
WASP4 = 402026209
# The tutorial uses two fixed public SPOC releases. Fail closed if bytes change.
TUTORIAL = {
    28: ("tess2020212050318-s0028-0000000402026209-0190-s_lc.fits",
         "38d6cc7826e61450ddb7c1f9330d398c6910a11d2647fc6bf529aea0ea731fc4"),
    29: ("tess2020238165205-s0029-0000000402026209-0193-s_lc.fits",
         "96b0306bd6ffdc043882633da1a21d0d9f425d13eacda32cb0dd86cf0662fc53"),
}


def get(url, limit):
    with urlopen(url, timeout=60) as response:
        payload = response.read(limit + 1)
    if len(payload) > limit:
        raise ValueError("Archive response exceeded the size limit.")
    return payload


def locate(tic, sector):
    if not (1 <= tic < 10**16 and 1 <= sector <= 9999):
        raise ValueError("Expected a numeric TIC ID and a positive sector number.")
    number = f"{tic:016d}"
    parts = "/".join(number[i:i+4] for i in range(0, 16, 4))
    prefix = f"tess/public/tid/s{sector:04d}/{parts}/"
    if tic == WASP4 and sector in TUTORIAL:
        name, digest = TUTORIAL[sector]
        return BUCKET + prefix + name, digest
    query = urlencode({"list-type": 2, "prefix": prefix, "max-keys": 100})
    xml = ElementTree.fromstring(get(BUCKET + "?" + query, 256_000))
    if xml.findtext("{*}IsTruncated") != "false":
        raise ValueError("Ambiguous archive listing. Choose a product manually in MAST.")
    pattern = re.compile(re.escape(prefix) + rf"tess\d+-s{sector:04d}-{number}-\d+-s_lc\.fits")
    keys = [k.text for k in xml.findall(".//{*}Key") if pattern.fullmatch(k.text or "")]
    if len(keys) != 1:
        raise ValueError(f"TIC {tic} sector {sector} has {len(keys)} matching files. "
                         "Choose a 120-second SPOC product in MAST or try a different sector.")
    return BUCKET + keys[0], None


def fetch(tic, sector, directory):
    path = Path(directory) / f"tic-{tic}-s{sector:04d}.fits"
    if path.exists() or path.is_symlink():
        raise FileExistsError(f"{path.name} already exists. Reuse it or choose another folder.")
    url, expected = locate(tic, sector)
    payload = get(url, 64 * 1024**2)
    if not payload.startswith(b"SIMPLE  ="):
        raise ValueError("Archive did not return a FITS file.")
    digest = hashlib.sha256(payload).hexdigest()
    if expected and digest != expected:
        raise ValueError("Tutorial file differs from its pinned SHA-256. Check the release.")
    with TemporaryDirectory() as temp:
        probe = Path(temp) / "product.fits"
        probe.write_bytes(payload)
        meta = read_spoc(probe).source
        if meta["tic"] != tic or meta["sector"] != sector:
            raise ValueError("Downloaded header disagrees with the request.")
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("xb") as output:
        output.write(payload)
    return path, url, digest
