import { useId, useEffect, useState } from "react";
import { Link } from "react-router";
import { useSession } from "@/shared/auth/session.store";
import { useCollectedCoupons } from "../queries";
import { canUseCoupon, couponDiscountLabel } from "../types";
import { formatVND } from "@/lib/format";

export function CollectedCouponPicker({ subtotal, value, onChange }: { subtotal: number; value: string; onChange: (code: string) => void }) {
  const id = useId();
  const user = useSession(state => state.user);
  const query = useCollectedCoupons();
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(timer); }, []);
  if (!user) return <Link to="/coupons" className="text-sm text-primary hover:underline">Khám phá mã giảm giá</Link>;
  const coupons = query.data ?? [];
  const normalizedValue = value.trim().toLocaleUpperCase("en-US");
  const selected = coupons.find(
    (coupon) =>
      coupon.code.trim().toLocaleUpperCase("en-US") === normalizedValue &&
      canUseCoupon(coupon, subtotal, now),
  );
  return <div className="space-y-2 text-sm">
    <label htmlFor={id} className="block font-medium">Chọn mã đã thu thập</label>
    {query.isPending && <p role="status">Đang tải mã đã lưu…</p>}
    {query.fetchStatus === "paused" && <p role="status">Đang chờ kết nối mạng…</p>}
    {query.isError && <p role="alert">Không tải được mã đã lưu. <button type="button" onClick={() => void query.refetch()} className="text-primary underline">Thử lại</button></p>}
    {query.isSuccess && <select id={id} className="form-control w-full" value={selected?.code ?? ""} onChange={event => onChange(event.target.value)}>
      <option value="">Chọn mã hoặc nhập mã bên trên</option>
      {coupons.map(coupon => {
        const usable = canUseCoupon(coupon, subtotal, now);
        const suffix = coupon.usedByCurrentUser
          ? " · Đã dùng"
          : !usable
            ? " · Chưa đủ điều kiện hoặc hết hiệu lực"
            : "";
        return (
          <option key={coupon.id} value={coupon.code} disabled={!usable}>
            {coupon.code} · {couponDiscountLabel(coupon)} · Đơn từ {formatVND(coupon.minOrderValue ?? 0)}{suffix}
          </option>
        );
      })}
    </select>}
    <Link to="/coupons" target="_blank" rel="noopener noreferrer" className="inline-block text-primary hover:underline">Thu thập thêm mã (mở tab mới)</Link>
  </div>;
}
