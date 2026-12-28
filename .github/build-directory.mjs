import { readFileSync } from "node:fs";
import { directory, glyph } from "../docs/directory.mjs";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const records = directory(
  read(0),
  read("docs/collection.json"),
  read("docs/pins.json"),
);
for (const r of records) r.art = glyph(r);
process.stdout.write(JSON.stringify(records));
