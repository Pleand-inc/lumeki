import { NotHeldError } from "lumeki/src/not-held-error";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

const placeInAList = /^(?:0|[1-9]\d*)$/u;

export function namesOf(page: Page, fields: Row[]) {
  return new Set(
    fields
      .flatMap((row) => [
        page.attributeOf(row, "id") ?? "",
        page.attributeOf(row, "name") ?? "",
      ])
      .filter((name) => name !== "" && !placeInAList.test(name)),
  );
}

export function placesOf(fields: Row[]) {
  return fields.map((_, place) => String(place));
}

interface Holder {
  kind: string;
  prototype: object;
}

const prototypesThatRefuse = new Map<string, object>();

function prototypeMadeToRefuse(
  names: Set<string>,
  { kind, prototype }: Holder,
) {
  const made = { __proto__: prototype };
  for (const name of names)
    Object.defineProperty(made, name, {
      get() {
        throw new NotHeldError(`the field under ${name} of ${kind}`);
      },
    });
  return made;
}

export function prototypeThatRefuses(names: Set<string>, holder: Holder) {
  if (names.size === 0) return holder.prototype;
  const key = JSON.stringify([holder.kind, ...names]);
  const known = prototypesThatRefuse.get(key);
  if (known !== undefined) return known;
  const made = prototypeMadeToRefuse(names, holder);
  prototypesThatRefuse.set(key, made);
  return made;
}
