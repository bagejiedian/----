import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";

export function MarkdownView({
  markdown,
  className,
}: {
  markdown: string;
  className?: string;
}) {
  const { html } = renderMarkdown(markdown);
  return (
    <div
      className={cn("prose-blog", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
