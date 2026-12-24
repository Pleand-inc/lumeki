import { isWritten } from "lumeki/src/forms/elements/attributes";
import { HTMLElement } from "lumeki/src/forms/elements/html-element";
import { formAroundAnOption } from "lumeki/src/forms/elements/html-form-element";
import { booleanFor } from "lumeki/src/forms/elements/kinds-of-values";
import {
  isSelected,
  optionsOf,
  setSelected,
  textOfAnOption,
  valueOfAnOption,
} from "lumeki/src/forms/options";
import { selectAround } from "lumeki/src/forms/owners";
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

  get value() {
    return valueOfAnOption(this[treeOf].page, this[rowOf]);
  }

  get text() {
    return textOfAnOption(this[treeOf].page, this[rowOf]);
  }

  get index() {
    const { page } = this[treeOf];
    const select = selectAround(page, this[rowOf]);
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
}
