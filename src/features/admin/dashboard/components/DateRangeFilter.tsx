import { AlertCircle, Calendar } from "lucide-react";
import { useId, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  presetDateRange,
  validateDateRange,
  type DatePreset,
} from "../dateRange";
import type { DateRange } from "../types";

interface DateRangeFilterProps {
  range: DateRange;
  onApply: (range: DateRange) => void;
}

const presets: { value: DatePreset; label: string }[] = [
  { value: "7days", label: "7 ngày" },
  { value: "30days", label: "30 ngày" },
  { value: "month", label: "Tháng này" },
];

export function DateRangeFilter({ range, onApply }: DateRangeFilterProps) {
  const [draft, setDraft] = useState(range);
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = validateDateRange(draft);
    setError(message);
    if (!message) onApply(draft);
  }

  return (
    <form
      onSubmit={submit}
      className="surface-elevated space-y-4 rounded-2xl border border-border/80 p-4 shadow-md sm:p-5"
    >
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2.5 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
          <Calendar aria-hidden="true" className="size-4 text-primary" />
          <span>Chọn nhanh khoảng ngày</span>
        </legend>
        {presets.map((preset) => (
          <Button
            key={preset.value}
            type="button"
            variant="outline"
            size="sm"
            className="rounded-xl"
            onClick={() => {
              const next = presetDateRange(preset.value);
              setDraft(next);
              setError(null);
              onApply(next);
            }}
          >
            {preset.label}
          </Button>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-end gap-4">
        {(["startDate", "endDate"] as const).map((field) => (
          <label key={field} className="grid gap-1.5 text-sm">
            <span className="font-medium text-foreground">
              {field === "startDate" ? "Từ ngày" : "Đến ngày"}
            </span>
            <input
              type="date"
              required
              value={draft[field]}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) =>
                setDraft({ ...draft, [field]: event.target.value })
              }
              className="form-control"
            />
          </label>
        ))}
        <Button
          type="submit"
          className="btn-sheen min-h-10 rounded-xl px-5 font-semibold"
        >
          Áp dụng khoảng tùy chọn
        </Button>
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </form>
  );
}
