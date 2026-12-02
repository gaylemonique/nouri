import { z } from "zod";
import type { Profile, ProfileDetailsUpdate } from "@/services/repositories/profile-repository";
import { toLogDate } from "@/utils/format";

// Choices for the optional "About you" details. The values are the ones the
// check constraints on public.profiles allow; the labels are what people see.
type Options<K extends keyof Profile> = { value: NonNullable<Profile[K]>; label: string }[];

export const ACTIVITY_LEVELS: Options<"activity_level"> = [
  { value: "sedentary", label: "Mostly sitting" },
  { value: "light", label: "Lightly active" },
  { value: "moderate", label: "Moderately active" },
  { value: "active", label: "Active" },
  { value: "very_active", label: "Very active" },
];

export const TRACKING_OBJECTIVES: Options<"tracking_objective"> = [
  { value: "lose_weight", label: "Lose weight" },
  { value: "maintain_weight", label: "Keep my weight" },
  { value: "gain_weight", label: "Gain weight" },
  { value: "track_only", label: "Just tracking" },
];

export const DIETARY_PREFERENCES: Options<"dietary_preference"> = [
  { value: "none", label: "No preference" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "pescatarian", label: "Pescatarian" },
  { value: "halal", label: "Halal" },
  { value: "other", label: "Other" },
];

export const labelFor = <T extends string>(options: { value: T; label: string }[], value: T | null | undefined) =>
  value ? (options.find((o) => o.value === value)?.label ?? null) : null;

const oneOf = <T extends string>(options: { value: T }[]) =>
  z.enum(options.map((o) => o.value) as [T, ...T[]]).nullable();

// Same limits as the check constraints in 20261121090000_core_schema.sql, so
// a form built on this never sends something the database rejects. Every
// field is optional: null clears it.
export const profileDetailsSchema = z.object({
  display_name: z.string().trim().min(1).max(80).nullable(),
  height_cm: z.number().min(50).max(275).nullable(),
  current_weight_kg: z.number().min(20).max(500).nullable(),
  date_of_birth: z.iso
    .date()
    .refine((d) => d > "1900-01-01", "Enter a date after 1900.")
    // The local calendar date, not UTC: in the Philippines UTC is 8 hours behind.
    .refine((d) => d <= toLogDate(new Date()), "Enter a date in the past.")
    .nullable(),
  activity_level: oneOf(ACTIVITY_LEVELS),
  tracking_objective: oneOf(TRACKING_OBJECTIVES),
  dietary_preference: oneOf(DIETARY_PREFERENCES),
});

export type ProfileDetails = z.infer<typeof profileDetailsSchema>;

// The "About you" form works on strings (what the inputs hold) and turns them
// into a ProfileDetailsUpdate on save. Empty means "not set" and saves as null.
// One decimal place, because the columns are numeric(5, 1).
const measure = (min: number, max: number, unit: string, example: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d+(\.\d)?$/.test(v) && Number(v) >= min && Number(v) <= max), `Leave empty or enter ${min} to ${max} ${unit}, like ${example}.`);

export const aboutYouFormSchema = z.object({
  height: measure(50, 275, "cm", "162.5"),
  weight: measure(20, 500, "kg", "58.2"),
  dateOfBirth: z
    .string()
    .refine((v) => v === "" || profileDetailsSchema.shape.date_of_birth.safeParse(v).success, "Leave empty or enter a date between 1900 and today."),
  activity: profileDetailsSchema.shape.activity_level,
  objective: profileDetailsSchema.shape.tracking_objective,
  diet: profileDetailsSchema.shape.dietary_preference,
});

export type AboutYouValues = z.infer<typeof aboutYouFormSchema>;

const field = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));

export function aboutYouToForm(p: Profile | null | undefined): AboutYouValues {
  return {
    height: field(p?.height_cm),
    weight: field(p?.current_weight_kg),
    dateOfBirth: p?.date_of_birth ?? "",
    activity: p?.activity_level ?? null,
    objective: p?.tracking_objective ?? null,
    diet: p?.dietary_preference ?? null,
  };
}

export function aboutYouFromForm(v: AboutYouValues): ProfileDetailsUpdate {
  const height = v.height.trim();
  const weight = v.weight.trim();
  return {
    height_cm: height === "" ? null : Number(height),
    current_weight_kg: weight === "" ? null : Number(weight),
    date_of_birth: v.dateOfBirth === "" ? null : v.dateOfBirth,
    activity_level: v.activity,
    tracking_objective: v.objective,
    dietary_preference: v.diet,
  };
}
