// All boundaries are civil hours in Vietnam. GIFs show representative positions.
export const phases = [
  [0, "night", "Đêm", 22],
  [5, "dawn", "Bình minh", 6],
  [7, "morning", "Buổi sáng", 8.5],
  [10, "day", "Giữa ngày", 12],
  [15, "afternoon", "Buổi chiều", 16],
  [17, "sunset", "Hoàng hôn", 18],
  [19, "night", "Đêm", 22],
];
export const festivals = {
  normal: "Ngày thường",
  christmas: "Giáng sinh",
  fireworks: "Pháo hoa",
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
  const [, mode, label] = phases.findLast(([hour]) => minute >= hour * 60);
  return {
    mode,
    label,
    file: (season === "normal" ? "" : season + "-") + mode + ".gif",
  };
}
