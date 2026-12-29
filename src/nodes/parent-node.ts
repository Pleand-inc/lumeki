import { append, textMadeIn } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { listOf } from "lumeki/src/nodes/lists";
import { Node } from "lumeki/src/nodes/node";
import type { Row } from "lumeki/src/numbers";
import type { Asked } from "lumeki/src/selectors/asked";
import { readSelector } from "lumeki/src/selectors/read-selector";

function rowsOfTheElementsIn(node: Node) {
  const { page } = node[treeOf];
  return page.childrenOf(node[rowOf]).filter((row) => page.isElement(row));
}

function scopeOf(node: Node) {
  const { page } = node[treeOf];
  const row = node[rowOf];
  return page.kindOf(row) === "document"
    ? (page.childrenOf(row).find((child) => page.isElement(child)) ?? row)
    : row;
}

function matching(node: Node, selector: string) {
  const { page } = node[treeOf];
  const holds = readSelector(selector);
  const asked = { page, scope: scopeOf(node) } satisfies Asked;
  return (row: Row) => page.isElement(row) && holds(row, asked);
}

export abstract class ParentNode extends Node {
  get children() {
    return listOf(
      "children",
      rowsOfTheElementsIn(this).map((row) => this[treeOf].elementAt(row)),
    );
  }

  get childElementCount() {
    return rowsOfTheElementsIn(this).length;
  }

  get firstElementChild() {
    return this[treeOf].elementOrNull(rowsOfTheElementsIn(this).at(0));
  }

  get lastElementChild() {
    return this[treeOf].elementOrNull(rowsOfTheElementsIn(this).at(-1));
  }

  append(...given: (Node | string)[]) {
    append(
      this,
      given.map((each) => (Node.isNode(each) ? each : textMadeIn(this, each))),
    );
  }

  querySelector(selector: string) {
    const tree = this[treeOf];
    return tree.elementOrNull(
      tree.page.firstRowInside(this[rowOf], matching(this, selector)),
    );
  }

  querySelectorAll(selector: string) {
    const tree = this[treeOf];
    return listOf(
      "found",
      tree.page
        .rowsInside(this[rowOf], matching(this, selector))
        .map((row) => tree.elementAt(row)),
    );
  }
}
