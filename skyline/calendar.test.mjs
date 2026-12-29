import test from "node:test";
import assert from "node:assert/strict";
import {
  vietnam,
  sceneAt,
  festivals,
  hourlyScenes,
} from "../docs/sky/calendar.mjs";

const at = (stamp) => sceneAt(vietnam(new Date(stamp))).file;

test("Vietnam time is independent of the runner's local clock", () => {
  const expected = [
    "night",
    "night",
    "night",
    "night",
    "night",
    "dawn",
    "dawn",
    "morning",
    "morning",
    "morning",
    "day",
    "day",
    "day",
    "day",
    "day",
    "afternoon",
    "afternoon",
    "sunset",
    "sunset",
    "night",
    "night",
    "night",
    "night",
    "night",
  ];
  for (let minute = 0; minute < 1440; minute++) {
    const instant = new Date(
      Date.parse("2026-12-28T00:00:00+07:00") + minute * 60000,
    );
    const v = vietnam(instant);
    assert.equal(v.minute, minute);
    const { mode, file } = sceneAt(v);
    assert.equal(mode, expected[Math.floor(minute / 60)]);
    assert.ok(file.startsWith("christmas-" + mode));
  }
});
test("Vietnam holiday boundaries and year rollover", () => {
  for (const [day, before, after] of [
    ["2026-12-20", "night", "christmas-night"],
    ["2026-12-31", "christmas-night", "fireworks-night"],
    ["2027-01-01", "fireworks-night", "fireworks-night"],
    ["2027-01-03", "fireworks-night", "night"],
    ["2027-09-02", "night", "fireworks-night"],
    ["2027-09-03", "fireworks-night", "night"],
  ]) {
    const start = Date.parse(day + "T00:00:00+07:00");
    assert.equal(at(start - 1), before + "-23.gif");
    assert.equal(at(start), after + "-00.gif");
  }
  assert.equal(at("2026-12-25T02:00:00Z"), "christmas-morning-09.gif");
});

test("every hour has a stable, unique, pre-rendered URL", async () => {
  const { access } = await import("node:fs/promises");
  const seen = new Set();
  for (const season of Object.keys(festivals)) {
    const hours = hourlyScenes(season);
    assert.equal(hours.length, 24);
    for (const [hour, sample] of hours.entries()) {
      const { file } = sceneAt(sample);
      assert.equal(Math.floor(sample.minute / 60), hour);
      for (const offset of [0, 1, 59]) {
        assert.equal(
          sceneAt({ season, minute: hour * 60 + offset }).file,
          file,
        );
      }
      assert.ok(!seen.has(file));
      seen.add(file);
      await access(new URL("../docs/sky/" + file, import.meta.url));
    }
  }
  assert.equal(seen.size, 72);
});

test("a delayed morning run catches up to Vietnam time immediately", () => {
  assert.equal(at("2026-12-28T21:59:59Z"), "christmas-night-04.gif");
  assert.equal(at("2026-12-28T22:00:00Z"), "christmas-dawn-05.gif");
  assert.equal(at("2026-12-29T00:30:00Z"), "christmas-morning-07.gif");
  assert.equal(at("2026-12-29T01:00:00Z"), "christmas-morning.gif");
});
