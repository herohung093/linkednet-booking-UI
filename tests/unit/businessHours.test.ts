import moment from "moment";
import { describe, expect, it } from "vitest";
import { getBusinessStatus } from "@/ulti/businessHours";

const week = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"].map(
  (dayOfWeek) => ({
    dayOfWeek,
    openingTime: "09:00",
    closingTime: "18:00",
    dayOff: dayOfWeek === "SUNDAY",
  })
);
// 22 December 2026 is a Tuesday
const at = (value: string) => moment(value, "YYYY-MM-DD HH:mm");

describe("getBusinessStatus", () => {
  it.each([
    ["before opening", "2026-12-22 07:30", false, "Closed · Opens 9:00 AM today"],
    ["at opening time", "2026-12-22 09:00", true, "Open until 6:00 PM"],
    ["during the day", "2026-12-22 12:00", true, "Open until 6:00 PM"],
    ["at closing time", "2026-12-22 18:00", false, "Closed · Opens 9:00 AM tomorrow"],
    ["before a day off", "2026-12-26 19:00", false, "Closed · Opens 9:00 AM Monday"],
    ["on a day off", "2026-12-27 12:00", false, "Closed · Opens 9:00 AM tomorrow"],
  ])("%s", (_name, now, isOpen, label) => {
    expect(getBusinessStatus(week, at(now))).toEqual({ isOpen, label });
  });

  it("handles missing hours and days marked as Closed", () => {
    const closed = { isOpen: false, label: "Currently Closed" };
    expect(getBusinessStatus([], at("2026-12-22 12:00"))).toEqual(closed);
    expect(
      getBusinessStatus(
        [{ dayOfWeek: "TUESDAY", openingTime: "Closed", closingTime: "Closed" }],
        at("2026-12-22 12:00")
      )
    ).toEqual(closed);
  });
});
