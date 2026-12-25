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
import { HTMLOptionElement } from "lumeki/src/forms/elements/html-option-element";
import {
  booleanFor,
  numberFor,
  textFor,
} from "lumeki/src/forms/elements/kinds-of-values";
import {
  linesThatAMemberGives,
  linesThatAMemberWrites,
} from "lumeki/src/forms/numbers-of-lines";
import {
  optionsOf,
  selectedIn,
  selectOnly,
  valueOfAnOption,
} from "lumeki/src/forms/options";
import { setAttribute } from "lumeki/src/nodes/changes";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { listOf, type PlaceInAList } from "lumeki/src/nodes/lists";

export class HTMLSelectElement extends HTMLElement {
  get options() {
    const tree = this[treeOf];
    return listOf(
      "options",
      optionsOf(tree.page, this[rowOf])
        .map((row) => tree.elementAt(row))
        .filter((option) => option instanceof HTMLOptionElement),
    );
  }

  get value() {
    const { page } = this[treeOf];
    const first = selectedIn(page, this[rowOf]).at(0);
    return first === undefined ? "" : valueOfAnOption(page, first);
  }

  set value(text: string) {
    const { page } = this[treeOf];
    const wanted = textFor("value of <select>", text);
    selectOnly(
      page,
      this[rowOf],
      optionsOf(page, this[rowOf]).find(
        (option) => valueOfAnOption(page, option) === wanted,
      ),
    );
  }

  get selectedIndex() {
    const { page } = this[treeOf];
    const first = selectedIn(page, this[rowOf]).at(0);
    return first === undefined
      ? -1
      : optionsOf(page, this[rowOf]).indexOf(first);
  }

  set selectedIndex(place: PlaceInAList) {
    const { page } = this[treeOf];
    const wanted = numberFor("selectedIndex of <select>", place);
    selectOnly(
      page,
      this[rowOf],
      optionsOf(page, this[rowOf]).find((_, index) => index === wanted),
    );
  }

  override remove(place?: PlaceInAList) {
    if (place === undefined) {
      super.remove();
      return;
    }
    const wanted = numberFor("remove of <select>", place);
    Array.from(this.options)
      .find((_, index) => index === wanted)
      ?.remove();
  }

  get form() {
    return formAround(this);
  }

  get name() {
    return written(this, "name");
  }

  set name(name: string) {
    setAttribute(this, "name", textFor("name of <select>", name));
  }

  get type() {
    return isWritten(this, "multiple")
      ? ("select-multiple" as const)
      : ("select-one" as const);
  }

  get disabled() {
    return isWritten(this, "disabled");
  }

  set disabled(disabled: boolean) {
    writeWhether(
      this,
      "disabled",
      booleanFor("disabled of <select>", disabled),
    );
  }

  get required() {
    return isWritten(this, "required");
  }

  set required(required: boolean) {
    writeWhether(
      this,
      "required",
      booleanFor("required of <select>", required),
    );
  }

  get multiple() {
    return isWritten(this, "multiple");
  }

  set multiple(multiple: boolean) {
    writeWhether(
      this,
      "multiple",
      booleanFor("multiple of <select>", multiple),
    );
  }

  get size() {
    return linesThatAMemberGives(written(this, "size"));
  }

  set size(lines) {
    const given = numberFor("size of <select>", lines);
    setAttribute(this, "size", String(linesThatAMemberWrites(given)));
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
