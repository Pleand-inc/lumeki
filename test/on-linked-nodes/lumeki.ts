import { parse as parseAsATable } from "lumeki/src/lumeki";

export * from "lumeki/src/lumeki";

export function parse(html: string) {
  const document = parseAsATable(html);
  document.createTextNode("");
  return document;
}
