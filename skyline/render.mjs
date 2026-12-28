// Run from the repository root with Node 22+ and sharp 0.35.5.
import { createRequire } from "node:module";
import { phases, festivals, sceneAt } from "../docs/sky/calendar.mjs";
import { createScene, N, W, H, delay } from "../docs/sky/scene.mjs";
const sharp = createRequire(import.meta.url)("sharp");
const preview = process.argv.includes("--preview");
for (const season of Object.keys(festivals)) {
  for (const [, , , hour] of phases.slice(0, -1)) {
    const state = { season, minute: hour * 60 };
    const { file } = sceneAt(state);
    const render = createScene(state);
    const frames = [];
    for (let i = 0; i < (preview ? 1 : N); i++) {
      const pixels = render(preview ? 24 : i);
      const rgb = Buffer.alloc(W * H * 3);
      for (let j = 0; j < W * H; j++) rgb.writeUIntBE(pixels[j], 3 * j, 3);
      const image = sharp(rgb, {
        raw: { width: W, height: H, channels: 3 },
      }).resize(2 * W, 2 * H, { kernel: "nearest" });
      if (preview) await image.png().toFile("../" + file + ".png");
      else frames.push(await image.raw().toBuffer());
    }
    if (!preview) {
      const raw = {
        width: 2 * W,
        height: 2 * H * N,
        channels: 3,
        pageHeight: 2 * H,
      };
      const output = await sharp(Buffer.concat(frames), { raw })
        .gif({
          loop: 0,
          delay: Array(N).fill(delay),
          dither: 0,
          effort: 4,
          interFrameMaxError: 3,
        })
        .toFile("docs/sky/" + file);
      console.log(file, output.size);
    }
  }
}
