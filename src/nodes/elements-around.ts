import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import type { Node } from "lumeki/src/nodes/node";
import type { Siblings } from "lumeki/src/selectors/place-tests";

export function elementBeside(node: Node, toward: Siblings["toward"]) {
  const tree = node[treeOf];
  let beside = tree.page[toward](node[rowOf]);
  while (beside !== undefined && !tree.page.isElement(beside))
    beside = tree.page[toward](beside);
  return tree.elementOrNull(beside);
}
