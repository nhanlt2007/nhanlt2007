"""Build the public profile and the Pages fallback from one public snapshot."""

import html
import json
import re
import sys
from pathlib import Path

owner = "nhanlt2007"
profile = f"https://github.com/{owner}"
site = f"https://{owner}.github.io/{owner}/"
docs = Path("docs")
catalog = json.loads((docs / "collection.json").read_text())
pins = json.loads((docs / "pins.json").read_text())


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
    if not repos:
        raise ValueError("Empty public directory, preserving snapshot")
    return sorted(repos.values(), key=lambda r: r["pushed_at"], reverse=True)


def plain(text):
    # Keep API values inside a single cell. No user-supplied Markdown or HTML.
    text = " ".join(text.split())
    return "".join(f"&#{ord(ch)};" if ch in "|[]!\\<>*_&`~" else ch for ch in text)


def gallery(repos):
    by_name = {r["name"]: r for r in repos}
    keys = [*by_name, *[k for k in catalog if k.startswith("@")]]
    selected = list(dict.fromkeys(k for k in pins if k in keys))
    for k in by_name:
        if "featured" in by_name[k]["topics"] and k not in selected:
            selected.append(k)
    lines = [
        "## Dự án & thí nghiệm",
        "",
        "✦ Mục nổi bật &nbsp; · &nbsp; [Tất cả kho công khai ↗](https://github.com/nhanlt2007?tab=repositories)",
        "",
        "| Dự án | Khám phá |",
        "|:--|:--|",
    ]
    for key in selected + [k for k in keys if k not in selected]:
        entry = catalog.get(key)
        title = entry[0] if entry else key
        url = site + entry[4][2:] if key.startswith("@") else profile + "/" + key
        if entry:
            summary = entry[8]
            theme = entry[7]
        else:
            r = by_name[key]
            summary = (
                r["description"]
                or " · ".join(filter(None, [r["language"], *r["topics"]]))
                or "GitHub"
            )
            theme = "systems"
        summary = (
            summary if len(summary) <= 114 else summary[:110].rsplit(" ", 1)[0] + "…"
        )
        mark = " ✦" if key in selected else ""
        demo = (
            f" · [Demo]({entry[4]})"
            if entry and entry[4] and entry[4].startswith("https://nhanlt2007.")
            else ""
        )
        icon = f'<img width="32" height="32" align="middle" src="./docs/themes/{theme}.svg" alt="">'
        lines.append(
            f"| {icon} **[{html.escape(title)}]({url})**{mark} | {plain(summary)}{demo} |"
        )
    return "\n".join(lines) + "\n"


def update(scene, repos):
    if not re.fullmatch(
        r"(?:christmas-|fireworks-)?(?:night|morning|day|afternoon|sunset|dawn)\.gif",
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
        (docs / "repos.json").write_text(
            json.dumps(repos, indent=2, ensure_ascii=False) + "\n"
        )
        text = before + marker + "\n\n" + gallery(repos) + "\n" + end + after
    else:
        text = before + marker + rest
    path.write_text(text)


if __name__ == "__main__":
    update(
        sys.argv[1],
        None if "--sky-only" in sys.argv else public_repos(json.load(sys.stdin)),
    )
