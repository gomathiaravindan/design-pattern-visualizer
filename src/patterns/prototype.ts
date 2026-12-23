import type { Pattern } from './types';

const code = `interface Cloneable<T> {
  clone(): T;
}

class Invitation implements Cloneable<Invitation> {
  constructor(
    public guest: string,
    public event: string,
    public design: { font: string; colors: string[] },
  ) {}

  clone(): Invitation {
    // Copy nested objects too, so copies never share them by accident
    return new Invitation(this.guest, this.event, {
      font: this.design.font,
      colors: [...this.design.colors],
    });
  }
}

// Set up one nicely designed card once (imagine this took real work)
const template = new Invitation("Guest", "Team dinner", {
  font: "Poppins",
  colors: ["navy", "gold"],
});

const forAsha = template.clone();
forAsha.guest = "Asha";

const forRavi = template.clone();
forRavi.guest = "Ravi";
forRavi.design.colors.push("green"); // only Ravi's card changes

console.log(template.design.colors); // ["navy", "gold"]`;

const before = `// Rebuild every card from scratch, repeating all the settings
const forAsha = new Invitation("Asha", "Team dinner", { font: "Poppins", colors: ["navy", "gold"] });
const forRavi = new Invitation("Ravi", "Team dinner", { font: "Poppins", colors: ["navy", "gold"] });
// Change the design? Edit every single line.`;

const shallow = `// A shallow copy: the outer object is new, but colors is shared!
const forRavi = { ...template };
forRavi.design.colors.push("green");
console.log(template.design.colors); // ["navy", "gold", "green"]  oops`;

