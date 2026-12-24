import { elementOfTheId } from "lumeki/src/nodes/elements-inside";
import { ParentNode } from "lumeki/src/nodes/parent-node";

export class DocumentFragment extends ParentNode {
  getElementById(id: string) {
    return elementOfTheId(this, id);
  }
}
