import { datasetOf } from "lumeki/src/nodes/dataset";
import { elementBeside } from "lumeki/src/nodes/elements-around";
import {
  elementsOfTheClasses,
  elementsOfTheTag,
} from "lumeki/src/nodes/elements-inside";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { Attr, classesIn, listOf } from "lumeki/src/nodes/lists";
import { ParentNode } from "lumeki/src/nodes/parent-node";
import { readSelector } from "lumeki/src/selectors/read-selector";
import { Serializer } from "lumeki/src/serialize";
import { lowerCased } from "lumeki/src/words";

const namespaces = new Map([
  ["html", "http://www.w3.org/1999/xhtml"],
  ["svg", "http://www.w3.org/2000/svg"],
  ["mathml", "http://www.w3.org/1998/Math/MathML"],
]);

function attributeOf(element: Element, name: string) {
  const { page } = element[treeOf];
  const row = element[rowOf];
  return page.attributeOf(
    row,
    page.kindOf(row) === "html" ? lowerCased(name) : name,
  );
}

export class Element extends ParentNode {
  get textContent() {
    return this[treeOf].page.textInside(this[rowOf]);
  }

  get ownerDocument() {
    return this[treeOf].document;
  }

  get tagName() {
    return this.nodeName;
  }

  get localName() {
    return this[treeOf].page.nameOf(this[rowOf]);
  }

  get namespaceURI() {
    return namespaces.get(this[treeOf].page.kindOf(this[rowOf])) ?? null;
  }

  get shadowRoot() {
    return null;
  }

  get id() {
    return attributeOf(this, "id") ?? "";
  }

  get className() {
    return attributeOf(this, "class") ?? "";
  }

  get classList() {
    return classesIn(this.className);
  }

  get dataset() {
    return datasetOf(this[treeOf].page.attributesOf(this[rowOf]));
  }

  get attributes() {
    return listOf(
      "attributes",
      this[treeOf].page
        .attributesOf(this[rowOf])
        .map(({ name, value }) => new Attr(name, value)),
    );
  }

  getAttribute(name: string) {
    return attributeOf(this, name) ?? null;
  }

  hasAttribute(name: string) {
    return attributeOf(this, name) !== undefined;
  }

  getAttributeNames() {
    return this[treeOf].page.attributesOf(this[rowOf]).map(({ name }) => name);
  }

  get previousElementSibling() {
    return elementBeside(this, "previousOf");
  }

  get nextElementSibling() {
    return elementBeside(this, "nextOf");
  }

  getElementsByTagName(name: string) {
    return elementsOfTheTag(this, name);
  }

  getElementsByClassName(names: string) {
    return elementsOfTheClasses(this, names);
  }

  matches(selector: string) {
    const row = this[rowOf];
    return readSelector(selector)(row, {
      page: this[treeOf].page,
      scope: row,
    });
  }

  closest(selector: string) {
    const holds = readSelector(selector);
    const tree = this[treeOf];
    const { page } = tree;
    const scope = this[rowOf];
    return tree.elementOrNull(
      page.elementsFrom(scope).find((row) => holds(row, { page, scope })),
    );
  }

  get innerHTML() {
    return new Serializer(this[treeOf].page, "of the page").htmlInside(
      this[rowOf],
    );
  }

  get outerHTML() {
    return new Serializer(this[treeOf].page, "of the page").htmlOf(this[rowOf]);
  }
}
