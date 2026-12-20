import { ProductSearchItem, productSearchErrorSchema, productSearchResponseSchema } from "@/types/products";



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
