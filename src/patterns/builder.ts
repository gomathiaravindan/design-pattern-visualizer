import type { Pattern } from './types';

const code = `class Sandwich {
  constructor(
    public bread: string,
    public fillings: string[],
    public toasted: boolean,
    public sauce?: string,
  ) {}
}

class SandwichBuilder {
  private bread = "white";
  private fillings: string[] = [];
  private toasted = false;
  private sauce?: string;

  withBread(bread: string) { this.bread = bread; return this; }
  add(filling: string) { this.fillings.push(filling); return this; }
  toast() { this.toasted = true; return this; }
  withSauce(sauce: string) { this.sauce = sauce; return this; }

  build(): Sandwich {
    if (this.fillings.length === 0) throw new Error("Add at least one filling");
    return new Sandwich(this.bread, this.fillings, this.toasted, this.sauce);
  }
}

// Reads like the order you would say out loud
const lunch = new SandwichBuilder()
  .withBread("brown")
  .add("paneer")
  .add("lettuce")
  .toast()
  .withSauce("mint")
  .build();`;

const before = `// What does each value mean? Easy to mix up.
const lunch = new Sandwich("brown", ["paneer", "lettuce"], true, "mint");

// Toasted but no sauce? Pass undefined and hope you got the order right...
const snack = new Sandwich("white", ["cheese"], true, undefined);`;

const calls = ['c-bread', 'c-add', 'c-toast', 'c-sauce'];

