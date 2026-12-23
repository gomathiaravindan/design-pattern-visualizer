import type { Pattern } from './types';

const code = `// Files and folders share one interface
interface Item {
  name: string;
  size(): number;
}

class File implements Item {
  constructor(public name: string, private kb: number) {}
  size() { return this.kb; }
}

class Folder implements Item {
  private children: Item[] = [];
  constructor(public name: string) {}

  add(item: Item) {
    this.children.push(item);
    return this;
  }

  // A folder's size is the sum of whatever is inside: files or folders
  size() {
    return this.children.reduce((total, child) => total + child.size(), 0);
  }
}

const photos = new Folder("photos").add(new File("goa.jpg", 300)).add(new File("ooty.jpg", 200));
const docs = new Folder("docs").add(new File("resume.pdf", 100)).add(photos);

console.log(docs.size()); // 600, and the caller never asked "file or folder?"`;

const before = `function totalSize(item) {
  if (item.type === "file") return item.kb;
  let total = 0;
  for (const child of item.children) {
    total += child.type === "file" ? child.kb : totalSize(child); // check, check, check
  }
  return total;
}`;

const contains = ['c1', 'c2', 'c3', 'c4'];

export const composite: Pattern = {
  id: 'composite',
  name: 'Composite',
  category: 'Structural',
  tagline: 'Treat a group of things the same way as a single thing.',
  analogy:
    'Ask "how big is this folder?" and your computer adds up everything inside, including folders inside folders. You ask a folder exactly the same question you would ask a single file.',
  level: 'Intermediate',
  minutes: 6,
  nodes: [
    { id: 'docs', label: 'docs', sublabel: 'Folder', kind: 'object', x: 400, y: 60, icon: '📁' },
    { id: 'resume', label: 'resume.pdf', sublabel: 'File · 100 KB', kind: 'object', x: 200, y: 220, icon: '📄' },
    { id: 'photos', label: 'photos', sublabel: 'Folder', kind: 'object', x: 600, y: 220, icon: '📁' },
    { id: 'goa', label: 'goa.jpg', sublabel: 'File · 300 KB', kind: 'object', x: 470, y: 385, icon: '🖼️' },
    { id: 'ooty', label: 'ooty.jpg', sublabel: 'File · 200 KB', kind: 'object', x: 700, y: 385, icon: '🖼️' },
  ],
  edges: [
    { id: 'c1', from: 'docs', to: 'resume', kind: 'uses', label: 'contains' },
    { id: 'c2', from: 'docs', to: 'photos', kind: 'uses', label: 'contains' },
    { id: 'c3', from: 'photos', to: 'goa', kind: 'uses' },
    { id: 'c4', from: 'photos', to: 'ooty', kind: 'uses' },
    { id: 's1', from: 'docs', to: 'resume', kind: 'call', label: 'size()', curve: -40 },
    { id: 's2', from: 'docs', to: 'photos', kind: 'call', label: 'size()', curve: 40 },
    { id: 's3', from: 'photos', to: 'goa', kind: 'call', label: 'size()', curve: -30 },
    { id: 's4', from: 'photos', to: 'ooty', kind: 'call', label: 'size()', curve: 30 },
    { id: 'r1', from: 'resume', to: 'docs', kind: 'call', label: '100', curve: -40 },
    { id: 'r2', from: 'photos', to: 'docs', kind: 'call', label: '500', curve: 40 },
    { id: 'r3', from: 'goa', to: 'photos', kind: 'call', label: '300', curve: -30 },
    { id: 'r4', from: 'ooty', to: 'photos', kind: 'call', label: '200', curve: 30 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: '"Is it a file or a folder?" everywhere',
      body: `You want the total size of a folder. Folders can hold files and other folders, to any depth.

Without a shared interface, every function has to keep checking "is this a file or a folder?" and handle each case. Every new feature (count files, search, delete) repeats those checks.`,
      keyIdea: 'When code keeps asking "one thing or a group?", the two want the same interface.',
      nodes: ['docs', 'resume', 'photos', 'goa', 'ooty'],
      edges: contains,
      notes: { docs: 'file or folder? file or folder?' },
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 5]],
    },
    {
      tag: 'Idea',
      title: 'Files and folders keep the same promise',
      body: `Give both one interface, \`Item\`, with a \`size()\` method. A file answers with its own size.

Now any code can call \`size()\` on anything, without checking what it is.`,
      nodes: ['docs', 'resume', 'photos', 'goa', 'ooty'],
      edges: contains,
      highlight: ['resume', 'goa', 'ooty'],
      code: [[1, 10]],
    },
    {
      tag: 'Build',
      title: 'A folder asks its children',
      body: `A folder holds a list of children, which can be files or folders. Its \`size()\` simply adds up the \`size()\` of each child.

If a child is a folder, that folder does the same thing, all the way down.`,
      keyIdea: 'The group passes the question to its parts and combines the answers.',
      nodes: ['docs', 'resume', 'photos', 'goa', 'ooty'],
      edges: contains,
      highlight: ['docs', 'photos'],
      code: [[12, 25]],
    },
    {
      tag: 'Run',
      title: 'size() travels down the tree',
      body: `We call \`docs.size()\`. Docs asks its children: \`resume.pdf\` and the \`photos\` folder. Photos asks its own children, the two pictures.`,
      nodes: ['docs', 'resume', 'photos', 'goa', 'ooty'],
      edges: [...contains, 's1', 's2', 's3', 's4'],
      flow: [['s1', 's2'], ['s3', 's4']],
      code: [[22, 24], [30, 30]],
    },
    {
      tag: 'Run',
      title: 'Sizes add up on the way back',
      body: `The pictures answer 300 and 200, so photos answers 500. Resume answers 100, so docs answers 600.

The caller wrote one line and never asked what anything was.`,
      nodes: ['docs', 'resume', 'photos', 'goa', 'ooty'],
      edges: [...contains, 'r1', 'r2', 'r3', 'r4'],
      flow: [['r3', 'r4'], ['r1', 'r2']],
      notes: { photos: '300 + 200 = 500 KB', docs: '100 + 500 = 600 KB' },
      code: [[9, 9], [23, 23], [30, 30]],
    },
    {
      tag: 'Recap',
      title: 'Trees are everywhere',
      body: `• The DOM: an element can hold text or other elements.
• React components containing other components.
• Menus with submenus, and org charts with teams inside teams.
• Groups in design tools like Figma: move a group and everything inside moves.

Any time you have a tree and want to treat a branch like a leaf, think Composite.`,
      keyIdea: 'Composite = a group answers the same questions as a single item.',
      nodes: ['docs', 'resume', 'photos', 'goa', 'ooty'],
      edges: contains,
      code: [[1, 25]],
    },
  ],
  youWillLearn: [
    'Why "single or group?" checks spread through code',
    'How a shared interface lets groups and items be used the same way',
    'How a question travels down a tree and answers come back up',
    'Where tree structures appear in real apps',
  ],
  keyPoints: [
    'Component: the shared interface (Item).',
    'Leaf: a single item with no children (File).',
    'Composite: holds children and forwards work to them (Folder).',
    'Clients treat leaves and composites the same way.',
    'Recursion handles any depth automatically.',
  ],
  useWhen: [
    'Your data is a tree: things containing things.',
    'You want callers to ignore whether something is single or a group.',
  ],
  avoidWhen: [
    'The structure is flat. A simple list is clearer.',
    'Leaves and groups need very different operations; forcing one interface makes it awkward.',
  ],
  mistakes: [
    'Putting add()/remove() on the shared interface, so files must pretend to support children.',
    'Creating cycles (a folder inside itself), which makes recursion run forever.',
    'Very deep trees causing slow or stack-overflowing recursion.',
  ],
  realWorld: [
    'The DOM tree',
    'React component trees',
    'File systems',
    'Menus, org charts and categories',
    'Groups in design tools',
  ],
  interview: [
    {
      q: 'What is the Composite pattern?',
      a: 'A structural pattern that composes objects into tree structures and lets clients treat individual objects and groups of objects in the same way through a common interface.',
    },
    {
      q: 'What are leaf and composite in this pattern?',
      a: 'A leaf is an object with no children that does the work itself, like a file. A composite holds children and implements operations by delegating to them and combining the results, like a folder.',
    },
    {
      q: 'Where should add() and remove() go?',
      a: 'Either on the shared interface (transparent, but leaves must reject them) or only on the composite (safer, but clients must know which type they have). Many designs choose safety and keep them on the composite.',
    },
    {
      q: 'Composite vs Decorator?',
      a: 'Both use recursive composition. A decorator wraps exactly one object to add behaviour. A composite holds many children and combines their results.',
    },
  ],
  related: [
    { id: 'decorator', difference: 'Decorator wraps one object; Composite holds many.' },
    { id: 'iterator', difference: 'Iterators are often used to walk a composite tree.' },
    { id: 'visitor', difference: 'Visitor runs a new operation across all nodes of a composite.' },
  ],
};
