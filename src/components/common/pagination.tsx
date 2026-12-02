"use client";

import { useTranslations } from "next-intl";

import { DataPagination } from "@/components/ui/data-pagination";

type Props = {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  hasNext: boolean;
  hasPrevious: boolean;
  onPageChange: (page: number) => void;
};

const PaginationSection = ({
  page,
  totalPages,
  total,
  limit,
  hasNext,
  hasPrevious,
  onPageChange,
}: Props) => {
  const t = useTranslations("common");
  const showing = Math.max(0, Math.min(limit, total - (page - 1) * limit));

  return (
    <DataPagination
      summary={t("paginationSummarySimple", { showing, total })}
      previousLabel={t("previous")}
      nextLabel={t("next")}
      page={page}
      totalPages={totalPages}
      hasNextPage={hasNext}
      onPrevious={() => hasPrevious && onPageChange(page - 1)}
      onNext={() => hasNext && onPageChange(page + 1)}
      onPageChange={onPageChange}
    />
  );
};

export default PaginationSection;
