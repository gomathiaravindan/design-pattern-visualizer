import { useEffect, useMemo, useState } from 'react';
import { allPatterns, categories, categoryBlurb, findEntry, findPattern, patterns } from './patterns';
import { patternHref, useRoute } from './router';
import { Lesson } from './components/Lesson';
import { usePremium } from './premium';

type Theme = 'light' | 'dark';

function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'light' ? 'dark' : 'light'))];
}

export default function App() {
  const route = useRoute();
  const [theme, toggleTheme] = useTheme();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const currentId = route.page === 'pattern' ? route.id : null;

  useEffect(() => setMenuOpen(false), [currentId]);

  useEffect(() => {
    const entry = currentId ? findEntry(currentId) : null;
    document.title = entry
      ? `${entry.name} · Pattern Playground`
      : route.page === 'premium'
        ? 'Premium · Pattern Playground'
        : 'Pattern Playground · Design patterns, step by step';
  }, [currentId, route.page]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allPatterns;
    return allPatterns.filter((p) => p.name.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q));
  }, [query]);

  let content;
  if (route.page === 'home') {
    content = <Home />;
  } else if (route.page === 'premium') {
    content = <Premium />;
  } else {
    const pattern = findPattern(route.id);
    const entry = findEntry(route.id);
    content = pattern ? (
      <Lesson key={pattern.id} pattern={pattern} stepNumber={route.step} />
    ) : (
      <ComingSoon name={entry?.name} tagline={entry?.tagline} />
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="icon-btn menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle pattern list">
          ☰
        </button>
        <a href="#/" className="brand">
          <span className="brand-mark" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          Pattern <b>Playground</b>
        </a>
        <label className="search">
          <span aria-hidden>⌕</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patterns…" aria-label="Search patterns" />
        </label>
        <a href="#/premium" className="top-pro">
          <span className="pro-pill">PRO</span> Premium
        </a>
        <button className="icon-btn" onClick={toggleTheme} aria-label="Switch light or dark theme" title="Switch theme">
          {theme === 'light' ? '☾' : '☀'}
        </button>
      </header>

      <div className="layout">
        <nav className={`sidebar${menuOpen ? ' is-open' : ''}`} aria-label="Patterns">
          {categories.map((cat) => {
            const items = filtered.filter((p) => p.category === cat);
            if (items.length === 0) return null;
            return (
              <div key={cat} className="side-group">
                <div className="side-title">
                  {cat}
                  <small>{categoryBlurb[cat]}</small>
                </div>
                {items.map((p) => (
                  <a
                    key={p.id}
                    href={patternHref(p.id)}
                    className={`side-link${p.id === currentId ? ' is-active' : ''}${p.ready ? '' : ' is-soon'}`}
                  >
                    {p.name}
                    {!p.ready && <span className="soon">soon</span>}
                  </a>
                ))}
              </div>
            );
          })}
          {filtered.length === 0 && <p className="side-empty">No pattern matches “{query}”.</p>}
        </nav>
        <main className="content">{content}</main>
      </div>
    </div>
  );
}

function Home() {
  return (
    <div className="home">
      <section className="hero">
        <h1>Design patterns, one step at a time.</h1>
        <p>
          Each lesson starts with a real problem, shows the fix as an animated diagram, and walks through a short TypeScript
          example line by line. Plain English, no jargon walls. Good for learning, revising before interviews, and sharing
          with your team.
        </p>
        <a className="btn btn-primary" href={patternHref(patterns[0].id)}>
          Start with {patterns[0].name} →
        </a>
      </section>
      {categories.map((cat) => (
        <section key={cat} className="home-group">
          <h2>
            {cat} <small>{categoryBlurb[cat]}</small>
          </h2>
          <div className="grid">
            {allPatterns
              .filter((p) => p.category === cat)
              .map((p) => (
                <a key={p.id} href={patternHref(p.id)} className={`tile${p.ready ? '' : ' is-soon'}`}>
                  <div className="tile-top">
                    <strong>{p.name}</strong>
                    {p.ready ? <span className="badge badge-level">Ready</span> : <span className="soon">soon</span>}
                  </div>
                  <p>{p.tagline}</p>
                </a>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function ComingSoon({ name, tagline }: { name?: string; tagline?: string }) {
  return (
    <div className="coming-soon">
      <h1>{name ?? 'Pattern not found'}</h1>
      {tagline && <p className="tagline">{tagline}</p>}
      <p>{name ? 'This lesson is on its way.' : 'There is no pattern at this address.'} Meanwhile, try one that is ready:</p>
      <div className="grid">
        {patterns.map((p) => (
          <a key={p.id} href={patternHref(p.id)} className="tile">
            <div className="tile-top">
              <strong>{p.name}</strong>
            </div>
            <p>{p.tagline}</p>
          </a>
        ))}
      </div>
    </div>
  );
}

function Premium() {
  const premium = usePremium();
  return (
    <div className="premium">
      <section className="hero">
        <span className="pro-pill big">PREMIUM</span>
        <h1>Get interview-ready, pattern by pattern.</h1>
        <p>
          Every lesson stays free to learn from. Premium adds the interview practice on top: the questions interviewers
          actually ask about each pattern, with clear model answers in plain English.
        </p>
      </section>
      <div className="plans">
        <div className="plan">
          <h2>Free</h2>
          <ul className="checklist done">
            <li>All step-by-step lessons and animated diagrams</li>
            <li>TypeScript examples with line-by-line highlights</li>
            <li>Key points, when to use, common mistakes</li>
            <li>One sample interview question per pattern</li>
          </ul>
        </div>
        <div className="plan plan-pro">
          <h2>
            Premium <span className="pro-pill">PRO</span>
          </h2>
          <ul className="checklist done">
            <li>Everything in Free</li>
            <li>Full interview Q&amp;A for every pattern, with model answers</li>
            <li>New questions as more patterns are added</li>
          </ul>
          {premium ? (
            <p className="plan-note">You have Premium. Enjoy!</p>
          ) : (
            <>
              <button className="btn btn-primary" disabled>
                Subscribe (coming soon)
              </button>
              <p className="plan-note">Checkout is not switched on yet. Pricing will be shown here.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
