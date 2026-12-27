import { LATEST_DATE } from "@/data/prices";
import { formatDay, formatShortMonth } from "@/lib/calendar";
import { formatDrop, formatMoney } from "@/lib/format";
import type { Point, Simulation } from "@/lib/simulate";

const LATEST_DAY = formatDay(LATEST_DATE);

function dateOf({ isLatest, time }: Point): string {
  return isLatest ? LATEST_DAY : formatShortMonth(time);
}

interface FactsProps {
  simulation: Simulation;
  /** The name of the coin. */
  coin: string;
}

export function Facts({ simulation, coin }: FactsProps) {
  const { points, paidIn, worth, worstDrop } = simulation;
  const facts = [
    { term: "Put in", value: formatMoney(paidIn), note: `${points.length - 1} monthly buys` },
    { term: "Worth now", value: formatMoney(worth), note: `at the ${LATEST_DAY} price` },
    {
      term: `${coin}'s worst drop`,
      value: worstDrop ? formatDrop(worstDrop.share) : "None",
      note: worstDrop ? `${dateOf(worstDrop.from)} to ${dateOf(worstDrop.to)}` : "in this period",
    },
  ];

  return (
    <dl className="mt-7.5 mb-6 grid gap-4 md:grid-cols-3 md:gap-6">
      {facts.map(({ term, value, note }) => (
        <div key={term}>
          <dt className="font-semibold">{term}</dt>
          <dd className="font-display text-[clamp(28px,3.6vw,42px)] leading-[1.05] whitespace-nowrap tabular-nums">
            {value}
          </dd>
          <dd className="text-[15px] text-soft">{note}</dd>
        </div>
      ))}
    </dl>
  );
}
