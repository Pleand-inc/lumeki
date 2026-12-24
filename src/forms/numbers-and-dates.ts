const validFloatingPointNumber =
  /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/u;

const startOfANumber =
  /^[\t\n\f\r ]*([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?/u;

const date = /^(\d{4,})-(\d\d)-(\d\d)$/u;

const millisecondsOfADay = 86_400_000;

export interface Decimal {
  digits: bigint;
  exponentOfTen: bigint;
}

export const zero = { digits: 0n, exponentOfTen: 0n } satisfies Decimal;

export const one = { digits: 1n, exponentOfTen: 0n } satisfies Decimal;

export function isAFloatingPointNumber(text: string) {
  return validFloatingPointNumber.test(text);
}

export function numberAtTheStartOf(text: string) {
  const found = startOfANumber.exec(text);
  if (found === null) return undefined;
  const [, sign, whole = "", afterAWhole = "", alone = "", exponent = "0"] =
    found;
  const fraction = `${afterAWhole}${alone}` as const;
  const value = Number(`${whole}.${fraction}e${exponent}`);
  if (!Number.isFinite(value)) return undefined;
  if (value === 0) return zero;
  return {
    digits: BigInt(`${sign}${whole}${fraction}`),
    exponentOfTen: BigInt(exponent) - BigInt(fraction.length),
  } satisfies Decimal;
}

function daysIn(text: string) {
  const found = date.exec(text);
  if (found === null) return undefined;
  const [year, month, day] = found.slice(1).map(Number);
  const time = new Date(0);
  time.setUTCFullYear(year, month - 1, day);
  return year > 0 &&
    time.getUTCMonth() === month - 1 &&
    time.getUTCDate() === day
    ? time.getTime() / millisecondsOfADay
    : undefined;
}

export function isADate(text: string) {
  return daysIn(text) !== undefined;
}

export function dateIn(text: string) {
  const days = daysIn(text);
  return days === undefined
    ? undefined
    : ({ digits: BigInt(days), exponentOfTen: 0n } satisfies Decimal);
}

function smallestExponentOf(decimals: Decimal[]) {
  return decimals
    .map((decimal) => decimal.exponentOfTen)
    .reduce((smallest, each) => (each < smallest ? each : smallest));
}

function digitsAt(decimal: Decimal, exponentOfTen: bigint) {
  return decimal.digits * 10n ** (decimal.exponentOfTen - exponentOfTen);
}

export function isBelow(value: Decimal, limit: Decimal) {
  const exponent = smallestExponentOf([value, limit]);
  return digitsAt(value, exponent) < digitsAt(limit, exponent);
}

export interface Steps {
  base: Decimal;
  step: Decimal;
}

export function isOnAStep(value: Decimal, { base, step }: Steps) {
  const exponent = smallestExponentOf([value, base, step]);
  const distance = digitsAt(value, exponent) - digitsAt(base, exponent);
  return distance % digitsAt(step, exponent) === 0n;
}
