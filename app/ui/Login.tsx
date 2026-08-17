"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { appConfig } from "../data/dashboard";

/** Printer's registration cross — the mark used to align colour plates. */
function RegMark({ className }: { className?: string }) {
  return (
    <svg className={`reg-mark ${className ?? ""}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="6.5" />
      <path d="M12 0v8M12 16v8M0 12h8M16 12h8" />
    </svg>
  );
}

/** Press control strip: an ordered ink-density ramp, as printed on a proof sheet. */
function DensityStrip() {
  return (
    <div className="density-strip" aria-hidden="true">
      {[12, 25, 40, 55, 70, 85, 100].map((step) => (
        <i key={step} style={{ "--density": step / 100 } as CSSProperties} />
      ))}
    </div>
  );
}

export function Login({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok) onSuccess();
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="gate">
      <div className="gate-grain" aria-hidden="true" />
      <div className="gate-wash" aria-hidden="true" />
      <RegMark className="reg-tl" />
      <RegMark className="reg-br" />

      <section className="gate-form">
        <div className="brand" style={{ "--stagger": "0ms" } as CSSProperties}>
          <span className="brand-mark">Ш</span>
          <span>ШЕФ</span>
        </div>

        <p className="eyebrow gate-eyebrow" style={{ "--stagger": "90ms" } as CSSProperties}>
          <i className="pulse" />
          Закрытый отчёт · 2026
        </p>

        <h1 className="gate-title">
          <span className="line" style={{ "--stagger": "150ms" } as CSSProperties}>
            <b>Результаты</b>
          </span>
          <span className="line" style={{ "--stagger": "240ms" } as CSSProperties}>
            <b>
              <em>в фокусе.</em>
            </b>
          </span>
        </h1>

        <p className="gate-copy" style={{ "--stagger": "340ms" } as CSSProperties}>
          Аналитика медиаагентства по спецпроектам и избирательной кампании
          в Калужской области.
        </p>

        <form onSubmit={submit} style={{ "--stagger": "420ms" } as CSSProperties}>
          <label htmlFor="password">Пароль доступа</label>
          <div className={`field ${error ? "error" : ""}`}>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError(false);
              }}
              placeholder="Введите пароль"
              autoComplete="current-password"
              aria-invalid={error}
              aria-describedby="password-note"
            />
            <button type="submit" disabled={pending || password.length === 0}>
              <span className="sr-only">Открыть отчёт</span>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M4 12h15M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
          <p className="field-note" id="password-note" role={error ? "alert" : undefined}>
            {error ? "Пароль не подошёл. Проверьте раскладку и попробуйте снова." : "Доступ только для команды агентства"}
          </p>
        </form>

        <DensityStrip />
      </section>

      <aside className="gate-proof" aria-hidden="true">
        <div className="proof-card">
          <div className="proof-head">
            <span>MEDIA PERFORMANCE</span>
            <i>
              <span className="pulse" />
              LIVE
            </i>
          </div>

          <div className="proof-total">
            <span>Суммарный охват</span>
            <strong>{appConfig.totalReach}</strong>
            <em>{appConfig.totalDelta}</em>
          </div>

          <div className="proof-chart">
            {[20, 31, 26, 44, 51, 48, 66, 61, 82, 94].map((height, index) => (
              <i
                key={height}
                style={
                  {
                    "--h": `${height}%`,
                    "--stagger": `${520 + index * 55}ms`,
                  } as CSSProperties
                }
                className={index === 9 ? "peak" : ""}
              />
            ))}
          </div>
          <div className="proof-axis">
            <span>ИЮНЬ</span>
            <span>ИЮЛЬ</span>
            <span>АВГУСТ</span>
          </div>
        </div>

        <div className="proof-chip chip-er">
          <span>Вовлечённость</span>
          <strong>5,7%</strong>
          <em>↗ 1,2 п.п.</em>
        </div>

        <div className="proof-chip chip-tone">
          <div className="chip-ring">74%</div>
          <span>
            Позитивная
            <br />
            тональность
          </span>
        </div>
      </aside>
    </main>
  );
}
