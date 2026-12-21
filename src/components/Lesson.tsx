import { useCallback, useEffect, useState } from 'react';
import type { Pattern } from '../patterns/types';
import { findEntry } from '../patterns';
import { go, patternHref } from '../router';
import { CodeBlock } from './CodeBlock';
import { Diagram, flowDuration } from './Diagram';
import { RichText, inline } from './RichText';
import { FREE_INTERVIEW_QUESTIONS, PREMIUM_HREF, usePremium } from '../premium';

const AUTOPLAY_READ_MS = 6500;

type Tab = 'points' | 'when' | 'mistakes' | 'interview';

export function Lesson({ pattern, stepNumber }: { pattern: Pattern; stepNumber: number }) {
  const total = pattern.steps.length;
  const index = Math.min(Math.max(stepNumber, 1), total) - 1;
  const step = pattern.steps[index];
  const [playKey, setPlayKey] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tab, setTab] = useState<Tab>('points');
  const premium = usePremium();

  const goTo = useCallback((i: number) => go(patternHref(pattern.id, Math.min(Math.max(i, 0), total - 1) + 1)), [pattern.id, total]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);
  const replay = useCallback(() => setPlayKey((k) => k + 1), []);

  // Fix out-of-range step numbers in the URL.
  useEffect(() => {
    if (stepNumber !== index + 1) go(patternHref(pattern.id, index + 1));
  }, [stepNumber, index, pattern.id]);

  // Autoplay: wait for the dots to finish, give time to read, then move on.
  useEffect(() => {
    if (!playing) return;
    if (index >= total - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(next, flowDuration(step) + AUTOPLAY_READ_MS);
    return () => clearTimeout(t);
  }, [playing, index, total, step, next, playKey]);

  // Keyboard: arrows to move, R to replay, Space to play or pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'r' || e.key === 'R') replay();
      else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else return;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, replay]);

  const codeText = step.altCode?.code ?? pattern.code;
  const codeLabel = step.altCode?.label ?? `${pattern.name} example`;

  return (
    <div className="lesson">
      <section className="lesson-main">
        <header className="lesson-head">
          <div className="crumbs">
            {pattern.category} · Pattern {pattern.name}
          </div>
          <div className="title-row">
            <h1>{pattern.name}</h1>
            <div className="badges">
              <span className="badge">⏱ {pattern.minutes} min</span>
              <span className="badge badge-level">{pattern.level}</span>
              <span className="badge badge-steps">{total} steps</span>
            </div>
          </div>
          <p className="tagline">{pattern.tagline}</p>
          <p className="analogy">
            <span className="analogy-tag">In real life</span>
            {pattern.analogy}
          </p>
        </header>

        <div className="stage">
          <Diagram pattern={pattern} step={step} playKey={playKey * 1000 + index} />
          <div className="stage-foot">
            <div className="legend">
              <span><i className="lg lg-uses" />knows about</span>
              <span><i className="lg lg-implements" />implements</span>
              <span><i className="lg lg-call" />message sent</span>
              {step.edges.some((id) => id.startsWith('bad')) && (
                <span><i className="lg lg-bad" />tight coupling</span>
              )}
            </div>
            <div className="stage-controls">
              <button className="icon-btn" onClick={replay} title="Replay this step (R)" aria-label="Replay this step">
                ↻
              </button>
              <button
                className="icon-btn"
                onClick={() => setPlaying((p) => !p)}
                title={playing ? 'Pause (Space)' : 'Play all steps (Space)'}
                aria-label={playing ? 'Pause' : 'Play all steps'}
              >
                {playing ? '❚❚' : '▶'}
              </button>
            </div>
          </div>
        </div>

        <nav className="timeline" aria-label="Steps">
          <div className="timeline-head">
            <span>In this lesson</span>
            <span>
              Step {index + 1} of {total}
            </span>
          </div>
          <ol>
            {pattern.steps.map((s, i) => (
              <li key={i} className={i === index ? 'is-current' : i < index ? 'is-done' : ''}>
                <a href={patternHref(pattern.id, i + 1)} title={s.title} aria-current={i === index ? 'step' : undefined}>
                  <span className="dot">{i < index ? '✓' : i + 1}</span>
                  <span className="dot-label">{s.tag}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <CodeBlock code={codeText} label={codeLabel} ranges={step.code} />
      </section>

      <aside className="lesson-side">
        <article className="step-card" aria-live="polite">
          <div className="step-top">
            <span className="step-count">
              Step {index + 1} / {total}
            </span>
            <span className={`tag tag-${step.tag.toLowerCase()}`}>{step.tag}</span>
          </div>
          <h2>{step.title}</h2>
          <div className="step-body">
            <RichText text={step.body} />
          </div>
          {step.keyIdea && (
            <div className="key-idea">
              <span className="key-icon">💡</span>
              <div>
                <div className="key-title">Key idea</div>
                <div>{inline(step.keyIdea)}</div>
              </div>
            </div>
          )}
          <div className="step-nav">
            <button className="btn" onClick={prev} disabled={index === 0}>
              ← Back
            </button>
            {index < total - 1 ? (
              <button className="btn btn-primary" onClick={next}>
                Next: {pattern.steps[index + 1].title.split(',')[0]} →
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => setTab('interview')}>
                {premium ? 'Practise interview questions ↓' : 'Try an interview question ↓'}
              </button>
            )}
          </div>
          <div className="kbd-hint">
            <kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> play
          </div>
        </article>

        <section className="card">
          <h3>You will learn</h3>
          <ul className="checklist">
            {pattern.youWillLearn.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="card notes">
          <div className="tabs" role="tablist">
            {(
              [
                ['points', 'Key points'],
                ['when', 'When to use'],
                ['mistakes', 'Mistakes'],
                ['interview', 'Interview'],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>
                {label}
                {id === 'interview' && !premium && <span className="pro-pill">PRO</span>}
              </button>
            ))}
          </div>
          {tab === 'points' && (
            <>
              <ul className="bullets">
                {pattern.keyPoints.map((p, i) => (
                  <li key={i}>{inline(p)}</li>
                ))}
              </ul>
              <h4>Where you see it</h4>
              <ul className="bullets">
                {pattern.realWorld.map((p, i) => (
                  <li key={i}>{inline(p)}</li>
                ))}
              </ul>
            </>
          )}
          {tab === 'when' && (
            <>
              <h4 className="good">Use it when</h4>
              <ul className="bullets">
                {pattern.useWhen.map((p, i) => (
                  <li key={i}>{inline(p)}</li>
                ))}
              </ul>
              <h4 className="bad">Skip it when</h4>
              <ul className="bullets">
                {pattern.avoidWhen.map((p, i) => (
                  <li key={i}>{inline(p)}</li>
                ))}
              </ul>
              {pattern.related && pattern.related.length > 0 && (
                <>
                  <h4>Do not confuse with</h4>
                  <ul className="bullets">
                    {pattern.related.map((r) => {
                      const entry = findEntry(r.id);
                      return (
                        <li key={r.id}>
                          <a href={patternHref(r.id)}>{entry?.name ?? r.id}</a>: {r.difference}
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </>
          )}
          {tab === 'mistakes' && (
            <ul className="bullets warn">
              {pattern.mistakes.map((p, i) => (
                <li key={i}>{inline(p)}</li>
              ))}
            </ul>
          )}
          {tab === 'interview' && (
            <div className="qa">
              {(premium ? pattern.interview : pattern.interview.slice(0, FREE_INTERVIEW_QUESTIONS)).map((qa, i) => (
                <details key={i}>
                  <summary>{qa.q}</summary>
                  <p>{inline(qa.a)}</p>
                </details>
              ))}
              {!premium && pattern.interview.length > FREE_INTERVIEW_QUESTIONS && (
                <div className="locked">
                  {pattern.interview.slice(FREE_INTERVIEW_QUESTIONS).map((qa, i) => (
                    <div key={i} className="locked-q" aria-hidden>
                      <span>🔒</span> {qa.q}
                    </div>
                  ))}
                  <div className="locked-cta">
                    <strong>
                      {pattern.interview.length - FREE_INTERVIEW_QUESTIONS} more interview questions with model answers
                    </strong>
                    <span>Available with Premium, for every pattern.</span>
                    <a className="btn btn-primary" href={PREMIUM_HREF}>
                      Unlock with Premium
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </aside>
    </div>
  );
}
