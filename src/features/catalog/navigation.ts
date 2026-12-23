import { ActiveStatus } from "@/shared/types/enums";
import type { CategoryResponse } from "./types";

export interface ProductDetailLocationState {
  returnTo?: string;
  categoryName?: string;
}

export interface ProductBackLink {
  to: string;
  label: string;
}

export function buildProductListReturnState(
  pathname: string,
  search: string,
  categoryName?: string | null,
): ProductDetailLocationState | undefined {
  if (pathname !== "/products") return undefined;

  return {
    returnTo: `${pathname}${search}`,
    ...(categoryName ? { categoryName } : {}),
  };
}

export function parseProductReturnTo(state: unknown): string | null {
  if (typeof state !== "object" || state === null) return null;

  const { returnTo } = state as Record<string, unknown>;
  if (typeof returnTo !== "string") return null;

  const trimmed = returnTo.trim();
  if (trimmed === "/products") return "/products";
  if (!trimmed.startsWith("/products?")) return null;

  return trimmed;
}

function findCategoryByName(
  categories: CategoryResponse[] | undefined,
  categoryName: string | null | undefined,
): CategoryResponse | undefined {
  const normalized = categoryName?.trim().toLocaleLowerCase("vi");
  if (!normalized || !categories?.length) return undefined;

  return categories.find(
    (category) =>
      category.status === ActiveStatus.ACTIVE &&
      category.name.trim().toLocaleLowerCase("vi") === normalized,
  );
}

export function resolveProductCategory(
  categoryName: string | null | undefined,
  categories: CategoryResponse[] | undefined,
): CategoryResponse | undefined {
  return findCategoryByName(categories, categoryName);
}

export function resolveProductBackLink(
  state: unknown,
  productCategoryName: string | null | undefined,
  categories: CategoryResponse[] | undefined,
): ProductBackLink {
  const returnTo = parseProductReturnTo(state);
  const stateCategoryName =
    typeof state === "object" &&
    state !== null &&
    typeof (state as Record<string, unknown>).categoryName === "string"
      ? ((state as Record<string, unknown>).categoryName as string)
      : undefined;

  if (returnTo) {
    const queryIndex = returnTo.indexOf("?");
    const params =
      queryIndex >= 0 ? new URLSearchParams(returnTo.slice(queryIndex + 1)) : null;
    const categoryId = params?.get("categoryId")?.trim();

    if (categoryId) {
      const matchedById = categories?.find((category) => category.id === categoryId);
      const labelCategory =
        matchedById?.name ?? stateCategoryName ?? productCategoryName;

      return {
        to: returnTo,
        label: labelCategory
          ? `Quay lại ${labelCategory}`
          : "Quay lại danh mục sản phẩm",
      };
    }

    return {
      to: returnTo,
      label: "Quay lại danh sách sản phẩm",
    };
  }

  const matchedCategory = findCategoryByName(categories, productCategoryName);
  if (matchedCategory) {
    return {
      to: `/products?categoryId=${matchedCategory.id}`,
      label: `Quay lại ${matchedCategory.name}`,
    };
  }

  return {
    to: "/products",
    label: "Quay lại danh sách sản phẩm",
  };
}
