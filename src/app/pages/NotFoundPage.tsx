import { Compass, Home, ShoppingBag } from "lucide-react";
import { Link } from "react-router";
import { ErrorStateShell } from "./ErrorStateShell";

export function NotFoundPage() {
  return (
    <ErrorStateShell
      code="404"
      badge="Lỗi 404"
      tone="primary"
      icon={<Compass aria-hidden="true" className="size-6" />}
      title="Không tìm thấy trang"
      description="Đường dẫn này không tồn tại hoặc đã bị thay đổi."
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
            to="/products"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border/80 bg-background/60 px-5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ShoppingBag aria-hidden="true" className="size-4" />
            <span>Khám phá sản phẩm</span>
          </Link>
        </>
      }
    />
  );
}
