import Link from "next/link";
import {
  IconArrowUpRight,
  IconCode,
  IconRocket,
  IconServer,
  IconWrench,
} from "@/components/icons";
import type { Category } from "@/lib/types";

const STYLES = [
  {
    background: "linear-gradient(135deg, #ffb454 0%, #ff7a18 100%)",
    shadow: "0 18px 30px -22px rgba(255, 122, 24, 0.95)",
    Icon: IconCode,
  },
  {
    background: "linear-gradient(135deg, #4f8cff 0%, #2563eb 100%)",
    shadow: "0 18px 30px -22px rgba(37, 99, 235, 0.95)",
    Icon: IconServer,
  },
  {
    background: "linear-gradient(135deg, #1ecfa5 0%, #0b9b74 100%)",
    shadow: "0 18px 30px -22px rgba(11, 155, 116, 0.95)",
    Icon: IconRocket,
  },
  {
    background: "linear-gradient(135deg, #3b4a63 0%, #151c2b 100%)",
    shadow: "0 18px 30px -22px rgba(15, 23, 42, 0.95)",
    Icon: IconWrench,
  },
];

export function CategoryTiles({ categories }: { categories: Category[] }) {
  const top = categories.slice(0, 4);
  if (top.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {top.map((category, index) => {
        const style = STYLES[index] ?? STYLES[3];
        const Icon = style.Icon;
        return (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            style={{ background: style.background, boxShadow: style.shadow }}
            className="group relative flex h-[92px] items-center gap-3 overflow-hidden rounded-xl px-4 text-white transition-transform duration-300 hover:-translate-y-0.5"
          >
            <span className="absolute -right-5 -top-7 h-20 w-20 rounded-full bg-white/10" />
            <span className="absolute -bottom-9 right-6 h-16 w-16 rounded-full bg-white/5" />
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15 backdrop-blur-sm">
              <Icon className="h-5 w-5" />
            </span>
            <span className="relative min-w-0">
              <span className="block truncate text-[15px] font-bold">
                {category.name}
              </span>
              <span className="mt-0.5 block text-[11px] text-white/80">
                {category.count ?? 0} 篇文章
              </span>
            </span>
            <IconArrowUpRight className="absolute right-3 top-3 h-4 w-4 opacity-0 transition-opacity group-hover:opacity-80" />
          </Link>
        );
      })}
    </div>
  );
}
