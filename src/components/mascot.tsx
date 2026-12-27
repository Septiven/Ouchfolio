import { MascotArt } from "@/components/mascot-art";
import { MotionToggle } from "@/components/motion-toggle";
import type { Coin } from "@/config/coins";
import { MOOD_WORDS, type Mood } from "@/lib/mood";

interface MascotProps {
  mood: Mood;
  coin: Coin;
  playKey: number;
}

export function Mascot({ mood, coin, playKey }: MascotProps) {
  const isHurt = mood !== "phew" && mood !== "meh";

  return (
    <div className="relative mt-auto ml-auto w-full max-w-72.5 md:max-w-102.5">
      <div className="absolute top-[-2%] left-[-8%] z-1 animate-float md:left-[-6%]">
        <div
          key={`bubble-${playKey}`}
          className="relative [transform:rotate(-7deg)] animate-pop rounded-[50%] border-4 border-edge bg-bubble px-6.5 py-4.5 font-display text-[clamp(24px,3vw,38px)] leading-none text-edge"
        >
          {MOOD_WORDS[mood]}
          <svg
            viewBox="0 0 34 34"
            aria-hidden="true"
            className="absolute right-[22%] -bottom-6.25 size-8.5"
          >
            <path
              d="M2 3L28 31L27 0"
              className="fill-bubble stroke-edge stroke-4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      <div className="absolute top-0 right-0 z-1">
        <MotionToggle />
      </div>
      <svg
        key={`coin-${playKey}`}
        viewBox="0 0 400 420"
        role="img"
        aria-label={`Bandaged ${coin.name} coin mascot`}
        className={`block w-full overflow-visible ${isHurt ? "animate-shake" : ""}`}
      >
        <MascotArt mood={mood} colors={coin.colors} />
      </svg>
    </div>
  );
}
