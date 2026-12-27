import assert from "node:assert/strict";
import { test } from "node:test";

import { moodFor } from "./mood.ts";

test("each mood starts exactly at its threshold", () => {
  const moods = [0.99, 1, 1.49, 1.5, 2.99, 3, 11.99, 12].map(moodFor);
  assert.deepEqual(moods, ["phew", "meh", "meh", "ouch", "ouch", "cry", "cry", "wail"]);
});
