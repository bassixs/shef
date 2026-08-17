"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useCountUp, useDraw, useInView } from "./motion";

/* ── shared helpers ─────────────────────────────────────────────────────── */

const ru = (value: number, decimals = 1) =>
  value.toLocaleString("ru-RU", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

/** Axis ticks land on round numbers, never on the data's own maximum. */
function niceScale(rawMax: number, count = 4) {
  const rough = rawMax / count || 1;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const normalized = rough / magnitude;
  const step =
    (normalized <= 1
      ? 1
      : normalized <= 2
        ? 2
        : normalized <= 2.5
          ? 2.5
          : normalized <= 5
            ? 5
            : 10) * magnitude;
  const max = Math.ceil(rawMax / step) * step;
  const ticks: number[] = [];
  for (let value = 0; value <= max + 1e-9; value += step) {
    ticks.push(Number(value.toFixed(6)));
  }
  return { max, ticks };
}

/**
 * Canvas cannot read CSS custom properties, so the chart reads them off its
 * own container. Colour stays defined once in the stylesheet, and the chart
 * repaints correctly on whichever plate it happens to sit on.
 */
function readTokens(node: HTMLElement) {
  const styles = getComputedStyle(node);
  const token = (name: string, fallback: string) =>
    styles.getPropertyValue(name).trim() || fallback;
  return {
    surface: token("--viz-surface", "#EDEDE7"),
    grid: token("--viz-grid", "#D3D2C6"),
    accent: token("--viz-accent", "#B8791A"),
    wash: token("--viz-accent-wash", "rgba(184,121,26,.12)"),
    muted: token("--viz-muted-series", "#8E958C"),
  };
}

/** Plot insets. Shared by the canvas and the DOM chrome so they cannot drift. */
const PLOT = { left: 46, right: 20, top: 26, bottom: 32 };

/* ── animated figure ────────────────────────────────────────────────────── */

/**
 * A number that counts up the first time it scrolls into view. The true value
 * always stays in the accessibility tree, so the figure reads correctly
 * mid-animation and without JS.
 */
export function Figure({
  value,
  className,
  active,
}: {
  value: string;
  className?: string;
  active?: boolean;
}) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const display = useCountUp(value, active ?? seen);
  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

/* ── sparkline ──────────────────────────────────────────────────────────── */

/** 12-point trend in the de-emphasis hue, current period picked out in accent. */
export function Sparkline({ points, label }: { points: readonly number[]; label: string }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const progress = useDraw(seen, 900);
  const width = 108;
  const height = 34;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;

  const coords = points.map((point, index) => ({
    x: (index / (points.length - 1)) * width,
    y: height - ((point - min) / span) * (height - 8) - 4,
  }));
  const path = coords
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");
  const tip = coords[coords.length - 1];

  return (
    <div className="sparkline" ref={ref} title={label}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path
          d={path}
          className="sparkline-path"
          style={{ strokeDasharray: 320, strokeDashoffset: 320 - 320 * progress }}
        />
        <circle
          className="sparkline-tip"
          cx={tip.x}
          cy={tip.y}
          r={3}
          style={{ opacity: progress > 0.94 ? 1 : 0 }}
        />
      </svg>
    </div>
  );
}

/* ── growth chart ───────────────────────────────────────────────────────── */

export type GrowthChartProps = {
  value: string;
  caption: string;
  series: readonly number[];
  comparison: readonly number[];
  labels: readonly string[];
  unit: string;
  title: string;
  eyebrow: string;
};

export function GrowthChart({
  value,
  caption,
  series,
  comparison,
  labels,
  unit,
  title,
  eyebrow,
}: GrowthChartProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ref, seen] = useInView<HTMLElement>();
  const progress = useDraw(seen, 1150);
  const [active, setActive] = useState<number | null>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  const scale = useMemo(
    () => niceScale(Math.max(...series, ...comparison)),
    [series, comparison],
  );

  const geometry = useCallback(
    (width: number, height: number) => {
      const plotWidth = Math.max(1, width - PLOT.left - PLOT.right);
      const plotHeight = Math.max(1, height - PLOT.top - PLOT.bottom);
      const project = (values: readonly number[]) =>
        values.map((item, index) => ({
          x: PLOT.left + (index / (values.length - 1)) * plotWidth,
          y: PLOT.top + plotHeight - (item / scale.max) * plotHeight,
        }));
      return { plotWidth, plotHeight, project };
    },
    [scale.max],
  );

  /* paint */
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(rect.width * ratio);
    canvas.height = Math.floor(rect.height * ratio);
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const colors = readTokens(wrap);
    const { plotWidth, plotHeight, project } = geometry(rect.width, rect.height);
    const main = project(series);
    const previous = project(comparison);

    context.clearRect(0, 0, rect.width, rect.height);

    /* gridlines — solid hairlines, one step off the surface */
    context.strokeStyle = colors.grid;
    context.lineWidth = 1;
    scale.ticks.forEach((tick) => {
      const y = PLOT.top + plotHeight - (tick / scale.max) * plotHeight;
      context.beginPath();
      context.moveTo(PLOT.left, Math.round(y) + 0.5);
      context.lineTo(rect.width - PLOT.right, Math.round(y) + 0.5);
      context.stroke();
    });

    const trace = (points: { x: number; y: number }[]) => {
      context.beginPath();
      points.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
    };

    context.save();
    context.beginPath();
    context.rect(0, 0, PLOT.left + plotWidth * progress + 1, rect.height);
    context.clip();

    /* area wash under the current series */
    trace(main);
    context.lineTo(main[main.length - 1].x, PLOT.top + plotHeight);
    context.lineTo(main[0].x, PLOT.top + plotHeight);
    context.closePath();
    context.fillStyle = colors.wash;
    context.fill();

    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 2;

    /* previous period — solid and de-emphasised, never dashed */
    trace(previous);
    context.strokeStyle = colors.muted;
    context.stroke();

    /* current period */
    trace(main);
    context.strokeStyle = colors.accent;
    context.stroke();
    context.restore();

    /* endpoint marker, ringed in the surface colour */
    if (progress > 0.98) {
      const tip = main[main.length - 1];
      context.beginPath();
      context.arc(tip.x, tip.y, 5, 0, Math.PI * 2);
      context.fillStyle = colors.accent;
      context.fill();
      context.lineWidth = 2;
      context.strokeStyle = colors.surface;
      context.stroke();
    }

    /* crosshair + per-series markers at the hovered position */
    if (active !== null && main[active]) {
      const x = main[active].x;
      context.beginPath();
      context.moveTo(Math.round(x) + 0.5, PLOT.top);
      context.lineTo(Math.round(x) + 0.5, PLOT.top + plotHeight);
      context.strokeStyle = colors.grid;
      context.lineWidth = 1;
      context.stroke();

      (
        [
          [previous[active], colors.muted],
          [main[active], colors.accent],
        ] as const
      ).forEach(([point, color]) => {
        context.beginPath();
        context.arc(point.x, point.y, 4.5, 0, Math.PI * 2);
        context.fillStyle = color;
        context.fill();
        context.lineWidth = 2;
        context.strokeStyle = colors.surface;
        context.stroke();
      });
    }
    /* `box` is a repaint trigger: it changes only when the canvas resizes. */
  }, [series, comparison, progress, active, scale, geometry, box]);

  /* keep the canvas in step with its container */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox((current) =>
        Math.abs(current.width - width) < 1 && Math.abs(current.height - height) < 1
          ? current
          : { width, height },
      );
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  /* the crosshair snaps to the nearest week — nobody aims at a 2px line */
  const pick = useCallback(
    (clientX: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const { plotWidth } = geometry(rect.width, rect.height);
      const ratio = (clientX - rect.left - PLOT.left) / plotWidth;
      const index = Math.round(ratio * (series.length - 1));
      setActive(Math.max(0, Math.min(series.length - 1, index)));
    },
    [geometry, series.length],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    setActive((current) => {
      const next = (current ?? series.length - 1) + (event.key === "ArrowRight" ? 1 : -1);
      return Math.max(0, Math.min(series.length - 1, next));
    });
  };

  const tooltip = (() => {
    if (active === null || !box.width) return null;
    const { plotWidth } = geometry(box.width, box.height);
    const x = PLOT.left + (active / (series.length - 1)) * plotWidth;
    return { x, flip: x > box.width * 0.6 };
  })();

  const inset = { left: PLOT.left, right: PLOT.right };

  return (
    <article className="card chart-card" ref={ref}>
      <header className="card-head">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h3 className="card-title">{title}</h3>
        </div>
        <div className="chart-headline">
          <Figure value={value} className="chart-headline-value" active={seen} />
          <small>{caption}</small>
        </div>
      </header>

      <div className="chart-wrap" ref={wrapRef}>
        <div
          className="chart-scale"
          style={{ top: PLOT.top, bottom: PLOT.bottom }}
          aria-hidden="true"
        >
          {[...scale.ticks].reverse().map((tick) => (
            <span key={tick}>{ru(tick, 0)}</span>
          ))}
        </div>

        <canvas
          ref={canvasRef}
          className="chart-canvas"
          tabIndex={0}
          role="img"
          aria-label={`${title}. ${labels
            .map((label, index) => `${label} — ${ru(series[index])} ${unit}`)
            .join("; ")}.`}
          onPointerMove={(event) => pick(event.clientX)}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(series.length - 1)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
        />

        {tooltip && active !== null ? (
          <div
            className={`chart-tip ${tooltip.flip ? "flip" : ""}`}
            style={{ "--tip-x": `${tooltip.x}px` } as CSSProperties}
            role="status"
          >
            <span className="chart-tip-label">{labels[active]}</span>
            <p>
              <i className="key key-accent" />
              <strong>
                {ru(series[active])} {unit}
              </strong>
              <em>текущий</em>
            </p>
            <p>
              <i className="key key-muted" />
              <strong>
                {ru(comparison[active])} {unit}
              </strong>
              <em>прошлый</em>
            </p>
          </div>
        ) : null}

        <div className="chart-axis" style={inset} aria-hidden="true">
          {labels.map((label, index) =>
            index % 4 === 0 || index === labels.length - 1 ? (
              <span
                key={label}
                style={{ "--at": `${(index / (labels.length - 1)) * 100}%` } as CSSProperties}
              >
                {label}
              </span>
            ) : null,
          )}
        </div>
      </div>

      <footer className="chart-foot">
        <div className="legend">
          <span>
            <i className="key key-accent" />
            Текущий период
          </span>
          <span>
            <i className="key key-muted" />
            Прошлый период
          </span>
        </div>
        <details className="viz-table">
          <summary>Таблица значений</summary>
          <div className="viz-table-scroll">
            <table>
              <caption>
                {title}, {unit}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Неделя</th>
                  <th scope="col">Текущий</th>
                  <th scope="col">Прошлый</th>
                </tr>
              </thead>
              <tbody>
                {labels.map((label, index) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{ru(series[index])}</td>
                    <td>{ru(comparison[index])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </footer>
    </article>
  );
}

/* ── donut ──────────────────────────────────────────────────────────────── */

export type Slice = { label: string; value: number };

/** Part-to-whole, three slices, separated by a gap in the surface colour. */
export function Donut({
  slices,
  total,
  totalUnit,
  title,
  eyebrow,
}: {
  slices: readonly Slice[];
  total: string;
  totalUnit: string;
  title: string;
  eyebrow: string;
}) {
  const [ref, seen] = useInView<HTMLElement>();
  const progress = useDraw(seen, 1000);
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const gap = 6;

  /* Prefix sums computed per slice — no variable mutated across the render. */
  const arcs = slices.map((slice, index) => {
    const startShare = slices
      .slice(0, index)
      .reduce((sum, previous) => sum + previous.value, 0);
    const length = (slice.value / 100) * circumference;
    return {
      slot: index + 1,
      label: slice.label,
      value: slice.value,
      length: Math.max(0, length - gap),
      offset: (startShare / 100) * circumference + gap / 2,
    };
  });

  return (
    <article className="card donut-card" ref={ref}>
      <header className="card-head">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h3 className="card-title">{title}</h3>
        </div>
      </header>

      <div className="donut-body">
        <svg
          className="donut"
          viewBox="0 0 168 168"
          role="img"
          aria-label={`${title}: ${slices
            .map((slice) => `${slice.label} — ${slice.value}%`)
            .join(", ")}`}
        >
          <g transform="rotate(-90 84 84)">
            {arcs.map((arc) => (
              <circle
                key={arc.label}
                cx="84"
                cy="84"
                r={radius}
                className={`donut-arc slot-${arc.slot}`}
                strokeDasharray={`${arc.length * progress} ${circumference}`}
                strokeDashoffset={-arc.offset * progress}
              />
            ))}
          </g>
        </svg>
        <div className="donut-center">
          <Figure value={total} className="donut-total" active={seen} />
          <span>{totalUnit}</span>
        </div>
      </div>

      <ul className="donut-legend">
        {arcs.map((arc) => (
          <li key={arc.label}>
            <i className={`key slot-${arc.slot}`} />
            <span>{arc.label}</span>
            <b>{arc.value}%</b>
          </li>
        ))}
      </ul>
    </article>
  );
}

/* ── meters ─────────────────────────────────────────────────────────────── */

/** Ring meter: accent fill on a lighter step of the same ramp. */
export function Ring({ value, caption }: { value: number; caption?: string }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const progress = useDraw(seen, 900);
  const radius = 26;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="ring" ref={ref}>
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <circle className="ring-track" cx="32" cy="32" r={radius} />
        <circle
          className="ring-fill"
          cx="32"
          cy="32"
          r={radius}
          transform="rotate(-90 32 32)"
          strokeDasharray={`${(value / 100) * circumference * progress} ${circumference}`}
        />
      </svg>
      <b aria-hidden="true">{value}%</b>
      <span className="sr-only">{caption ? `${caption}: ${value}%` : `${value}%`}</span>
    </div>
  );
}

/** Horizontal bar meter — 4px rounded data-end, square against the baseline. */
export function BarMeter({ share, label }: { share: number; label: string }) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const progress = useDraw(seen, 900);
  return (
    <span className="bar" ref={ref} role="img" aria-label={label}>
      <i style={{ width: `${share * progress}%` }} />
    </span>
  );
}
