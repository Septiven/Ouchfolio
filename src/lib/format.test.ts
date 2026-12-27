import assert from "node:assert/strict";
import { test } from "node:test";

import { formatAxisMoney, formatDrop, formatMoney } from "./format.ts";

test("money is rounded to whole dollars, and shortened from a million", () => {
  assert.equal(formatMoney(24_703.6), "$24,704");
  assert.equal(formatMoney(1_250_000), "$1.3 million");
  assert.equal(formatMoney(2_000_000_000), "$2.0 billion");
});

test("axis labels are short", () => {
  assert.deepEqual([0, 250, 2_500, 5e6, 1e9].map(formatAxisMoney), [
    "$0",
    "$250",
    "$2.5k",
    "$5M",
    "$1B",
  ]);
});

test("a drop is a negative percentage", () => {
  assert.equal(formatDrop(0.834), "−83%");
});
