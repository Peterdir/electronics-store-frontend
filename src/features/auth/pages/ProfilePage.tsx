import {
  AlertCircle,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
  User,
} from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { useMe } from "@/features/auth/queries";
import { isExpired } from "@/shared/auth/jwt";
import { useSession } from "@/shared/auth/session.store";
import { PageTransition } from "@/shared/motion/PageTransition";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import { ProfileForm } from "../components/ProfileForm";

export function ProfilePage() {
  const token = useSession((state) => state.token);
  const userId = useSession((state) => state.user?.id);
  const profileQuery = useMe();

  const hasSession = Boolean(userId && token && !isExpired(token));
  const profile =
    profileQuery.data?.id === userId ? profileQuery.data : undefined;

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
            <User className="size-5" />
          </span>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Hồ sơ tài khoản
            </h1>
            <p className="text-sm text-muted-foreground">
              Quản lý thông tin liên hệ và định danh tài khoản của bạn.
            </p>
          </div>
        </div>

        {!hasSession && (
          <div className="mt-6 space-y-4 rounded-xl border border-border/70 bg-background/50 p-4">
            <p className="text-sm text-muted-foreground">
              Bạn cần đăng nhập để xem hồ sơ.
            </p>

            <Link
              to="/login"
              className="btn-sheen inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span>Đăng nhập</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        )}

        {hasSession && !profile && profileQuery.isPending && (
          <div className="mt-6 space-y-5">
            <p role="status" className="sr-only">
              Đang tải hồ sơ...
            </p>
            {[0, 1, 2].map((index) => (
              <div key={index} className="space-y-2">
                <SkeletonBlock className="h-4 w-28" />
                <SkeletonBlock className="h-11 w-full rounded-xl" />
              </div>
            ))}
            <SkeletonBlock className="h-11 w-36 rounded-xl" />
          </div>
        )}

        {hasSession && profileQuery.isError && (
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

        {hasSession && profile && (
          <ProfileForm
            key={profile.id}
            profile={profile}
            onReloadProfile={async () => {
              const result = await profileQuery.refetch({ throwOnError: true });
              if (!result.data) throw new Error("Chưa tải được hồ sơ.");
              return result.data;
            }}
          />
        )}
      </section>
    </PageTransition>
  );
}
