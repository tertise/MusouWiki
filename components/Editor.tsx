"use client";
import { useState, useTransition } from "react";
import { useEditor, EditorContent, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useRouter } from "next/navigation";
import { Footnote, WikiSyntax } from "@/lib/tiptap-ext";
import { saveDoc } from "@/app/actions";
import { wikiHref } from "@/lib/doc";

type Props = { title: string; initial: any; tags: string[]; isNew: boolean; placeholder: string };

export default function Editor({ title, initial, tags, isNew, placeholder }: Props) {
  const router = useRouter();
  const [tagStr, setTagStr] = useState(tags.join(", "));
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener" } } }),
      Placeholder.configure({ placeholder }),
      Footnote,
      WikiSyntax,
    ],
    content: initial,
    editorProps: { attributes: { class: "prose editor" } },
  });

  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e?.isActive("bold"), italic: e?.isActive("italic"), strike: e?.isActive("strike"),
      h2: e?.isActive("heading", { level: 2 }), h3: e?.isActive("heading", { level: 3 }),
      ul: e?.isActive("bulletList"), ol: e?.isActive("orderedList"),
      quote: e?.isActive("blockquote"), code: e?.isActive("code"), link: e?.isActive("link"),
    }),
  });

  if (!editor) return <div className="editor-skeleton" />;
  const c = () => editor.chain().focus();

  const addLink = () => {
    const prev = editor.getAttributes("link").href ?? "";
    const url = window.prompt("링크 주소 (위키 문서는 /w/문서이름, 외부는 https://…)\n비우면 링크 해제", prev);
    if (url === null) return;
    if (url.trim() === "") return void c().extendMarkRange("link").unsetLink().run();
    c().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };
  const addWiki = () => {
    const t = window.prompt("연결할 문서 이름");
    if (!t?.trim()) return;
    const { from, to } = editor.state.selection;
    const label = from === to ? t.trim() : editor.state.doc.textBetween(from, to);
    c().insertContent({ type: "text", text: label, marks: [{ type: "link", attrs: { href: wikiHref(t.trim()) } }] }).run();
  };
  const addFootnote = () => {
    const t = window.prompt("각주 내용");
    if (t?.trim()) c().insertContent({ type: "footnote", attrs: { content: t.trim() } }).run();
  };
  const onEditorClick = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest("sup.fn") as HTMLElement | null;
    if (!el) return;
    const pos = editor.view.posAtDOM(el, 0);
    const node = editor.state.doc.nodeAt(pos);
    if (node?.type.name !== "footnote") return;
    const t = window.prompt("각주 수정 (비우면 삭제)", node.attrs.content);
    if (t === null) return;
    const tr = editor.state.tr;
    if (t.trim() === "") tr.delete(pos, pos + 1);
    else tr.setNodeMarkup(pos, undefined, { content: t.trim() });
    editor.view.dispatch(tr);
  };

  const save = () =>
    start(async () => {
      setError("");
      // ProseMirror 의 attrs 는 프로토타입 없는 객체라 서버 액션으로 그대로 넘길 수 없어 문자열로 보낸다.
      const r = await saveDoc({ title, content: JSON.stringify(editor.getJSON()), tags: tagStr, summary });
      if (r?.error) return setError(r.error);
      router.push(wikiHref(title));
      router.refresh();
    });

  const B = ({ on, act, label, children }: { on?: boolean; act: () => void; label: string; children: React.ReactNode }) => (
    <button type="button" className={"tb" + (on ? " on" : "")} title={label} aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={act}>
      {children}
    </button>
  );

  return (
    <div className="editor-wrap">
      <div className="toolbar" role="toolbar">
        <B on={s?.bold} act={() => c().toggleBold().run()} label="굵게"><b>B</b></B>
        <B on={s?.italic} act={() => c().toggleItalic().run()} label="기울임"><i>I</i></B>
        <B on={s?.strike} act={() => c().toggleStrike().run()} label="취소선"><s>S</s></B>
        <span className="sep" />
        <B on={s?.h2} act={() => c().toggleHeading({ level: 2 }).run()} label="제목">H2</B>
        <B on={s?.h3} act={() => c().toggleHeading({ level: 3 }).run()} label="소제목">H3</B>
        <span className="sep" />
        <B on={s?.ul} act={() => c().toggleBulletList().run()} label="목록">•</B>
        <B on={s?.ol} act={() => c().toggleOrderedList().run()} label="번호 목록">1.</B>
        <B on={s?.quote} act={() => c().toggleBlockquote().run()} label="인용">❝</B>
        <B on={s?.code} act={() => c().toggleCode().run()} label="코드">{"</>"}</B>
        <B act={() => c().setHorizontalRule().run()} label="구분선">―</B>
        <span className="sep" />
        <B on={s?.link} act={addLink} label="링크">링크</B>
        <B act={addWiki} label="문서 링크">[[ ]]</B>
        <B act={addFootnote} label="각주">각주</B>
      </div>
      <div onClick={onEditorClick}>
        <EditorContent editor={editor} />
      </div>
      <div className="fields">
        <label>
          <span>태그</span>
          <input value={tagStr} onChange={(e) => setTagStr(e.target.value)} placeholder="쉼표로 구분 (예: 인물, 역사)" />
        </label>
        <label>
          <span>수정 요약</span>
          <input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder={isNew ? "문서 생성" : "무엇을 바꿨나요?"} maxLength={200} />
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="btn primary" disabled={pending} onClick={save}>{pending ? "저장 중…" : "저장"}</button>
        <button className="btn" onClick={() => router.push(wikiHref(title))} disabled={pending}>취소</button>
      </div>
    </div>
  );
}
