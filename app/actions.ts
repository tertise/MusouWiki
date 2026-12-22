"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signIn, signOut, getMe } from "@/auth";
import { db, ensureSchema, getDoc } from "@/lib/db";
import { cleanTitle, parseTags, toPlain, wikiHref } from "@/lib/doc";
import { config } from "@/wiki.config";

export async function loginAction() {
  await signIn("google", { redirectTo: "/" });
}
export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}

export async function setNickname(_: any, fd: FormData) {
  const me = await getMe();
  if (!me) return { error: "로그인이 필요해요." };
  const nick = String(fd.get("nickname") ?? "").trim();
  const { nicknameMin: min, nicknameMax: max } = config.features;
  if (nick.length < min || nick.length > max) return { error: `닉네임은 ${min}~${max}자로 정해주세요.` };
  if (/[<>\/\\]/.test(nick)) return { error: "사용할 수 없는 문자가 있어요." };
  try {
    const saved = await db()`UPDATE users SET nickname = ${nick} WHERE id = ${me.id} RETURNING id`;
    if (!saved.length) return { error: "계정 정보를 찾지 못했어요. 다시 로그인해 주세요." };
  } catch (e: any) {
    if (e?.code === "23505") return { error: "이미 사용 중인 닉네임이에요." };
    console.error("setNickname", e);
    return { error: "닉네임을 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function goToDoc(fd: FormData) {
  const t = cleanTitle(String(fd.get("title") ?? ""));
  if (t) redirect(wikiHref(t) + "/edit");
}

export async function saveDoc(input: { title: string; content: string; tags: string; summary: string }) {
  const me = await getMe();
  if (!me) return { error: "로그인이 필요해요." };
  if (!me.nickname) return { error: "먼저 닉네임을 설정해 주세요." };
  const title = cleanTitle(input.title);
  if (!title) return { error: "문서 제목이 올바르지 않아요." };
  let content: any;
  try { content = JSON.parse(input.content); } catch { return { error: "내용이 올바르지 않아요." }; }
  if (!content || content.type !== "doc") return { error: "내용이 올바르지 않아요." };
  const body = toPlain(content);
  const tags = parseTags(input.tags);
  const summary = input.summary.trim().slice(0, 200);
  await ensureSchema();
  const sql = db();
  const existing = await getDoc(title);
  const json = JSON.stringify(content);
  let docId: number;
  if (!existing) {
    const r = await sql`INSERT INTO docs (title, content, body, tags, created_by, updated_by)
      VALUES (${title}, ${json}::jsonb, ${body}, ${tags}, ${me.id}, ${me.id}) RETURNING id`;
    docId = r[0].id;
  } else {
    if (JSON.stringify(existing.content) === json && existing.tags.join() === tags.join())
      return { ok: true, unchanged: true };
    docId = existing.id;
    await sql`UPDATE docs SET content = ${json}::jsonb, body = ${body}, tags = ${tags},
      updated_by = ${me.id}, updated_at = now() WHERE id = ${docId}`;
  }
  await sql`INSERT INTO revisions (doc_id, title, content, body, tags, summary, author_id, author_name)
    VALUES (${docId}, ${title}, ${json}::jsonb, ${body}, ${tags}, ${existing ? summary : summary || "문서 생성"}, ${me.id}, ${me.nickname})`;
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function renameDoc(_: any, fd: FormData) {
  const me = await getMe();
  if (!me?.nickname) return { error: "로그인 후 닉네임을 설정해 주세요." };
  const from = String(fd.get("from") ?? "");
  const to = cleanTitle(String(fd.get("to") ?? ""));
  if (!to) return { error: "새 이름을 입력해 주세요." };
  if (to === from) return { error: "이름이 그대로예요." };
  const doc = await getDoc(from);
  if (!doc) return { error: "문서를 찾을 수 없어요." };
  if (await getDoc(to)) return { error: "같은 이름의 문서가 이미 있어요." };
  const sql = db();
  await sql`UPDATE docs SET title = ${to}, updated_by = ${me.id}, updated_at = now() WHERE id = ${doc.id}`;
  await sql`INSERT INTO aliases (title, doc_id) VALUES (${from}, ${doc.id}) ON CONFLICT (title) DO UPDATE SET doc_id = EXCLUDED.doc_id`;
  await sql`DELETE FROM aliases WHERE title = ${to}`;
  await sql`INSERT INTO revisions (doc_id, title, content, body, tags, summary, author_id, author_name)
    VALUES (${doc.id}, ${to}, ${JSON.stringify(doc.content)}::jsonb, ${doc.body}, ${doc.tags}, ${`이름 변경: ${from} → ${to}`}, ${me.id}, ${me.nickname})`;
  revalidatePath("/", "layout");
  redirect(wikiHref(to));
}
