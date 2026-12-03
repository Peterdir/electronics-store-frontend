import {
  Award,
  BarChart3,
  Boxes,
  Circle,
  FolderTree,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  ShoppingBag,
  TicketPercent,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import * as m from "motion/react-m";
import { useRef, useState } from "react";
import { NavLink } from "react-router";
import { hasPermission } from "@/shared/auth/permissions";
import { useSession } from "@/shared/auth/session.store";
import { SPRING_SNAPPY } from "@/shared/motion/presets";
import { adminNavigation } from "../navigation";

const navIcons: Record<string, LucideIcon> = {
  "/admin/reports": BarChart3,
  "/admin/dashboard": LayoutDashboard,
  "/admin/users": Users,
  "/admin/coupons": TicketPercent,
  "/admin/reviews": MessageSquare,
  "/admin/return-requests": RotateCcw,
  "/admin/inventory": Boxes,
  "/admin/orders": ShoppingBag,
  "/admin/categories": FolderTree,
  "/admin/brands": Award,
  "/admin/products": Package,
};

export function AdminNavIcon({
  to,
  className,
}: {
  to: string;
  className?: string;
}) {
  const Icon = navIcons[to] ?? Circle;
  return <Icon aria-hidden="true" className={className} />;
}

export function AdminSidebar() {
  const role = useSession((state) => state.user?.role);
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const visibleItems = adminNavigation.filter((item) =>
    hasPermission(item.permission, role),
  );

  function closeAndFocusToggle() {
    setIsOpen(false);
    toggleRef.current?.focus();
  }

  function handleNavigation() {
    if (window.matchMedia("(min-width: 768px)").matches) {
      return;
    }

    setIsOpen(false);
    document.getElementById("admin-content")?.focus();
  }

  return (
    <aside
      className="min-w-0 border-b border-border/80 bg-card/85 p-4 backdrop-blur-md md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:overflow-y-auto md:border-r md:border-b-0"
      onKeyDown={(event) => {
        if (
          event.key === "Escape" &&
          isOpen &&
          !window.matchMedia("(min-width: 768px)").matches
        ) {
          event.preventDefault();
          closeAndFocusToggle();
        }
      }}
    >
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="admin-navigation"
        onClick={() => setIsOpen((current) => !current)}
        className="flex min-h-11 w-full items-center justify-between rounded-xl border border-border/80 bg-background/50 px-3.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-ring md:hidden"
      >
        <span>Điều hướng quản trị</span>
        {isOpen ? (
          <X aria-hidden="true" className="size-4" />
        ) : (
          <Menu aria-hidden="true" className="size-4" />
        )}
      </button>

      <div
        id="admin-navigation"
        className={`${isOpen ? "block" : "hidden"} mt-3 md:mt-0 md:block`}
      >
        <div className="mb-3 flex items-center justify-between gap-2 px-3">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Điều hướng
          </p>
          {role && (
            <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-primary">
              {role}
            </span>
          )}
        </div>

        <nav aria-label="Điều hướng quản trị" className="space-y-1">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={(event) => {
                if (
                  event.button !== 0 ||
                  event.ctrlKey ||
                  event.metaKey ||
                  event.shiftKey ||
                  event.altKey
                ) {
                  return;
                }

                handleNavigation();
              }}
              className={({ isActive }) =>
                [
                  "relative flex min-h-10.5 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-ring",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <m.span
                      layoutId="admin-nav-indicator"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-xl border border-primary/35 bg-primary/12 shadow-[inset_0_1px_0_var(--hairline-highlight)]"
                    />
                  )}
                  <AdminNavIcon
                    to={item.to}
                    className="relative z-10 size-4 shrink-0"
                  />
                  <span className="relative z-10 truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
