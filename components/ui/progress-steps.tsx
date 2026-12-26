import { cx } from "./cx";

export function ProgressSteps({ current, total }: { current: number; total: number }) {
  return (
    <div role="img" aria-label={`Step ${current} of ${total}`} className="flex gap-2">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cx(
            "h-1.5 w-12 rounded-full sm:w-16",
            index < current ? "bg-brand" : "bg-fill",
          )}
        />
      ))}
    </div>
  );
}
