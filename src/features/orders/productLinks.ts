import { useEffect, useState } from "react";
import { getProductDetails, getProducts } from "@/features/catalog/api";
import { isPositiveLongId, type ID } from "@/shared/types/common";

export interface OrderItemProductLookup {
  id: ID;
  productId?: ID | null;
  variantId?: ID | null;
  productName: string;
  variantSku?: string | null;
}

const resolvedProductIdCache = new Map<string, ID | null>();
const inflightResolutions = new Map<string, Promise<ID | null>>();

function isValidId(value: ID | null | undefined): value is ID {
  return isPositiveLongId(value ?? undefined);
}

function getItemCacheKey(item: OrderItemProductLookup): string {
  const variantPart = isValidId(item.variantId) ? item.variantId : "";
  const skuPart = (item.variantSku ?? "").trim().toLocaleLowerCase("en-US");
  const namePart = item.productName.trim().toLocaleLowerCase("vi");
  return `${variantPart}|${skuPart}|${namePart}`;
}

export function buildOrderItemProductPath(
  productId: ID,
  variantId?: ID | null,
): string {
  if (isValidId(variantId)) {
    return `/products/${productId}?variantId=${variantId}`;
  }
  return `/products/${productId}`;
}

export function clearOrderItemProductLinkCache() {
  resolvedProductIdCache.clear();
  inflightResolutions.clear();
}

export async function resolveOrderItemProductId(
  item: OrderItemProductLookup,
): Promise<ID | null> {
  if (isValidId(item.productId)) {
    return item.productId;
  }

  const trimmedName = item.productName.trim();
  if (!trimmedName) {
    return null;
  }

  const cacheKey = getItemCacheKey(item);
  if (resolvedProductIdCache.has(cacheKey)) {
    return resolvedProductIdCache.get(cacheKey) ?? null;
  }

  const existing = inflightResolutions.get(cacheKey);
  if (existing) {
    return existing;
  }

  const promise = (async (): Promise<ID | null> => {
    try {
      const page = await getProducts({
        keyword: trimmedName,
        page: 0,
        size: 10,
      });

      const normalizedName = trimmedName.toLocaleLowerCase("vi");
      const exactMatches = page.items.filter(
        (product) =>
          product.name.trim().toLocaleLowerCase("vi") === normalizedName,
      );

      if (exactMatches.length === 1) {
        resolvedProductIdCache.set(cacheKey, exactMatches[0].id);
        return exactMatches[0].id;
      }

      const normalizedSku = (item.variantSku ?? "")
        .trim()
        .toLocaleLowerCase("en-US");
      const hasVariantHint =
        isValidId(item.variantId) || normalizedSku.length > 0;
      const candidates = (
        exactMatches.length > 0 ? exactMatches : page.items
      ).slice(0, 4);

      if (candidates.length > 0 && hasVariantHint) {
        const details = await Promise.allSettled(
          candidates.map((candidate) => getProductDetails(candidate.id)),
        );

        for (const result of details) {
          if (result.status !== "fulfilled") continue;
          const variants = result.value.variants ?? [];
          const matchedVariant = variants.find(
            (variant) =>
              (isValidId(item.variantId) &&
                variant.id === item.variantId) ||
              (normalizedSku.length > 0 &&
                variant.sku.trim().toLocaleLowerCase("en-US") ===
                  normalizedSku),
          );
          if (matchedVariant) {
            resolvedProductIdCache.set(cacheKey, result.value.id);
            return result.value.id;
          }
        }
      }

      if (exactMatches.length > 0) {
        resolvedProductIdCache.set(cacheKey, exactMatches[0].id);
        return exactMatches[0].id;
      }

      resolvedProductIdCache.set(cacheKey, null);
      return null;
    } catch {
      return null;
    } finally {
      inflightResolutions.delete(cacheKey);
    }
  })();

  inflightResolutions.set(cacheKey, promise);
  return promise;
}

export function useOrderItemProductLinks(
  items: readonly OrderItemProductLookup[],
  knownProductIdsByItemId?: ReadonlyMap<ID, ID>,
): ReadonlyMap<ID, string> {
  const [resolvedByKey, setResolvedByKey] = useState<Record<string, ID | null>>(
    {},
  );

  const itemsSignature = items
    .map(
      (item) =>
        `${item.id}:${item.productId ?? ""}:${knownProductIdsByItemId?.get(item.id) ?? ""}:${getItemCacheKey(item)}`,
    )
    .join(";");

  useEffect(() => {
    let active = true;

    const unresolved = items.filter((item) => {
      if (isValidId(item.productId)) return false;
      const known = knownProductIdsByItemId?.get(item.id);
      if (isValidId(known)) return false;
      const key = getItemCacheKey(item);
      if (resolvedProductIdCache.has(key)) return false;
      return item.productName.trim().length > 0;
    });

    if (unresolved.length === 0) return;

    void Promise.all(
      unresolved.map(async (item) => {
        const key = getItemCacheKey(item);
        const productId = await resolveOrderItemProductId(item);
        return [key, productId] as const;
      }),
    ).then((entries) => {
      if (!active) return;
      setResolvedByKey((current) => {
        let changed = false;
        const next = { ...current };
        for (const [key, productId] of entries) {
          if (next[key] !== productId) {
            next[key] = productId;
            changed = true;
          }
        }
        return changed ? next : current;
      });
    });

    return () => {
      active = false;
    };
    // itemsSignature captures all item fields and known product IDs safely.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsSignature]);

  const links = new Map<ID, string>();
  for (const item of items) {
    const directId = isValidId(item.productId)
      ? item.productId
      : knownProductIdsByItemId?.get(item.id);

    const key = getItemCacheKey(item);
    const resolvedId = isValidId(directId)
      ? directId
      : (resolvedProductIdCache.get(key) ?? resolvedByKey[key] ?? null);

    if (isValidId(resolvedId)) {
      links.set(item.id, buildOrderItemProductPath(resolvedId, item.variantId));
    }
  }

  return links;
}
