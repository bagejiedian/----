"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  IconAlertTriangle,
  IconCheckCircle,
  IconLoader,
  IconShield,
} from "@/components/icons";

export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "两次输入的新密码不一致" });
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await response.json()) as {
        error?: string;
        message?: string;
      };
      if (!response.ok) throw new Error(data.error || "修改失败");
      setMessage({
        type: "success",
        text: data.message || "密码已更新",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "修改失败",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand">
          <IconShield className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-sm font-bold text-ink">修改登录密码</h3>
          <p className="text-[11px] text-muted">
            建议首次部署后立即修改默认密码，修改后其他设备将被强制退出登录。
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="current-password"
            className="mb-1.5 block text-xs font-medium text-ink-2"
          >
            当前密码
          </label>
          <input
            id="current-password"
            type="password"
            autoComplete="current-password"
            className="input"
            required
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        </div>
        <div>
          <label
            htmlFor="new-password"
            className="mb-1.5 block text-xs font-medium text-ink-2"
          >
            新密码
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            className="input"
            required
            minLength={8}
            maxLength={72}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </div>
        <div>
          <label
            htmlFor="confirm-password"
            className="mb-1.5 block text-xs font-medium text-ink-2"
          >
            确认新密码
          </label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            className="input"
            required
            minLength={8}
            maxLength={72}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] text-muted">
          新密码需 8-72 位，且同时包含字母与数字。
        </p>
        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary h-9 text-xs"
        >
          {saving ? (
            <>
              <IconLoader className="h-3.5 w-3.5 animate-spin" />
              更新中…
            </>
          ) : (
            "更新密码"
          )}
        </button>
      </div>

      {message && (
        <div
          className={`mt-3 flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
          }`}
        >
          {message.type === "success" ? (
            <IconCheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          ) : (
            <IconAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          )}
          {message.text}
        </div>
      )}
    </form>
  );
}
