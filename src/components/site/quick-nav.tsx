import Link from "next/link";
import {
  IconArrowRight,
  IconFileText,
  IconFolderTree,
  IconSparkles,
  IconTag,
  IconUser,
} from "@/components/icons";
import type { Category } from "@/lib/types";

const ITEMS = [
  {
    href: "/",
    label: "最新文章",
    description: "按时间浏览全部内容",
    Icon: IconFileText,
    color: "#2563eb",
    soft: "rgba(37, 99, 235, 0.1)",
  },
  {
    href: "/categories",
    label: "分类浏览",
    description: "按主题查找文章",
    Icon: IconFolderTree,
    color: "#0ca678",
    soft: "rgba(12, 166, 120, 0.1)",
  },
  {
    href: "/tags",
    label: "标签云",
    description: "从关键词进入",
    Icon: IconTag,
    color: "#f59e0b",
    soft: "rgba(245, 158, 11, 0.12)",
  },
  {
    href: "/about",
    label: "关于本站",
    description: "了解作者与站点",
    Icon: IconUser,
    color: "#8b5cf6",
    soft: "rgba(139, 92, 246, 0.12)",
  },
];

export function QuickNav({ categories }: { categories: Category[] }) {
  const items = [...ITEMS];
  if (items[1] && categories[0]) {
    items[1] = {
      ...items[1],
      href: `/categories/${categories[0].slug}`,
    };
  }

  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
            <IconSparkles className="h-4 w-4" />
          </span>
          <h2 className="text-[17px] font-bold text-ink">快捷导航</h2>
        </div>
        <Link
          href="/categories"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-brand"
        >
          全部分类
          <IconArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
        {items.map((item) => {
          const Icon = item.Icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="group flex items-center gap-3 rounded-xl border border-transparent p-3 transition-colors hover:border-line hover:bg-surface-2"
            >
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                style={{ background: item.soft, color: item.color }}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[13.5px] font-semibold text-ink group-hover:text-brand">
                  {item.label}
                </span>
                <span className="mt-0.5 hidden truncate text-[11px] text-muted sm:block">
                  {item.description}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
