import { useLayoutEffect } from "react";
import { Link, NavLink, useLocation, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { ApiError } from "@/shared/api/errors";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { formatDateTime } from "@/lib/format";
import { policyLinks } from "../links";
import { usePolicy } from "../queries";
import { PolicyContent } from "../components/PolicyContent";

export function PolicyPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { key, hash } = useLocation();
  const query = usePolicy(slug);
  const missing = !slug || (query.error instanceof ApiError && query.error.status === 404);

  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [key, hash]);

  return (
    <PageTransition>
      <div className="mx-auto max-w-5xl space-y-6">
        <Link to="/" className="inline-flex items-center gap-2 rounded-lg text-sm text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">
          <ArrowLeft aria-hidden="true" className="size-4" /> Trang chủ
        </Link>
        <nav aria-label="Chính sách hệ thống" className="flex flex-wrap gap-2">
          {policyLinks.map((policy) => (
            <NavLink key={policy.to} to={policy.to} className={({ isActive }) => `rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring ${isActive ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}>
              {policy.label}
            </NavLink>
          ))}
        </nav>
        <article aria-busy={query.isPending && !missing} className="surface-elevated min-w-0 rounded-2xl border border-border/80 p-5 sm:p-8">
          {missing ? (
            <div role="status" className="space-y-3">
              <h1 className="text-xl font-semibold">Không tìm thấy chính sách</h1>
              <p className="text-sm text-muted-foreground">Chính sách này không tồn tại hoặc đã ngừng áp dụng. Bạn có thể chọn chính sách khác ở phía trên.</p>
            </div>
          ) : query.isPending ? (
            <div className="space-y-4">
              <p role="status" className="sr-only">Đang tải chính sách…</p>
              <SkeletonBlock className="h-9 w-3/4" />
              <SkeletonBlock className="h-4 w-48" />
              <SkeletonBlock className="h-40 w-full" />
            </div>
          ) : query.isError ? (
            <div role="alert" className="space-y-4">
              <h1 className="text-xl font-semibold">Không tải được chính sách</h1>
              <p className="text-sm text-muted-foreground">Vui lòng kiểm tra kết nối và thử lại.</p>
              <button type="button" onClick={() => void query.refetch()} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">Thử lại</button>
            </div>
          ) : (
            <>
              <header className="mb-6 space-y-3 border-b border-border/70 pb-6">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{query.data.title}</h1>
                <p className="text-xs text-muted-foreground">Cập nhật ngày <time dateTime={query.data.updatedAt}>{formatDateTime(query.data.updatedAt)}</time></p>
              </header>
              <div className="overflow-x-auto"><PolicyContent content={query.data.content} /></div>
            </>
          )}
        </article>
      </div>
    </PageTransition>
  );
}
