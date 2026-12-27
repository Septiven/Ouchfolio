import { Bandage } from "@/components/bandage";
import type { Coin } from "@/config/coins";

const FLOATERS = [
  { kind: "bandage", place: "top-[16%] left-[46%] w-14", delay: "0s" },
  { kind: "coin", place: "top-[38%] left-[1%] w-8", delay: "-3s" },
  { kind: "coin", place: "top-[9%] left-[70%] w-10", delay: "-5s" },
  { kind: "bandage", place: "bottom-[7%] left-[40%] w-12", delay: "-2s" },
  { kind: "coin", place: "bottom-[24%] left-[52%] w-7", delay: "-6s" },
  { kind: "bandage", place: "top-[32%] right-[1%] w-12", delay: "-4s" },
] as const;

/** Drifting dots, bandages and coins behind the sentence. */
export function HeroBackdrop({ coin }: { coin: Coin }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-1 overflow-hidden">
      <div className="absolute -inset-4.5 animate-drift pink-dots" />
      {FLOATERS.map(({ kind, place, delay }) => (
        <svg
          key={place}
          viewBox="-52 -52 104 104"
          className={`absolute animate-wander stroke-edge stroke-6 opacity-30 ${place}`}
          style={{ animationDelay: delay }}
        >
          {kind === "bandage" ? (
            <Bandage />
          ) : (
            <>
              <circle r={46} fill={coin.colors.face} />
              <circle r={32} fill="none" stroke={coin.colors.ring} />
            </>
          )}
        </svg>
      ))}
    </div>
  );
}
