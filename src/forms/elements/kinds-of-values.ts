function refused(member: string, kind: string, value: unknown) {
  return new TypeError(
    `${member} takes ${kind}, and was given ${value === null ? "null" : typeof value}`,
  );
}

export function textFor(member: string, value: unknown) {
  if (typeof value !== "string") throw refused(member, "a text", value);
  return value;
}

export function booleanFor(member: string, value: unknown) {
  if (typeof value !== "boolean") throw refused(member, "a boolean", value);
  return value;
}

export function numberFor(member: string, value: unknown) {
  if (typeof value !== "number") throw refused(member, "a number", value);
  return value;
}
