import { refusedChange } from "lumeki/src/nodes/refused-change";
import { NotHeldError } from "lumeki/src/not-held-error";

export interface Holding {
  interfaceName: string;
  members: Iterable<string>;
  nameOf: (holder: unknown) => string;
}

function isHeldAbove(prototype: object, member: string) {
  for (
    let above = Reflect.getPrototypeOf(prototype);
    above !== null && above !== Object.prototype;
    above = Reflect.getPrototypeOf(above)
  )
    if (Object.hasOwn(above, member)) return true;
  return false;
}

function always(value: unknown) {
  return () => value;
}

export function holdOnly(
  prototype: object,
  { interfaceName, members, nameOf }: Holding,
) {
  const own = new Map(
    Object.entries(Object.getOwnPropertyDescriptors(prototype)).filter(
      ([member]) => member !== "constructor",
    ),
  );
  const missing = [...members].filter(
    (member) => !own.has(member) && !isHeldAbove(prototype, member),
  );
  for (const [member, held] of own)
    Object.defineProperty(prototype, member, {
      ...("value" in held ? { get: always(held.value) } : held),
      set(this: unknown) {
        throw refusedChange(`${member} of ${nameOf(this)}`);
      },
    });
  for (const member of missing) {
    const refuse = function refuse(this: unknown) {
      throw new NotHeldError(`${member} of ${nameOf(this)}`);
    };
    Object.defineProperty(prototype, member, { get: refuse, set: refuse });
  }
  Object.defineProperty(prototype, Symbol.toStringTag, {
    value: interfaceName,
  });
}
