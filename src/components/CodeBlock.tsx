import { useEffect, useRef, useState, type ReactNode } from 'react';

const KEYWORDS = new Set(
  'abstract as async await break case catch class const constructor continue default delete do else enum export extends false finally for from function get if implements import in instanceof interface let new null private protected public readonly return set static super switch this throw true try type typeof undefined var void while yield'.split(' '),
);
const TYPES = new Set('string number boolean void any unknown never object'.split(' '));

const TOKEN = /(\/\/.*$)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;

/** Tiny TypeScript highlighter: enough for short teaching examples. */
export function highlightLine(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let m: RegExpExecArray | null;
  let i = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    const [text, comment, str, num, word] = m;
    let cls: string | undefined;
    if (comment) cls = 'tok-comment';
    else if (str) cls = 'tok-string';
    else if (num) cls = 'tok-number';
    else if (word) {
      if (KEYWORDS.has(word)) cls = 'tok-keyword';
      else if (TYPES.has(word)) cls = 'tok-type';
      else if (/^[A-Z]/.test(word)) cls = 'tok-class';
      else if (line[TOKEN.lastIndex] === '(') cls = 'tok-fn';
    }
    out.push(cls ? <span key={i++} className={cls}>{text}</span> : text);
  }
  return out;
}

interface Props {
  code: string;
  label: string;
  /** 1-based inclusive line ranges to highlight. */
  ranges?: [number, number][];
}

export function CodeBlock({ code, label, ranges = [] }: Props) {
  const lines = code.split('\n');
  const isLit = (n: number) => ranges.some(([a, b]) => n >= a && n <= b);
  const scroller = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const first = ranges.length ? Math.min(...ranges.map((r) => r[0])) : 0;

  // Bring the highlighted lines into view inside the code box only (never scroll the page).
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const row = box.querySelector<HTMLElement>(`[data-line="${first}"]`);
    const top = row ? Math.max(0, row.offsetTop - 24) : 0;
    box.scrollTo({ top, behavior: 'smooth' });
  }, [first, code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked; ignore */
    }
  };

  return (
    <div className="code">
      <div className="code-head">
        <span className="code-lang">TS</span>
        <span className="code-label">{label}</span>
        <button className="btn-ghost small" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="code-body" ref={scroller}>
        <pre>
          {lines.map((line, idx) => {
            const n = idx + 1;
            const lit = isLit(n);
            return (
              <div key={n} data-line={n} className={`code-line${lit ? ' is-lit' : ''}${ranges.length && !lit ? ' is-faded' : ''}`}>
                <span className="code-num">{n}</span>
                <code>{line.length ? highlightLine(line) : ' '}</code>
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
