"use client";

import { useEffect, useState } from "react";
import { IconMoon, IconSun } from "@/components/icons";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* 忽略存储异常 */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "切换到浅色模式" : "切换到暗色模式"}
      title={isDark ? "切换到浅色模式" : "切换到暗色模式"}
      className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-2 transition-colors hover:border-line-strong hover:text-brand"
    >
      {mounted && isDark ? (
        <IconSun className="h-[17px] w-[17px]" />
      ) : (
        <IconMoon className="h-[17px] w-[17px]" />
      )}
    </button>
  );
}
