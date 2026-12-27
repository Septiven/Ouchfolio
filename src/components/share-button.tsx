import { useEffect, useState } from "react";

import { Button } from "@/components/button";
import type { Coin } from "@/config/coins";
import { SITE } from "@/config/site";
import { formatMonth } from "@/lib/calendar";
import { formatMoney } from "@/lib/format";
import { MOOD_WORDS, type Mood } from "@/lib/mood";
import { toSearch, type Scenario } from "@/lib/scenario";
import type { Simulation } from "@/lib/simulate";

const LABELS = {
  idle: "Share my ouch",
  copied: "Link copied",
  failed: "Couldn't copy",
};

interface ShareButtonProps {
  scenario: Scenario;
  coin: Coin;
  simulation: Simulation;
  mood: Mood;
}

export function ShareButton({ scenario, coin, simulation, mood }: ShareButtonProps) {
  const [status, setStatus] = useState<keyof typeof LABELS>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 1600);
    return () => clearTimeout(timer);
  }, [status]);

  async function share() {
    const url = new URL(toSearch(scenario), window.location.href).href;
    const text = `${MOOD_WORDS[mood]} $${scenario.amount} a month into ${coin.name} since ${formatMonth(scenario.start)} would be ${formatMoney(simulation.worth)}, from ${formatMoney(simulation.paidIn)} put in.`;

    // Browsers without a share sheet do not have this function.
    if ("share" in navigator) {
      try {
        await navigator.share({ title: SITE.name, text, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <Button onClick={share}>
      <span aria-live="polite">{LABELS[status]}</span>
    </Button>
  );
}
