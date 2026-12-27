import assert from "node:assert/strict";
import { test } from "node:test";

import { simulate, yearEnds } from "./simulate.ts";

/** Index 3 is November 2010, index 4 December 2010. */
const HISTORY = { first: 0, monthly: [10, 20, 5, 10, 20], latest: 40 };
const LATEST_DATE = "2010-12-17";

function simulateFrom(start: number) {
  return simulate({ amount: 100, coin: "btc", start }, HISTORY, LATEST_DATE);
}

test("every month buys at that month's price", () => {
  const { points, paidIn, worth, multiple } = simulateFrom(0);
  assert.equal(paidIn, 500);
  // 10 + 5 + 20 + 10 + 5 coins at $40.
  assert.equal(worth, 2_000);
  assert.equal(multiple, 4);
  assert.deepEqual(
    points.map((point) => point.worth),
    [100, 300, 175, 450, 1_000, 2_000],
  );
});

test("the latest price adds a point but no buy", () => {
  const { points } = simulateFrom(3);
  assert.deepEqual(
    points.map((point) => [point.isLatest, point.paidIn]),
    [
      [false, 100],
      [false, 200],
      [true, 200],
    ],
  );
  assert.equal(points[2].time, 4 + 16 / 31);
});

test("the worst drop runs from the peak before it to the lowest price after", () => {
  const { points, worstDrop } = simulateFrom(0);
  assert.deepEqual(worstDrop, { share: 0.75, from: points[1], to: points[2] });
});

test("a price that only rises has no worst drop", () => {
  assert.equal(simulateFrom(2).worstDrop, undefined);
});

test("a coin that started later is read from its own first month", () => {
  const { points, worth } = simulate(
    { amount: 100, coin: "eth", start: 3 },
    { first: 2, monthly: [1, 10, 20], latest: 40 },
    LATEST_DATE,
  );
  assert.deepEqual(
    points.map((point) => point.time),
    [3, 4, 4 + 16 / 31],
  );
  assert.equal(worth, 600);
});

test("the latest point replaces the December it belongs to", () => {
  const { points } = simulateFrom(0);
  assert.deepEqual(yearEnds(points), [points[5]]);

  const longer = simulate(
    { amount: 100, coin: "btc", start: 0 },
    { first: 0, monthly: [...HISTORY.monthly, 30], latest: 30 },
    "2011-01-02",
  );
  assert.deepEqual(yearEnds(longer.points), [longer.points[4], longer.points[6]]);
});
