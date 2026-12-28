import unittest
import xml.etree.ElementTree as ET
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import catalog


def repo(name, **attrs):
    return dict(
        {
            "name": name,
            "private": False,
            "visibility": "public",
            "owner": {"login": catalog.owner},
        },
        **attrs,
    )


class ProfileTests(unittest.TestCase):
    def test_all_pages_and_labs(self):
        pages = [[repo(f"demo-{i}") for i in range(100)], [repo("demo-101")]]
        rows = catalog.public_repos(pages)
        gallery = catalog.gallery(rows)
        self.assertEqual(gallery.count("<img "), 103)
        self.assertIn("/demo-101)", gallery)
        self.assertIn("/#shift)", gallery)

    def test_fail_closed(self):
        with self.assertRaises(ValueError):
            catalog.public_repos(
                [
                    [
                        repo("secret", private=True),
                        repo("internal", visibility="internal"),
                        repo("foreign", owner={"login": "other"}),
                        repo("../bad"),
                        repo(".."),
                        repo(catalog.owner),
                    ]
                ]
            )

    def test_pins_and_new_repos(self):
        rows = catalog.public_repos(
            [
                [
                    repo("new", pushed_at="2026"),
                    repo("manual"),
                    repo("other", topics=["featured"]),
                ]
            ]
        )
        with patch.object(catalog, "pins", ["manual", "gone", "manual"]):
            gallery = catalog.gallery(rows)
        self.assertNotIn("gone", gallery)
        self.assertEqual(gallery.count("/manual)"), 1)
        self.assertLess(gallery.index("/manual)"), gallery.index("/other)"))
        self.assertLess(gallery.index("/other)"), gallery.index("/new)"))

    def test_scene_urls_are_distinct_and_keep_the_gallery(self):
        template = Path("README.md").read_text()
        with TemporaryDirectory() as tmp:
            readme = Path(tmp) / "README.md"
            readme.write_text(template)
            with patch.object(catalog, "Path", return_value=readme):
                for scene in Path("docs/sky").glob("*.gif"):
                    catalog.update(scene.name, None)
                    text = readme.read_text()
                    self.assertIn(f'src="./docs/sky/{scene.name}"', text)
                    self.assertEqual(
                        text.split("<!-- repos:start -->")[1],
                        template.split("<!-- repos:start -->")[1],
                    )
                    self.assertIn('src="./atlas.gif"', text.split("<details>")[0])
                    self.assertIn('src="./loss.gif"', text.split("<details>")[0])

    def test_cover_text_and_paths(self):
        self.assertEqual(catalog.plain("a|<b>"), "a&#124;&#60;b&#62;")
        for k in catalog.catalog:
            ET.parse(catalog.docs / "themes" / (catalog.catalog[k][7] + ".svg"))
        with self.assertRaises(ValueError):
            catalog.update("../README.md", None)


if __name__ == "__main__":
    unittest.main()
