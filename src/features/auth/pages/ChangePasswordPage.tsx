import { KeyRound } from "lucide-react";
import { useSession } from "@/shared/auth/session.store";
import { PageTransition } from "@/shared/motion/PageTransition";
import { ChangePasswordForm } from "../components/ChangePasswordForm";

export function ChangePasswordPage() {
  const userId = useSession((state) => state.user?.id);

  return (
    <PageTransition>
      <section className="surface-elevated relative mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-border/80 p-6 text-card-foreground shadow-xl sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        />

        <div className="flex items-start gap-3.5 border-b border-border/60 pb-5">
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
          >
            <KeyRound className="size-5" />
          </span>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Đổi mật khẩu
            </h1>
            <p className="text-sm text-muted-foreground">
              Nhập mật khẩu hiện tại và mật khẩu mới cho tài khoản.
            </p>
          </div>
        </div>

        {userId && <ChangePasswordForm key={userId} userId={userId} />}
      </section>
    </PageTransition>
  );
}
