"""Build the profile's public language chart using GitHub's Linguist byte counts."""
import html
import json
import math
import os
import urllib.request
from collections import Counter
from pathlib import Path

OWNER = "nhanlt2007"


def api(path):
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "nhanlt2007/profile"}
    if os.environ.get("GH_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["GH_TOKEN"]
    req = urllib.request.Request("https://api.github.com/" + path, headers=headers)
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.load(r)


def public_data():
    user = api(f"users/{OWNER}")
    totals = Counter()
    count = 0
    for page in range(1, 101):
        repos = api(f"users/{OWNER}/repos?type=owner&per_page=100&page={page}")
        for repo in repos:
            if repo["fork"] or repo["private"] or repo["owner"]["login"] != OWNER:
                continue
            totals.update(api(f'repos/{repo["full_name"]}/languages'))
            count += 1
        if len(repos) < 100:
            break
    return totals, count, user["public_gists"]


def render(totals, count, ngists):
    items = totals.most_common()
    if len(items) > 4:
        items = items[:3] + [("Other", sum(n for _, n in items[3:]))]
    total = sum(totals.values()) or 1
    colors = ["#f58a67", "#ffdb91", "#e68fa9", "#ffcf71"]
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 268" width="1040" height="268" role="img">',
             '<title>Language share by bytes in original public repositories</title>',
             '<rect width="1040" height="268" rx="18" fill="#191617"/>',
             '<style>text{font-family:Arial,sans-serif}.ring{transform-origin:146px 134px;animation:turn 1.4s ease-out}@keyframes turn{from{transform:rotate(-80deg);opacity:.3}to{transform:rotate(0deg);opacity:1}}@media(prefers-reduced-motion:reduce){.ring{animation:none}}</style>']

    def text(x,y,content,size=22,color="#f8eadf",weight=500,anchor="start"):
        parts.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{color}">{html.escape(str(content))}</text>')

    for i in range(72):
        a = i*math.pi/36
        r = 111 if i%6==0 else 108
        parts.append(f'<path d="M{146+104*math.cos(a):.1f} {134+104*math.sin(a):.1f} L{146+r*math.cos(a):.1f} {134+r*math.sin(a):.1f}" stroke="#917665" stroke-width="1.5"/>')
    start = 0
    parts.append('<g class="ring">')
    for (name,n),color in zip(items,colors):
        a = n/total*2*math.pi*82
        gap = min(a*.06,5) if len(items)>1 else 0
        parts.append(f'<circle cx="146" cy="134" r="82" stroke="{color}" stroke-width="28" fill="none" stroke-dasharray="{a-gap:.2f} 520" stroke-dashoffset="{-start:.2f}" transform="rotate(-90 146 134)"/>')
        start += a
    parts.append('</g>')
    text(146,142,len(totals),47,"#fff4dc",700,"middle")
    text(146,169,"languages",17,"#c6b5a4",500,"middle")
    text(297,54,"Code by language",28,"#f6e7ce",700)
    for i,((name,n),color) in enumerate(zip(items,colors)):
        y=93+i*31 if len(items)>2 else 115+i*49
        parts.append(f'<circle cx="306" cy="{y-7}" r="7" fill="{color}"/>')
        text(326,y,name[:23],22)
        text(614,y,f"{100*n/total:.1f}%",22,color,700,"end")
    text(297,232,"Share of code bytes · GitHub Linguist",17,"#c6b5a4")
    parts.append('<path d="M660 38V230" stroke="#463a33" stroke-width="2"/>')
    text(705,54,"Public work",28,"#f6e7ce",700)
    text(705,130,count,46,"#ffae95",700)
    text(789,127,"Original repos",22)
    text(705,201,ngists,46,"#ffdb91",700)
    text(789,198,"Public gists",22)
    return ''.join(parts)+'</svg>'


if __name__ == "__main__":
    Path("languages.svg").write_text(render(*public_data()),encoding="utf-8")
