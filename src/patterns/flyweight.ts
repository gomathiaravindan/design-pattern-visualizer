import type { Pattern } from './types';

const code = `// The heavy, shared part: the same for every oak
class TreeType {
  constructor(public name: string, public color: string, public texture: string) {}
  draw(x: number, y: number) {
    console.log(\`\${this.name} at (\${x}, \${y})\`);
  }
}

// The factory makes sure each type is created only once
class TreeTypes {
  private static cache = new Map<string, TreeType>();

  static get(name: string, color: string, texture: string) {
    const key = \`\${name}-\${color}\`;
    if (!this.cache.has(key)) this.cache.set(key, new TreeType(name, color, texture));
    return this.cache.get(key)!;
  }
}

// The light, unique part: just a position and a link to the shared type
class Tree {
  constructor(private x: number, private y: number, private type: TreeType) {}
  draw() { this.type.draw(this.x, this.y); }
}

const forest: Tree[] = [];
for (let i = 0; i < 10000; i++) {
  const type = TreeTypes.get("Oak", "green", "oak-texture.png (2 MB)");
  forest.push(new Tree(Math.random() * 1000, Math.random() * 1000, type));
}
// 10,000 trees, but the 2 MB texture is stored only once`;

const before = `class Tree {
  constructor(
    public x: number, public y: number,
    public name: string, public color: string,
    public texture: string, // 2 MB of image data... copied into every tree
  ) {}
}
// 10,000 trees × 2 MB = 20 GB. The browser gives up.`;

const links = ['l1', 'l2', 'l3'];

