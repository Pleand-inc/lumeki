import { elementBeside } from "lumeki/src/nodes/elements-around";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { Node } from "lumeki/src/nodes/node";

export abstract class CharacterData extends Node {
  get data() {
    return this[treeOf].page.characterDataOf(this[rowOf]);
  }

  get textContent() {
    return this.data;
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
}

export class Text extends CharacterData {}

export class Comment extends CharacterData {}
