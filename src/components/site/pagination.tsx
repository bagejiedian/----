import Link from "next/link";
import { IconChevronLeft, IconChevronRight } from "@/components/icons";

function buildHref(
  basePath: string,
  page: number,
  params: Record<string, string | undefined>
): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) searchParams.set(key, value);
  }
  if (page > 1) {
    searchParams.set("page", String(page));
  } else {
    searchParams.delete("page");
  }
  const query = searchParams.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function pageItems(current: number, total: number): Array<number | "…"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const items: Array<number | "…"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push("…");
  for (let page = start; page <= end; page += 1) items.push(page);
  if (end < total - 1) items.push("…");
  items.push(total);
  return items;
}

export function Pagination({
  page,
  totalPages,
  basePath,
  params = {},
}: {
  page: number;
  totalPages: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="分页导航"
      className="flex flex-wrap items-center justify-center gap-1.5 border-t border-line px-5 py-5"
    >
      {page > 1 ? (
        <Link
          href={buildHref(basePath, page - 1, params)}
          className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
          aria-label="上一页"
        >
          <IconChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted/40">
          <IconChevronLeft className="h-4 w-4" />
        </span>
      )}

      {pageItems(page, totalPages).map((item, index) =>
        item === "…" ? (
          <span
            key={`ellipsis-${index}`}
            className="px-1 text-sm text-muted"
          >
            …
          </span>
        ) : (
          <Link
            key={item}
            href={buildHref(basePath, item, params)}
            aria-current={item === page ? "page" : undefined}
            className={
              item === page
                ? "grid h-9 min-w-9 place-items-center rounded-lg bg-brand px-2 text-sm font-semibold text-white"
                : "grid h-9 min-w-9 place-items-center rounded-lg border border-line px-2 text-sm text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
            }
          >
            {item}
          </Link>
        )
      )}

      {page < totalPages ? (
        <Link
          href={buildHref(basePath, page + 1, params)}
          className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-2 transition-colors hover:border-brand/40 hover:text-brand"
          aria-label="下一页"
        >
          <IconChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted/40">
          <IconChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
