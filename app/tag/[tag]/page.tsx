import Link from "next/link";
import { db, ensureSchema } from "@/lib/db";
import { wikiHref } from "@/lib/doc";

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  let tag = (await params).tag;
  try { tag = decodeURIComponent(tag); } catch {}
  await ensureSchema();
  const rows = await db()`SELECT title, updated_at FROM docs WHERE ${tag} = ANY(tags) ORDER BY title`;
  return (
    <>
      <h1>#{tag}</h1>
      <div className="card">
        {rows.length === 0 ? <p className="muted">이 태그가 붙은 문서가 없어요.</p> : (
          <ul className="list">{rows.map((r: any) => <li key={r.title}><Link href={wikiHref(r.title)}>{r.title}</Link></li>)}</ul>
        )}
      </div>
    </>
  );
}
