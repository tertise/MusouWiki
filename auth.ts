import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { db, ensureSchema } from "@/lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  trustHost: true,
  pages: { signIn: "/login" },
  callbacks: {
    async signIn({ profile }) {
      if (!profile?.sub) return false;
      await ensureSchema();
      await db()`INSERT INTO users (id, email, name) VALUES (${profile.sub}, ${profile.email ?? null}, ${profile.name ?? null})
        ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email`;
      return true;
    },
    async jwt({ token, account, profile }) {
      // Auth.js 는 DB 어댑터가 없으면 로그인할 때마다 임의의 UUID 를 sub 로 넣는다.
      // users.id 와 맞도록 Google 의 고정 사용자 ID 로 바꿔 준다.
      if (account && profile?.sub) token.sub = profile.sub;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) (session.user as any).id = token.sub;
      return session;
    },
  },
});

export type Me = { id: string; nickname: string | null } | null;

/** 현재 로그인한 사용자 + 닉네임. users 에 없는 세션은 로그인하지 않은 것으로 본다. */
export async function getMe(): Promise<Me> {
  const s = await auth();
  const id = (s?.user as any)?.id as string | undefined;
  if (!id) return null;
  await ensureSchema();
  const rows = await db()`SELECT id, nickname FROM users WHERE id = ${id}`;
  if (!rows[0]) return null;
  return { id: rows[0].id, nickname: rows[0].nickname ?? null };
}
