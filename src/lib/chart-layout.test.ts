import assert from "node:assert/strict";
import { test } from "node:test";

import { COINS } from "../config/coins.ts";
import { PRICES } from "../data/prices.ts";
import { layOutChart, MARGIN } from "./chart-layout.ts";
import { LAST_START } from "./scenario.ts";
import { simulate } from "./simulate.ts";

const WIDTH = 800;
const HEIGHT = 400;

test("the line runs from edge to edge of the plot", () => {
  const simulation = simulate({ amount: 50, coin: "btc", start: 89 });
  const { x } = layOutChart(simulation, WIDTH, HEIGHT);
  assert.equal(x(simulation.points[0]), MARGIN.left);
  assert.equal(x(simulation.points[simulation.points.length - 1]), WIDTH - MARGIN.right);
});

test("every coin, start month and width gives finite paths and labels that do not repeat", () => {
  const cases = COINS.flatMap(({ id }) => [280, 1_100].map((width) => ({ coin: id, width })));
  for (const { coin, width } of cases) {
    for (let start = PRICES[coin].first; start <= LAST_START; start++) {
      const layout = layOutChart(simulate({ amount: 1, coin, start }), width, HEIGHT);
      assert.doesNotMatch(layout.worthLine + layout.cashLine, /NaN|Infinity/);
      for (const ticks of [layout.valueTicks, layout.dateTicks]) {
        const labels = ticks.map((tick) => tick.label);
        assert.ok(labels.length > 1, `${coin} ${start}`);
        assert.equal(new Set(labels).size, labels.length, `${coin} ${start}: ${labels}`);
      }
    }
  }
});

test("a short period is labelled by month and a long one by year", () => {
  const labelsFrom = (start: number) =>
    layOutChart(simulate({ amount: 50, coin: "btc", start }), WIDTH, HEIGHT).dateTicks[0].label;
  assert.match(labelsFrom(LAST_START), /^[A-Z][a-z]{2} \d{4}$/);
  assert.equal(labelsFrom(89), "2018");
});

test("a deep drop is marked, a period too short for one is not", () => {
  assert.ok(
    layOutChart(simulate({ amount: 50, coin: "btc", start: 89 }), WIDTH, HEIGHT).dropMarker,
  );
  assert.equal(
    layOutChart(simulate({ amount: 50, coin: "btc", start: LAST_START }), WIDTH, HEIGHT).dropMarker,
    undefined,
  );
});
