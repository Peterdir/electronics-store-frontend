import { Heart, LoaderCircle, RefreshCw } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { isExpired } from "@/shared/auth/jwt";
import { useSession } from "@/shared/auth/session.store";
import type { ID } from "@/shared/types/common";
import { useSetWishlist, useWishlistState } from "../queries";

interface WishlistToggleButtonProps {
  productId: ID;
  productName: string;
  compact?: boolean;
}

export function WishlistToggleButton({ productId, productName, compact = false }: WishlistToggleButtonProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { submit } = useSetWishlist();
  const { query, productIds, authenticated, busy } = useWishlistState();
  const selected = productIds.has(productId);
  const ready = query.isSuccess;
  const waitingForData = !ready && query.fetchStatus !== "idle";
  const disabled = authenticated && (busy || waitingForData);

  function handleClick() {
    const { user, token } = useSession.getState();
    if (!user || !token || isExpired(token)) {
      toast.info("Đăng nhập để lưu sản phẩm yêu thích.", {
        id: "wishlist-login",
        position: "bottom-right",
        duration: 3000,
        action: {
          label: "Đăng nhập",
          onClick: () => navigate("/login", { state: { from: location } }),
        },
      });
      return;
    }
    if (busy) return;
    if (!ready) {
      void query.refetch();
      return;
    }
    submit({ userId: user.id, token, productId, desired: !selected });
  }

  const label = authenticated && query.isError
    ? "Tải lại yêu thích"
    : authenticated && !ready
      ? query.fetchStatus === "paused" ? "Đang chờ mạng" : "Đang tải yêu thích"
      : selected ? "Bỏ yêu thích" : "Yêu thích";
  const isSelected = authenticated && ready && selected;
  const isLoadingIcon = authenticated && !query.isError && !ready;
  const Icon = authenticated && query.isError ? RefreshCw
    : isLoadingIcon ? LoaderCircle : Heart;
  const iconSizeClass = compact ? "size-3.5" : "size-4";

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-pressed={authenticated && ready ? selected : undefined}
      aria-label={`${label}: ${productName}`}
      className={`inline-flex items-center justify-center rounded-lg border font-medium whitespace-nowrap transition-all duration-200 motion-safe:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 ${
        compact ? "h-8 flex-1 gap-1.5 px-2 text-xs" : "min-h-11 gap-2 px-3 py-2 text-sm"
      } ${
        isSelected
          ? "border-rose-500/45 bg-rose-500/10 text-rose-400 hover:bg-rose-500/15"
          : "border-border bg-background/60 text-foreground hover:border-primary/35 hover:bg-muted"
      }`}
    >
      <Icon
        aria-hidden="true"
        className={
          isSelected
            ? `${iconSizeClass} wishlist-heart-pop shrink-0 fill-current text-rose-500`
            : isLoadingIcon
              ? `${iconSizeClass} shrink-0 motion-safe:animate-spin`
              : `${iconSizeClass} shrink-0`
        }
      />
      <span>{label}</span>
    </button>
  );
}
