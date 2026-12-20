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
    async session({ session, token }) {
      if (session.user && token.sub) (session.user as any).id = token.sub;
      return session;
    },
  },
});

export type Me = { id: string; nickname: string | null } | null;

/** 현재 로그인한 사용자 + 닉네임 */
export async function getMe(): Promise<Me> {
  const s = await auth();
  const id = (s?.user as any)?.id as string | undefined;
  if (!id) return null;
  await ensureSchema();
  const rows = await db()`SELECT nickname FROM users WHERE id = ${id}`;
  if (!rows[0]) return { id, nickname: null };
  return { id, nickname: rows[0].nickname ?? null };
}
