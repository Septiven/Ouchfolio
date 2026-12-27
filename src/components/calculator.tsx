"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";

import icon from "@/app/icon.svg";
import { Button } from "@/components/button";
import { Facts } from "@/components/facts";
import { GrowthChart } from "@/components/growth-chart";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { Mascot } from "@/components/mascot";
import { Result } from "@/components/result";
import { ScenarioSentence } from "@/components/scenario-sentence";
import { ShareButton } from "@/components/share-button";
import { YearTable } from "@/components/year-table";
import { COINS, findCoin } from "@/config/coins";
import { SITE } from "@/config/site";
import { formatMonth } from "@/lib/calendar";
import { formatWhole } from "@/lib/format";
import { moodFor } from "@/lib/mood";
import { isMotionWelcome, useMotionPaused, useOnScreen } from "@/lib/motion";
import { clampStart, EXAMPLES, type Scenario } from "@/lib/scenario";
import { simulate } from "@/lib/simulate";
import { useScenario } from "@/lib/use-scenario";

function chartTitle(multiple: number): string {
  if (multiple < 1) return "You dodged this one";
  if (multiple < 1.5) return "Not much of an ouch";
  return `Every $1 became $${multiple < 10 ? multiple.toFixed(2) : formatWhole(multiple)}`;
}

export function Calculator() {
  const [scenario, setScenario] = useScenario();
  /** Whether the last choice had no prices, so that the start moved to the nearest month. */
  const [movedStart, setMovedStart] = useState(false);
  /** Changing this key plays the one-time animations again. */
  const [playKey, setPlayKey] = useState(0);
  const [paused] = useMotionPaused();
  const heroRef = useRef<HTMLElement>(null);
  const heroOnScreen = useOnScreen(heroRef);

  const simulation = useMemo(() => simulate(scenario), [scenario]);
  const mood = moodFor(simulation.multiple);
  const coin = findCoin(scenario.coin) ?? COINS[0];

  function replay() {
    if (isMotionWelcome()) setPlayKey((key) => key + 1);
  }

  function change(next: Scenario) {
    const start = clampStart(next.coin, next.start);
    setScenario({ ...next, start });
    setMovedStart(start !== next.start);
    replay();
  }

  return (
    <div className={paused ? "motion-paused" : undefined}>
      <header
        ref={heroRef}
        className={`relative z-10 border-b-4 border-edge ${heroOnScreen ? "" : "motion-paused"}`}
      >
        <HeroBackdrop coin={coin} />
        <div className="page-width">
          <div className="flex items-center justify-between gap-4 pt-5">
            <div className="flex items-center gap-2 font-display text-xl md:gap-2.5 md:text-[26px]">
              <Image src={icon} alt="" className="w-9 animate-sway md:w-11" priority />
              {SITE.name}
            </div>
            <ShareButton scenario={scenario} coin={coin} simulation={simulation} mood={mood} />
          </div>
          <div className="grid items-end gap-5.5 pt-4.5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-7 md:pt-7.5">
            <div className="min-w-0 md:pb-11">
              <ScenarioSentence
                scenario={scenario}
                onChange={change}
                onType={setScenario}
                onTypeEnd={replay}
              />
              <p role="status" className="text-[15px] font-semibold not-empty:mt-4">
                {movedStart &&
                  `No ${coin.name} prices for that date, so this starts in ${formatMonth(scenario.start)}.`}
              </p>
              <Result simulation={simulation} playKey={playKey} />
            </div>
            <Mascot mood={mood} coin={coin} playKey={playKey} />
          </div>
        </div>
      </header>
      <main className="page-width">
        <div className="flex flex-wrap items-center gap-3 pt-6.5 pb-1.5">
          <b className="mr-1">Or try:</b>
          {EXAMPLES.map((example) => (
            <Button key={example.label} variant="plaster" onClick={() => change(example.scenario)}>
              {example.label}
            </Button>
          ))}
        </div>
        <h2 className="mt-7.5 mb-1 font-display text-[clamp(24px,3vw,34px)] leading-[1.15]">
          {chartTitle(simulation.multiple)}
        </h2>
        <p className="mb-3.5 max-w-[65ch] text-soft">
          Buying on the 1st of every month, against keeping the same money as cash.
        </p>
        <GrowthChart simulation={simulation} coin={coin.name} playKey={playKey} />
        <Facts simulation={simulation} coin={coin.name} />
        <YearTable points={simulation.points} />
      </main>
    </div>
  );
}
