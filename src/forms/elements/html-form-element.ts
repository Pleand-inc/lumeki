import {
  isWritten,
  writeWhether,
  written,
} from "lumeki/src/forms/elements/attributes";
import { HTMLElement } from "lumeki/src/forms/elements/html-element";
import { booleanFor, textFor } from "lumeki/src/forms/elements/kinds-of-values";
import {
  namesOf,
  placesOf,
  prototypeThatRefuses,
} from "lumeki/src/forms/elements/refused-names";
import { fieldsOf, formOf, formOfAnOption } from "lumeki/src/forms/owners";
import { resetTheFieldsOf } from "lumeki/src/forms/reset";
import { formPasses } from "lumeki/src/forms/validity";
import { setAttribute } from "lumeki/src/nodes/changes";
import type { Element } from "lumeki/src/nodes/element";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { listOf, prototypesOfTheLists } from "lumeki/src/nodes/lists";
import type { Tree } from "lumeki/src/nodes/tree";
import type { Row } from "lumeki/src/numbers";
import { lowerCased } from "lumeki/src/words";

const methods = ["get", "post", "dialog"] as const;

const encodings = [
  "application/x-www-form-urlencoded",
  "multipart/form-data",
  "text/plain",
] as const;

export class HTMLFormElement extends HTMLElement {
  constructor(tree: Tree, row: Row) {
    super(tree, row);
    const { page } = tree;
    const fields = fieldsOf(page, row);
    if (fields.length > 0)
      Object.setPrototypeOf(
        this,
        prototypeThatRefuses(
          new Set([...placesOf(fields), ...namesOf(page, fields)]),
          { kind: "<form>", prototype: HTMLFormElement.prototype },
        ),
      );
  }

  get elements() {
    const tree = this[treeOf];
    const rows = fieldsOf(tree.page, this[rowOf]);
    return listOf(
      "elements",
      rows.map((row) => tree.elementAt(row)),
      prototypeThatRefuses(namesOf(tree.page, rows), {
        kind: "a list of fields",
        prototype: prototypesOfTheLists.elements,
      }),
    );
  }

  get length() {
    return fieldsOf(this[treeOf].page, this[rowOf]).length;
  }

  get name() {
    return written(this, "name");
  }

  set name(name: string) {
    setAttribute(this, "name", textFor("name of <form>", name));
  }

  get noValidate() {
    return isWritten(this, "novalidate");
  }

  set noValidate(noValidate: boolean) {
    writeWhether(
      this,
      "novalidate",
      booleanFor("noValidate of <form>", noValidate),
    );
  }

  get method() {
    const asked = lowerCased(written(this, "method"));
    return methods.find((method) => method === asked) ?? methods[0];
  }

  set method(method: string) {
    setAttribute(this, "method", textFor("method of <form>", method));
  }

  get enctype() {
    const asked = lowerCased(written(this, "enctype"));
    return encodings.find((encoding) => encoding === asked) ?? encodings[0];
  }

  set enctype(encoding: string) {
    setAttribute(this, "enctype", textFor("enctype of <form>", encoding));
  }

  reset() {
    const page = this[treeOf].toChange();
    resetTheFieldsOf(page, this[rowOf]);
  }

  checkValidity() {
    return formPasses(this[treeOf].page, this[rowOf]);
  }
}

function formAt(element: Element, row: Row | undefined) {
  const found = element[treeOf].elementOrNull(row);
  return found instanceof HTMLFormElement ? found : null;
}

export function formAround(element: Element) {
  return formAt(element, formOf(element[treeOf].page, element[rowOf]));
}

export function formAroundAnOption(option: Element) {
  return formAt(option, formOfAnOption(option[treeOf].page, option[rowOf]));
}
