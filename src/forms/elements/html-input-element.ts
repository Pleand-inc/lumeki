import { click, isChecked, setChecked } from "lumeki/src/forms/choices";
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
import {
  takesTheValueIntoItsAttribute,
  typeOfAnInput,
} from "lumeki/src/forms/kinds";
import { setValueOfAnInput, valueOfAnInput } from "lumeki/src/forms/values";
import { setAttribute } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";

export class HTMLInputElement extends HTMLElement {
  get value() {
    return valueOfAnInput(this[treeOf].page, this[rowOf]);
  }

  set value(text: string) {
    const wanted = textFor("value of <input>", text);
    const { page } = this[treeOf];
    if (takesTheValueIntoItsAttribute(typeOfAnInput(page, this[rowOf])))
      setAttribute(this, "value", wanted);
    else setValueOfAnInput(page, this[rowOf], wanted);
  }

  get defaultValue() {
    return written(this, "value");
  }

  set defaultValue(text: string) {
    setAttribute(this, "value", textFor("defaultValue of <input>", text));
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

  set defaultChecked(checked: boolean) {
    writeWhether(
      this,
      "checked",
      booleanFor("defaultChecked of <input>", checked),
    );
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

  set name(name: string) {
    setAttribute(this, "name", textFor("name of <input>", name));
  }

  get type() {
    return typeOfAnInput(this[treeOf].page, this[rowOf]);
  }

  set type(type: string) {
    setAttribute(this, "type", textFor("type of <input>", type));
  }

  get disabled() {
    return isWritten(this, "disabled");
  }

  set disabled(disabled: boolean) {
    writeWhether(this, "disabled", booleanFor("disabled of <input>", disabled));
  }

  get required() {
    return isWritten(this, "required");
  }

  set required(required: boolean) {
    writeWhether(this, "required", booleanFor("required of <input>", required));
  }

  get readOnly() {
    return isWritten(this, "readonly");
  }

  set readOnly(readOnly: boolean) {
    writeWhether(this, "readonly", booleanFor("readOnly of <input>", readOnly));
  }

  get multiple() {
    return isWritten(this, "multiple");
  }

  set multiple(multiple: boolean) {
    writeWhether(this, "multiple", booleanFor("multiple of <input>", multiple));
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
