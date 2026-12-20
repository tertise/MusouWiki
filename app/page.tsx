import Link from "next/link";
import { config } from "@/wiki.config";
import { db, ensureSchema, getDoc } from "@/lib/db";
import { collectInternalLinks, wikiHref } from "@/lib/doc";
import Renderer from "@/components/Renderer";
import { goToDoc } from "./actions";
import { missingTitles } from "@/lib/links";

export default async function Home() {
  await ensureSchema();
  const sql = db();
  const [home, recent, tags] = await Promise.all([
    getDoc(config.homeDoc),
    sql`SELECT d.title, d.updated_at, u.nickname FROM docs d LEFT JOIN users u ON u.id = d.updated_by ORDER BY d.updated_at DESC LIMIT 12`,
    sql`SELECT t, count(*)::int AS n FROM docs, unnest(tags) AS t GROUP BY t ORDER BY n DESC, t LIMIT 24`,
  ]);
  const missing = home ? await missingTitles(collectInternalLinks(home.content)) : [];
  return (
    <>
      <section className="hero">
        <h1>{config.name}</h1>
        <p className="muted">{config.tagline}</p>
        <form action={goToDoc} className="newdoc">
          <input name="title" placeholder="새 문서 또는 열 문서 이름" required maxLength={100} />
          <button className="btn primary">열기 / 만들기</button>
        </form>
      </section>

      {home && (
        <article className="card">
          <Renderer doc={home.content} missing={missing} />
          <p className="meta"><Link href={wikiHref(home.title) + "/edit"}>편집</Link></p>
        </article>
      )}

      <div className="grid">
        <section className="card">
          <h2 className="h-sm">최근 변경</h2>
          {recent.length === 0 ? (
            <p className="muted">아직 문서가 없어요. 위에서 첫 문서를 만들어 보세요.</p>
          ) : (
            <ul className="list">
              {recent.map((r: any) => (
                <li key={r.title}>
                  <Link href={wikiHref(r.title)}>{r.title}</Link>
                  <span className="muted">{r.nickname ?? "—"} · {new Date(r.updated_at).toLocaleDateString("ko-KR")}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card">
          <h2 className="h-sm">태그</h2>
          {tags.length === 0 ? <p className="muted">태그가 없어요.</p> : (
            <div className="tags">
              {tags.map((t: any) => <Link key={t.t} className="tag" href={`/tag/${encodeURIComponent(t.t)}`}>#{t.t}<small>{t.n}</small></Link>)}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
