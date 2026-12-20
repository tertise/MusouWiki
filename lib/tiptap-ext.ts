import { Node, Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";

/** 각주 — 본문에 [^내용] 이라고 입력하면 각주로 바뀝니다. */
export const Footnote = Node.create({
  name: "footnote",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  addAttributes() {
    return { content: { default: "" } };
  },
  parseHTML() {
    return [{ tag: "sup[data-footnote]", getAttrs: (el) => ({ content: (el as HTMLElement).getAttribute("data-footnote") ?? "" }) }];
  },
  renderHTML({ node }) {
    return ["sup", { class: "fn", "data-footnote": node.attrs.content, title: node.attrs.content }];
  },
});

const FN = /\[\^([^\[\]]+)\]$/;
const WL = /\[\[([^\[\]]+)\]\]$/;

/** 입력 중 `[^내용]` / `[[문서]]` 패턴을 감지해 변환 (한글 IME 입력에서도 동작하도록 appendTransaction 사용) */
export const WikiSyntax = Extension.create({
  name: "wikiSyntax",
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("wikiSyntax"),
        appendTransaction(trs, _old, state) {
          if (!trs.some((t) => t.docChanged)) return null;
          const { $from, empty } = state.selection;
          if (!empty || !$from.parent.isTextblock || $from.parent.type.name === "codeBlock") return null;
          const before = $from.parent.textBetween(0, $from.parentOffset, undefined, "\ufffc");
          if (!before.endsWith("]")) return null;
          const start = $from.start();
          const schema = state.schema;
          let m = before.match(FN);
          if (m && schema.nodes.footnote) {
            const from = start + before.length - m[0].length;
            const tr = state.tr.replaceWith(from, $from.pos, schema.nodes.footnote.create({ content: m[1].trim() }));
            return tr;
          }
          m = before.match(WL);
          if (m && schema.marks.link) {
            const title = m[1].trim();
            if (!title) return null;
            const from = start + before.length - m[0].length;
            const mark = schema.marks.link.create({ href: `/w/${encodeURIComponent(title)}` });
            const tr = state.tr.replaceWith(from, $from.pos, schema.text(title, [mark]));
            tr.removeStoredMark(schema.marks.link);
            return tr;
          }
          return null;
        },
      }),
    ];
  },
});
