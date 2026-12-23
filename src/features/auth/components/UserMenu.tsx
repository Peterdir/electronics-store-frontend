import { Link } from "react-router"
import { Menu } from "@base-ui/react/menu"
import { ChevronDown, Heart, LogOut, Package, UserRound, TicketPercent } from "lucide-react"
import { useLogout, useMe } from "@/features/auth/queries"
import { useSession } from "@/shared/auth/session.store"
import { UserAvatar } from "./UserAvatar"

export function UserMenu() {
    const user = useSession((state) => state.user)
    const profileQuery = useMe()
    const logoutMutation = useLogout()

    function handleLogout() {
        if (logoutMutation.isPending) return

        const token = useSession.getState().token

        logoutMutation.mutate(token)
    }

    if (!user) {
        return (
            <Link
                to="/login"
                className="flex min-h-9 items-center gap-2 rounded-xl border border-transparent px-2 py-1 text-xs transition-all duration-200 hover:border-border/70 hover:bg-accent/60 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-2.5"
                aria-label="Đăng nhập tài khoản"
            >
                <UserRound aria-hidden="true" className="size-5" strokeWidth={1.7} />
                <span className="hidden text-left sm:block">
                    <span className="block text-[10px] leading-tight text-muted-foreground">Xin chào!</span>
                    <span className="block text-xs font-semibold">Đăng nhập</span>
                </span>
            </Link>
        )
    }

    const profile = profileQuery.data?.id === user.id ? profileQuery.data : undefined
    const displayName =
        profile?.fullName?.trim() || user.fullName?.trim() || "Người dùng"
    const avatarUrl = profile?.avatarUrl ?? user.avatarUrl

    return (
        <Menu.Root>
            <Menu.Trigger aria-label={`Tài khoản của ${displayName}`} title={displayName} className="group flex min-h-9 items-center gap-2 rounded-xl border border-transparent px-2 py-1 text-left outline-none transition-all duration-200 hover:border-border/70 hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:border-border/80 data-[popup-open]:bg-accent/70 sm:px-2.5">
                <UserAvatar
                    avatarUrl={avatarUrl}
                    fallback={displayName.charAt(0).toLocaleUpperCase("vi-VN")}
                    className="size-7 rounded-full text-xs ring-1 ring-primary/30 transition-colors group-hover:ring-primary/50"
                />
                <span className="hidden min-w-0 sm:block">
                    <span className="block text-[10px] leading-tight text-muted-foreground">Xin chào,</span>
                    <span className="block max-w-28 truncate text-xs font-semibold">{displayName}</span>
                </span>
                <ChevronDown aria-hidden="true" className="hidden size-3.5 text-muted-foreground transition-transform duration-200 group-data-[popup-open]:rotate-180 sm:block" />
            </Menu.Trigger>
            <Menu.Portal>
                <Menu.Positioner align="end" sideOffset={10} className="z-50">
                    <Menu.Popup className="surface-glass w-64 max-w-[calc(100vw-2rem)] origin-[var(--transform-origin)] rounded-xl border border-border/80 p-1.5 text-popover-foreground shadow-2xl outline-none transition-[transform,opacity] duration-180 ease-out data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0">
                        <div className="px-3 py-3">
                            <p className="text-xs text-muted-foreground">Tài khoản của bạn</p>
                            <p className="mt-1 break-words text-sm font-semibold">{displayName}</p>
                        </div>
                        <Menu.Separator className="mx-2 mb-1 h-px bg-border/80" />
                        <Menu.LinkItem render={<Link to="/account/profile" />} closeOnClick className="group/item flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors outline-none data-[highlighted]:bg-accent/70">
                            <UserRound aria-hidden="true" className="size-4 text-muted-foreground transition-colors group-data-[highlighted]/item:text-primary" />Hồ sơ tài khoản
                        </Menu.LinkItem>
                        <Menu.LinkItem render={<Link to="/account/orders" />} closeOnClick className="group/item flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors outline-none data-[highlighted]:bg-accent/70">
                            <Package aria-hidden="true" className="size-4 text-muted-foreground transition-colors group-data-[highlighted]/item:text-primary" />Đơn hàng của tôi
                        </Menu.LinkItem>
                        <Menu.LinkItem render={<Link to="/account/wishlist" />} closeOnClick className="group/item flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors outline-none data-[highlighted]:bg-accent/70">
                            <Heart aria-hidden="true" className="size-4 text-muted-foreground transition-colors group-data-[highlighted]/item:text-primary" />Sản phẩm yêu thích
                        </Menu.LinkItem>
                        <Menu.LinkItem render={<Link to="/account/coupons" />} closeOnClick className="group/item flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors outline-none data-[highlighted]:bg-accent/70">
                            <TicketPercent aria-hidden="true" className="size-4 text-muted-foreground" />Mã giảm giá của tôi
                        </Menu.LinkItem>
                        <Menu.Separator className="mx-2 my-1 h-px bg-border/80" />
                        <Menu.Item disabled={logoutMutation.isPending} closeOnClick={false} onClick={handleLogout} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm text-destructive transition-colors outline-none data-[highlighted]:bg-destructive/12 data-[disabled]:opacity-50">
                            <LogOut aria-hidden="true" className="size-4" />
                            {logoutMutation.isPending ? "Đang đăng xuất..." : "Đăng xuất"}
                        </Menu.Item>
                    </Menu.Popup>
                </Menu.Positioner>
            </Menu.Portal>
        </Menu.Root>
    )
}
