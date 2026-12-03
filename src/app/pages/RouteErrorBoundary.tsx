import { AlertTriangle, Compass, Home } from "lucide-react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { ErrorStateShell } from "./ErrorStateShell";
import { ForbiddenPage } from "./ForbiddenPage";

export function RouteErrorBoundary() {
  const error = useRouteError();

  let code: string | undefined;
  let badge = "Đã xảy ra lỗi";
  let tone: "primary" | "destructive" = "destructive";
  let title = "Đã xảy ra lỗi";
  let description = "Không thể tải nội dung này.";
  let icon = <AlertTriangle aria-hidden="true" className="size-6" />;

  if (isRouteErrorResponse(error)) {
    if (error.status === 403) {
      return <ForbiddenPage />;
    } else if (error.status === 404) {
      code = "404";
      badge = "Lỗi 404";
      tone = "primary";
      title = "Không tìm thấy nội dung";
      description = "Nội dung bạn cần có thể đã bị xóa hoặc không tồn tại.";
      icon = <Compass aria-hidden="true" className="size-6" />;
    }
  }

  return (
    <ErrorStateShell
      code={code}
      badge={badge}
      tone={tone}
      icon={icon}
      title={title}
      description={description}
      actions={
        <Link
          to="/"
          className="btn-sheen inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Home aria-hidden="true" className="size-4" />
          <span>Về trang chủ</span>
        </Link>
      }
    />
  );
}
