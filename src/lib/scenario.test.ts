import assert from "node:assert/strict";
import { test } from "node:test";

import { COINS } from "../config/coins.ts";
import { PRICES } from "../data/prices.ts";
import { MOOD_WORDS, moodFor } from "./mood.ts";
import {
  clampStart,
  DEFAULT_SCENARIO,
  EXAMPLES,
  LAST_START,
  MAX_AMOUNT,
  parseScenario,
  toSearch,
} from "./scenario.ts";
import { simulate } from "./simulate.ts";

test("a shared link opens the same scenario", () => {
  const scenario = { amount: 125, coin: "eth" as const, start: 80 };
  assert.deepEqual(parseScenario(toSearch(scenario)), scenario);
});

test("the default scenario has a readable link", () => {
  assert.equal(toSearch(DEFAULT_SCENARIO), "?amount=50&coin=btc&since=2018-01");
});

test("missing and unreadable values fall back to the default", () => {
  for (const search of [
    "",
    "?amount=&since=",
    "?amount=lots&since=2018-13",
    "?amount=Infinity",
    "?coin=nope",
  ]) {
    assert.deepEqual(parseScenario(search), DEFAULT_SCENARIO, search);
  }
});

test("one bad value does not discard the other", () => {
  assert.deepEqual(parseScenario("?amount=75&since=never"), { ...DEFAULT_SCENARIO, amount: 75 });
});

test("values out of range are clamped", () => {
  assert.deepEqual(parseScenario("?amount=-5&since=1999-01"), {
    amount: 1,
    coin: "btc",
    start: 0,
  });
  assert.deepEqual(parseScenario("?amount=1000000&since=2999-01"), {
    amount: MAX_AMOUNT,
    coin: "btc",
    start: LAST_START,
  });
  assert.equal(parseScenario("?amount=12.6").amount, 13);
});

test("a link from before there were more coins means Bitcoin", () => {
  assert.deepEqual(parseScenario("?amount=5&since=2015-01"), { amount: 5, coin: "btc", start: 53 });
});

test("every coin starts within its own prices", () => {
  for (const { id } of COINS) {
    const { first } = PRICES[id];
    assert.deepEqual(parseScenario(`?coin=${id}&since=2010-01`), {
      ...DEFAULT_SCENARIO,
      coin: id,
      start: first,
    });
    assert.equal(clampStart(id, first - 1), first);
    assert.equal(clampStart(id, first + 1), first + 1);
    assert.equal(clampStart(id, LAST_START + 1), LAST_START);
  }
});

test("every example starts on a month with prices", () => {
  for (const { label, scenario } of EXAMPLES) {
    assert.deepEqual(parseScenario(toSearch(scenario)), scenario, label);
  }
});

test("the examples show every mood", () => {
  const moods = EXAMPLES.map(({ scenario }) => moodFor(simulate(scenario).multiple));
  assert.deepEqual(new Set(moods), new Set(Object.keys(MOOD_WORDS)));
});
