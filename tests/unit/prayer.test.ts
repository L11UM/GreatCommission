import { describe, expect, it } from "vitest";
import { prayerCalendar } from "@/lib/calendar";
import { nations } from "@/lib/nations";
import { dateOf, dayNumber, nationFor, nextDayFor, themeFor, themes } from "@/lib/prayer";

describe("the prayer rotation", () => {
  const start = dayNumber(2027, 1, 1);

  it("starts the list on January 1, 2027 and covers every nation once", () => {
    expect(nationFor(start).name).toBe("Afghanistan");
    expect(nationFor(start - 1).name).toBe("Zimbabwe");
    const round = Array.from({ length: 193 }, (_, index) => nationFor(start + index).slug);
    expect(new Set(round).size).toBe(193);
    expect(nationFor(start + 193).name).toBe("Afghanistan");
  });

  it("matches each theme to its weekday", () => {
    expect(dateOf(dayNumber(2027, 1, 3)).getUTCDay()).toBe(0);
    expect(themeFor(dayNumber(2027, 1, 3)).title).toBe("Worship");
    expect(themes).toHaveLength(7);
  });

  it("finds the next day for a nation", () => {
    const albania = nations[1];
    expect(nextDayFor(albania, start)).toBe(start + 1);
    expect(nextDayFor(albania, start + 2)).toBe(start + 194);
  });
});

describe("the calendar feed", () => {
  const feed = prayerCalendar("https://example.org", dayNumber(2026, 12, 30), 365);
  const unfolded = feed.replace(/\r\n /g, "");

  it("keeps every line within the 75-byte limit", () => {
    for (const line of feed.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
  });

  it("has one all-day event for each day, each with its own id", () => {
    const ids = [...unfolded.matchAll(/^UID:(.+)$/gm)].map((match) => match[1]);
    expect(ids).toHaveLength(365);
    expect(new Set(ids).size).toBe(365);
    expect(unfolded).toContain("DTSTART;VALUE=DATE:20270101\r\nDTEND;VALUE=DATE:20270102\r\nSUMMARY:Pray for Afghanistan");
    expect(unfolded).toContain("SUMMARY:Pray for the Bahamas");
  });
});
