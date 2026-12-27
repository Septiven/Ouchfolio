import { findCoin, type CoinId } from "../config/coins.ts";
import { PRICES } from "../data/prices.ts";
import { parseIsoMonth, toIsoMonth } from "./calendar.ts";

export interface Scenario {
  /** Whole US dollars put in every month. */
  amount: number;
  coin: CoinId;
  /** The first buying month, counted from August 2010. */
  start: number;
}

export const MAX_AMOUNT = 99_999;
export const LAST_MONTH = PRICES.btc.first + PRICES.btc.monthly.length - 1;
/** The newest month to start from leaves at least two buys, so there is a line to draw. */
export const LAST_START = LAST_MONTH - 1;

export const DEFAULT_SCENARIO: Scenario = { amount: 50, coin: "btc", start: startAt("2018-01") };

/** Together these show every mood, from the biggest ouch to a "Phew!". */
export const EXAMPLES: readonly { label: string; scenario: Scenario }[] = [
  example("$5 coffee money since 2015", 5, "btc", "2015-01"),
  example("$50 of Ethereum since 2017", 50, "eth", "2017-01"),
  example("Bitcoin from its 2021 peak", 50, "btc", "2021-11"),
  example("$50 of BNB since 2024", 50, "bnb", "2024-01"),
  example("Cardano from its 2021 peak", 50, "ada", "2021-09"),
  example("$20 of Dogecoin since 2016", 20, "doge", "2016-01"),
];

function example(label: string, amount: number, coin: CoinId, since: string) {
  return { label, scenario: { amount, coin, start: startAt(since) } };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Moves a start month to the nearest one that the coin has prices for. */
export function clampStart(coin: CoinId, index: number): number {
  return clamp(index, PRICES[coin].first, LAST_START);
}

function startAt(isoMonth: string): number {
  const index = parseIsoMonth(isoMonth);
  if (index === undefined) throw new Error(`Not a month: ${isoMonth}`);
  return index;
}

function parseAmount(text: string | null): number {
  const amount = text?.trim() ? Math.round(Number(text)) : NaN;
  return Number.isFinite(amount) ? clamp(amount, 1, MAX_AMOUNT) : DEFAULT_SCENARIO.amount;
}

/** Reads a shared link. Unreadable values fall back to the default, out of range ones are clamped. */
export function parseScenario(search: string): Scenario {
  const params = new URLSearchParams(search);
  const coin = findCoin(params.get("coin"))?.id ?? DEFAULT_SCENARIO.coin;
  return {
    amount: parseAmount(params.get("amount")),
    coin,
    start: clampStart(coin, parseIsoMonth(params.get("since") ?? "") ?? DEFAULT_SCENARIO.start),
  };
}

/** For example "?amount=50&coin=btc&since=2018-01". */
export function toSearch({ amount, coin, start }: Scenario): string {
  return `?amount=${amount}&coin=${coin}&since=${toIsoMonth(start)}`;
}
