import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  ShoppingBag,
  Zap,
} from "lucide-react";
import { Link, useLocation } from "react-router";
import { useCartMerge } from "@/features/cart/cartMerge.store";
import { useCartWriteState } from "@/features/cart/cartWrite";
import { useGuestCart } from "@/features/cart/guestCart.store";
import { useCheckoutCartValidation } from "@/features/cart/queries";
import { useCart } from "@/features/cart/useCart";
import { formatVND } from "@/lib/format";
import { isExpired } from "@/shared/auth/jwt";
import { useSession } from "@/shared/auth/session.store";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { CheckoutContent } from "../components/CheckoutContent";
import { readCheckoutEntry, type CheckoutEntry } from "../entry";

function CheckoutMessage({
  message,
  to,
  linkText,
}: {
  message: string;
  to: string;
  linkText: string;
}) {
  return (
    <section className="mx-auto max-w-xl space-y-4">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
          <ShieldCheck aria-hidden="true" className="size-4" />
        </span>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          Thanh toán
        </h1>
      </div>

      <div className="surface-elevated space-y-4 rounded-2xl border border-destructive/30 p-6">
        <p
          role="alert"
          className="flex items-start gap-2.5 text-sm font-medium text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{message}</span>
        </p>
        <Link
          to={to}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border/80 bg-background/70 px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          {linkText}
        </Link>
      </div>
    </section>
  );
}

function CheckoutLoadingSkeleton({ statusText }: { statusText: string }) {
  return (
    <section className="space-y-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
          <ShieldCheck aria-hidden="true" className="size-4" />
        </span>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          Thanh toán
        </h1>
      </div>
      <span role="status" className="sr-only">
        {statusText}
      </span>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="space-y-5">
          <SkeletonBlock className="h-36 w-full rounded-2xl" />
          <SkeletonBlock className="h-64 w-full rounded-2xl" />
          <SkeletonBlock className="h-56 w-full rounded-2xl" />
        </div>
        <div className="space-y-4">
          <SkeletonBlock className="h-28 w-full rounded-2xl" />
          <SkeletonBlock className="h-56 w-full rounded-2xl" />
          <SkeletonBlock className="h-12 w-full rounded-xl" />
        </div>
      </div>
    </section>
  );
}

function UserCartValidation({
  userId,
  totalItems,
  totalPrice,
}: {
  userId: string;
  totalItems: number;
  totalPrice: number;
}) {
  const validation = useCheckoutCartValidation(userId);
  const cartBusy = useCartWriteState((state) => state.busyUsers.has(userId));

  if (validation.isPending) {
    return <CheckoutLoadingSkeleton statusText="Đang kiểm tra giỏ hàng…" />;
  }

  if (validation.error) {
    return (
      <CheckoutMessage
        message={
          validation.error instanceof Error
            ? validation.error.message
            : "Không thể kiểm tra giỏ hàng."
        }
        to="/cart"
        linkText="Quay lại giỏ hàng"
      />
    );
  }

  if (!validation.data?.isValid) {
    return (
      <section className="mx-auto max-w-xl space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
            <ShieldCheck aria-hidden="true" className="size-4" />
          </span>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Thanh toán
          </h1>
        </div>

        <div className="surface-elevated space-y-4 rounded-2xl border border-destructive/30 p-6">
          <p
            role="alert"
            className="flex items-start gap-2.5 text-sm font-medium text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{validation.data?.message ?? "Giỏ hàng chưa hợp lệ."}</span>
          </p>

          <ul className="list-disc space-y-1.5 pl-5 text-xs text-muted-foreground">
            {validation.data?.issues.map((issue) => (
              <li key={issue.cartItemId}>
                <strong className="font-medium text-foreground">
                  {issue.productName}
                </strong>
                : {issue.message}
              </li>
            ))}
          </ul>

          <Link
            to="/cart"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border/80 bg-background/70 px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Quay lại giỏ hàng
          </Link>
        </div>
      </section>
    );
  }

  return (
    <CheckoutContent
      key={userId}
      userId={userId}
      source={{ kind: "userCart" }}
      subtotal={totalPrice}
      canSubmit={!cartBusy && !validation.isFetching && !validation.isError}
    >
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
        <CheckCircle2 aria-hidden="true" className="size-3.5" />
        <span>Giỏ tài khoản đã được kiểm tra.</span>
      </p>
      <p className="text-sm font-medium text-foreground">
        {totalItems} sản phẩm · Tạm tính{" "}
        <span className="font-bold text-primary">{formatVND(totalPrice)}</span>
      </p>
      <Link
        to="/cart"
        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-3" />
        Quay lại giỏ hàng
      </Link>
    </CheckoutContent>
  );
}

