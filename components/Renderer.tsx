import Link from "next/link";
import { FnRef } from "./Footnote";
import { config } from "@/wiki.config";

type Ctx = { notes: string[]; missing: Set<string> };

function renderMarks(node: any, inner: React.ReactNode, ctx: Ctx): React.ReactNode {
  let out = inner;
  for (const m of node.marks ?? []) {
    switch (m.type) {
      case "bold": out = <strong>{out}</strong>; break;
      case "italic": out = <em>{out}</em>; break;
      case "strike": out = <s>{out}</s>; break;
      case "code": out = <code>{out}</code>; break;
      case "underline": out = <u>{out}</u>; break;
      case "link": {
        const href: string = m.attrs?.href ?? "#";
        if (href.startsWith("/w/")) {
          let t = "";
          try { t = decodeURIComponent(href.slice(3).split(/[?#]/)[0]); } catch {}
          out = <Link href={href} className={"wl" + (ctx.missing.has(t) ? " missing" : "")}>{out}</Link>;
        } else if (/^(https?:|mailto:)/i.test(href)) {
          out = <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="el">{out}</a>;
        } else out = <>{out}</>;
        break;
      }
    }
  }
  return out;
}

function R({ n, ctx, k }: { n: any; ctx: Ctx; k: React.Key }): React.ReactNode {
  const kids = () => (n.content ?? []).map((c: any, i: number) => <R key={i} n={c} ctx={ctx} k={i} />);
  switch (n.type) {
    case "text": return <span key={k}>{renderMarks(n, n.text, ctx)}</span>;
    case "paragraph": return <p key={k}>{kids()}</p>;
    case "heading": {
      const L = `h${Math.min(Math.max(n.attrs?.level ?? 2, 1), 4)}` as "h2";
      return <L key={k}>{kids()}</L>;
    }
    case "bulletList": return <ul key={k}>{kids()}</ul>;
    case "orderedList": return <ol key={k} start={n.attrs?.start ?? 1}>{kids()}</ol>;
    case "listItem": return <li key={k}>{kids()}</li>;
    case "blockquote": return <blockquote key={k}>{kids()}</blockquote>;
    case "codeBlock": return <pre key={k}><code>{(n.content ?? []).map((c: any) => c.text).join("")}</code></pre>;
    case "horizontalRule": return <hr key={k} />;
    case "hardBreak": return <br key={k} />;
    case "footnote": {
      ctx.notes.push(n.attrs?.content ?? "");
      return <FnRef key={k} n={ctx.notes.length} text={n.attrs?.content ?? ""} />;
    }
    default: return <span key={k}>{kids()}</span>;
  }
}

export default function Renderer({ doc, missing }: { doc: any; missing: string[] }) {
  const ctx: Ctx = { notes: [], missing: new Set(missing) };
  const body = (doc?.content ?? []).map((c: any, i: number) => <R key={i} n={c} ctx={ctx} k={i} />);
  return (
    <>
      <div className="prose">{body}</div>
      {config.features.footnoteList && ctx.notes.length > 0 && (
        <section className="footnotes" aria-label="각주">
          <h2>각주</h2>
          <ol>
            {ctx.notes.map((t, i) => (
              <li key={i} id={`fn-${i + 1}`}>
                <a href={`#fnref-${i + 1}`} className="back" aria-label="본문으로">{i + 1}</a>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
