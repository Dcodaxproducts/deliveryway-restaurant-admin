"use client";

import { ChevronsLeft, ChevronsRight, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";

type PageItem = number | "start-ellipsis" | "end-ellipsis";

export const getBoundedPageItems = (page: number, totalPages: number): PageItem[] => {
  const lastPage = Math.max(1, totalPages);
  const currentPage = Math.min(Math.max(1, page), lastPage);

  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, index) => index + 1);
  }

  const middleStart = Math.max(2, Math.min(currentPage - 1, lastPage - 4));
  const middleEnd = Math.min(lastPage - 1, middleStart + 2);
  const items: PageItem[] = [1];

  if (middleStart > 2) items.push("start-ellipsis");
  for (let value = middleStart; value <= middleEnd; value += 1) items.push(value);
  if (middleEnd < lastPage - 1) items.push("end-ellipsis");
  items.push(lastPage);

  return items;
};

type DataPaginationProps = {
  summary: string;
  previousLabel: string;
  nextLabel: string;
  page: number;
  totalPages?: number;
  hasNextPage: boolean;
  isLoading?: boolean;
  isError?: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onPageChange?: (page: number) => void;
};

export function DataPagination({
  summary,
  previousLabel,
  nextLabel,
  page,
  hasNextPage,
  totalPages = page + (hasNextPage ? 1 : 0),
  isLoading = false,
  isError = false,
  onPrevious,
  onNext,
  onPageChange,
}: DataPaginationProps) {
  const pageItems = getBoundedPageItems(page, totalPages);
  const controlsDisabled = isLoading || isError;

  const changePage = (targetPage: number) => {
    if (controlsDisabled || targetPage === page) return;
    if (onPageChange) {
      onPageChange(targetPage);
      return;
    }
    if (targetPage === page - 1) onPrevious();
    if (targetPage === page + 1) onNext();
  };

  return (
    <nav
      aria-label={summary}
      className="flex flex-col gap-4 border-t border-[#E8E8E8] bg-[#FAFBFC] px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p aria-live="polite" className="text-sm font-semibold tabular-nums text-dark">
        {summary}
      </p>
      <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
        <Button
          type="button"
          className="min-h-11 shrink-0 bg-primary px-3 text-white hover:bg-primary/90 disabled:bg-primary sm:min-w-28"
          disabled={page <= 1 || controlsDisabled}
          aria-disabled={page <= 1 || controlsDisabled}
          onClick={onPrevious}
        >
          <ChevronsLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{previousLabel}</span>
        </Button>
        <div className="flex shrink-0 items-center rounded-full border border-[#E3E4EB] bg-white px-1">
          {pageItems.map((item) =>
            typeof item === "number" ? (
              <button
                key={item}
                type="button"
                aria-label={String(item)}
                aria-current={item === page ? "page" : undefined}
                disabled={controlsDisabled}
                onClick={() => changePage(item)}
                className={`min-h-11 min-w-11 rounded-lg px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${item === page ? "bg-primary text-white" : "text-primary hover:bg-primary/10"}`}
              >
                {item}
              </button>
            ) : (
              <span key={item} aria-hidden="true" className="flex size-11 items-center justify-center text-gray-500">
                <MoreHorizontal className="size-4" />
              </span>
            ),
          )}
        </div>
        <Button
          type="button"
          className="min-h-11 shrink-0 bg-primary px-3 text-white hover:bg-primary/90 disabled:bg-primary sm:min-w-28"
          disabled={!hasNextPage || controlsDisabled}
          aria-disabled={!hasNextPage || controlsDisabled}
          onClick={onNext}
        >
          <span className="hidden sm:inline">{nextLabel}</span>
          <ChevronsRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