function CartCheckoutEntry({ userId }: { userId: string | null }) {
  const cart = useCart();
  const attempts = useCartMerge((state) => state.attempts);
  const guestItems = useGuestCart((state) => state.items);

  const needsMergeReview =
    userId !== null &&
    attempts.some(
      (attempt) =>
        attempt.userId === userId &&
        guestItems.some((item) => item.variantId === attempt.variantId),
    );

  if (cart.isLoading) {
    return <CheckoutLoadingSkeleton statusText="Đang tải giỏ hàng…" />;
  }

  if (cart.error) {
    return (
      <CheckoutMessage
        message={cart.error.message}
        to="/cart"
        linkText="Quay lại giỏ hàng"
      />
    );
  }

  if (needsMergeReview) {
    return (
      <CheckoutMessage
        message="Hãy đối chiếu sản phẩm đang chờ đồng bộ trước khi thanh toán."
        to="/cart"
        linkText="Quay lại giỏ hàng"
      />
    );
  }

  const hasIssues =
    cart.mode === "guest"
      ? cart.items.some(
          (item) =>
            item.snapshot.stock === 0 || item.quantity > item.snapshot.stock,
        )
      : cart.items.some(
          (item) => item.isOutOfStock || !item.hasSufficientStock,
        );

  if (
    cart.isMerging ||
    cart.totalItems === 0 ||
    (cart.mode === "guest" && hasIssues)
  ) {
    return (
      <CheckoutMessage
        message="Giỏ hàng chưa sẵn sàng để thanh toán."
        to="/cart"
        linkText="Quay lại giỏ hàng"
      />
    );
  }

  if (userId !== null) {
    return (
      <UserCartValidation
        userId={userId}
        totalItems={cart.totalItems}
        totalPrice={cart.totalPrice}
      />
    );
  }

  return (
    <CheckoutContent
      userId={null}
      source={{
        kind: "guestCart",
        items: guestItems.map((item) => ({
          productVariantId: item.variantId,
          quantity: item.quantity,
        })),
      }}
      subtotal={cart.totalPrice}
    >
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
        <ShoppingBag aria-hidden="true" className="size-3.5" />
        <span>Giỏ guest có {cart.totalItems} sản phẩm.</span>
      </p>
      <p className="text-sm font-medium text-foreground">
        Tạm tính{" "}
        <span className="font-bold text-primary">
          {formatVND(cart.totalPrice)}
        </span>
      </p>
      <p className="text-xs text-muted-foreground">
        Giá và tồn kho sẽ được xác nhận khi đặt hàng.
      </p>
      <Link
        to="/cart"
        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-3" />
        Quay lại giỏ hàng
      </Link>
    </CheckoutContent>
  );
}

function BuyNowCheckoutEntry({
  entry,
}: {
  entry: Extract<CheckoutEntry, { kind: "buyNow" }>;
}) {
  const isMerging = useCartMerge((state) => state.isMerging);

  if (isMerging || entry.directItem.quantity > entry.snapshot.availableStock) {
    return (
      <CheckoutMessage
        message="Sản phẩm chưa sẵn sàng để thanh toán."
        to={`/products/${entry.snapshot.productId}`}
        linkText="Quay lại sản phẩm"
      />
    );
  }

  return (
    <CheckoutContent
      key={entry.startedUserId ?? "guest"}
      userId={entry.startedUserId}
      source={{ kind: "buyNow", item: entry.directItem }}
      subtotal={entry.snapshot.unitPrice * entry.directItem.quantity}
    >
      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
        <Zap aria-hidden="true" className="size-3.5" />
        <span>Mua ngay</span>
      </p>
      <p className="font-semibold text-foreground">{entry.snapshot.productName}</p>
      <p className="text-xs text-muted-foreground">
        SKU: {entry.snapshot.sku} · Số lượng: {entry.directItem.quantity}
      </p>
      <p className="text-sm font-medium text-foreground">
        Tạm tính:{" "}
        <span className="font-bold text-primary">
          {formatVND(entry.snapshot.unitPrice * entry.directItem.quantity)}
        </span>
      </p>
      <Link
        to={`/products/${entry.snapshot.productId}`}
        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-3" />
        Quay lại sản phẩm
      </Link>
    </CheckoutContent>
  );
}

function CheckoutSessionGate({ entry }: { entry: CheckoutEntry }) {
  const token = useSession((state) => state.token);
  const currentUserId = useSession((state) => state.user?.id);

  const sameSession =
    entry.startedUserId === null
      ? !token
      : Boolean(
          token && !isExpired(token) && currentUserId === entry.startedUserId,
        );

  if (!sameSession) {
    return (
      <CheckoutMessage
        message="Phiên mua hàng đã thay đổi. Hãy bắt đầu lại checkout."
        to={entry.startedUserId ? "/login" : "/products"}
        linkText={entry.startedUserId ? "Đăng nhập lại" : "Chọn sản phẩm"}
      />
    );
  }

  return entry.kind === "buyNow" ? (
    <BuyNowCheckoutEntry entry={entry} />
  ) : (
    <CartCheckoutEntry userId={entry.startedUserId} />
  );
}

export function CheckoutPage() {
  const location = useLocation();
  const entry = readCheckoutEntry(location.search, location.state);

  if (!entry) {
    return (
      <CheckoutMessage
        message="Không còn thông tin để tiếp tục checkout. Hãy bắt đầu lại từ giỏ hoặc sản phẩm."
        to="/cart"
        linkText="Quay lại giỏ hàng"
      />
    );
  }

  return <CheckoutSessionGate entry={entry} />;
}
