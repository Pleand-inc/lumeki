import { setTextInside } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { ParentNode } from "lumeki/src/nodes/parent-node";
import type { Tree } from "lumeki/src/nodes/tree";
import type { Row } from "lumeki/src/numbers";

export interface ParentWithAText extends ParentNode {
  get textContent(): string;
  set textContent(text: string | null);
}

abstract class ParentOfTexts extends ParentNode {
  get textContent() {
    return this[treeOf].page.textInside(this[rowOf]);
  }

  set textContent(text) {
    setTextInside(this, text);
  }
}

function takingNull(
  Class: abstract new (tree: Tree, row: Row) => ParentWithAText,
) {
  return Class;
}

export const ParentWhoseTextIsSet = takingNull(ParentOfTexts);
