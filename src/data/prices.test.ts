import assert from "node:assert/strict";
import { test } from "node:test";

import { COINS } from "../config/coins.ts";
import { toIsoMonth } from "../lib/calendar.ts";
import { LATEST_DATE, PRICES } from "./prices.ts";

test("every coin has a price for each month up to the latest one", () => {
  for (const { id } of COINS) {
    const { first, monthly, latest } = PRICES[id];
    assert.ok(
      [...monthly, latest].every((price) => price > 0),
      id,
    );
    assert.equal(toIsoMonth(first + monthly.length - 1), LATEST_DATE.slice(0, 7), id);
  }
});
