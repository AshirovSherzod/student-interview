import { icon, type icons } from "./icons";
type SymbolName = keyof typeof icons;
export const esc = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char as "&" | "<" | ">" | '"' | "'"
      ],
  );
export const btn = (
  text: string,
  action: string,
  cls = "primary",
  attrs = "",
  symbol: SymbolName | "" = "",
) =>
  `<button type="button" class="button ${cls}" data-action="${action}" ${attrs}>${symbol ? icon(symbol) : ""}${text}</button>`;
export const iconBtn = (
  label: string,
  action: string,
  attrs = "",
  symbol: SymbolName = "edit",
) =>
  `<button type="button" class="icon-button" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}" ${attrs}>${icon(symbol)}</button>`;
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => [...s][0])
    .join("")
    .toUpperCase();
export const avatar = (name: string, index = 0, cls = "") =>
  `<span class="avatar tone-${index % 5} ${cls}" aria-hidden="true">${esc(initials(name))}</span>`;
export const attrId = (id: string) => `data-id="${esc(id)}"`;
