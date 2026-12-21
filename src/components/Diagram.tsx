import { useEffect, useMemo, useRef, useState } from 'react';
import type { DiagramEdge, DiagramNode, Pattern, Step } from '../patterns/types';
import { CANVAS, NODE, edgeGeometry, pointOnQuad, type EdgeGeometry } from './geometry';

export const FLOW_MS = 1100;
const FLOW_GAP_MS = 250;

/** How long the moving dots of a step take in total. */
export function flowDuration(step: Step): number {
  const groups = step.flow?.length ?? 0;
  return groups === 0 ? 0 : groups * FLOW_MS + (groups - 1) * FLOW_GAP_MS;
}

interface Props {
  pattern: Pattern;
  step: Step;
  /** Changes whenever the animation should start again. */
  playKey: number;
}

export function Diagram({ pattern, step, playKey }: Props) {
  const nodeById = useMemo(() => new Map(pattern.nodes.map((n) => [n.id, n])), [pattern]);
  const geometry = useMemo(() => {
    const map = new Map<string, EdgeGeometry>();
    for (const e of pattern.edges) {
      const a = nodeById.get(e.from);
      const b = nodeById.get(e.to);
      if (a && b) map.set(e.id, edgeGeometry(a, b, e.curve));
    }
    return map;
  }, [pattern, nodeById]);

  const visibleNodes = new Set(step.nodes);
  const visibleEdges = new Set(step.edges);
  const highlight = new Set(step.highlight ?? []);
  const dim = new Set(step.dim ?? []);
  const notesDelay = flowDuration(step);

  return (
    <svg
      className="diagram"
      viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
      role="img"
      aria-label={`Diagram for step: ${step.title}`}
    >
      <defs>
        <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.2" className="grid-dot" />
        </pattern>
        {(['uses', 'call', 'bad'] as const).map((k) => (
          <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" className={`arrow arrow-${k}`} />
          </marker>
        ))}
        <marker id="arrow-implements" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto-start-reverse">
          <path d="M 1 1 L 11 6 L 1 11 z" className="arrow arrow-implements" />
        </marker>
      </defs>
      <rect width={CANVAS.width} height={CANVAS.height} fill="url(#dots)" />

      {pattern.edges.map((e) =>
        visibleEdges.has(e.id) ? (
          <Edge key={`${e.id}-${playKey}`} edge={e} geo={geometry.get(e.id)!} />
        ) : null,
      )}

      {pattern.nodes.map((n) => (
        <Node
          key={n.id}
          node={n}
          visible={visibleNodes.has(n.id)}
          highlight={highlight.has(n.id)}
          dim={dim.has(n.id)}
        />
      ))}

      <FlowDots key={`flow-${playKey}`} step={step} geometry={geometry} />

      {Object.entries(step.notes ?? {}).map(([id, text]) => {
        const n = nodeById.get(id);
        return n ? <Note key={`${id}-${playKey}`} node={n} text={text} delay={notesDelay} /> : null;
      })}
    </svg>
  );
}

function Edge({ edge, geo }: { edge: DiagramEdge; geo: EdgeGeometry }) {
  return (
    <g className={`edge edge-${edge.kind}`}>
      <path d={geo.d} className="edge-line" pathLength={1} markerEnd={`url(#arrow-${edge.kind})`} />
      {edge.label && (
        <g className="edge-label" transform={`translate(${geo.mid.x} ${geo.mid.y})`}>
          <rect x={-edge.label.length * 3.6 - 8} y={-11} width={edge.label.length * 7.2 + 16} height={22} rx={11} />
          <text textAnchor="middle" dy="4">
            {edge.label}
          </text>
        </g>
      )}
    </g>
  );
}

function Node({ node, visible, highlight, dim }: { node: DiagramNode; visible: boolean; highlight: boolean; dim: boolean }) {
  const x = node.x - NODE.width / 2;
  const y = node.y - NODE.height / 2;
  const cls = ['node', `node-${node.kind}`, visible ? 'is-visible' : 'is-hidden', highlight && 'is-highlight', dim && 'is-dim']
    .filter(Boolean)
    .join(' ');
  return (
    <g className={cls} aria-hidden={!visible}>
      <rect x={x} y={y} width={NODE.width} height={NODE.height} rx={node.kind === 'interface' ? 6 : 14} className="node-box" />
      {node.icon && (
        <text x={x + 26} y={node.y + 7} textAnchor="middle" className="node-icon">
          {node.icon}
        </text>
      )}
      <text x={node.icon ? x + 50 : node.x} y={node.y - 3} textAnchor={node.icon ? 'start' : 'middle'} className="node-label">
        {node.label}
      </text>
      {node.sublabel && (
        <text x={node.icon ? x + 50 : node.x} y={node.y + 15} textAnchor={node.icon ? 'start' : 'middle'} className="node-sublabel">
          {node.sublabel}
        </text>
      )}
    </g>
  );
}

function Note({ node, text, delay }: { node: DiagramNode; text: string; delay: number }) {
  const shown = text.length > 40 ? `${text.slice(0, 39)}…` : text;
  const width = shown.length * 7 + 20;
  // Keep the bubble inside the canvas.
  const cx = Math.max(width / 2 + 4, Math.min(CANVAS.width - width / 2 - 4, node.x));
  const y = node.y - NODE.height / 2 - 34;
  return (
    <g className="note" style={{ animationDelay: `${delay}ms` }}>
      <rect x={cx - width / 2} y={y} width={width} height={26} rx={8} />
      <text x={cx} y={y + 17} textAnchor="middle">
        {shown}
      </text>
      <title>{text}</title>
    </g>
  );
}

/** Dots that travel along "flow" edges, one group after another. */
function FlowDots({ step, geometry }: { step: Step; geometry: Map<string, EdgeGeometry> }) {
  const groups = step.flow ?? [];
  const [now, setNow] = useState(0);
  const start = useRef<number | null>(null);
  const total = flowDuration(step);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (groups.length === 0 || reduceMotion) return;
    let frame = 0;
    const tick = (t: number) => {
      if (start.current === null) start.current = t;
      const elapsed = t - start.current;
      setNow(elapsed);
      if (elapsed < total) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [groups.length, total, reduceMotion]);

  if (reduceMotion) return null;

  return (
    <g className="flow">
      {groups.flatMap((group, gi) => {
        const begin = gi * (FLOW_MS + FLOW_GAP_MS);
        const t = (now - begin) / FLOW_MS;
        if (t <= 0 || t >= 1) return [];
        const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        return group.map((edgeId) => {
          const g = geometry.get(edgeId);
          if (!g) return null;
          const p = pointOnQuad(g.start, g.control, g.end, eased);
          return (
            <g key={`${gi}-${edgeId}`}>
              <circle cx={p.x} cy={p.y} r={11} className="flow-halo" />
              <circle cx={p.x} cy={p.y} r={6} className="flow-dot" />
            </g>
          );
        });
      })}
    </g>
  );
}

function useReducedMotion() {
  const [reduce, setReduce] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const on = () => setReduce(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduce;
}
