import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { named } from "lumeki/src/numbers";
import { z } from "zod";

const file = join(import.meta.dirname, "answers-of-chromium.jsonl");

export const readsOfFields = z.record(z.string(), z.unknown());

const browser = z.strictObject({
  versionOfChromium: z.string(),
  pages: z.array(z.strictObject({ html: z.string(), reads: readsOfFields })),
});

export function placeOfASequence(place: unknown) {
  return named("place of a sequence", place);
}

const sameAnswer = z.strictObject({
  sequence: z.unknown().transform(placeOfASequence),
  chromium: z.array(readsOfFields),
});

const anotherAnswer = sameAnswer.extend({
  lumeki: z.array(readsOfFields),
  reason: z.string(),
});

const answer = z.union([sameAnswer, anotherAnswer]);

export function answersOfChromium() {
  const [first, ...others] = readFileSync(file, "utf8")
    .trimEnd()
    .split("\n")
    .map((line) => z.unknown().parse(JSON.parse(line)));
  return {
    ...browser.parse(first),
    answers: others.map((each) => answer.parse(each)),
  };
}

export function answersWithAReason() {
  const { answers } = existsSync(file) ? answersOfChromium() : { answers: [] };
  return answers.flatMap((each) => ("reason" in each ? [each] : []));
}

export function writeTheAnswersOfChromium(
  asked: z.infer<typeof browser>,
  answers: readonly z.infer<typeof answer>[],
) {
  const lines = [asked, ...answers].map((each) => JSON.stringify(each));
  writeFileSync(file, `${lines.join("\n")}\n`);
}
