import { readFileSync } from "node:fs";
import { directory, symbol } from "../docs/directory.mjs";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const records = directory(
  read(0),
  read("docs/collection.json"),
  read("docs/pins.json"),
);
const templates = new Map();
for (const r of records) {
  if (!templates.has(r.theme))
    templates.set(
      r.theme,
      r.theme === "sky"
        ? ""
        : readFileSync("docs/themes/" + r.theme + ".svg", "utf8"),
    );
  r.art = symbol(r.name, templates.get(r.theme));
}
process.stdout.write(JSON.stringify(records));
