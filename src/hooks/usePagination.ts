"use client";

import { useMemo, useState } from "react";
import { PAGINATION } from "@/lib/constants";

export function usePagination(total = 0) {
  const [page, setPage] = useState(PAGINATION.defaultPage);
  const [pageSize, setPageSize] = useState(PAGINATION.defaultPageSize);

  return useMemo(
    () => ({
      page,
      pageSize,
      setPage,
      setPageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    }),
    [page, pageSize, total],
  );
}
