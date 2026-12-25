import { isWritten, writeWhether } from "lumeki/src/forms/elements/attributes";
import { HTMLElement } from "lumeki/src/forms/elements/html-element";
import { formAroundAnOption } from "lumeki/src/forms/elements/html-form-element";
import { booleanFor, textFor } from "lumeki/src/forms/elements/kinds-of-values";
import { putOneTextInside } from "lumeki/src/forms/elements/one-text-inside";
import {
  isSelected,
  optionsOf,
  selectOf,
  setSelected,
  textOfAnOption,
  valueOfAnOption,
} from "lumeki/src/forms/options";
import { setAttribute } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";

export class HTMLOptionElement extends HTMLElement {
  get selected() {
    return isSelected(this[treeOf].page, this[rowOf]);
  }

  set selected(selected: boolean) {
    setSelected(
      this[treeOf].page,
      this[rowOf],
      booleanFor("selected of <option>", selected),
    );
  }

  get defaultSelected() {
    return isWritten(this, "selected");
  }

  set defaultSelected(selected: boolean) {
    writeWhether(
      this,
      "selected",
      booleanFor("defaultSelected of <option>", selected),
    );
  }

  get value() {
    return valueOfAnOption(this[treeOf].page, this[rowOf]);
  }

  set value(text: string) {
    setAttribute(this, "value", textFor("value of <option>", text));
  }

  get text() {
    return textOfAnOption(this[treeOf].page, this[rowOf]);
  }

  set text(text: string) {
    putOneTextInside(this, textFor("text of <option>", text));
  }

  get index() {
    const { page } = this[treeOf];
    const select = selectOf(page, this[rowOf]);
    return select === undefined
      ? 0
      : optionsOf(page, select).indexOf(this[rowOf]);
  }

  get form() {
    return formAroundAnOption(this);
  }

  get disabled() {
    return isWritten(this, "disabled");
  }

  set disabled(disabled: boolean) {
    writeWhether(
      this,
      "disabled",
      booleanFor("disabled of <option>", disabled),
    );
  }
}
