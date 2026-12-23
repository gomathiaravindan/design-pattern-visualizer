import type { Pattern } from './types';

const code = `// Every route planner keeps the same promise
interface RouteStrategy {
  plan(from: string, to: string): string;
}

class CarRoute implements RouteStrategy {
  plan(from: string, to: string) { return \`\${from} to \${to}: highway, 25 min\`; }
}

class BikeRoute implements RouteStrategy {
  plan(from: string, to: string) { return \`\${from} to \${to}: bike lanes, 40 min\`; }
}

class WalkRoute implements RouteStrategy {
  plan(from: string, to: string) { return \`\${from} to \${to}: through the park, 70 min\`; }
}

// The map does not know HOW routes are planned
class MapApp {
  constructor(private strategy: RouteStrategy) {}

  setStrategy(strategy: RouteStrategy) {
    this.strategy = strategy;
  }

  directions(from: string, to: string) {
    return this.strategy.plan(from, to);
  }
}

const app = new MapApp(new CarRoute());
console.log(app.directions("Home", "Office")); // highway, 25 min

app.setStrategy(new BikeRoute());               // user taps the bike icon
console.log(app.directions("Home", "Office")); // bike lanes, 40 min`;

const before = `class MapApp {
  directions(from: string, to: string, mode: string) {
    if (mode === "car") {
      // 40 lines of highway logic...
    } else if (mode === "bike") {
      // 40 lines of bike lane logic...
    } else if (mode === "walk") {
      // 40 lines of footpath logic...
    } // adding "train" means editing this giant method again
  }
}`;

const impls = ['holds', 'impl-car', 'impl-bike', 'impl-walk'];

