import assert from "node:assert/strict";
import { test } from "node:test";

import { parse } from "lumeki";
import {
  answersOfChromium,
  placeOfASequence,
} from "lumeki/test/answers-of-chromium";
import { randomSequences } from "lumeki/test/random-steps";
import { changesOfTheReads } from "lumeki/test/steps-on-a-page-of-fields";

test("changing: The fields of a page after many changes", () => {
  const { pages, answers } = answersOfChromium();
  const readsOfAPage = new Map(pages.map(({ html, reads }) => [html, reads]));
  const sequences = randomSequences();
  assert.equal(sequences.length, 6000);
  assert.equal(answers.length, sequences.length);
  for (const [place, { html, steps }] of sequences.entries()) {
    const answer = answers[place];
    const expected = "reason" in answer ? answer.lumeki : answer.chromium;
    assert.deepEqual(
      {
        sequence: placeOfASequence(place),
        steps,
        reads: changesOfTheReads(parse(html), steps),
      },
      {
        sequence: answer.sequence,
        steps,
        reads: [readsOfAPage.get(html), ...expected],
      },
    );
    if (!("reason" in answer)) continue;
    assert.notEqual(answer.reason, "", `${String(place)} has no reason`);
    assert.notDeepEqual(answer.lumeki, answer.chromium);
  }
});
