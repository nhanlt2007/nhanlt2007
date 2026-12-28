// Shared by the live gallery and the README renderer. No network calls.
const themes = [
  [
    "vision",
    "Computer vision",
    "vision|opencv|tracking|yolo|detection|image|camera|segmentation|traffic|thi giac|hinh anh",
  ],
  [
    "finance",
    "Finance",
    "financ\\w*|bank\\w*|trading|liquidity|merchant|payment|accounting|stock|cash|tai chinh|thanh khoan",
  ],
  [
    "search",
    "AI & RAG",
    "rag|retrieval|search|embedding\\w*|bm25|nlp|rerank\\w*|tim kiem|truy hoi",
  ],
  [
    "agents",
    "AI & RAG",
    "llm\\w*|agents?|gpt|qwen|chatbot|langchain|transformers?|ai|tri tue nhan tao",
  ],
  [
    "math",
    "Math & ML",
    "math\\w*|calculus|optim\\w*|linear algebra|gradient|statistics|toan hoc|toi uu",
  ],
  [
    "ml",
    "Math & ML",
    "learning|pytorch|keras|predict\\w*|scikit|numpy|tensorflow|ml|hoc may|du doan",
  ],
  [
    "data",
    "Data",
    "data\\w*|analytics|sql|sqlite|pandas|spark|dashboard|etl|warehouse|du lieu|thong ke",
  ],
  [
    "systems",
    "Systems",
    "rust|golang|cpp|system\\w*|security|network|server|api|cli|backend|bao mat|he thong",
  ],
].map(([theme, category, pattern]) => ({
  theme,
  category,
  match: new RegExp("\\b(?:" + pattern + ")\\b"),
}));
const normalize = (s) =>
  String(s || "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]+/g, " ");
function identify(repo) {
  const topics = repo.topics || [];
  // An explicit topic wins even when a description mentions multiple domains.
  for (const t of themes) if (topics.includes("profile-" + t.theme)) return t;
  for (const input of [
    topics.join(" "),
    repo.name,
    repo.description,
    repo.language,
  ]) {
    const words = normalize(input);
    const topic = themes.find((t) => t.match.test(words));
    if (topic) return topic;
  }
  return { theme: "sky", category: repo.language || "GitHub" };
}
export function directory(rows, collection, pins) {
  const all = new Map();
  for (const repo of [
    ...rows,
    ...Object.keys(collection)
      .filter((k) => k.startsWith("@"))
      .map((name) => ({ name })),
  ]) {
    const { name, description, language, topics = [] } = repo;
    if (
      !name ||
      name === "nhanlt2007" ||
      name === "." ||
      name === ".." ||
      topics.includes("profile-hidden")
    )
      continue;
    const lab = name.startsWith("@");
    if (lab ? !Object.hasOwn(collection, name) : !/^[\w.-]+$/.test(name))
      continue;
    const extra = Object.hasOwn(collection, name) ? collection[name] : {};
    if (extra.hidden) continue;
    const inferred = identify(repo);
    const custom =
      themes.find((t) => topics.includes("profile-" + t.theme)) ||
      themes.find((t) => t.theme === extra.theme);
    const theme = custom?.theme || inferred.theme;
    const field = extra.category || custom?.category || inferred.category;
    const title = extra.title || name;
    const tools =
      extra.tools ||
      [
        language,
        ...topics
          .filter((t) => t !== "featured" && !t.startsWith("profile-"))
          .slice(0, 4),
      ]
        .filter(Boolean)
        .join(" · ") ||
      "GitHub";
    // Keep Vietnamese metadata searchable and use it for topic detection.
    // A curated description always takes precedence over the automatic caption.
    const localText = /[ĐđĂăƠơƯư\u1ea0-\u1ef9]/u.test(
      (description || "").normalize("NFC"),
    );
    const fallback =
      field === "GitHub"
        ? "Explore the repository on GitHub."
        : [field, language]
            .filter((s, i, a) => s && a.indexOf(s) === i)
            .join(" · ");
    const info = extra.description || (!localText && description) || fallback;
    const source = lab
      ? "https://github.com/nhanlt2007/nhanlt2007/tree/main/study"
      : "https://github.com/nhanlt2007/" + name;
    const link = /^(https:\/\/|\.\/[^/])/.test(extra.url || "")
      ? extra.url
      : source;
    all.set(name, {
      name,
      lab,
      title,
      field,
      tools,
      info,
      source,
      link,
      label: extra.label,
      preview: extra.preview,
      theme,
      topics,
      language,
      description,
      summary: extra.summary || info,
    });
  }
  const selected = [
    ...new Set(
      [
        ...pins,
        ...[...all.values()]
          .filter((p) => p.topics.includes("featured"))
          .map((p) => p.name),
      ].filter((n) => all.has(n)),
    ),
  ];
  return [
    ...selected.map((k) => all.get(k)),
    ...[...all.values()].filter((r) => !selected.includes(r.name)),
  ].map((p) => ({ ...p, pinned: selected.includes(p.name) }));
}

// A stable palette, skyline and constellation for each project, even without topics.
export function symbol(name, template = "") {
  let seed = 7;
  for (const c of name) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
  const rand = (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed >>> 8) % n;
  };
  const [dusk, sun, haze] = [
    ["#a54b78", "#ffdb91", "#ff8d79"],
    ["#614a95", "#ffba95", "#d598ff"],
    ["#824164", "#ffdeb1", "#ff7462"],
    ["#43518a", "#b4ffde", "#89ccdf"],
    ["#6a4177", "#ffce88", "#ef8aba"],
    ["#543c7b", "#ffe3c3", "#ab9aff"],
  ][rand(6)];
  const stars = [];
  for (let i = 0; i < 10; i++)
    stars.push("M" + rand(62) + " " + rand(13) + "h1v1h-1z");
  if (template) {
    const extra =
      '<path transform="translate(404 0) scale(4)" fill="' +
      sun +
      '" d="' +
      stars.join("") +
      '"/>';
    return template
      .replace(/(offset="\.36" stop-color=")#[a-f0-9]+/i, "$1" + dusk)
      .replace(/(offset="\.74" stop-color=")#[a-f0-9]+/i, "$1" + haze)
      .replace("</svg>", extra + "</svg>");
  }
  const x = 20 + rand(26),
    y = 23 + rand(7);
  let city = "";
  for (let i = 0; i < 64; i += 4) {
    const top = 32 + rand(18);
    city += '<path fill="#201836" d="M' + i + " " + top + 'h4v32h-4z"/>';
    for (let j = top + 2; j < 52; j += 4)
      if (rand(3))
        city +=
          '<path stroke="' +
          (rand(2) ? sun : haze) +
          '" d="M' +
          (i + 1) +
          " " +
          j +
          'h2"/>';
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" shape-rendering="crispEdges"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#191630"/><stop offset=".48" stop-color="' +
    dusk +
    '"/><stop offset=".75" stop-color="' +
    haze +
    '"/></linearGradient></defs><path fill="url(#g)" d="M0 0H64V64H0Z"/><path fill="#fff3df" d="' +
    stars.join("") +
    '"/><circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="12" fill="' +
    sun +
    '"/>' +
    city +
    '<path fill="#342850" d="M0 52H64V64H0Z"/><path stroke="' +
    sun +
    '" stroke-width="2" d="M' +
    (x - 8) +
    ' 54h16m-13 4h12m-10 4h7"/></svg>'
  );
}
// Quiet, high-contrast glyphs for the directory. Keep the skyline artwork for the large preview.
const paths = {
  agents: "M8 6h10v13H8z M11 10h4m-4 3h2m0 4 1.5 1.5L19 14",
  vision:
    "M4 9V5h4m8 0h4v4m0 6v4h-4M8 19H4v-4 M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  search: "M5 10a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0 M15 14l5 5M8.5 10h4",
  finance: "M5 18h14M6 15v-3m6 3V9m6 6V5M5 9l6-4",
  data: "M5 7a7 2.8 0 1 0 14 0a7 2.8 0 1 0-14 0M5 7v10c0 4 14 4 14 0V7m-14 5c0 4 14 4 14 0",
  systems: "M12 4 5 7v4c0 4 3 7 7 9 4-2 7-5 7-9V7z M9 12l2 2 4-5",
  ml: "M5 8a7 4 0 1 0 14 0a7 4 0 1 0-14 0 M5 16a7 4 0 1 0 14 0a7 4 0 1 0-14 0",
  math: "M4 6c3 17 13 17 16 0M7 7l5 6 5-6 M12 13v5",
};
export function glyph(project) {
  const { name, theme } = project;
  let seed = 13;
  for (const c of name) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
  const hue = ["#b7caba", "#cfbba5", "#c1bad1", "#b0c7cc"][seed % 4];
  const line = Object.hasOwn(paths, theme)
    ? paths[theme]
    : Array.from({ length: 5 }, (_, i) => {
        const y = 5 + ((seed >>> (3 * i)) & 7);
        return "M" + (4 + i * 4) + " 18V" + y;
      }).join(" ");
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24"><rect x=".5" y=".5" width="23" height="23" rx="6" fill="#23252d" stroke="#383a43" stroke-width=".5"/><path fill="none" stroke="' +
    hue +
    '" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45" d="' +
    line +
    '"/></svg>'
  );
}
