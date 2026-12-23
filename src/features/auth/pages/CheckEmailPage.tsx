import { Inbox } from "lucide-react";
import { Link, useLocation } from "react-router";
import { EmailLinkNotice } from "@/shared/components/EmailLinkNotice";
import { AuthCardShell } from "../components/AuthCardShell";
import { ResendVerificationButton } from "../components/ResendVerificationButton";

export function CheckEmailPage() {
  const location = useLocation();
  const state = location.state as { email?: unknown } | null;
  const email = typeof state?.email === "string" ? state.email : "";

  return (
    <AuthCardShell
      badge="Xác thực tài khoản"
      title="Kiểm tra"
      titleAccent="hộp thư"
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
            <EmailLinkNotice kind="verify">
              Mở thư từ TEC trong hộp thư{" "}
              <strong className="break-all font-semibold">{email}</strong>{" "}
              và chọn “Xác thực email” để kích hoạt tài khoản.
            </EmailLinkNotice>

            <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
              <Inbox aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>Chưa thấy email? Hãy kiểm tra cả thư mục thư rác.</span>
            </p>

            <ResendVerificationButton key={email} email={email} />
          </>
        ) : (
          <p className="rounded-xl border border-border/70 bg-background/50 p-4 text-sm leading-6 text-muted-foreground">
            Hãy mở thư xác thực từ TEC tại địa chỉ bạn đã đăng ký. Nếu cần
            liên kết mới, hãy đăng nhập để yêu cầu gửi lại.
          </p>
        )}
      </div>
    </AuthCardShell>
  );
}
