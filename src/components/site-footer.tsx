import { LATEST_DATE } from "@/data/prices";
import { formatDay } from "@/lib/calendar";

export function SiteFooter() {
  return (
    <footer className="mt-9 border-t-4 border-edge bg-pink py-6 text-[15px]">
      <div className="page-width space-y-1.5 [&_a]:underline [&_p]:max-w-[75ch]">
        <p>
          Crypto prices from <a href="https://github.com/coinmetrics/data">Coin Metrics</a> (
          <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>), up to{" "}
          {formatDay(LATEST_DATE)}. Fees, tax and inflation are left out, and drops are measured
          between monthly buying days.
        </p>
        <p>Looking back is easy. This isn&apos;t financial advice.</p>
      </div>
    </footer>
  );
}
