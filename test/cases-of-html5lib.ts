import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const folder = join(import.meta.dirname, "html5lib-tests", "tree-construction");

const sections =
  /^#(data|errors|new-errors|document-fragment|script-off|script-on|document)\n/gmu;

function sectionsOf(written: string) {
  const heads = [...written.matchAll(sections)];
  return new Map(
    heads.map((head, place) => [
      head[1],
      written.slice(head.index + head[0].length, heads[place + 1]?.index),
    ]),
  );
}

function casesIn(file: string) {
  const written = readFileSync(join(folder, file), "utf8");
  return `\n${written}`
    .split(/\n(?=#data\n)/u)
    .slice(1)
    .map((each, place) => {
      const found = sectionsOf(`${each}\n`);
      return {
        name: `${file} ${String(place + 1)}` as const,
        html: (found.get("data") ?? "").replace(/\n$/u, ""),
        tree: (found.get("document") ?? "").replace(/\n+$/u, ""),
        contextOfAFragment: found.get("document-fragment")?.trim(),
        isForScripting: found.has("script-on"),
      };
    });
}

function casesWithoutScripting() {
  return readdirSync(folder)
    .filter((file) => file.endsWith(".dat"))
    .toSorted()
    .flatMap(casesIn)
    .filter((each) => !each.isForScripting);
}

export function casesOfWholeDocuments() {
  return casesWithoutScripting().filter(
    ({ contextOfAFragment }) => contextOfAFragment === undefined,
  );
}

export function casesOfFragments() {
  return casesWithoutScripting().flatMap(
    ({ name, html, tree, contextOfAFragment }) =>
      contextOfAFragment === undefined
        ? []
        : [{ name, html, tree, context: contextOfAFragment }],
  );
}
