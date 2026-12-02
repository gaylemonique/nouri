import { describe, expect, it } from "vitest";
import { aboutYouFormSchema, aboutYouFromForm, aboutYouToForm, profileDetailsSchema } from "@/features/profile/profile-options";

const blank = { height: "", weight: "", dateOfBirth: "", activity: null, objective: null, diet: null };

describe("about you form", () => {
  it("saves empty fields as null", () => {
    expect(aboutYouFromForm(blank)).toEqual({
      height_cm: null,
      current_weight_kg: null,
      date_of_birth: null,
      activity_level: null,
      tracking_objective: null,
      dietary_preference: null,
    });
  });

  it("turns filled fields into a payload the database accepts", () => {
    const values = { height: " 162.5 ", weight: "58", dateOfBirth: "1995-04-12", activity: "light", objective: "track_only", diet: "halal" };
    expect(aboutYouFormSchema.safeParse(values).success).toBe(true);
    const payload = aboutYouFromForm(values);
    expect(payload).toMatchObject({ height_cm: 162.5, current_weight_kg: 58, date_of_birth: "1995-04-12" });
    expect(profileDetailsSchema.safeParse({ display_name: null, ...payload }).success).toBe(true);
  });

  it("round-trips a saved profile", () => {
    const values = aboutYouToForm({
      height_cm: 170,
      current_weight_kg: 64.3,
      date_of_birth: "1990-01-31",
      activity_level: "moderate",
      tracking_objective: null,
      dietary_preference: "vegan",
    } as Parameters<typeof aboutYouToForm>[0]);
    expect(values).toEqual({ height: "170", weight: "64.3", dateOfBirth: "1990-01-31", activity: "moderate", objective: null, diet: "vegan" });
    expect(aboutYouToForm(null)).toEqual(blank);
  });

  it("rejects what the database would reject, with a plain message", () => {
    for (const bad of [{ height: "300" }, { height: "49" }, { height: "162.55" }, { weight: "abc" }, { dateOfBirth: "2999-01-01" }, { activity: "athlete" }]) {
      const result = aboutYouFormSchema.safeParse({ ...blank, ...bad });
      expect(result.success, JSON.stringify(bad)).toBe(false);
    }
    const height = aboutYouFormSchema.safeParse({ ...blank, height: "300" });
    expect(height.error?.issues[0]?.message).toBe("Leave empty or enter 50 to 275 cm, like 162.5.");
  });
});
