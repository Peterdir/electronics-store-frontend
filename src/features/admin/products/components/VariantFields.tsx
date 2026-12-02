import { useFieldArray, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { newEditProductVariant, type EditProductFormValues } from "../editProduct";
import { newProductVariant, type ProductFormValues } from "../schemas";
import { ProductField } from "./ProductField";
import { SpecificationEditor } from "./SpecificationEditor";
import { SpecificationEditorLayout } from "./SpecificationEditorLayout";

export function VariantFields() {
  const { control, formState: { errors } } = useFormContext<ProductFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "variants" });
  return (
    <fieldset className="min-w-0 space-y-4">
      <legend className="mb-3 text-lg font-semibold">Biến thể *</legend>
      <p className="text-sm text-muted-foreground">Thêm từng biến thể với SKU riêng, giá bán và tồn kho ban đầu. Ví dụ thuộc tính: Màu = Đen, RAM = 8 GB.</p>
      {fields.map((row, index) => (
        <fieldset key={row.id} className="min-w-0 space-y-4 rounded-xl border border-border p-4">
          <legend className="px-2 font-medium">Biến thể {index + 1}</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <ProductField name={`variants.${index}.sku`} label="SKU" required />
            <ProductField name={`variants.${index}.price`} label="Giá bán (VND)" inputMode="decimal" required />
            <ProductField name={`variants.${index}.stock`} label="Tồn kho ban đầu" inputMode="numeric" required />
          </div>
          <SpecificationEditor key={`variants.${index}.attributes`} name={`variants.${index}.attributes`} title="Thuộc tính" />
          <Button type="button" variant="outline" disabled={fields.length <= 1} onClick={() => remove(index)}>Xóa biến thể {index + 1}</Button>
        </fieldset>
      ))}
      {errors.variants?.root?.message && <p role="alert" className="text-sm text-destructive">{errors.variants.root.message}</p>}
      <Button type="button" variant="outline" onClick={() => append(newProductVariant())}>Thêm biến thể</Button>
    </fieldset>
  );
}

function EditVariantAttributesEditor({ index }: { index: number }) {
  const { control } = useFormContext<EditProductFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: `variants.${index}.attributes` });
  return (
    <SpecificationEditorLayout
      title="Thuộc tính"
      rowIds={fields.map((row) => row.id)}
      onAdd={() => append({ key: "", value: "" })}
      onRemove={remove}
      renderFields={(attrIndex) => ({
        name: <ProductField<EditProductFormValues> name={`variants.${index}.attributes.${attrIndex}.key`} label={`Tên ${attrIndex + 1}`} placeholder="Ví dụ: Màu sắc" required />,
        value: <ProductField<EditProductFormValues> name={`variants.${index}.attributes.${attrIndex}.value`} label={`Giá trị ${attrIndex + 1}`} placeholder="Ví dụ: Đen" />,
      })}
    />
  );
}

export function EditVariantFields() {
  const { control, formState: { errors } } = useFormContext<EditProductFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "variants" });
  return (
    <fieldset className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6">
      <legend className="px-2 text-lg font-semibold">Biến thể (SKU)</legend>
      <p className="text-sm text-muted-foreground">
        Sửa giá bán và thuộc tính của SKU đã lưu hoặc thêm SKU mới. Tồn kho của SKU đã lưu được giữ nguyên khi lưu.
      </p>
      {fields.length === 0 ? (
        <p className="text-sm text-muted-foreground">Chưa có biến thể nào. Nhấn nút bên dưới để thêm SKU mới.</p>
      ) : (
        fields.map((row, index) => (
          <fieldset key={row.id} className="min-w-0 space-y-4 rounded-xl border border-border p-4">
            <legend className="px-2 font-medium">
              {row.existing ? `Biến thể đã lưu · ${row.existing.sku}` : `Biến thể mới ${index + 1}`}
            </legend>
            <div className="grid gap-4 sm:grid-cols-3">
              {row.existing ? (
                <>
                  <ProductField<EditProductFormValues> name={`variants.${index}.sku`} label="SKU (cố định)" readOnly />
                  <ProductField<EditProductFormValues> name={`variants.${index}.price`} label="Giá bán (VND)" inputMode="decimal" required />
                  <div className="min-w-0 space-y-2">
                    <span className="block text-sm font-medium">Tồn kho hiện tại</span>
                    <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm font-medium tabular-nums">
                      {row.existing.stock}
                    </div>
                    <p className="text-xs text-muted-foreground">Điều chỉnh tồn kho tại mục Quản lý kho.</p>
                  </div>
                </>
              ) : (
                <>
                  <ProductField<EditProductFormValues> name={`variants.${index}.sku`} label="SKU" required />
                  <ProductField<EditProductFormValues> name={`variants.${index}.price`} label="Giá bán (VND)" inputMode="decimal" required />
                  <ProductField<EditProductFormValues> name={`variants.${index}.stock`} label="Tồn kho ban đầu" inputMode="numeric" required />
                </>
              )}
            </div>
            <EditVariantAttributesEditor key={`variants.${index}.attributes`} index={index} />
            {!row.existing && (
              <Button type="button" variant="outline" onClick={() => remove(index)}>
                Xóa biến thể mới
              </Button>
            )}
          </fieldset>
        ))
      )}
      {errors.variants?.root?.message && <p role="alert" className="text-sm text-destructive">{errors.variants.root.message}</p>}
      <Button type="button" variant="outline" onClick={() => append(newEditProductVariant())}>
        Thêm biến thể (SKU mới)
      </Button>
    </fieldset>
  );
}
