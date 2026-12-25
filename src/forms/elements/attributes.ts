import { removeAttribute, setAttribute } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import type { Node } from "lumeki/src/nodes/node";

export function written(node: Node, attribute: string) {
  return node[treeOf].page.attributeOf(node[rowOf], attribute) ?? "";
}

export function isWritten(node: Node, attribute: string) {
  return node[treeOf].page.attributeOf(node[rowOf], attribute) !== undefined;
}

export function writeWhether(node: Node, attribute: string, isThere: boolean) {
  if (isThere) setAttribute(node, attribute, "");
  else removeAttribute(node, attribute);
}
