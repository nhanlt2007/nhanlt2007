import { sceneAt } from "./calendar.mjs";
export const W = 560,
  H = 198,
  N = 120,
  delay = 100;
export function createScene({ minute, season }) {
  const { mode } = sceneAt({ minute, season });
  const hour = minute / 60,
    winter = season === "christmas",
    festival = season === "fireworks";
  const dark = mode === "night",
    day = ["morning", "day", "afternoon"].includes(mode),
    dawn = mode === "dawn";
  const progress = dark ? ((hour + 5) % 24) / 10 : (hour - 5) / 14;
  const sunX = Math.round(dark ? 399 + 64 * progress : 394 + 92 * progress);
  const sunY = Math.round(
    dark
      ? 77 - 25 * Math.sin(progress * Math.PI)
      : 109 - 66 * Math.sin(progress * Math.PI),
  );
  let seed = 47;
  const rnd = () =>
      (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
    int = (a, b) => a + Math.floor((b - a + 1) * rnd());
  const min = Math.min,
    max = Math.max,
    round = Math.round,
    abs = Math.abs,
    pi = Math.PI;
  const rgb = (r, g, b) => (round(r) << 16) + (round(g) << 8) + round(b);
  const mix = (a, b, r) => {
    r = max(0, min(1, r));
    return rgb(
      (a >> 16) * (1 - r) + (b >> 16) * r,
      ((a >> 8) & 255) * (1 - r) + ((b >> 8) & 255) * r,
      (a & 255) * (1 - r) + (b & 255) * r,
    );
  };
  let img = new Uint32Array(W * H);
  function px(x, y, c) {
    x = round(x);
    y = round(y);
    if (x >= 0 && x < W && y >= 0 && y < H) img[x + y * W] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = max(0, round(y)); j < min(H, round(y + h)); j++)
      if (x < W && x + w > 0)
        img.fill(c, j * W + max(0, round(x)), j * W + min(W, round(x + w)));
  }
  function line(x, y, X, Y, c, k = 1) {
    let n = Math.ceil(max(abs(X - x), abs(Y - y), 1));
    for (let i = 0; i <= n; i++)
      box(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, k, k, c);
  }
  function oval(x, y, a, b, c) {
    for (let dy = -b; dy <= b; dy++) {
      let dx = round(a * Math.sqrt(1 - (dy * dy) / (b * b)));
      box(x - dx, y + dy, dx * 2 + 1, 1, c);
    }
  }
  function star(x, y, r, c) {
    box(x - r, y, 2 * r + 1, 1, c);
    box(x, y - r, 1, 2 * r + 1, c);
  }
  const glyph = {
    A: "0e11111f111111",
    B: "1e11111e11111e",
    C: "0f10101010100f",
    D: "1e11111111111e",
    E: "1f10101e10101f",
    F: "1f10101e101010",
    G: "0f10101711110f",
    H: "1111111f111111",
    I: "0e04040404040e",
    J: "0702020212120c",
    K: "11121418141211",
    L: "1010101010101f",
    M: "111b1515111111",
    N: "11191915131311",
    O: "0e11111111110e",
    P: "1e11111e101010",
    Q: "0e11111115120d",
    R: "1e11111e141211",
    S: "0f10100e01011e",
    T: "1f040404040404",
    U: "1111111111110e",
    V: "11111111110a04",
    W: "1111111515150a",
    X: "11110a040a1111",
    Y: "11110a04040404",
    Z: "1f01020408101f",
    0: "0e11131519110e",
    1: "040c040404040e",
    2: "0e11010204081f",
    3: "1e01010601011e",
    4: "02060a121f0202",
    5: "1f101e0101110e",
    6: "0708101e11110e",
    7: "1f010204080808",
    8: "0e11110e11110e",
    9: "0e11110f01021c",
    "@": "0e11171716100f",
    "/": "01010204081010",
    ">": "00100804081000",
    "&": "0c12140a15120d",
    ".": "00000000000606",
    ":": "00040400040400",
    "-": "0000001f000000",
    "'": "04040800000000",
    "+": "0004041f040400",
  };
  function text(x, y, s, k, c, pad = 1, fat = 0) {
    for (let ch of s) {
      if (ch === " ") {
        x += k * 3 + pad;
        continue;
      }
      let g = glyph[ch.normalize("NFD")[0]];
      let rows = g.match(/../g).map((v) => parseInt(v, 16)),
        dy = 0;
      if (ch === "Â" || ch === "À") {
        rows = [...(ch === "Â" ? [4, 10, 0] : [8, 4, 0]), ...rows];
        dy = -3;
      }
      for (let j = 0; j < rows.length; j++)
        for (let i = 0; i < 5; i++)
          if (rows[j] & (16 >> i))
            box(x + i * k, y + (dy + j) * k, k + fat, k, c);
      x += k * 6 + pad;
    }
    return x;
  }
  const sky = [
      0x101332, 0x241a52, 0x442774, 0x7d4187, 0xcf5886, 0xfe7177, 0xffb27f,
    ],
    ink = 0x0d1029;
  const horizon = 151;
  if (dark)
    sky.splice(
      0,
      7,
      0x120f22,
      0x211a35,
      0x36233e,
      0x513356,
      0x734a6a,
      0xa05b70,
      0xd18479,
    );

  if (mode === "morning")
    sky.splice(
      0,
      7,
      0x6184aa,
      0x8eb5cd,
      0xffd5aa,
      0xffdc9e,
      0xffe5ae,
      0xffe2b5,
      0xffd5ad,
    );
  if (mode === "day")
    sky.splice(
      0,
      7,
      0x4488bd,
      0x66afd5,
      0x98d4e5,
      0xc5e6ec,
      0xffebc5,
      0xffe7b5,
      0xffdfad,
    );
  if (mode === "afternoon")
    sky.splice(
      0,
      7,
      0x846a9a,
      0xb18795,
      0xf2a375,
      0xffc580,
      0xffda9b,
      0xffdfba,
      0xffdfa4,
    );
  if (dawn)
    sky.splice(
      0,
      7,
      0x312166,
      0x644783,
      0x9a669a,
      0xef8d9e,
      0xffad89,
      0xffc673,
      0xffda9c,
    );

  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let a = min(5.99, (y / 130) * 6),
        col = mix(sky[Math.floor(a)], sky[Math.floor(a) + 1], a % 1);
      let d = Math.hypot((x - sunX) * 0.71, y - sunY);
      col = mix(
        col,
        dark ? 0xffbc90 : day ? 0xffefcc : 0xff885f,
        Math.pow(max(0, 1 - d / 101), 1.75) * 0.9,
      );
      let fade =
        min(1, max(0, 1 - (x - 228) / 142)) * min(1, max(0, (147 - y) / 49));
      col = mix(col, mix(0x0e102d, 0x272053, y / 147), 0.84 * fade);
      px(x, y, col);
    }
  for (let i = 0; i < 370; i++) {
    let x = int(0, W),
      y = int(0, 111);
    if (day || dawn) continue;
    if (x < 275 && y > 20) continue;
    px(x, y, mix(img[x + y * W], 0xfff7da, 0.14 + rnd() * 0.68));
  }
  const skyImg = img.slice();
  function drawSky(t, phase) {
    img.set(skyImg);

    const sy = sunY,
      sx = sunX;
    if (!dark) {
      const glow = 0.6 + 0.08 * Math.cos(phase * 2);
      for (let y = max(0, sy - 60); y <= sy + 60; y++)
        for (let x = sx - 60; x <= sx + 60; x++) {
          const idx = y * W + x;
          img[idx] = mix(
            img[idx],
            0xffefa2,
            glow * max(0, 1 - (Math.hypot(y - sy, x - sx) - 28) / 32) ** 2,
          );
        }
    }
    if (dark)
      for (let yy = -55; yy <= 55; yy++)
        for (let xx = -55; xx <= 55; xx++) {
          const rr = Math.hypot(xx, yy);
          const w =
            Math.max(0, Math.min(1, (55 - rr) / 19)) *
            Math.exp(-Math.max(0, rr - 25) / 10) *
            (0.61 + 0.045 * Math.cos(phase));
          let idx = sx + xx + (sy + yy) * W;
          img[idx] = mix(img[idx], 0xffddae, w);
        }
    const r = dark ? 25 : day ? 27 : 36;
    for (let y = -r; y <= r; y++) {
      let dx = round(Math.sqrt(r * r - y * y));
      if (
        !dark &&
        !day &&
        ((y > 6 && y % 6 === 0) ||
          (y > 21 && y % 6 === 1) ||
          (y > 32 && y % 6 === 2))
      )
        continue;
      let col = dark
        ? mix(0xfff8da, 0xffcf9c, y / (2 * r) + 0.5)
        : day
          ? 0xffffe9
          : mix(0xfff7be, 0xff9165, (y + 35) / 75);
      box(sx - dx, sy + y, dx * 2 + 1, 1, col);
    }
    if (dark) {
      for (let [x, y, a, b] of [
        [-14, 4, 5, 6],
        [-6, 11, 4, 4],
        [14, -6, 3, 4],
        [5, -15, 2, 1],
        [-14, -10, 3, 2],
      ])
        oval(sx + x, sy + y, a, b, 0xefbd91);
    }
    seed = 30;
    const speed = round(15 - 15 * Math.cos(phase));
    const shade = (c, tint = false) =>
      day
        ? tint
          ? 0xfffee7
          : 0xffdaab
        : dark
          ? tint
            ? 0x986476
            : 0x503052
          : dawn
            ? mix(c, 0xffbaa7, 0.39)
            : c;
    cloud(290 + speed, 87, 65, 18, shade(0x613673), shade(0xb05c92, true));
    cloud(479 + speed, 69, 126, 21, shade(0x543071), shade(0x914783, true));
    cloud(
      308 + speed * 1.3,
      dark ? 74 : 97,
      95,
      8,
      shade(0xce5481),
      shade(0xf99486, true),
    );
    cloud(
      453 + speed * 1.6,
      107,
      155,
      18,
      shade(0xba4f7e),
      shade(0xff9077, true),
    );
    cloud(-71 + speed, 129, 180, 15, shade(0x402459), shade(0x703575, true));
    for (let i = 0; i < 32; i++) {
      let x = int(272, 555),
        y = int(64, 126);
      box(
        x + speed,
        y,
        int(3, 32),
        1,
        mix(img[x + W * y], dark ? 0xa6baff : 0xffdfbd, rnd() * 0.38),
      );
    }
  }
  function cloud(x, y, w, h, c, top) {
    let hills = [];
    for (let i = 0; i < 18; i++) hills.push([rnd() * w, rnd() * h, int(3, 19)]);
    for (let i = 0; i < w; i++) {
      let level = round(
        max(
          ...hills.map(
            ([u, a, r]) => a * Math.sqrt(max(0, 1 - ((i - u) / r) ** 2)),
          ),
        ) *
          Math.sin((i / w) * pi) ** 0.5,
      );
      box(x + i, y - level, 1, level + 1, c);
      if (level > 1) px(x + i, y - level, top);
      if (i % 3 === 0 && rnd() > 0.63)
        box(x + i, y + int(2, 5), int(3, 16), 1, c);
    }
  }
  img.fill(0);
  seed = 902;
  function tower(x, y, w, c, edge, detail) {
    box(x, y, w, horizon - y, c);
    box(x, y, w, 1, edge);
    box(x + w - 2, y, 2, horizon - y, mix(c, edge, 0.45));
    if (rnd() > 0.4) box(x + 2, y - int(2, 5), max(2, w - 6), 5, c);
    if (rnd() > 0.57)
      line(x + round(w / 2), y, x + round(w / 2), y - int(3, 14), c);
    if (!detail) return;
    for (let b = y + 3; b < horizon; b += 3)
      for (let a = x + 2; a < x + w - 2; a += 3)
        if (rnd() > 0.58)
          box(
            a,
            b,
            2,
            1,
            [0xff9c68, 0xffc880, 0x9272b6, 0x7573c9, 0x4066a1, 0xff6c78][
              int(0, 5)
            ],
          );
  }
  for (let x = -2; x < W; ) {
    let w = int(5, 17);
    tower(
      x,
      int(109, 131),
      w,
      dark ? 0x353064 : day ? 0x769bbb : 0x853d71,
      dark ? 0x8858a8 : 0xe06880,
      false,
    );
    x += w;
  }
  for (let x = -5; x < W; ) {
    let w = int(7, 21);
    tower(
      x,
      int(102, 134) + (x < 280 ? 10 : 0),
      w,
      day ? 0x395d85 : dark ? 0x242552 : 0x46275d,
      day ? 0x85acbc : 0xb7547b,
      true,
    );
    x += w;
  }
  // Stepped skyline inspired by Landmark 81.
  for (const [x, y, w] of [
    [334, 93, 7],
    [339, 65, 7],
    [346, 48, 6],
    [352, 75, 6],
    [358, 108, 5],
  ]) {
    box(x, y, w, 151 - y, 0x282052);
    box(x, y, w, 1, 0xf88a81);
    box(x + w - 1, y, 1, 151 - y, 0xa0528d);
    for (let b = y + 2; b < 143; b += 3) {
      box(x + 1, b, w - 2, 1, rnd() > 0.74 ? 0xfc927e : 0x634084);
    }
  }
  box(348, 34, 1, 15, 0x281a45);
  box(347, 42, 3, 6, 0x2b1948);
  box(348, 33, 1, 1, 0xff966b);
  for (let x = -6; x < W; ) {
    let w = int(9, 23);
    tower(x, int(119, 146), w, 0x231d48, 0xcc5e75, true);
    x += w;
  }
  for (let x = 0; x < W; x += 1)
    if (rnd() < 0.44)
      box(x, 149, int(1, 4), 1, rnd() < 0.55 ? 0xf8a774 : 0xfc7180);
  for (let y = horizon; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = (y - horizon) / 47;
      let c = mix(
        dark ? 0x6d4354 : day ? 0x478dbb : 0x6c3877,
        0x191d46,
        v * 1.35,
      );
      c = mix(
        c,
        dark ? 0xffc691 : day ? 0xfff1cb : 0xff8962,
        Math.max(0, 1 - abs(x - sunX) / (30 + v * 42)) ** 2 * (1 - v),
      );
      px(x, y, c);
    }
  for (let i = 0; i < 1000; i++) {
    let x = int(0, W - 1),
      y = int(151, 196);
    box(
      x,
      y,
      int(1, 18),
      1,
      mix(img[x + W * y], rnd() < 0.4 ? 0xd782a2 : 0x171743, 0.3),
    );
  }
  // Rail bridge.
  box(0, 141, W, 4, 0x141535);
  box(0, 141, W, 1, 0x9375bf);
  for (let x = 3; x < W; x += 54) {
    box(x, 145, 5, 7, 0x251d43);
    box(x - 3, 145, 11, 2, 0x251d43);
    box(x + 18, 137, 1, 5, ink);
    box(x + 18, 137, 2, 1, 0xffc37b);
  }
  const base = img.slice();
  // The cat walks in two directions, stops to look at the river and blinks.
  function cat(t, p) {
    const fur = 0x0b0e24,
      rim = dark ? 0xffa577 : 0xffcb89,
      eye = 0xffdb71;
    const back = t > 0.5,
      u = (back ? 1 - t : t) * 2,
      step = max(0, min(1, (u - 0.16) / 0.68));
    const x = round(476 - 111 * step),
      dir = back ? 1 : -1;
    const walk = step > 0 && step < 1,
      stride = step * pi * 10;
    const face = walk ? dir : step === 1 ? 1 : -1;
    const bob = walk ? round(Math.sin(stride * 2)) : round(Math.sin(p * 3));
    const hx = x + (walk ? dir * 14 : face * 3),
      hy = (walk ? 149 : 139) + bob;
    if (walk) {
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const a = stride + (i === j ? pi : 0),
            foot = x + i * 10 + round(4 * Math.sin(a));
          const y = 173 - round(3 * max(0, Math.cos(a)));
          line(
            x + i * 9 - 2,
            160,
            foot - 2,
            y - 3,
            j === 1 ? fur : 0x29223d,
            4,
          );
          box(foot - 2 + (dir < 0 ? -2 : 0), y - 1, 6, 2, fur);
        }
      for (let j = 0; j <= 30; j++) {
        const v = j / 30;
        oval(
          x - dir * (10 + 19 * v + 4 * Math.sin(4 * v + p * 4) * v),
          159 - 25 * v + 7 * v * v * Math.cos(p * 4),
          2,
          2,
          fur,
        );
      }
      oval(x, 158 + bob, 18, 9, fur);
      oval(x - dir * 10, 158 + bob, 9, 10, fur);
      box(hx - 8, hy + 7, 16, 2, 0xdc4555);
    } else {
      oval(x, 164, 14, 10, fur);
      oval(x, 154, 11, 16, fur);
      for (let j = 0; j < 35; j++) {
        let v = j / 34;
        oval(
          x - face * (7 + 30 * v),
          169 + 3 * Math.sin(v * 5) - v * v * (10 + 6 * Math.sin(p * 3)),
          2,
          2,
          fur,
        );
      }
      box(hx - 9, hy + 9, 18, 2, 0xe95659);
      box(hx - 7, hy + 9, 4, 1, rim);
    }
    oval(hx, hy, 13, 10, fur);
    for (let k = 0; k < 10; k++) {
      box(hx - 11, hy - 16 + k, 1 + k, 1, fur);
      box(hx + 11 - k, hy - 16 + k, k + 1, 1, fur);
    }
    line(hx - 11, hy - 16, hx - 11, hy - 6, rim);
    line(hx - 13, hy - 4, hx - 13, hy + 2, rim);
    box(hx - 7, hy - 10, 7, 1, rim);
    const blink = (t * N + 5) % 40 < 3;
    for (const dx of [-4, 4])
      box(
        hx + dx + face * 4 - 1,
        hy + (blink ? 0 : -1),
        blink ? 3 : 2,
        blink ? 1 : 3,
        eye,
      );
    if (winter) {
      for (let j = 0; j < 11; j++)
        box(hx - 10 + j * 0.65, hy - 10 - j, 21 - j * 1.6, 1, 0xd72e46);
      line(hx, hy - 18, hx + 11, hy - 15, 0xe44450, 3);
      box(hx - 11, hy - 11, 23, 3, 0xfff3db);
      oval(hx + 13, hy - 14, 3, 3, 0xfff7ea);
    }
  }
  function christmas(p) {
    const white = 0xfff8eb,
      shade = 0xb9cfe1,
      red = 0xd73649;
    for (let x = 0; x < W; x += 3) box(x, 173, 3, 1 + Math.sin(x) * 0.5, shade);
    for (let i = 0; i < 17; i++) {
      let x = 307 + i * 14,
        y = round(
          1 + 24 * ((x - 301) / 239) + 8 * Math.sin((pi * (x - 301)) / 239),
        );
      line(x, y, x, y + 3, ink);
      oval(x, y + 4, 1, 2, [0xffb64c, 0xf4636b, 0xffefa6, 0x8dcfbb][i % 4]);
      if (Math.sin(p * 2 + i) > 0.45) star(x, y + 4, 2, white);
    }
    // Frosted fir and lanterns beside the snowman.
    box(27, 156, 5, 17, 0x572932);
    for (let k = 0; k < 3; k++)
      for (let j = 0; j < 20; j++) {
        const a = round((j + 1) * (0.91 - k * 0.16)),
          y = 149 - k * 12 + j;
        box(
          29 - a,
          y,
          2 * a + 1,
          1,
          j >= 17 ? shade : j >= 16 ? white : j < 7 ? 0x194249 : 0x20605c,
        );
        if (j % 5 === 0 && j > 0)
          for (let n = -a + 2; n <= a; n += 6) {
            oval(
              29 + n,
              y,
              1,
              1,
              Math.sin(p * 2 + k + j + n) > 0.2 ? 0xffe285 : 0xee5158,
            );
          }
      }
    star(29, 123, 4, 0xfbc649);
    star(29, 123, 2, white);
    const x = 68;
    line(x - 7, 157, x - 19, 148, 0x532d32, 2);
    line(x + 7, 157, x + 19, 144, 0x532d32, 2);
    line(x + 16, 148, x + 21, 147, 0x532d32);
    for (const [y, r] of [
      [161, 13],
      [142, 10],
    ]) {
      oval(x, y, r, r, shade);
      oval(x - 2, y - 1, r - 2, r - 1, white);
    }
    for (const y of [158, 164, 170]) oval(x, y, 1, 1, ink);
    box(x - 10, 150, 21, 4, red);
    box(x + 5, 151, 4, 11, red);
    box(x + 5, 158, 4, 1, white);
    for (const dx of [-3, 4]) box(x + dx, 139, 2, 2, ink);
    line(x + 1, 143, x + 9, 144, 0xf68037, 2);
    box(x - 1, 147, 4, 1, ink);
    box(x - 11, 132, 23, 3, ink);
    box(x - 7, 122, 14, 11, ink);
    box(x - 7, 129, 14, 2, red);
  }
  function snow(t, p) {
    for (let i = 0; i < 156; i++) {
      const y = round((i * 47 + t * H * (i % 3 === 0 ? 2 : 1)) % H);
      const x = round(
        (i * 163 + 14 * Math.sin(p + i) + 9 * Math.cos(p * 2 + i * 3) + W) % W,
      );
      if (
        (x < 301 && y > 21 && y < 107) ||
        (y > 126 && y < 174 && x > 338 && x < 505)
      )
        continue;
      if (i % 13 === 0) star(x, y, 1, 0xfff8ee);
      else if (i % 4 === 0) box(x, y, 2, 2, 0xfffdfa);
      else if (x < W && y < H)
        px(x, y, mix(img[x + y * W], 0xffffff, 0.5 + 0.45 * (i % 2)));
    }
  }
  function fireworks(t, p) {
    for (const [i, x, y, col] of [
      [0, 301, 43, 0xff946d],
      [1, 497, 67, 0xffce63],
      [2, 378, 34, 0xff8093],
    ]) {
      const age = (t * 2 + i / 3) % 1;
      if (age < 0.18) {
        const a = round(110 - ((110 - y) * age) / 0.18);
        line(x, a, x, a + 6, 0xffb752);
        star(x, a, 1, 0xfffce3);
        continue;
      }
      const u = (age - 0.18) / 0.82;
      for (let j = 0; j < 24; j++) {
        const theta = (j * pi) / 12,
          r = (1 - (1 - u) ** 3) * (j % 2 ? 19 : 30);
        for (let k = 0; k < 4; k++) {
          const a = round(x + Math.cos(theta) * (r - k)),
            b = round(y + Math.sin(theta) * (r - k) + u * u * 18);
          const id = a + b * W;
          if (a < 284 || b < 0) continue;
          px(
            a,
            b,
            mix(img[id], k ? col : 0xfffbdc, (1 - u ** 3) * (1 - k / 5)),
          );
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = 26 + i * 26,
        y = round(9 + 3 * Math.sin(p + i));
      box(x, 0, 1, y, ink);
      oval(x, y, 6, 7, 0xdb3843);
      oval(x, y, 3, 7, 0xff6045);
      box(x - 4, y - 7, 9, 2, 0xffce62);
      box(x - 4, y + 6, 9, 2, 0xffce62);
      box(x, y + 8, 1, 5, 0xef4e38);
    }
  }

  // A brief breach, with a ballistic arc and two dispersing wakes.
  function dolphin(t) {
    const surface = 165;
    const u = (t - 0.46) / 0.155;
    if (u < -0.18 || u > 1.84) return;
    const water = dark ? 0xffefdf : 0xfff9d2,
      glint = dark ? 0xf2a998 : 0x95f4e6;
    function wake(cx, a) {
      if (a < 0 || a >= 1) return;
      for (let ring = 0; ring < 2; ring++) {
        const q = a - ring * 0.18;
        if (q < 0) continue;
        const radius = 3 + 23 * Math.sqrt(q);
        for (let i = 0; i < 48; i++) {
          if ((i + ring) % 9 < 2) continue;
          let x = round(cx + radius * Math.cos((i * pi) / 24)),
            y = round(surface + (0.8 + q * 3) * Math.sin((i * pi) / 24));
          const c = img[x + y * W];
          px(x, y, mix(c, ring ? glint : water, (1 - q) * 0.97));
        }
      }
      for (let j = 0; j < 15; j++) {
        const v = a * (1.6 + ((j * 7) % 5) / 5);
        if (v >= 1) continue;
        const x = cx + (j % 2 ? 1 : -1) * (2 + ((j * 13) % 17) * v),
          y = surface - 4 * v * (1 - v) * (5 + ((j * 7) % 11));
        line(x, y, x, y + (v < 0.46 ? 1 : 0), j % 3 ? water : glint);
      }
    }
    wake(179, u + 0.06);
    wake(268, u - 0.9);
    if (u < -0.17 || u > 1.17) return;
    const x = 179 + 89 * u,
      y = surface - 4 * 25 * u * (1 - u);
    const angle = Math.atan2(100 * (2 * u - 1), 89),
      ca = Math.cos(angle),
      sa = Math.sin(angle);
    const back = dark ? 0x9275be : 0x287795,
      spine = dark ? 0x98fff0 : 0x69ffe1,
      belly = 0xffdcbd,
      edge = 0x18213e;
    // Draw in tangent coordinates, clipping the silhouette at the waterline.
    const row = (a, lo, hi, color) => {
      for (let j = lo; j <= hi; j += 0.5) {
        const yy = round(y + a * sa + j * ca);
        if (yy < surface) px(x + a * ca - j * sa, yy, color);
      }
    };
    const curve = (a) => 0.032 * (a - 1) * (a - 1);
    for (let a = -18; a < 15; a += 0.5) {
      if (a < -13) {
        const h = (a + 18) * 1.45;
        row(a, 7 - h, 7 + h, edge);
        row(a, 8 - h, 6 + h, spine);
      }
      if (a >= -7 && a < 1) {
        row(a, -10 + (a + 7) * 0.8, -2, edge);
        row(a, -9 + (a + 7) * 0.8, -3, back);
      }
      if (a < -15) continue;
      if (a > 10) {
        row(a, 0, 2, edge);
        row(a, 0.5, 1, spine);
        continue;
      }
      const c = a < 0 ? curve(a) : 0;
      const r =
        a < 0 ? 1 + 4 * (1 + a / 15) : Math.sqrt(25 * (1 - (a / 11) ** 2));
      row(a, c - r - 0.7, c + r + 0.5, edge);
      row(a, c - r, c + r - 0.5, back);
      if (a > -12) row(a, c - r, c - r + 1.5, spine);
      if (a > -8 && a < 5) row(a, c + r - 0.5, c + r, 0xff9587);
      if (a > -9) row(a, c + 0.28 * r, c + r - 0.5, belly);
      if (a > -5 && a < 2) row(a, 1, 7 - (a + 5) * 0.73, edge);
    }
    row(6, -1, 0, edge);
    row(7, -1, 0, edge);
    row(5, -2, -2, water);
    if (u > 0.24 && u < 0.74) star(round(x - 14), round(y - 5), 1, water);
  }

  function frame(f) {
    let t = f / N,
      phase = 2 * pi * t;
    drawSky(t, phase);
    for (let j = 0; j < img.length; j++) if (base[j]) img[j] = base[j];
    seed = 76;
    for (let i = 0; i < 112; i++) {
      let x = int(0, W - 1),
        y = int(151, 191),
        l = int(1, 9);

      if (i < 37) {
        x = int(sunX - 28, sunX + 28);
      }
      if (Math.sin(phase * 2 + i) > 0.0)
        box(
          x + 4 * Math.cos(phase + i),
          y,
          l,
          1,
          i < 37 ? (dark ? 0xcddafe : 0xffbb77) : 0xc676a8,
        );
    }
    for (const [x, y, q] of [
      [31, 19, 3],
      [175, 20, 1],
      [295, 52, 2],
      [318, 18, 1],
      [386, 37, 3],
      [484, 22, 3],
      [269, 97, 1],
      [230, 114, 1],
      [453, 63, 1],
      [197, 98, 1],
      [123, 109, 2],
    ]) {
      if (day || dawn || Math.hypot(x - sunX, y - sunY) < 30) continue;
      let level = 0.5 + 0.5 * Math.sin(phase * 2 + x);
      star(x, y, round(q * level), mix(0xb188c5, 0xfff5c6, level));
    }
    if (dark || day) {
      for (let y = 151; y < 192; y++) {
        let h = y - 151,
          d = h / 42,
          drift =
            3 * Math.sin(phase * 2 + h * 0.61) +
            2 * Math.cos(phase * 3 + h * 0.18),
          cx = sunX + drift;
        let strength =
          0.5 +
          0.5 * Math.sin(h * 2.7 + phase * 4 + Math.sin(0.51 * h + phase));
        let w = 6 + d * 15 + 3 * Math.sin(0.42 * h + phase * 3);
        for (let x = sunX - 43; x < sunX + 43; x++) {
          let u = Math.abs((x - cx) / w),
            shine = Math.max(0, 1 - u * 0.67);
          let a = (0.22 + strength * 0.68) * shine * (1 - 0.39 * d);
          let idx = x + y * W;
          img[idx] = mix(img[idx], day ? 0xfff2c0 : 0xffe2ad, a);
        }
        if (strength > 0.68)
          box(cx - w * 0.42, y, w * (strength - 0.22), 1, 0xffcd96);
      }
      for (let i = 0; i < 80; i++) {
        let x = round(180 + ((i * 67) % 370) + 3 * Math.sin(i + phase * 2)),
          y = 152 + ((i * 31) % 39);
        let a = 0.5 + 0.5 * Math.cos(phase * 3 + i);
        if (a > 0.52)
          box(
            x,
            y,
            round((3 + 5 * a) * a),
            1,
            day ? mix(0x447795, 0xffe2bc, a) : mix(0x7d4c56, 0xc78a82, a),
          );
      }
    }
    for (let n = 0; n < (dark ? 3 : 2); n++) {
      if (day || dawn) continue;
      let r = (t + (dark ? 0.34 : 0.48) * n + 0.025) % 1;
      if (r < 0.25)
        for (let k = 0; k <= (dark ? 54 : 36); k++) {
          let x = (dark ? [388, 524, 316][n] : 410 + n * 112) - r * 470 + k,
            y = 1 + 180 * r - k * 0.38;
          if (k === 0 && dark && r > 0.04 && r < 0.21) star(x, y, 1, 0xfff7dc);
          if (y >= 0 && x < W)
            px(
              x,
              y,
              mix(
                img[round(y) * W + round(x)],
                0xffecd7,
                (1 - k / (dark ? 54 : 36)) * min(1, 5 - r * 20),
              ),
            );
        }
    }
    if (festival) fireworks(t, phase);
    let head = round(-144 + t * 728);
    for (let i = 0; i < 4; i++) {
      let x = head + i * 36;
      box(x, 132, 35, 9, 0x201e43);
      box(x + 2, 131, 30, 1, 0xb57793);
      box(x, 133, 35, 1, 0xf88478);
      for (let k = 0; k < 8; k++)
        box(x + 2 + 4 * k, 135, 3, 3, (i + k) % 4 === 1 ? 0xff9974 : 0xffde96);
      box(x, 139, 35, 1, 0xbe4765);
      if (i === 3) {
        box(x + 34, 135, 2, 5, 0x292247);
        box(x + 35, 138, 2, 1, 0xffecaa);
      }
    }
    dolphin(t);
    // Nearby rooftop silhouettes and cables.
    for (let x = 0; x < W; x += 44) {
      box(x, 176, 4, 22, ink);
      box(x, 177, 1, 20, 0x63386a);
    }
    box(0, 174, W, 5, ink);
    box(0, 174, W, 1, 0xaf5981);
    box(0, 192, W, 6, 0x0b1026);
    for (let x = 0; x < W; x++)
      if (x < 192 && rnd() > 0.5) box(x, 193 - int(0, 9), 3, 8, ink);
    box(539, 0, 5, 179, 0x171331);
    box(527, 29, 33, 4, ink);
    box(531, 23, 3, 8, ink);
    box(551, 23, 3, 8, ink);
    for (const [x0, y0, depth] of [
      [352, -5, 12],
      [444, -3, 11],
      [470, -4, 9],
      [301, -4, 8],
    ]) {
      for (let x = x0; x <= 540; x++) {
        let u = (x - x0) / (540 - x0);
        let y = y0 + (x0 === 301 ? 23 : 34) * u + depth * Math.sin(pi * u);
        px(x, y, ink);
      }
    }
    for (let i = 0; i < 100; i++) {
      let x = int(518, 565),
        y = int(118, 194);
      if (x > 540 - (y - 120) * 0.49 + rnd() * 27) oval(x, y, 3, 5, ink);
    }

    if (winter) christmas(phase);
    cat(t, phase);
    if (winter) snow(t, phase);
    // Petals and loose leaves carried across the foreground.
    if (!winter)
      for (let i = 0; i < 10; i++) {
        let a = (t + i * 0.212) % 1;
        let x = Math.round(570 - a * (i % 2 ? 307 : 196)),
          y = Math.round(42 + i * 11 + 43 * a + Math.sin(3 * pi * a + i) * 10);
        let c = dark ? 0xef95b2 : day ? 0xffb644 : 0xffce8e;
        if (y < 110 && x < 304) continue;
        line(x, y, x + 3, y + round(2 * Math.sin(phase * 3 + i)), c);
        px(x + 1, y + 1, 0xff8386);
      }
    if (!dark)
      for (let i = 0; i < 4; i++) {
        let x = Math.floor(-65 + 715 * t + i * 13),
          y = 41 + i * 5 + round(6 * Math.sin(t * 5 + i));
        if (x < 289) continue;
        let k = round(Math.sin(phase * 6 + i * 0.7) * 2);
        line(x - 4, y - k, x, y + 1, ink);
        line(x, y + 1, x + 4, y - k, ink);
      }
    // Custom type.
    let title = "LÂM THÀNH NHÂN";
    text(29, 58, title, 3, 0x160f2c, 2, 1);
    text(28, 56, title, 3, 0xe47e85, 2, 1);
    text(28, 54, title, 3, 0xfff5db, 2, 1);
    let role = "AI ENGINEER";
    let e = text(29, 87, role, 2, 0xffce85, 2, 0);
    if (f % 12 < 7) box(e + 2, 98, 9, 3, 0xffce85);
    text(29, 29, "@NHANLT2007", 1, 0xffbaa8, 2);
    return img;
  }
  return frame;
}
