import Link from "next/link";
import { getMe } from "@/auth";
import { getDoc } from "@/lib/db";
import { EMPTY_DOC, cleanTitle } from "@/lib/doc";
import { config } from "@/wiki.config";
import Editor from "@/components/Editor";
import DocTabs from "@/components/DocTabs";

type P = { params: Promise<{ title: string }> };
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
export const metadata = { title: "편집" };

export default async function EditPage({ params }: P) {
  const title = cleanTitle(dec((await params).title));
  const me = await getMe();
  if (!me) return <div className="card center narrow"><p>편집하려면 로그인이 필요해요.</p><Link className="btn primary" href="/login">로그인</Link></div>;
  if (!me.nickname) return <div className="card center narrow"><p>먼저 닉네임을 설정해 주세요.</p><Link className="btn primary" href="/settings">닉네임 설정</Link></div>;
  const doc = await getDoc(title);
  return (
    <>
      <header className="doc-head">
        <h1>{title}{!doc && <small className="muted"> · 새 문서</small>}</h1>
        {doc && <DocTabs title={title} active="edit" />}
      </header>
      <Editor key={title} title={title} initial={doc?.content ?? EMPTY_DOC} tags={doc?.tags ?? []} isNew={!doc} placeholder={config.editorPlaceholder} />
    </>
  );
}
