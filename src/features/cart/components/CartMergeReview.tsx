import { AlertTriangle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/shared/auth/session.store";
import type { CartItemResponse } from "../types";
import { useCartMerge, type MergeAttempt } from "../cartMerge.store";
import { useGuestCart } from "../guestCart.store";
import { startGuestCartMerge } from "../mergeGuestCart";

interface CartMergeReviewProps {
  serverItems: CartItemResponse[];
  isMerging: boolean;
  isRefreshing: boolean;
  onRefetch: () => void;
}

export function CartMergeReview({
  serverItems,
  isMerging,
  isRefreshing,
  onRefetch,
}: CartMergeReviewProps) {
  const token = useSession((state) => state.token);
  const userId = useSession((state) => state.user?.id);
  const guestItems = useGuestCart((state) => state.items);
  const attempts = useCartMerge((state) => state.attempts);

  const unresolved = attempts.filter((attempt) =>
    guestItems.some((item) => item.variantId === attempt.variantId),
  );

  if (isMerging || unresolved.length === 0) return null;

  function confirmTransferred(attempt: MergeAttempt) {
    if (
      useCartMerge.getState().isMerging ||
      isRefreshing ||
      userId !== attempt.userId
    ) return;

    const guestItem = useGuestCart.getState().items.find(
      (item) => item.variantId === attempt.variantId,
    );
    if (!guestItem) {
      useCartMerge.getState().resolve(attempt.userId, attempt.variantId);
      return;
    }

    if (!window.confirm(
      `Chỉ xác nhận khi ${attempt.quantity} chiếc ${attempt.name} đã có trong giỏ tài khoản. Xóa số lượng đã chuyển khỏi bản lưu guest?`,
    )) return;

    const remaining = guestItem.quantity - attempt.quantity;
    if (remaining > 0) {
      useGuestCart.getState().setQuantity(attempt.variantId, remaining);
    } else {
      useGuestCart.getState().remove(attempt.variantId);
    }
    useCartMerge.getState().resolve(attempt.userId, attempt.variantId);
    toast.success("Đã cập nhật bản lưu guest của sản phẩm.");
  }

  function retryTransfer(attempt: MergeAttempt) {
    if (
      useCartMerge.getState().isMerging ||
      isRefreshing ||
      !token ||
      userId !== attempt.userId
    ) return;

    const guestItem = useGuestCart.getState().items.find(
      (item) => item.variantId === attempt.variantId,
    );
    if (!guestItem) {
      useCartMerge.getState().resolve(attempt.userId, attempt.variantId);
      return;
    }

    if (!window.confirm(
      `Request trước có thể đã thành công. Gửi lại ${guestItem.quantity} chiếc ${attempt.name} có thể cộng trùng. Bạn đã đối chiếu giỏ server và vẫn muốn thử lại?`,
    )) return;

    void startGuestCartMerge(token, userId, attempt.variantId).catch(() => {
      toast.error("Không thể chuyển sản phẩm. Bản lưu guest vẫn được giữ.");
    });
  }

  return (
    <section
      aria-label="Sản phẩm cần đối chiếu sau khi đồng bộ"
      className="surface-elevated relative space-y-4 overflow-hidden rounded-2xl border border-primary/35 p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary/45 via-primary/15 to-transparent"
      />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <AlertTriangle aria-hidden="true" className="size-4" />
          </span>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-foreground">
              Cần đối chiếu giỏ hàng
            </h2>
            <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
              Một số request chưa rõ kết quả. Hãy tải lại giỏ server và kiểm tra
              số lượng trước khi xác nhận hoặc thử chuyển lại.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefetch}
          disabled={isRefreshing}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40"
        >
          <RefreshCw
            aria-hidden="true"
            className={`size-3.5 ${isRefreshing ? "motion-safe:animate-spin" : ""}`}
          />
          <span>
            {isRefreshing ? "Đang tải giỏ server…" : "Tải lại giỏ server"}
          </span>
        </button>
      </div>

      <ul className="space-y-2.5">
        {unresolved.map((attempt) => {
          const belongsToCurrentUser = attempt.userId === userId;
          const serverQuantity =
            serverItems.find(
              (item) => item.productVariantId === attempt.variantId,
            )?.quantity ?? 0;
          const guestQuantity =
            guestItems.find((item) => item.variantId === attempt.variantId)
              ?.quantity ?? 0;

          return (
            <li
              key={`${attempt.userId}:${attempt.variantId}`}
              className="space-y-2.5 rounded-xl border border-border/80 bg-background/70 p-4 wrap-anywhere"
            >
              <p className="text-sm font-medium text-foreground">
                {attempt.name}: đã thử chuyển{" "}
                <strong className="tabular-nums text-primary">
                  {attempt.quantity}
                </strong>{" "}
                chiếc.
              </p>
              {belongsToCurrentUser ? (
                <>
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    Hiện trong giỏ tài khoản:{" "}
                    <strong className="tabular-nums text-foreground">
                      {serverQuantity}
                    </strong>{" "}
                    chiếc; còn lưu trên thiết bị:{" "}
                    <strong className="tabular-nums text-foreground">
                      {guestQuantity}
                    </strong>{" "}
                    chiếc.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isRefreshing}
                      onClick={() => confirmTransferred(attempt)}
                      className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40"
                    >
                      Đã có trong giỏ tài khoản
                    </button>
                    <button
                      type="button"
                      disabled={isRefreshing}
                      onClick={() => retryTransfer(attempt)}
                      className="rounded-lg border border-border/80 bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40"
                    >
                      Thử chuyển lại
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Sản phẩm này đang chờ đối chiếu với tài khoản khác.
                  Hãy đăng nhập tài khoản đó để xử lý.
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
