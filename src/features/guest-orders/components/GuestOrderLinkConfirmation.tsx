import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { useExchangeGuestOrderLink } from "../queries";
import { getGuestOrderErrorMessage, useMounted } from "../utils";

interface GuestOrderLinkConfirmationProps {
  token: string;
  onConsumed: () => void;
}

export function GuestOrderLinkConfirmation({ token, onConsumed }: GuestOrderLinkConfirmationProps) {
  const navigate = useNavigate();
  const mounted = useMounted();
  const lock = useRef(false);
  const exchange = useExchangeGuestOrderLink();
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (lock.current) return;

    lock.current = true;
    setError(null);

    try {
      const orderId = await exchange.mutateAsync(token);
      if (!mounted.current) return;

      onConsumed();
      await navigate(`/track-order/${orderId}`, { replace: true });
    } catch (error) {
      if (mounted.current) setError(getGuestOrderErrorMessage(error));
    } finally {
      lock.current = false;
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm leading-6 text-muted-foreground">
        Bấm xác nhận để mở đơn hàng từ liên kết email. Phiên xem đơn có hiệu lực 30 phút.
      </p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button
        onClick={() => void handleConfirm()}
        disabled={exchange.isPending}
        className="min-h-11 w-full"
      >
        {exchange.isPending ? "Đang xác thực…" : "Xác nhận xem đơn hàng"}
      </Button>
      <Link to="/track-order" reloadDocument className="block text-sm text-primary hover:underline">
        Yêu cầu liên kết mới
      </Link>
    </div>
  );
}
