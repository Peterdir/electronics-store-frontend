import { CheckCircle2, Inbox, Mail, MailCheck } from "lucide-react";
import { Link, useLocation } from "react-router";
import { AuthCardShell } from "../components/AuthCardShell";
import { ResendVerificationButton } from "../components/ResendVerificationButton";

export function CheckEmailPage() {
  const location = useLocation();
  const state = location.state as {
    email?: unknown;
    message?: unknown;
  } | null;

  const email = typeof state?.email === "string" ? state.email : "";
  const message = typeof state?.message === "string" ? state.message : "";

  return (
    <AuthCardShell
      icon={<MailCheck aria-hidden="true" className="size-5" />}
      title="Kiểm tra email"
      subtitle="Hoàn tất bước xác thực để kích hoạt tài khoản của bạn."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            Đăng nhập
          </Link>

          <Link
            to="/register"
            className="font-medium text-muted-foreground transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            Quay lại đăng ký
          </Link>
        </div>
      }
    >
      <div className="mt-6 space-y-4">
        {email ? (
          <>
            <div className="flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/10 p-3.5 text-sm leading-6 text-foreground">
              <Mail
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <p>
                Mở hộp thư của{" "}
                <strong className="break-all font-semibold text-foreground">
                  {email}
                </strong>{" "}
                và làm theo liên kết xác thực.
              </p>
            </div>

            {message && (
              <p
                role="status"
                className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-300"
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>{message}</span>
              </p>
            )}

            <p className="flex items-start gap-2 rounded-xl border border-border/70 bg-background/50 p-3 text-xs leading-5 text-muted-foreground">
              <Inbox aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>Nếu chưa thấy email, hãy kiểm tra thư mục spam.</span>
            </p>

            <ResendVerificationButton key={email} email={email} />
          </>
        ) : (
          <p className="rounded-xl border border-border/70 bg-background/50 p-4 text-sm leading-6 text-muted-foreground">
            Trang này không có thông tin email vừa đăng ký. Nếu đã đăng ký, hãy
            kiểm tra hộp thư của bạn.
          </p>
        )}
      </div>
    </AuthCardShell>
  );
}
