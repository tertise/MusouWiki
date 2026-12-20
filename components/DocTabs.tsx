import Link from "next/link";
import { wikiHref } from "@/lib/doc";

export default function DocTabs({ title, active }: { title: string; active: "view" | "edit" | "history" | "rename" }) {
  const base = wikiHref(title);
  const tabs: [typeof active, string, string][] = [
    ["view", "읽기", base], ["edit", "편집", base + "/edit"],
    ["history", "이력", base + "/history"], ["rename", "이름 변경", base + "/rename"],
  ];
  return (
    <nav className="tabs">
      {tabs.map(([k, label, href]) => (
        <Link key={k} href={href} className={k === active ? "active" : ""}>{label}</Link>
      ))}
    </nav>
  );
}
