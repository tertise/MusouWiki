import Link from "next/link";
import { db, ensureSchema } from "@/lib/db";
import { wikiHref } from "@/lib/doc";

export const metadata = { title: "검색" };

function snippet(body: string, q: string) {
  const i = body.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return body.slice(0, 120);
  const s = Math.max(0, i - 40);
  return (s > 0 ? "…" : "") + body.slice(s, i + q.length + 80).replace(/\n/g, " ");
}

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  let rows: any[] = [];
  if (q) {
    await ensureSchema();
    const like = `%${q.replace(/[\\%_]/g, (m) => "\\" + m)}%`;
    rows = await db()`SELECT title, body, tags,
        (title ILIKE ${like}) AS t FROM docs
      WHERE title ILIKE ${like} OR body ILIKE ${like} OR EXISTS (SELECT 1 FROM unnest(tags) x WHERE x ILIKE ${like})
      ORDER BY (title ILIKE ${like}) DESC, updated_at DESC LIMIT 40`;
  }
  return (
    <>
      <h1>검색</h1>
      <form className="search wide" role="search">
        <input name="q" defaultValue={q} placeholder="문서 제목, 내용, 태그" autoFocus />
      </form>
      {q && <p className="muted">“{q}” 결과 {rows.length}건</p>}
      <ul className="results">
        {rows.map((r) => (
          <li key={r.title} className="card">
            <Link href={wikiHref(r.title)}>{r.title}</Link>
            <p className="muted">{snippet(r.body, q)}</p>
          </li>
        ))}
      </ul>
      {q && rows.length === 0 && (
        <p>문서를 못 찾았어요. <Link href={wikiHref(q) + "/edit"}>“{q}” 문서를 만들어 볼까요?</Link></p>
      )}
    </>
  );
}
