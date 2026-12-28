"""Refresh the profile list using only names of public repositories owned by Nhân."""
import json
from pathlib import Path
import re
import sys

owner = "nhanlt2007"
pages = json.load(sys.stdin)
names = sorted({
    r["name"] for page in pages for r in page
    if r["owner"]["login"] == owner and r["visibility"] == "public" and not r["private"]
    and r["name"] != owner and re.fullmatch(r"[A-Za-z0-9_.-]+", r["name"])
}, key=str.casefold)
if not names:
    raise SystemExit("Empty repository list. Keeping the existing catalog.")
links = [f"- [`{name}`](https://github.com/{owner}/{name})" for name in names]
readme = Path("README.md")
before, marker, rest = readme.read_text().partition("<!-- repos:start -->")
_, end, after = rest.partition("<!-- repos:end -->")
if not marker or not end:
    raise SystemExit("Missing catalog markers")
readme.write_text(before + marker + "\n\n" + "\n".join(links) + "\n\n" + end + after)
