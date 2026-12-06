import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Building2,
  LoaderCircle,
  MapPin,
  Phone,
  Save,
  User,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import {
  addressSchema,
  emptyAddressValues,
  type AddressFormValues,
} from "../schemas";
import { AddressGeographyFields } from "./AddressGeographyFields";

interface AddressFormProps {
  initialValues?: AddressFormValues;
  submitLabel: string;
  isSubmitting?: boolean;
  serverError?: string | null;
  showDefault?: boolean;
  onSubmit: (values: AddressFormValues) => void | Promise<void>;
  onCancel?: () => void;
  onValuesEdited?: () => void;
}

const recipientFields = [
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

const detailFields = [
  {
    name: "district",
    label: "Khu vực/quận/huyện",
    type: "text",
    autoComplete: "address-level2",
    placeholder: "Quận 1 / TP. Thủ Đức",
    icon: Building2,
  },
  {
    name: "specificAddress",
    label: "Số nhà, tên đường",
    type: "text",
    autoComplete: "address-line1",
    placeholder: "12 Nguyễn Huệ",
    icon: MapPin,
  },
] as const;

export function AddressForm({
  initialValues = emptyAddressValues,
  submitLabel,
  isSubmitting = false,
  serverError,
  showDefault = false,
  onSubmit,
  onCancel,
  onValuesEdited,
}: AddressFormProps) {
  const idPrefix = useId();

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting: formSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: initialValues,
  });

  const busy = isSubmitting || formSubmitting;

  function renderField({
    name,
    label,
    type,
    autoComplete,
    placeholder,
    icon: Icon,
  }: (typeof recipientFields)[number] | (typeof detailFields)[number]) {
    const id = `${idPrefix}-${name}`;
    const error = errors[name];

    return (
      <div key={name} className="space-y-1.5">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-foreground"
        >
          {label}
        </label>

        <div className="relative">
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            {...register(name)}
            id={id}
            type={type}
            autoComplete={autoComplete}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="form-control pl-10"
          />
        </div>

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
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      onChange={onValuesEdited}
      className="space-y-4"
    >
      <fieldset disabled={busy} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {recipientFields.map(renderField)}
        </div>

        <div className="space-y-4 border-t border-border/60 pt-4">
          <p className="text-xs leading-5 text-muted-foreground">
            Chọn tỉnh/thành phố và xã/phường trước, sau đó nhập địa chỉ chi tiết.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <AddressGeographyFields
              idPrefix={idPrefix}
              control={control}
              register={register}
              setValue={setValue}
              errors={errors}
            />

            {detailFields.map(renderField)}
          </div>
        </div>

        {showDefault && (
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border/70 bg-background/50 px-3.5 py-2.5 text-sm text-foreground transition-colors hover:border-primary/30">
            <input
              type="checkbox"
              {...register("isDefault")}
              className="size-4 accent-primary"
            />
            <span>Đặt làm địa chỉ mặc định</span>
          </label>
        )}

        <AnimatePresence>
          {serverError && (
            <m.p
              key="address-form-server-error"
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
              <span>{serverError}</span>
            </m.p>
          )}
        </AnimatePresence>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <Button
            type="submit"
            disabled={busy}
            className="btn-sheen min-h-11 gap-2 rounded-xl px-5 text-sm font-semibold"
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
                <span>{submitLabel}</span>
              </>
            )}
          </Button>

          {onCancel && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 rounded-xl px-5"
              onClick={onCancel}
            >
              Hủy
            </Button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
