import { useRef, useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmailLinkNotice } from "@/shared/components/EmailLinkNotice";
import { useRequestGuestOrderLink } from "../queries";
import { guestLookupSchema } from "../schemas";
import { getGuestOrderErrorMessage } from "../utils";

export function GuestOrderLookupForm({ initialOrderId = "" }: { initialOrderId?: string }) {
  const [orderId, setOrderId] = useState(initialOrderId);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const lock = useRef(false);
  const request = useRequestGuestOrderLink();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (lock.current) return;

    setError(null);
    setSent(false);

    const result = guestLookupSchema.safeParse({ orderId, email });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Thông tin không hợp lệ.");
      return;
    }

    lock.current = true;
    try {
      await request.mutateAsync(result.data);
      setSent(true);
    } catch (error) {
      setError(getGuestOrderErrorMessage(error));
    } finally {
      lock.current = false;
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4" noValidate>
      <p className="text-sm leading-6 text-muted-foreground">
        Nhập mã đơn và email đã dùng khi đặt hàng. Chúng tôi sẽ gửi liên kết để bạn
        xem và quản lý đơn mà không cần đăng nhập.
      </p>
      <div className="space-y-2">
        <label htmlFor="guest-order-id" className="text-sm font-medium">Mã đơn hàng</label>
        <input
          id="guest-order-id"
          className="form-control"
          value={orderId}
          onChange={(event) => setOrderId(event.target.value)}
          inputMode="numeric"
          required
          autoComplete="off"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="guest-order-email" className="text-sm font-medium">Email đặt hàng</label>
        <input
          id="guest-order-email"
          className="form-control"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          autoComplete="email"
          maxLength={254}
          required
        />
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={request.isPending} className="min-h-11 w-full gap-2">
        <Mail className="size-4" aria-hidden="true" />
        {request.isPending ? "Đang gửi yêu cầu…" : "Gửi liên kết tra cứu"}
      </Button>
      {sent ? (
        <EmailLinkNotice kind="order">
          Nếu thông tin khớp với đơn hàng, bạn sẽ nhận được thư từ TEC.
          Hãy kiểm tra cả thư mục thư rác và không chia sẻ liên kết này.
        </EmailLinkNotice>
      ) : (
        <p className="text-xs leading-5 text-muted-foreground">
          Liên kết dùng một lần và hết hạn sau 30 phút. Nếu đơn cũ chưa có email,
          vui lòng liên hệ cửa hàng để được hỗ trợ.
        </p>
      )}
    </form>
  );
}
