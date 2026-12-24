import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import type { Node } from "lumeki/src/nodes/node";

export function written(node: Node, attribute: string) {
  return node[treeOf].page.attributeOf(node[rowOf], attribute) ?? "";
}

export function isWritten(node: Node, attribute: string) {
  return node[treeOf].page.attributeOf(node[rowOf], attribute) !== undefined;
}
