"use client";

import { useTranslations } from "next-intl";

import { getPaginationModel, type PaginationMeta } from "@/components/common/pagination-model";
import { DataPagination } from "@/components/ui/data-pagination";

type PaginationSectionProps = {
  meta?: PaginationMeta | null;
  onPageChange?: (page: number) => void;
};

const PaginationSection = ({
  meta,
  onPageChange = () => undefined,
}: PaginationSectionProps) => {
  const t = useTranslations("common");

  if (!meta) return null;

  const { page, totalPages, total, from, to } = getPaginationModel(meta);

  return (
    <div className="mt-4">
      <DataPagination
        summary={t("paginationSummary", { from, to, total })}
        previousLabel={t("previous")}
        nextLabel={t("next")}
        page={page}
        totalPages={totalPages}
        hasNextPage={page < totalPages}
        onPrevious={() => page > 1 && onPageChange(page - 1)}
        onNext={() => page < totalPages && onPageChange(page + 1)}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default PaginationSection;
