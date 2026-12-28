import { directory, symbol, glyph } from "./directory.mjs?v=en1";
const templates = new Map();
const icons = new Map();
function picture(node, p) {
  if (node.id !== "art") {
    node.src =
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(glyph(p));
    return;
  }
  const theme = p.theme;
  const key = p.name + "/" + theme;
  if (!icons.has(key)) {
    if (!templates.has(theme))
      templates.set(
        theme,
        theme === "sky"
          ? Promise.resolve("")
          : fetch("themes/" + theme + ".svg")
              .then((r) => {
                if (!r.ok) throw Error("Missing visual");
                return r.text();
              })
              .catch(() => ""),
      );
    icons.set(
      key,
      templates
        .get(theme)
        .then(
          (raw) =>
            "data:image/svg+xml;charset=utf-8," +
            encodeURIComponent(symbol(p.name, raw)),
        ),
    );
  }
  node.dataset.project = key;
  icons.get(key).then((src) => {
    if (node.dataset.project === key) node.src = src;
  });
}
const $ = (id) => document.getElementById(id);
const owner = "nhanlt2007",
  gh = "https://github.com/" + owner + "/";
const key = "profile.picks.v1",
  params = new URLSearchParams(location.search);
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
function tick() {
  $("hour").textContent = "Saigon " + clock.format(new Date());
}
tick();
setInterval(tick, 15000);
const fold = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d");
const pad = (i) => String(i).padStart(2, "0");
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function button(text, fn, cls) {
  const b = el("button", text, cls);
  b.onclick = fn;
  return b;
}
function read(path) {
  return fetch(path, {
    credentials: "omit",
    cache: "no-cache",
    signal: AbortSignal.timeout(12000),
  }).then((r) => {
    if (!r.ok) throw Error("Cannot load directory");
    return r.json();
  });
}
async function publicRepos() {
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await read(
      "https://api.github.com/users/" +
        owner +
        "/repos?type=owner&sort=pushed&per_page=100&page=" +
        page,
    );
    if (!Array.isArray(batch)) throw Error("Invalid list");
    all.push(
      ...batch.filter(
        (r) =>
          r.owner?.login === owner &&
          r.private === false &&
          r.visibility === "public",
      ),
    );
    if (batch.length < 100) return all;
  }
}
let collection = {},
  pins = [],
  records = [],
  visible = [],
  selected = [],
  current = params.get("project"),
  custom = null,
  category = "",
  editing = false;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(saved)) custom = saved;
} catch {}
if (params.has("pick")) custom = params.getAll("pick");
function populate(rows) {
  const base = directory(rows, collection, pins);
  const all = new Map(base.map((p) => [p.name, p]));
  const priority = custom ?? base.filter((p) => p.pinned).map((p) => p.name);
  selected = [...new Set(priority.filter((k) => all.has(k)))];
  records = [
    ...selected.map((k) => all.get(k)),
    ...[...all.values()].filter((p) => !selected.includes(p.name)),
  ];
  if (!records.some((r) => r.field === category)) category = "";
  filters();
  draw();
  chips();
}
function show(name, move = false) {
  const p = visible.find((r) => r.name === name) || visible[0];
  $("prev").disabled = $("next").disabled = visible.length < 2;
  if (!p) {
    $("field").textContent = "Directory";
    $("title").textContent = "No matches";
    $("intro").textContent = "Try a different topic or search term.";
    $("number").textContent = "0 / 0";
    $("art").hidden =
      $("open").hidden =
      $("preview").hidden =
      $("code").hidden =
        true;
    return;
  }
  $("open").hidden = $("art").hidden = false;
  current = p.name;
  const i = visible.indexOf(p);
  const track = $("rail");
  for (const [j, item] of Array.from(track.children).entries()) {
    item.setAttribute("aria-pressed", String(i === j));
  }
  const item = track.children[i];
  if (item) {
    const a = item.getBoundingClientRect(),
      b = track.getBoundingClientRect();
    if (a.left < b.left || a.right > b.right)
      track.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }
  $("title").textContent = p.title;
  $("title").classList.toggle("long", p.title.length > 14);
  const art = $("art");
  const media = art.parentElement;
  const animated =
    /^[a-z0-9_-]+\.gif$/i.test(p.preview || "") &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;
  media.classList.toggle("animated", animated);
  art.onerror = null;
  if (animated) {
    art.dataset.project = p.name + "/demo";
    art.onerror = () => {
      art.onerror = null;
      media.classList.remove("animated");
      picture(art, p);
    };
    art.src = "showcase/" + p.preview;
  } else picture(art, p);
  $("number").textContent = pad(i + 1) + " / " + pad(visible.length);
  $("field").textContent = (selected.includes(current) ? "✦ " : "") + p.field;
  $("intro").textContent = p.info;
  $("open").href = p.link;
  $("open").textContent = (p.label || "GitHub") + " ↗";
  $("code").hidden = p.link === p.source;
  $("code").href = p.source;
  $("preview").hidden = !p.preview;
  $("preview").onclick = !p.preview
    ? null
    : () => {
        $("caption").textContent = p.title;
        $("mediaError").hidden = true;
        $("screen").hidden = false;
        $("screen").onerror = () => {
          $("mediaError").hidden = false;
          $("screen").hidden = true;
        };
        $("screen").src = p.preview.startsWith("https:")
          ? p.preview
          : "showcase/" + p.preview;
        $("viewer").showModal();
      };
  const step = (d) =>
    show(visible[(i + d + visible.length) % visible.length].name, true);
  $("prev").onclick = () => step(-1);
  $("next").onclick = () => step(1);
  if (move) {
    const u = new URL(location.href);
    u.searchParams.set("project", current);
    u.hash = "featured";
    history.replaceState(null, "", u);
    $("featured").scrollIntoView({ block: "nearest" });
  }
}
function draw() {
  const q = fold($("search").value.trim());
  const results = records.filter(
    (p) =>
      (!category || category === p.field) &&
      fold(
        [
          p.name,
          p.title,
          p.info,
          p.field,
          p.tools,
          p.topics,
          p.description,
          p.language,
        ].join(" "),
      ).includes(q),
  );
  visible = results;
  $("rail").replaceChildren(
    ...results.map((project, i) => {
      const b = button(null, () => show(project.name, true));
      const img = el("img");
      img.alt = "";
      picture(img, project);
      b.append(img, el("span", pad(i + 1) + "  " + project.title));
      b.title = project.title;
      return b;
    }),
  );
  $("rail").hidden = !results.length;
  show(current);
  $("count").textContent = results.length;
  $("list").replaceChildren(
    ...results.map((p) => {
      const row = el("article"),
        picked = selected.includes(p.name);
      const star = button(
        editing ? (picked ? "☑" : "☐") : picked ? "✦" : "＋",
        () => toggle(p.name),
        "pin",
      );
      star.setAttribute("aria-pressed", String(picked));
      star.setAttribute("aria-label", (picked ? "Unpin " : "Pin ") + p.title);
      const art = el("img");
      picture(art, p);
      art.alt = "";
      const body = el("div"),
        title = button(p.title, () => show(p.name, true), "name");
      title.setAttribute("aria-label", "View " + p.title);
      body.append(title, el("div", p.tools, "tags"));
      const source = el("a", (p.label || "GitHub") + " ↗", "source");
      source.href = p.link;
      source.setAttribute("aria-label", "Open " + p.title);
      row.append(star, art, body, el("span", p.field, "meta"), source);
      return row;
    }),
  );
  if (!results.length) {
    const empty = el("p", "No projects match your search. ");
    empty.id = "empty";
    empty.append(
      button("Clear filters", () => {
        category = "";
        $("search").value = "";
        filters();
        draw();
      }),
    );
    $("list").append(empty);
  }
}
function filters() {
  $("filters").replaceChildren(
    ...["", ...new Set(records.map((r) => r.field))].map((cat, i) => {
      const b = button(cat || "All", () => {
        category = cat;
        filters();
        draw();
        $("filters").children[i].focus({ preventScroll: true });
      });
      b.setAttribute("aria-pressed", String(category === cat));
      return b;
    }),
  );
}
function chips() {
  $("selected").replaceChildren(
    ...selected.map((name, i) =>
      button(
        i + 1 + " · " + records.find((r) => r.name === name).title + " ×",
        () => toggle(name),
      ),
    ),
  );
}
function save() {
  custom = [...selected];
  try {
    localStorage.setItem(key, JSON.stringify(custom));
  } catch {
    $("feedback").textContent = "This browser could not save your selection.";
  }
  const u = new URL(location.href);
  u.searchParams.delete("pick");
  history.replaceState(null, "", u);
}
function toggle(name) {
  selected = selected.includes(name)
    ? selected.filter((k) => k !== name)
    : [...selected, name];
  save();
  chips();
  draw();
  const i = records.findIndex((r) => r.name === name);
  if (!editing) populate(snapshot);
  [...$("list").querySelectorAll(".pin")]
    .find((b) => b.getAttribute("aria-label").endsWith(records[i].title))
    ?.focus({ preventScroll: true });
}
let snapshot = [];
function edit(active) {
  editing = active;
  $("editor").hidden = !active;
  $("choose-button").setAttribute("aria-expanded", String(active));
  draw();
}
function finish() {
  $("search").value = "";
  category = "";
  edit(false);
  current = null;
  populate(snapshot);
  const u = new URL(location.href);
  u.hash = "featured";
  u.searchParams.delete("project");
  history.replaceState(null, "", u);
  $("featured").scrollIntoView();
}
$("choose-button").onclick = () => (editing ? finish() : edit(true));
$("done").onclick = () => {
  save();
  finish();
};
$("clear").onclick = () => {
  selected = [];
  save();
  chips();
  draw();
};
$("reset").onclick = () => {
  custom = null;
  try {
    localStorage.removeItem(key);
  } catch {}
  const u = new URL(location.href);
  u.searchParams.delete("pick");
  history.replaceState(null, "", u);
  current = null;
  populate(snapshot);
};
async function copy(text) {
  const node = $("feedback");
  try {
    await navigator.clipboard.writeText(text);
    node.textContent = "Copied.";
  } catch {
    const box = el("textarea");
    box.readOnly = true;
    box.value = text;
    node.replaceChildren(box);
    box.select();
  }
}
$("share").onclick = () => {
  const u = new URL(location.origin + location.pathname);
  for (const k of selected.length ? selected : [""])
    u.searchParams.append("pick", k);
  copy(u.href);
};
$("export").onclick = () => copy(JSON.stringify(selected));
$("search").oninput = draw;
for (const [name, items] of Object.entries({
  Programming: "Python · Rust · JavaScript · SQL · C++",
  "Machine learning": "NumPy · SciPy · scikit-learn · PyTorch · OpenCV",
  "Retrieval & LLMs": "BM25 · E5 · RRF · BGE · Qwen · RAG",
  Development: "FastAPI · SQLite · PyO3 · Git · GitHub Actions",
})) {
  const group = el("div");
  group.append(el("strong", name), el("span", items));
  $("skills-list").append(group);
}
function navigate() {
  // Keep bookmarked URLs from the first portfolio working.
  const previous = new Map([
    ["#chon", "#choose"],
    ["#tat-ca", "#projects"],
    ["#ve-minh", "#about"],
    ["#ky-nang", "#skills"],
    ["#noi-bat", "#featured"],
  ]);
  const anchor = previous.get(location.hash);
  if (anchor) history.replaceState(null, "", anchor);
  if (location.hash === "#choose") {
    edit(true);
    $("projects").scrollIntoView();
  } else if (
    ["#skills", "#projects", "#about", "#featured"].includes(location.hash)
  )
    $(location.hash.slice(1)).scrollIntoView();
}
async function init() {
  [collection, pins, snapshot] = await Promise.all(
    ["collection.json?v=en1", "pins.json", "repos.json"].map(read),
  );
  const initial = current;
  populate(snapshot);
  navigate();
  try {
    const live = await publicRepos();
    if (initial && !records.some((p) => p.name === initial) && !editing)
      current = initial;
    snapshot = live;
    if (!editing || !document.activeElement?.closest("#list")) populate(live);
  } catch {
    $("notice").hidden = false;
    try {
      const latest = await read(
        "https://raw.githubusercontent.com/nhanlt2007/nhanlt2007/main/docs/repos.json",
      );
      if (Array.isArray(latest)) {
        snapshot = latest;
        if (!editing) populate(latest);
      }
    } catch {
      /* Bundled snapshot stays readable offline. */
    }
  }
}
window.addEventListener("hashchange", navigate);
init().catch(() => {
  $("notice").hidden = false;
});
