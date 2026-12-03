import { ArrowUpRight, Cpu } from "lucide-react";
import { Suspense } from "react";
import { Link, Outlet } from "react-router";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";
import { UserMenu } from "@/features/auth/components/UserMenu";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";

export function AdminLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#admin-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        Đến nội dung chính
      </a>

      <header className="surface-glass sticky top-0 z-30 border-b border-border/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
        />

        <div className="mx-auto flex min-h-16 max-w-screen-2xl flex-wrap items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <Link
            to="/admin"
            className="flex items-center gap-3 rounded-xl font-semibold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/35 bg-primary/10 text-primary shadow-[0_0_20px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
            >
              <Cpu className="size-4" />
            </span>
            <span>Electronics Store</span>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              Quản trị
            </span>
          </Link>

          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <UserMenu />

            <Link
              to="/"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background/60 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
            >
              <span>Về trang chủ</span>
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-screen-2xl md:grid-cols-[16rem_minmax(0,1fr)]">
        <AdminSidebar />

        <main
          id="admin-content"
          tabIndex={-1}
          className="min-w-0 p-4 focus-visible:outline-2 focus-visible:outline-ring sm:p-6 lg:p-8"
        >
          <Suspense
            fallback={
              <div className="space-y-6">
                <p role="status" className="sr-only">
                  Đang tải nội dung quản trị…
                </p>
                <div className="space-y-2 border-b border-border/60 pb-5">
                  <SkeletonBlock className="h-8 w-56" />
                  <SkeletonBlock className="h-4 w-80" />
                </div>
                <SkeletonBlock className="h-16 w-full rounded-2xl" />
                <SkeletonBlock className="h-72 w-full rounded-2xl" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
