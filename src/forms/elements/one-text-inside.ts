import { setTextInside } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import type { Node } from "lumeki/src/nodes/node";

function holdsOneTextWith(node: Node, data: string) {
  const { page } = node[treeOf];
  const children = page.childrenOf(node[rowOf]);
  return (
    children.length === 1 &&
    page.kindOf(children[0]) === "text" &&
    page.characterDataOf(children[0]) === data
  );
}

export function putOneTextInside(node: Node, data: string) {
  if (data === "" || !holdsOneTextWith(node, data)) setTextInside(node, data);
}
