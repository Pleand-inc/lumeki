import type { Document, Element } from "lumeki";

export function madeIn<Tag extends string>(
  document: Document,
  tag: Tag,
  attributes: Record<string, string> = {},
) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  return element;
}

export function radioMadeIn(
  document: Document,
  attributes: Record<string, string> = {},
) {
  return madeIn(document, "input", { type: "radio", name: "r", ...attributes });
}

export function putBefore(there: Element, made: Element) {
  there.parentNode?.insertBefore(made, there);
}
