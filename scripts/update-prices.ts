/** Rebuilds src/data/prices.ts from Coin Metrics. Run it with `pnpm prices`. */
import { writeFile } from "node:fs/promises";

import { COINS } from "../src/config/coins.ts";
import { toIsoMonth } from "../src/lib/calendar.ts";

const SOURCE = "https://raw.githubusercontent.com/coinmetrics/data/master/csv";
const TARGET = new URL("../src/data/prices.ts", import.meta.url);

type DailyPrices = Map<string, number>;

async function fetchDailyPrices(id: string): Promise<DailyPrices> {
  const response = await fetch(`${SOURCE}/${id}.csv`);
  if (!response.ok) throw new Error(`Coin Metrics answered ${response.status} for ${id}`);

  const [header, ...rows] = (await response.text()).trim().split(/\r?\n/);
  const columns = header.split(",");
  const dateColumn = columns.indexOf("time");
  const priceColumn = columns.indexOf("PriceUSD");
  if (dateColumn < 0 || priceColumn < 0) throw new Error(`There are no prices for ${id}`);

  const prices: DailyPrices = new Map();
  for (const row of rows) {
    const cells = row.split(",");
    const price = Number(cells[priceColumn]);
    if (price > 0) prices.set(cells[dateColumn].slice(0, 10), price);
  }
  return prices;
}

function priceOn(daily: DailyPrices, date: string, id: string): number {
  const price = daily.get(date);
  if (price === undefined) throw new Error(`There is no ${id} price for ${date}`);
  return Number(price.toPrecision(6));
}

function toHistory(id: string, daily: DailyPrices, latestDate: string) {
  let first = 0;
  while (!daily.has(`${toIsoMonth(first)}-01`)) {
    if (toIsoMonth(first) > latestDate) throw new Error(`There are no monthly prices for ${id}`);
    first++;
  }
  const monthly: number[] = [];
  for (let index = first; `${toIsoMonth(index)}-01` <= latestDate; index++) {
    monthly.push(priceOn(daily, `${toIsoMonth(index)}-01`, id));
  }
  return { first, monthly, latest: priceOn(daily, latestDate, id) };
}

const coins = await Promise.all(
  COINS.map(async ({ id }) => ({ id, daily: await fetchDailyPrices(id) })),
);
// The newest day that every coin has, so that all results are valued on the same date.
const latestDate = coins.map(({ daily }) => [...daily.keys()].sort().at(-1) ?? "").sort()[0];
const histories = Object.fromEntries(
  coins.map(({ id, daily }) => [id, toHistory(id, daily, latestDate)]),
);

await writeFile(
  TARGET,
  `// Made by scripts/update-prices.ts. Run \`pnpm prices\` instead of editing it.
// Source: Coin Metrics, https://github.com/coinmetrics/data, CC BY-NC 4.0.
import type { CoinId } from "../config/coins.ts";

export interface PriceHistory {
  /** The first month with a price, counted from August 2010. */
  first: number;
  /** US dollar price on the 1st of each month. */
  monthly: readonly number[];
  /** US dollar price on the latest date. */
  latest: number;
}

export const LATEST_DATE = ${JSON.stringify(latestDate)};

export const PRICES: Record<CoinId, PriceHistory> = ${JSON.stringify(histories)};
`,
);
console.log(`Saved ${coins.length} coins, up to ${latestDate}`);
