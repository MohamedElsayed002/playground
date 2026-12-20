"use client";

import { parseAsBoolean, parseAsInteger, parseAsString, useQueryState, useQueryStates } from "nuqs";

import { useProductCategories, useProducts } from "@/hooks/use-products";
import { ProductPagination } from "./product-pagination";
import { ProductsGrid } from "./products-grid";

const pageSize = 20;

export function ProductCatalog() {
  const [{ page, category, featured }, setFilters] = useQueryStates({
    page: parseAsInteger.withDefault(1),
    category: parseAsInteger,
    featured: parseAsBoolean.withDefault(false),
  });

  const [searchValue] = useQueryState("q", parseAsString);
  const search = searchValue?.trim() ?? "";

  const categoriesQuery = useProductCategories();
  const productsQuery = useProducts({
    page,
    pageSize,
    categoryId: category,
    featured,
    search,
  });

  const data = productsQuery.data;


  return (
    <section className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_25px_60px_-30px_rgba(15,23,42,0.35)] backdrop-blur-xl md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">Storefront</p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">
            {search.length >= 2 ? "Search results" : "Products"}
            <span className="ml-2 text-base font-medium text-slate-500">
              ({data?.total ?? 0})
            </span>
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          In stock and ready to ship
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          Category
          <select
            value={category ?? ""}
            onChange={(event) =>
              void setFilters({ category: event.target.value ? Number(event.target.value) : null, page: 1 })
            }
            className="h-10 rounded-xl border border-slate-200 bg-white px-3"
          >
            <option value="">All categories</option>
            {categoriesQuery.data?.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={featured}
            onChange={(event) => void setFilters({ featured: event.target.checked, page: 1 })}
            className="size-4 accent-violet-600"
          />
          Featured only
        </label>
      </div>

      <div className="mt-6">
        {productsQuery.isPending ? (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-600" role="status">Loading products…</p>
        ) : productsQuery.error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{productsQuery.error.message}</p>
        ) : data?.items.length ? (
          <ProductsGrid products={data.items} />
        ) : (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-600">No products found.</p>
        )}
        {data && <ProductPagination page={page} pages={data.pages} search={search} category={category ?? undefined} featured={featured} />}
      </div>
    </section>
  );
}

