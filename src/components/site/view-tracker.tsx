"use client";

import { useEffect } from "react";

export function ViewTracker({ postId }: { postId: number }) {
  useEffect(() => {
    const key = `viewed_post_${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* 忽略隐私模式下的存储异常 */
    }
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId }),
      keepalive: true,
    }).catch(() => undefined);
  }, [postId]);

  return null;
}
