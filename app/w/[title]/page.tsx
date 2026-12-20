import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { config } from "@/wiki.config";
import { getDoc, getAlias } from "@/lib/db";
import { collectInternalLinks, wikiHref } from "@/lib/doc";
import { missingTitles } from "@/lib/links";
import { getMe } from "@/auth";
import Renderer from "@/components/Renderer";
import DocTabs from "@/components/DocTabs";

type P = { params: Promise<{ title: string }> };
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

export async function generateMetadata({ params }: P) {
  return { title: dec((await params).title) };
}

export default async function DocPage({ params }: P) {
  const title = dec((await params).title);
  const doc = await getDoc(title);
  if (!doc) {
    const alias = await getAlias(title);
    if (alias) redirect(wikiHref(alias));
    const me = await getMe();
    return (
      <article className="card center">
        <h1>{title}</h1>
        <p className="muted">아직 없는 문서예요.</p>
        {me?.nickname ? (
          <Link className="btn primary" href={wikiHref(title) + "/edit"}>이 문서 만들기</Link>
        ) : (
          <p className="muted">{me ? <Link href="/settings">닉네임을 설정하면</Link> : "로그인하면"} 새 문서를 만들 수 있어요.</p>
        )}
      </article>
    );
  }
  const missing = await missingTitles(collectInternalLinks(doc.content));
  return (
    <article>
      <header className="doc-head">
        <h1>{doc.title}</h1>
        <DocTabs title={doc.title} active="view" />
      </header>
      {doc.tags.length > 0 && (
        <div className="tags">{doc.tags.map((t) => <Link key={t} className="tag" href={`/tag/${encodeURIComponent(t)}`}>#{t}</Link>)}</div>
      )}
      <div className="card">
        <Renderer doc={doc.content} missing={missing} />
      </div>
      {config.features.showMeta && (
        <p className="meta">마지막 수정 {new Date(doc.updated_at).toLocaleString("ko-KR")} · {doc.updated_by ?? "—"}</p>
      )}
    </article>
  );
}
