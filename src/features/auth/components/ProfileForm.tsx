import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  AlertTriangle,
  LoaderCircle,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  Save,
  User,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/shared/api/errors";
import { useSession } from "@/shared/auth/session.store";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { isCurrentProfileSession, useUpdateProfile } from "../queries";
import { profileSchema, type ProfileFormValues } from "../schemas";
import type { UserProfileResponse } from "../types";

interface ProfileFormProps {
  profile: UserProfileResponse;
  onReloadProfile: () => Promise<UserProfileResponse>;
}

const fields = [
  {
    name: "fullName",
    label: "Họ và tên",
    type: "text",
    autoComplete: "name",
    placeholder: "Nguyễn Văn A",
    icon: User,
  },
  {
    name: "phone",
    label: "Số điện thoại",
    type: "tel",
    autoComplete: "tel",
    placeholder: "0912345678",
    icon: Phone,
  },
] as const;

type ProfileSession = { userId: string; token: string };

export function ProfileForm({ profile, onReloadProfile }: ProfileFormProps) {
  const id = useId();
  const updateMutation = useUpdateProfile();
  const mounted = useRef(false);
  const submitting = useRef(false);
  const [refreshSession, setRefreshSession] = useState<ProfileSession | null>(
    null,
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile.fullName ?? "",
      phone: profile.phone ?? "",
    },
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function canApply(session: ProfileSession) {
    return mounted.current && isCurrentProfileSession(session);
  }

  function acceptProfile(fresh: UserProfileResponse) {
    reset({ fullName: fresh.fullName ?? "", phone: fresh.phone ?? "" });
    setRefreshSession(null);
    setRefreshError(null);
    toast.success("Cập nhật hồ sơ thành công.", { duration: 2000 });
  }

  async function handleValidSubmit(values: ProfileFormValues) {
    if (submitting.current || refreshSession) return;

    const session = useSession.getState();
    if (!session.token || session.user?.id !== profile.id) return;

    const variables = {
      userId: profile.id,
      token: session.token,
      payload: {
        fullName: values.fullName,
        ...(values.phone ? { phone: values.phone } : {}),
      },
    };

    submitting.current = true;
    clearErrors();
    try {
      const result = await updateMutation.mutateAsync(variables);
      if (!result || !canApply(variables)) return;

      if (!result.profile) {
        setRefreshSession(variables);
        return;
      }

      acceptProfile(result.profile);
    } catch (error) {
      if (!canApply(variables)) return;

      if (error instanceof ApiError && error.isValidation) {
        const otherMessages: string[] = [];
        for (const [field, message] of Object.entries(
          error.fieldErrors ?? {},
        )) {
          if (field === "fullName" || field === "phone") {
            setError(field, { type: "server", message });
          } else {
            otherMessages.push(message);
          }
        }
        if (otherMessages.length) {
          setError("root.server", { message: otherMessages.join(" ") });
        }
      } else {
        setError("root.server", {
          message:
            error instanceof Error
              ? error.message
              : "Không thể lưu hồ sơ. Vui lòng thử lại.",
        });
      }
    } finally {
      submitting.current = false;
    }
  }

  async function retryRefresh() {
    if (!refreshSession || submitting.current || !canApply(refreshSession)) {
      return;
    }

    submitting.current = true;
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      const fresh = await onReloadProfile();
      if (!canApply(refreshSession)) return;
      if (fresh.id !== refreshSession.userId) {
        throw new Error(
          "Không thể xác nhận hồ sơ. Vui lòng tải lại trang.",
        );
      }
      acceptProfile(fresh);
    } catch (error) {
      if (canApply(refreshSession)) {
        setRefreshError(
          error instanceof Error
            ? error.message
            : "Chưa tải lại được hồ sơ. Vui lòng thử lại.",
        );
      }
    } finally {
      submitting.current = false;
      if (mounted.current) setIsRefreshing(false);
    }
  }

  const busy = isSubmitting || updateMutation.isPending || isRefreshing;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(handleValidSubmit)(event);
      }}
      className="mt-6 space-y-5"
      aria-busy={busy}
    >
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`${id}-email`}
            className="block text-sm font-medium text-foreground"
          >
            Email
          </label>
          <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/60 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            <Lock aria-hidden="true" className="size-3" />
            <span>Chỉ xem</span>
          </span>
        </div>
        <div className="relative">
          <Mail
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id={`${id}-email`}
            type="email"
            value={profile.email}
            readOnly
            autoComplete="email"
            className="form-control bg-background/40 pl-10 text-muted-foreground"
            aria-describedby={`${id}-email-help`}
          />
        </div>
        <p id={`${id}-email-help`} className="text-xs text-muted-foreground">
          Email đăng nhập chỉ được xem.
        </p>
      </div>

      <fieldset
        disabled={busy || Boolean(refreshSession)}
        className="space-y-5"
      >
        <legend className="sr-only">Chỉnh sửa thông tin cá nhân</legend>
        {fields.map(({ name, label, type, autoComplete, placeholder, icon: Icon }) => {
          const fieldId = `${id}-${name}`;
          const error = errors[name];
          return (
            <div key={name} className="space-y-1.5">
              <label
                htmlFor={fieldId}
                className="block text-sm font-medium text-foreground"
              >
                {label}
                {name === "phone" ? " (không bắt buộc)" : ""}
              </label>
              <div className="relative">
                <Icon
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  {...register(name)}
                  id={fieldId}
                  type={type}
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  required={name === "fullName"}
                  className="form-control pl-10"
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    [
                      name === "phone" ? `${id}-phone-help` : "",
                      error ? `${fieldId}-error` : "",
                    ]
                      .filter(Boolean)
                      .join(" ") || undefined
                  }
                />
              </div>
              {name === "phone" && (
                <p
                  id={`${id}-phone-help`}
                  className="text-xs leading-5 text-muted-foreground"
                >
                  Ví dụ: 0912345678 hoặc +84912345678. Để trống để xóa số điện
                  thoại đã lưu.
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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {isDirty && !busy ? (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-primary">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-primary"
              />
              <span>Có thay đổi chưa lưu</span>
            </span>
          ) : (
            <span />
          )}

          <Button
            type="submit"
            disabled={busy || !isDirty}
            className="btn-sheen min-h-11 gap-2 rounded-xl px-6 text-sm font-semibold"
          >
            {busy ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 motion-safe:animate-spin"
                />
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <Save aria-hidden="true" className="size-4" />
                <span>Lưu thay đổi</span>
              </>
            )}
          </Button>
        </div>
      </fieldset>

      <AnimatePresence>
        {errors.root?.server && (
          <m.p
            key="profile-server-error"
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

        {refreshSession && (
          <m.div
            key="profile-refresh-banner"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="space-y-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4"
          >
            <p
              role="status"
              className="flex items-start gap-2 text-sm text-amber-200"
            >
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-amber-300"
              />
              <span>
                Hồ sơ đã được lưu nhưng chưa tải lại được thông tin. Hãy tải lại
                thông tin để tiếp tục chỉnh sửa.
              </span>
            </p>
            {refreshError && (
              <p role="alert" className="text-xs font-medium text-destructive">
                {refreshError}
              </p>
            )}
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              className="min-h-10 gap-2 rounded-xl"
              onClick={() => {
                void retryRefresh();
              }}
            >
              {isRefreshing ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 motion-safe:animate-spin"
                  />
                  <span>Đang tải lại...</span>
                </>
              ) : (
                <>
                  <RefreshCw aria-hidden="true" className="size-4" />
                  <span>Tải lại thông tin</span>
                </>
              )}
            </Button>
          </m.div>
        )}
      </AnimatePresence>
    </form>
  );
}
