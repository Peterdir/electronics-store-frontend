import { z } from "zod";
import { createProductSchema, moneyField, stockField } from "./schemas";
import type {
  AdminProductDetailResponse,
  UpdateAdminProductRequest,
  UpdateAdminProductVariantRequest,
} from "./types";

const editKeyValueRowSchema = z.object({
  key: z.string().trim().min(1, "Nhập tên thông số/thuộc tính."),
  value: z.string(),
  original: z.object({ key: z.string(), value: z.string().refine((value) => {
    try { JSON.parse(value); return true; } catch { return false; }
  }) }).optional(),
});

type EditKeyValueRow = z.infer<typeof editKeyValueRowSchema>;

function createUniqueKeyValueRowsSchema(duplicateMessage: string) {
  return z.array(editKeyValueRowSchema).superRefine((rows, context) => {
    const seen = new Set<string>();
    rows.forEach((row, index) => {
      if (seen.has(row.key)) {
        context.addIssue({ code: "custom", path: [index, "key"], message: duplicateMessage });
      }
      seen.add(row.key);
    });
  });
}

const existingVariantSnapshotSchema = z.object({
  id: z.string(),
  sku: z.string(),
  price: z.number(),
  stock: z.number(),
  attributesJson: z.string().refine((value) => {
    try { JSON.parse(value); return true; } catch { return false; }
  }),
}).optional();

const editVariantRowSchema = z.object({
  sku: z.string().trim().min(1, "Nhập SKU."),
  price: moneyField,
  stock: z.string(),
  attributes: createUniqueKeyValueRowsSchema("Tên thuộc tính bị trùng."),
  existing: existingVariantSnapshotSchema,
}).superRefine((row, context) => {
  if (!row.existing) {
    const stockResult = stockField.safeParse(row.stock);
    if (!stockResult.success) {
      context.addIssue({
        code: "custom",
        path: ["stock"],
        message: stockResult.error.issues[0]?.message ?? "Tồn kho không hợp lệ.",
      });
    }
    return;
  }

  if (row.sku !== row.existing.sku) {
    context.addIssue({
      code: "custom",
      path: ["sku"],
      message: "Không thể thay đổi SKU đã lưu.",
    });
  }
});

export const editProductSchema = createProductSchema.pick({
  name: true, categoryId: true, brandId: true, basePrice: true, description: true,
}).extend({
  specification: createUniqueKeyValueRowsSchema("Tên thông số bị trùng."),
  variants: z.array(editVariantRowSchema).superRefine((variants, context) => {
    const seen = new Set<string>();
    variants.forEach((variant, index) => {
      const sku = variant.sku.toLowerCase();
      if (seen.has(sku)) {
        context.addIssue({
          code: "custom",
          path: [index, "sku"],
          message: "SKU trùng trong form (không phân biệt hoa/thường).",
        });
      }
      seen.add(sku);
    });
  }),
});

export type EditProductFormValues = z.infer<typeof editProductSchema>;

function toEditKeyValueRows(record: Record<string, unknown> | null | undefined): EditKeyValueRow[] {
  return Object.entries(record ?? {}).map(([key, value]) => ({
    key,
    value: typeof value === "string" ? value : JSON.stringify(value),
    ...(typeof value === "string" ? {} : { original: { key, value: JSON.stringify(value) } }),
  }));
}

function buildEditKeyValueMap(rows: EditKeyValueRow[]): Record<string, unknown> {
  return Object.fromEntries(rows.map(({ key, value, original }) => [
    key,
    original && key === original.key && value === original.value ? JSON.parse(original.value) : value,
  ]));
}

function isDeepJsonEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true;
  if (typeof left !== typeof right || left === null || right === null) return false;
  if (Array.isArray(left) || Array.isArray(right)) {
    return Array.isArray(left) && Array.isArray(right)
      && left.length === right.length
      && left.every((item, index) => isDeepJsonEqual(item, right[index]));
  }
  if (typeof left === "object" && typeof right === "object") {
    const leftRecord = left as Record<string, unknown>;
    const rightRecord = right as Record<string, unknown>;
    const leftKeys = Object.keys(leftRecord);
    const rightKeys = Object.keys(rightRecord);
    return leftKeys.length === rightKeys.length
      && leftKeys.every((key) => Object.hasOwn(rightRecord, key) && isDeepJsonEqual(leftRecord[key], rightRecord[key]));
  }
  return false;
}

export function newEditProductVariant(): EditProductFormValues["variants"][number] {
  return { sku: "", price: "", stock: "0", attributes: [] };
}

export function toEditProductValues(product: AdminProductDetailResponse): EditProductFormValues {
  return {
    name: product.name,
    categoryId: product.categoryId ?? "",
    brandId: product.brandId ?? "",
    basePrice: String(product.basePrice),
    description: product.description ?? "",
    specification: toEditKeyValueRows(product.specification),
    variants: (product.variants ?? []).map((variant) => ({
      sku: variant.sku,
      price: String(variant.price),
      stock: "",
      attributes: toEditKeyValueRows(variant.attributes),
      existing: {
        id: variant.id,
        sku: variant.sku,
        price: variant.price,
        stock: variant.stock,
        attributesJson: JSON.stringify(variant.attributes ?? {}),
      },
    })),
  };
}

export function buildUpdateProductRequest(values: EditProductFormValues): UpdateAdminProductRequest {
  const parsed = editProductSchema.parse(values);
  const changedVariants: UpdateAdminProductVariantRequest[] = [];

  for (const variant of parsed.variants) {
    const attributes = buildEditKeyValueMap(variant.attributes);
    if (!variant.existing) {
      changedVariants.push({
        sku: variant.sku,
        price: Number(variant.price),
        stock: Number(variant.stock),
        attributes,
      });
      continue;
    }

    const existingAttributes: unknown = JSON.parse(variant.existing.attributesJson);
    const priceChanged = Number(variant.price) !== variant.existing.price;
    const attributesChanged = !isDeepJsonEqual(attributes, existingAttributes);
    if (priceChanged || attributesChanged) {
      changedVariants.push({
        sku: variant.existing.sku,
        price: Number(variant.price),
        attributes,
      });
    }
  }

  return {
    name: parsed.name,
    categoryId: parsed.categoryId,
    brandId: parsed.brandId || null,
    basePrice: Number(parsed.basePrice),
    description: parsed.description,
    specification: buildEditKeyValueMap(parsed.specification),
    ...(changedVariants.length > 0 ? { variants: changedVariants } : {}),
  };
}
