import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useCartMerge } from "@/features/cart/cartMerge.store";
import { useCartWriteState } from "@/features/cart/cartWrite";
import { useGuestCart } from "@/features/cart/guestCart.store";
import { useCart } from "@/features/cart/useCart";
import { formatVND } from "@/lib/format";
import { isExpired } from "@/shared/auth/jwt";
import { useSession } from "@/shared/auth/session.store";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import {
  createCheckoutSession,
  extractReservationIssues,
  getCheckoutSession,
  releaseCheckoutSession,
} from "../api";
import { CheckoutContent } from "../components/CheckoutContent";
import { readCheckoutEntry, type CheckoutEntry } from "../entry";
import type {
  CheckoutReservationSession,
  CheckoutSource,
  CreateCheckoutSessionRequest,
  ReservationIssue,
} from "../types";

interface ReservationNavState {
  reservation?: CheckoutReservationSession;
  returnTo?: string;
  returnLabel?: string;
}

function getCurrentAuthSession() {
  const { token, user } = useSession.getState();
  if (token && user?.id && !isExpired(token)) {
    return { userId: user.id, token };
  }
  return { userId: null, token: null };
}

function sourceFromReservation(reservation: CheckoutReservationSession): CheckoutSource {
  if (reservation.sourceType === "USER_CART") {
    return { kind: "userCart" };
  }
  if (reservation.sourceType === "BUY_NOW" && reservation.items[0]) {
    return {
      kind: "buyNow",
      item: {
        productVariantId: reservation.items[0].productVariantId,
        quantity: reservation.items[0].quantity,
      },
    };
  }
  return {
    kind: "guestCart",
    items: reservation.items.map((item) => ({
      productVariantId: item.productVariantId,
      quantity: item.quantity,
    })),
  };
}

