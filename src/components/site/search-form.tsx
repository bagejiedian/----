import { IconSearch } from "@/components/icons";
import { cn } from "@/lib/utils";

export function SearchForm({
  className,
  defaultValue = "",
  compact = false,
}: {
  className?: string;
  defaultValue?: string;
  compact?: boolean;
}) {
  return (
    <form action="/search" className={cn("relative", className)}>
      <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        name="q"
        required
        defaultValue={defaultValue}
        placeholder={compact ? "搜索文章..." : "输入关键词搜索..."}
        aria-label="搜索文章"
        className="h-9 w-full rounded-lg border border-transparent bg-surface-2 pl-9 pr-3 text-sm text-ink transition-colors placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none"
      />
    </form>
  );
}
