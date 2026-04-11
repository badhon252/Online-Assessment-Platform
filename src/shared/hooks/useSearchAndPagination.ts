"use client";

import { useState, useMemo } from "react";
import { useDebouncedValue } from "./useDebouncedValue";

interface UseSearchAndPaginationOptions<T> {
  items: T[];
  searchFn: (item: T, query: string) => boolean;
  defaultPerPage?: number;
}

export function useSearchAndPagination<T>({
  items,
  searchFn,
  defaultPerPage = 8,
}: UseSearchAndPaginationOptions<T>) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(defaultPerPage);

  const debouncedSearch = useDebouncedValue(search, 300);

  const filteredItems = useMemo(() => {
    if (!debouncedSearch.trim()) return items;
    return items.filter((item) =>
      searchFn(item, debouncedSearch.toLowerCase()),
    );
  }, [items, debouncedSearch, searchFn]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / perPage));
  const paginatedItems = filteredItems.slice(
    (page - 1) * perPage,
    page * perPage,
  );

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePerPageChange = (value: number) => {
    setPerPage(value);
    setPage(1);
  };

  return {
    search,
    setSearch: handleSearchChange,
    page,
    setPage,
    perPage,
    setPerPage: handlePerPageChange,
    filteredItems,
    paginatedItems,
    totalPages,
  };
}
