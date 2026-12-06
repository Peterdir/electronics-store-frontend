import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router";
import { PackageSearch } from "lucide-react";
import { PageTransition } from "@/shared/motion/PageTransition";
import { isPositiveLongId } from "@/shared/types/common";
import { GuestOrderDetail } from "../components/GuestOrderDetail";
import { GuestOrderLinkConfirmation } from "../components/GuestOrderLinkConfirmation";
import { GuestOrderLookupForm } from "../components/GuestOrderLookupForm";
import { readGuestLinkToken } from "../schemas";

export function GuestOrderPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const [token, setToken] = useState(() => readGuestLinkToken(location.hash));
  const [invalidLink] = useState(
    () => Boolean(location.hash) && !readGuestLinkToken(location.hash),
  );

  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
    }
  }, []);

  function renderContent() {
    if (token) {
      return <GuestOrderLinkConfirmation token={token} onConsumed={() => setToken(null)} />;
    }

    if (isPositiveLongId(orderId)) {
      return <GuestOrderDetail key={orderId} orderId={orderId} />;
    }

    const initialOrderId = new URLSearchParams(location.search).get("orderId") ?? "";

    return (
      <div className="space-y-4">
        {(invalidLink || orderId) && (
          <p role="alert" className="text-sm text-destructive">
            Liên kết không hợp lệ. Vui lòng yêu cầu liên kết mới.
          </p>
        )}
        <GuestOrderLookupForm initialOrderId={initialOrderId} />
      </div>
    );
  }

  return (
    <PageTransition>
      <section className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center gap-3">
          <PackageSearch className="size-6 text-primary" aria-hidden="true" />
          <h1 className="text-2xl font-bold">Tra cứu đơn hàng</h1>
        </div>
        <div className="surface-elevated rounded-2xl border border-border/80 p-5 sm:p-6">
          {renderContent()}
        </div>
      </section>
    </PageTransition>
  );
}
