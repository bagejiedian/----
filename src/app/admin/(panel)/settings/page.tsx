import { PasswordForm } from "@/components/admin/password-form";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdminPage } from "@/lib/auth";
import { readSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const settings = readSettings();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-ink">站点设置</h2>
        <p className="mt-1 text-sm text-muted">
          维护站点基础信息、作者资料、评论开关与页脚备案信息。
        </p>
      </div>
      <SettingsForm initial={settings} />
      <PasswordForm />
    </div>
  );
}
