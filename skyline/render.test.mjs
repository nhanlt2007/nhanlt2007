import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { sceneAt, festivals, phases } from "../docs/sky/calendar.mjs";
import { createScene, N, W, H, delay } from "../docs/sky/scene.mjs";
const sharp = createRequire(import.meta.url)("sharp");

test("all six phases in each season have a looping animation", async () => {
  const files = new Set();
  for (const season of Object.keys(festivals))
    for (const [, , , hour] of phases) {
      const { file } = sceneAt({ minute: hour * 60, season });
      if (files.has(file)) continue;
      files.add(file);
      const image = await sharp(
        readFileSync(new URL("../docs/sky/" + file, import.meta.url)),
        { animated: true },
      ).metadata();
      assert.deepEqual(
        [image.width, image.pageHeight, image.pages, image.loop],
        [W * 2, H * 2, N, 0],
      );
      assert.ok(image.delay.every((d) => d === delay));
    }
  assert.equal(files.size, 18);
});
test("walking cat and dolphin leave the text readable", () => {
  const render = createScene({ minute: 540, season: "christmas" });
  const a = render(0).slice(),
    b = render(65).slice();
  const count = (frame, left, top, right, bottom, color) => {
    let n = 0;
    for (let y = top; y < bottom; y++)
      for (let x = left; x < right; x++) if (frame[y * W + x] === color) n++;
    return n;
  };
  assert.ok(count(a, 450, 130, 505, 173, 0x0b0e24) > 500);
  assert.ok(count(b, 340, 130, 390, 173, 0x0b0e24) > 500);
  assert.equal(count(a, 175, 120, 270, 166, 0x69ffe1), 0);
  assert.ok(count(b, 175, 120, 270, 166, 0x69ffe1) > 15);
  // Clouds can move between letters. Compare the actual glyphs, including accents.
  const mask = (frame) =>
    frame.slice(45 * W, 75 * W).map((pixel) => Number(pixel === 0xfff5db));
  const title = mask(a);
  assert.ok(title.reduce((n, x) => n + x, 0) > 1000);
  for (let f = 1; f < N; f++) assert.deepEqual(mask(render(f)), title);
});
