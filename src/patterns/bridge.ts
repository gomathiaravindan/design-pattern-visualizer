import type { Pattern } from './types';

const code = `// Side 1: HOW a message is sent
interface Channel {
  send(text: string): void;
}
class Email implements Channel {
  send(text: string) { console.log(\`Email: \${text}\`); }
}
class Sms implements Channel {
  send(text: string) { console.log(\`SMS: \${text}\`); }
}

// Side 2: WHAT kind of message it is. It holds a channel: that link is the bridge.
abstract class Message {
  constructor(protected channel: Channel) {}
  abstract notify(name: string): void;
}
class Reminder extends Message {
  notify(name: string) { this.channel.send(\`Hi \${name}, your meeting starts in 10 minutes.\`); }
}
class Alert extends Message {
  notify(name: string) { this.channel.send(\`URGENT \${name}: the server is down!\`); }
}

// Mix and match freely: 2 + 2 classes give 4 combinations
new Reminder(new Email()).notify("Asha");
new Alert(new Sms()).notify("Ravi");`;

const before = `class EmailReminder {}
class SmsReminder {}
class EmailAlert {}
class SmsAlert {}
// Add WhatsApp? 2 more classes. Add "Invoice" messages? 3 more. It multiplies.`;

const sides = ['ext-r', 'ext-a', 'impl-e', 'impl-s'];