export const flyweight: Pattern = {
  id: 'flyweight',
  name: 'Flyweight',
  category: 'Structural',
  tagline: 'Share the common parts of many objects to save memory.',
  analogy:
    'A school does not print a new copy of the timetable for every student\'s desk drawer. There is one timetable on the notice board that everyone shares; each student only keeps what is personal, like their roll number.',
  level: 'Advanced',
  minutes: 6,
  nodes: [
    { id: 't1', label: 'Tree', sublabel: 'at (12, 40)', kind: 'object', x: 110, y: 85, icon: '🌳' },
    { id: 't2', label: 'Tree', sublabel: 'at (530, 77)', kind: 'object', x: 110, y: 230, icon: '🌳' },
    { id: 't3', label: 'Tree', sublabel: 'at (88, 901)', kind: 'object', x: 110, y: 375, icon: '🌳' },
    { id: 'b1', label: '2 MB texture', sublabel: 'copy', kind: 'object', x: 420, y: 85, icon: '🧱' },
    { id: 'b2', label: '2 MB texture', sublabel: 'copy', kind: 'object', x: 420, y: 230, icon: '🧱' },
    { id: 'b3', label: '2 MB texture', sublabel: 'copy', kind: 'object', x: 420, y: 375, icon: '🧱' },
    { id: 'type', label: 'TreeType', sublabel: 'Oak · 2 MB', kind: 'object', x: 650, y: 230, icon: '🍃' },
    { id: 'factory', label: 'TreeTypes', sublabel: 'the factory', kind: 'class', x: 650, y: 70, icon: '🏭' },
  ],
  edges: [
    { id: 'bad1', from: 't1', to: 'b1', kind: 'bad', label: 'own copy' },
    { id: 'bad2', from: 't2', to: 'b2', kind: 'bad', label: 'own copy' },
    { id: 'bad3', from: 't3', to: 'b3', kind: 'bad', label: 'own copy' },
    { id: 'make', from: 'factory', to: 'type', kind: 'call', label: 'create once' },
    { id: 'l1', from: 't1', to: 'type', kind: 'uses', label: 'shares' },
    { id: 'l2', from: 't2', to: 'type', kind: 'uses', label: 'shares' },
    { id: 'l3', from: 't3', to: 'type', kind: 'uses', label: 'shares' },
    { id: 'd1', from: 't1', to: 'type', kind: 'call', label: 'draw(12, 40)', curve: 40 },
    { id: 'd2', from: 't2', to: 'type', kind: 'call', label: 'draw(530, 77)', curve: 40 },
    { id: 'd3', from: 't3', to: 'type', kind: 'call', label: 'draw(88, 901)', curve: 40 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Every tree carries its own heavy copy',
      body: `A map shows 10,000 trees. If each \`Tree\` object stores its own name, colour and a 2 MB texture image, memory use explodes: 10,000 × 2 MB is about 20 GB.

But all those oaks look exactly the same. Only their positions differ.`,
      keyIdea: 'Huge numbers of objects with the same heavy data waste memory.',
      nodes: ['t1', 't2', 't3', 'b1', 'b2', 'b3'],
      edges: ['bad1', 'bad2', 'bad3'],
      flow: [['bad1', 'bad2', 'bad3']],
      notes: { b1: '× 10,000 = 20 GB' },
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 8]],
    },
    {
      tag: 'Idea',
      title: 'Split shared from unique',
      body: `Split each tree into two parts. The heavy part that is the same for every oak (name, colour, texture) goes into a shared \`TreeType\`.

The light part that is different for each tree, its x and y position, stays in \`Tree\`.`,
      keyIdea: 'Shared data lives once; unique data stays with each object.',
      nodes: ['t1', 't2', 't3', 'type'],
      edges: [],
      highlight: ['type'],
      code: [[1, 7], [20, 24]],
    },
    {
      tag: 'Build',
      title: 'A factory hands out the same type',
      body: `\`TreeTypes.get()\` keeps a cache. The first time anyone asks for a green oak, it creates the \`TreeType\`. Every time after that, it returns the same one.`,
      nodes: ['factory', 'type'],
      edges: ['make'],
      flow: [['make']],
      notes: { type: 'stored once' },
      code: [[9, 18]],
    },
    {
      tag: 'Run',
      title: '10,000 trees, one shared type',
      body: `The loop creates 10,000 small \`Tree\` objects. Each holds only two numbers and a link to the same oak type.

The 2 MB texture exists once in memory instead of 10,000 times.`,
      nodes: ['t1', 't2', 't3', 'type', 'factory'],
      edges: [...links, 'make'],
      flow: [links],
      notes: { type: 'one 2 MB texture' },
      code: [[26, 31]],
    },
    {
      tag: 'Run',
      title: 'Drawing passes the position in',
      body: `To draw, each tree calls \`type.draw(x, y)\` and passes in its own position. The shared type does the drawing for wherever it is told.

This is the key trick: unique data is passed in when needed, not stored in the shared object.`,
      nodes: ['t1', 't2', 't3', 'type'],
      edges: ['d1', 'd2', 'd3'],
      flow: [['d1', 'd2', 'd3']],
      code: [[4, 6], [22, 23]],
    },
    {
      tag: 'Recap',
      title: 'Only when there are huge numbers',
      body: `Flyweight matters when you have thousands or millions of similar objects:

• Browsers and text editors share one shape per letter (glyph) instead of one per character on screen.
• Games with many bullets, particles or trees.
• Map markers and icons.
• String interning in languages like Java and JavaScript engines.

For a few dozen objects, the extra complexity is not worth it.`,
      keyIdea: 'Flyweight = share the heavy common part, keep the unique part small.',
      nodes: ['t1', 't2', 't3', 'type', 'factory'],
      edges: [...links, 'make'],
      code: [[9, 24]],
    },
  ],
  youWillLearn: [
    'How repeated heavy data wastes memory',
    'The difference between shared (intrinsic) and unique (extrinsic) data',
    'How a factory makes sure shared parts exist once',
    'When Flyweight is worth it',
  ],
  keyPoints: [
    'Intrinsic state: shared, the same for many objects (stored in the flyweight).',
    'Extrinsic state: unique to each object (kept outside and passed in).',
    'A factory caches flyweights so each one is created only once.',
    'Flyweights must not be changed, because many objects share them.',
  ],
  useWhen: [
    'You have a very large number of similar objects.',
    'Memory use is a real problem.',
    'Most of each object\'s data can be shared.',
  ],
  avoidWhen: [
    'There are not many objects. The savings are tiny.',
    'Objects have little in common.',
    'Shared data needs to change per object.',
  ],
  mistakes: [
    'Changing a shared flyweight, which unexpectedly changes every object using it.',
    'Splitting state in a way that makes code much harder to read for little saving.',
    'Forgetting to cache, so a new "shared" object is created every time.',
  ],
  realWorld: [
    'Text rendering (shared glyphs)',
    'Game particles, bullets and trees',
    'Map markers and icons',
    'String interning',
  ],
  interview: [
    {
      q: 'What is the Flyweight pattern?',
      a: 'A structural pattern that reduces memory use by sharing the common parts of many similar objects. The shared part is stored once in a flyweight; each object keeps only its unique data and a reference to the flyweight.',
    },
    {
      q: 'What are intrinsic and extrinsic state?',
      a: 'Intrinsic state is shared and the same across many objects, so it lives inside the flyweight. Extrinsic state is unique to each object and is stored outside, then passed to the flyweight\'s methods when needed.',
    },
    {
      q: 'Why must flyweights be immutable?',
      a: 'Because many objects share the same instance. If one changed it, all of the others would change too, causing confusing bugs.',
    },
    {
      q: 'Flyweight vs Singleton?',
      a: 'A singleton ensures there is exactly one instance of a class. Flyweight can have many shared instances, one per unique combination of intrinsic state (for example one per tree type).',
    },
  ],
  related: [
    { id: 'singleton', difference: 'Singleton has exactly one instance; Flyweight has one shared instance per kind.' },
    { id: 'composite', difference: 'Leaves in a large Composite tree are often flyweights.' },
    { id: 'proxy', difference: 'A proxy stands in for one object; flyweights are shared by many.' },
  ],
};
