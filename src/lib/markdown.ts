import GithubSlugger from "github-slugger";
import hljs from "highlight.js";
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";
import { FilterXSS, type IWhiteList } from "xss";

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

const marked = new Marked(
  markedHighlight({
    emptyLangClass: "hljs",
    langPrefix: "hljs language-",
    highlight(code, lang) {
      try {
        if (lang && hljs.getLanguage(lang)) {
          return hljs.highlight(code, { language: lang }).value;
        }
        return hljs.highlight(code, { language: "plaintext" }).value;
      } catch {
        return code;
      }
    },
  })
);

marked.setOptions({ gfm: true, breaks: false });

const WHITE_LIST: IWhiteList = {
  a: ["href", "title", "target", "rel", "name"],
  img: ["src", "alt", "title", "width", "height", "loading"],
  h1: ["id"],
  h2: ["id"],
  h3: ["id"],
  h4: ["id"],
  h5: ["id"],
  h6: ["id"],
  code: ["class"],
  span: ["class"],
  pre: [],
  p: [],
  br: [],
  hr: [],
  strong: [],
  b: [],
  em: [],
  i: [],
  u: [],
  s: [],
  del: [],
  ins: [],
  sub: [],
  sup: [],
  mark: [],
  small: [],
  kbd: [],
  blockquote: [],
  ul: [],
  ol: [],
  li: [],
  dl: [],
  dt: [],
  dd: [],
  table: [],
  thead: [],
  tbody: [],
  tfoot: [],
  tr: [],
  th: ["align", "colspan", "rowspan"],
  td: ["align", "colspan", "rowspan"],
  figure: [],
  figcaption: [],
  div: [],
  input: ["type", "checked", "disabled"],
};

const xssFilter = new FilterXSS({
  whiteList: WHITE_LIST,
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style", "iframe", "object", "embed", "form"],
  allowCommentTag: false,
  css: false,
});

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/g, "");
}

function decodeEntities(text: string): string {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
  };
  return text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (match, entity: string) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    if (entity.startsWith("#")) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return named[entity.toLowerCase()] ?? match;
  });
}

/**
 * 将 Markdown 渲染为安全的 HTML，并生成目录数据
 */
export function renderMarkdown(markdown: string): {
  html: string;
  toc: TocItem[];
} {
  if (!markdown.trim()) return { html: "", toc: [] };

  const raw = marked.parse(markdown) as string;
  const slugger = new GithubSlugger();
  const toc: TocItem[] = [];

  const withIds = raw.replace(
    /<(h[1-4])>([\s\S]*?)<\/\1>/g,
    (_match, tag: string, inner: string) => {
      const text = decodeEntities(stripTags(inner)).trim();
      if (!text) return _match;
      const id = slugger.slug(text);
      toc.push({ id, text, level: Number(tag[1]) });
      return `<${tag} id="${id}">${inner}</${tag}>`;
    }
  );

  return { html: xssFilter.process(withIds), toc };
}
