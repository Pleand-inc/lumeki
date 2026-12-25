const digitsAtTheStart = /^[\t\n\f\r ]*\+?(\d+)/u;

const mostLinesOfAMember = 2_147_483_647;

export function linesIn(written: string | undefined) {
  return Number(digitsAtTheStart.exec(written ?? "")?.[1] ?? 0);
}

type Lines = ReturnType<typeof linesIn>;

function noneAboveTheMost(lines: Lines) {
  return lines > mostLinesOfAMember ? 0 : lines;
}

export function linesThatAMemberGives(written: string) {
  return noneAboveTheMost(linesIn(written));
}

export function linesThatAMemberWrites(given: Lines) {
  return noneAboveTheMost(given >>> 0);
}
