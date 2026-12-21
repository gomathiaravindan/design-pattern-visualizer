import type { ReactNode } from 'react';

/** Turns `code` into <code>, blank lines into paragraphs, and "• " lines into a list. */
export function RichText({ text }: { text: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split('\n');
        if (lines.every((l) => l.trim().startsWith('•'))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.trim().replace(/^•\s*/, ''))}</li>
              ))}
            </ul>
          );
        }
        if (lines.some((l) => l.trim().startsWith('•'))) {
          const head = lines.filter((l) => !l.trim().startsWith('•'));
          const items = lines.filter((l) => l.trim().startsWith('•'));
          return (
            <div key={i}>
              <p>{inline(head.join(' '))}</p>
              <ul>
                {items.map((l, j) => (
                  <li key={j}>{inline(l.trim().replace(/^•\s*/, ''))}</li>
                ))}
              </ul>
            </div>
          );
        }
        return <p key={i}>{inline(lines.join(' '))}</p>;
      })}
    </>
  );
}

export function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 1 ? <code key={i}>{part.slice(1, -1)}</code> : part,
  );
}
