"""Run python mission-control/scripts/build-client.py from the repository root.

Copy the printed SHA-256 to mission-control/public/join.html after rebuilding.
"""
import hashlib
import io
from pathlib import Path
import zipfile


SITE = Path(__file__).resolve().parents[1]
BENCHMARK = SITE.parent / "gaia-benchmark"
PUBLIC = SITE / "public"
ARCHIVE = PUBLIC / "gaia-search.zip"
SOURCES = (
    BENCHMARK / "epochs.py",
    BENCHMARK / "hunt.py",
    BENCHMARK / "mission.py",
    PUBLIC / "name-policy.json",
    BENCHMARK / "screen.py",
    BENCHMARK / "seed_queue.py",
)


def build_client():
    # Store these small files uncompressed so zlib versions cannot change the digest.
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        for source in SOURCES:
            if source.resolve(strict=True) != source or not source.is_file():
                raise ValueError(f"Expected a regular file without symlinks: {source}")
            entry = zipfile.ZipInfo(f"client/{source.name}", date_time=(2026, 1, 1, 0, 0, 0))
            entry.create_system = 3  # Unix file modes, including when built on Windows.
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, source.read_text(encoding="utf-8").encode("utf-8"))
    return output.getvalue()


if __name__ == "__main__":
    data = build_client()
    if ARCHIVE.is_symlink():
        raise ValueError(f"Refusing to overwrite a symlink: {ARCHIVE}")
    ARCHIVE.write_bytes(data)
    print(f"{ARCHIVE.name}  {len(data)} bytes  SHA-256 {hashlib.sha256(data).hexdigest()}")
