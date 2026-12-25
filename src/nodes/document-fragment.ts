import { elementOfTheId } from "lumeki/src/nodes/elements-inside";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { ParentNode } from "lumeki/src/nodes/parent-node";

export class DocumentFragment extends ParentNode {
  get textContent() {
    return this[treeOf].page.textInside(this[rowOf]);
  }

  get ownerDocument() {
    return this[treeOf].document;
  }

  getElementById(id: string) {
    return elementOfTheId(this, id);
  }
}
