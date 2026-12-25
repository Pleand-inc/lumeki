import { isWritten, written } from "lumeki/src/forms/elements/attributes";
import {
  isTheFieldChecked,
  theFieldPasses,
  validityOfTheField,
} from "lumeki/src/forms/elements/checks";
import { HTMLElement } from "lumeki/src/forms/elements/html-element";
import { formAround } from "lumeki/src/forms/elements/html-form-element";
import { textFor } from "lumeki/src/forms/elements/kinds-of-values";
import {
  setValueOfATextArea,
  textsOfATextArea,
  valueOfATextArea,
} from "lumeki/src/forms/values";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";

export class HTMLTextAreaElement extends HTMLElement {
  get value() {
    return valueOfATextArea(this[treeOf].page, this[rowOf]);
  }

  set value(text: string) {
    setValueOfATextArea(
      this[treeOf].page,
      this[rowOf],
      textFor("value of <textarea>", text),
    );
  }

  get defaultValue() {
    return textsOfATextArea(this[treeOf].page, this[rowOf]);
  }

  get form() {
    return formAround(this);
  }

  get name() {
    return written(this, "name");
  }

  get type() {
    return "textarea" as const;
  }

  get disabled() {
    return isWritten(this, "disabled");
  }

  get required() {
    return isWritten(this, "required");
  }

  get readOnly() {
    return isWritten(this, "readonly");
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
