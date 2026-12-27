import { Loader2 } from "lucide-react";

export default function ListState({ query, empty, children }) {
  if (query.isPending) {
    return (
      <div className="flex items-center gap-3 py-16 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
        Loading
      </div>
    );
  }
  if (query.isError) {
    return (
      <p className="mt-6 border border-destructive/60 bg-destructive/10 px-4 py-3 text-sm">
        Could not load this list. Refresh to try again.
      </p>
    );
  }
  if (empty) {
    return (
      <p className="mt-6 border border-border bg-card/40 p-8 text-sm text-muted-foreground">
        {empty}
      </p>
    );
  }
  return children;
}