import { elementOfTheId } from "lumeki/src/nodes/elements-inside";
import { treeOf } from "lumeki/src/nodes/keys";
import { ParentWhoseTextIsSet } from "lumeki/src/nodes/parent-with-a-text";

export class DocumentFragment extends ParentWhoseTextIsSet {
  get ownerDocument() {
    return this[treeOf].document;
  }

  getElementById(id: string) {
    return elementOfTheId(this, id);
  }
}
