import { LATEST_DATE, PRICES, type PriceHistory } from "../data/prices.ts";
import { monthAt } from "./calendar.ts";
import type { Scenario } from "./scenario.ts";

export interface Point {
  /** Position in time, counted in months. The latest price falls between two months. */
  time: number;
  isLatest: boolean;
  /** Total cash put in so far. */
  paidIn: number;
  /** What the coins bought so far is worth. */
  worth: number;
}

interface Drop {
  /** From 0 to 1. */
  share: number;
  from: Point;
  to: Point;
}

export interface Simulation {
  /** One point per monthly buy, then one for the latest price. */
  points: Point[];
  paidIn: number;
  worth: number;
  /** What every dollar put in became. */
  multiple: number;
  /** The biggest fall in the price, or undefined when it never fell. */
  worstDrop?: Drop;
}

/** How far into its month a date is, from 0 up to 1. */
function monthFraction(isoDate: string): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  return (day - 1) / new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Buys on the 1st of every month from the start month, then values it all at the latest price. */
export function simulate(
  { amount, coin, start }: Scenario,
  { first, monthly, latest }: PriceHistory = PRICES[coin],
  latestDate = LATEST_DATE,
): Simulation {
  const points: Point[] = [];
  let coins = 0;
  let paidIn = 0;
  let peak: { price: number; point: Point } | undefined;
  let worstDrop: Drop | undefined;

  function record(price: number, time: number, isLatest: boolean) {
    const point = { time, isLatest, paidIn, worth: coins * price };
    points.push(point);
    if (!peak || price > peak.price) peak = { price, point };
    const share = 1 - price / peak.price;
    if (share > (worstDrop?.share ?? 0)) worstDrop = { share, from: peak.point, to: point };
  }

  monthly.slice(start - first).forEach((price, index) => {
    coins += amount / price;
    paidIn += amount;
    record(price, start + index, false);
  });
  record(latest, first + monthly.length - 1 + monthFraction(latestDate), true);

  const worth = coins * latest;
  return { points, paidIn, worth, multiple: worth / paidIn, worstDrop };
}

/** The December point of every year, then the latest one in place of its own month. */
export function yearEnds(points: Point[]): Point[] {
  return points.filter(
    ({ time, isLatest }, index) =>
      isLatest || (index < points.length - 2 && monthAt(time).month === 11),
  );
}
