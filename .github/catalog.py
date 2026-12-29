"""Build the public profile and the Pages fallback from one public snapshot."""

import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

owner = "nhanlt2007"
site = f"https://{owner}.github.io/{owner}/"
docs = Path("docs")
catalog = json.loads((docs / "collection.json").read_text())


def public_repos(pages):
    repos = {}
    for page in pages:
        for r in page:
            name = r["name"]
            if (
                r["owner"]["login"] != owner
                or r.get("private") is not False
                or r.get("visibility") != "public"
                or name == owner
                or not re.fullmatch(r"[A-Za-z0-9_.-]+", name)
                or name in (".", "..")
            ):
                continue
            repos[name] = {
                "name": name,
                "language": r.get("language"),
                "topics": r.get("topics", []),
                "description": r.get("description"),
                "pushed_at": r.get("pushed_at") or "",
            }
    if not repos and not any(
        r.get("name") == owner
        and r["owner"]["login"] == owner
        and r.get("private") is False
        and r.get("visibility") == "public"
        for page in pages
        for r in page
    ):
        raise ValueError("Empty public directory, preserving snapshot")
    return sorted(repos.values(), key=lambda r: r["pushed_at"], reverse=True)


def plain(text):
    # Keep API values inside a single cell. No user-supplied Markdown or HTML.
    text = " ".join(text.split())
    return "".join(f"&#{ord(ch)};" if ch in "|[]!\\<>*_&`~" else ch for ch in text)


def directory(repos):
    process = subprocess.run(
        ["node", ".github/build-directory.mjs"],
        input=json.dumps(repos),
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(process.stdout)


def gallery(repos, output=None):
    expected = set()
    lines = [
        '<img width="100%" src="./docs/headings/projects.105d2b5bcd.svg" alt="Projects &amp; experiments">',
        "",
        "[**Choose featured projects**](https://nhanlt2007.github.io/nhanlt2007/projects.html?v=en1#choose) &nbsp; · &nbsp; [Edit pins on GitHub](https://github.com/nhanlt2007/nhanlt2007/edit/main/docs/pins.json) &nbsp; · &nbsp; ✦ Featured",
        "",
        "| Project | What to explore |",
        "|:--|:--|",
    ]
    for item in directory(repos):
        key, title, summary = item["name"], item["title"], item["summary"]
        key_tag = "lab-" + key[1:] if item["lab"] else "repo-" + key
        if not re.fullmatch(r"[A-Za-z0-9_.-]+", key_tag):
            raise ValueError("Invalid project name")
        fingerprint = hashlib.sha256(item["art"].encode()).hexdigest()[:10]
        filename = f"{key_tag}.{fingerprint}.svg"
        if output is not None:
            expected.add(filename)
            (output / filename).write_text(item["art"])
        url = site + item["link"][2:] if item["lab"] else item["source"]
        summary = (
            summary if len(summary) <= 114 else summary[:110].rsplit(" ", 1)[0] + "…"
        )
        mark = " ✦" if item["pinned"] else ""
        demo = (
            f" · [Demo]({item['link']})"
            if item["link"].startswith("https://nhanlt2007.github.io/")
            else ""
        )
        icon = f'<img width="29" height="29" align="middle" src="./docs/icons/{filename}" alt="">'
        lines.append(
            f"| {icon} [{plain(title)}]({url}){mark} | {plain(summary)}{demo} |"
        )
    if output is not None:
        for path in output.glob("*.svg"):
            if path.name not in expected and path.name.startswith(("repo-", "lab-")):
                path.unlink()
    return "\n".join(lines) + "\n"


def update(scene, repos):
    if not re.fullmatch(
        r"(?:christmas-|fireworks-)?(?:night|morning|day|afternoon|sunset|dawn)(?:-(?:[01][0-9]|2[0-3]))?\.gif",
        scene,
    ):
        raise ValueError("Unexpected scene")
    if not (docs / "sky" / scene).is_file():
        raise ValueError("Missing animation")
    path = Path("README.md")
    text = path.read_text()
    before, marker, rest = text.partition("<!-- repos:start -->")
    _, end, after = rest.partition("<!-- repos:end -->")
    if not marker or not end or text.count('src="./docs/sky/') != 1:
        raise ValueError("Missing profile markers")
    before = re.sub(
        r'src="\./docs/sky/[^"]+\.gif"', f'src="./docs/sky/{scene}"', before
    )
    if repos is not None:
        (docs / "icons").mkdir(exist_ok=True)
        section = gallery(repos, docs / "icons")
        (docs / "repos.json").write_text(
            json.dumps(repos, indent=2, ensure_ascii=False) + "\n"
        )
        text = before + marker + "\n\n" + section + "\n" + end + after
    else:
        text = before + marker + rest
    path.write_text(text)


if __name__ == "__main__":
    update(
        sys.argv[1],
        None if "--sky-only" in sys.argv else public_repos(json.load(sys.stdin)),
    )
