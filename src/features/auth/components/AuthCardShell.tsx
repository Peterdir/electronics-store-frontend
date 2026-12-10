import type { ReactNode } from "react";
import { Link } from "react-router";
import { ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/shared/components/BrandLogo";
import { PageTransition } from "@/shared/motion/PageTransition";

const BRAND_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Chính hãng & bảo hành minh bạch",
    description: "Tra cứu đơn hàng và hóa đơn điện tử mọi lúc.",
  },
  {
    icon: SlidersHorizontal,
    title: "So sánh cấu hình trực quan",
    description: "Lưu sản phẩm quan tâm, đồng bộ giỏ hàng đa thiết bị.",
  },
  {
    icon: Sparkles,
    title: "Ưu đãi thành viên độc quyền",
    description: "Áp mã giảm giá và thanh toán nhanh hơn với địa chỉ đã lưu.",
  },
] as const;

interface AuthCardShellProps {
  badge?: string;
  title: string;
  titleAccent?: string;
  subtitle?: string;
  authMode?: "login" | "register";
  panelHeading?: string;
  panelHighlight?: string;
  panelDescription?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
}

export function AuthCardShell({
  badge,
  title,
  titleAccent,
  subtitle,
  authMode,
  panelHeading = "Kết nối công nghệ,",
  panelHighlight = "nâng tầm trải nghiệm",
  panelDescription = "Đồng bộ giỏ hàng, theo dõi đơn hàng theo thời gian thực, lưu cấu hình yêu thích và tận hưởng ưu đãi dành riêng cho thành viên TEC.",
  children,
  footer,
  maxWidthClass = "max-w-md lg:max-w-[960px]",
}: AuthCardShellProps) {
  return (
    <PageTransition>
      <div className="relative isolate flex min-h-[calc(100vh-14rem)] items-center justify-center py-6 sm:py-10">
        <div
          aria-hidden="true"
          className="tech-grid-bg pointer-events-none absolute inset-0 -z-10 opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 55% 45% at 50% 35%, rgb(103 232 249 / 0.1), transparent 70%), " +
              "radial-gradient(ellipse 40% 40% at 65% 65%, rgb(167 139 250 / 0.08), transparent 70%)",
          }}
        />

        <section
          className={cn(
            "surface-elevated relative mx-auto grid w-full overflow-hidden rounded-3xl border border-border/80 text-card-foreground shadow-2xl lg:grid-cols-[1.02fr_1fr]",
            maxWidthClass,
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-primary/55 to-transparent"
          />

          <aside className="relative isolate hidden flex-col justify-between overflow-hidden border-r border-border/70 bg-gradient-to-br from-slate-50 via-white to-sky-50/70 p-9 dark:bg-none dark:bg-[#0e1522] lg:flex lg:p-10">
            <div
              aria-hidden="true"
              className="tech-grid-bg pointer-events-none absolute inset-0 -z-10 opacity-65"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(ellipse 75% 60% at 15% 15%, rgb(103 232 249 / 0.14), transparent 65%), " +
                  "radial-gradient(ellipse 65% 55% at 95% 95%, rgb(167 139 250 / 0.13), transparent 65%)",
              }}
            />

            <div>
              <Link
                to="/"
                aria-label="TEC — Trang chủ"
                className="inline-flex w-fit rounded-xl outline-none transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <BrandLogo showTagline className="h-14" />
              </Link>

              <div className="mt-8 space-y-6 pb-8">
                <div className="space-y-3">
                  <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-primary uppercase">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]"
                    />
                    TEC • Thiết bị công nghệ chính hãng
                  </p>

                  <h2 className="text-2xl leading-tight font-semibold tracking-tight text-foreground xl:text-[1.75rem]">
                    {panelHeading}{" "}
                    <span className="bg-gradient-to-r from-primary via-sky-600 to-violet-600 bg-clip-text text-transparent dark:from-primary dark:via-cyan-200 dark:to-violet-300">
                      {panelHighlight}
                    </span>
                  </h2>

                  <p className="text-sm leading-6 text-muted-foreground">
                    {panelDescription}
                  </p>
                </div>

                <ul className="space-y-3">
                  {BRAND_HIGHLIGHTS.map(({ icon: Icon, title: itemTitle, description }) => (
                    <li
                      key={itemTitle}
                      className="flex items-start gap-3 rounded-2xl border border-border/60 bg-card/65 p-3.5 backdrop-blur-sm dark:bg-card/45"
                    >
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium text-foreground">
                          {itemTitle}
                        </p>
                        <p className="text-xs leading-5 text-muted-foreground">
                          {description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border/60 pt-4 text-xs text-muted-foreground">
              <span>Technology, Experience &amp; Connection</span>
              <span className="font-medium text-primary">TEC Store</span>
            </div>
          </aside>

          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
            <div className="mb-6 flex justify-center border-b border-border/60 pb-5 lg:hidden">
              <Link
                to="/"
                aria-label="TEC — Trang chủ"
                className="inline-flex rounded-xl outline-none transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <BrandLogo showTagline className="h-12 sm:h-14" />
              </Link>
            </div>

            {authMode && (
              <nav
                aria-label="Chuyển đổi đăng nhập và đăng ký"
                className="mb-6 grid grid-cols-2 rounded-xl border border-border/70 bg-muted/60 p-1"
              >
                <Link
                  to="/login"
                  aria-current={authMode === "login" ? "page" : undefined}
                  className={cn(
                    "flex min-h-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-ring",
                    authMode === "login"
                      ? "bg-card text-foreground shadow-sm ring-1 ring-border/70"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  aria-current={authMode === "register" ? "page" : undefined}
                  className={cn(
                    "flex min-h-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-ring",
                    authMode === "register"
                      ? "bg-card text-foreground shadow-sm ring-1 ring-border/70"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Đăng ký
                </Link>
              </nav>
            )}

            <header className="space-y-2">
              {badge && (
                <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-primary uppercase">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]"
                  />
                  {badge}
                </p>
              )}

              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-[1.75rem] sm:leading-tight">
                {title}
                {titleAccent && (
                  <>
                    {" "}
                    <span className="bg-gradient-to-r from-primary via-sky-600 to-violet-600 bg-clip-text text-transparent dark:from-primary dark:via-cyan-200 dark:to-violet-300">
                      {titleAccent}
                    </span>
                  </>
                )}
              </h1>

              {subtitle && (
                <p className="text-sm leading-6 text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </header>

            {children}

            {footer && (
              <div className="mt-6 border-t border-border/60 pt-5 text-sm text-muted-foreground">
                {footer}
              </div>
            )}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
