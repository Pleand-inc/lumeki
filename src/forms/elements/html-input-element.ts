import { click, isChecked, setChecked } from "lumeki/src/forms/choices";
import { isWritten, written } from "lumeki/src/forms/elements/attributes";
import {
  isTheFieldChecked,
  theFieldPasses,
  validityOfTheField,
} from "lumeki/src/forms/elements/checks";
import { HTMLElement } from "lumeki/src/forms/elements/html-element";
import { formAround } from "lumeki/src/forms/elements/html-form-element";
import { booleanFor, textFor } from "lumeki/src/forms/elements/kinds-of-values";
import { typeOfAnInput } from "lumeki/src/forms/kinds";
import { setValueOfAnInput, valueOfAnInput } from "lumeki/src/forms/values";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";

export class HTMLInputElement extends HTMLElement {
  get value() {
    return valueOfAnInput(this[treeOf].page, this[rowOf]);
  }

  set value(text: string) {
    setValueOfAnInput(
      this[treeOf].page,
      this[rowOf],
      textFor("value of <input>", text),
    );
  }

  get defaultValue() {
    return written(this, "value");
  }

  get checked() {
    return isChecked(this[treeOf].page, this[rowOf]);
  }

  set checked(checked: boolean) {
    setChecked(
      this[treeOf].page,
      this[rowOf],
      booleanFor("checked of <input>", checked),
    );
  }

  get defaultChecked() {
    return isWritten(this, "checked");
  }

  click() {
    click(this[treeOf].page, this[rowOf]);
  }

  get form() {
    return formAround(this);
  }

  get name() {
    return written(this, "name");
  }

  get type() {
    return typeOfAnInput(this[treeOf].page, this[rowOf]);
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

  get multiple() {
    return isWritten(this, "multiple");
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
