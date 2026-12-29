import type { Document, Element, Node } from "lumeki";

export type AnyNode = Node | globalThis.Node;

interface Parent<Child> {
  childNodes: Iterable<Child>;
}

export function everyNodeIn<Each extends Parent<Each>>(root: Each) {
  const nodes = [root];
  for (const node of nodes) nodes.push(...node.childNodes);
  return nodes;
}

const relationsOfANode = [
  "parentNode",
  "parentElement",
  "firstChild",
  "lastChild",
  "previousSibling",
  "nextSibling",
] as const;

export function relationsIn(document: Document | globalThis.Document) {
  const nodes = everyNodeIn<AnyNode>(document);
  const elements = Array.from<Element | globalThis.Element>(
    document.querySelectorAll("*"),
  );
  const places = new Map<unknown, unknown>(
    nodes.map((node, place) => [node, place]),
  );
  const placeOf = (node: AnyNode | null) => places.get(node) ?? null;
  return {
    nodes: nodes.map((node) => [
      node.nodeName,
      node.hasChildNodes(),
      ...relationsOfANode.map((name) => placeOf(node[name])),
    ]),
    parents: [document, ...elements].map((parent) => [
      parent.childElementCount,
      Array.from<AnyNode, unknown>(parent.children, placeOf),
      placeOf(parent.firstElementChild),
      placeOf(parent.lastElementChild),
    ]),
    elements: elements.map((element) => [
      placeOf(element.previousElementSibling),
      placeOf(element.nextElementSibling),
    ]),
  };
}

export interface Placed<Other> {
  contains: (other: Other) => unknown;
  compareDocumentPosition: (other: Other) => unknown;
}

export function answersFor<Each extends Placed<Each>>(nodes: Each[]) {
  return nodes.flatMap((one) =>
    nodes.map((other) => [
      one.contains(other),
      one.compareDocumentPosition(other),
    ]),
  );
}
