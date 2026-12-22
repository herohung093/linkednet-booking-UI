import { describe, expect, it } from "vitest";
import { AU_MOBILE_PATTERN, normalizeAuMobile } from "@/ulti/phone";

describe("normalizeAuMobile", () => {
  it.each([
    "0412345678",
    "0412 345 678",
    "0412-345-678",
    "+61 412 345 678",
    "+61 (0)412 345 678",
    "61412345678",
    "0061 412 345 678",
  ])("accepts %s", (input) => {
    expect(normalizeAuMobile(input)).toBe("0412345678");
  });

  it.each(["", "0212345678", "041234567", "+84 912 345 678", "+61 2 1234 5678"])(
    "rejects %s",
    (input) => {
      expect(normalizeAuMobile(input)).not.toMatch(AU_MOBILE_PATTERN);
    }
  );
});
