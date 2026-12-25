import {
  elementOfTheId,
  elementsOfTheClasses,
  elementsOfTheTag,
} from "lumeki/src/nodes/elements-inside";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { ParentNode } from "lumeki/src/nodes/parent-node";
import { wordsOf } from "lumeki/src/words";

function partOfEachPage<Part>(part: Part | null | undefined, name: string) {
  if (part === null || part === undefined)
    throw new TypeError(
      `each page has ${name}, and the rows of this one hold none`,
    );
  return part;
}

function partNamed(document: Document, names: string[]) {
  return partOfEachPage(
    Array.from(document.documentElement.children).find(({ localName }) =>
      names.includes(localName),
    ),
    names.join(" or "),
  );
}

export class Document extends ParentNode {
  get textContent() {
    return null;
  }

  get ownerDocument() {
    return null;
  }

  get documentElement() {
    return partOfEachPage(this.firstElementChild, "html");
  }

  get head() {
    return partNamed(this, ["head"]);
  }

  get body() {
    return partNamed(this, ["body", "frameset"]);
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
