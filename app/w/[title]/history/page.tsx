import Link from "next/link";
import { notFound } from "next/navigation";
import { db, getDoc } from "@/lib/db";
import { toBlocks, wikiHref } from "@/lib/doc";
import { diffBlocks } from "@/lib/diff";
import DocTabs from "@/components/DocTabs";

type P = { params: Promise<{ title: string }>; searchParams: Promise<{ rev?: string }> };
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
export const metadata = { title: "수정 이력" };

export default async function History({ params, searchParams }: P) {
  const title = dec((await params).title);
  const doc = await getDoc(title);
  if (!doc) notFound();
  const revs = await db()`SELECT id, title, summary, author_name, created_at, tags FROM revisions WHERE doc_id = ${doc.id} ORDER BY id DESC LIMIT 100`;
  const selId = Number((await searchParams).rev) || revs[0]?.id;
  const idx = revs.findIndex((r: any) => r.id === selId);
  let rows: ReturnType<typeof diffBlocks> = [];
  let sel: any = null;
  if (idx >= 0) {
    sel = revs[idx];
    const [cur] = await db()`SELECT content, tags FROM revisions WHERE id = ${sel.id}`;
    const prevRev = revs[idx + 1];
    const prev = prevRev ? (await db()`SELECT content FROM revisions WHERE id = ${prevRev.id}`)[0] : null;
    rows = diffBlocks(prev ? toBlocks(prev.content) : [], toBlocks(cur.content));
  }
  return (
    <>
      <header className="doc-head"><h1>{doc.title}</h1><DocTabs title={doc.title} active="history" /></header>
      <div className="history">
        <ol className="revs card">
          {revs.map((r: any) => (
            <li key={r.id} className={r.id === selId ? "sel" : ""}>
              <Link href={`${wikiHref(doc.title)}/history?rev=${r.id}`}>
                <strong>{r.author_name ?? "—"}</strong>
                <span className="muted">{new Date(r.created_at).toLocaleString("ko-KR")}</span>
                <em>{r.summary || "수정"}</em>
              </Link>
            </li>
          ))}
        </ol>
        <section className="card diff">
          {sel && <p className="muted">{sel.author_name} · {new Date(sel.created_at).toLocaleString("ko-KR")} 의 변경 내용</p>}
          {rows.length === 0 && <p className="muted">표시할 내용이 없어요.</p>}
          {rows.map((r, i) => (
            <div key={i} className={"drow " + r.kind}>
              {r.segs.map((s, j) => (s.t === "same" ? <span key={j}>{s.v}</span> : s.t === "add" ? <ins key={j}>{s.v}</ins> : <del key={j}>{s.v}</del>))}
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
