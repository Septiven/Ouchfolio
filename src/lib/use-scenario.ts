import { useMemo, useSyncExternalStore } from "react";

import { parseScenario, toSearch, type Scenario } from "@/lib/scenario";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function setScenario(scenario: Scenario) {
  window.history.replaceState(null, "", toSearch(scenario));
  listeners.forEach((listener) => listener());
}

/** Keeps the scenario in the page address. The server and hydration use the default one. */
export function useScenario() {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
  const scenario = useMemo(() => parseScenario(search), [search]);
  return [scenario, setScenario] as const;
}
