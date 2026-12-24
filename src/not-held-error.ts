export class NotHeldError extends Error {
  override readonly name = "NotHeldError";

  constructor(part: string) {
    super(`lumeki does not hold ${part}`);
  }
}
