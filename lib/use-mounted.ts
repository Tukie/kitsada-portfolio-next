import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Returns `false` during server rendering and hydration, `true` once on the client.
 * Use it to skip rendering UI that depends on client-only state (theme, URL hash).
 */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
