import { neon } from "@neondatabase/serverless";

export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL 환경변수가 없습니다. .env.example 을 참고하세요.");
  return neon(url);
}

const g = globalThis as unknown as { __musouSchema?: Promise<void> };

/** 테이블이 없으면 자동 생성 — 별도 마이그레이션 없이 바로 쓸 수 있습니다. */
export function ensureSchema() {
  if (!g.__musouSchema) {
    const sql = db();
    g.__musouSchema = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS users (
        id text PRIMARY KEY, email text, name text, nickname text UNIQUE,
        created_at timestamptz NOT NULL DEFAULT now())`;
      await sql`CREATE TABLE IF NOT EXISTS docs (
        id serial PRIMARY KEY, title text NOT NULL UNIQUE,
        content jsonb NOT NULL, body text NOT NULL DEFAULT '',
        tags text[] NOT NULL DEFAULT '{}',
        created_by text, updated_by text,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now())`;
      await sql`CREATE TABLE IF NOT EXISTS revisions (
        id serial PRIMARY KEY, doc_id int NOT NULL REFERENCES docs(id) ON DELETE CASCADE,
        title text NOT NULL, content jsonb NOT NULL, body text NOT NULL DEFAULT '',
        tags text[] NOT NULL DEFAULT '{}', summary text NOT NULL DEFAULT '',
        author_id text, author_name text,
        created_at timestamptz NOT NULL DEFAULT now())`;
      await sql`CREATE INDEX IF NOT EXISTS revisions_doc_idx ON revisions(doc_id, id DESC)`;
      await sql`CREATE TABLE IF NOT EXISTS aliases (
        title text PRIMARY KEY, doc_id int NOT NULL REFERENCES docs(id) ON DELETE CASCADE)`;
    })().catch((e) => {
      g.__musouSchema = undefined;
      throw e;
    });
  }
  return g.__musouSchema;
}

export type Doc = {
  id: number; title: string; content: any; body: string; tags: string[];
  updated_by: string | null; updated_at: string; created_at: string;
};

export async function getDoc(title: string): Promise<Doc | null> {
  await ensureSchema();
  const rows = await db()`SELECT d.id, d.title, d.content, d.body, d.tags,
    u.nickname AS updated_by, d.updated_at, d.created_at
    FROM docs d LEFT JOIN users u ON u.id = d.updated_by WHERE d.title = ${title}`;
  return (rows[0] as Doc) ?? null;
}

export async function getAlias(title: string): Promise<string | null> {
  await ensureSchema();
  const rows = await db()`SELECT d.title FROM aliases a JOIN docs d ON d.id = a.doc_id WHERE a.title = ${title}`;
  return rows[0]?.title ?? null;
}
