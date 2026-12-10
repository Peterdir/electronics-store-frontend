import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  Lock,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/shared/api/errors";
import { useSession } from "@/shared/auth/session.store";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/shared/motion/presets";
import { AuthCardShell } from "../components/AuthCardShell";
import { PasswordInput } from "../components/PasswordInput";
import { PasswordStrengthMeter } from "../components/PasswordStrengthMeter";
import { useLogout, useResetPassword } from "../queries";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "../schemas";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  return <ResetPasswordContent key={token} token={token} />;
}

function ResetPasswordContent({ token }: { token: string }) {
  const reset = useResetPassword();
  const logout = useLogout();
  const sessionToken = useSession((state) => state.token);
  const navigate = useNavigate();
  const {
    register,
    control,
    handleSubmit,
    clearErrors,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const newPasswordValue = useWatch({ control, name: "newPassword" });

  function onSubmit(values: ResetPasswordFormValues) {
    if (!token || reset.isPending || reset.isSuccess) return;
    clearErrors();
    reset.mutate(
      { token, ...values },
      {
        onError: (error) => {
          if (error instanceof ApiError) {
            let fieldError = false;
            for (const [field, message] of Object.entries(
              error.fieldErrors ?? {},
            )) {
              if (field === "newPassword" || field === "confirmPassword") {
                setError(field, { type: "server", message });
                fieldError = true;
              }
            }
            if (fieldError) return;
          }
          setError("root.server", {
            message:
              error.message === "This link has expired or is invalid."
                ? "Liên kết không hợp lệ, đã hết hạn hoặc đã được sử dụng. Hãy yêu cầu liên kết mới."
                : error.message ||
                  "Không thể đặt lại mật khẩu. Vui lòng thử lại.",
          });
        },
      },
    );
  }

  function handleRelogin() {
    if (!sessionToken || logout.isPending) return;
    logout.mutate(sessionToken, {
      onSettled: () => navigate("/login", { replace: true }),
    });
  }

  return (
    <AuthCardShell
      badge="Bảo mật tài khoản"
      title="Đặt lại"
      titleAccent="mật khẩu"
      subtitle="Tạo mật khẩu mới đủ mạnh để bảo vệ tài khoản TEC của bạn."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/forgot-password"
            className="font-medium text-muted-foreground transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            Yêu cầu liên kết mới
          </Link>
          {!sessionToken && (
            <Link
              to="/login"
              className="font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      }
    >
      <div className="mt-6">
        {!token ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs font-medium leading-5 text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              Liên kết thiếu mã đặt lại mật khẩu. Hãy yêu cầu liên kết mới.
            </span>
          </p>
        ) : reset.isSuccess ? (
          <div className="space-y-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex items-start gap-3">
              <m.span
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={SPRING_SNAPPY}
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 aria-hidden="true" className="size-4" />
              </m.span>
              <p
                role="status"
                className="text-sm leading-6 text-emerald-800 dark:text-emerald-200"
              >
                Mật khẩu đã được đặt lại. Hãy đăng nhập bằng mật khẩu mới.
              </p>
            </div>

            {sessionToken ? (
              <Button
                type="button"
                className="btn-sheen group min-h-11 w-full gap-2 rounded-xl text-sm font-semibold"
                onClick={handleRelogin}
                disabled={logout.isPending}
              >
                {logout.isPending ? (
                  <>
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 motion-safe:animate-spin"
                    />
                    <span>Đang đăng xuất...</span>
                  </>
                ) : (
                  <>
                    <span>Đăng xuất và đăng nhập lại</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </Button>
            ) : (
              <Link
                to="/login"
                className="btn-sheen group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span>Đến trang đăng nhập</span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            )}
          </div>
        ) : (
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <fieldset disabled={reset.isPending} className="space-y-4">
              {(["newPassword", "confirmPassword"] as const).map((name) => (
                <div key={name} className="space-y-1.5">
                  <label
                    htmlFor={`reset-${name}`}
                    className="block text-sm font-medium text-foreground"
                  >
                    {name === "newPassword"
                      ? "Mật khẩu mới"
                      : "Xác nhận mật khẩu"}
                  </label>
                  <PasswordInput
                    {...register(name)}
                    id={`reset-${name}`}
                    autoComplete="new-password"
                    placeholder={
                      name === "newPassword"
                        ? "Tối thiểu 8 ký tự"
                        : "Nhập lại mật khẩu"
                    }
                    leadingIcon={<Lock className="size-4" />}
                    aria-invalid={Boolean(errors[name])}
                    aria-describedby={
                      errors[name] ? `reset-${name}-error` : undefined
                    }
                  />
                  {errors[name] && (
                    <p
                      id={`reset-${name}-error`}
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {errors[name]?.message}
                    </p>
                  )}
                </div>
              ))}

              <PasswordStrengthMeter password={newPasswordValue ?? ""} />

              <Button
                type="submit"
                className="btn-sheen group min-h-11 w-full gap-2 rounded-xl text-sm font-semibold shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35),0_10px_24px_-10px_color-mix(in_oklab,var(--primary)_65%,transparent)]"
              >
                {reset.isPending ? (
                  <>
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 motion-safe:animate-spin"
                    />
                    <span>Đang đặt lại...</span>
                  </>
                ) : (
                  <>
                    <span>Đặt lại mật khẩu</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </Button>
            </fieldset>

            <AnimatePresence>
              {errors.root?.server && (
                <m.p
                  key="reset-server-error"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>{errors.root.server.message}</span>
                </m.p>
              )}
            </AnimatePresence>
          </form>
        )}
      </div>
    </AuthCardShell>
  );
}
