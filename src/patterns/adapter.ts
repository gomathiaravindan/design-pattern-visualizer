import type { Pattern } from './types';

const code = `// What our checkout expects
interface PaymentGateway {
  pay(rupees: number): void;
}

// A third-party SDK we cannot change. Different shape!
class QuickPaySDK {
  sendMoney(details: { amountInPaise: number; currency: string }) {
    console.log(\`QuickPay charged \${details.amountInPaise} paise\`);
  }
}

// The adapter: looks like PaymentGateway outside, speaks QuickPay inside
class QuickPayAdapter implements PaymentGateway {
  constructor(private sdk: QuickPaySDK) {}

  pay(rupees: number) {
    this.sdk.sendMoney({ amountInPaise: rupees * 100, currency: "INR" });
  }
}

// Checkout code stays exactly the same
function checkout(gateway: PaymentGateway, total: number) {
  gateway.pay(total);
}

checkout(new QuickPayAdapter(new QuickPaySDK()), 499);
// QuickPay charged 49900 paise`;

const before = `function checkout(total: number) {
  // QuickPay details leak into every place that takes payment
  quickPay.sendMoney({ amountInPaise: total * 100, currency: "INR" });
}
// Switching provider later? Hunt down and rewrite every call.`;

export const adapter: Pattern = {
  id: 'adapter',
  name: 'Adapter',
  category: 'Structural',
  tagline: 'Make two things with different shapes fit together, like a travel plug.',
  analogy:
    'Your Indian charger does not fit a UK socket. You do not rewire the charger or the wall; you use a small travel adapter in between. Each side keeps its own shape, and the adapter makes them fit.',
  level: 'Beginner',
  minutes: 5,
  nodes: [
    { id: 'checkout', label: 'checkout()', sublabel: 'your code', kind: 'client', x: 110, y: 250, icon: '🛒' },
    { id: 'iface', label: 'PaymentGateway', sublabel: 'interface · pay()', kind: 'interface', x: 330, y: 70 },
    { id: 'adapter', label: 'Adapter', sublabel: 'QuickPayAdapter', kind: 'class', x: 400, y: 250, icon: '🔌' },
    { id: 'sdk', label: 'QuickPaySDK', sublabel: 'cannot change', kind: 'object', x: 690, y: 250, icon: '📦' },
  ],
  edges: [
    { id: 'mismatch', from: 'checkout', to: 'sdk', kind: 'bad', label: 'pay()? not here', curve: 110 },
    { id: 'expects', from: 'checkout', to: 'iface', kind: 'uses', label: 'expects' },
    { id: 'impl', from: 'adapter', to: 'iface', kind: 'implements' },
    { id: 'wraps', from: 'adapter', to: 'sdk', kind: 'uses', label: 'wraps' },
    { id: 'call1', from: 'checkout', to: 'adapter', kind: 'call', label: 'pay(499)' },
    { id: 'call2', from: 'adapter', to: 'sdk', kind: 'call', label: 'sendMoney(49900)', curve: 50 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'The shapes do not match',
      body: `Your checkout code expects a payment gateway with a simple \`pay(rupees)\` method. The new provider's SDK only has \`sendMoney({ amountInPaise, currency })\`.

You cannot change the SDK, it is someone else's code. Calling it directly from checkout spreads its details everywhere, and switching providers later means rewriting every call.`,
      keyIdea: 'Do not bend your code around someone else\'s API.',
      nodes: ['checkout', 'iface', 'sdk'],
      edges: ['expects', 'mismatch'],
      flow: [['mismatch']],
      notes: { sdk: 'only has sendMoney(paise)' },
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 3]],
    },
    {
      tag: 'Idea',
      title: 'Put a plug in between',
      body: `Write a small class that has the shape your code wants on the outside, and talks to the SDK on the inside.

This is the adapter. It implements \`PaymentGateway\`, so checkout happily accepts it.`,
      nodes: ['checkout', 'iface', 'adapter', 'sdk'],
      edges: ['expects', 'impl'],
      highlight: ['adapter'],
      code: [[13, 14]],
    },
    {
      tag: 'Build',
      title: 'The adapter translates',
      body: `The adapter holds the SDK. Its \`pay(rupees)\` method turns rupees into paise, adds the currency, and calls \`sendMoney()\`.

All the QuickPay-specific details live in this one class.`,
      keyIdea: 'One class knows both shapes. Nothing else has to.',
      nodes: ['checkout', 'iface', 'adapter', 'sdk'],
      edges: ['expects', 'impl', 'wraps'],
      highlight: ['adapter'],
      code: [[14, 20]],
    },
    {
      tag: 'Run',
      title: 'Checkout pays, QuickPay charges',
      body: `Checkout calls \`pay(499)\` like it always did. The adapter turns that into \`sendMoney({ amountInPaise: 49900, currency: "INR" })\`.

Checkout has no idea QuickPay exists.`,
      nodes: ['checkout', 'iface', 'adapter', 'sdk'],
      edges: ['expects', 'impl', 'call1', 'call2'],
      flow: [['call1'], ['call2']],
      notes: { adapter: '₹499 → 49900 paise', sdk: 'charged 49900 paise' },
      code: [[17, 19], [23, 28]],
    },
    {
      tag: 'Recap',
      title: 'Adapters make switching easy',
      body: `If you move to another provider next year, you write one new adapter. Checkout and the rest of your app stay the same.

You will find adapters:

• Around third-party SDKs and old (legacy) code.
• Between an old and a new version of an API.
• In libraries like axios (HTTP adapters) and ORMs (database drivers).
• Converting data formats, like XML responses into the objects your app uses.`,
      keyIdea: 'Adapter = change the shape, not the behaviour.',
      nodes: ['checkout', 'iface', 'adapter', 'sdk'],
      edges: ['expects', 'impl', 'wraps'],
      code: [[13, 20]],
    },
  ],
  youWillLearn: [
    'Why calling third-party APIs directly causes pain later',
    'How an adapter translates one interface into another',
    'How adapters make switching providers easy',
  ],
  keyPoints: [
    'Target: the interface your code expects (PaymentGateway).',
    'Adaptee: the existing class with a different interface (QuickPaySDK).',
    'Adapter: implements the target and calls the adaptee inside.',
    'The adapter translates names, parameters, units and formats.',
    'Your code depends only on the target interface.',
  ],
  useWhen: [
    'You want to use a class whose interface does not match what your code expects.',
    'You are wrapping a third-party SDK so you can swap it later.',
    'You need old and new code to work together during a migration.',
  ],
  avoidWhen: [
    'You own both sides. Just change one of them to match.',
    'The adapter would need to add lots of new logic. Then it is really a new service.',
  ],
  mistakes: [
    'Letting adaptee types leak out of the adapter, so callers depend on the SDK anyway.',
    'Putting business logic in the adapter instead of just translation.',
    'Writing one giant adapter for a whole SDK when you only use two methods.',
  ],
  realWorld: [
    'Wrapping payment, email or SMS provider SDKs',
    'axios adapters (XHR in browsers, http in Node)',
    'Database drivers behind an ORM',
    'Legacy system integrations',
  ],
  interview: [
    {
      q: 'What is the Adapter pattern?',
      a: 'A structural pattern that lets classes with incompatible interfaces work together. An adapter implements the interface the client expects and translates each call into the interface of an existing class.',
    },
    {
      q: 'Object adapter vs class adapter?',
      a: 'An object adapter holds an instance of the adaptee and calls it (composition); this is the common choice in TypeScript. A class adapter inherits from the adaptee and implements the target, which needs multiple inheritance and is used in languages like C++.',
    },
    {
      q: 'Adapter vs Facade?',
      a: 'An adapter makes one existing interface match another expected interface. A facade defines a new, simpler interface over a whole set of classes. Adapter is about fitting; Facade is about simplifying.',
    },
    {
      q: 'Why wrap a third-party SDK in an adapter even if it already works?',
      a: 'It keeps vendor details in one place, lets you switch providers by writing a new adapter, and makes testing easy because you can fake the target interface.',
    },
  ],
  related: [
    { id: 'facade', difference: 'Facade creates a new simple interface for many classes; Adapter makes one class fit an existing interface.' },
    { id: 'decorator', difference: 'Decorator keeps the interface and adds behaviour; Adapter changes the interface.' },
    { id: 'proxy', difference: 'Proxy keeps the same interface and controls access; Adapter changes the interface.' },
  ],
};
