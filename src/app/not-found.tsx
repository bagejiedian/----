import Link from "next/link";
import { IconArrowRight, IconBookOpen } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-page px-6 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand">
        <IconBookOpen className="h-6 w-6" />
      </span>
      <p className="mt-6 text-6xl font-black tracking-tight text-ink">404</p>
      <h1 className="mt-3 text-lg font-semibold text-ink">
        页面走丢了
      </h1>
      <p className="mt-2 max-w-md text-sm leading-7 text-muted">
        你访问的页面可能已被移动、删除，或者地址输入有误。
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          返回首页
          <IconArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/categories" className="btn btn-ghost">
          浏览分类
        </Link>
      </div>
    </div>
  );
}