function CheckoutMessage({
  message,
  issues = [],
  to,
  linkText,
}: {
  message: string;
  issues?: ReservationIssue[];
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

        {issues.length > 0 && (
          <ul className="list-disc space-y-1.5 pl-5 text-xs text-muted-foreground">
            {issues.map((issue) => (
              <li key={issue.variantId}>
                <strong className="font-medium text-foreground">
                  {issue.productName ?? `SKU #${issue.variantId}`}
                </strong>
                : {issue.message}
              </li>
            ))}
          </ul>
        )}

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

function ReservationBootstrapper({
  userId,
  request,
  returnTo,
  returnLabel,
}: {
  userId: string | null;
  request: CreateCheckoutSessionRequest;
  returnTo: string;
  returnLabel: string;
}) {
  const navigate = useNavigate();
  const [error, setError] = useState<{ message: string; issues: ReservationIssue[] } | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    let cancelled = false;

    const authSession = { userId, token: useSession.getState().token };
    void createCheckoutSession(request, authSession)
      .then((created) => {
        if (cancelled) return;
        const navState: ReservationNavState = {
          reservation: created,
          returnTo,
          returnLabel,
        };
        void navigate(`/checkout?session=${encodeURIComponent(created.sessionId)}`, {
          replace: true,
          state: navState,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError({
          message: err instanceof Error ? err.message : "Không thể giữ chỗ sản phẩm để thanh toán.",
          issues: extractReservationIssues(err),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [navigate, request, returnLabel, returnTo, userId]);

  if (error) {
    return (
      <CheckoutMessage
        message={error.message}
        issues={error.issues}
        to={returnTo}
        linkText={returnLabel}
      />
    );
  }

  return <CheckoutLoadingSkeleton statusText="Đang kiểm tra tồn kho và giữ chỗ cho bạn…" />;
}

function ReservedSessionCheckoutView({ sessionId }: { sessionId: string }) {
  const location = useLocation();
  const navigate = useNavigate();
  const navState = (location.state ?? null) as ReservationNavState | null;
  const preloaded =
    navState?.reservation && navState.reservation.sessionId === sessionId
      ? navState.reservation
      : null;

  const [loadedSession, setLoadedSession] = useState<{
    sessionId: string;
    reservation: CheckoutReservationSession | null;
    error: string | null;
  } | null>(null);
  const [renewedReservation, setRenewedReservation] =
    useState<CheckoutReservationSession | null>(null);
  const [isReacquiring, setIsReacquiring] = useState(false);
  const [reacquireError, setReacquireError] = useState<string | null>(null);
  const [reacquireIssues, setReacquireIssues] = useState<ReservationIssue[]>([]);
  const [isReleasing, setIsReleasing] = useState(false);

  const reservation =
    (renewedReservation?.sessionId === sessionId ? renewedReservation : null) ??
    preloaded ??
    (loadedSession?.sessionId === sessionId ? loadedSession.reservation : null);
  const loadError =
    !reservation && loadedSession?.sessionId === sessionId
      ? loadedSession.error
      : null;
  const isLoading = !reservation && !loadError;

  const authSession = getCurrentAuthSession();
  const cartBusy = useCartWriteState((state) =>
    authSession.userId ? state.busyUsers.has(authSession.userId) : false,
  );

  const returnTo = navState?.returnTo ?? "/cart";
  const returnLabel = navState?.returnLabel ?? "Quay lại giỏ hàng";

  useEffect(() => {
    if (preloaded && preloaded.sessionId === sessionId) {
      return;
    }
    if (renewedReservation && renewedReservation.sessionId === sessionId) {
      return;
    }

    let cancelled = false;

    void getCheckoutSession(sessionId, getCurrentAuthSession())
      .then((loaded) => {
        if (cancelled) return;
        setLoadedSession({ sessionId, reservation: loaded, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadedSession({
          sessionId,
          reservation: null,
          error:
            err instanceof Error
              ? err.message
              : "Không thể khôi phục phiên giữ chỗ thanh toán.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [preloaded, renewedReservation, sessionId]);

  async function handleReacquire() {
    if (!reservation || isReacquiring) return;
    setIsReacquiring(true);
    setReacquireError(null);
    setReacquireIssues([]);

    const req: CreateCheckoutSessionRequest =
      reservation.sourceType === "USER_CART"
        ? { sourceType: "USER_CART" }
        : {
            sourceType: reservation.sourceType,
            items: reservation.items.map((item) => ({
              productVariantId: item.productVariantId,
              quantity: item.quantity,
            })),
          };

    try {
      const renewed = await createCheckoutSession(req, getCurrentAuthSession());
      setRenewedReservation(renewed);
      const nextState: ReservationNavState = {
        reservation: renewed,
        returnTo,
        returnLabel,
      };
      void navigate(`/checkout?session=${encodeURIComponent(renewed.sessionId)}`, {
        replace: true,
        state: nextState,
      });
    } catch (err) {
      setReacquireError(
        err instanceof Error
          ? err.message
          : "Không thể giữ chỗ lại sản phẩm.",
      );
      setReacquireIssues(extractReservationIssues(err));
    } finally {
      setIsReacquiring(false);
    }
  }

  async function handleReleaseAndBack() {
    if (isReleasing) return;
    setIsReleasing(true);
    try {
      if (reservation && reservation.status === "ACTIVE") {
        await releaseCheckoutSession(reservation.sessionId, getCurrentAuthSession()).catch(
          () => undefined,
        );
      }
    } finally {
      void navigate(returnTo);
    }
  }

  if (isLoading) {
    return <CheckoutLoadingSkeleton statusText="Đang khôi phục phiên giữ chỗ…" />;
  }

  if (loadError || !reservation) {
    return (
      <CheckoutMessage
        message={loadError ?? "Không tìm thấy phiên giữ chỗ thanh toán."}
        to={returnTo}
        linkText={returnLabel}
      />
    );
  }

  if (reservation.status === "CONSUMED") {
    return (
      <CheckoutMessage
        message="Phiên thanh toán này đã được sử dụng để tạo đơn hàng."
        to={authSession.userId ? "/account/orders" : "/products"}
        linkText={authSession.userId ? "Xem lịch sử đơn hàng" : "Tiếp tục mua sắm"}
      />
    );
  }

  if (reservation.status === "RELEASED") {
    return (
      <CheckoutMessage
        message="Phiên giữ chỗ thanh toán này đã được hủy."
        to={returnTo}
        linkText={returnLabel}
      />
    );
  }

  const totalItems = reservation.items.reduce((sum, item) => sum + item.quantity, 0);
  const source = sourceFromReservation(reservation);
  const isBuyNow = reservation.sourceType === "BUY_NOW";

  return (
    <CheckoutContent
      key={authSession.userId ?? "guest"}
      userId={authSession.userId}
      source={source}
      subtotal={reservation.subtotal}
      canSubmit={!cartBusy && !isReleasing}
      reservation={reservation}
      isReacquiring={isReacquiring}
      reacquireError={reacquireError}
      reacquireIssues={reacquireIssues}
      onReacquire={() => void handleReacquire()}
    >
      {isBuyNow ? (
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Zap aria-hidden="true" className="size-3.5" />
          <span>Mua ngay · Đã giữ chỗ</span>
        </p>
      ) : (
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
          <CheckCircle2 aria-hidden="true" className="size-3.5" />
          <span>Đã giữ chỗ cho {totalItems} sản phẩm</span>
        </p>
      )}

      <ul className="space-y-2 border-t border-border/60 pt-2.5 text-xs">
        {reservation.items.map((item) => (
          <li key={item.productVariantId} className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-foreground">
                {item.productName ?? `Sản phẩm #${item.productVariantId}`}
              </p>
              <p className="text-muted-foreground">
                {item.variantSku ? `${item.variantSku} · ` : ""}SL: {item.quantity}
              </p>
            </div>
            <span className="shrink-0 font-semibold text-foreground">
              {formatVND(item.subtotal)}
            </span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled={isReleasing}
        onClick={() => void handleReleaseAndBack()}
        className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-primary hover:underline disabled:opacity-50"
      >
        <ArrowLeft aria-hidden="true" className="size-3" />
        <span>{isReleasing ? "Đang nhả giữ chỗ..." : returnLabel}</span>
      </button>
    </CheckoutContent>
  );
}

function GuestCartCheckoutEntry() {
  const [items] = useState(() => useGuestCart.getState().items);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  if (!totalItems || items.some((item) => item.quantity > item.snapshot.stock)) {
    return (
      <CheckoutMessage
        message="Giỏ hàng chưa sẵn sàng để thanh toán."
        to="/cart"
        linkText="Quay lại giỏ hàng"
      />
    );
  }

  return (
    <ReservationBootstrapper
      userId={null}
      request={{
        sourceType: "GUEST_CART",
        items: items.map((item) => ({
          productVariantId: item.variantId,
          quantity: item.quantity,
        })),
      }}
      returnTo="/cart"
      returnLabel="Quay lại giỏ hàng"
    />
  );
}

function CartCheckoutEntry({ userId }: { userId: string | null }) {
  return userId === null ? (
    <GuestCartCheckoutEntry />
  ) : (
    <AccountCartCheckoutEntry userId={userId} />
  );
}

function AccountCartCheckoutEntry({ userId }: { userId: string }) {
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

  if (cart.isMerging || cart.totalItems === 0) {
    return (
      <CheckoutMessage
        message="Giỏ hàng chưa sẵn sàng để thanh toán."
        to="/cart"
        linkText="Quay lại giỏ hàng"
      />
    );
  }

  return (
    <ReservationBootstrapper
      userId={userId}
      request={{ sourceType: "USER_CART" }}
      returnTo="/cart"
      returnLabel="Quay lại giỏ hàng"
    />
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
    <ReservationBootstrapper
      userId={entry.startedUserId}
      request={{
        sourceType: "BUY_NOW",
        items: [entry.directItem],
      }}
      returnTo={`/products/${entry.snapshot.productId}`}
      returnLabel="Quay lại sản phẩm"
    />
  );
}

function CheckoutSessionGate({
  entry,
}: {
  entry: Exclude<CheckoutEntry, { kind: "session" }>;
}) {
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

  if (entry.kind === "session") {
    return <ReservedSessionCheckoutView sessionId={entry.sessionId} />;
  }

  return <CheckoutSessionGate entry={entry} />;
}
