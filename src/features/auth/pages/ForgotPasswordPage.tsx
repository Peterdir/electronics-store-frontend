import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  Mail,
  MailCheck,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/shared/api/errors";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { AuthCardShell } from "../components/AuthCardShell";
import { useForgotPassword } from "../queries";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../schemas";

export function ForgotPasswordPage() {
  const request = useForgotPassword();
  const {
    register,
    handleSubmit,
    clearErrors,
    setError,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit(values: ForgotPasswordFormValues) {
    if (request.isPending) return;
    clearErrors();
    request.mutate(values, {
      onError: (error) => {
        if (error instanceof ApiError && error.fieldErrors?.email) {
          setError("email", {
            type: "server",
            message: error.fieldErrors.email,
          });
          return;
        }
        setError("root.server", {
          message:
            "Nếu email này đã đăng ký, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu.",
        });
      },
    });
  }

  return (
    <AuthCardShell
      badge="Khôi phục truy cập"
      title="Quên"
      titleAccent="mật khẩu"
      subtitle="Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu an toàn."
      footer={
        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            <span>Quay lại đăng nhập</span>
          </Link>
        </div>
      }
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 space-y-4"
      >
        <fieldset disabled={request.isPending} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="forgot-email"
              className="block text-sm font-medium text-foreground"
            >
              Email
            </label>
            <div className="group relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors duration-150 group-focus-within:text-primary"
              />
              <input
                {...register("email")}
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="user@gmail.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "forgot-email-error" : undefined
                }
                className="form-control pl-10"
              />
            </div>
            {errors.email && (
              <p
                id="forgot-email-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.email.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="btn-sheen group min-h-11 w-full gap-2 rounded-xl text-sm font-semibold shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35),0_10px_24px_-10px_color-mix(in_oklab,var(--primary)_65%,transparent)]"
          >
            {request.isPending ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 motion-safe:animate-spin"
                />
                <span>Đang gửi...</span>
              </>
            ) : (
              <>
                <span>Gửi liên kết đặt lại</span>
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
              key="forgot-server-error"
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

          {request.isSuccess && (
            <m.p
              key="forgot-success"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              role="status"
              className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium leading-5 text-emerald-700 dark:text-emerald-300"
            >
              <MailCheck
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>
                Yêu cầu đã được xử lý. Hãy kiểm tra hộp thư và thư mục spam để
                mở liên kết đặt lại mật khẩu.
              </span>
            </m.p>
          )}
        </AnimatePresence>
      </form>
    </AuthCardShell>
  );
}
