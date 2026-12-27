import { useEffect, useState } from "react";

import { formatMoney } from "@/lib/format";

const DURATION = 900;

interface CountUpProps {
  value: number;
  /** Counts from zero when first shown. Without it, the value appears at once. */
  animate: boolean;
}

export function CountUp({ value, animate }: CountUpProps) {
  const [progress, setProgress] = useState(animate ? 0 : 1);

  useEffect(() => {
    if (!animate) return;
    let startedAt: number | undefined;
    let frame = requestAnimationFrame(function step(now) {
      startedAt ??= now;
      const next = Math.min(1, (now - startedAt) / DURATION);
      setProgress(next);
      if (next < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  return formatMoney(value * (1 - (1 - progress) ** 3));
}
