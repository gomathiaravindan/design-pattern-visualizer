import type { Pattern } from './types';

const code = `// A command is a request wrapped up as an object
interface Command {
  execute(): void;
  undo(): void;
}

class TextEditor {
  text = "";
}

class TypeCommand implements Command {
  constructor(private editor: TextEditor, private words: string) {}
  execute() { this.editor.text += this.words; }
  undo() { this.editor.text = this.editor.text.slice(0, -this.words.length); }
}

// The invoker runs commands and remembers them
class History {
  private done: Command[] = [];

  run(command: Command) {
    command.execute();
    this.done.push(command);
  }

  undo() {
    this.done.pop()?.undo();
  }
}

const editor = new TextEditor();
const history = new History();

history.run(new TypeCommand(editor, "Hello"));
history.run(new TypeCommand(editor, " world"));
console.log(editor.text); // "Hello world"

history.undo();           // Ctrl+Z
console.log(editor.text); // "Hello"`;

const before = `// Keys change the editor directly
onType = (words) => { editor.text += words; };

// Undo? Nobody wrote down what happened, so we cannot reverse it.
onUndo = () => { /* ??? */ };`;

const base = ['impl', 'holds'];

export const command: Pattern = {
  id: 'command',
  name: 'Command',
  category: 'Behavioral',
  tagline: 'Turn a request into an object, so you can queue it, log it or undo it.',
  analogy:
    'At a restaurant, the waiter writes your order on a slip instead of shouting it into the kitchen. The slip can wait in a queue, be handed to any cook, be checked later, or be torn up if you change your mind.',
  level: 'Intermediate',
  minutes: 7,
  nodes: [
    { id: 'keyboard', label: 'Keyboard', sublabel: 'you type', kind: 'client', x: 100, y: 230, icon: '⌨️' },
    { id: 'history', label: 'History', sublabel: 'the invoker', kind: 'class', x: 340, y: 230, icon: '📜' },
    { id: 'editor', label: 'TextEditor', sublabel: 'the receiver', kind: 'object', x: 690, y: 230, icon: '📝' },
    { id: 'iface', label: 'Command', sublabel: 'execute · undo', kind: 'interface', x: 520, y: 60, icon: '🤝' },
    { id: 'cmd', label: 'TypeCommand', sublabel: 'one action', kind: 'object', x: 520, y: 390, icon: '🎫' },
  ],
  edges: [
    { id: 'bad', from: 'keyboard', to: 'editor', kind: 'bad', label: 'text += words', curve: -120 },
    { id: 'impl', from: 'cmd', to: 'iface', kind: 'implements', curve: -60 },
    { id: 'holds', from: 'history', to: 'iface', kind: 'uses', label: 'remembers' },
    { id: 'make', from: 'keyboard', to: 'cmd', kind: 'call', label: 'new TypeCommand()' },
    { id: 'run', from: 'keyboard', to: 'history', kind: 'call', label: 'run()', curve: -20 },
    { id: 'exec', from: 'history', to: 'cmd', kind: 'call', label: 'execute()', curve: 20 },
    { id: 'act', from: 'cmd', to: 'editor', kind: 'call', label: 'add words', curve: 20 },
    { id: 'undo', from: 'keyboard', to: 'history', kind: 'call', label: 'undo()', curve: 20 },
    { id: 'undo-exec', from: 'history', to: 'cmd', kind: 'call', label: 'undo()', curve: -20 },
    { id: 'revert', from: 'cmd', to: 'editor', kind: 'call', label: 'remove words', curve: -20 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Actions happen, and nobody remembers them',
      body: `In a simple editor, typing changes the text directly. That works until someone presses Ctrl+Z.

To undo something, you need to know what happened. But the action was just a line of code that ran and was gone.`,
      keyIdea: 'You cannot undo, repeat or queue an action you never recorded.',
      nodes: ['keyboard', 'editor'],
      edges: ['bad'],
      flow: [['bad']],
      notes: { editor: 'Undo? What changed?' },
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 5]],
    },
    {
      tag: 'Idea',
      title: 'Wrap each action in an object',
      body: `Turn "type these words" into an object: \`TypeCommand\`. It remembers which editor and which words, and it knows two things: how to do the action and how to undo it.

Every command keeps the same small promise, the \`Command\` interface.`,
      keyIdea: 'A command object knows how to do itself and how to undo itself.',
      nodes: ['iface', 'cmd', 'editor'],
      edges: ['impl'],
      highlight: ['cmd'],
      code: [[1, 5], [11, 15]],
    },
    {
      tag: 'Build',
      title: 'History runs commands and keeps a list',
      body: `The \`History\` class runs commands for you. Each time it runs one, it pushes it onto a list.

It does not know what a command does inside. It only calls \`execute()\` and \`undo()\`.`,
      nodes: ['iface', 'history', 'cmd', 'editor'],
      edges: base,
      highlight: ['history'],
      code: [[17, 29]],
    },
    {
      tag: 'Run',
      title: 'Type "Hello", then " world"',
      body: `Each key press creates a \`TypeCommand\` and gives it to \`history.run()\`. History calls \`execute()\`, the command adds its words to the editor, and History remembers it.

After two commands the editor says "Hello world" and History holds both.`,
      nodes: ['keyboard', 'iface', 'history', 'cmd', 'editor'],
      edges: [...base, 'make', 'run', 'exec', 'act'],
      flow: [['make'], ['run'], ['exec'], ['act']],
      notes: { history: 'list: [Hello, world]', editor: '"Hello world"' },
      code: [[21, 24], [34, 36]],
    },
    {
      tag: 'Run',
      title: 'Ctrl+Z: undo the last command',
      body: `\`history.undo()\` takes the last command off the list and calls its \`undo()\`. That command knows it added " world", so it removes exactly that.

Press Ctrl+Z again and "Hello" disappears too.`,
      keyIdea: 'Because actions are objects, they can be stored, reversed and replayed.',
      nodes: ['keyboard', 'iface', 'history', 'cmd', 'editor'],
      edges: [...base, 'undo', 'undo-exec', 'revert'],
      flow: [['undo'], ['undo-exec'], ['revert']],
      notes: { history: 'list: [Hello]', editor: '"Hello"' },
      code: [[14, 14], [26, 28], [38, 39]],
    },
    {
      tag: 'Recap',
      title: 'What else you can do with commands',
      body: `Once actions are objects, you can:

• Undo and redo, like in editors and design tools.
• Queue them and run them later, like background jobs.
• Log them, and replay the log to rebuild state.
• Let a button, a menu item and a shortcut share the same command.

Redux actions are a close cousin: a plain object describing what happened.`,
      keyIdea: 'Command = an action you can hold in your hand.',
      nodes: ['keyboard', 'iface', 'history', 'cmd', 'editor'],
      edges: [...base, 'run', 'exec', 'act'],
      code: [[1, 29]],
    },
  ],
  youWillLearn: [
    'Why undo is impossible when actions are not recorded',
    'How to turn an action into an object with execute and undo',
    'What the invoker and receiver roles mean',
    'Other uses: queues, logs, macros and shared shortcuts',
  ],
  keyPoints: [
    'Command: an object with execute() (and often undo()).',
    'Receiver: the object that actually does the work (TextEditor).',
    'Invoker: runs commands without knowing what they do (History, a button).',
    'Client: creates commands and gives them to the invoker.',
    'Commands can be stored, queued, logged, undone and replayed.',
  ],
  useWhen: [
    'You need undo/redo.',
    'You want to queue, schedule or retry actions.',
    'The same action can be triggered from several places (button, menu, shortcut).',
  ],
  avoidWhen: [
    'Actions are simple, run once and never need undo, queueing or logging. A function call is enough.',
  ],
  mistakes: [
    'Writing undo() that does not exactly reverse execute(), so undo slowly corrupts state.',
    'Commands that reach into many objects, making them hard to undo correctly.',
    'Keeping an unlimited history list in memory. Cap it.',
  ],
  realWorld: [
    'Undo/redo in editors and design tools',
    'Job and task queues',
    'Redux actions and event sourcing',
    'Command palettes and keyboard shortcuts in IDEs',
    'Database migrations with up and down',
  ],
  interview: [
    {
      q: 'What is the Command pattern?',
      a: 'A behavioural pattern that wraps a request as an object with an execute() method. This separates who triggers an action from who performs it, and lets actions be stored, queued, logged and undone.',
    },
    {
      q: 'How would you implement undo/redo with Command?',
      a: 'Give each command execute() and undo(). Keep an undo stack: run a command and push it. On undo, pop it, call undo() and push it onto a redo stack. On redo, pop from the redo stack and execute again. Clear the redo stack when a new command runs.',
    },
    {
      q: 'Explain client, invoker, command and receiver.',
      a: 'The client creates the command and sets its receiver. The invoker (a button, a queue, History) calls execute() without knowing details. The command holds the request data. The receiver is the object that does the real work.',
    },
    {
      q: 'Command vs Strategy?',
      a: 'Both wrap behaviour in an object. A strategy is a way of doing a job that the context uses repeatedly. A command is one specific request, often with its data, that is executed once and maybe undone or queued.',
    },
  ],
  related: [
    { id: 'memento', difference: 'Memento saves a snapshot of state for undo; Command undoes by reversing the action.' },
    { id: 'strategy', difference: 'Strategy is a reusable way of doing a job; Command is one request to run.' },
    { id: 'chain-of-responsibility', difference: 'Chain passes a request along handlers; Command wraps the request itself.' },
  ],
};
