"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Reads the user's motion preference and keeps up with changes to it.
 * Uses an external store rather than an effect so the server snapshot is
 * simply "motion allowed" and nothing has to be synced after mount.
 */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false,
  );
}

/**
 * Fires once when the element first crosses into view. Everything that
 * animates hangs off this, so a plate never animates twice and never
 * animates while off-screen.
 */
export function useInView<T extends HTMLElement>(rootMargin = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || seen) return;

    /* No observer (very old browser): reveal on the next tick rather than
       leaving the content stuck at opacity 0. */
    if (typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(() => setSeen(true), 0);
      return () => clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        /* `top < 0` covers content mounted above the current scroll position —
           e.g. switching report section part-way down the page. Without it
           that content never intersects and stays stuck at opacity 0. */
        if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top < 0)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, seen]);

  return [ref, seen] as const;
}

export type Figure = {
  prefix: string;
  value: number;
  decimals: number;
  suffix: string;
  grouped: boolean;
};

const NBSP = " ";
/** Space characters Russian number formatting uses as a thousands separator. */
const GROUP_SPACE = "\\u00a0\\u202f ";
const FIGURE_PATTERN = new RegExp(
  `^(\\D*?)(\\d[\\d${GROUP_SPACE}]*(?:[.,]\\d+)?)([\\s\\S]*)$`,
);
const TRAILING_SPACE = new RegExp(`[${GROUP_SPACE}]+$`);
const STRIP_GROUP_SPACE = new RegExp(`[${GROUP_SPACE}]`, "g");
/* Separate instance without /g — a global regex makes .test() stateful. */
const HAS_GROUP_SPACE = new RegExp(`[${GROUP_SPACE}]`);

/**
 * Splits a display string like "18,4 млн", "1 284" or "+24,8%" into a number
 * plus the text around it, so the number can be animated without touching the
 * copy an editor actually wrote.
 */
export function parseFigure(raw: string): Figure | null {
  const match = raw.match(FIGURE_PATTERN);
  if (!match) return null;

  const [, prefix, rawBody, rest] = match;
  const body = rawBody.replace(TRAILING_SPACE, "");
  const suffix = rawBody.slice(body.length) + rest;
  const normalized = body.replace(STRIP_GROUP_SPACE, "").replace(",", ".");
  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;

  const dot = normalized.indexOf(".");
  return {
    prefix,
    value,
    decimals: dot === -1 ? 0 : normalized.length - dot - 1,
    suffix,
    grouped: HAS_GROUP_SPACE.test(body),
  };
}

/** Renders a Figure back into Russian conventions: decimal comma, space groups. */
export function formatFigure(figure: Figure, current: number) {
  const fixed = Math.abs(current).toFixed(figure.decimals);
  const [whole, fraction] = fixed.split(".");
  const grouped = figure.grouped ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP) : whole;
  return `${figure.prefix}${grouped}${fraction ? `,${fraction}` : ""}${figure.suffix}`;
}

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Counts a figure up when `active` turns true. Returns the string untouched
 * when it isn't numeric or motion is switched off, so the markup is always the
 * real value rather than a placeholder.
 */
export function useCountUp(raw: string, active: boolean, duration = 900) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(raw);
  /* Which value has already been counted up, so it animates once per value. */
  const animatedFor = useRef<string | null>(null);

  /* Reset during render when the source value changes — the sanctioned
     alternative to resetting state from an effect. */
  const [previousRaw, setPreviousRaw] = useState(raw);
  if (previousRaw !== raw) {
    setPreviousRaw(raw);
    setDisplay(raw);
  }

  useEffect(() => {
    if (!active || reduced || animatedFor.current === raw) return;
    const figure = parseFigure(raw);
    if (!figure) return;
    animatedFor.current = raw;

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(formatFigure(figure, figure.value * easeOutExpo(progress)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [raw, active, reduced, duration]);

  return reduced ? raw : display;
}

/**
 * Drives a 0 → 1 progress value for the hand-drawn marks (chart lines, arcs,
 * bars). Reports a finished draw immediately when motion is reduced.
 */
export function useDraw(active: boolean, duration = 1100) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active || reduced) return;

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(easeOutExpo(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, reduced, duration]);

  if (reduced) return active ? 1 : 0;
  return progress;
}

/** Stable per-item stagger delay, capped so long lists never crawl. */
export function useStagger(step = 60, cap = 8) {
  return useCallback(
    (index: number) => ({ "--stagger": `${Math.min(index, cap) * step}ms` }) as React.CSSProperties,
    [step, cap],
  );
}
