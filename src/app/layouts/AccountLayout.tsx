import {
  Heart,
  KeyRound,
  MapPin,
  Package,
  Star,
  TicketPercent,
  User,
} from "lucide-react";
import * as m from "motion/react-m";
import { NavLink, Outlet } from "react-router";
import { UserAvatar } from "@/features/auth/components/UserAvatar";
import { useMe } from "@/features/auth/queries";
import { useSession } from "@/shared/auth/session.store";
import { SPRING_SNAPPY } from "@/shared/motion/presets";

const accountLinks = [
  { to: "/account/coupons", label: "Mã giảm giá của tôi", icon: TicketPercent },
  {
    to: "/account/profile",
    label: "Hồ sơ",
    icon: User,
  },
  {
    to: "/account/addresses",
    label: "Sổ địa chỉ",
    icon: MapPin,
  },
  {
    to: "/account/password",
    label: "Đổi mật khẩu",
    icon: KeyRound,
  },
  {
    to: "/account/orders",
    label: "Đơn hàng",
    icon: Package,
  },
  {
    to: "/account/reviews",
    label: "Đánh giá của tôi",
    icon: Star,
  },
  {
    to: "/account/wishlist",
    label: "Sản phẩm yêu thích",
    icon: Heart,
  },
] as const;

export function AccountLayout() {
  const user = useSession((state) => state.user);
  const profileQuery = useMe();
  const profile =
    profileQuery.data?.id === user?.id ? profileQuery.data : undefined;
  const hasPassword = profile?.hasPassword ?? user?.hasPassword ?? true;
  const avatarUrl = profile?.avatarUrl ?? user?.avatarUrl;
  const initial = (
    profile?.fullName?.trim()?.[0] ??
    user?.fullName?.trim()?.[0] ??
    user?.email?.[0] ??
    "U"
  ).toLocaleUpperCase("vi-VN");

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="surface-elevated relative min-w-0 self-start overflow-hidden rounded-2xl border border-border/80 p-4 shadow-xl lg:sticky lg:top-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
        />

        <div className="mb-4 flex items-center gap-3 border-b border-border/60 pb-4">
          <UserAvatar
            avatarUrl={avatarUrl}
            fallback={initial}
            className="size-10 rounded-xl border border-primary/30 text-sm shadow-[0_0_20px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
          />
          <div className="min-w-0">
            <p className="text-base font-semibold tracking-tight text-foreground">
              Tài khoản
            </p>
            {user?.email && (
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            )}
          </div>
        </div>

        <nav
          aria-label="Điều hướng tài khoản"
          className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {accountLinks.map((item) => {
            const Icon = item.icon;
            const label =
              item.to === "/account/password" && !hasPassword
                ? "Thiết lập mật khẩu"
                : item.label;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to !== "/account/orders"}
                className={({ isActive }) =>
                  `relative flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <m.span
                        layoutId="account-nav-indicator"
                        transition={SPRING_SNAPPY}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-xl border border-primary/30 bg-primary/12 shadow-[inset_0_1px_0_var(--hairline-highlight)]"
                      />
                    )}
                    <Icon
                      aria-hidden="true"
                      className="relative z-10 size-4 shrink-0"
                    />
                    <span className="relative z-10">{label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
