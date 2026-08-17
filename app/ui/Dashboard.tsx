"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  appConfig,
  electionsData,
  specialData,
  type ContentItem,
  type Metric,
} from "../data/dashboard";
import { BarMeter, Donut, Figure, GrowthChart, Ring, Sparkline } from "./charts";
import { Login } from "./Login";
import { useInView } from "./motion";

type SectionKey = "special" | "elections";

/* ── small pieces ───────────────────────────────────────────────────────── */

/** Wraps a block so it lifts into place the first time it is scrolled to. */
function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "article" | "aside";
}) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <Tag
      ref={ref}
      className={`reveal ${seen ? "in" : ""} ${className}`.trim()}
      style={{ "--stagger": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

/** Delta chip. Direction is carried by an arrow and a word, never by colour alone. */
function Delta({ value }: { value: string }) {
  const negative = value.trim().startsWith("-");
  return (
    <span className={`delta ${negative ? "down" : "up"}`}>
      <i aria-hidden="true">{negative ? "↓" : "↑"}</i>
      {value}
      <span className="sr-only">{negative ? " — снижение" : " — рост"}</span>
    </span>
  );
}

function StatTile({ metric, index }: { metric: Metric; index: number }) {
  return (
    <Reveal as="article" className="tile" delay={index * 70}>
      <p className="tile-label">{metric.label}</p>
      <Figure value={metric.value} className="tile-value" />
      <div className="tile-foot">
        <Delta value={metric.delta} />
        <span className="tile-hint">{metric.hint}</span>
      </div>
      <Sparkline points={metric.spark} label={`Динамика: ${metric.label}`} />
    </Reveal>
  );
}

function StatRow({ metrics, compact = false }: { metrics: readonly Metric[]; compact?: boolean }) {
  return (
    <section className={`tile-row ${compact ? "compact" : ""}`} aria-label="Ключевые показатели">
      {metrics.map((metric, index) => (
        <StatTile metric={metric} index={index} key={metric.label} />
      ))}
    </section>
  );
}

function ContentCard({ item, index }: { item: ContentItem; index: number }) {
  return (
    <Reveal as="article" delay={index * 70} className="clipping-wrap">
      <a className="clipping" href={item.link} target="_blank" rel="noreferrer">
        <div className={`clipping-plate plate-${index % 3}`} aria-hidden="true">
          <span className="clipping-source">{item.source}</span>
          <p className="clipping-lede">{item.title}</p>
        </div>
        <div className="clipping-body">
          <h4>{item.title}</h4>
          <dl className="clipping-stats">
            <div>
              <dt>Просмотры</dt>
              <dd>{item.views}</dd>
            </div>
            <div>
              <dt>Реакции</dt>
              <dd>{item.reactions}</dd>
            </div>
          </dl>
        </div>
      </a>
    </Reveal>
  );
}

function ContentGrid({ items, small = false }: { items: readonly ContentItem[]; small?: boolean }) {
  return (
    <div className={`clipping-grid ${small ? "small" : ""}`}>
      {items.map((item, index) => (
        <ContentCard item={item} index={index} key={item.title} />
      ))}
    </div>
  );
}

function SectionHead({
  eyebrow,
  title,
  note,
}: {
  eyebrow: string;
  title: string;
  note?: string;
}) {
  return (
    <Reveal className="section-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {note ? <span className="section-note">{note}</span> : null}
    </Reveal>
  );
}

/* ── chapter opener (ink plate) ─────────────────────────────────────────── */

function Chapter({
  eyebrow,
  title,
  headline,
  children,
}: {
  eyebrow: string;
  title: string;
  headline: { value: string; unit: string; note: string };
  children?: React.ReactNode;
}) {
  const [ref, seen] = useInView<HTMLElement>();
  return (
    <section className={`plate plate-ink chapter ${seen ? "in" : ""}`} ref={ref}>
      <div className="chapter-lead">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </div>
      <div className="chapter-figure">
        <Figure value={headline.value} className="hero-figure" active={seen} />
        <p className="hero-unit">{headline.unit}</p>
        <p className="hero-note">{headline.note}</p>
      </div>
      {children}
    </section>
  );
}

/* ── screen ─────────────────────────────────────────────────────────────── */

export function Dashboard() {
  const [authState, setAuthState] = useState<"checking" | "granted" | "denied">("checking");
  const [section, setSection] = useState<SectionKey>("special");
  const [periodId, setPeriodId] = useState(specialData.periods[specialData.periods.length - 1].id);

  useEffect(() => {
    fetch("/api/session")
      .then((response) => response.json())
      .then((result: { authenticated: boolean }) =>
        setAuthState(result.authenticated ? "granted" : "denied"),
      )
      .catch(() => setAuthState("denied"));
  }, []);

  if (authState === "checking") {
    return (
      <main className="booting">
        <span className="brand-mark">Ш</span>
        <p>Проверяем доступ</p>
      </main>
    );
  }
  if (authState === "denied") return <Login onSuccess={() => setAuthState("granted")} />;

  const period =
    specialData.periods.find((item) => item.id === periodId) ?? specialData.periods[0];

  const logout = async () => {
    await fetch("/api/session", { method: "DELETE" });
    setAuthState("denied");
  };

  /* A new section is a new chapter — start it from the top. */
  const openSection = (next: SectionKey) => {
    setSection(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="run">
      <aside className="rail">
        <div className="brand">
          <span className="brand-mark">Ш</span>
          <span>ШЕФ</span>
        </div>

        <p className="rail-label">Направления</p>
        <nav className="rail-nav" aria-label="Разделы отчёта">
          <button
            type="button"
            className={section === "special" ? "active" : ""}
            aria-current={section === "special" ? "page" : undefined}
            onClick={() => openSection("special")}
          >
            <i>01</i>
            <span>Спецпроекты</span>
          </button>
          <button
            type="button"
            className={section === "elections" ? "active" : ""}
            aria-current={section === "elections" ? "page" : undefined}
            onClick={() => openSection("elections")}
          >
            <i>02</i>
            <span>Выборы в Госдуму</span>
          </button>
        </nav>

        <div className="rail-total">
          <p>Общий охват</p>
          <strong>{appConfig.totalReach}</strong>
          <small>
            <i className="pulse" />
            {appConfig.totalDelta}
          </small>
        </div>

        <button type="button" className="rail-user" onClick={logout}>
          <span className="avatar">АК</span>
          <span className="rail-user-name">
            <b>Алексей К.</b>
            <small>Руководитель</small>
          </span>
          <span className="rail-user-exit">Выйти</span>
        </button>
      </aside>

      <div className="sheet">
        <header className="masthead">
          <p className="crumbs">
            <span>ШЕФ</span>
            <i aria-hidden="true">/</i>
            <b>Отчётность</b>
          </p>
          <p className="masthead-meta">
            <i className="pulse" />
            Обновлено {appConfig.updatedAt}
          </p>
          <span className="stamp">Confidential</span>
        </header>

        <div className="edition" key={section}>
          {section === "special" ? (
            <>
              <Chapter
                eyebrow={specialData.eyebrow}
                title={specialData.title}
                headline={specialData.headline}
              />

              <div className="plate plate-paper">
                <StatRow metrics={specialData.metrics} />

                <div className="split">
                  <GrowthChart
                    {...specialData.chart}
                    title="Рост просмотров"
                    eyebrow="Динамика · 12 недель"
                  />

                  <Reveal as="article" className="card plan-card" delay={80}>
                    <header className="card-head">
                      <div>
                        <p className="eyebrow">Выполнение</p>
                        <h3 className="card-title">{specialData.plan.label}</h3>
                      </div>
                    </header>
                    <p className="plan-value">
                      <Figure value={`${specialData.plan.done}%`} />
                    </p>
                    <BarMeter
                      share={Math.min(100, specialData.plan.done)}
                      label={`План выполнен на ${specialData.plan.done}%`}
                    />
                    <p className="plan-note">
                      Плановый показатель периода перевыполнен на{" "}
                      {specialData.plan.done - 100}%.
                    </p>
                  </Reveal>
                </div>

                <section className="block">
                  <SectionHead
                    eyebrow="Двухнедельные срезы"
                    title="Периоды отчёта"
                    note={`${specialData.periods.length} периодов`}
                  />

                  <Reveal className="period-strip-wrap">
                    <div className="period-strip" role="tablist" aria-label="Периоды отчёта">
                      {specialData.periods.map((item, index) => (
                        <button
                          type="button"
                          role="tab"
                          aria-selected={periodId === item.id}
                          className={periodId === item.id ? "active" : ""}
                          key={item.id}
                          onClick={() => setPeriodId(item.id)}
                        >
                          <i>{String(index + 1).padStart(2, "0")}</i>
                          <b>{item.short}</b>
                          <span>{item.views}</span>
                        </button>
                      ))}
                    </div>
                  </Reveal>

                  <Reveal as="article" className="card period-panel" key={period.id}>
                    <header className="period-head">
                      <div>
                        <p className="eyebrow">Выбранный период</p>
                        <h3>{period.label}</h3>
                      </div>
                      <dl className="period-stats">
                        <div>
                          <dt>Публикации</dt>
                          <dd>{period.publications}</dd>
                        </div>
                        <div>
                          <dt>Просмотры</dt>
                          <dd>{period.views}</dd>
                        </div>
                        <div>
                          <dt>Реакции</dt>
                          <dd>{period.reactions}</dd>
                        </div>
                        <div>
                          <dt>ER</dt>
                          <dd>{period.er}</dd>
                        </div>
                      </dl>
                    </header>

                    <div className="period-body">
                      <div>
                        <h4 className="sub">Лучшие публикации</h4>
                        <ContentGrid items={period.content} />
                      </div>

                      <aside className="trends">
                        <p className="eyebrow">Комментарийные тренды</p>
                        <h4>Что обсуждает аудитория</h4>
                        <ul>
                          {period.trends.map((trend) => (
                            <li key={trend}>{trend}</li>
                          ))}
                        </ul>
                        <div className="tone-summary">
                          <Ring
                            value={specialData.sentiment.value}
                            caption="Позитивная тональность"
                          />
                          <p>
                            <b>Позитивная тональность</b>
                            <small>{specialData.sentiment.note}</small>
                          </p>
                        </div>
                      </aside>
                    </div>
                  </Reveal>
                </section>
              </div>
            </>
          ) : (
            <>
              <Chapter
                eyebrow={electionsData.eyebrow}
                title={electionsData.title}
                headline={electionsData.headline}
              >
                <p className="chapter-status">
                  <span className="status-flag">ТОП-зона</span>
                  {electionsData.status}
                </p>
              </Chapter>

              <div className="plate plate-paper">
                <StatRow metrics={electionsData.metrics} />

                <div className="split">
                  <GrowthChart
                    {...electionsData.chart}
                    title="Рост просмотров"
                    eyebrow="Динамика · 12 недель"
                  />
                  <Donut
                    slices={electionsData.sources.slices}
                    total={electionsData.sources.total}
                    totalUnit={electionsData.sources.totalUnit}
                    title="Источники трафика"
                    eyebrow="Структура охвата"
                  />
                </div>

                <section className="block">
                  <SectionHead
                    eyebrow="Рейтинг"
                    title="Топ пабликов"
                    note="По просмотрам за период"
                  />
                  <Reveal as="article" className="card publics">
                    <div className="publics-scroll">
                      <table>
                        <caption className="sr-only">
                          Паблики по числу просмотров за отчётный период
                        </caption>
                        <thead>
                          <tr>
                            <th scope="col">Паблик</th>
                            <th scope="col">Доля просмотров</th>
                            <th scope="col">Постов</th>
                            <th scope="col">Просмотры</th>
                          </tr>
                        </thead>
                        <tbody>
                          {electionsData.publics.map((item) => (
                            <tr key={item.name}>
                              <th scope="row">
                                <a
                                  href={`https://t.me/${item.handle.slice(1)}`}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <b>{item.name}</b>
                                  <small>{item.handle}</small>
                                </a>
                              </th>
                              <td className="cell-bar">
                                <BarMeter
                                  share={item.share}
                                  label={`${item.name}: ${item.share}% от лидера`}
                                />
                              </td>
                              <td className="num">{item.posts}</td>
                              <td className="num strong">{item.views}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Reveal>
                </section>

                <section className="block">
                  <SectionHead
                    eyebrow="Комментарийные тренды"
                    title="Темы и тональность"
                    note="Доля позитивных упоминаний"
                  />
                  <div className="tone-grid">
                    {electionsData.trends.map((trend, index) => (
                      <Reveal as="article" className="card tone-card" delay={index * 70} key={trend.title}>
                        <Ring value={trend.value} caption={`${trend.title}, позитивные упоминания`} />
                        <div>
                          <h4>{trend.title}</h4>
                          <p className="tone-tag">{trend.tone}</p>
                          <p>{trend.text}</p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </section>

                <section className="block">
                  <SectionHead
                    eyebrow="Лучшие материалы"
                    title="Примеры контента"
                    note="По суммарной вовлечённости"
                  />
                  <ContentGrid items={electionsData.content} />
                </section>

                <section className="block subprojects">
                  <SectionHead
                    eyebrow="Отдельные направления"
                    title="Скляр и ДЭГ"
                    note="Два самостоятельных медиаконтура"
                  />
                  {electionsData.subprojects.map((project) => (
                    <Reveal as="article" className="card subproject" key={project.id}>
                      <header>
                        <p className="eyebrow">{project.kicker}</p>
                        <h3>{project.title}</h3>
                      </header>
                      <StatRow metrics={project.metrics} compact />
                      <h4 className="sub">Лучшие публикации</h4>
                      <ContentGrid items={project.content} small />
                    </Reveal>
                  ))}
                </section>
              </div>
            </>
          )}
        </div>

        <footer className="colophon">
          <div className="brand">
            <span className="brand-mark">Ш</span>
            <span>ШЕФ</span>
          </div>
          <p>Внутренняя аналитика · конфиденциально</p>
          <span>2026</span>
        </footer>
      </div>
    </div>
  );
}
