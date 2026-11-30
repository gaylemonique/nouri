import { z } from "zod";
import type { Profile } from "@/services/repositories/profile-repository";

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
    .refine((d) => d <= new Date().toISOString().slice(0, 10), "Enter a date in the past.")
    .nullable(),
  activity_level: oneOf(ACTIVITY_LEVELS),
  tracking_objective: oneOf(TRACKING_OBJECTIVES),
  dietary_preference: oneOf(DIETARY_PREFERENCES),
});

export type ProfileDetails = z.infer<typeof profileDetailsSchema>;
