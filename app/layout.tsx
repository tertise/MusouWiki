import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { config } from "@/wiki.config";
import { themeCss } from "@/lib/theme";
import { getMe, auth } from "@/auth";
import { loginAction, logoutAction } from "./actions";

export const metadata: Metadata = {
  title: { default: config.name, template: `%s · ${config.name}` },
  description: config.description,
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const me = session ? await getMe() : null;
  return (
    <html lang={config.locale}>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="stylesheet" href={config.font.cssUrl} />
        <style dangerouslySetInnerHTML={{ __html: themeCss() }} />
      </head>
      <body>
        <header className="top">
          <Link href="/" className="brand">{config.name}</Link>
          <form action="/search" className="search" role="search">
            <input name="q" placeholder="검색" aria-label="문서 검색" autoComplete="off" />
          </form>
          <nav className="nav">
            {me ? (
              <>
                {me.nickname ? <Link href="/settings" className="chip">{me.nickname}</Link> : <Link href="/settings" className="chip warn">닉네임 설정</Link>}
                <form action={logoutAction}><button className="link-btn">로그아웃</button></form>
              </>
            ) : (
              <form action={loginAction}><button className="btn small">Google로 로그인</button></form>
            )}
          </nav>
        </header>
        <main className="page">{children}</main>
        <footer className="foot">{config.name} · {config.tagline}</footer>
      </body>
    </html>
  );
}
