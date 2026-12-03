import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, LoaderCircle, Send } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useId } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/shared/api/errors";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { requiresReturnImages } from "../reasons";
import {
  createReturnRequestSchema,
  type ReturnRequestValues,
} from "../schemas";
import { EvidenceImagesField } from "./EvidenceImagesField";
import { ReturnReasonPicker } from "./ReturnReasonPicker";

const editableFields = [
  "quantity",
  "reason",
  "description",
  "images",
] as const;

export function ReturnRequestForm({
  purchasedQuantity,
  sending,
  checking,
  submit,
}: {
  purchasedQuantity: number;
  sending: boolean;
  checking: boolean;
  submit: (values: ReturnRequestValues) => Promise<void>;
}) {
  const formId = useId();
  const {
    control,
    handleSubmit,
    register,
    setError,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<ReturnRequestValues>({
    resolver: zodResolver(createReturnRequestSchema(purchasedQuantity)),
    defaultValues: { quantity: 1, reason: "", description: "", images: [] },
  });
  const reason = useWatch({ control, name: "reason" });
  const imagesRequired = requiresReturnImages(reason);
  const busy = sending || isSubmitting;

  async function onSubmit(values: ReturnRequestValues) {
    if (checking || sending) return;

    try {
      await submit(values);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setError("root.server", { message: "Không gửi được yêu cầu trả hàng." });
        return;
      }
      if ([403, 404, 409].includes(error.status)) return;

      const fieldErrors = editableFields.filter(
        (field) => error.fieldErrors?.[field],
      );
      for (const field of fieldErrors) {
        setError(field, {
          type: "server",
          message: error.fieldErrors?.[field],
        });
      }
      if (fieldErrors.length) return;

      if (error.status === 413) {
        setError("images", {
          message:
            "Yêu cầu vượt giới hạn tải lên của máy chủ. Hãy giảm số ảnh hoặc chọn ảnh nhẹ hơn.",
        });
      } else if (
        error.status === 400 &&
        /^(Invalid image format|Image file is required|Image size exceeds|Could not read the image file)/.test(
          error.message,
        )
      ) {
        setError("images", {
          message:
            "Máy chủ từ chối tệp ảnh. Hãy chọn ảnh JPG, JPEG, PNG hoặc WebP hợp lệ, tối đa 5 MiB mỗi ảnh.",
        });
      } else if (error.status === 0 || error.status >= 500) {
        setError("root.server", {
          message:
            "Chưa xác nhận được yêu cầu đã gửi thành công. Hãy liên hệ cửa hàng với mã đơn trước khi gửi lại.",
        });
      } else {
        setError("root.server", { message: error.message });
      }
    }
  }

  return (
    <form
      noValidate
      aria-busy={busy}
      className="surface-elevated space-y-5 rounded-2xl border border-border/80 p-5 shadow-xl sm:p-6"
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event);
      }}
    >
      <fieldset disabled={sending || checking} className="min-w-0 space-y-5">
        <div className="space-y-1.5">
          <label
            className="block text-sm font-medium text-foreground"
            htmlFor={`${formId}-quantity`}
          >
            Số lượng trả
          </label>
          <input
            id={`${formId}-quantity`}
            type="number"
            min={1}
            max={purchasedQuantity}
            step={1}
            required
            className="form-control max-w-32 tabular-nums"
            aria-invalid={Boolean(errors.quantity)}
            aria-describedby={`${formId}-quantity-help`}
            {...register("quantity", { valueAsNumber: true })}
          />
          <p
            id={`${formId}-quantity-help`}
            role={errors.quantity ? "alert" : undefined}
            className={
              errors.quantity
                ? "text-xs font-medium text-destructive"
                : "text-xs text-muted-foreground"
            }
          >
            {errors.quantity?.message ?? `Đã mua ${purchasedQuantity} sản phẩm.`}
          </p>
        </div>

        <Controller
          name="reason"
          control={control}
          render={({ field }) => (
            <ReturnReasonPicker
              id={`${formId}-reason`}
              ref={field.ref}
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                void trigger("images");
              }}
              onBlur={field.onBlur}
              disabled={busy || checking}
              error={errors.reason?.message}
            />
          )}
        />

        <div className="space-y-1.5">
          <label
            className="block text-sm font-medium text-foreground"
            htmlFor={`${formId}-description`}
          >
            Mô tả thêm{" "}
            <span className="font-normal text-muted-foreground">(tùy chọn)</span>
          </label>
          <textarea
            id={`${formId}-description`}
            rows={3}
            placeholder="Mô tả chi tiết tình trạng sản phẩm hoặc lý do hoàn trả..."
            className="form-control min-h-24 resize-y py-2.5"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? `${formId}-description-error` : undefined
            }
            {...register("description")}
          />
          {errors.description && (
            <p
              id={`${formId}-description-error`}
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {errors.description.message}
            </p>
          )}
        </div>

        <Controller
          name="images"
          control={control}
          render={({ field }) => (
            <EvidenceImagesField
              id={`${formId}-images`}
              ref={field.ref}
              onBlur={field.onBlur}
              files={field.value}
              onChange={field.onChange}
              error={errors.images?.message}
              required={imagesRequired}
            />
          )}
        />
      </fieldset>

      <AnimatePresence>
        {errors.root?.server?.message && (
          <m.p
            key="return-server-error"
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

      <Button
        type="submit"
        size="lg"
        disabled={busy || checking}
        className="btn-sheen min-h-11 gap-2 rounded-xl px-6 text-sm font-semibold"
      >
        {busy ? (
          <LoaderCircle
            aria-hidden="true"
            className="size-4 motion-safe:animate-spin"
          />
        ) : (
          <Send aria-hidden="true" className="size-4" />
        )}
        <span>{busy ? "Đang gửi…" : "Gửi yêu cầu trả hàng"}</span>
      </Button>
    </form>
  );
}
