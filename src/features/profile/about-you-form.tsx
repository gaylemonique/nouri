"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type Control, type FieldPath } from "react-hook-form";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { TextField } from "@/components/ui/text-field";
import type { Profile, ProfileDetailsUpdate } from "@/services/repositories/profile-repository";
import { toLogDate } from "@/utils/format";
import {
  ACTIVITY_LEVELS,
  aboutYouFormSchema,
  aboutYouFromForm,
  aboutYouToForm,
  DIETARY_PREFERENCES,
  TRACKING_OBJECTIVES,
  type AboutYouValues,
} from "./profile-options";

// Same "today" as profileDetailsSchema uses for its date check.
const today = () => toLogDate(new Date());

export function AboutYouForm({
  initial,
  onSubmit,
}: {
  initial: Profile | null | undefined;
  onSubmit: (details: ProfileDetailsUpdate) => Promise<unknown>;
}) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AboutYouValues>({
    resolver: zodResolver(aboutYouFormSchema),
    defaultValues: aboutYouToForm(initial),
  });

  const submit = handleSubmit((v) => onSubmit(aboutYouFromForm(v)));

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <p className="text-sm text-ink-muted">All optional. Used only to suggest targets, which you can change.</p>

      <div className="grid grid-cols-2 gap-2">
        <TextField label="Height" inputMode="decimal" suffix="cm" error={errors.height?.message} {...register("height")} />
        <TextField label="Weight" inputMode="decimal" suffix="kg" error={errors.weight?.message} {...register("weight")} />
      </div>

      <TextField
        label="Date of birth"
        type="date"
        min="1900-01-02"
        max={today()}
        className="max-w-56"
        error={errors.dateOfBirth?.message}
        {...register("dateOfBirth")}
      />

      <Choice control={control} name="activity" label="Activity" options={ACTIVITY_LEVELS} />
      <Choice control={control} name="objective" label="Goal" options={TRACKING_OBJECTIVES} />
      <Choice control={control} name="diet" label="Food" options={DIETARY_PREFERENCES} />

      <button
        type="submit"
        disabled={isSubmitting}
        className="h-12 w-full rounded-xl bg-accent font-bold text-accent-ink disabled:opacity-60"
      >
        {isSubmitting ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}

// "Not set" stands in for null, so a choice can be cleared.
const NOT_SET = "";

function Choice({
  control,
  name,
  label,
  options,
}: {
  control: Control<AboutYouValues>;
  name: Extract<FieldPath<AboutYouValues>, "activity" | "objective" | "diet">;
  label: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <p aria-hidden className="mb-2 text-sm font-semibold">
        {label}
      </p>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <ChoiceGroup
            label={label}
            value={field.value ?? NOT_SET}
            onChange={(v) => field.onChange(v === NOT_SET ? null : v)}
            options={[...options, { value: NOT_SET, label: "Not set" }]}
          />
        )}
      />
    </div>
  );
}
