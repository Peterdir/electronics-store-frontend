import { ArrowRightLeft, Cpu, Grid2X2, House, Package, ShoppingCart, TicketPercent } from "lucide-react"
import * as m from "motion/react-m"
import { useSyncExternalStore } from "react"
import { Link, NavLink, useLocation, useMatch, useNavigate } from "react-router"
import { UserMenu } from "@/features/auth/components/UserMenu"
import { useCart } from "@/features/cart/useCart"
import { SearchBar } from "@/features/catalog/components/SearchBar"
import { SPRING_INDICATOR, SPRING_SNAPPY } from "@/shared/motion"

const navigation = [
    { to: "/", label: "Trang chủ", icon: House, end: true },
    { to: "/products", label: "Sản phẩm", icon: Grid2X2, end: false },
    { to: "/coupons", label: "Ưu đãi", icon: TicketPercent, end: false },
    { to: "/compare", label: "So sánh", icon: ArrowRightLeft, end: false },
    { to: "/track-order", label: "Tra cứu đơn", icon: Package, end: false },
]

function subscribeScroll(callback: () => void) {
    window.addEventListener("scroll", callback, { passive: true })
    return () => window.removeEventListener("scroll", callback)
}

function getScrolledSnapshot() {
    return window.scrollY > 12
}

function getServerScrolledSnapshot() {
    return false
}

export function StorefrontHeader() {
    const cart = useCart()
    const scrolled = useSyncExternalStore(
        subscribeScroll,
        getScrolledSnapshot,
        getServerScrolledSnapshot,
    )
    const { pathname, search } = useLocation()
    const isProductList = Boolean(useMatch("/products"))
    const navigate = useNavigate()
    const keyword = isProductList ? (new URLSearchParams(search).get("q") ?? "").trim() : ""
    const cartStatus = cart.isMerging ? "đang đồng bộ sản phẩm"
        : cart.isLoading ? "đang tải số lượng sản phẩm"
        : cart.error ? "chưa tải được số lượng sản phẩm"
        : `${cart.totalItems} sản phẩm`
    const cartBadgeText = cart.isMerging || cart.isLoading ? "…"
        : cart.error ? "!"
        : cart.totalItems > 99 ? "99+"
        : String(cart.totalItems)

    function searchProducts(nextKeyword: string) {
        const params = new URLSearchParams()
        if (nextKeyword) params.set("q", nextKeyword)
        else params.delete("q")
        params.set("page", "1")
        navigate(`/products?${params}`)
    }

    return (
        <header
            className={`surface-glass sticky top-0 z-30 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
                scrolled
                    ? "border-border/90 shadow-[0_12px_32px_-16px_rgb(0_0_0/0.75)]"
                    : "border-border/60 shadow-none"
            }`}
        >
            <div className="mx-auto grid w-full max-w-[1400px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-4 pt-2.5 sm:px-6 lg:h-15 lg:grid-cols-[auto_auto_minmax(0,1fr)_auto] lg:gap-x-6 lg:gap-y-0 lg:py-0 lg:px-8">
                <Link
                    to="/"
                    aria-label="Electronics Store — Trang chủ"
                    className="group col-start-1 row-start-1 flex w-fit min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary transition-all duration-300 group-hover:border-primary/50 group-hover:bg-primary/15 group-hover:shadow-[0_0_22px_-6px_color-mix(in_oklab,var(--primary)_60%,transparent)]">
                        <Cpu aria-hidden="true" className="size-5 transition-transform duration-300 group-hover:scale-105" strokeWidth={1.7} />
                    </span>
                    <span className="flex flex-col">
                        <span className="text-base leading-tight font-bold tracking-tight sm:text-lg">Electronics<span className="text-primary">.</span></span>
                        <span className="text-[9px] font-semibold tracking-[0.24em] text-muted-foreground uppercase">Store</span>
                    </span>
                </Link>

                <SearchBar
                    key={`${pathname}:${keyword}`}
                    initialValue={keyword}
                    onSearch={searchProducts}
                    className="col-span-2 row-start-2 lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:mx-auto lg:w-full lg:max-w-lg"
                />

                <div className="col-start-2 row-start-1 flex items-center justify-end gap-1.5 sm:gap-2.5 lg:col-start-4 lg:row-start-1">
                    <Link
                        to="/account/orders"
                        className="hidden min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-200 hover:bg-accent/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:inline-flex"
                    >
                        <Package aria-hidden="true" className="size-3.5" />Đơn hàng
                    </Link>
                    <UserMenu />
                    <span aria-hidden="true" className="hidden h-6 w-px bg-border/80 sm:block" />
                    <Link
                        to="/cart"
                        aria-label={`Giỏ hàng, ${cartStatus}`}
                        className="group flex min-h-9 items-center gap-2 rounded-xl border border-transparent px-2 py-1 transition-all duration-200 hover:border-border/70 hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-2.5"
                    >
                        <span className="relative flex size-6 items-center justify-center">
                            <ShoppingCart aria-hidden="true" className="size-5 transition-transform duration-200 group-hover:scale-105" strokeWidth={1.7} />
                            <m.span
                                key={cartBadgeText}
                                initial={{ scale: 0.72 }}
                                animate={{ scale: 1 }}
                                transition={SPRING_SNAPPY}
                                aria-hidden="true"
                                className="absolute -top-1.5 -right-2 flex h-4.5 min-w-4.5 items-center justify-center rounded-full border-2 border-card bg-primary px-1 text-[10px] font-bold tabular-nums text-primary-foreground shadow-[0_2px_8px_color-mix(in_oklab,var(--primary)_40%,transparent)]"
                            >
                                {cartBadgeText}
                            </m.span>
                        </span>
                        <span className="hidden text-xs font-semibold 2xl:block">Giỏ hàng</span>
                    </Link>
                </div>

                <nav
                    aria-label="Điều hướng chính"
                    className="col-span-2 row-start-3 -mx-4 flex items-center justify-between gap-4 border-t border-border/50 px-4 sm:-mx-6 sm:px-6 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mx-0 lg:border-t-0 lg:px-0"
                >
                    <div className="flex min-w-0 items-center gap-3 overflow-x-auto sm:gap-6 lg:gap-4">
                        {navigation.map(({ to, label, icon: Icon, end }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={end}
                                className={({ isActive }) =>
                                    `relative flex h-10 shrink-0 items-center gap-1.5 text-xs font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:text-sm lg:h-15 ${
                                        isActive
                                            ? "text-primary"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <Icon aria-hidden="true" className="size-3.5 sm:size-4" />
                                        <span>{label}</span>
                                        {isActive && (
                                            <m.span
                                                layoutId="storefront-nav-indicator"
                                                transition={SPRING_INDICATOR}
                                                aria-hidden="true"
                                                className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary shadow-[0_0_12px_color-mix(in_oklab,var(--primary)_70%,transparent)]"
                                            />
                                        )}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </div>
                    <Link
                        to="/account/orders"
                        className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors duration-200 hover:bg-accent/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
                    >
                        <Package aria-hidden="true" className="size-3.5" />
                        <span className="hidden sm:inline">Đơn hàng</span>
                    </Link>
                </nav>
            </div>
        </header>
    )
}
