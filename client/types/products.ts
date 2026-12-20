import { z } from "zod";

import type { components } from "@/lib/api/schema";

export const productSearchItemSchema: z.ZodType<components["schemas"]["ProductSearchItem"]> =
  z.object({
    id: z.number().int(),
    name: z.string(),
    slug: z.string(),
    image: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    price: z.string(),
    score: z.number(),
  });

export const productSearchResponseSchema = z.array(productSearchItemSchema);
export const productSearchErrorSchema = z.object({ error: z.string() });

export type ProductSearchItem = z.infer<typeof productSearchItemSchema>;

export interface ProductImageData {
  id?: number;
  url: string;
  alt_text?: string | null;
  is_primary?: boolean;
  sort_order?: number;
}

export interface ProductFlashSale {
  id: number;
  product_id: number;
  starts_at: string;
  ends_at: string;
  discount_percentage: number;
  sale_quantity: number;
  remaining_quantity: number;
  status: string;
}

export interface ProductDetail {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  short_description?: string | null;
  price: string | number;
  compare_at_price?: string | number | null;
  stock_quantity: number;
  sku?: string | null;
  is_active: boolean;
  is_featured: boolean;
  category_id?: number | null;
  images?: ProductImageData[];
  created_at?: string | null;
  flash_sales?: ProductFlashSale[];
}
