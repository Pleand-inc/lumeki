import {
  removeAttribute,
  setAttribute,
  setHtmlInside,
  takeOutOfItsParent,
} from "lumeki/src/nodes/changes";
import { datasetOf } from "lumeki/src/nodes/dataset";
import { elementBeside } from "lumeki/src/nodes/elements-around";
import {
  elementsOfTheClasses,
  elementsOfTheTag,
} from "lumeki/src/nodes/elements-inside";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { Attr, classesIn, listOf } from "lumeki/src/nodes/lists";
import { nameOfAnAttribute, namespaceOf } from "lumeki/src/nodes/names";
import { ParentWhoseTextIsSet } from "lumeki/src/nodes/parent-with-a-text";
import { readSelector } from "lumeki/src/selectors/read-selector";
import { Serializer } from "lumeki/src/serialize";

function attributeOf(element: Element, name: string) {
  return element[treeOf].page.attributeOf(
    element[rowOf],
    nameOfAnAttribute(element, name),
  );
}

export class Element extends ParentWhoseTextIsSet {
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
    return namespaceOf(this[treeOf].page.kindOf(this[rowOf]));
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

  setAttribute(name: string, value: string) {
    setAttribute(this, name, value);
  }

  removeAttribute(name: string) {
    removeAttribute(this, name);
  }

  remove() {
    takeOutOfItsParent(this);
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

  set innerHTML(html: string) {
    setHtmlInside(this, html);
  }

  get outerHTML() {
    return new Serializer(this[treeOf].page, "of the page").htmlOf(this[rowOf]);
  }
}
