import { setCharacterData, takeOutOfItsParent } from "lumeki/src/nodes/changes";
import { elementBeside } from "lumeki/src/nodes/elements-around";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { Node } from "lumeki/src/nodes/node";
import type { Tree } from "lumeki/src/nodes/tree";
import type { Row } from "lumeki/src/numbers";

export interface NodeWithData extends Node {
  get textContent(): string;
  set textContent(data: string | null);
}

abstract class NodeOfData extends Node {
  get textContent() {
    return this[treeOf].page.characterDataOf(this[rowOf]);
  }

  set textContent(data) {
    setCharacterData(this, data);
  }
}

function takingNull(
  Class: abstract new (tree: Tree, row: Row) => NodeWithData,
) {
  return Class;
}

const NodeWhoseDataIsSet = takingNull(NodeOfData);

export abstract class CharacterData extends NodeWhoseDataIsSet {
  get data() {
    return this.textContent;
  }

  get ownerDocument() {
    return this[treeOf].document;
  }

  get previousElementSibling() {
    return elementBeside(this, "previousOf");
  }

  get nextElementSibling() {
    return elementBeside(this, "nextOf");
  }

  remove() {
    takeOutOfItsParent(this);
  }
}

export class Text extends CharacterData {}

export class Comment extends CharacterData {}
