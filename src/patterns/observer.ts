import type { Pattern } from './types';

const code = `// 1. The promise every subscriber makes
interface Subscriber {
  update(video: string): void;
}

// 2. The channel keeps a list and tells everyone on it
class Channel {
  private subscribers: Subscriber[] = [];

  subscribe(person: Subscriber) {
    this.subscribers.push(person);
  }

  unsubscribe(person: Subscriber) {
    this.subscribers = this.subscribers.filter((p) => p !== person);
  }

  upload(video: string) {
    console.log(\`Channel uploaded: \${video}\`);
    this.subscribers.forEach((p) => p.update(video));
  }
}

// 3. Different people, same promise
class EmailUser implements Subscriber {
  update(video: string) {
    console.log(\`Email: new video "\${video}"\`);
  }
}

class PhoneUser implements Subscriber {
  update(video: string) {
    console.log(\`Phone alert: "\${video}" is live\`);
  }
}

// 4. Try it out
const channel = new Channel();
const asha = new EmailUser();
const ravi = new PhoneUser();

channel.subscribe(asha);
channel.subscribe(ravi);
channel.upload("Observer in 5 minutes");
// Email: new video "Observer in 5 minutes"
// Phone alert: "Observer in 5 minutes" is live

channel.unsubscribe(asha);
channel.upload("Strategy in 5 minutes");
// Only Ravi gets this one`;

const before = `// Without the pattern: the channel knows every person
class Channel {
  upload(video: string) {
    sendEmail("asha@mail.com", video); // knows Asha uses email
    sendPush("ravi-phone", video);     // knows Ravi uses a phone
    sendSms("+91 98xxx", video);       // Meera joined? edit this class again
  }
}`;

const newKind = `// Meera wants SMS. Write one new class...
class SmsUser implements Subscriber {
  update(video: string) {
    console.log(\`SMS: "\${video}" just dropped\`);
  }
}

// ...and subscribe her. Channel is not touched.
const meera = new SmsUser();
channel.subscribe(meera);`;

const base = ['list', 'impl-asha', 'impl-ravi'];

