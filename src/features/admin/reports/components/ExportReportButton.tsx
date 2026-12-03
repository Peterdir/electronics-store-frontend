import { Download, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/shared/api/download";
import { exportRevenueReport } from "../api";
import { isCurrentReportsSession, type ReportsSession } from "../queries";
import type { ReportRange } from "../types";

interface ExportReportButtonProps {
  range: ReportRange;
  snapshot: ReportsSession;
  disabled: boolean;
}

export function ExportReportButton({
  range,
  snapshot,
  disabled,
}: ExportReportButtonProps) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => pending.current?.abort(), []);

  async function exportCsv() {
    if (disabled || pending.current || !isCurrentReportsSession(snapshot)) {
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setMessage(null);

    try {
      const file = await exportRevenueReport(
        range,
        controller.signal,
        snapshot.token,
      );
      if (controller.signal.aborted || !isCurrentReportsSession(snapshot)) {
        return;
      }
      downloadBlob(file.blob, file.filename);
      setMessage("Đã gửi file CSV tới trình duyệt.");
    } catch (error) {
      if (controller.signal.aborted || !isCurrentReportsSession(snapshot)) {
        return;
      }
      setMessage(
        error instanceof Error ? error.message : "Không thể tải CSV.",
      );
    } finally {
      if (!controller.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        disabled={disabled || busy}
        onClick={() => {
          void exportCsv();
        }}
        className="btn-sheen min-h-10 gap-2 rounded-xl px-4 font-semibold"
      >
        {busy ? (
          <LoaderCircle
            aria-hidden="true"
            className="size-4 motion-safe:animate-spin"
          />
        ) : (
          <Download aria-hidden="true" className="size-4" />
        )}
        <span>{busy ? "Đang tải CSV…" : "Tải CSV"}</span>
      </Button>
      {message && (
        <p
          role="status"
          className="rounded-lg border border-border/70 bg-background/60 px-3 py-1.5 text-xs font-medium text-muted-foreground"
        >
          {message}
        </p>
      )}
    </div>
  );
}
