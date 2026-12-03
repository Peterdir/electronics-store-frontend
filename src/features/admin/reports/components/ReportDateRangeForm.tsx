import { AlertCircle, Calendar, Eye } from "lucide-react";
import { useId, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  presetDateRange,
  vietnamToday,
  type DatePreset,
} from "../../dashboard/dateRange";
import { createReportRangeSchema } from "../schemas";
import type { ReportRange } from "../types";

interface ReportDateRangeFormProps {
  onPreview: (range: ReportRange) => void;
}

const presets: { value: DatePreset; label: string }[] = [
  { value: "7days", label: "7 ngày" },
  { value: "30days", label: "30 ngày" },
  { value: "month", label: "Tháng này" },
];

export function ReportDateRangeForm({ onPreview }: ReportDateRangeFormProps) {
  const [draft, setDraft] = useState(() => presetDateRange("30days"));
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = createReportRangeSchema().safeParse(draft);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setError(null);
    onPreview(result.data);
  }

  return (
    <form
      noValidate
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
              setDraft(presetDateRange(preset.value));
              setError(null);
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
              max={vietnamToday()}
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
          className="btn-sheen min-h-10 gap-2 rounded-xl px-5 font-semibold"
        >
          <Eye aria-hidden="true" className="size-4" />
          <span>Xem trước</span>
        </Button>
      </div>

      <p className="text-xs text-muted-foreground sm:text-sm">
        Chọn ngày rồi bấm Xem trước. Thay đổi ô nhập chưa làm đổi báo cáo đang
        xem.
      </p>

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