export const bridge: Pattern = {
  id: 'bridge',
  name: 'Bridge',
  category: 'Structural',
  tagline: 'Split a big idea into two parts that can change separately.',
  analogy:
    'A TV remote and a TV are made separately. Any remote that speaks the same signals works with any TV. You can buy a fancier remote without changing the TV, or a new TV without changing the remote.',
  level: 'Advanced',
  minutes: 7,
  nodes: [
    { id: 'message', label: 'Message', sublabel: 'what to say', kind: 'class', x: 200, y: 70, icon: '💬' },
    { id: 'channel', label: 'Channel', sublabel: 'how to send', kind: 'interface', x: 600, y: 70, icon: '📡' },
    { id: 'reminder', label: 'Reminder', sublabel: 'Message', kind: 'class', x: 100, y: 245, icon: '⏰' },
    { id: 'alert', label: 'Alert', sublabel: 'Message', kind: 'class', x: 290, y: 385, icon: '🚨' },
    { id: 'email', label: 'Email', sublabel: 'Channel', kind: 'class', x: 700, y: 245, icon: '✉️' },
    { id: 'sms', label: 'SMS', sublabel: 'Channel', kind: 'class', x: 510, y: 385, icon: '📱' },
  ],
  edges: [
    { id: 'b-re', from: 'reminder', to: 'email', kind: 'bad', label: 'EmailReminder' },
    { id: 'b-rs', from: 'reminder', to: 'sms', kind: 'bad', label: 'SmsReminder' },
    { id: 'b-ae', from: 'alert', to: 'email', kind: 'bad', label: 'EmailAlert' },
    { id: 'b-as', from: 'alert', to: 'sms', kind: 'bad', label: 'SmsAlert' },
    { id: 'ext-r', from: 'reminder', to: 'message', kind: 'implements', label: 'extends' },
    { id: 'ext-a', from: 'alert', to: 'message', kind: 'implements', label: 'extends' },
    { id: 'impl-e', from: 'email', to: 'channel', kind: 'implements' },
    { id: 'impl-s', from: 'sms', to: 'channel', kind: 'implements' },
    { id: 'bridge', from: 'message', to: 'channel', kind: 'uses', label: 'has a (the bridge)' },
    { id: 'run-re', from: 'reminder', to: 'email', kind: 'call', label: 'send()' },
    { id: 'run-as', from: 'alert', to: 'sms', kind: 'call', label: 'send()' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Two kinds of variety multiply',
      body: `You send reminders and alerts, by email and SMS. One class per combination gives \`EmailReminder\`, \`SmsReminder\`, \`EmailAlert\` and \`SmsAlert\`.

Add WhatsApp and you need two more. Add invoice messages and you need three more. The classes multiply because two separate ideas are glued together.`,
      keyIdea: 'Two things that vary independently should not live in one class hierarchy.',
      nodes: ['reminder', 'alert', 'email', 'sms'],
      edges: ['b-re', 'b-rs', 'b-ae', 'b-as'],
      flow: [['b-re', 'b-rs', 'b-ae', 'b-as']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[1, 5]],
    },
    {
      tag: 'Idea',
      title: 'Split into two sides',
      body: `Separate the two ideas. One side is WHAT the message says: \`Reminder\`, \`Alert\`. The other side is HOW it is sent: \`Email\`, \`SMS\`.

Each side grows on its own.`,
      nodes: ['message', 'channel', 'reminder', 'alert', 'email', 'sms'],
      edges: sides,
      highlight: ['message', 'channel'],
      code: [[1, 22]],
    },
    {
      tag: 'Build',
      title: 'Connect them with one link: the bridge',
      body: `Every \`Message\` holds a \`Channel\`, passed in when it is created. When a message wants to go out, it calls \`channel.send()\`.

That single "has a" link is the bridge between the two sides.`,
      keyIdea: 'Prefer "has a" (composition) over "is a" (inheritance) to join two dimensions.',
      nodes: ['message', 'channel', 'reminder', 'alert', 'email', 'sms'],
      edges: [...sides, 'bridge'],
      highlight: ['message'],
      code: [[12, 16]],
    },
    {
      tag: 'Run',
      title: 'A reminder by email',
      body: `\`new Reminder(new Email())\` pairs a reminder with the email channel. The reminder writes the text and hands it to email to send.`,
      nodes: ['message', 'channel', 'reminder', 'alert', 'email', 'sms'],
      edges: [...sides, 'bridge', 'run-re'],
      flow: [['run-re']],
      notes: { email: 'Hi Asha, your meeting...' },
      code: [[17, 19], [25, 25]],
    },
    {
      tag: 'Run',
      title: 'An alert by SMS',
      body: `\`new Alert(new Sms())\` pairs an alert with SMS. Any message works with any channel.

Adding WhatsApp is one new class on the channel side. Every message type can use it at once.`,
      nodes: ['message', 'channel', 'reminder', 'alert', 'email', 'sms'],
      edges: [...sides, 'bridge', 'run-as'],
      flow: [['run-as']],
      notes: { sms: 'URGENT Ravi: server down!' },
      code: [[20, 22], [26, 26]],
    },
    {
      tag: 'Recap',
      title: 'Bridges in real software',
      body: `• Logging libraries: loggers (what to log) and transports (console, file, cloud).
• Drawing shapes (circle, square) with different renderers (canvas, SVG).
• Database access code working with different database drivers.
• Apps that share UI logic across web, iOS and Android.

Bridge is usually planned up front. Adapter, which looks similar, is usually added later to make existing pieces fit.`,
      keyIdea: 'Bridge = two independent hierarchies joined by one "has a" link.',
      nodes: ['message', 'channel', 'reminder', 'alert', 'email', 'sms'],
      edges: [...sides, 'bridge'],
      code: [[12, 16]],
    },
  ],
  youWillLearn: [
    'Why classes multiply when two kinds of variety are mixed',
    'How to split them into two separate sides',
    'How one "has a" link bridges them',
    'How Bridge differs from Adapter',
  ],
  keyPoints: [
    'Abstraction (Message): the high-level side that clients use.',
    'Implementation (Channel): the low-level side that does the platform work.',
    'The abstraction holds a reference to an implementation: the bridge.',
    'Both sides can be extended independently.',
    'M kinds × N channels needs M + N classes, not M × N.',
  ],
  useWhen: [
    'A class varies in two independent ways (what and how).',
    'You want to switch the implementation at runtime.',
    'You see class names that combine two ideas, like EmailReminder.',
  ],
  avoidWhen: [
    'There is only one way something varies.',
    'The two sides are tightly linked and never mix and match.',
  ],
  mistakes: [
    'Leaking implementation details into the abstraction, so the sides are not really independent.',
    'Adding a bridge "just in case" when there is only one implementation.',
    'Confusing it with Adapter, which fixes a mismatch after the fact.',
  ],
  realWorld: [
    'Logger + transport designs (winston, pino)',
    'Shape + renderer in graphics code',
    'JDBC / database driver layers',
    'Cross-platform UI frameworks',
  ],
  interview: [
    {
      q: 'What is the Bridge pattern?',
      a: 'A structural pattern that separates an abstraction from its implementation so both can vary independently. The abstraction holds a reference to an implementation object and delegates the low-level work to it.',
    },
    {
      q: 'What problem does Bridge solve?',
      a: 'The "class explosion" when a class varies in two dimensions. Instead of one subclass per combination (M × N), you get M abstractions plus N implementations (M + N).',
    },
    {
      q: 'Bridge vs Adapter?',
      a: 'Bridge is designed up front to let two hierarchies grow independently. Adapter is usually added later to make an existing class fit an interface it was not designed for.',
    },
    {
      q: 'Bridge vs Strategy?',
      a: 'Both use composition to delegate. Strategy swaps an algorithm inside one class. Bridge splits a whole hierarchy into two, where both sides can have their own subclasses.',
    },
  ],
  related: [
    { id: 'adapter', difference: 'Adapter makes existing things fit after the fact; Bridge is planned up front.' },
    { id: 'strategy', difference: 'Strategy swaps one algorithm; Bridge separates two whole hierarchies.' },
    { id: 'abstract-factory', difference: 'An abstract factory can create the right implementation for a bridge.' },
  ],
};
