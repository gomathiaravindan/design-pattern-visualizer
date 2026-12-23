import type { Pattern } from './types';

const code = `interface Coffee {
  cost(): number;
  describe(): string;
}

class PlainCoffee implements Coffee {
  cost() { return 100; }
  describe() { return "Coffee"; }
}

// A decorator IS a Coffee and also HAS a Coffee inside
class Milk implements Coffee {
  constructor(private inner: Coffee) {}
  cost() { return this.inner.cost() + 20; }
  describe() { return this.inner.describe() + " + milk"; }
}

class Caramel implements Coffee {
  constructor(private inner: Coffee) {}
  cost() { return this.inner.cost() + 30; }
  describe() { return this.inner.describe() + " + caramel"; }
}

// Wrap it like layers
let order: Coffee = new PlainCoffee();
order = new Milk(order);
order = new Caramel(order);

console.log(order.describe()); // Coffee + milk + caramel
console.log(order.cost());     // 150`;

const before = `// One class for every combination...
class Coffee {}
class CoffeeWithMilk {}
class CoffeeWithCaramel {}
class CoffeeWithMilkAndCaramel {}
class CoffeeWithDoubleMilkAndCaramel {}
// ...and the list doubles with every new add-on`;

const impls = ['impl-plain', 'impl-milk', 'impl-caramel'];
const wraps = ['wrap-m', 'wrap-c'];

