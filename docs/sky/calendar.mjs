// All boundaries are civil hours in Vietnam. Keep the original filenames
// for the hours already covered by the six representative renders.
export const phases = [
  [0, "night", "Night", 22],
  [5, "dawn", "Dawn", 6],
  [7, "morning", "Morning", 8.5],
  [10, "day", "Midday", 12],
  [15, "afternoon", "Afternoon", 16],
  [17, "sunset", "Sunset", 18],
  [19, "night", "Night", 22],
];
export const festivals = {
  normal: "Standard",
  christmas: "Christmas",
  fireworks: "Fireworks",
};
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function vietnam(now = new Date()) {
  const parts = Object.fromEntries(
    clock.formatToParts(now).map((x) => [x.type, x.value]),
  );
  const date = Number(parts.month + parts.day);
  const season =
    date >= 1220 && date <= 1230
      ? "christmas"
      : date === 1231 || date <= 102 || date === 902
        ? "fireworks"
        : "normal";
  return { minute: Number(parts.hour) * 60 + Number(parts.minute), season };
}
export function sceneAt({ minute, season }) {
  if (
    !Number.isInteger(minute) ||
    minute < 0 ||
    minute >= 1440 ||
    !Object.hasOwn(festivals, season)
  )
    throw new RangeError("Invalid local time or festival");
  const hour = Math.floor(minute / 60);
  const [, mode, label, representative] = phases.findLast(
    ([start]) => hour >= start,
  );
  const suffix =
    hour === Math.floor(representative)
      ? ""
      : "-" + String(hour).padStart(2, "0");
  return {
    mode,
    label,
    file: (season === "normal" ? "" : season + "-") + mode + suffix + ".gif",
  };
}

// Render each hourly slot once. Keep the original sample minute for legacy assets.
export function hourlyScenes(season) {
  return Array.from({ length: 24 }, (_, hour) => {
    const [, , , representative] = phases.findLast(([start]) => hour >= start);
    return {
      season,
      minute:
        Math.floor(representative) === hour
          ? representative * 60
          : hour * 60 + 30,
    };
  });
}
