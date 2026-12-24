import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Clock, LoaderCircle, ShieldCheck, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router";
import { formatVND } from "@/lib/format";
import { qk } from "@/shared/api/queryKeys";
import { isExpired } from "@/shared/auth/jwt";
import { useSession } from "@/shared/auth/session.store";
import { releaseCheckoutSession } from "../api";
import { formatCountdown } from "../countdown";
import {
  clearActiveReservation,
  readActiveReservation,
  subscribeActiveReservation,
  type ActiveReservationRecord,
} from "../reservation.storage";

const LOW_TIME_THRESHOLD_MS = 2 * 60 * 1000;

function computeRemainingMs(record: ActiveReservationRecord): number {
  const expiresAtMs = Date.parse(record.expiresAt);
  if (!Number.isFinite(expiresAtMs)) return 0;
  return Math.max(0, expiresAtMs - (Date.now() + record.clockOffsetMs));
}

function ActiveReservationBar({ record }: { record: ActiveReservationRecord }) {
  const queryClient = useQueryClient();
  const [remainingMs, setRemainingMs] = useState<number>(() => computeRemainingMs(record));
  const [isReleasing, setIsReleasing] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = computeRemainingMs(record);
      setRemainingMs(next);
      if (next <= 0) {
        clearActiveReservation();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [record]);

  if (remainingMs <= 0) {
    return null;
  }

  const lowTime = remainingMs < LOW_TIME_THRESHOLD_MS;

  async function handleRelease() {
    if (isReleasing) return;
    setIsReleasing(true);
    try {
      const { token, user } = useSession.getState();
      const authSession =
        token && user?.id && !isExpired(token)
          ? { userId: user.id, token }
          : { userId: null, token: null };
      await releaseCheckoutSession(record.sessionId, authSession).catch(() => undefined);
    } finally {
      clearActiveReservation();
      void queryClient.invalidateQueries({ queryKey: qk.products });
      void queryClient.invalidateQueries({ queryKey: qk.cart });
      setIsReleasing(false);
    }
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`border-b ${
        lowTime
          ? "border-amber-500/35 bg-amber-500/10 text-amber-200"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs sm:px-6 sm:text-sm lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          {lowTime ? (
            <Clock aria-hidden="true" className="size-4 shrink-0 text-amber-400" />
          ) : (
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-emerald-400" />
          )}
          <span>
            Bạn đang giữ chỗ{" "}
            <strong className="font-semibold text-foreground">
              {record.itemCount} sản phẩm
            </strong>{" "}
            ({formatVND(record.subtotal)}) trong
          </span>
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${
              lowTime
                ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                : "border-emerald-500/35 bg-emerald-500/15 text-emerald-200"
            }`}
          >
            {formatCountdown(remainingMs)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/checkout?session=${encodeURIComponent(record.sessionId)}`}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span>Tiếp tục thanh toán</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>

          <button
            type="button"
            disabled={isReleasing}
            onClick={() => void handleRelease()}
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-border/80 bg-background/70 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
          >
            {isReleasing ? (
              <LoaderCircle aria-hidden="true" className="size-3.5 motion-safe:animate-spin" />
            ) : (
              <X aria-hidden="true" className="size-3.5" />
            )}
            <span>{isReleasing ? "Đang hủy..." : "Hủy giữ chỗ"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ActiveReservationBanner() {
  const { pathname } = useLocation();
  const token = useSession((state) => state.token);
  const userId = useSession((state) => state.user?.id ?? null);
  const record = useSyncExternalStore(
    subscribeActiveReservation,
    readActiveReservation,
    () => null,
  );

  if (!record || pathname.startsWith("/checkout")) {
    return null;
  }

  const currentUserId = token && userId && !isExpired(token) ? userId : null;
  if (record.userId !== currentUserId) {
    return null;
  }

  return <ActiveReservationBar key={record.sessionId} record={record} />;
}
