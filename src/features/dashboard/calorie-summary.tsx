import Link from "next/link";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatKcal } from "@/utils/format";

// The one number people open the app for: how much is left today.
export function CalorieSummary({ eaten, target }: { eaten: number; target: number | null }) {
  if (target === null) {
    return (
      <section aria-label="Calories today" className="rounded-card border border-line bg-surface px-4 pt-4 pb-5">
        <p className="font-display text-5xl font-bold leading-none">
          {formatKcal(eaten)}
          <span className="ml-2 font-sans text-base font-normal text-ink-muted">kcal eaten</span>
        </p>
        <p className="mt-3 text-sm text-ink-muted">
          No calorie target yet.{" "}
          <Link href="/profile/" className="font-semibold text-accent">
            Set one in Profile
          </Link>
        </p>
      </section>
    );
  }

  const remaining = target - eaten;
  const over = remaining < 0;
  // Within target the card sits on the pandan tint; over target it goes plain
  // so the ink bar and the words carry the news, never the accent.
  return (
    <section
      aria-label="Calories today"
      className={`rounded-card border px-4 pt-4 pb-5 ${over ? "border-line bg-surface" : "border-transparent bg-accent-soft"}`}
    >
      <p className="font-display text-5xl font-bold leading-none">
        {formatKcal(Math.abs(remaining))}
        <span className="ml-2 font-sans text-base font-normal text-ink-muted">{over ? "kcal over target" : "kcal left"}</span>
      </p>
      <div className="mt-4">
        <ProgressBar value={eaten} max={target} label="Calories eaten against target" size="lg" />
      </div>
      <dl className="mt-3 flex justify-between text-sm">
        <div>
          <dt className="sr-only">Eaten</dt>
          <dd>
            <span className="font-bold">{formatKcal(eaten)}</span> <span className="text-ink-muted">eaten</span>
          </dd>
        </div>
        <div className="text-right">
          <dt className="sr-only">Target</dt>
          <dd>
            <span className="font-bold">{formatKcal(target)}</span> <span className="text-ink-muted">target</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
