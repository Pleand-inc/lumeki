import {
  elementOfTheId,
  elementsOfTheClasses,
  elementsOfTheTag,
} from "lumeki/src/nodes/elements-inside";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { ParentNode } from "lumeki/src/nodes/parent-node";
import { wordsOf } from "lumeki/src/words";

function firstPartNamed(document: Document, names: string[]) {
  return (
    Array.from(document.documentElement?.children ?? []).find(({ localName }) =>
      names.includes(localName),
    ) ?? null
  );
}

export class Document extends ParentNode {
  get documentElement() {
    return this.firstElementChild;
  }

  get head() {
    return firstPartNamed(this, ["head"]);
  }

  get body() {
    return firstPartNamed(this, ["body", "frameset"]);
  }

  get doctype() {
    const tree = this[treeOf];
    return tree.doctypeOrNull(
      tree.page
        .childrenOf(this[rowOf])
        .find((row) => tree.page.kindOf(row) === "doctype"),
    );
  }

  get title() {
    const { page } = this[treeOf];
    const title = page.firstRowInside(
      this[rowOf],
      (row) => page.kindOf(row) === "html" && page.nameOf(row) === "title",
    );
    return title === undefined ? "" : wordsOf(page.textInside(title)).join(" ");
  }

  getElementById(id: string) {
    return elementOfTheId(this, id);
  }

  getElementsByTagName(name: string) {
    return elementsOfTheTag(this, name);
  }

  getElementsByClassName(names: string) {
    return elementsOfTheClasses(this, names);
  }
}
