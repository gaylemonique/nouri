import { describe, expect, it } from "vitest";
import { ACTIVITY_LEVELS, labelFor, profileDetailsSchema } from "@/features/profile/profile-options";

const empty = {
  display_name: null,
  height_cm: null,
  current_weight_kg: null,
  date_of_birth: null,
  activity_level: null,
  tracking_objective: null,
  dietary_preference: null,
};

describe("profileDetailsSchema", () => {
  it("accepts every field empty", () => {
    expect(profileDetailsSchema.safeParse(empty).success).toBe(true);
  });

  it("accepts values inside the database limits", () => {
    const ok = profileDetailsSchema.safeParse({
      ...empty,
      height_cm: 162.5,
      current_weight_kg: 58.2,
      date_of_birth: "1995-04-12",
      activity_level: "moderate",
      dietary_preference: "pescatarian",
    });
    expect(ok.success).toBe(true);
  });

  it("rejects what the check constraints would reject", () => {
    for (const bad of [
      { height_cm: 300 },
      { height_cm: 40 },
      { current_weight_kg: 10 },
      { date_of_birth: "1899-12-31" },
      { date_of_birth: "2999-01-01" },
      { activity_level: "athlete" },
      { display_name: "" },
      { display_name: "x".repeat(81) },
    ]) {
      expect(profileDetailsSchema.safeParse({ ...empty, ...bad }).success, JSON.stringify(bad)).toBe(false);
    }
  });
});

describe("labelFor", () => {
  it("returns the label or null", () => {
    expect(labelFor(ACTIVITY_LEVELS, "very_active")).toBe("Very active");
    expect(labelFor(ACTIVITY_LEVELS, null)).toBeNull();
  });
});
