import { Home, LogIn, ShieldAlert } from "lucide-react";
import { Link } from "react-router";
import { ErrorStateShell } from "./ErrorStateShell";

export function ForbiddenPage() {
  return (
    <ErrorStateShell
      code="403"
      badge="Lỗi 403"
      tone="warning"
      icon={<ShieldAlert aria-hidden="true" className="size-6" />}
      title="Bạn không có quyền truy cập"
      description="Tài khoản hiện tại không được phép xem nội dung này."
      actions={
        <>
          <Link
            to="/"
            className="btn-sheen inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Home aria-hidden="true" className="size-4" />
            <span>Về trang chủ</span>
          </Link>

          <Link
            to="/login"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border/80 bg-background/60 px-5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <LogIn aria-hidden="true" className="size-4" />
            <span>Đăng nhập</span>
          </Link>
        </>
      }
    />
  );
}