export const builder: Pattern = {
  id: 'builder',
  name: 'Builder',
  category: 'Creational',
  tagline: 'Build a complicated object one clear step at a time.',
  analogy:
    'At a sandwich counter you do not shout every choice at once. You say: brown bread, add paneer, add lettuce, toast it, mint sauce. The person behind the counter collects your choices and hands over the finished sandwich at the end.',
  level: 'Beginner',
  minutes: 6,
  nodes: [
    { id: 'client', label: 'Your code', sublabel: 'places the order', kind: 'client', x: 110, y: 230, icon: '🧑‍💻' },
    { id: 'builder', label: 'Builder', sublabel: 'SandwichBuilder', kind: 'class', x: 400, y: 230, icon: '🧑‍🍳' },
    { id: 'product', label: 'Sandwich', sublabel: 'finished object', kind: 'object', x: 690, y: 230, icon: '🥪' },
  ],
  edges: [
    { id: 'bad', from: 'client', to: 'product', kind: 'bad', label: 'new Sandwich(4 values)' },
    { id: 'c-bread', from: 'client', to: 'builder', kind: 'call', label: 'withBread()', curve: -90 },
    { id: 'c-add', from: 'client', to: 'builder', kind: 'call', label: 'add()', curve: -30 },
    { id: 'c-toast', from: 'client', to: 'builder', kind: 'call', label: 'toast()', curve: 30 },
    { id: 'c-sauce', from: 'client', to: 'builder', kind: 'call', label: 'withSauce()', curve: 90 },
    { id: 'build', from: 'builder', to: 'product', kind: 'call', label: 'build()' },
    { id: 'ret', from: 'product', to: 'client', kind: 'call', label: 'your sandwich', curve: -190 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'A constructor with too many values',
      body: `A sandwich has bread, fillings, toasted or not, and an optional sauce. Creating one means passing four values in exactly the right order.

Reading \`new Sandwich("white", ["cheese"], true, undefined)\`, can you tell what \`true\` means? Add a few more options and it gets worse.`,
      keyIdea: 'Long lists of unnamed values are easy to get wrong and hard to read.',
      nodes: ['client', 'product'],
      edges: ['bad'],
      flow: [['bad']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 5]],
    },
    {
      tag: 'Idea',
      title: 'A helper that collects choices one at a time',
      body: `Put a builder in between. It remembers each choice as you make it, starting from sensible defaults (white bread, not toasted).

Only when you are done does it create the real \`Sandwich\`.`,
      nodes: ['client', 'builder', 'product'],
      edges: [],
      highlight: ['builder'],
      code: [[10, 14]],
    },
    {
      tag: 'Build',
      title: 'Each method saves one choice',
      body: `\`withBread("brown")\` saves the bread. \`add("paneer")\` and \`add("lettuce")\` add fillings.

Every method ends with \`return this\`, which hands back the builder so you can call the next method right away. That is what makes the chain \`.withBread().add().add()\` work.`,
      keyIdea: '`return this` is the trick behind the readable chain.',
      nodes: ['client', 'builder', 'product'],
      edges: ['c-bread', 'c-add'],
      flow: [['c-bread'], ['c-add']],
      notes: { builder: 'brown · paneer, lettuce' },
      code: [[16, 17], [28, 31]],
    },
    {
      tag: 'Run',
      title: 'Optional steps are just skipped or added',
      body: `Want it toasted? Call \`toast()\`. Want sauce? Call \`withSauce("mint")\`. Do not want something? Simply do not call it.

No more passing \`undefined\` in the middle.`,
      nodes: ['client', 'builder', 'product'],
      edges: calls,
      flow: [['c-toast'], ['c-sauce']],
      notes: { builder: 'brown · paneer, lettuce · toasted · mint' },
      code: [[18, 19], [32, 33]],
    },
    {
      tag: 'Run',
      title: 'build() checks and creates the sandwich',
      body: `\`build()\` is the last step. It is a good place to check that the order makes sense, for example that there is at least one filling.

Then it creates the \`Sandwich\` with all the saved choices and returns it.`,
      keyIdea: 'build() is the one place to validate before the object exists.',
      nodes: ['client', 'builder', 'product'],
      edges: [...calls, 'build', 'ret'],
      flow: [['build'], ['ret']],
      highlight: ['product'],
      notes: { product: 'brown · paneer, lettuce · toasted · mint' },
      code: [[21, 24], [34, 34]],
    },
    {
      tag: 'Recap',
      title: 'You have probably used builders already',
      body: `Builders are common wherever objects have many options:

• Query builders: \`db.select("name").from("users").where(...)\`.
• Test data: \`aUser().withName("Asha").asAdmin().build()\`.
• HTTP and URL helpers, and \`StringBuilder\` in Java and C#.

In TypeScript, an options object like \`new Sandwich({ bread: "brown", toasted: true })\` also fixes the readability problem. Reach for a builder when you also need steps, defaults and validation.`,
      keyIdea: 'Builder = collect choices step by step, then build once.',
      nodes: ['client', 'builder', 'product'],
      edges: [...calls, 'build'],
      code: [[27, 34]],
    },
  ],
  youWillLearn: [
    'Why long constructors are hard to read and easy to break',
    'How a builder collects choices with defaults',
    'How method chaining works with return this',
    'Why build() is the right place to validate',
  ],
  keyPoints: [
    'The builder holds the choices; the product is only created in build().',
    'Each setter returns this, so calls can be chained.',
    'Optional parts are simply skipped. Defaults cover the rest.',
    'build() can validate and keep the final object always correct.',
    'The finished product can be immutable, because it is created in one go.',
  ],
  useWhen: [
    'An object has many optional settings.',
    'You want to create it in steps, or validate before it exists.',
    'You want test data or config to read like a sentence.',
  ],
  avoidWhen: [
    'There are only two or three settings. A constructor or options object is simpler.',
    'Nothing needs validating and an options object is already readable.',
  ],
  mistakes: [
    'Forgetting to call build(), then passing the builder around instead of the product.',
    'Reusing one builder for two products by accident, so the second one inherits the first one\'s choices.',
    'Skipping validation in build(), which removes one of the main benefits.',
  ],
  realWorld: [
    'SQL query builders (Knex, Kysely, TypeORM QueryBuilder)',
    'Test data builders',
    'StringBuilder in Java and C#',
    'Request builders in HTTP clients and SDKs',
  ],
  interview: [
    {
      q: 'What problem does the Builder pattern solve?',
      a: 'It makes complex objects with many optional parts easy and safe to create. Instead of a long constructor with values in a fixed order, you set each part with a named method and call build() at the end, which can validate everything first.',
    },
    {
      q: 'Builder vs Factory?',
      a: 'A factory decides which class to create and returns it in one call. A builder creates one kind of object, but lets you assemble it step by step with many options before finishing.',
    },
    {
      q: 'How does method chaining work in a builder?',
      a: 'Each setter method changes the builder\'s state and returns this, the builder itself, so the next method can be called directly on the result.',
    },
    {
      q: 'In TypeScript, when would you choose an options object instead of a builder?',
      a: 'When you just need named, optional parameters and no step-by-step logic. An options object with defaults is shorter. A builder is worth it when there are rules between steps, validation, or a fluent API for readability.',
    },
  ],
  related: [
    { id: 'factory-method', difference: 'Factory Method picks which class to create; Builder assembles one complex object in steps.' },
    { id: 'abstract-factory', difference: 'Abstract Factory returns a finished family of objects at once; Builder builds one object step by step.' },
  ],
};
