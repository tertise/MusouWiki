import { db } from "./db";

/** 주어진 제목들 중 존재하지 않는 문서(빨간 링크) 목록 */
export async function missingTitles(titles: string[]): Promise<string[]> {
  if (!titles.length) return [];
  const rows = await db()`SELECT title FROM docs WHERE title = ANY(${titles})
    UNION SELECT title FROM aliases WHERE title = ANY(${titles})`;
  const have = new Set(rows.map((r: any) => r.title));
  return titles.filter((t) => !have.has(t));
}
