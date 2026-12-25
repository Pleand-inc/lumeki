import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import type { KindOfAnElement } from "lumeki/src/nodes/members";
import type { Node } from "lumeki/src/nodes/node";
import type { KindOfARow } from "lumeki/src/page";
import { lowerCased } from "lumeki/src/words";

const namespaces = [
  { kind: "html", namespace: "http://www.w3.org/1999/xhtml" },
  { kind: "svg", namespace: "http://www.w3.org/2000/svg" },
  { kind: "mathml", namespace: "http://www.w3.org/1998/Math/MathML" },
] as const satisfies readonly { kind: KindOfAnElement; namespace: string }[];

export function namespaceOf(kind: KindOfARow) {
  return namespaces.find((each) => each.kind === kind)?.namespace ?? null;
}

export function kindOfTheNamespace(namespace: string | null) {
  return namespaces.find((each) => each.namespace === namespace)?.kind;
}

export function nameOfAnAttribute(element: Node, name: string) {
  return element[treeOf].page.kindOf(element[rowOf]) === "html"
    ? lowerCased(name)
    : name;
}
