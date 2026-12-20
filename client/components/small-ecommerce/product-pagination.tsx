import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type ProductPaginationProps = {
  page: number;
  pages: number;
  search?: string;
  category?: number;
  featured?: boolean;
};

function pageHref(page: number, search?: string, category?: number, featured?: boolean) {
  const params = new URLSearchParams({ page: String(page) });
  if (search && search.length >= 2) params.set("q", search);
  if (category) params.set("category", String(category));
  if (featured) params.set("featured", "true");
  return `/small-ecommerce?${params.toString()}`;
}

export function ProductPagination({ page, pages, search, category, featured }: ProductPaginationProps) {
  if (pages <= 1) return null;

  const visiblePages = Array.from(
    { length: Math.min(5, pages) },
    (_, index) => Math.max(1, Math.min(page - 2, pages - 4)) + index,
  );

  return (
    <Pagination className="mt-8 border-t border-slate-200 pt-5">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={page > 1 ? pageHref(page - 1, search, category, featured) : undefined}
            aria-disabled={page <= 1}
            className={page <= 1 ? "pointer-events-none opacity-50" : undefined}
          />
        </PaginationItem>
        {visiblePages.map((visiblePage) => (
          <PaginationItem key={visiblePage}>
            <PaginationLink
              href={pageHref(visiblePage, search, category, featured)}
              isActive={visiblePage === page}
              aria-label={`Page ${visiblePage}`}
            >
              {visiblePage}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={page < pages ? pageHref(page + 1, search, category, featured) : undefined}
            aria-disabled={page >= pages}
            className={page >= pages ? "pointer-events-none opacity-50" : undefined}
          />
        </PaginationItem>
      </PaginationContent>
      <span className="sr-only" aria-live="polite">
        Page {page} of {pages}
      </span>
    </Pagination>
  );
}
