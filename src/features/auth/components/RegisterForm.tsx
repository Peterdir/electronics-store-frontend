import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, LoaderCircle, Lock, Mail } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/shared/api/errors";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { useRegister } from "../queries";
import { registerSchema, type RegisterFormValues } from "../schemas";
import { PasswordInput } from "./PasswordInput";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

const fields = [
  { name: "email", label: "Email" },
  { name: "password", label: "Mật khẩu" },
  { name: "confirmPassword", label: "Xác nhận mật khẩu" },
] as const;

export function RegisterForm() {
  const navigate = useNavigate();
  const registration = useRegister();

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = useWatch({ control, name: "password" });

  function handleValidSubmit(values: RegisterFormValues) {
    if (registration.isPending) return;

    clearErrors();

    registration.mutate(values, {
      onSuccess: (data) => {
        reset();

        navigate("/register/check-email", {
          replace: true,
          state: {
            email: values.email,
            message: data.message,
          },
        });
      },
      onError: (error) => {
        if (error instanceof ApiError) {
          if (error.status === 409) {
            setError("email", {
              type: "server",
              message: "Email này đã được đăng ký.",
            });
            return;
          }

          const fieldErrors = Object.entries(error.fieldErrors ?? {});

          if (fieldErrors.length > 0) {
            const otherMessages: string[] = [];

            for (const [field, message] of fieldErrors) {
              if (
                field === "email" ||
                field === "password" ||
                field === "confirmPassword"
              ) {
                setError(field, {
                  type: "server",
                  message,
                });
              } else {
                otherMessages.push(message);
              }
            }

            if (otherMessages.length > 0) {
              setError("root.server", {
                message: otherMessages.join(" "),
              });
            }

            return;
          }
        }

        setError("root.server", {
          message:
            error.message || "Đăng ký thất bại. Vui lòng thử lại.",
        });
      },
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(handleValidSubmit)}
      className="mt-6 space-y-5"
    >
      <fieldset disabled={registration.isPending} className="space-y-4">
        {fields.map(({ name, label }) => {
          const id = `register-${name}`;
          const error = errors[name];

          const inputProps = {
            ...register(name),
            id,
            "aria-invalid": Boolean(error),
            "aria-describedby": error ? `${id}-error` : undefined,
          };

          return (
            <div key={name} className="space-y-2">
              <label
                htmlFor={id}
                className="block text-sm font-medium text-foreground"
              >
                {label}
              </label>

              {name === "email" ? (
                <div className="group relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors duration-150 group-focus-within:text-primary"
                  />
                  <input
                    {...inputProps}
                    type="email"
                    autoComplete="email"
                    placeholder="user@gmail.com"
                    className="form-control pl-10"
                  />
                </div>
              ) : (
                <PasswordInput
                  {...inputProps}
                  autoComplete="new-password"
                  placeholder={
                    name === "password"
                      ? "Tối thiểu 8 ký tự"
                      : "Nhập lại mật khẩu"
                  }
                  leadingIcon={<Lock className="size-4" />}
                />
              )}

              {error && (
                <p
                  id={`${id}-error`}
                  role="alert"
                  className="text-xs font-medium text-destructive"
                >
                  {error.message}
                </p>
              )}
            </div>
          );
        })}

        <PasswordStrengthMeter password={passwordValue ?? ""} />

        <Button
          type="submit"
          className="btn-sheen group min-h-11 w-full gap-2 rounded-xl text-sm font-semibold shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35),0_10px_24px_-10px_color-mix(in_oklab,var(--primary)_65%,transparent)]"
        >
          {registration.isPending ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="size-4 motion-safe:animate-spin"
              />
              <span>Đang đăng ký...</span>
            </>
          ) : (
            <>
              <span>Đăng ký</span>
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
            key="register-server-error"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{errors.root.server.message}</span>
          </m.p>
        )}
      </AnimatePresence>
    </form>
  );
}
