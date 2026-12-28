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
        self.assertEqual(gallery.count("docs/icons/"), 103)
        self.assertIn("/demo-101)", gallery)
        self.assertIn("/#shift)", gallery)

    def test_new_repos_share_the_same_layout_and_remove_stale_icons(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            extras = [
                repo("signal", description="Theo dõi bằng thị giác máy tính"),
                repo("draft", topics=["rag"]),
                repo("novel", language="Rust"),
                repo("untitled"),
            ]
            for n in [2, 3, 4]:
                rows = catalog.public_repos(
                    [[repo(f"original-{i}") for i in range(6)] + extras[:n]]
                )
                markdown = catalog.gallery(rows, folder)
                self.assertEqual(markdown.count('width="29" height="29"'), 8 + n)
                self.assertEqual(len(list(folder.glob("*.svg"))), 8 + n)
                for r in extras[:n]:
                    icon = next(folder.glob("repo-" + r["name"] + ".*.svg"))
                    ET.parse(icon)
                    self.assertIn(icon.name, markdown)
                    self.assertIn(
                        "https://github.com/nhanlt2007/" + r["name"], markdown
                    )
            self.assertEqual(
                [r["theme"] for r in catalog.directory(extras) if not r["lab"]],
                ["vision", "search", "systems", "sky"],
            )
            prior = next(folder.glob("repo-untitled.*.svg")).read_bytes()
            catalog.gallery(
                [repo("untitled"), repo("draft", topics=["profile-hidden"])], folder
            )
            self.assertEqual(
                prior, next(folder.glob("repo-untitled.*.svg")).read_bytes()
            )
            self.assertFalse(any(folder.glob("repo-draft.*.svg")))
            self.assertFalse(any(folder.glob("repo-signal.*.svg")))

    def test_profile_alone_is_a_valid_empty_public_project_list(self):
        self.assertEqual(
            catalog.public_repos(
                [[repo(catalog.owner), repo("private", private=True)]]
            ),
            [],
        )
        with self.assertRaises(ValueError):
            catalog.public_repos([[]])

    def test_english_gallery_with_new_projects(self):
        rows = catalog.public_repos(
            [
                [
                    repo("street", language="Python", description="Thị giác máy tính"),
                    repo("model", description="A classifier for documents."),
                ]
            ]
        )
        result = catalog.gallery(rows)
        self.assertIn("Choose featured projects", result)
        self.assertIn("projects.html?v=en1#choose", result)
        self.assertIn("Computer vision · Python", result)
        self.assertNotIn("Thị giác", result)
        self.assertIn("A classifier for documents.", result)
        self.assertIn("/street)", result)

    def test_icon_url_changes_with_topic(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp)
            catalog.gallery([repo("sample", topics=["vision"])], folder)
            old = next(folder.glob("repo-sample.*.svg"))
            gallery = catalog.gallery([repo("sample", topics=["finance"])], folder)
            self.assertFalse(old.exists())
            self.assertIn(next(folder.glob("repo-sample.*.svg")).name, gallery)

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
                        repo(catalog.owner, private=True),
                    ]
                ]
            )

    def test_pins_and_new_repos(self):
        rows = catalog.public_repos(
            [
                [
                    repo("new", pushed_at="2026"),
                    repo("manual", topics=["featured"]),
                    repo("other", topics=["featured"]),
                ]
            ]
        )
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
            ET.parse(catalog.docs / "themes" / (catalog.catalog[k]["theme"] + ".svg"))
        with self.assertRaises(ValueError):
            catalog.update("../README.md", None)


if __name__ == "__main__":
    unittest.main()
