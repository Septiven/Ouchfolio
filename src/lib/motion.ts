import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const PAUSED_KEY = "ouchfolio:motion-paused";

const listeners = new Set<() => void>();
/** Keeps the choice until the page closes when the browser refuses to save it. */
let unsaved: boolean | undefined;

function isPaused(): boolean {
  if (unsaved !== undefined) return unsaved;
  try {
    return localStorage.getItem(PAUSED_KEY) === "true";
  } catch {
    return false;
  }
}

function setPaused(paused: boolean) {
  try {
    localStorage.setItem(PAUSED_KEY, String(paused));
    unsaved = undefined;
  } catch {
    unsaved = paused;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Whether the visitor paused the motion, which their browser remembers. */
export function useMotionPaused() {
  const paused = useSyncExternalStore(subscribe, isPaused, () => false);
  return [paused, setPaused] as const;
}

/** False while the visitor has paused the motion or asked their device for less of it. */
export function isMotionWelcome(): boolean {
  return !isPaused() && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Whether any part of the element is on screen. */
export function useOnScreen(ref: RefObject<Element | null>): boolean {
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver((entries) => {
      setOnScreen(entries[entries.length - 1].isIntersecting);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return onScreen;
}
