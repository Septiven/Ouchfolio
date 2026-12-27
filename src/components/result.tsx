import { CountUp } from "@/components/count-up";
import { formatMoney } from "@/lib/format";
import type { Simulation } from "@/lib/simulate";

interface ResultProps {
  simulation: Simulation;
  playKey: number;
}

export function Result({ simulation: { paidIn, worth }, playKey }: ResultProps) {
  const gain = worth - paidIn;
  const lost = gain < 0;

  return (
    <div className="mt-6.5">
      <p className="text-lg font-semibold">{lost ? "I'd have only" : "I'd have"}</p>
      <div className="font-display text-[min(46px,11.6vw)] leading-[1.05] whitespace-nowrap tabular-nums md:text-[clamp(46px,7.6vw,92px)]">
        <CountUp key={playKey} value={worth} animate={playKey > 0} />
      </div>
      <div
        className={`mt-2.5 inline-block rounded-[10px] bg-paper px-3 py-1.5 font-bold ${lost ? "text-down" : "text-up"}`}
      >
        {lost ? `▼ ${formatMoney(-gain)} less than cash` : `▲ ${formatMoney(gain)} more than cash`}
      </div>
      <p className="sr-only" aria-live="polite">
        {formatMoney(worth)}, from {formatMoney(paidIn)} put in.
      </p>
    </div>
  );
}
