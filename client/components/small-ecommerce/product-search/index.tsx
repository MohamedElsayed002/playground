"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { debounce, parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { Input } from "@/components/ui/input";
import { ProductSearchResults } from "./search-results";
import { useProductSearch } from "@/hooks/use-add-product-card";

const productSearchFormSchema = z.object({
  query: z.string().max(100, "Search must be 100 characters or fewer."),
});

type ProductSearchFormValues = z.infer<typeof productSearchFormSchema>;

export function ProductSearch() {

  const [query, setQuery] = useQueryState(
    "q",
    parseAsString.withOptions({
      history: "replace",
      limitUrlUpdates: debounce(300),
    }),
  );
  const [, setPage] = useQueryState("page", parseAsInteger.withDefault(1));

  const form = useForm<ProductSearchFormValues>({
    resolver: zodResolver(productSearchFormSchema),
    defaultValues: { query: query ?? "" },
  });
  
  const inputValue = useWatch({ control: form.control, name: "query" }) ?? "";
  const searchQuery = (query ?? "").trim();
  const productSearch = useProductSearch(searchQuery);

  useEffect(() => {
    const nextQuery = query ?? "";
    if (form.getValues("query") !== nextQuery) {
      form.setValue("query", nextQuery, { shouldValidate: true });
    }
  }, [form, query]);

  return (
    <section className="relative z-40 w-full rounded-[28px] border border-slate-200/80 bg-white/80 p-5 shadow-[0_25px_60px_-30px_rgba(15,23,42,0.25)] backdrop-blur-xl md:p-6">
      <div className="mx-auto max-w-3xl">
        <label htmlFor="product-search" className="text-sm font-semibold text-slate-900">
          Find a product
        </label>
        <p className="mt-1 text-sm text-slate-500">
          Search the catalog by product name or description.
        </p>
        <div className="group relative mt-4">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          />
          <Input
            id="product-search"
            type="search"
            maxLength={100}
            {...form.register("query", {
              onChange: (event) => {
                void setQuery(event.target.value.trim() || null);
                void setPage(1);
              },
            })}
            placeholder="Try ‘wireless headphones’"
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls="product-search-results"
            aria-expanded={inputValue.trim().length >= 2}
            className="h-12 rounded-2xl border-slate-200 bg-white pl-10 pr-4 shadow-sm"
          />
          {inputValue.trim().length >= 2 && (
            <div className="hidden group-focus-within:block">
              <ProductSearchResults
                query={searchQuery}
                results={productSearch.data ?? []}
                isLoading={productSearch.isLoading || inputValue.trim() !== searchQuery}
                error={productSearch.error instanceof Error ? productSearch.error.message : null}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
