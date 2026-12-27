import assert from "node:assert/strict";
import { test } from "node:test";

import {
  formatDay,
  formatMonth,
  formatShortMonth,
  monthAt,
  monthIndex,
  parseIsoMonth,
  toIsoMonth,
} from "./calendar.ts";

test("months are counted from August 2010", () => {
  assert.deepEqual(monthAt(0), { year: 2010, month: 7 });
  assert.deepEqual(monthAt(5), { year: 2011, month: 0 });
  assert.equal(monthIndex({ year: 2018, month: 0 }), 89);
});

test("a month survives the trip through its text form", () => {
  for (const index of [0, 4, 5, 89]) assert.equal(parseIsoMonth(toIsoMonth(index)), index);
});

test("text that is not a month is refused", () => {
  for (const text of ["", "2018", "2018-1", "2018-00", "2018-13", "2018-01-01", "soon"]) {
    assert.equal(parseIsoMonth(text), undefined, text);
  }
});

test("dates are written out", () => {
  assert.equal(formatMonth(89), "January 2018");
  assert.equal(formatShortMonth(89), "Jan 2018");
  assert.equal(formatDay("2026-05-03"), "3 May 2026");
});
