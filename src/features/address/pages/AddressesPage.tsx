import {
  AlertCircle,
  LoaderCircle,
  MapPin,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/shared/motion/PageTransition";
import { EASE_OUT_EXPO } from "@/shared/motion/presets";
import { SkeletonBlock } from "@/shared/motion/SkeletonShimmer";
import type { ID } from "@/shared/types/common";
import { AddressCard } from "../components/AddressCard";
import { AddressForm } from "../components/AddressForm";
import {
  useCreateAddress,
  useDeleteAddress,
  useGetAddresses,
  useSetDefaultAddress,
  useUpdateAddress,
} from "../queries";
import {
  emptyAddressValues,
  toAddressRequest,
  type AddressFormValues,
} from "../schemas";

type FormMode =
  | { kind: "create" }
  | { kind: "edit"; id: ID }
  | null;

export function AddressesPage() {
  const getAddresses = useGetAddresses();
  const create = useCreateAddress();
  const update = useUpdateAddress();
  const remove = useDeleteAddress();
  const setDefault = useSetDefaultAddress();

  const [mode, setMode] = useState<FormMode>(null);
  const [deleteId, setDeleteId] = useState<ID | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const busy =
    create.isPending ||
    update.isPending ||
    remove.isPending ||
    setDefault.isPending;

  const editing =
    mode?.kind === "edit"
      ? getAddresses.data?.find((item) => item.id === mode.id)
      : undefined;

  function openCreate() {
    setFormError(null);
    setDeleteId(null);
    setActionError(null);
    setMode({ kind: "create" });
  }

  function openEdit(id: ID) {
    setFormError(null);
    setDeleteId(null);
    setActionError(null);
    setMode({ kind: "edit", id });
  }

  async function handleSave(values: AddressFormValues) {
    if (!mode || busy) return;
    setFormError(null);
    setActionError(null);

    try {
      const payload = toAddressRequest({
        ...values,
        isDefault: editing?.isDefault ? true : values.isDefault,
      });

      if (mode.kind === "create") {
        await create.mutateAsync(payload);
      } else {
        await update.mutateAsync({
          id: mode.id,
          payload,
        });
      }

      setMode(null);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Không thể lưu địa chỉ.",
      );
    }
  }

  async function handleDelete(id: ID) {
    if (busy) return;
    setActionError(null);

    try {
      await remove.mutateAsync(id);
      setDeleteId(null);

      if (mode?.kind === "edit" && mode.id === id) {
        setMode(null);
      }
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Không thể xóa địa chỉ.",
      );
    }
  }

  async function handleSetDefault(id: ID) {
    if (busy) return;
    setActionError(null);

    try {
      await setDefault.mutateAsync(id);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Không thể đổi địa chỉ mặc định.",
      );
    }
  }

  return (
    <PageTransition>
      <section className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_-8px_color-mix(in_oklab,var(--primary)_60%,transparent)]"
            >
              <MapPin className="size-5" />
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                  Sổ địa chỉ
                </h1>
                {getAddresses.isSuccess && getAddresses.data.length > 0 && (
                  <span className="rounded-full border border-border/80 bg-background/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                    {getAddresses.data.length} địa chỉ
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Quản lý địa chỉ giao hàng mặc định và các điểm nhận hàng của
                bạn.
              </p>
            </div>
          </div>

          <Button
            type="button"
            disabled={busy}
            onClick={openCreate}
            className="btn-sheen min-h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
          >
            <Plus aria-hidden="true" className="size-4" />
            <span>Thêm địa chỉ</span>
          </Button>
        </div>

        <AnimatePresence>
          {mode && (mode.kind === "create" || editing) && (
            <m.div
              key={mode.kind === "create" ? "create-form" : `edit-${mode.id}`}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
              className="surface-elevated relative overflow-hidden rounded-2xl border border-primary/30 p-5 shadow-xl sm:p-6"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent"
              />

              <div className="mb-5 flex items-center justify-between gap-3 border-b border-border/60 pb-3.5">
                <h2 className="text-lg font-semibold text-foreground">
                  {mode.kind === "create" ? "Thêm địa chỉ" : "Sửa địa chỉ"}
                </h2>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Đóng biểu mẫu"
                  onClick={() => setMode(null)}
                  className="rounded-lg text-muted-foreground hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-4" />
                </Button>
              </div>

              <AddressForm
                key={mode.kind === "create" ? "new" : mode.id}
                initialValues={
                  editing
                    ? {
                        fullName: editing.fullName,
                        phone: editing.phone,
                        province: editing.province,
                        district: editing.district,
                        ward: editing.ward,
                        specificAddress: editing.specificAddress,
                        isDefault: Boolean(editing.isDefault),
                      }
                    : emptyAddressValues
                }
                submitLabel="Lưu địa chỉ"
                showDefault={!editing?.isDefault}
                isSubmitting={busy}
                serverError={formError}
                onSubmit={handleSave}
                onCancel={() => setMode(null)}
              />
            </m.div>
          )}
        </AnimatePresence>

        {getAddresses.isPending && (
          <div className="space-y-4">
            <p role="status" className="sr-only">
              Đang tải địa chỉ...
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[0, 1].map((index) => (
                <div
                  key={index}
                  className="surface-elevated space-y-4 rounded-2xl border border-border/80 p-5"
                >
                  <div className="flex justify-between gap-3">
                    <div className="space-y-2">
                      <SkeletonBlock className="h-5 w-36" />
                      <SkeletonBlock className="h-4 w-28" />
                    </div>
                    <SkeletonBlock className="h-6 w-20 rounded-full" />
                  </div>
                  <SkeletonBlock className="h-4 w-full" />
                  <SkeletonBlock className="h-4 w-3/4" />
                  <div className="flex gap-2 border-t border-border/60 pt-3">
                    <SkeletonBlock className="h-8 w-16 rounded-xl" />
                    <SkeletonBlock className="h-8 w-24 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {getAddresses.isError && (
          <div className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-5">
            <p
              role="alert"
              className="flex items-start gap-2 text-sm font-medium text-destructive"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{getAddresses.error.message}</span>
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-10 gap-2 rounded-xl"
              disabled={getAddresses.isFetching}
              onClick={() => void getAddresses.refetch()}
            >
              {getAddresses.isFetching ? (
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

        <AnimatePresence>
          {actionError && (
            <m.p
              key="address-action-error"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm font-medium text-destructive"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{actionError}</span>
            </m.p>
          )}
        </AnimatePresence>

        {getAddresses.isSuccess && getAddresses.data.length === 0 && (
          <div className="surface-elevated flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border/80 p-10 text-center">
            <span
              aria-hidden="true"
              className="flex size-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary"
            >
              <MapPin className="size-6" />
            </span>
            <p className="text-sm text-muted-foreground">
              Bạn chưa lưu địa chỉ nào.
            </p>
            <Button
              type="button"
              disabled={busy}
              onClick={openCreate}
              className="btn-sheen min-h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Thêm địa chỉ đầu tiên</span>
            </Button>
          </div>
        )}

        {getAddresses.isSuccess && getAddresses.data.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {getAddresses.data.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  busy={busy}
                  confirmingDelete={deleteId === address.id}
                  onEdit={() => openEdit(address.id)}
                  onSetDefault={() => void handleSetDefault(address.id)}
                  onRequestDelete={() => setDeleteId(address.id)}
                  onConfirmDelete={() => void handleDelete(address.id)}
                  onCancelDelete={() => setDeleteId(null)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
