"use client";
import { useActionState } from "react";
import { renameDoc } from "@/app/actions";

export default function RenameForm({ from }: { from: string }) {
  const [state, action, pending] = useActionState(renameDoc, null as any);
  return (
    <form action={action} className="stack">
      <input type="hidden" name="from" value={from} />
      <input name="to" defaultValue={from} maxLength={100} required />
      {state?.error && <p className="error">{state.error}</p>}
      <button className="btn primary" disabled={pending}>{pending ? "변경 중…" : "이름 변경"}</button>
    </form>
  );
}
