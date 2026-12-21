export type Category = 'Creational' | 'Structural' | 'Behavioral';

export type NodeKind = 'class' | 'interface' | 'object' | 'client';

export interface DiagramNode {
  id: string;
  /** Main label, e.g. the class name. */
  label: string;
  /** Small text under the label, e.g. "interface" or "EmailUser". */
  sublabel?: string;
  kind: NodeKind;
  /** Centre position inside an 800 x 440 canvas. */
  x: number;
  y: number;
  /** Optional emoji or short icon shown on the left of the box. */
  icon?: string;
}

/**
 * - `uses`: solid arrow, "A knows about B"
 * - `implements`: dashed arrow with a hollow head, "A follows B's contract"
 * - `call`: arrow used when something is sent at runtime (gets moving dots)
 * - `bad`: red arrow used to show the problem before the pattern
 */
export type EdgeKind = 'uses' | 'implements' | 'call' | 'bad';

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  kind: EdgeKind;
  label?: string;
  /** Bend the line: positive bends one way, negative the other. */
  curve?: number;
}

export type StepTag = 'Problem' | 'Idea' | 'Build' | 'Run' | 'Recap';

export interface Step {
  title: string;
  tag: StepTag;
  /** Plain English explanation. Paragraphs are separated by blank lines. `code` in backticks is styled. */
  body: string;
  /** One line to remember, shown in a highlighted box. */
  keyIdea?: string;
  /** Node ids shown on this step. */
  nodes: string[];
  /** Edge ids shown on this step. */
  edges: string[];
  /** Nodes drawn with a glow. */
  highlight?: string[];
  /** Nodes drawn faded, e.g. after they left. */
  dim?: string[];
  /** Edges that get moving dots, played in order (each inner list runs together). */
  flow?: string[][];
  /** Small speech bubbles next to nodes. */
  notes?: Record<string, string>;
  /** Code lines to highlight, 1-based and inclusive, e.g. [[3, 5], [9, 9]]. */
  code?: [number, number][];
  /** Show this snippet instead of the main code, e.g. the messy version before the pattern. */
  altCode?: { label: string; code: string };
}

export interface QA {
  q: string;
  a: string;
}

export interface Pattern {
  id: string;
  name: string;
  category: Category;
  /** One sentence in plain English. */
  tagline: string;
  /** Everyday comparison that makes the idea click. */
  analogy: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  minutes: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  code: string;
  steps: Step[];
  youWillLearn: string[];
  keyPoints: string[];
  useWhen: string[];
  avoidWhen: string[];
  mistakes: string[];
  realWorld: string[];
  interview: QA[];
  /** Ids of patterns that are easy to confuse with this one. */
  related?: { id: string; difference: string }[];
}

/** A pattern that is listed in the sidebar but not written yet. */
export interface PatternStub {
  id: string;
  name: string;
  category: Category;
  tagline: string;
}
