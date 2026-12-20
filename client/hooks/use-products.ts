import { useQuery } from "@tanstack/react-query";

import { listProductCategories, listProducts, type ProductListFilters } from "@/actions/product";

export function useProducts(filters: ProductListFilters) {
  return useQuery({
    queryKey: [
      "small-ecommerce",
      "products",
      filters.page,
      filters.pageSize,
      filters.categoryId ?? null,
      filters.featured ?? false,
      filters.search ?? "",
    ],
    queryFn: () => listProducts(filters),
  });
}

export function useProductCategories() {
  return useQuery({
    queryKey: ["small-ecommerce", "categories"],
    queryFn: listProductCategories,
  });
}
