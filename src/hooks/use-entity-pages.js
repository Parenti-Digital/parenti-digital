import { useInfiniteQuery } from "@tanstack/react-query";

// `fetchPage` gets { limit, cursor } to pass on to filter() or list().
export function useEntityPages(queryKey, fetchPage) {
  const query = useInfiniteQuery({
    queryKey,
    initialPageParam: undefined,
    queryFn: ({ pageParam }) => fetchPage({ limit: 50, ...(pageParam ? { cursor: pageParam } : {}) }),
    getNextPageParam: (page) => (page.has_more ? page.next_cursor : undefined),
  });
  return { query, items: query.data?.pages.flatMap((page) => page.items) ?? [] };
}