import { Cpu, CreditCard, RefreshCw, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { policyLinks } from "@/features/policies/links";

const exploreLinks = [
  { to: "/", label: "Trang chủ" },
  { to: "/products", label: "Tất cả sản phẩm" },
  { to: "/products?sort=NEWEST", label: "Sản phẩm mới" },
  { to: "/compare", label: "So sánh thông số" },
];

const accountLinks = [
  { to: "/account/profile", label: "Hồ sơ tài khoản" },
  { to: "/account/orders", label: "Đơn hàng của tôi" },
  { to: "/track-order", label: "Tra cứu đơn qua email" },
  { to: "/account/wishlist", label: "Sản phẩm yêu thích" },
  { to: "/account/addresses", label: "Sổ địa chỉ" },
];

const commitments = [
  {
    icon: ShieldCheck,
    title: "Bảo hành chính hãng",
    description: "Sản phẩm nguồn gốc rõ ràng, đầy đủ thông số kỹ thuật.",
  },
  {
    icon: CreditCard,
    title: "Thanh toán an toàn",
    description: "Hỗ trợ đa dạng phương thức thanh toán trực tuyến và COD.",
  },
  {
    icon: RefreshCw,
    title: "Đổi trả minh bạch",
    description: "Quy trình yêu cầu đổi trả rõ ràng ngay trong tài khoản.",
  },
];

export function StorefrontFooter() {
  return (
    <footer className="relative mt-16 border-t border-border/80 bg-card/70">
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-primary/35 to-transparent"
      />

      <div className="mx-auto grid w-full max-w-[1400px] gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.35fr_0.85fr_0.85fr_1.25fr] lg:px-8">
        <div className="space-y-4">
          <Link
            to="/"
            className="inline-flex w-fit items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex size-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <Cpu aria-hidden="true" className="size-5" strokeWidth={1.7} />
            </span>
            <span className="flex flex-col">
              <span className="text-lg leading-tight font-bold tracking-tight">
                Electronics<span className="text-primary">.</span>
              </span>
              <span className="text-[10px] font-semibold tracking-[0.24em] text-muted-foreground uppercase">
                Store
              </span>
            </span>
          </Link>

          <p className="max-w-xs text-sm leading-6 text-muted-foreground">
            Nền tảng mua sắm thiết bị công nghệ chính hãng với trải nghiệm tra
            cứu cấu hình và so sánh thông số trực quan.
          </p>
        </div>

        <div className="space-y-3.5">
          <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
            Khám phá
          </h2>
          <ul className="space-y-2.5 text-sm">
            {exploreLinks.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-muted-foreground transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3.5">
          <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
            Tài khoản
          </h2>
          <ul className="space-y-2.5 text-sm">
            {accountLinks.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-muted-foreground transition-colors duration-150 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3.5">
          <h2 className="text-xs font-semibold tracking-wider text-foreground uppercase">
            Cam kết dịch vụ
          </h2>
          <ul className="space-y-3">
            {commitments.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background/70 text-primary">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{title}</p>
                  <p className="text-xs leading-5 text-muted-foreground">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <nav aria-label="Chính sách hệ thống" className="flex flex-col items-start gap-2 border-t border-border/60 pt-4 text-sm">
            {policyLinks.map((policy) => (
              <Link key={policy.to} to={policy.to} className="text-muted-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {policy.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Electronics Store. Bảo lưu mọi quyền.</p>
          <p className="text-muted-foreground/80">
            Thiết bị công nghệ chọn lọc • Tra cứu &amp; So sánh thông số
          </p>
        </div>
      </div>
    </footer>
  );
}
