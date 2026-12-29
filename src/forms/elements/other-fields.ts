import {
  isWritten,
  writeWhether,
  written,
} from "lumeki/src/forms/elements/attributes";
import {
  isTheFieldChecked,
  theFieldPasses,
  validityOfTheField,
} from "lumeki/src/forms/elements/checks";
import { HTMLElement } from "lumeki/src/forms/elements/html-element";
import { formAround } from "lumeki/src/forms/elements/html-form-element";
import { booleanFor, textFor } from "lumeki/src/forms/elements/kinds-of-values";
import { typeOfAButton } from "lumeki/src/forms/kinds";
import { setAttribute } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";

export class HTMLButtonElement extends HTMLElement {
  get value() {
    return written(this, "value");
  }

  set value(text: string) {
    setAttribute(this, "value", textFor("value of <button>", text));
  }

  get form() {
    return formAround(this);
  }

  get name() {
    return written(this, "name");
  }

  set name(name: string) {
    setAttribute(this, "name", textFor("name of <button>", name));
  }

  get type() {
    return typeOfAButton(this[treeOf].page, this[rowOf]);
  }

  set type(type: string) {
    setAttribute(this, "type", textFor("type of <button>", type));
  }

  get disabled() {
    return isWritten(this, "disabled");
  }

  set disabled(disabled: boolean) {
    writeWhether(
      this,
      "disabled",
      booleanFor("disabled of <button>", disabled),
    );
  }

  get validity() {
    return validityOfTheField(this);
  }

  get willValidate() {
    return isTheFieldChecked(this);
  }

  checkValidity() {
    return theFieldPasses(this);
  }
}

export class HTMLFieldSetElement extends HTMLElement {
  get form() {
    return formAround(this);
  }

  get name() {
    return written(this, "name");
  }

  set name(name: string) {
    setAttribute(this, "name", textFor("name of <fieldset>", name));
  }

  get disabled() {
    return isWritten(this, "disabled");
  }

  set disabled(disabled: boolean) {
    writeWhether(
      this,
      "disabled",
      booleanFor("disabled of <fieldset>", disabled),
    );
  }
}

export class HTMLOptGroupElement extends HTMLElement {
  get disabled() {
    return isWritten(this, "disabled");
  }

  set disabled(disabled: boolean) {
    writeWhether(
      this,
      "disabled",
      booleanFor("disabled of <optgroup>", disabled),
    );
  }
}

export class HTMLOutputElement extends HTMLElement {
  get form() {
    return formAround(this);
  }
}

export class HTMLObjectElement extends HTMLElement {
  get form() {
    return formAround(this);
  }
}

export class HTMLTemplateElement extends HTMLElement {
  get content() {
    return this[treeOf].contentOf(this[rowOf]);
  }
}
