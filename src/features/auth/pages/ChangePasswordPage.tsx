import { AlertCircle, KeyRound, LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMe } from "@/features/auth/queries";
import { useSession } from "@/shared/auth/session.store";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { ChangePasswordForm } from "../components/ChangePasswordForm";
import { SetPasswordForm } from "../components/SetPasswordForm";

export function ChangePasswordPage() {
  const user = useSession((state) => state.user);
  const userId = user?.id;
  const profileQuery = useMe();

  const profile =
    profileQuery.data?.id === userId ? profileQuery.data : undefined;
  const resolvedHasPassword =
    profile?.hasPassword ??
    user?.hasPassword ??
    (profile ? true : undefined);
  const isWaitingForProfile =
    Boolean(userId) &&
    resolvedHasPassword === undefined &&
    profileQuery.isPending;
  const needsPasswordSetup = resolvedHasPassword === false;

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
              {needsPasswordSetup ? "Thiết lập mật khẩu" : "Đổi mật khẩu"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {needsPasswordSetup
                ? "Tài khoản của bạn đăng nhập bằng Google và chưa có mật khẩu. Tạo mật khẩu để đăng nhập bằng cả email và Google."
                : "Nhập mật khẩu hiện tại và mật khẩu mới cho tài khoản."}
            </p>
          </div>
        </div>

        {isWaitingForProfile && (
          <div className="mt-6 space-y-5">
            <p role="status" className="sr-only">
              Đang kiểm tra trạng thái mật khẩu...
            </p>
            {[0, 1, 2].map((index) => (
              <div key={index} className="space-y-2">
                <SkeletonBlock className="h-4 w-32" />
                <SkeletonBlock className="h-11 w-full rounded-xl" />
              </div>
            ))}
            <SkeletonBlock className="h-11 w-40 rounded-xl" />
          </div>
        )}

        {Boolean(userId) &&
          resolvedHasPassword === undefined &&
          profileQuery.isError && (
            <div className="mt-6 space-y-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
              <p
                role="alert"
                className="flex items-start gap-2 text-sm font-medium text-destructive"
              >
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>{profileQuery.error.message}</span>
              </p>

              <Button
                type="button"
                variant="outline"
                className="min-h-10 gap-2 rounded-xl"
                disabled={profileQuery.isFetching}
                onClick={() => {
                  void profileQuery.refetch();
                }}
              >
                {profileQuery.isFetching ? (
                  <>
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 motion-safe:animate-spin"
                    />
                    <span>Đang thử lại...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw aria-hidden="true" className="size-4" />
                    <span>Thử lại</span>
                  </>
                )}
              </Button>
            </div>
          )}

        {userId && resolvedHasPassword === false && (
          <SetPasswordForm key={`set-${userId}`} userId={userId} />
        )}

        {userId && resolvedHasPassword === true && (
          <ChangePasswordForm key={`change-${userId}`} userId={userId} />
        )}
      </section>
    </PageTransition>
  );
}
