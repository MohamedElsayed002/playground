import { ProductSearchItem, productSearchErrorSchema, productSearchResponseSchema } from "@/types/products";
import { api } from "@/lib/api/client";
import { requestApiData } from "@/lib/action-result";
import type { components } from "@/lib/api/schema";

export type ProductList = components["schemas"]["PaginatedResponse_ProductListResponse_"];
export type ProductListFilters = {
    page: number;
    pageSize: number;
    categoryId?: number | null;
    search?: string;
    featured?: boolean;
};

export async function listProducts(filters: ProductListFilters): Promise<ProductList> {
    return requestApiData(
        () => api.GET("/api/v1/products", {
            params: {
                query: {
                    page: filters.page,
                    page_size: filters.pageSize,
                    ...(filters.categoryId ? { category_id: filters.categoryId } : {}),
                    ...(filters.search && filters.search.length >= 2 ? { search: filters.search } : {}),
                    featured: filters.featured ?? false,
                },
            },
        }),
        "Unable to load products right now.",
    );
}

export async function listProductCategories(): Promise<components["schemas"]["CategoryResponse"][]> {
    return requestApiData(
        () => api.GET("/api/v1/categories"),
        "Unable to load product categories.",
    );
}



export async function searchProducts(query: string): Promise<ProductSearchItem[]> {
    const params = new URLSearchParams({ q: query, limit: "8" });
    const response = await fetch(`/api/small-ecommerce/search?${params.toString()}`);
    const payload: unknown = await response.json();

    if (!response.ok) {
        const error = productSearchErrorSchema.safeParse(payload);
        throw new Error(
            error.success ? error.data.error : "Unable to search products.",
        );
    }

    return productSearchResponseSchema.parse(payload);
}