export const observer: Pattern = {
  id: 'observer',
  name: 'Observer',
  category: 'Behavioral',
  tagline: 'When one thing changes, everyone who signed up gets told automatically.',
  analogy:
    'Think of a YouTube channel. You press Subscribe once, and from then on you hear about every new video. The channel never needs to know whether you read email or use the phone app.',
  level: 'Beginner',
  minutes: 8,
  nodes: [
    { id: 'channel', label: 'Channel', sublabel: 'the Subject', kind: 'object', x: 130, y: 250, icon: '📺' },
    { id: 'iface', label: 'Subscriber', sublabel: 'interface', kind: 'interface', x: 400, y: 60, icon: '🤝' },
    { id: 'asha', label: 'Asha', sublabel: 'EmailUser', kind: 'object', x: 670, y: 150, icon: '📧' },
    { id: 'ravi', label: 'Ravi', sublabel: 'PhoneUser', kind: 'object', x: 670, y: 270, icon: '📱' },
    { id: 'meera', label: 'Meera', sublabel: 'SmsUser', kind: 'object', x: 670, y: 390, icon: '💬' },
  ],
  edges: [
    { id: 'bad-asha', from: 'channel', to: 'asha', kind: 'bad', label: 'sendEmail()' },
    { id: 'bad-ravi', from: 'channel', to: 'ravi', kind: 'bad', label: 'sendPush()' },
    { id: 'bad-meera', from: 'channel', to: 'meera', kind: 'bad', label: 'sendSms()' },
    { id: 'list', from: 'channel', to: 'iface', kind: 'uses', label: 'keeps a list of' },
    { id: 'impl-asha', from: 'asha', to: 'iface', kind: 'implements' },
    { id: 'impl-ravi', from: 'ravi', to: 'iface', kind: 'implements' },
    { id: 'impl-meera', from: 'meera', to: 'iface', kind: 'implements', curve: -40 },
    { id: 'sub-asha', from: 'asha', to: 'channel', kind: 'call', label: 'subscribe()', curve: 60 },
    { id: 'sub-ravi', from: 'ravi', to: 'channel', kind: 'call', label: 'subscribe()', curve: 60 },
    { id: 'sub-meera', from: 'meera', to: 'channel', kind: 'call', label: 'subscribe()', curve: -60 },
    { id: 'unsub-asha', from: 'asha', to: 'channel', kind: 'call', label: 'unsubscribe()', curve: 60 },
    { id: 'notify-asha', from: 'channel', to: 'asha', kind: 'call', label: 'update()' },
    { id: 'notify-ravi', from: 'channel', to: 'ravi', kind: 'call', label: 'update()' },
    { id: 'notify-meera', from: 'channel', to: 'meera', kind: 'call', label: 'update()' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'A channel that has to know everyone',
      body: `Your channel uploads a new video and wants to tell people. The quick way is to write the sending code right inside the channel: email for Asha, a phone alert for Ravi, an SMS for Meera.

It works, but now the channel knows every person and how each one likes to be told. Every time someone new joins, or someone changes how they want alerts, you have to open the channel class and edit it.`,
      keyIdea: 'If adding a new listener means editing the sender, the sender knows too much.',
      nodes: ['channel', 'asha', 'ravi', 'meera'],
      edges: ['bad-asha', 'bad-ravi', 'bad-meera'],
      flow: [['bad-asha', 'bad-ravi', 'bad-meera']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[4, 6]],
    },
    {
      tag: 'Idea',
      title: 'Let people sign up instead',
      body: `Flip it around. Instead of the channel chasing each person, people sign up with the channel.

To sign up, a person only has to make one promise: "I have an \`update()\` method you can call." That promise is the \`Subscriber\` interface. The channel does not care about anything else.`,
      keyIdea: 'The sender knows only one thing about listeners: they can be told.',
      nodes: ['channel', 'iface', 'asha', 'ravi'],
      edges: [],
      highlight: ['iface'],
      code: [[1, 4]],
    },
    {
      tag: 'Build',
      title: 'The channel keeps a list',
      body: `The channel now holds a simple list of subscribers. It has two small methods: \`subscribe()\` adds someone to the list and \`unsubscribe()\` takes them off.

Notice the list type is \`Subscriber[]\`, not \`EmailUser[]\` or \`PhoneUser[]\`. The channel only talks to the promise.`,
      nodes: ['channel', 'iface', 'asha', 'ravi'],
      edges: ['list'],
      highlight: ['channel'],
      code: [[7, 16]],
    },
    {
      tag: 'Build',
      title: 'Each person keeps the promise in their own way',
      body: `Asha is an \`EmailUser\` and Ravi is a \`PhoneUser\`. Both implement \`Subscriber\`, so both have an \`update()\` method.

What happens inside \`update()\` is their own business. Asha's sends an email, Ravi's buzzes a phone. The channel never sees this.`,
      keyIdea: 'Same promise, different behaviour. That is what makes them swappable.',
      nodes: ['channel', 'iface', 'asha', 'ravi'],
      edges: base,
      highlight: ['asha', 'ravi'],
      code: [[25, 35]],
    },
    {
      tag: 'Run',
      title: 'Asha and Ravi press Subscribe',
      body: `Now we run it. Asha calls \`channel.subscribe(asha)\` and then Ravi does the same.

Each call just adds one more entry to the channel's list. Nothing is sent yet.`,
      nodes: ['channel', 'iface', 'asha', 'ravi'],
      edges: [...base, 'sub-asha', 'sub-ravi'],
      flow: [['sub-asha'], ['sub-ravi']],
      notes: { channel: 'list: [Asha, Ravi]' },
      code: [[38, 43]],
    },
    {
      tag: 'Run',
      title: 'A new video goes out',
      body: `The channel calls \`upload("Observer in 5 minutes")\`. Inside, it walks through its list and calls \`update()\` on each subscriber.

Asha gets an email and Ravi gets a phone alert, from one single line of code in the channel.`,
      keyIdea: 'One upload() reaches everyone on the list, whatever kind of user they are.',
      nodes: ['channel', 'iface', 'asha', 'ravi'],
      edges: [...base, 'notify-asha', 'notify-ravi'],
      flow: [['notify-asha', 'notify-ravi']],
      highlight: ['channel'],
      notes: {
        asha: 'Email: "Observer in 5 minutes"',
        ravi: 'Phone alert: "Observer in 5 minutes"',
      },
      code: [[18, 21], [44, 46]],
    },
    {
      tag: 'Run',
      title: 'Asha unsubscribes',
      body: `Asha calls \`unsubscribe()\` and is taken off the list.

When the next video goes out, the channel loops over its list as usual, and only Ravi is on it. No \`if\` statements, no special cases.`,
      nodes: ['channel', 'iface', 'asha', 'ravi'],
      edges: [...base, 'unsub-asha', 'notify-ravi'],
      flow: [['unsub-asha'], ['notify-ravi']],
      dim: ['asha'],
      notes: {
        channel: 'list: [Ravi]',
        ravi: 'Phone alert: "Strategy in 5 minutes"',
      },
      code: [[14, 16], [48, 50]],
    },
    {
      tag: 'Run',
      title: 'Meera joins with SMS, and the channel does not change',
      body: `Meera wants alerts by SMS. Remember the problem in step 1? Before, this meant editing the channel.

Now you write one new class, \`SmsUser\`, that keeps the \`Subscriber\` promise, and subscribe her. The channel class is not touched at all.`,
      keyIdea: 'New kinds of listeners can be added without changing the sender. This is the Open/Closed Principle in action.',
      nodes: ['channel', 'iface', 'ravi', 'meera'],
      edges: ['list', 'impl-ravi', 'impl-meera', 'sub-meera', 'notify-ravi', 'notify-meera'],
      flow: [['sub-meera'], ['notify-ravi', 'notify-meera']],
      highlight: ['meera'],
      notes: { meera: 'SMS: "Builder in 5 minutes"' },
      altCode: { label: 'Adding a new kind of subscriber', code: newKind },
      code: [[2, 6], [9, 10]],
    },
    {
      tag: 'Recap',
      title: 'You have used this many times already',
      body: `Observer is everywhere:

• \`button.addEventListener("click", fn)\` in the browser: the button is the channel, your function is the subscriber.
• \`store.subscribe()\` in Redux, and signals or stores in most UI libraries.
• Node's \`EventEmitter\` with \`on()\` and \`emit()\`.
• RxJS Observables, and webhooks between services.

Whenever you see "subscribe", "listen" or "on", there is an Observer underneath.`,
      keyIdea: 'Observer = sign up once, get told every time something changes.',
      nodes: ['channel', 'iface', 'asha', 'ravi', 'meera'],
      edges: ['list', 'impl-asha', 'impl-ravi', 'impl-meera', 'notify-asha', 'notify-ravi', 'notify-meera'],
      flow: [['notify-asha', 'notify-ravi', 'notify-meera']],
      code: [[1, 23]],
    },
  ],
  youWillLearn: [
    'Why a sender that knows every receiver is hard to change',
    'How a small interface lets anyone sign up',
    'How subscribe, notify and unsubscribe work step by step',
    'How to add new kinds of listeners without touching old code',
    'Where you already use Observer every day',
  ],
  keyPoints: [
    'Two roles: the Subject (here, Channel) and the Observers (here, Subscribers).',
    'The Subject keeps a list and calls update() on everyone in it when something changes.',
    'The Subject depends only on the Subscriber interface, never on concrete classes.',
    'Observers can join and leave at any time while the program runs.',
    'It is a one-to-many relationship: one Subject, any number of Observers.',
  ],
  useWhen: [
    'Several parts of your app need to react when one thing changes.',
    'You do not know in advance who, or how many, will need to react.',
    'You want the thing that changes to stay unaware of the things that react.',
  ],
  avoidWhen: [
    'There is only ever one listener. A direct function call is simpler.',
    'The order in which listeners run really matters. Observer does not promise an order.',
    'You need a reply back from every listener. That is closer to a request/response design.',
  ],
  mistakes: [
    'Forgetting to unsubscribe. The Subject keeps holding the object, which causes memory leaks (very common with UI components).',
    'A listener that changes the Subject inside update(), which triggers another update, and loops forever.',
    'Sending huge objects on every change when listeners only need a small part. Send just what changed.',
    'One slow or crashing listener blocking all the others. Wrap calls in try/catch or notify asynchronously if needed.',
  ],
  realWorld: [
    'DOM events: addEventListener / removeEventListener',
    'Node.js EventEmitter: on / emit / off',
    'Redux store.subscribe, React state libraries, signals',
    'RxJS Observables and subscriptions',
    'Webhooks and pub/sub systems between services',
  ],
  interview: [
    {
      q: 'Explain the Observer pattern in one or two sentences.',
      a: 'An object (the subject) keeps a list of observers and automatically calls a method on each of them when its state changes. Observers can subscribe and unsubscribe at runtime, and the subject only depends on a common interface.',
    },
    {
      q: 'What is the difference between Observer and Pub/Sub?',
      a: 'In Observer, the subject holds the list and calls observers directly, so they live in the same process and know of each other through the interface. In Pub/Sub, a broker or message channel sits in between, so publishers and subscribers do not know about each other at all and can run in different services.',
    },
    {
      q: 'Which SOLID principles does Observer support?',
      a: 'Open/Closed: you add new observer types without changing the subject. Dependency Inversion: the subject depends on the Subscriber abstraction rather than concrete classes. It also keeps each class focused on one job (Single Responsibility).',
    },
    {
      q: 'How can Observer cause a memory leak, and how do you prevent it?',
      a: 'The subject keeps a reference to every observer. If an observer is no longer needed but never unsubscribes, it cannot be garbage collected. Always unsubscribe when done, for example in a React useEffect cleanup, or use weak references where the platform supports them.',
    },
    {
      q: 'Push vs pull model in Observer?',
      a: 'Push: the subject sends the changed data in update(data). Pull: the subject just says "something changed" and observers ask it for the data they need. Push is simpler; pull is better when observers need different pieces of data.',
    },
  ],
  related: [
    { id: 'mediator', difference: 'Mediator routes messages between many objects through one hub; Observer is one subject broadcasting to many listeners.' },
    { id: 'strategy', difference: 'Strategy swaps one algorithm in; Observer informs many listeners about a change.' },
  ],
};
