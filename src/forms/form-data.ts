import { HTMLFormElement } from "lumeki/src/forms/elements/html-form-element";
import { HTMLInputElement } from "lumeki/src/forms/elements/html-input-element";
import { HTMLButtonElement } from "lumeki/src/forms/elements/other-fields";
import { entriesOf } from "lumeki/src/forms/entries";
import { isASubmitButton } from "lumeki/src/forms/kinds";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";

type Submitter = HTMLButtonElement | HTMLInputElement;

function isAForm(value: unknown) {
  return value instanceof HTMLFormElement;
}

function isAButtonThatSubmits(value: unknown): value is Submitter {
  return (
    (value instanceof HTMLButtonElement || value instanceof HTMLInputElement) &&
    isASubmitButton(value[treeOf].page, value[rowOf])
  );
}

function rowOfTheSubmitter(form: HTMLFormElement, submitter: unknown) {
  if (submitter === undefined || submitter === null) return undefined;
  if (!isAButtonThatSubmits(submitter))
    throw new TypeError("the submitter of a FormData is a submit button");
  if (submitter.form !== form)
    throw new DOMException(
      "the submitter of a FormData is a button of its form",
      "NotFoundError",
    );
  return submitter[rowOf];
}

export class FormData extends globalThis.FormData {
  constructor(form?: HTMLFormElement, submitter?: Submitter | null) {
    super();
    if (form === undefined) return;
    if (!isAForm(form))
      throw new TypeError("a FormData is made of a form that parse gave");
    for (const { name, value } of entriesOf(
      form[treeOf].page,
      form[rowOf],
      rowOfTheSubmitter(form, submitter),
    ))
      this.append(name, value);
  }
}
