import type { Pattern } from './types';

const code = `// A snapshot: a frozen copy of the editor at one moment
class Snapshot {
  constructor(readonly text: string, readonly cursor: number) {}
}

class Editor {
  private text = "";
  private cursor = 0;

  type(words: string) {
    this.text += words;
    this.cursor = this.text.length;
  }

  save(): Snapshot {
    return new Snapshot(this.text, this.cursor);
  }

  restore(snapshot: Snapshot) {
    this.text = snapshot.text;
    this.cursor = snapshot.cursor;
  }

  show() { return this.text; }
}

// The caretaker keeps snapshots but never changes them
const saves: Snapshot[] = [];
const editor = new Editor();

editor.type("Dear team,");
saves.push(editor.save());     // save point
editor.type(" ignore this typo mess");

editor.restore(saves.pop()!);  // back to the save point
console.log(editor.show());    // "Dear team,"`;

const before = `// To undo, outside code copies the editor's private fields...
const backup = { text: editor.text, cursor: editor.cursor };
// ...so the editor can never change its insides without breaking this code.
editor.text = backup.text;
editor.cursor = backup.cursor;`;

export const memento: Pattern = {
  id: 'memento',
  name: 'Memento',
  category: 'Behavioral',
  tagline: 'Save a snapshot of an object so you can go back to it later.',
  analogy:
    'Save points in a video game. Before the boss fight you save. If it goes badly, you load the save and you are right back where you were. You never need to know how the game stores your progress.',
  level: 'Intermediate',
  minutes: 5,
  nodes: [
    { id: 'editor', label: 'Editor', sublabel: 'the originator', kind: 'object', x: 130, y: 250, icon: '📝' },
    { id: 'snapshot', label: 'Snapshot', sublabel: 'frozen copy', kind: 'object', x: 410, y: 250, icon: '📸' },
    { id: 'saves', label: 'Saves', sublabel: 'the caretaker', kind: 'class', x: 680, y: 250, icon: '🗃️' },
  ],
  edges: [
    { id: 'bad', from: 'saves', to: 'editor', kind: 'bad', label: 'copies private fields', curve: -110 },
    { id: 'save', from: 'editor', to: 'snapshot', kind: 'call', label: 'save()' },
    { id: 'keep', from: 'snapshot', to: 'saves', kind: 'call', label: 'store' },
    { id: 'back', from: 'saves', to: 'editor', kind: 'call', label: 'restore(snapshot)', curve: 130 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Undo by poking at private fields',
      body: `To undo changes in an editor, outside code could copy the editor's \`text\` and \`cursor\` and put them back later.

But that means the editor's private details are not private any more. If the editor adds a new field, like selected text, every piece of undo code must be updated.`,
      keyIdea: 'Saving an object\'s state from outside breaks its encapsulation.',
      nodes: ['editor', 'saves'],
      edges: ['bad'],
      flow: [['bad']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 5]],
    },
    {
      tag: 'Idea',
      title: 'Let the editor take its own snapshot',
      body: `The editor knows best what it needs to remember. So give it a \`save()\` method that returns a \`Snapshot\`, and a \`restore()\` method that takes one back.

Other code just holds on to snapshots. It never has to understand what is inside.`,
      keyIdea: 'Only the object that made the snapshot knows how to use it.',
      nodes: ['editor', 'snapshot'],
      edges: [],
      highlight: ['snapshot'],
      code: [[1, 4], [15, 17]],
    },
    {
      tag: 'Run',
      title: 'Type, then save',
      body: `You type "Dear team," and save. The editor creates a snapshot of its text and cursor, and the save list stores it.`,
      nodes: ['editor', 'snapshot', 'saves'],
      edges: ['save', 'keep'],
      flow: [['save'], ['keep']],
      notes: { editor: '"Dear team,"', saves: 'saves: 1' },
      code: [[31, 32]],
    },
    {
      tag: 'Run',
      title: 'Oops, a messy edit',
      body: `You keep typing and make a mess. The editor's current text changes, but the snapshot in the save list stays exactly as it was.

Snapshots are frozen. That is why the fields are \`readonly\`.`,
      nodes: ['editor', 'snapshot', 'saves'],
      edges: [],
      notes: { editor: '"Dear team, ignore this..."', saves: 'saves: 1' },
      dim: ['snapshot'],
      code: [[33, 33]],
    },
    {
      tag: 'Run',
      title: 'Restore the save point',
      body: `You take the last snapshot from the save list and hand it to \`editor.restore()\`. The editor copies the saved values back into its own private fields.

The text is "Dear team," again.`,
      nodes: ['editor', 'snapshot', 'saves'],
      edges: ['back'],
      flow: [['back']],
      notes: { editor: '"Dear team,"', saves: 'saves: 0' },
      code: [[19, 22], [35, 36]],
    },
    {
      tag: 'Recap',
      title: 'Snapshots in real apps',
      body: `• Undo history in editors that store snapshots of the document.
• Game save points and checkpoints.
• "Restore draft" in forms and email apps.
• Time-travel debugging in Redux DevTools.
• Database transactions that roll back on error.

Snapshots cost memory, so limit how many you keep or store only what changed.`,
      keyIdea: 'Memento = a sealed snapshot you can hand back later.',
      nodes: ['editor', 'snapshot', 'saves'],
      edges: ['save', 'keep', 'back'],
      code: [[1, 25]],
    },
  ],
  youWillLearn: [
    'Why saving state from outside breaks encapsulation',
    'The three roles: originator, memento and caretaker',
    'How save and restore work step by step',
    'The memory trade-off of keeping snapshots',
  ],
  keyPoints: [
    'Originator (Editor) creates snapshots of itself and restores from them.',
    'Memento (Snapshot) holds the saved state and should not be changed.',
    'Caretaker (the save list) stores mementos but does not look inside or modify them.',
    'The originator\'s fields stay private.',
  ],
  useWhen: [
    'You need undo, checkpoints or "restore draft".',
    'You want to roll back after a failed operation.',
    'Saving state from outside would expose private details.',
  ],
  avoidWhen: [
    'The state is huge and changes often. Snapshots will use too much memory; store changes instead.',
    'Undo can be done by reversing actions. Command may be lighter.',
  ],
  mistakes: [
    'Keeping unlimited snapshots and running out of memory.',
    'Shallow snapshots that share nested objects with the live state, so they change too.',
    'Letting the caretaker modify snapshots.',
  ],
  realWorld: [
    'Undo history in editors and design tools',
    'Game checkpoints',
    'Form and email drafts',
    'Redux DevTools time travel',
    'Database transaction rollback',
  ],
  interview: [
    {
      q: 'What is the Memento pattern?',
      a: 'A behavioural pattern that captures an object\'s internal state in a snapshot object so it can be restored later, without exposing the object\'s internal details.',
    },
    {
      q: 'What are the three roles in Memento?',
      a: 'The originator creates and restores from mementos. The memento stores the state. The caretaker keeps mementos (for example, an undo stack) but never looks inside or changes them.',
    },
    {
      q: 'Memento vs Command for undo?',
      a: 'Memento undoes by restoring a saved snapshot, which is simple but can use a lot of memory. Command undoes by running the reverse of each action, which is lighter but each command must know how to reverse itself.',
    },
    {
      q: 'How do you keep mementos from using too much memory?',
      a: 'Limit the history size, store only the differences between states, compress old snapshots, or use immutable data structures that share unchanged parts.',
    },
  ],
  related: [
    { id: 'command', difference: 'Command undoes by reversing the action; Memento undoes by restoring a snapshot.' },
    { id: 'prototype', difference: 'Prototype copies an object to make a new one; Memento copies state to return to later.' },
  ],
};
