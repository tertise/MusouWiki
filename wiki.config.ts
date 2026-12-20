/**
 * ─────────────────────────────────────────────────────────────
 *  MUSOU Wiki — 커스터마이징은 이 파일 하나로 끝납니다.
 *  이름 · 문구 · 폰트 · 색상 · 둥글기 · 기능 on/off 를 여기서 바꾸세요.
 * ─────────────────────────────────────────────────────────────
 */

export const config = {
  /** 위키 이름 (헤더, 탭 제목, 로그인 화면 등에 쓰임) */
  name: "MUSOU",
  /** 한 줄 소개 */
  tagline: "함께 쓰는, 가벼운 위키",
  /** 메타 설명 (검색엔진/링크 미리보기) */
  description: "MUSOU — 미니멀한 위키",
  /** <html lang> */
  locale: "ko",

  /** 첫 화면에 보여줄 문서 제목. 이 문서가 없으면 기본 환영 화면이 나옵니다. */
  homeDoc: "대문",

  /** 폰트 — Pretendard Extra Light 기본.
   *  다른 폰트를 쓰려면 family 와 cssUrl(웹폰트 CSS 주소)만 바꾸면 됩니다. */
  font: {
    family: "Pretendard Variable",
    cssUrl:
      "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css",
    fallback:
      "Pretendard, -apple-system, BlinkMacSystemFont, system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif",
    weights: {
      body: 200, // 본문 (ExtraLight)
      heading: 200, // 제목
      ui: 300, // 버튼·메뉴 등 작은 UI 글씨
      strong: 600, // 굵게
    },
    /** 본문 기본 글자 크기(px) */
    size: 17,
  },

  /** 모양 — 둥글기(px). 더 둥글게 하려면 숫자를 키우세요. */
  radius: { sm: 12, md: 18, lg: 28, pill: 999 },
  /** 본문 최대 너비(px) */
  maxWidth: 760,

  /** 색상 테마 — light / dark 각각 지정. mode 로 고정하거나 시스템 설정을 따릅니다. */
  theme: {
    mode: "auto" as "auto" | "light" | "dark",
    light: {
      bg: "#f7f6f3",
      surface: "#ffffff",
      text: "#1c1c1e",
      muted: "#8a8a8e",
      border: "#ebe9e4",
      accent: "#2f2f33",
      accentText: "#ffffff",
      link: "#3d5afe",
      missing: "#e5484d",
      highlight: "#fff3bf",
      add: "#e3f6e8",
      remove: "#fde7e7",
    },
    dark: {
      bg: "#111112",
      surface: "#1a1a1c",
      text: "#ececee",
      muted: "#8d8d92",
      border: "#2a2a2d",
      accent: "#ececee",
      accentText: "#111112",
      link: "#8c9eff",
      missing: "#ff6b6f",
      highlight: "#4a4220",
      add: "#17301f",
      remove: "#3a1c1e",
    },
  },

  /** 기능 설정 */
  features: {
    /** 비로그인 방문자도 문서를 읽을 수 있는지 */
    publicRead: true,
    /** 문서 하단에 각주 모아보기 */
    footnoteList: true,
    /** 문서 하단 최근 수정 정보 */
    showMeta: true,
    /** 닉네임 길이 제한 */
    nicknameMin: 2,
    nicknameMax: 16,
  },

  /** 글쓰기 도움말 문구 */
  editorPlaceholder: "내용을 입력하세요.  [^각주 내용] · [[문서 이름]] 도 써볼 수 있어요.",
};

export type WikiConfig = typeof config;
export default config;
