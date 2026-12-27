import { Button } from "@/components/ui/button";

export default function LoadMore({ query }) {
  if (!query.hasNextPage) return null;
  return (
    <Button
      variant="outline"
      className="mt-6"
      disabled={query.isFetchingNextPage}
      onClick={() => query.fetchNextPage()}
    >
      Load more
    </Button>
  );
}