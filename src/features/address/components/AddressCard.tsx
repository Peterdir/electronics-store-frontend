import {
  AlertTriangle,
  MapPin,
  Pencil,
  Phone,
  Star,
  Trash2,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button } from "@/components/ui/button";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/shared/motion/presets";
import type { AddressResponse } from "../types";

interface Props {
  address: AddressResponse;
  busy: boolean;
  confirmingDelete: boolean;
  onEdit: () => void;
  onSetDefault: () => void;
  onRequestDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}

export function AddressCard({
  address,
  busy,
  confirmingDelete,
  onEdit,
  onSetDefault,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}: Props) {
  const fullAddress = [
    address.specificAddress,
    address.ward,
    address.district,
    address.province,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <m.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
      className={`surface-elevated relative flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-2xl border p-5 wrap-anywhere transition-colors ${
        address.isDefault
          ? "border-primary/40 shadow-[0_0_28px_-14px_color-mix(in_oklab,var(--primary)_55%,transparent)]"
          : "border-border/80 hover:border-primary/30"
      }`}
    >
      {address.isDefault && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent"
        />
      )}

      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-semibold text-foreground">{address.fullName}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
              <Phone aria-hidden="true" className="size-3.5 shrink-0" />
              <span>{address.phone}</span>
            </p>
          </div>

          {address.isDefault && (
            <m.span
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_SNAPPY}
              className="inline-flex h-fit shrink-0 items-center gap-1 rounded-full border border-primary/35 bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary"
            >
              <Star aria-hidden="true" className="size-3 fill-current" />
              <span>Mặc định</span>
            </m.span>
          )}
        </div>

        <p className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
          <MapPin
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary/80"
          />
          <span>{fullAddress}</span>
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2 border-t border-border/60 pt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-xl"
            disabled={busy}
            onClick={onEdit}
          >
            <Pencil aria-hidden="true" className="size-3.5" />
            <span>Sửa</span>
          </Button>

          {!address.isDefault && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-xl"
              disabled={busy}
              onClick={onSetDefault}
            >
              <Star aria-hidden="true" className="size-3.5" />
              <span>Đặt mặc định</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-xl"
            disabled={busy || Boolean(address.isDefault)}
            onClick={onRequestDelete}
          >
            <Trash2 aria-hidden="true" className="size-3.5" />
            <span>Xóa</span>
          </Button>
        </div>

        {address.isDefault && (
          <p className="text-xs text-muted-foreground">
            Hãy đặt địa chỉ khác làm mặc định trước khi xóa.
          </p>
        )}

        <AnimatePresence>
          {confirmingDelete && (
            <m.div
              key="delete-confirm"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="space-y-3 rounded-xl border border-destructive/35 bg-destructive/10 p-3.5"
            >
              <p className="flex items-center gap-2 text-xs font-medium text-destructive">
                <AlertTriangle aria-hidden="true" className="size-4 shrink-0" />
                <span>Xóa địa chỉ này?</span>
              </p>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="rounded-xl"
                  disabled={busy}
                  onClick={onConfirmDelete}
                >
                  Xác nhận xóa
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-xl"
                  disabled={busy}
                  onClick={onCancelDelete}
                >
                  Giữ lại
                </Button>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.article>
  );
}
