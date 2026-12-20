import { notFound } from "next/navigation";
import { getDoc } from "@/lib/db";
import DocTabs from "@/components/DocTabs";
import RenameForm from "@/components/RenameForm";

type P = { params: Promise<{ title: string }> };
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
export const metadata = { title: "이름 변경" };

export default async function RenamePage({ params }: P) {
  const title = dec((await params).title);
  if (!(await getDoc(title))) notFound();
  return (
    <>
      <header className="doc-head"><h1>{title}</h1><DocTabs title={title} active="rename" /></header>
      <div className="card">
        <p className="muted">이름을 바꾸면 이전 이름으로 들어와도 새 이름으로 자동 이동해요.</p>
        <RenameForm from={title} />
      </div>
    </>
  );
}
