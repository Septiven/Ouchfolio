import { formatMonth, monthAt } from "@/lib/calendar";
import { formatMoney } from "@/lib/format";
import { LAST_MONTH } from "@/lib/scenario";
import { yearEnds, type Point } from "@/lib/simulate";

const LATEST_MONTH = formatMonth(LAST_MONTH);
const CELL = "border-b border-rule px-1.5 py-2.25 text-right first:text-left";

export function YearTable({ points }: { points: Point[] }) {
  return (
    <details className="group border-t-3 border-edge py-1.5">
      <summary className="flex min-h-11 cursor-pointer items-center font-bold before:mr-2.5 before:font-display before:text-[26px] before:font-normal before:content-['+'] group-open:before:content-['–']">
        See it year by year
      </summary>
      <table className="w-full border-collapse tabular-nums">
        <thead>
          <tr>
            {["End of", "Put in", "Worth"].map((heading) => (
              <th key={heading} scope="col" className={CELL}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {yearEnds(points).map(({ time, isLatest, paidIn, worth }) => (
            <tr key={time}>
              <td className={CELL}>{isLatest ? LATEST_MONTH : monthAt(time).year}</td>
              <td className={CELL}>{formatMoney(paidIn)}</td>
              <td className={CELL}>{formatMoney(worth)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
