import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, LoaderCircle, Lock, Mail } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { useLogin } from "@/features/auth/queries";
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas";
import { ApiError } from "@/shared/api/errors";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { PasswordInput } from "./PasswordInput";

function getLoginErrorMessage(error: Error): string {
  if (error instanceof ApiError) {
    if (error.message.includes("not verified yet")) {
      return "Tài khoản chưa xác thực. Vui lòng kiểm tra email.";
    }

    if (error.message.includes("locked")) {
      return "Tài khoản đã bị khóa. Vui lòng liên hệ hỗ trợ.";
    }

    if (
      error.status === 401 ||
      error.status === 404 ||
      (error.status === 400 && !error.isValidation)
    ) {
      return "Email hoặc mật khẩu không đúng.";
    }

    if (error.status === 0) {
      return "Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.";
    }
  }

  return "Đăng nhập thất bại. Vui lòng thử lại sau.";
}

export function LoginForm() {
  const loginMutation = useLogin();

  const needsVerification =
    loginMutation.error instanceof ApiError &&
    loginMutation.error.message.includes("not verified yet");

  const submittedEmail = loginMutation.variables?.email;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function handleValidSubmit(values: LoginFormValues) {
    if (loginMutation.isPending) return;

    loginMutation.mutate(values);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(handleValidSubmit)}
      className="mt-6 space-y-4"
    >
      <div className="space-y-1.5">
        <label
          htmlFor="login-email"
          className="block text-sm font-medium text-foreground"
        >
          Email
        </label>

        <div className="relative">
          <Mail
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            {...register("email")}
            id="login-email"
            type="email"
            autoComplete="username"
            placeholder="user@gmail.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className="form-control pl-10"
          />
        </div>

        {errors.email && (
          <p
            id="login-email-error"
            role="alert"
            className="text-xs font-medium text-destructive"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="login-password"
          className="block text-sm font-medium text-foreground"
        >
          Mật khẩu
        </label>

        <PasswordInput
          {...register("password")}
          id="login-password"
          autoComplete="current-password"
          leadingIcon={<Lock className="size-4" />}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "login-password-error" : undefined
          }
        />

        {errors.password && (
          <p
            id="login-password-error"
            role="alert"
            className="text-xs font-medium text-destructive"
          >
            {errors.password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="btn-sheen group min-h-11 w-full gap-2 rounded-xl text-sm font-semibold"
        disabled={loginMutation.isPending}
      >
        {loginMutation.isPending ? (
          <>
            <LoaderCircle
              aria-hidden="true"
              className="size-4 motion-safe:animate-spin"
            />
            <span>Đang đăng nhập...</span>
          </>
        ) : (
          <>
            <span>Đăng nhập</span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </>
        )}
      </Button>

      <AnimatePresence>
        {loginMutation.error && (
          <m.div
            key="login-error"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="space-y-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
          >
            <p role="alert" className="flex items-start gap-2">
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{getLoginErrorMessage(loginMutation.error)}</span>
            </p>

            {needsVerification && submittedEmail && (
              <Link
                to="/register/check-email"
                state={{ email: submittedEmail }}
                className="inline-flex rounded-lg border border-primary/40 bg-background/70 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/15"
              >
                Gửi lại email xác thực
              </Link>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </form>
  );
}
