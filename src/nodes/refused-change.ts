export function refusedChange(member: string) {
  return new TypeError(`lumeki does not change a document through ${member}`);
}
