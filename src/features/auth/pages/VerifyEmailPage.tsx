import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/shared/api/errors";
import { getLoginDestination } from "@/shared/auth/redirect";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { AuthCardShell } from "../components/AuthCardShell";
import { useVerifyEmail } from "../queries";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";

  return <VerificationContent key={token} token={token} />;
}

function VerificationContent({ token }: { token: string }) {
  const navigate = useNavigate();
  const verification = useVerifyEmail();

  function handleVerify() {
    if (!token || verification.isPending || verification.isSuccess) {
      return;
    }

    verification.mutate(token, {
      onSuccess: (data) => {
        navigate(getLoginDestination(data.user.role), { replace: true });
      },
    });
  }

  const errorMessage =
    verification.error instanceof ApiError &&
    verification.error.message === "This link has expired or is invalid."
      ? "Liên kết không hợp lệ, đã hết hạn hoặc đã được sử dụng."
      : verification.error?.message ||
        "Không thể xác thực email. Vui lòng thử lại.";

  return (
    <AuthCardShell
      badge="Kích hoạt tài khoản"
      title="Xác thực"
      titleAccent="email"
      subtitle="Xác nhận liên kết để kích hoạt và đăng nhập ngay vào tài khoản TEC."
      footer={
        <div className="space-y-2.5 text-xs leading-5">
          <p>
            Nếu tài khoản chưa xác thực, hãy thử đăng nhập để mở tùy chọn gửi
            lại email.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span>Đến trang đăng nhập</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      }
    >
      <div className="mt-6 space-y-4">
        {!token ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs font-medium leading-5 text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              Liên kết thiếu mã xác thực. Vui lòng mở đầy đủ liên kết trong
              email.
            </span>
          </p>
        ) : (
          <>
            <p className="rounded-xl border border-border/70 bg-background/50 p-3.5 text-sm leading-6 text-muted-foreground">
              Bấm xác thực để kích hoạt và đăng nhập vào tài khoản gắn với liên
              kết này.
            </p>

            <Button
              type="button"
              className="btn-sheen group min-h-11 w-full gap-2 rounded-xl text-sm font-semibold shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35),0_10px_24px_-10px_color-mix(in_oklab,var(--primary)_65%,transparent)]"
              disabled={verification.isPending || verification.isSuccess}
              onClick={handleVerify}
            >
              {verification.isPending ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 motion-safe:animate-spin"
                  />
                  <span>Đang xác thực...</span>
                </>
              ) : verification.isSuccess ? (
                <>
                  <CheckCircle2 aria-hidden="true" className="size-4" />
                  <span>Đã xác thực</span>
                </>
              ) : (
                <>
                  <span>Xác thực email</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </>
              )}
            </Button>

            <AnimatePresence>
              {verification.isError && (
                <m.p
                  key="verify-error"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>{errorMessage}</span>
                </m.p>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </AuthCardShell>
  );
}
