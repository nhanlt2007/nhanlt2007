const $ = (id) => document.getElementById(id);
const owner = "nhanlt2007",
  gh = "https://github.com/" + owner + "/";
const key = "profile.picks.v1",
  params = new URLSearchParams(location.search);
const clock = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
function tick() {
  $("hour").textContent = "Sài Gòn " + clock.format(new Date());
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
function autoTheme(r) {
  const text = [r.name, r.language, ...(r.topics || [])].join(" ");
  for (const [match, cat, art] of [
    [/vision|opencv|detection|tracking/i, "Thị giác máy tính", "vision"],
    [/rag|search|retrieval|nlp/i, "AI & RAG", "search"],
    [/llm|agent|gpt/i, "AI & RAG", "agents"],
    [/financ|money|bank|trading/i, "Tài chính", "finance"],
    [/data|sql|analytics/i, "Dữ liệu", "data"],
    [/math|calculus|optim/i, "Toán & ML", "math"],
    [/learn|pytorch|numpy|scikit/i, "Toán & ML", "ml"],
  ])
    if (match.test(text)) return [cat, art];
  return ["GitHub", "systems"];
}
function populate(rows) {
  const all = new Map();
  for (const repo of [
    ...rows,
    ...Object.keys(collection)
      .filter((k) => k.startsWith("@"))
      .map((name) => ({ name })),
  ]) {
    const { name, topics = [], language, description } = repo;
    if (
      !name ||
      name === owner ||
      name === "." ||
      name === ".." ||
      (!/^[\w.-]+$/.test(name) && !Object.hasOwn(collection, name))
    )
      continue;
    const [cat, art] = autoTheme(repo),
      lab = name.startsWith("@");
    const [title, field, tools, info, url, label, preview, theme] =
      Object.hasOwn(collection, name)
        ? collection[name]
        : [
            name,
            cat,
            [language, ...topics.slice(0, 4)].filter(Boolean).join(" · ") ||
              "GitHub",
            description || "Xem mã nguồn và tài liệu trên GitHub.",
            null,
            null,
            null,
            art,
          ];
    const source = lab ? gh + owner + "/tree/main/study" : gh + name;
    all.set(name, {
      name,
      title,
      field,
      tools,
      info,
      source,
      link: url || source,
      label,
      preview,
      theme,
      topics,
      language,
      description,
    });
  }
  const priority = custom ?? [
    ...pins,
    ...[...all.values()]
      .filter((r) => r.topics.includes("featured"))
      .map((r) => r.name),
  ];
  selected = [...new Set(priority.filter((k) => all.has(k)))];
  records = [
    ...selected.map((k) => all.get(k)),
    ...[...all.values()].filter((p) => !selected.includes(p.name)),
  ];
  if (!records.some((r) => r.field === category)) category = "";
  show(current);
  filters();
  draw();
  chips();
}
function show(name, move = false) {
  const p = records.find((r) => r.name === name) || records[0];
  if (!p) return;
  current = p.name;
  const i = records.indexOf(p);
  $("title").textContent = p.title;
  $("title").classList.toggle("long", p.title.length > 14);
  $("art").src = "themes/" + p.theme + ".svg";
  $("number").textContent = pad(i + 1) + " / " + pad(records.length);
  $("field").textContent = (selected.includes(current) ? "✦ " : "") + p.field;
  $("intro").textContent = p.info;
  $("open").href = p.link;
  $("open").textContent = (p.label || "GitHub") + " ↗";
  $("code").hidden = p.link === p.source;
  $("code").href = p.source;
  $("preview").hidden = !p.preview;
  $("preview").onclick = () => {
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
    show(records[(i + d + records.length) % records.length].name, true);
  $("prev").onclick = () => step(-1);
  $("next").onclick = () => step(1);
  if (move) {
    const u = new URL(location.href);
    u.searchParams.set("project", current);
    u.hash = "noi-bat";
    history.replaceState(null, "", u);
    $("noi-bat").scrollIntoView({ block: "nearest" });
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
      star.setAttribute(
        "aria-label",
        (picked ? "Bỏ chọn " : "Chọn ") + p.title,
      );
      const art = el("img");
      art.src = "themes/" + p.theme + ".svg";
      art.alt = "";
      const body = el("div"),
        title = button(p.title, () => show(p.name, true), "name");
      title.setAttribute("aria-label", "Xem " + p.title);
      body.append(title, el("div", p.tools, "tags"));
      const source = el("a", (p.label || "GitHub") + " ↗", "source");
      source.href = p.link;
      source.setAttribute("aria-label", "Mở " + p.title);
      row.append(star, art, body, el("span", p.field, "meta"), source);
      return row;
    }),
  );
  if (!results.length) {
    const empty = el("p", "Không tìm thấy dự án phù hợp. ");
    empty.id = "empty";
    empty.append(
      button("Xóa bộ lọc", () => {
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
      const b = button(cat || "Tất cả", () => {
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
    $("feedback").textContent = "Trình duyệt không cho phép lưu lựa chọn.";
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
  show(current);
  const i = records.findIndex((r) => r.name === name);
  if (!editing) {
    finish();
    return;
  }
  [...$("list").querySelectorAll(".pin")]
    .find((b) => b.getAttribute("aria-label").endsWith(records[i].title))
    ?.focus({ preventScroll: true });
}
let snapshot = [];
function edit(active) {
  editing = active;
  $("editor").hidden = !active;
  $("choose").setAttribute("aria-expanded", String(active));
  draw();
}
function finish() {
  edit(false);
  current = null;
  populate(snapshot);
  const u = new URL(location.href);
  u.hash = "noi-bat";
  u.searchParams.delete("project");
  history.replaceState(null, "", u);
  $("noi-bat").scrollIntoView();
}
$("choose").onclick = () => (editing ? finish() : edit(true));
$("done").onclick = () => {
  save();
  finish();
};
$("clear").onclick = () => {
  selected = [];
  save();
  chips();
  draw();
  show(current);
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
    node.textContent = "Đã sao chép.";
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
  "Lập trình": "Python · Rust · JavaScript · SQL · C++",
  "Học máy": "NumPy · SciPy · scikit-learn · PyTorch · OpenCV",
  "Tìm kiếm & LLM": "BM25 · E5 · RRF · BGE · Qwen · RAG",
  "Phát triển": "FastAPI · SQLite · PyO3 · Git · GitHub Actions",
})) {
  const group = el("div");
  group.append(el("strong", name), el("span", items));
  $("skills").append(group);
}
function navigate() {
  if (location.hash === "#chon") {
    edit(true);
    $("tat-ca").scrollIntoView();
  } else if (["#ky-nang", "#tat-ca"].includes(location.hash))
    $(location.hash.slice(1)).scrollIntoView();
}
async function init() {
  [collection, pins, snapshot] = await Promise.all(
    ["collection.json", "pins.json", "repos.json"].map(read),
  );
  const initial = current;
  populate(snapshot);
  navigate();
  try {
    const live = await publicRepos();
    if (initial && !records.some((p) => p.name === initial) && !editing)
      current = initial;
    snapshot = live;
    if (!editing) populate(live);
    else if (!document.activeElement?.closest("#list")) populate(live);
  } catch {
    $("notice").hidden = false;
    try {
      const latest = await read(
        "https://raw.githubusercontent.com/nhanlt2007/nhanlt2007/main/docs/repos.json",
      );
      if (Array.isArray(latest) && latest.length) {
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
