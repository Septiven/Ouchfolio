import { formatShortMonth, monthAt, monthIndex } from "./calendar.ts";
import { formatAxisMoney } from "./format.ts";
import type { Point, Simulation } from "./simulate.ts";

/** Room around the plot for the key and the axis labels. */
export const MARGIN = { top: 26, right: 14, bottom: 30, left: 52 };

const YEAR_LABEL_WIDTH = 62;
/** Shorter periods than this many years get month labels instead of years. */
const MONTH_LABELS_BELOW = 1.6;

interface Tick {
  position: number;
  label: string;
}

interface DateTick extends Tick {
  anchor: "start" | "middle";
}

interface ChartLayout {
  x: (point: Point) => number;
  y: (value: number) => number;
  valueTicks: Tick[];
  dateTicks: DateTick[];
  worthLine: string;
  worthArea: string;
  cashLine: string;
  /** The worst price drop, when it is big enough and has room for its label. */
  dropMarker?: { x: number; y: number; share: number };
}

/** The smallest round step that splits the axis into four parts or fewer. */
function niceStep(max: number): number {
  const raw = max / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 2.5, 5].find((factor) => factor * power >= raw) ?? 10) * power;
}

function valueTicksUpTo(max: number, y: (value: number) => number): Tick[] {
  const step = niceStep(max);
  return Array.from({ length: Math.floor(max / step) + 1 }, (_, index) => ({
    position: y(index * step),
    label: formatAxisMoney(Number((index * step).toPrecision(3))),
  }));
}

function monthTicks(points: Point[], x: (time: number) => number): DateTick[] {
  const every = Math.ceil(points.length / 5);
  return points
    .filter((point, index) => !point.isLatest && index % every === 0)
    .map(({ time }, index) => ({
      position: x(time),
      label: formatShortMonth(time),
      anchor: index === 0 ? "start" : "middle",
    }));
}

function yearTicks(from: number, to: number, x: (time: number) => number, width: number) {
  const plotWidth = width - MARGIN.left;
  const every = Math.max(1, Math.ceil((to - from) / 12 / (plotWidth / YEAR_LABEL_WIDTH)));
  const ticks: DateTick[] = [];
  const { year: firstYear, month } = monthAt(from);
  for (let year = month === 0 ? firstYear : firstYear + 1; ; year += every) {
    const time = monthIndex({ year, month: 0 });
    const position = x(time);
    if (time > to || position >= width - 20) return ticks;
    const anchor = position < MARGIN.left + 16 ? "start" : "middle";
    ticks.push({ position, label: String(year), anchor });
  }
}

/** Turns a simulation into positions and SVG paths for a chart of the given size. */
export function layOutChart(
  { points, worstDrop }: Simulation,
  width: number,
  height: number,
): ChartLayout {
  const from = points[0].time;
  const to = points[points.length - 1].time;
  const max = Math.max(...points.flatMap(({ worth, paidIn }) => [worth, paidIn])) * 1.08;
  const right = width - MARGIN.right;
  const bottom = height - MARGIN.bottom;

  const xAt = (time: number) => MARGIN.left + ((time - from) / (to - from)) * (right - MARGIN.left);
  const x = (point: Point) => xAt(point.time);
  const y = (value: number) => bottom - (value / max) * (bottom - MARGIN.top);

  const line = (value: (point: Point) => number) =>
    `M${points.map((point) => `${x(point).toFixed(1)} ${y(value(point)).toFixed(1)}`).join("L")}`;
  const worthLine = line((point) => point.worth);

  let dropMarker: ChartLayout["dropMarker"];
  if (worstDrop && worstDrop.share > 0.25 && points.length > 14) {
    const dropX = x(worstDrop.to);
    if (dropX > MARGIN.left + 30 && dropX < width - 50) {
      dropMarker = { x: dropX, y: y(worstDrop.to.worth), share: worstDrop.share };
    }
  }

  return {
    x,
    y,
    valueTicks: valueTicksUpTo(max, y),
    dateTicks:
      (to - from) / 12 < MONTH_LABELS_BELOW
        ? monthTicks(points, xAt)
        : yearTicks(from, to, xAt, width),
    worthLine,
    worthArea: `${worthLine}L${right} ${bottom}L${MARGIN.left} ${bottom}Z`,
    cashLine: line((point) => point.paidIn),
    dropMarker,
  };
}
