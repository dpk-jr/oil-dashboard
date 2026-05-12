import { useCallback, useEffect, useRef, useState } from "react";

/** Persist a value in localStorage, typed. */
export function useLocalStorage<T>(
  key: string,
  initial: T
): [T, (v: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    if (typeof window === "undefined") return initial;
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next =
          typeof v === "function" ? (v as (p: T) => T)(prev) : v;
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* quota or disabled — silently ignore */
        }
        return next;
      });
    },
    [key]
  );

  return [state, set];
}

/** setInterval that survives prop changes without resetting the timer. */
export function useInterval(
  callback: () => void,
  delay: number | null
) {
  const saved = useRef(callback);
  useEffect(() => {
    saved.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;
    const id = window.setInterval(() => saved.current(), delay);
    return () => window.clearInterval(id);
  }, [delay]);
}

/** Global keyboard shortcut (e.g. Cmd/Ctrl+K). */
export function useHotkey(
  combo: { key: string; meta?: boolean; ctrl?: boolean; shift?: boolean },
  handler: (e: KeyboardEvent) => void
) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const keyMatch = e.key.toLowerCase() === combo.key.toLowerCase();
      if (!keyMatch) return;
      if (combo.meta || combo.ctrl) {
        if (!(e.metaKey || e.ctrlKey)) return;
      }
      if (combo.shift && !e.shiftKey) return;
      handler(e);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo.key, combo.meta, combo.ctrl, combo.shift, handler]);
}

/** Track previous value for comparisons (e.g. price-change flash). */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}
