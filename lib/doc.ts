/** TipTap JSON 유틸 — 평문 변환, 링크 수집, 블록 분해 */

export const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

export function nodeText(n: any): string {
  if (!n) return "";
  if (n.type === "text") return n.text ?? "";
  if (n.type === "footnote") return `[^${n.attrs?.content ?? ""}]`;
  if (n.type === "hardBreak") return "\n";
  return (n.content ?? []).map(nodeText).join("");
}

/** 최상위 블록 단위 평문 (수정 이력 비교용). 목록은 항목마다 한 줄. */
export function toBlocks(doc: any): string[] {
  const out: string[] = [];
  const walk = (n: any) => {
    if (["bulletList", "orderedList", "blockquote"].includes(n.type)) {
      (n.content ?? []).forEach(walk);
    } else if (n.type === "listItem") {
      const t = (n.content ?? []).map(nodeText).join(" ").trim();
      if (t) out.push("• " + t);
    } else if (n.type === "horizontalRule") {
      out.push("───");
    } else {
      const t = nodeText(n).trim();
      const prefix = n.type === "heading" ? "#".repeat(n.attrs?.level ?? 2) + " " : "";
      if (t) out.push(prefix + t);
    }
  };
  (doc?.content ?? []).forEach(walk);
  return out;
}

export function toPlain(doc: any): string {
  return toBlocks(doc).join("\n");
}

export function collectInternalLinks(doc: any): string[] {
  const set = new Set<string>();
  const walk = (n: any) => {
    for (const m of n.marks ?? []) {
      const href: string | undefined = m.attrs?.href;
      if (m.type === "link" && href?.startsWith("/w/")) {
        try { set.add(decodeURIComponent(href.slice(3).split(/[?#]/)[0])); } catch {}
      }
    }
    (n.content ?? []).forEach(walk);
  };
  walk(doc);
  return [...set];
}

export function cleanTitle(t: string) {
  return t.replace(/[\/\\?#%]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

export function parseTags(s: string): string[] {
  return [...new Set(s.split(/[,\n]/).map((t) => t.replace(/^#/, "").trim().slice(0, 30)).filter(Boolean))].slice(0, 12);
}

export const wikiHref = (title: string) => `/w/${encodeURIComponent(title)}`;
