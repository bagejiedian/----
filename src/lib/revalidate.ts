import { revalidatePath } from "next/cache";

/**
 * 内容变更后统一刷新站点缓存
 */
export function revalidateSite(): void {
  revalidatePath("/", "layout");
}
