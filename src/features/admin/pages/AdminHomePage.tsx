import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { hasPermission } from "@/shared/auth/permissions";
import { useSession } from "@/shared/auth/session.store";
import { PageTransition } from "@/shared/motion/PageTransition";
import { AdminPageHeader } from "../components/AdminPageHeader";
import { AdminNavIcon } from "../components/AdminSidebar";
import { adminNavigation } from "../navigation";

export function AdminHomePage() {
  const role = useSession((state) => state.user?.role);
  const quickLinks = adminNavigation.filter(
    (item) => item.to !== "/admin" && hasPermission(item.permission, role),
  );

  return (
    <PageTransition>
      <section className="surface-elevated relative overflow-hidden rounded-2xl border border-border/80 p-5 shadow-xl sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        />

        <AdminPageHeader
          title="Trang quản trị"
          description="Chào mừng bạn đến khu vực quản trị cửa hàng."
        />

        {quickLinks.length > 0 && (
          <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background/45 p-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                    <AdminNavIcon to={item.to} className="size-4" />
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                />
              </Link>
            ))}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
