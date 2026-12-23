import type { Pattern } from './types';

const code = `// Four separate subsystems, each with its own details
class Inventory {
  reserve(item: string) { console.log(\`Reserved \${item}\`); }
}
class Payments {
  charge(amount: number) { console.log(\`Charged ₹\${amount}\`); }
}
class Shipping {
  schedule(item: string) { console.log(\`Courier booked for \${item}\`); }
}
class Emails {
  send(message: string) { console.log(\`Email: \${message}\`); }
}

// The facade: one simple door in front of all of them
class OrderFacade {
  private inventory = new Inventory();
  private payments = new Payments();
  private shipping = new Shipping();
  private emails = new Emails();

  placeOrder(item: string, amount: number) {
    this.inventory.reserve(item);
    this.payments.charge(amount);
    this.shipping.schedule(item);
    this.emails.send(\`Order for \${item} confirmed!\`);
  }
}

// The caller only needs one line
new OrderFacade().placeOrder("headphones", 1999);`;

const before = `// Every screen that places an order repeats all of this, in the right order
inventory.reserve("headphones");
payments.charge(1999);
shipping.schedule("headphones");
emails.send("Order for headphones confirmed!");`;

const subs = ['inv', 'pay', 'ship', 'mail'];

export const facade: Pattern = {
  id: 'facade',
  name: 'Facade',
  category: 'Structural',
  tagline: 'Give a messy system one simple front door.',
  analogy:
    'When you order food in an app, you press one button. Behind it, the restaurant is told, payment is taken, a rider is found and you get a message. You never deal with each of those yourself. The button is the facade.',
  level: 'Beginner',
  minutes: 5,
  nodes: [
    { id: 'app', label: 'Checkout', sublabel: 'your screen', kind: 'client', x: 100, y: 225, icon: '📱' },
    { id: 'facade', label: 'OrderFacade', sublabel: 'one front door', kind: 'class', x: 370, y: 225, icon: '🚪' },
    { id: 'inv', label: 'Inventory', sublabel: 'reserve()', kind: 'object', x: 660, y: 55, icon: '📦' },
    { id: 'pay', label: 'Payments', sublabel: 'charge()', kind: 'object', x: 660, y: 168, icon: '💳' },
    { id: 'ship', label: 'Shipping', sublabel: 'schedule()', kind: 'object', x: 660, y: 281, icon: '🚚' },
    { id: 'mail', label: 'Emails', sublabel: 'send()', kind: 'object', x: 660, y: 394, icon: '✉️' },
  ],
  edges: [
    { id: 'bad-inv', from: 'app', to: 'inv', kind: 'bad' },
    { id: 'bad-pay', from: 'app', to: 'pay', kind: 'bad' },
    { id: 'bad-ship', from: 'app', to: 'ship', kind: 'bad' },
    { id: 'bad-mail', from: 'app', to: 'mail', kind: 'bad' },
    { id: 'one', from: 'app', to: 'facade', kind: 'call', label: 'placeOrder()' },
    { id: 'f-inv', from: 'facade', to: 'inv', kind: 'call', label: '1' },
    { id: 'f-pay', from: 'facade', to: 'pay', kind: 'call', label: '2' },
    { id: 'f-ship', from: 'facade', to: 'ship', kind: 'call', label: '3' },
    { id: 'f-mail', from: 'facade', to: 'mail', kind: 'call', label: '4' },
    { id: 'u-inv', from: 'facade', to: 'inv', kind: 'uses' },
    { id: 'u-pay', from: 'facade', to: 'pay', kind: 'uses' },
    { id: 'u-ship', from: 'facade', to: 'ship', kind: 'uses' },
    { id: 'u-mail', from: 'facade', to: 'mail', kind: 'uses' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'The caller juggles four systems',
      body: `Placing an order needs four systems: reserve the item, charge the card, book a courier, send an email. They must happen in the right order.

If every screen (web checkout, mobile app, admin panel) does all four itself, the steps get copied around, and one day someone forgets one or gets the order wrong.`,
      keyIdea: 'When every caller must know many parts and their order, something is missing.',
      nodes: ['app', ...subs],
      edges: ['bad-inv', 'bad-pay', 'bad-ship', 'bad-mail'],
      flow: [['bad-inv'], ['bad-pay'], ['bad-ship'], ['bad-mail']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 5]],
    },
    {
      tag: 'Idea',
      title: 'Add one simple front door',
      body: `Create an \`OrderFacade\` class that owns the four subsystems and offers one easy method: \`placeOrder(item, amount)\`.

The messy details move behind the facade, in one place.`,
      nodes: ['app', 'facade', ...subs],
      edges: ['u-inv', 'u-pay', 'u-ship', 'u-mail'],
      highlight: ['facade'],
      code: [[15, 21]],
    },
    {
      tag: 'Run',
      title: 'The caller makes one call',
      body: `The checkout screen now writes a single line: \`placeOrder("headphones", 1999)\`.

It does not know or care how many systems are involved.`,
      nodes: ['app', 'facade', ...subs],
      edges: ['one', 'u-inv', 'u-pay', 'u-ship', 'u-mail'],
      flow: [['one']],
      code: [[30, 31]],
    },
    {
      tag: 'Run',
      title: 'The facade does the steps in order',
      body: `Inside \`placeOrder\`, the facade reserves the item, charges the card, books the courier and sends the email, always in the right order.

Fix a bug here and every screen gets the fix.`,
      keyIdea: 'The order of steps now lives in exactly one place.',
      nodes: ['app', 'facade', ...subs],
      edges: ['one', 'f-inv', 'f-pay', 'f-ship', 'f-mail'],
      flow: [['f-inv'], ['f-pay'], ['f-ship'], ['f-mail']],
      notes: { mail: 'Order for headphones confirmed!' },
      code: [[22, 27]],
    },
    {
      tag: 'Recap',
      title: 'Simple outside, full power inside',
      body: `The subsystems still exist. Advanced code can use them directly if it really needs to; the facade is just the easy path.

You see facades as:

• A "service" layer in a backend, like \`OrderService\`.
• SDK clients that hide many HTTP calls behind \`client.upload(file)\`.
• A custom React hook that hides several APIs behind one \`useCheckout()\`.
• jQuery's \`$.ajax\` hiding the browser's older request APIs.`,
      keyIdea: 'Facade = one simple method in front of many moving parts.',
      nodes: ['app', 'facade', ...subs],
      edges: ['one', 'u-inv', 'u-pay', 'u-ship', 'u-mail'],
      code: [[15, 28]],
    },
  ],
  youWillLearn: [
    'Why making every caller coordinate many systems is risky',
    'How a facade gives one simple method',
    'How facades keep step order in one place',
    'How to avoid turning a facade into a "god object"',
  ],
  keyPoints: [
    'A facade offers a simple interface over a complex set of classes.',
    'It coordinates the subsystems; it does not replace them.',
    'Callers depend on the facade, not on every subsystem.',
    'Subsystems stay available for advanced use.',
    'It reduces coupling and duplicated step-by-step code.',
  ],
  useWhen: [
    'Callers need a common task that touches several parts.',
    'You want to hide a messy or legacy system behind a clean API.',
    'You want to split your app into layers, each with a simple entry point.',
  ],
  avoidWhen: [
    'There is only one subsystem. The facade adds a layer without value.',
    'Every caller needs fine control over each step.',
  ],
  mistakes: [
    'Letting the facade grow into a huge "god object" that does everything. Split it by task.',
    'Putting real business rules in the facade that belong in the subsystems.',
    'Forcing all code through the facade even when it needs a feature the facade does not offer.',
  ],
  realWorld: [
    'Backend service layers (OrderService, UserService)',
    'Cloud SDK high-level clients',
    'Custom React hooks combining several APIs',
    'jQuery wrapping browser APIs',
  ],
  interview: [
    {
      q: 'What is the Facade pattern?',
      a: 'A structural pattern that provides one simplified interface to a complex subsystem. The facade coordinates the underlying classes so callers can do common tasks with one call.',
    },
    {
      q: 'Facade vs Adapter?',
      a: 'A facade creates a new, simpler interface over many classes. An adapter makes one existing class fit an interface that already exists. Facade simplifies; Adapter converts.',
    },
    {
      q: 'Facade vs Mediator?',
      a: 'A facade is a one-way front door: callers use it, and subsystems do not know it exists. A mediator sits between objects that talk to each other, and those objects know about and send messages through the mediator.',
    },
    {
      q: 'Does a facade break the Single Responsibility Principle?',
      a: 'Not if it only coordinates. Its responsibility is "offer a simple way to do task X". It breaks SRP when it grows to handle unrelated tasks or holds business logic that belongs in the subsystems.',
    },
  ],
  related: [
    { id: 'adapter', difference: 'Adapter makes one class fit an existing interface; Facade simplifies many classes.' },
    { id: 'mediator', difference: 'Mediator coordinates objects that talk to each other; Facade is a one-way entry point.' },
    { id: 'singleton', difference: 'A facade is often a single shared instance, but that is a separate choice.' },
  ],
};
