import { HTMLFormElement } from "lumeki/src/forms/elements/html-form-element";
import { HTMLInputElement } from "lumeki/src/forms/elements/html-input-element";
import { HTMLOptionElement } from "lumeki/src/forms/elements/html-option-element";
import { HTMLSelectElement } from "lumeki/src/forms/elements/html-select-element";
import { HTMLTextAreaElement } from "lumeki/src/forms/elements/html-text-area-element";
import {
  HTMLButtonElement,
  HTMLFieldSetElement,
  HTMLObjectElement,
  HTMLOptGroupElement,
  HTMLOutputElement,
  HTMLTemplateElement,
} from "lumeki/src/forms/elements/other-fields";
import { classOf, holdAs } from "lumeki/src/nodes/classes";

export const classesWithMembersOfTheirOwn = {
  HTMLButtonElement,
  HTMLFieldSetElement,
  HTMLFormElement,
  HTMLInputElement,
  HTMLObjectElement,
  HTMLOptGroupElement,
  HTMLOptionElement,
  HTMLOutputElement,
  HTMLSelectElement,
  HTMLTemplateElement,
  HTMLTextAreaElement,
};

for (const [name, Class] of Object.entries(classesWithMembersOfTheirOwn))
  holdAs(name, Class);

export function classOfATag(name: string) {
  return classOf(name);
}
