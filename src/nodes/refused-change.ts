export function refusedChange(member: string) {
  return new TypeError(
    `lumeki changes no document, and ${member} would change one`,
  );
}
