import type { ElementOf } from "lumeki/src/forms/elements/classes-of-the-tags";
import { isTag } from "lumeki/src/forms/kinds";
import {
  elementMadeIn,
  htmlElementMadeIn,
  textMadeIn,
} from "lumeki/src/nodes/changes";
import type { Element } from "lumeki/src/nodes/element";
import {
  elementOfTheId,
  elementsOfTheClasses,
  elementsOfTheTag,
} from "lumeki/src/nodes/elements-inside";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { ParentNode } from "lumeki/src/nodes/parent-node";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import { lowerCased, wordsOf } from "lumeki/src/words";

function partOfTheDocument<Part>(part: Part | null | undefined, name: string) {
  if (part === null || part === undefined)
    throw new TypeError(`this document holds no ${name}: it was taken out`);
  return part;
}

function rowOfTheFirstElement(page: Page, document: Row) {
  return page.childrenOf(document).find((row) => page.isElement(row));
}

function partOfTheHtml(document: Document, name: string, tags: string[]) {
  const tree = document[treeOf];
  const { page } = tree;
  const root = rowOfTheFirstElement(page, document[rowOf]);
  const inside =
    root !== undefined && isTag(page, root, "html")
      ? page.childrenOf(root)
      : [];
  return partOfTheDocument(
    tree.elementOrNull(
      inside.find((row) => tags.some((tag) => isTag(page, row, tag))),
    ),
    name,
  );
}

function rowOfTheTitle(page: Page, document: Row) {
  const root = rowOfTheFirstElement(page, document);
  return root !== undefined &&
    page.kindOf(root) === "svg" &&
    page.nameOf(root) === "svg"
    ? page
        .childrenOf(root)
        .find(
          (row) => page.kindOf(row) === "svg" && page.nameOf(row) === "title",
        )
    : page.firstRowInside(
        document,
        (row) => page.kindOf(row) === "html" && page.nameOf(row) === "title",
      );
}

function isOfTheTag<Tag extends string>(
  element: Element,
  tag: Tag,
): element is ElementOf<Tag> {
  return element.localName === lowerCased(tag);
}

export class Document extends ParentNode {
  get textContent() {
    return null;
  }

  set textContent(_) {}

  get ownerDocument() {
    return null;
  }

  get documentElement() {
    return partOfTheDocument(this.firstElementChild, "documentElement");
  }

  get head() {
    return partOfTheHtml(this, "head", ["head"]);
  }

  get body() {
    return partOfTheHtml(this, "body", ["body", "frameset"]);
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
    const title = rowOfTheTitle(page, this[rowOf]);
    const texts =
      title === undefined
        ? []
        : page.childrenOf(title).filter((row) => page.kindOf(row) === "text");
    return wordsOf(texts.map((row) => page.characterDataOf(row)).join("")).join(
      " ",
    );
  }

  createElement<Tag extends string>(name: Tag) {
    const made = htmlElementMadeIn(this, name);
    if (!isOfTheTag(made, name))
      throw new TypeError(`an element of the tag ${name} was not made`);
    return made;
  }

  createElementNS(namespace: string | null, name: string) {
    return elementMadeIn(this, namespace, name);
  }

  createTextNode(data: string) {
    return textMadeIn(this, data);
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