export const strategy: Pattern = {
  id: 'strategy',
  name: 'Strategy',
  category: 'Behavioral',
  tagline: 'Swap one way of doing something for another, like picking a route in a map app.',
  analogy:
    'In a map app you tap car, bike or walk. The app stays the same and the destination stays the same; only the way the route is worked out changes. Each option is a strategy you can swap in.',
  level: 'Beginner',
  minutes: 6,
  nodes: [
    { id: 'app', label: 'MapApp', sublabel: 'the context', kind: 'object', x: 130, y: 240, icon: '🗺️' },
    { id: 'iface', label: 'RouteStrategy', sublabel: 'interface', kind: 'interface', x: 400, y: 60, icon: '🤝' },
    { id: 'car', label: 'CarRoute', sublabel: 'strategy', kind: 'class', x: 660, y: 120, icon: '🚗' },
    { id: 'bike', label: 'BikeRoute', sublabel: 'strategy', kind: 'class', x: 660, y: 250, icon: '🚲' },
    { id: 'walk', label: 'WalkRoute', sublabel: 'strategy', kind: 'class', x: 660, y: 380, icon: '🚶' },
  ],
  edges: [
    { id: 'bad-car', from: 'app', to: 'car', kind: 'bad', label: 'if car' },
    { id: 'bad-bike', from: 'app', to: 'bike', kind: 'bad', label: 'else if bike' },
    { id: 'bad-walk', from: 'app', to: 'walk', kind: 'bad', label: 'else if walk' },
    { id: 'holds', from: 'app', to: 'iface', kind: 'uses', label: 'holds one' },
    { id: 'impl-car', from: 'car', to: 'iface', kind: 'implements' },
    { id: 'impl-bike', from: 'bike', to: 'iface', kind: 'implements' },
    { id: 'impl-walk', from: 'walk', to: 'iface', kind: 'implements' },
    { id: 'use-car', from: 'app', to: 'car', kind: 'call', label: 'plan()' },
    { id: 'use-bike', from: 'app', to: 'bike', kind: 'call', label: 'plan()' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'One giant method full of if/else',
      body: `The map app needs routes for car, bike and walking. The quick way is one big \`directions()\` method with an \`if\` for each mode.

Each branch grows to dozens of lines. Adding trains means editing this method again, and a bug in the bike code can break car routes.`,
      keyIdea: 'A long if/else that picks "how to do it" is a sign each "how" wants its own class.',
      nodes: ['app', 'car', 'bike', 'walk'],
      edges: ['bad-car', 'bad-bike', 'bad-walk'],
      flow: [['bad-car', 'bad-bike', 'bad-walk']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[3, 9]],
    },
    {
      tag: 'Idea',
      title: 'Give each way its own class',
      body: `Pull each branch out into its own small class: \`CarRoute\`, \`BikeRoute\`, \`WalkRoute\`.

They all keep the same promise, the \`RouteStrategy\` interface: "give me from and to, and I will give you a route."`,
      nodes: ['app', 'iface', 'car', 'bike', 'walk'],
      edges: ['impl-car', 'impl-bike', 'impl-walk'],
      highlight: ['car', 'bike', 'walk'],
      code: [[1, 16]],
    },
    {
      tag: 'Build',
      title: 'The app holds one strategy',
      body: `\`MapApp\` keeps a single \`strategy\` field, typed as the interface. Its \`directions()\` method just asks that strategy to plan.

The app no longer knows anything about highways or bike lanes.`,
      nodes: ['app', 'iface', 'car', 'bike', 'walk'],
      edges: impls,
      highlight: ['app'],
      code: [[19, 29]],
    },
    {
      tag: 'Run',
      title: 'Plan by car',
      body: `We start the app with \`new CarRoute()\`. Calling \`directions("Home", "Office")\` passes the work to the car strategy.`,
      nodes: ['app', 'iface', 'car', 'bike', 'walk'],
      edges: [...impls, 'use-car'],
      flow: [['use-car']],
      notes: { car: 'highway, 25 min' },
      code: [[26, 28], [31, 32]],
    },
    {
      tag: 'Run',
      title: 'The user taps bike: swap at runtime',
      body: `\`setStrategy(new BikeRoute())\` swaps the strategy while the app is running. The same \`directions()\` call now gives a bike route.

No \`if\` statements anywhere. Adding \`TrainRoute\` later means writing one new class.`,
      keyIdea: 'Same call, different behaviour, chosen at runtime.',
      nodes: ['app', 'iface', 'car', 'bike', 'walk'],
      edges: [...impls, 'use-bike'],
      flow: [['use-bike']],
      dim: ['car'],
      notes: { bike: 'bike lanes, 40 min', app: 'strategy = BikeRoute' },
      code: [[22, 24], [34, 35]],
    },
    {
      tag: 'Recap',
      title: 'Strategies are everywhere',
      body: `• \`array.sort((a, b) => a - b)\`: the compare function is a strategy.
• Payment options at checkout: card, UPI, wallet.
• Login options in auth libraries (Google, GitHub, password).
• Pricing or discount rules, compression formats, validation rules.

In TypeScript, a strategy can be as small as a function you pass in. The class version helps when a strategy has several methods or its own settings.`,
      keyIdea: 'Strategy = put each "way of doing it" in its own swappable piece.',
      nodes: ['app', 'iface', 'car', 'bike', 'walk'],
      edges: impls,
      code: [[18, 29]],
    },
  ],
  youWillLearn: [
    'How to spot an if/else that wants to be a strategy',
    'How a shared interface makes algorithms swappable',
    'How to change behaviour while the program runs',
    'Why a plain function is often enough in TypeScript',
  ],
  keyPoints: [
    'Context (MapApp) holds a reference to a strategy interface.',
    'Each concrete strategy implements the same method in its own way.',
    'The context delegates the work instead of doing it.',
    'Strategies can be swapped at runtime with a setter.',
    'Adding a new strategy needs no change to the context.',
  ],
  useWhen: [
    'You have several ways of doing the same job and pick one based on a setting.',
    'A method has a big if/else or switch choosing an algorithm.',
    'You want users or config to choose the behaviour.',
  ],
  avoidWhen: [
    'There are only two simple options that will never grow. An if is fine.',
    'The options are tiny. Pass a function instead of making classes.',
  ],
  mistakes: [
    'Making the context pick the strategy with an if/else anyway, which brings the problem back.',
    'Strategies needing lots of data from the context, so the interface becomes huge.',
    'Creating classes for one-line strategies where a function would do.',
  ],
  realWorld: [
    'Array.prototype.sort compare functions',
    'Passport.js authentication strategies',
    'Payment method selection at checkout',
    'Retry or backoff policies in HTTP clients',
    'Validation libraries with pluggable rules',
  ],
  interview: [
    {
      q: 'Explain the Strategy pattern with an example.',
      a: 'It puts each variant of an algorithm in its own class behind a common interface, and the context holds one and delegates to it. For example, a map app holding a RouteStrategy that can be CarRoute, BikeRoute or WalkRoute, swapped when the user taps an icon.',
    },
    {
      q: 'Strategy vs State?',
      a: 'They look the same in code. In Strategy, the client chooses the algorithm and the strategies do not know about each other. In State, the object switches state itself as things happen, and states often decide which state comes next.',
    },
    {
      q: 'How does Strategy help with the Open/Closed Principle?',
      a: 'New behaviour is added by writing a new strategy class. The context and the existing strategies are not modified.',
    },
    {
      q: 'Strategy vs Template Method?',
      a: 'Strategy uses composition: swap the whole algorithm object, even at runtime. Template Method uses inheritance: the base class fixes the steps and subclasses fill in some of them at compile time.',
    },
  ],
  related: [
    { id: 'state', difference: 'State switches behaviour automatically as the object\'s situation changes; Strategy is chosen from outside.' },
    { id: 'template-method', difference: 'Template Method varies steps through inheritance; Strategy swaps the whole algorithm through composition.' },
    { id: 'command', difference: 'Command wraps a request to run later; Strategy wraps a way of doing a job.' },
  ],
};
