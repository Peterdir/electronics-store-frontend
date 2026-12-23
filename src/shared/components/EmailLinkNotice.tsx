import type { ReactNode } from "react";
import { Clock3 } from "lucide-react";

const linkTypes = {
  verify: { title: "Xác thực email", validity: "24 giờ" },
  reset: { title: "Đặt lại mật khẩu", validity: "1 giờ" },
  order: { title: "Tra cứu đơn hàng", validity: "30 phút" },
} as const;

interface EmailLinkNoticeProps {
  kind: keyof typeof linkTypes;
  children: ReactNode;
}

export function EmailLinkNotice({ kind, children }: EmailLinkNoticeProps) {
  const { title, validity } = linkTypes[kind];

  return (
    <div
      role="status"
      className="overflow-hidden rounded-2xl border border-border/80 bg-background/50"
    >
      <div className="flex items-center justify-between gap-2 bg-linear-to-br from-[#090d14] via-[#102039] to-[#103448] py-3 pr-3 pl-4 text-white">
        <div>
          <p className="text-xs font-semibold tracking-wider text-cyan-200">
            TEC
          </p>
          <p className="mt-1 text-base font-semibold">{title}</p>
        </div>
        <img
          src={`/branding/mail/${kind}.png`}
          alt=""
          width={86}
          height={68}
          className="h-auto w-20 shrink-0"
        />
      </div>
      <div className="space-y-3 p-4">
        <p className="text-sm leading-6 text-foreground">{children}</p>
        <p className="flex items-center gap-2 text-xs leading-5 text-muted-foreground">
          <Clock3 aria-hidden="true" className="size-4 shrink-0 text-primary" />
          Liên kết dùng một lần trong vòng {validity}.
        </p>
      </div>
    </div>
  );
}
