"use client";
import { useActionState } from "react";
import { setNickname } from "@/app/actions";
import { config } from "@/wiki.config";

export default function NicknameForm({ current }: { current: string | null }) {
  const [state, action, pending] = useActionState(setNickname, null as any);
  return (
    <form action={action} className="stack">
      <input name="nickname" defaultValue={current ?? ""} placeholder="닉네임" minLength={config.features.nicknameMin} maxLength={config.features.nicknameMax} required />
      {state?.error && <p className="error">{state.error}</p>}
      <button className="btn primary" disabled={pending}>{pending ? "저장 중…" : "저장"}</button>
    </form>
  );
}
