import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";

import { ProductSearchItem } from "@/types/products";

type ProductSearchResultsProps = {
  query: string;
  results: ProductSearchItem[];
  isLoading: boolean;
  error: string | null;
};

export function ProductSearchResults({
  query,
  results,
  isLoading,
  error,
}: ProductSearchResultsProps) {
  return (
    <div
      id="product-search-results"
      role="listbox"
      aria-label="Product search results"
      className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 max-h-[min(28rem,70vh)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
    >
      {isLoading ? (
        <p className="px-3 py-5 text-center text-sm text-slate-500" role="status">
          Searching products…
        </p>
      ) : error ? (
        <p className="px-3 py-5 text-center text-sm text-rose-600" role="alert">
          {error}
        </p>
      ) : results.length === 0 ? (
        <p className="px-3 py-5 text-center text-sm text-slate-500">
          No products found for “{query}”.
        </p>
      ) : (
        results.map((product) => (
          <Link
            key={product.id}
            href={`/small-ecommerce/${product.slug}`}
            role="option"
            aria-selected="false"
            className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
              {product.image ? (
                <Image
                  src={product.image}
                  alt=""
                  fill
                  sizes="56px"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-slate-400">
                  <Search aria-hidden="true" className="size-5" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{product.name}</p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500">
                {product.description || "No description available."}
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold text-slate-900">${product.price}</p>
          </Link>
        ))
      )}
    </div>
  );
}
