import { useEffect, useState } from "react";
import { Link } from "react-router";
import { TicketPercent } from "lucide-react";
import { useSession } from "@/shared/auth/session.store";
import { isExpired } from "@/shared/auth/jwt";
import { formatVND } from "@/lib/format";
import { isCouponAvailable, couponDiscountLabel } from "../types";
import { useAvailableCoupons, useCollectedCoupons, useCollectCoupon } from "../queries";

export function CouponsPage({ mine = false }: { mine?: boolean }) {
  const availableQuery = useAvailableCoupons(!mine);
  const collectedQuery = useCollectedCoupons();
  const collect = useCollectCoupon();
  const user = useSession(state => state.user);
  const token = useSession(state => state.token);
  const [notice, setNotice] = useState<{
    userId: string;
    token: string;
    message: string;
  } | null>(null);
  const [now, setNow] = useState(Date.now);
  const query = mine ? collectedQuery : availableQuery;
  const signedIn = Boolean(user && token && !isExpired(token));
  const noticeMessage = notice && notice.userId === user?.id && notice.token === token
    ? notice.message
    : "";
  const collectedIds = new Set(collectedQuery.data?.map(coupon => coupon.id));

  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(timer); }, []);

  async function handleCollect(id: string) {
    if (!user || !token || collect.isPending) return;
    const userId = user.id;
    setNotice(null);
    try {
      await collect.mutateAsync({ id, userId, token });
      if (useSession.getState().user?.id === userId && useSession.getState().token === token) {
        setNotice({ userId, token, message: "Đã lưu mã vào tài khoản của bạn." });
      }
    } catch (error) {
      if (useSession.getState().user?.id === userId && useSession.getState().token === token) {
        setNotice({ userId, token, message: error instanceof Error ? error.message : "Không thể thu thập mã. Vui lòng thử lại." });
      }
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold"><TicketPercent aria-hidden="true" className="size-6 text-primary" />{mine ? "Mã giảm giá của tôi" : "Ưu đãi dành cho bạn"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Thu thập mã để chọn nhanh khi thanh toán. Lưu mã không giữ lượt sử dụng; điều kiện được kiểm tra lại khi đặt hàng.</p>
        </div>
        <Link className="text-sm font-medium text-primary hover:underline" to={mine ? "/coupons" : "/account/coupons"}>{mine ? "Khám phá ưu đãi" : "Mã đã thu thập"}</Link>
      </div>
      {noticeMessage && <p role="status" className="rounded-xl border border-border p-3 text-sm">{noticeMessage}</p>}
      {query.fetchStatus === "paused" && <p role="status">Đang chờ kết nối mạng…</p>}
      {query.isPending && query.fetchStatus !== "paused" && <p role="status">Đang tải mã giảm giá…</p>}
      {query.isError && <div role="alert" className="space-y-2 rounded-xl border border-destructive/30 p-4"><p>Không tải được mã giảm giá.</p><button type="button" className="text-primary underline" onClick={() => void query.refetch()}>Thử lại</button></div>}
      {query.isSuccess && query.data.length === 0 && <p className="rounded-xl border border-border p-6 text-sm text-muted-foreground">{mine ? "Bạn chưa thu thập mã nào. Khám phá ưu đãi để lưu mã vào tài khoản." : "Hiện chưa có mã giảm giá khả dụng."}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {query.data?.map(coupon => {
          const usable = isCouponAvailable(coupon, now);
          const saved = mine || collectedIds.has(coupon.id);
          return <article key={coupon.id} className="surface-elevated flex min-w-0 flex-col gap-3 rounded-2xl border border-border p-5">
            <p className="text-xl font-bold text-primary">{couponDiscountLabel(coupon)}</p>
            <h2 className="break-all text-lg font-semibold">{coupon.code}</h2>
            <p className="text-sm">Đơn tối thiểu {formatVND(coupon.minOrderValue ?? 0)}</p>
            <p className="text-sm text-muted-foreground">{coupon.endDate ? `Hết hạn: ${new Date(coupon.endDate).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })} (giờ Việt Nam)` : "Không giới hạn thời hạn"}</p>
            {coupon.remainingUses !== null && <p className="text-sm text-muted-foreground">Còn {coupon.remainingUses} lượt sử dụng</p>}
            {!usable && <p className="text-sm text-muted-foreground">Mã đã hết hạn, hết lượt hoặc ngừng áp dụng.</p>}
            <div className="mt-auto pt-2">
              {mine ? <Link to="/cart" className="text-sm font-medium text-primary hover:underline">Đến giỏ hàng</Link> : !signedIn ? <Link to="/login?redirect=%2Fcoupons" className="text-sm font-medium text-primary hover:underline">Đăng nhập để thu thập</Link> : <button type="button" disabled={saved || !usable || collect.isPending || !collectedQuery.isSuccess} onClick={() => void handleCollect(coupon.id)} className="min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">{saved ? "Đã thu thập" : collect.isPending && collect.variables?.id === coupon.id ? "Đang lưu…" : "Thu thập mã"}</button>}
            </div>
          </article>;
        })}
      </div>
      {!mine && signedIn && collectedQuery.isError && <p role="alert" className="text-sm">Không tải được mã đã lưu. <button type="button" className="text-primary underline" onClick={() => void collectedQuery.refetch()}>Thử lại</button></p>}
    </section>
  );
}