export const decorator: Pattern = {
  id: 'decorator',
  name: 'Decorator',
  category: 'Structural',
  tagline: 'Add extra features to an object by wrapping it, without changing it.',
  analogy:
    'Ordering coffee: you start with a plain coffee, then add milk, then caramel. Each add-on wraps what you already have and adds a little to the price. The coffee itself never changes.',
  level: 'Intermediate',
  minutes: 7,
  nodes: [
    { id: 'client', label: 'Your order', sublabel: 'asks the price', kind: 'client', x: 95, y: 395, icon: '🧾' },
    { id: 'caramel', label: 'Caramel', sublabel: '+ ₹30', kind: 'object', x: 290, y: 305, icon: '🍯' },
    { id: 'milk', label: 'Milk', sublabel: '+ ₹20', kind: 'object', x: 490, y: 215, icon: '🥛' },
    { id: 'plain', label: 'PlainCoffee', sublabel: '₹100', kind: 'object', x: 700, y: 125, icon: '☕' },
    { id: 'iface', label: 'Coffee', sublabel: 'interface', kind: 'interface', x: 230, y: 70, icon: '🤝' },
    { id: 'explode', label: '16+ classes', sublabel: 'one per combo', kind: 'class', x: 620, y: 380, icon: '💥' },
  ],
  edges: [
    { id: 'bad-explode', from: 'plain', to: 'explode', kind: 'bad', label: 'every add-on doubles it' },
    { id: 'impl-plain', from: 'plain', to: 'iface', kind: 'implements' },
    { id: 'impl-milk', from: 'milk', to: 'iface', kind: 'implements' },
    { id: 'impl-caramel', from: 'caramel', to: 'iface', kind: 'implements' },
    { id: 'wrap-m', from: 'milk', to: 'plain', kind: 'uses', label: 'wraps' },
    { id: 'wrap-c', from: 'caramel', to: 'milk', kind: 'uses', label: 'wraps' },
    { id: 'q1', from: 'client', to: 'caramel', kind: 'call', label: 'cost()', curve: 30 },
    { id: 'q2', from: 'caramel', to: 'milk', kind: 'call', label: 'cost()', curve: 30 },
    { id: 'q3', from: 'milk', to: 'plain', kind: 'call', label: 'cost()', curve: 30 },
    { id: 'r3', from: 'plain', to: 'milk', kind: 'call', label: '100', curve: 30 },
    { id: 'r2', from: 'milk', to: 'caramel', kind: 'call', label: '120', curve: 30 },
    { id: 'r1', from: 'caramel', to: 'client', kind: 'call', label: '150', curve: 30 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'A class for every combination',
      body: `A coffee shop has plain coffee and add-ons: milk, caramel, extra shot, whipped cream. If you make a subclass for every combination, you get \`CoffeeWithMilk\`, \`CoffeeWithMilkAndCaramel\` and so on.

With four add-ons that is already 16 classes, and every new add-on doubles the count.`,
      keyIdea: 'Using inheritance for every mix of features makes the number of classes explode.',
      nodes: ['plain', 'explode'],
      edges: ['bad-explode'],
      flow: [['bad-explode']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 7]],
    },
    {
      tag: 'Idea',
      title: 'Wrap instead of subclass',
      body: `Make each add-on a small wrapper. \`Milk\` keeps the \`Coffee\` promise, so it looks exactly like a coffee from the outside. Inside, it holds another coffee.

When asked its price, it asks the coffee inside and adds ₹20.`,
      keyIdea: 'A decorator IS a Coffee and HAS a Coffee.',
      nodes: ['iface', 'plain', 'milk'],
      edges: ['impl-plain', 'impl-milk', 'wrap-m'],
      highlight: ['milk'],
      code: [[11, 16]],
    },
    {
      tag: 'Build',
      title: 'Stack as many layers as you like',
      body: `Because a \`Milk\`-wrapped coffee is still a \`Coffee\`, you can wrap it again with \`Caramel\`.

Three classes give you every combination. Double milk? Just wrap with \`Milk\` twice.`,
      nodes: ['iface', 'plain', 'milk', 'caramel'],
      edges: [...impls, ...wraps],
      highlight: ['caramel'],
      code: [[18, 22], [25, 27]],
    },
    {
      tag: 'Run',
      title: 'cost() travels inward',
      body: `Your order calls \`cost()\` on the outer layer, \`Caramel\`. Caramel does not know the full price, so it asks the coffee inside it, \`Milk\`. Milk asks \`PlainCoffee\`.`,
      nodes: ['client', 'iface', 'plain', 'milk', 'caramel'],
      edges: [...impls, 'q1', 'q2', 'q3'],
      flow: [['q1'], ['q2'], ['q3']],
      code: [[14, 14], [20, 20], [30, 30]],
    },
    {
      tag: 'Run',
      title: 'Prices add up on the way back',
      body: `\`PlainCoffee\` answers 100. Milk adds 20 and answers 120. Caramel adds 30 and answers 150.

Each layer only knows its own add-on. \`describe()\` works the same way and builds "Coffee + milk + caramel".`,
      keyIdea: 'Each layer does its small part and passes the rest along.',
      nodes: ['client', 'iface', 'plain', 'milk', 'caramel'],
      edges: [...impls, 'r3', 'r2', 'r1'],
      flow: [['r3'], ['r2'], ['r1']],
      notes: { plain: '₹100', milk: '100 + 20 = ₹120', caramel: '120 + 30 = ₹150' },
      code: [[7, 7], [14, 14], [20, 20], [30, 30]],
    },
    {
      tag: 'Recap',
      title: 'Wrappers you already know',
      body: `• Java streams: \`new BufferedReader(new FileReader(file))\`.
• React higher-order components like \`withRouter(Component)\`.
• TypeScript \`@decorators\` in Angular and NestJS (same spirit: wrap to add behaviour).
• Adding logging, caching or retries around a service without editing it.

Decorators let you add features at runtime and mix them freely, while the original class stays small and untouched.`,
      keyIdea: 'Decorator = same interface, extra behaviour, added by wrapping.',
      nodes: ['client', 'iface', 'plain', 'milk', 'caramel'],
      edges: [...impls, ...wraps],
      code: [[24, 30]],
    },
  ],
  youWillLearn: [
    'Why subclassing every feature combination explodes',
    'How a wrapper can look exactly like the thing it wraps',
    'How calls pass through layers and results add up',
    'Where decorators appear in real codebases',
  ],
  keyPoints: [
    'A decorator implements the same interface as the object it wraps.',
    'It holds a reference to the wrapped object and forwards calls to it.',
    'It adds its own behaviour before or after forwarding.',
    'Decorators can be stacked in any order and any number.',
    'The original class never changes (Open/Closed Principle).',
  ],
  useWhen: [
    'You want to add optional features that can be combined freely.',
    'You cannot or should not change the original class.',
    'You want to add cross-cutting things like logging, caching or retries around an object.',
  ],
  avoidWhen: [
    'There is only one fixed extra feature. Just add it to the class.',
    'The order of many layers becomes confusing to debug. Consider a clearer pipeline.',
  ],
  mistakes: [
    'Forgetting to forward a method, so part of the interface silently stops working.',
    'Code that checks the concrete type (instanceof PlainCoffee) breaks once the object is wrapped.',
    'Stacking so many layers that stack traces become hard to read.',
  ],
  realWorld: [
    'Java I/O streams (BufferedReader around FileReader)',
    'React higher-order components',
    'Middleware that wraps a handler with logging or auth',
    'Caching or retry wrappers around API clients',
  ],
  interview: [
    {
      q: 'What is the Decorator pattern?',
      a: 'A structural pattern that adds behaviour to an object by wrapping it in another object with the same interface. The wrapper forwards calls to the inner object and adds its own work before or after. Wrappers can be stacked.',
    },
    {
      q: 'Decorator vs inheritance?',
      a: 'Inheritance adds behaviour at compile time and needs a subclass for every combination. Decorators add behaviour at runtime by composition, and you can combine them freely, so you need one class per feature instead of one per combination.',
    },
    {
      q: 'Decorator vs Proxy?',
      a: 'Both wrap an object with the same interface. A decorator adds new behaviour and is usually stacked by the client. A proxy controls access to the object (caching, lazy loading, permissions) and usually manages the real object\'s lifecycle itself.',
    },
    {
      q: 'Are TypeScript @decorators the same as the Decorator pattern?',
      a: 'Not exactly. TypeScript decorators are a language feature that modifies classes or methods when they are defined. They share the idea of wrapping to add behaviour, but the GoF pattern wraps objects at runtime through composition.',
    },
  ],
  related: [
    { id: 'proxy', difference: 'Proxy controls access to the object; Decorator adds features to it.' },
    { id: 'adapter', difference: 'Adapter changes the interface; Decorator keeps the same interface.' },
    { id: 'composite', difference: 'Composite holds many children; a decorator wraps exactly one.' },
  ],
};
