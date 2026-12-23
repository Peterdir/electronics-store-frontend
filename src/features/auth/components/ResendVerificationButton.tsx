import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { useResendVerification } from "../queries";

interface ResendVerificationProps {
  email: string;
}

export function ResendVerificationButton({ email }: ResendVerificationProps) {
  const resend = useResendVerification();
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    if (cooldownUntil === 0) {
      return;
    }

    const timer = window.setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((cooldownUntil - Date.now()) / 1000),
      );

      setRemainingSeconds(remaining);

      if (remaining === 0) {
        window.clearInterval(timer);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  function handleResend() {
    if (!email.trim() || resend.isPending || remainingSeconds > 0) {
      return;
    }

    resend.mutate(email, {
      onSuccess: () => {
        setCooldownUntil(Date.now() + 60_000);
        setRemainingSeconds(60);
      },
    });
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        className="min-h-11 w-full gap-2 rounded-xl text-sm font-medium"
        variant="outline"
        disabled={!email.trim() || resend.isPending || remainingSeconds > 0}
        onClick={handleResend}
      >
        {resend.isPending ? (
          <>
            <LoaderCircle
              aria-hidden="true"
              className="size-4 motion-safe:animate-spin"
            />
            <span>Đang gửi...</span>
          </>
        ) : remainingSeconds > 0 ? (
          <>
            <Clock aria-hidden="true" className="size-4" />
            <span className="tabular-nums">
              Gửi lại sau {remainingSeconds} giây
            </span>
          </>
        ) : (
          <>
            <RefreshCw aria-hidden="true" className="size-4" />
            <span>Gửi lại email xác thực</span>
          </>
        )}
      </Button>

      {remainingSeconds > 0 && (
        <div
          aria-hidden="true"
          className="h-1 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary/70 transition-[width] duration-200"
            style={{ width: `${(remainingSeconds / 60) * 100}%` }}
          />
        </div>
      )}

      <AnimatePresence>
        {resend.isSuccess && (
          <m.p
            key="resend-success"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium leading-5 text-emerald-700 dark:text-emerald-300"
          >
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>TEC đã nhận yêu cầu gửi lại. Hãy kiểm tra hộp thư của bạn.</span>
          </m.p>
        )}

        {resend.isError && (
          <m.p
            key="resend-error"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              {resend.error.message ||
                "Không thể gửi lại email. Vui lòng thử lại."}
            </span>
          </m.p>
        )}
      </AnimatePresence>
    </div>
  );
}
