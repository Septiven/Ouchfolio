import { useMotionPaused } from "@/lib/motion";

/** Stops or restarts the endless animations. It has no use when the device already asks for none. */
export function MotionToggle() {
  const [paused, setPaused] = useMotionPaused();
  const label = paused ? "Play motion" : "Pause motion";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex size-11 cursor-pointer touch-manipulation items-center justify-center rounded-full border-3 border-edge bg-paper shadow-hard active:translate-y-1 active:shadow-none motion-reduce:hidden"
      onClick={() => setPaused(!paused)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-ink">
        <path d={paused ? "M3 1.5v13L14 8Z" : "M2.5 2h4v12h-4ZM9.5 2h4v12h-4Z"} />
      </svg>
    </button>
  );
}
