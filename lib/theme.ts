import { config } from "@/wiki.config";

const vars = (t: Record<string, string>) =>
  Object.entries(t).map(([k, v]) => `--${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}:${v};`).join("");

/** wiki.config.ts 의 값을 CSS 변수로 변환 */
export function themeCss() {
  const { theme, font, radius, maxWidth } = config;
  const base =
    `--font:'${font.family}',${font.fallback};--fs:${font.size}px;` +
    `--w-body:${font.weights.body};--w-heading:${font.weights.heading};--w-ui:${font.weights.ui};--w-strong:${font.weights.strong};` +
    `--r-sm:${radius.sm}px;--r-md:${radius.md}px;--r-lg:${radius.lg}px;--r-pill:${radius.pill}px;--maxw:${maxWidth}px;`;
  const light = vars(theme.light), dark = vars(theme.dark);
  if (theme.mode === "light") return `:root{${base}${light}color-scheme:light}`;
  if (theme.mode === "dark") return `:root{${base}${dark}color-scheme:dark}`;
  return `:root{${base}${light}color-scheme:light dark}@media(prefers-color-scheme:dark){:root{${dark}}}`;
}
