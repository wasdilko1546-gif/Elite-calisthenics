import { describe, it, expect } from "vitest";
import { summarize, weekOf, type C30State } from "./challenge30";

const st = (days: [number, "done" | "recovery"][]): C30State => ({
  entries: Object.fromEntries(days.map(([d, s]) => [d, { day: d, status: s, activities: "", energy: null, notes: "" }])),
  reflections: {},
});

describe("30-day challenge progress", () => {
  it("counts recovery days as progress", () => {
    const s = summarize(st([[1, "done"], [2, "recovery"], [3, "recovery"]]));
    expect(s.logged).toBe(3);
    expect(s.recovery).toBe(2);
    expect(s.percent).toBe(10);
  });
  it("caps at 30 days and ignores out-of-range days", () => {
    const days = Array.from({ length: 30 }, (_, i) => [i + 1, "done"] as [number, "done"]);
    expect(summarize(st([...days, [31, "done"]])).percent).toBe(100);
  });
  it("puts days 29-30 in week 5", () => {
    expect(weekOf(7)).toBe(1);
    expect(weekOf(8)).toBe(2);
    expect(weekOf(30)).toBe(5);
  });
});
