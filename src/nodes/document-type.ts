import { takeOutOfItsParent } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { Node } from "lumeki/src/nodes/node";

export class DocumentType extends Node {
  get textContent() {
    return null;
  }

  set textContent(_) {}

  get ownerDocument() {
    return this[treeOf].document;
  }

  get name() {
    return this[treeOf].page.nameOf(this[rowOf]);
  }

  get publicId() {
    return this[treeOf].page.publicIdOf(this[rowOf]);
  }

  get systemId() {
    return this[treeOf].page.systemIdOf(this[rowOf]);
  }

  remove() {
    takeOutOfItsParent(this);
  }
}
