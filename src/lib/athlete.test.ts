import { describe, it, expect } from "vitest";
import { rankFor, dailyFor, SKILLS, STEP_XP, DAILY_XP } from "./athlete";

describe("athlete progression", () => {
  it("has 7 ranks with thresholds", () => {
    expect(rankFor(0).rank.en).toBe("Beginner");
    expect(rankFor(299).rank.en).toBe("Beginner");
    expect(rankFor(300).rank.en).toBe("Rookie");
    expect(rankFor(5000).rank.en).toBe("Elite");
    expect(rankFor(25000).rank.en).toBe("Legend");
    expect(rankFor(25000).next).toBeUndefined();
  });
  it("progress to next rank", () => {
    expect(rankFor(650).pct).toBe(50);
    expect(rankFor(650).toNext).toBe(350);
  });
  it("8 skills x 3 levels x 3 steps with SQL-valid ids", () => {
    expect(SKILLS).toHaveLength(8);
    const re = /^(muscle-up|planche|front-lever|handstand|human-flag|back-lever|l-sit|v-sit)-[bia][1-3]$/;
    SKILLS.forEach((s) => (["b", "i", "a"] as const).forEach((l) => {
      expect(s.levels[l]).toHaveLength(3);
      s.levels[l].forEach((st) => expect(st.id).toMatch(re));
    }));
  });
  it("XP values match server", () => {
    expect(STEP_XP).toEqual({ b: 40, i: 80, a: 150 });
    expect(DAILY_XP).toEqual({ easy: 30, medium: 50, hard: 70, recovery: 30 });
  });
  it("daily rotation matches server formula", () => {
    expect(dailyFor(new Date(Date.UTC(2026, 0, 1))).id).toBe("pullups");
    expect(dailyFor(new Date(Date.UTC(2026, 0, 11))).id).toBe("pullups");
    expect(dailyFor(new Date(Date.UTC(2026, 0, 2))).id).toBe("pushups");
  });
});
