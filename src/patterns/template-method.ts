import type { Pattern } from './types';

const code = `abstract class HotDrink {
  // The template method: the recipe's steps, in a fixed order
  make() {
    this.boilWater();
    this.brew();
    this.pourInCup();
    this.addExtras();
  }

  boilWater() { console.log("Boiling water"); }
  pourInCup() { console.log("Pouring into cup"); }

  // Steps each drink fills in
  protected abstract brew(): void;
  protected addExtras(): void {} // optional "hook": does nothing unless overridden
}

class Tea extends HotDrink {
  protected brew() { console.log("Steeping the tea leaves"); }
  protected addExtras() { console.log("Adding ginger and milk"); }
}

class Coffee extends HotDrink {
  protected brew() { console.log("Filtering the coffee"); }
}

new Tea().make();
// Boiling water, Steeping the tea leaves, Pouring into cup, Adding ginger and milk
new Coffee().make();
// Boiling water, Filtering the coffee, Pouring into cup`;

const before = `class Tea {
  make() { boilWater(); steepTea(); pourInCup(); addGingerAndMilk(); }
}
class Coffee {
  make() { boilWater(); filterCoffee(); pourInCup(); }
}
// The same steps copied into every drink. Change one, forget the others.`;

export const templateMethod: Pattern = {
  id: 'template-method',
  name: 'Template Method',
  category: 'Behavioral',
  tagline: 'Fix the steps of a recipe, and let subclasses fill in some of them.',
  analogy:
    'Making tea and making coffee follow the same recipe: boil water, brew, pour, add extras. Only the "brew" and "extras" steps differ. Write the recipe once, and let each drink fill in its own blanks.',
  level: 'Beginner',
  minutes: 5,
  nodes: [
    { id: 'base', label: 'HotDrink', sublabel: 'fixed recipe', kind: 'class', x: 400, y: 70, icon: '📋' },
    { id: 'tea', label: 'Tea', sublabel: 'subclass', kind: 'class', x: 200, y: 230, icon: '🍵' },
    { id: 'coffee', label: 'Coffee', sublabel: 'subclass', kind: 'class', x: 600, y: 230, icon: '☕' },
    { id: 'brewTea', label: 'brew()', sublabel: 'steep + ginger', kind: 'object', x: 200, y: 385, icon: '🍃' },
    { id: 'brewCoffee', label: 'brew()', sublabel: 'filter, no extras', kind: 'object', x: 600, y: 385, icon: '🫘' },
    { id: 'dup', label: 'Copied steps', sublabel: 'boil, pour...', kind: 'class', x: 400, y: 385, icon: '📄' },
  ],
  edges: [
    { id: 'bad-tea', from: 'tea', to: 'dup', kind: 'bad', label: 'copy' },
    { id: 'bad-coffee', from: 'coffee', to: 'dup', kind: 'bad', label: 'copy' },
    { id: 'ext-tea', from: 'tea', to: 'base', kind: 'implements', label: 'extends' },
    { id: 'ext-coffee', from: 'coffee', to: 'base', kind: 'implements', label: 'extends' },
    { id: 'fill-tea', from: 'tea', to: 'brewTea', kind: 'uses', label: 'fills in' },
    { id: 'fill-coffee', from: 'coffee', to: 'brewCoffee', kind: 'uses', label: 'fills in' },
    { id: 'run-tea', from: 'base', to: 'brewTea', kind: 'call', label: 'step 2: brew()', curve: -70 },
    { id: 'run-coffee', from: 'base', to: 'brewCoffee', kind: 'call', label: 'step 2: brew()', curve: 70 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'The same recipe copied everywhere',
      body: `Tea and coffee both boil water, brew, pour and maybe add extras. If each class writes its own \`make()\`, those shared steps are copied.

When you change the pouring step, you have to remember to change it in every drink.`,
      keyIdea: 'Copied step-by-step code drifts apart over time.',
      nodes: ['tea', 'coffee', 'dup'],
      edges: ['bad-tea', 'bad-coffee'],
      flow: [['bad-tea', 'bad-coffee']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[1, 7]],
    },
    {
      tag: 'Idea',
      title: 'Write the recipe once in a base class',
      body: `Put \`make()\` in a base class, \`HotDrink\`. It lists the steps in order. This method is the "template".

The shared steps, \`boilWater()\` and \`pourInCup()\`, are written here once.`,
      nodes: ['base'],
      edges: [],
      highlight: ['base'],
      code: [[1, 11]],
    },
    {
      tag: 'Build',
      title: 'Subclasses fill in the blanks',
      body: `\`brew()\` is marked \`abstract\`, so every drink must provide it. \`addExtras()\` is a "hook": it does nothing by default, and a drink can override it if it wants.

\`Tea\` fills in both. \`Coffee\` only fills in \`brew()\`.`,
      keyIdea: 'Abstract steps must be filled in; hooks may be.',
      nodes: ['base', 'tea', 'coffee', 'brewTea', 'brewCoffee'],
      edges: ['ext-tea', 'ext-coffee', 'fill-tea', 'fill-coffee'],
      highlight: ['tea', 'coffee'],
      code: [[13, 25]],
    },
    {
      tag: 'Run',
      title: 'Making tea',
      body: `\`new Tea().make()\` runs the base recipe. When it reaches step 2, it calls \`brew()\`, which is Tea's version. At the end it calls Tea's \`addExtras()\`.

The base class is in charge of the order; the subclass only supplies details.`,
      nodes: ['base', 'tea', 'coffee', 'brewTea', 'brewCoffee'],
      edges: ['ext-tea', 'ext-coffee', 'fill-tea', 'fill-coffee', 'run-tea'],
      flow: [['run-tea']],
      notes: { brewTea: 'Steeping the tea leaves' },
      code: [[3, 8], [19, 20], [27, 28]],
    },
    {
      tag: 'Run',
      title: 'Making coffee, extras skipped',
      body: `\`new Coffee().make()\` runs the same recipe with Coffee's \`brew()\`. Coffee did not override \`addExtras()\`, so the empty default runs and nothing is added.`,
      nodes: ['base', 'tea', 'coffee', 'brewTea', 'brewCoffee'],
      edges: ['ext-tea', 'ext-coffee', 'fill-tea', 'fill-coffee', 'run-coffee'],
      flow: [['run-coffee']],
      dim: ['tea', 'brewTea'],
      notes: { brewCoffee: 'Filtering the coffee' },
      code: [[15, 15], [23, 25], [29, 30]],
    },
    {
      tag: 'Recap',
      title: '"Don\'t call us, we\'ll call you"',
      body: `In Template Method, the base class calls your code, not the other way round. This is sometimes called the Hollywood Principle.

You see it in:

• Test frameworks calling your \`beforeEach\` and \`afterEach\`.
• React class components with lifecycle methods like \`componentDidMount\`.
• Framework base classes where you override a few hooks.
• Data import jobs: open file, parse rows (your part), save, close.`,
      keyIdea: 'Template Method = fixed steps in the base class, custom steps in subclasses.',
      nodes: ['base', 'tea', 'coffee', 'brewTea', 'brewCoffee'],
      edges: ['ext-tea', 'ext-coffee', 'fill-tea', 'fill-coffee'],
      code: [[1, 16]],
    },
  ],
  youWillLearn: [
    'How to remove copied step-by-step code',
    'What a template method, an abstract step and a hook are',
    'Why the base class stays in control of the order',
    'How Template Method differs from Strategy',
  ],
  keyPoints: [
    'The template method defines the steps and their order. Subclasses should not override it.',
    'Abstract steps must be implemented by every subclass.',
    'Hooks are optional steps with a default (often empty) body.',
    'Shared steps are written once in the base class.',
    'It uses inheritance, so the choice is fixed when the class is written.',
  ],
  useWhen: [
    'Several classes follow the same steps with small differences.',
    'You build a framework and want users to plug in a few steps safely.',
  ],
  avoidWhen: [
    'You need to swap behaviour at runtime. Use Strategy.',
    'The "shared steps" are tiny; inheritance adds more weight than it saves.',
    'Subclasses would need to change the order of steps.',
  ],
  mistakes: [
    'Allowing subclasses to override the template method itself, breaking the fixed order.',
    'Too many abstract steps, so every subclass has to write lots of boilerplate.',
    'Deep inheritance chains that make it hard to see which version of a step runs.',
  ],
  realWorld: [
    'Test frameworks (setup and teardown hooks)',
    'React class component lifecycle methods',
    'Framework base controllers and jobs',
    'Data import/export pipelines',
  ],
  interview: [
    {
      q: 'What is the Template Method pattern?',
      a: 'A behavioural pattern where a base class defines the skeleton of an algorithm in a method, and lets subclasses override specific steps without changing the overall order.',
    },
    {
      q: 'What is a hook in Template Method?',
      a: 'An optional step with a default implementation, often empty, that subclasses may override to add behaviour at a specific point in the algorithm.',
    },
    {
      q: 'Template Method vs Strategy?',
      a: 'Template Method uses inheritance and varies parts of an algorithm at compile time. Strategy uses composition and swaps the whole algorithm, even at runtime. Strategy is usually more flexible; Template Method is simpler when the steps are fixed.',
    },
    {
      q: 'What is the Hollywood Principle?',
      a: '"Don\'t call us, we\'ll call you." High-level code (the base class or framework) calls low-level code (your overrides) at the right time, instead of your code calling the framework.',
    },
  ],
  related: [
    { id: 'strategy', difference: 'Strategy swaps a whole algorithm by composition; Template Method varies steps by inheritance.' },
    { id: 'factory-method', difference: 'A factory method is often one of the steps inside a template method.' },
  ],
};
