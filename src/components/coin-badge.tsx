import type { Coin } from "@/config/coins";

/** A small coin with a letter on it. */
export function CoinBadge({ coin }: { coin: Coin }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="w-7 shrink-0">
      <circle cx={16} cy={16} r={14} fill={coin.colors.face} className="stroke-edge stroke-3" />
      <text x={16} y={21.5} textAnchor="middle" className="fill-edge font-display text-[15px]">
        {coin.mark}
      </text>
    </svg>
  );
}
