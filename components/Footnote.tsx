"use client";
import { useState } from "react";

/** 각주 번호 — PC는 마우스 호버, 모바일은 터치(탭)로 내용을 보여줍니다. */
export function FnRef({ n, text }: { n: number; text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className={"fnref" + (open ? " open" : "")}>
      <a
        id={`fnref-${n}`}
        href={`#fn-${n}`}
        className="fn-num"
        onClick={(e) => {
          // 터치 환경: 팝업 토글 (하단 이동은 팝업 안의 링크로)
          if (window.matchMedia("(hover: none)").matches) {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
      >
        {n}
      </a>
      <span className="fn-pop" role="tooltip">
        {text}
        <a className="fn-jump" href={`#fn-${n}`} onClick={() => setOpen(false)}>↓</a>
      </span>
    </span>
  );
}
