import Link from "next/link";
import { getMe } from "@/auth";
import NicknameForm from "@/components/NicknameForm";

export const metadata = { title: "설정" };

export default async function Settings() {
  const me = await getMe();
  if (!me) return <div className="card center narrow"><p>로그인이 필요해요.</p><Link className="btn primary" href="/login">로그인</Link></div>;
  return (
    <div className="card narrow">
      <h1>닉네임</h1>
      <p className="muted">문서 수정 이력에 이 이름이 표시돼요.</p>
      <NicknameForm current={me.nickname} />
    </div>
  );
}
