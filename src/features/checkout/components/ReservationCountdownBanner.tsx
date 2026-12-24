import { AlertTriangle, Clock, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ReservationIssue } from "../types";

const LOW_TIME_THRESHOLD_MS = 2 * 60 * 1000;

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

interface ReservationCountdownBannerProps {
  expiresAt: string;
  serverTime: string;
  isReacquiring?: boolean;
  reacquireError?: string | null;
  reacquireIssues?: ReservationIssue[];
  onExpiredChange?: (expired: boolean) => void;
  onReacquire?: () => void;
}

export function ReservationCountdownBanner({
  expiresAt,
  serverTime,
  isReacquiring = false,
  reacquireError = null,
  reacquireIssues = [],
  onExpiredChange,
  onReacquire,
}: ReservationCountdownBannerProps) {
  const { expiresAtMs, clockOffsetMs } = useMemo(() => {
    const parsedExpires = Date.parse(expiresAt);
    const parsedServer = Date.parse(serverTime);
    const offset = Number.isFinite(parsedServer) ? parsedServer - Date.now() : 0;
    return {
      expiresAtMs: Number.isFinite(parsedExpires) ? parsedExpires : 0,
      clockOffsetMs: offset,
    };
  }, [expiresAt, serverTime]);

  const computeRemaining = () => Math.max(0, expiresAtMs - (Date.now() + clockOffsetMs));

  const [remainingMs, setRemainingMs] = useState<number>(computeRemaining);

  useEffect(() => {
    const update = () => {
      const next = Math.max(0, expiresAtMs - (Date.now() + clockOffsetMs));
      setRemainingMs(next);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAtMs, clockOffsetMs]);

  const expired = remainingMs <= 0;
  const lowTime = !expired && remainingMs < LOW_TIME_THRESHOLD_MS;

  useEffect(() => {
    onExpiredChange?.(expired);
  }, [expired, onExpiredChange]);

  if (expired) {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-amber-400"
            />
            <div className="space-y-0.5">
              <p className="font-semibold text-amber-300">
                Phiên giữ chỗ đã hết hạn (00:00)
              </p>
              <p className="text-xs leading-5 text-muted-foreground">
                Thông tin địa chỉ và liên hệ bạn đã nhập vẫn được giữ nguyên. Bấm nút bên cạnh để kiểm tra tồn kho và giữ chỗ lại.
              </p>
            </div>
          </div>

          {onReacquire && (
            <Button
              type="button"
              size="sm"
              disabled={isReacquiring}
              onClick={onReacquire}
              className="shrink-0 gap-1.5"
            >
              {isReacquiring ? (
                <LoaderCircle aria-hidden="true" className="size-3.5 motion-safe:animate-spin" />
              ) : (
                <RefreshCw aria-hidden="true" className="size-3.5" />
              )}
              <span>{isReacquiring ? "Đang giữ chỗ lại..." : "Kiểm tra & Giữ chỗ lại"}</span>
            </Button>
          )}
        </div>

        {reacquireError && (
          <div className="space-y-1.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
            <p className="font-medium">{reacquireError}</p>
            {reacquireIssues.length > 0 && (
              <ul className="list-disc space-y-1 pl-4">
                {reacquireIssues.map((issue) => (
                  <li key={issue.variantId}>
                    <strong>{issue.productName ?? `SKU #${issue.variantId}`}</strong>: {issue.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
        lowTime
          ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
          : "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {lowTime ? (
          <Clock aria-hidden="true" className="size-4 shrink-0 text-amber-400" />
        ) : (
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-emerald-400" />
        )}
        <span>
          {lowTime
            ? "Thời gian giữ chỗ sắp hết. Vui lòng hoàn tất đặt hàng trong"
            : "Sản phẩm đang được giữ riêng cho bạn trong"}
        </span>
      </div>

      <span
        className={`inline-flex items-center rounded-lg border px-2.5 py-1 font-mono text-sm font-bold tabular-nums ${
          lowTime
            ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
            : "border-emerald-500/35 bg-emerald-500/15 text-emerald-200"
        }`}
      >
        {formatCountdown(remainingMs)}
      </span>
    </div>
  );
}
