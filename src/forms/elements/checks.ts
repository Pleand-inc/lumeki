import { refuseATypeThatIsNotHeld } from "lumeki/src/forms/kinds";
import {
  isCheckedByABrowser,
  passes,
  validityOf,
} from "lumeki/src/forms/validity";
import type { Element } from "lumeki/src/nodes/element";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";

export function validityOfTheField(field: Element) {
  const { page } = field[treeOf];
  refuseATypeThatIsNotHeld(page, field[rowOf], "validity of");
  return validityOf(page, field[rowOf]);
}

export function isTheFieldChecked(field: Element) {
  const { page } = field[treeOf];
  refuseATypeThatIsNotHeld(page, field[rowOf], "willValidate of");
  return isCheckedByABrowser(page, field[rowOf]);
}

export function theFieldPasses(field: Element) {
  const { page } = field[treeOf];
  refuseATypeThatIsNotHeld(page, field[rowOf], "checkValidity of");
  return passes(page, field[rowOf]);
}