export const prototype: Pattern = {
  id: 'prototype',
  name: 'Prototype',
  category: 'Creational',
  tagline: 'Make new objects by copying an existing one.',
  analogy:
    'You design one invitation card with the right font, colours and layout. For each guest you photocopy it and write a different name, instead of designing the card again from scratch every time.',
  level: 'Beginner',
  minutes: 5,
  nodes: [
    { id: 'setup', label: 'Setup work', sublabel: 'font, colours...', kind: 'class', x: 140, y: 230, icon: '🛠️' },
    { id: 'template', label: 'Template', sublabel: 'Invitation', kind: 'object', x: 140, y: 230, icon: '💌' },
    { id: 'asha', label: "Asha's card", sublabel: 'a clone', kind: 'object', x: 640, y: 100, icon: '💌' },
    { id: 'ravi', label: "Ravi's card", sublabel: 'a clone', kind: 'object', x: 640, y: 360, icon: '💌' },
    { id: 'colors', label: 'colors', sublabel: 'one shared array', kind: 'object', x: 420, y: 390, icon: '🎨' },
  ],
  edges: [
    { id: 'bad-a', from: 'setup', to: 'asha', kind: 'bad', label: 'repeat it all' },
    { id: 'bad-r', from: 'setup', to: 'ravi', kind: 'bad', label: 'repeat it all' },
    { id: 'clone-a', from: 'template', to: 'asha', kind: 'call', label: 'clone()' },
    { id: 'clone-r', from: 'template', to: 'ravi', kind: 'call', label: 'clone()' },
    { id: 'share-t', from: 'template', to: 'colors', kind: 'bad', label: 'shares' },
    { id: 'share-r', from: 'ravi', to: 'colors', kind: 'bad', label: 'shares' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Building the same thing again and again',
      body: `Every guest needs an invitation with the same font, colours and event. Creating each one from scratch repeats all of those settings.

If the design changes, you must edit every place. And sometimes setting an object up is genuinely slow, like loading data or images.`,
      keyIdea: 'If objects are mostly the same, copying a ready one is easier than rebuilding.',
      nodes: ['setup', 'asha', 'ravi'],
      edges: ['bad-a', 'bad-r'],
      flow: [['bad-a', 'bad-r']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[1, 4]],
    },
    {
      tag: 'Idea',
      title: 'Ask the object to copy itself',
      body: `Set up one card, the template. Give the class a \`clone()\` method that returns a fresh copy of itself.

The object knows its own fields best, so it is the right place to do the copying.`,
      nodes: ['template'],
      edges: [],
      highlight: ['template'],
      code: [[1, 3], [12, 18]],
    },
    {
      tag: 'Run',
      title: 'Clone for Asha',
      body: `\`template.clone()\` gives us a new card with the same design. We only change the guest name to "Asha".

The template itself stays exactly as it was, ready for the next guest.`,
      nodes: ['template', 'asha'],
      edges: ['clone-a'],
      flow: [['clone-a']],
      notes: { asha: 'guest: "Asha"' },
      code: [[27, 28]],
    },
    {
      tag: 'Problem',
      title: 'The trap: a shallow copy shares inner objects',
      body: `A quick copy like \`{ ...template }\` only copies the top level. The \`colors\` array inside is still the same array, shared by both.

So when Ravi's card adds green, the template turns green too. This is one of the most common bugs in JavaScript.`,
      keyIdea: 'Shallow copies share nested objects. Copy them too (a deep copy).',
      nodes: ['template', 'ravi', 'colors'],
      edges: ['share-t', 'share-r'],
      flow: [['share-r'], ['share-t']],
      notes: { colors: 'navy, gold, green for everyone!' },
      altCode: { label: 'A shallow copy (the bug)', code: shallow },
      code: [[2, 4]],
    },
    {
      tag: 'Run',
      title: 'Our clone() copies the inside too',
      body: `Our \`clone()\` makes a new \`colors\` array with \`[...this.design.colors]\`. So when Ravi's card adds green, only Ravi's card changes.

The template still says navy and gold.`,
      nodes: ['template', 'asha', 'ravi'],
      edges: ['clone-a', 'clone-r'],
      flow: [['clone-r']],
      notes: { ravi: 'navy, gold, green', template: 'navy, gold' },
      code: [[13, 17], [30, 34]],
    },
    {
      tag: 'Recap',
      title: 'Copying in real code',
      body: `• \`structuredClone(obj)\` makes a deep copy of plain data in modern browsers and Node.
• Games spawn many enemies by cloning a configured one.
• Document and email templates, test fixtures, and default settings objects.

Note: JavaScript's "prototype chain" (\`Object.create\`) is a related but different idea about sharing behaviour, not copying data.`,
      keyIdea: 'Prototype = make new objects by cloning a ready-made one.',
      nodes: ['template', 'asha', 'ravi'],
      edges: ['clone-a', 'clone-r'],
      code: [[12, 18]],
    },
  ],
  youWillLearn: [
    'When copying beats building from scratch',
    'How a clone() method works',
    'The difference between shallow and deep copies',
    'How structuredClone() helps in modern JS',
  ],
  keyPoints: [
    'The prototype object knows how to copy itself via clone().',
    'Callers get new objects without knowing the exact class or setup steps.',
    'A shallow copy shares nested objects; a deep copy duplicates them.',
    'Copies can then be tweaked independently.',
  ],
  useWhen: [
    'Creating an object is slow or needs many settings, and most copies are similar.',
    'You need many similar objects with small differences.',
    'You want to avoid a big class hierarchy just for preset configurations.',
  ],
  avoidWhen: [
    'Objects are cheap and simple to create. A constructor is clearer.',
    'Objects hold resources like open connections that cannot simply be copied.',
  ],
  mistakes: [
    'Using a shallow copy ({ ...obj } or Object.assign) when the object has nested arrays or objects.',
    'Forgetting to update clone() when a new field is added.',
    'Cloning objects with circular references using a naive copy function.',
  ],
  realWorld: [
    'structuredClone() for plain data',
    'Game entity spawning',
    'Document, email and invoice templates',
    'Test fixtures and default config objects',
  ],
  interview: [
    {
      q: 'What is the Prototype pattern?',
      a: 'A creational pattern where new objects are made by copying an existing, configured object (the prototype) through a clone() method, instead of building them from scratch.',
    },
    {
      q: 'What is the difference between a shallow and a deep copy?',
      a: 'A shallow copy creates a new outer object but keeps references to the same nested objects. A deep copy also copies every nested object, so the copy and the original share nothing.',
    },
    {
      q: 'How do you deep copy an object in modern JavaScript?',
      a: 'structuredClone(obj) handles most plain data, including nested objects, arrays, Maps, Sets and Dates. It cannot copy functions or class instances\' methods, so classes usually implement their own clone().',
    },
    {
      q: 'Is the Prototype pattern the same as JavaScript prototypes?',
      a: 'No. JavaScript prototypes are the inheritance mechanism, where objects share methods through a prototype chain. The Prototype pattern is about creating new objects by copying an existing one.',
    },
  ],
  related: [
    { id: 'factory-method', difference: 'Factory Method creates new objects by class; Prototype creates them by copying an instance.' },
    { id: 'memento', difference: 'Memento copies state to restore later; Prototype copies to create a new object.' },
  ],
};
