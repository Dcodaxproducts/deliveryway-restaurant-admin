"use client";

import { Button } from "@/components/ui/button";

type DataPaginationProps = {
  summary: string;
  previousLabel: string;
  nextLabel: string;
  page: number;
  hasNextPage: boolean;
  isLoading?: boolean;
  isError?: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function DataPagination({
  summary,
  previousLabel,
  nextLabel,
  page,
  hasNextPage,
  isLoading = false,
  isError = false,
  onPrevious,
  onNext,
}: DataPaginationProps) {
  return (
    <nav
      aria-label={summary}
      className="flex flex-col gap-3 border-t border-[#E8E8E8] bg-[#FAFBFC] px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p
        aria-current="page"
        aria-live="polite"
        className="text-sm font-semibold tabular-nums text-dark"
      >
        {summary}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:flex">
        <Button
          type="button"
          variant="outline"
          className="min-h-11 min-w-28 bg-white px-4"
          disabled={page <= 1 || isLoading}
          aria-disabled={page <= 1 || isLoading}
          onClick={onPrevious}
        >
          {previousLabel}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-11 min-w-28 bg-white px-4"
          disabled={!hasNextPage || isLoading || isError}
          aria-disabled={!hasNextPage || isLoading || isError}
          onClick={onNext}
        >
          {nextLabel}
        </Button>
      </div>
    </nav>
  );
}
