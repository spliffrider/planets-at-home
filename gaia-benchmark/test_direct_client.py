"""Check the downloadable Gaia client without claiming a star or using the network."""
import hashlib
from pathlib import Path
import runpy
import tempfile
import unittest
import zipfile


BENCHMARK = Path(__file__).resolve().parent
SITE = BENCHMARK.parent / "mission-control"
PUBLIC = SITE / "public"
ARCHIVE = PUBLIC / "gaia-search.zip"


class DirectClientTests(unittest.TestCase):
    def test_published_bytes_match_rebuild(self):
        builder = runpy.run_path(str(SITE / "scripts" / "build-client.py"))
        self.assertEqual(hashlib.sha256(ARCHIVE.read_bytes()).digest(),
                         hashlib.sha256(builder["build_client"]()).digest(),
                         "Run python mission-control/scripts/build-client.py")

    def test_only_regular_client_files_extract_and_match_sources(self):
        sources = {f"client/{name}.py": BENCHMARK / f"{name}.py"
                   for name in ("epochs", "hunt", "mission", "screen", "seed_queue")}
        sources["client/name-policy.json"] = PUBLIC / "name-policy.json"
        with tempfile.TemporaryDirectory() as tmp, zipfile.ZipFile(ARCHIVE) as archive:
            # Validate every path, including duplicates, before extracting anything.
            self.assertEqual(archive.namelist(), sorted(sources))
            for entry in archive.infolist():
                self.assertEqual(entry.create_system, 3)
                self.assertEqual(entry.external_attr, 0o100644 << 16)
                self.assertEqual(entry.compress_type, zipfile.ZIP_STORED)
            archive.extractall(tmp)
            for name, source in sources.items():
                expected = source.read_text(encoding="utf-8").encode("utf-8")
                self.assertEqual((Path(tmp) / name).read_bytes(), expected, name)
            # The extracted client must find the bundled policy without a checkout.
            mission = runpy.run_path(str(Path(tmp) / "client" / "mission.py"))
            mission["check_credit"]("StarWatcher")

    def test_join_page_displays_current_digest(self):
        digest = hashlib.sha256(ARCHIVE.read_bytes()).hexdigest()
        self.assertIn(digest, (PUBLIC / "join.html").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
