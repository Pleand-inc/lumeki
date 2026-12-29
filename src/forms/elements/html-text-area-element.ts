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
import {
  booleanFor,
  numberFor,
  textFor,
} from "lumeki/src/forms/elements/kinds-of-values";
import { putOneTextInside } from "lumeki/src/forms/elements/one-text-inside";
import {
  linesThatAMemberGives,
  linesThatAMemberWrites,
} from "lumeki/src/forms/numbers-of-lines";
import {
  setValueOfATextArea,
  textsOfATextArea,
  valueOfATextArea,
} from "lumeki/src/forms/values";
import { setAttribute } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";

const rowsInPlaceOfNone = 2;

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

  set defaultValue(text: string) {
    putOneTextInside(this, textFor("defaultValue of <textarea>", text));
  }

  get form() {
    return formAround(this);
  }

  get name() {
    return written(this, "name");
  }

  set name(name: string) {
    setAttribute(this, "name", textFor("name of <textarea>", name));
  }

  get type() {
    return "textarea" as const;
  }

  get disabled() {
    return isWritten(this, "disabled");
  }

  set disabled(disabled: boolean) {
    writeWhether(
      this,
      "disabled",
      booleanFor("disabled of <textarea>", disabled),
    );
  }

  get required() {
    return isWritten(this, "required");
  }

  set required(required: boolean) {
    writeWhether(
      this,
      "required",
      booleanFor("required of <textarea>", required),
    );
  }

  get readOnly() {
    return isWritten(this, "readonly");
  }

  set readOnly(readOnly: boolean) {
    writeWhether(
      this,
      "readonly",
      booleanFor("readOnly of <textarea>", readOnly),
    );
  }

  get rows() {
    return linesThatAMemberGives(written(this, "rows")) || rowsInPlaceOfNone;
  }

  set rows(lines) {
    const given = numberFor("rows of <textarea>", lines);
    setAttribute(
      this,
      "rows",
      String(linesThatAMemberWrites(given) || rowsInPlaceOfNone),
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
