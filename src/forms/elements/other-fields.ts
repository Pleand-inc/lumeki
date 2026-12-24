import { isWritten, written } from "lumeki/src/forms/elements/attributes";
import {
  isTheFieldChecked,
  theFieldPasses,
  validityOfTheField,
} from "lumeki/src/forms/elements/checks";
import { HTMLElement } from "lumeki/src/forms/elements/html-element";
import { formAround } from "lumeki/src/forms/elements/html-form-element";
import { typeOfAButton } from "lumeki/src/forms/kinds";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";

export class HTMLButtonElement extends HTMLElement {
  get value() {
    return written(this, "value");
  }

  get form() {
    return formAround(this);
  }

  get name() {
    return written(this, "name");
  }

  get type() {
    return typeOfAButton(this[treeOf].page, this[rowOf]);
  }

  get disabled() {
    return isWritten(this, "disabled");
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

  get disabled() {
    return isWritten(this, "disabled");
  }
}

export class HTMLOptGroupElement extends HTMLElement {
  get disabled() {
    return isWritten(this, "disabled");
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
