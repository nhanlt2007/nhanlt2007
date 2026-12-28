import test from "node:test";
import assert from "node:assert/strict";
import { vietnam, sceneAt } from "../docs/sky/calendar.mjs";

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
    assert.equal(
      sceneAt(v).file,
      "christmas-" + expected[Math.floor(minute / 60)] + ".gif",
    );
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
    assert.equal(at(start - 1), before + ".gif");
    assert.equal(at(start), after + ".gif");
  }
  assert.equal(at("2026-12-25T02:00:00Z"), "christmas-morning.gif");
});
