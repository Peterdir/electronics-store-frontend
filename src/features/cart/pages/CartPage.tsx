import {
  ArrowLeft,
  Info,
  LoaderCircle,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Link } from "react-router";
import { toast } from "sonner";
import { ApiError } from "@/shared/api/errors";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import type { CartRow } from "../cartView.types";
import { CartItemRow } from "../components/CartItemRow";
import { CartMergeReview } from "../components/CartMergeReview";
import { CartSummary } from "../components/CartSummary";
import { useCart } from "../useCart";

export function CartPage() {
  const cart = useCart();

  async function changeQuantity(id: string, quantity: number) {
    if (cart.isChanging) return;

    try {
      await cart.updateQuantity(id, quantity);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể thay đổi số lượng.",
      );
    }
  }

  async function removeItem(id: string) {
    if (cart.isChanging) return;

    try {
      await cart.removeItem(id);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể xóa sản phẩm.",
      );
    }
  }

  async function clearCart() {
    if (cart.isChanging) return;
    if (!window.confirm("Xóa toàn bộ giỏ hàng")) return;

    try {
      await cart.clearCart();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể xóa giỏ hàng.",
      );
    }
  }

  if (cart.isLoading) {
    return (
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
            <ShoppingCart aria-hidden="true" className="size-4" />
          </span>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Giỏ hàng
          </h1>
        </div>
        <span role="status" className="sr-only">
          {cart.isMerging ? "Đang đồng bộ giỏ hàng…" : "Đang tải giỏ hàng…"}
        </span>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-3">
            <SkeletonBlock className="h-28 w-full rounded-2xl" />
            <SkeletonBlock className="h-28 w-full rounded-2xl" />
            <SkeletonBlock className="h-28 w-full rounded-2xl" />
          </div>
          <SkeletonBlock className="h-72 w-full rounded-2xl" />
        </div>
      </section>
    );
  }

  if (cart.error) {
    const sessionExpired =
      cart.error instanceof ApiError && cart.error.status === 401;

    return (
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
            <ShoppingCart aria-hidden="true" className="size-4" />
          </span>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Giỏ hàng
          </h1>
        </div>
        {cart.isMerging && (
          <p role="status" className="text-sm text-muted-foreground">
            Đang đồng bộ giỏ hàng…
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm">
          <p role="alert" className="font-medium text-foreground">
            {cart.error.message}
          </p>

          {sessionExpired ? (
            <Link
              to="/login"
              className="rounded-lg border border-primary/40 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Đăng nhập lại
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => void cart.refetch?.()}
              className="rounded-lg border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
            >
              Thử lại
            </button>
          )}
        </div>
      </section>
    );
  }

  const rows: CartRow[] =
    cart.mode === "guest"
      ? cart.items.map((item) => ({
          id: item.variantId,
          productId: item.snapshot.productId,
          name: item.snapshot.name,
          sku: item.snapshot.sku,
          imageUrl: item.snapshot.image,
          attributes: item.snapshot.attributes,
          unitPrice: item.snapshot.price,
          quantity: item.quantity,
          subtotal: item.snapshot.price * item.quantity,
          stock: item.snapshot.stock,
          issue:
            item.snapshot.stock === 0 ||
            item.quantity > item.snapshot.stock,
        }))
      : cart.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          name: item.productName,
          sku: item.sku,
          imageUrl: item.imageUrl,
          attributes: item.attributes,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          subtotal: item.subtotal,
          stock: item.availableStock,
          issue: item.isOutOfStock || !item.hasSufficientStock,
        }));

  const hasIssues = rows.some((row) => row.issue);

  return (
    <PageTransition>
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <ShoppingCart aria-hidden="true" className="size-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Giỏ hàng
            </h1>
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
              {cart.totalItems} sản phẩm
            </span>
          </div>

          {rows.length > 0 && (
            <Link
              to="/products"
              className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ArrowLeft
                aria-hidden="true"
                className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
              />
              Tiếp tục mua sắm
            </Link>
          )}
        </div>

        {cart.isMerging && (
          <p
            role="status"
            className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground"
          >
            <LoaderCircle
              aria-hidden="true"
              className="size-3.5 text-primary motion-safe:animate-spin"
            />
            <span>Đang đồng bộ giỏ hàng…</span>
          </p>
        )}

        {cart.mode === "user" && (
          <CartMergeReview
            serverItems={cart.items}
            isMerging={cart.isMerging}
            isRefreshing={cart.isRefreshing}
            onRefetch={() => {
              void cart.refetch?.();
            }}
          />
        )}

        {rows.length === 0 ? (
          <div className="surface-elevated flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/80 px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
              <ShoppingBag aria-hidden="true" className="size-6" />
            </span>
            <div className="space-y-1">
              <p className="text-base font-semibold text-foreground">
                Giỏ hàng của bạn đang trống
              </p>
              <p className="text-xs text-muted-foreground">
                Khám phá các thiết bị công nghệ mới nhất và thêm vào giỏ để
                thanh toán nhanh chóng.
              </p>
            </div>
            <Link
              to="/products"
              className="btn-sheen mt-1 inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35)] transition-all duration-200 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 space-y-3">
              <ul className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {rows.map((row) => (
                    <CartItemRow
                      key={row.id}
                      row={row}
                      disabled={cart.isChanging}
                      onQuantityChange={(quantity) =>
                        void changeQuantity(row.id, quantity)
                      }
                      onRemove={() => void removeItem(row.id)}
                    />
                  ))}
                </AnimatePresence>
              </ul>

              {cart.mode === "guest" && (
                <p className="flex items-start gap-2 rounded-xl border border-border/70 bg-card/50 px-3.5 py-2.5 text-xs leading-5 text-muted-foreground">
                  <Info
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-primary"
                  />
                  <span>
                    Giá và tồn kho của giỏ guest được lưu tại thời điểm thêm
                    hàng. Tổng tiền hiện chỉ là tạm tính.
                  </span>
                </p>
              )}
            </div>

            <CartSummary
              totalItems={cart.totalItems}
              totalPrice={cart.totalPrice}
              hasIssues={hasIssues}
              disabled={cart.isChanging}
              onClear={() => void clearCart()}
            />
          </div>
        )}
      </section>
    </PageTransition>
  );
}
