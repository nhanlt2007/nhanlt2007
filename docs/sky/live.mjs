import { vietnam, sceneAt, festivals } from "./calendar.mjs?v=hourly1";
import { createScene, W, H, N, delay } from "./scene.mjs";

const get = (id) => document.getElementById(id);
const canvas = get("sky"),
  time = get("sky-time"),
  theme = get("sky-theme");
const pause = get("sky-pause"),
  reset = get("sky-live");
const ctx = canvas.getContext("2d", { alpha: false });
const pixels = ctx.createImageData(W, H);
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let visible = false,
  preview = false,
  key = "",
  render,
  frame = 0,
  timer;

function paint() {
  const rgb = render(frame);
  for (let i = 0; i < rgb.length; i++) {
    const value = rgb[i],
      j = i * 4;
    pixels.data[j] = value >> 16;
    pixels.data[j + 1] = (value >> 8) & 255;
    pixels.data[j + 2] = value & 255;
    pixels.data[j + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
}
function update() {
  const current = vietnam();
  if (!preview) time.value = current.minute;
  const minute = Number(time.value);
  const season = theme.value === "auto" ? current.season : theme.value;
  const state = { minute, season };
  const { label, file } = sceneAt(state);
  const display = [Math.floor(minute / 60), minute % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  time.setAttribute("aria-valuetext", display);
  get("sky-clock").textContent = display;
  get("sceneName").textContent =
    (preview ? "Preview · " : "") +
    label +
    (season === "normal" ? "" : " · " + festivals[season]);
  reset.disabled = !preview;
  if (key === minute + file) return;
  key = minute + file;
  canvas.dataset.active = file;
  render = createScene(state);
  paint();
}
function animate() {
  clearInterval(timer);
  pause.textContent = paused ? "Resume" : "Pause";
  if (visible && !paused && !document.hidden) {
    timer = setInterval(() => {
      frame = (frame + 1) % N;
      paint();
    }, delay);
  }
}
function sample() {
  preview = true;
  update();
}
time.addEventListener("input", sample);
theme.addEventListener("change", sample);
reset.addEventListener("click", () => {
  preview = false;
  theme.value = "auto";
  update();
});
pause.addEventListener("click", () => {
  paused = !paused;
  animate();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  animate();
}).observe(canvas);
// Align the next tick with the wall clock. Re-read it after sleep or tab suspension.
let tick;
function syncClock() {
  clearTimeout(tick);
  if (document.hidden) return;
  update();
  tick = setTimeout(syncClock, 60000 - (Date.now() % 60000));
}
document.addEventListener("visibilitychange", () => {
  syncClock();
  animate();
});
window.addEventListener("pageshow", syncClock);
window.addEventListener("focus", syncClock);
syncClock();
