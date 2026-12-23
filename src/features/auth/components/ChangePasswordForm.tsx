import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, LoaderCircle, Lock, ShieldCheck } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useId, useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/shared/api/errors";
import { qk } from "@/shared/api/queryKeys";
import { useSession } from "@/shared/auth/session.store";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { isCurrentPasswordSession, useChangePassword } from "../queries";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "../schemas";
import { PasswordInput } from "./PasswordInput";

const fields = [
  {
    name: "currentPassword",
    label: "Mật khẩu hiện tại",
    autoComplete: "current-password",
  },
  {
    name: "newPassword",
    label: "Mật khẩu mới",
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Xác nhận mật khẩu mới",
    autoComplete: "new-password",
  },
] as const;

export function ChangePasswordForm({ userId }: { userId: string }) {
  const id = useId();
  const queryClient = useQueryClient();
  const mutation = useChangePassword();
  const mounted = useRef(false);
  const submitting = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function onSubmit(values: ChangePasswordFormValues) {
    if (submitting.current) return;

    const session = useSession.getState();
    if (!session.token || session.user?.id !== userId) return;

    const variables = {
      userId,
      token: session.token,
      payload: values,
    };

    if (!isCurrentPasswordSession(variables)) return;

    const canApply = () =>
      mounted.current && isCurrentPasswordSession(variables);

    submitting.current = true;
    clearErrors();

    try {
      const result = await mutation.mutateAsync(variables);
      if (!result || !canApply()) return;

      reset();
      toast.success("Đổi mật khẩu thành công.", { duration: 2000 });
    } catch (error) {
      if (!canApply()) return;

      if (
        error instanceof ApiError &&
        error.message.includes("does not have a local password yet")
      ) {
        useSession.getState().patchUser({ hasPassword: false });
        void queryClient.invalidateQueries({
          queryKey: [...qk.me, userId],
          exact: true,
        });
        setError("root.server", {
          message:
            "Tài khoản này chưa có mật khẩu. Vui lòng thiết lập mật khẩu trước.",
        });
        return;
      }

      if (
        error instanceof ApiError &&
        error.message === "Incorrect current password."
      ) {
        setError(
          "currentPassword",
          {
            type: "server",
            message: "Mật khẩu hiện tại không đúng.",
          },
          { shouldFocus: true },
        );
        return;
      }

      if (error instanceof ApiError && error.isValidation) {
        const otherMessages: string[] = [];

        for (const [field, message] of Object.entries(
          error.fieldErrors ?? {},
        )) {
          if (
            field === "currentPassword" ||
            field === "newPassword" ||
            field === "confirmPassword"
          ) {
            setError(field, { type: "server", message });
          } else {
            otherMessages.push(message);
          }
        }

        if (otherMessages.length) {
          setError("root.server", {
            message: otherMessages.join(" "),
          });
        }
        return;
      }

      setError("root.server", {
        message:
          error instanceof Error
            ? error.message
            : "Không thể đổi mật khẩu. Vui lòng thử lại.",
      });
    } finally {
      submitting.current = false;
      if (mounted.current) mutation.reset();
    }
  }

  const busy = isSubmitting || mutation.isPending;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event);
      }}
      className="mt-6 space-y-5"
      aria-busy={busy}
    >
      <fieldset disabled={busy} className="space-y-5">
        <legend className="sr-only">Đổi mật khẩu</legend>

        {fields.map(({ name, label, autoComplete }) => {
          const fieldId = `${id}-${name}`;
          const error = errors[name];
          const describedBy =
            [
              name === "newPassword" ? `${id}-help` : "",
              error ? `${fieldId}-error` : "",
            ]
              .filter(Boolean)
              .join(" ") || undefined;

          return (
            <div key={name} className="space-y-1.5">
              <label
                htmlFor={fieldId}
                className="block text-sm font-medium text-foreground"
              >
                {label}
              </label>

              <PasswordInput
                {...register(name)}
                id={fieldId}
                required
                autoComplete={autoComplete}
                placeholder={
                  name === "newPassword" ? "Tối thiểu 6 ký tự" : undefined
                }
                leadingIcon={<Lock className="size-4" />}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy}
              />

              {name === "newPassword" && (
                <p id={`${id}-help`} className="sr-only">
                  Mật khẩu cần tối thiểu 6 ký tự.
                </p>
              )}

              {error && (
                <p
                  id={`${fieldId}-error`}
                  role="alert"
                  className="text-xs font-medium text-destructive"
                >
                  {error.message}
                </p>
              )}
            </div>
          );
        })}

        <Button
          type="submit"
          disabled={busy}
          className="btn-sheen min-h-11 gap-2 rounded-xl px-6 text-sm font-semibold"
        >
          {busy ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="size-4 motion-safe:animate-spin"
              />
              <span>Đang đổi mật khẩu...</span>
            </>
          ) : (
            <>
              <ShieldCheck aria-hidden="true" className="size-4" />
              <span>Đổi mật khẩu</span>
            </>
          )}
        </Button>
      </fieldset>

      <AnimatePresence>
        {errors.root?.server && (
          <m.p
            key="change-password-server-error"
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
  );
}
