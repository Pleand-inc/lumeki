import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { listOf } from "lumeki/src/nodes/lists";
import { Node } from "lumeki/src/nodes/node";
import type { Row } from "lumeki/src/numbers";
import type { Asked } from "lumeki/src/selectors/asked";
import { readSelector } from "lumeki/src/selectors/read-selector";

export abstract class ParentNode extends Node {
  get #rowsOfTheChildren() {
    const { page } = this[treeOf];
    return page.childrenOf(this[rowOf]).filter((row) => page.isElement(row));
  }

  get children() {
    return listOf(
      "children",
      this.#rowsOfTheChildren.map((row) => this[treeOf].elementAt(row)),
    );
  }

  get childElementCount() {
    return this.#rowsOfTheChildren.length;
  }

  get firstElementChild() {
    return this[treeOf].elementOrNull(this.#rowsOfTheChildren.at(0));
  }

  get lastElementChild() {
    return this[treeOf].elementOrNull(this.#rowsOfTheChildren.at(-1));
  }

  #matching(selector: string) {
    const { page } = this[treeOf];
    const holds = readSelector(selector);
    const asked = { page, scope: scopeOf(this) } satisfies Asked;
    return (row: Row) => page.isElement(row) && holds(row, asked);
  }

  querySelector(selector: string) {
    const tree = this[treeOf];
    return tree.elementOrNull(
      tree.page.firstRowInside(this[rowOf], this.#matching(selector)),
    );
  }

  querySelectorAll(selector: string) {
    const tree = this[treeOf];
    return listOf(
      "found",
      tree.page
        .rowsInside(this[rowOf], this.#matching(selector))
        .map((row) => tree.elementAt(row)),
    );
  }
}

function scopeOf(node: Node) {
  const { page } = node[treeOf];
  const row = node[rowOf];
  return page.kindOf(row) === "document"
    ? (page.childrenOf(row).find((child) => page.isElement(child)) ?? row)
    : row;
}
