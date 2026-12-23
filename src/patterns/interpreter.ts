import type { Pattern } from './types';

const code = `// Every piece of the language can be "interpreted" to a number
interface Expression {
  interpret(): number;
}

class Num implements Expression {
  constructor(private value: number) {}
  interpret() { return this.value; }
}

class Add implements Expression {
  constructor(private left: Expression, private right: Expression) {}
  interpret() { return this.left.interpret() + this.right.interpret(); }
}

class Subtract implements Expression {
  constructor(private left: Expression, private right: Expression) {}
  interpret() { return this.left.interpret() - this.right.interpret(); }
}

// A tiny parser: "10 + 5 - 3" becomes a tree of objects
function parse(text: string): Expression {
  const tokens = text.split(" ");
  let tree: Expression = new Num(Number(tokens[0]));
  for (let i = 1; i < tokens.length; i += 2) {
    const right = new Num(Number(tokens[i + 1]));
    tree = tokens[i] === "+" ? new Add(tree, right) : new Subtract(tree, right);
  }
  return tree;
}

console.log(parse("10 + 5 - 3").interpret()); // 12`;

const before = `// One function full of string tricks for every rule
function calculate(text: string) {
  // split, loop, check for "+", "-", "*", brackets, spaces...
  // Each new rule makes it harder to read and easier to break.
}`;

const tree = ['l-sub', 'r-sub', 'l-add', 'r-add'];

export const interpreter: Pattern = {
  id: 'interpreter',
  name: 'Interpreter',
  category: 'Behavioral',
  tagline: 'Give a small language a grammar and a way to run it.',
  analogy:
    'Reading "10 + 5 − 3" aloud, you naturally work it out in parts: first 10 + 5 is 15, then 15 − 3 is 12. Interpreter does the same: it turns the sentence into small pieces, and each piece knows how to work out its own value.',
  level: 'Advanced',
  minutes: 7,
  nodes: [
    { id: 'calc', label: 'calculate()', sublabel: 'string tricks', kind: 'class', x: 400, y: 230, icon: '🧮' },
    { id: 'sub', label: 'Subtract', sublabel: 'left − right', kind: 'object', x: 400, y: 65, icon: '➖' },
    { id: 'add', label: 'Add', sublabel: 'left + right', kind: 'object', x: 230, y: 225, icon: '➕' },
    { id: 'n3', label: 'Num', sublabel: '3', kind: 'object', x: 590, y: 225, icon: '🔢' },
    { id: 'n10', label: 'Num', sublabel: '10', kind: 'object', x: 110, y: 385, icon: '🔢' },
    { id: 'n5', label: 'Num', sublabel: '5', kind: 'object', x: 360, y: 385, icon: '🔢' },
  ],
  edges: [
    { id: 'l-sub', from: 'sub', to: 'add', kind: 'uses', label: 'left' },
    { id: 'r-sub', from: 'sub', to: 'n3', kind: 'uses', label: 'right' },
    { id: 'l-add', from: 'add', to: 'n10', kind: 'uses', label: 'left' },
    { id: 'r-add', from: 'add', to: 'n5', kind: 'uses', label: 'right' },
    { id: 'i-add', from: 'sub', to: 'add', kind: 'call', label: 'interpret()', curve: -40 },
    { id: 'i-3', from: 'sub', to: 'n3', kind: 'call', label: 'interpret()', curve: 40 },
    { id: 'i-10', from: 'add', to: 'n10', kind: 'call', label: 'interpret()', curve: -40 },
    { id: 'i-5', from: 'add', to: 'n5', kind: 'call', label: 'interpret()', curve: 40 },
    { id: 'v-10', from: 'n10', to: 'add', kind: 'call', label: '10', curve: -40 },
    { id: 'v-5', from: 'n5', to: 'add', kind: 'call', label: '5', curve: 40 },
    { id: 'v-add', from: 'add', to: 'sub', kind: 'call', label: '15', curve: -40 },
    { id: 'v-3', from: 'n3', to: 'sub', kind: 'call', label: '3', curve: 40 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Rules hidden in string tricks',
      body: `Your app lets users type small formulas like "10 + 5 − 3", maybe for discount rules or a calculator. The quick way is one function that splits strings and checks for each symbol.

Every new rule, like brackets or multiplication, makes that function harder to follow and easier to break.`,
      keyIdea: 'A language buried in string handling is hard to grow.',
      nodes: ['calc'],
      edges: [],
      notes: { calc: '"10 + 5 - 3" → ???' },
      altCode: { label: 'Without the pattern', code: before },
      code: [[1, 5]],
    },
    {
      tag: 'Idea',
      title: 'One small class per grammar rule',
      body: `Describe the language with a few building blocks: a \`Num\` is a number, an \`Add\` is "left + right", a \`Subtract\` is "left − right".

Each block has the same method, \`interpret()\`, which works out its own value.`,
      nodes: ['sub', 'add', 'n3', 'n10', 'n5'],
      edges: [],
      highlight: ['sub', 'add', 'n3'],
      code: [[1, 19]],
    },
    {
      tag: 'Build',
      title: 'Parse the sentence into a tree',
      body: `A small parser turns "10 + 5 − 3" into a tree of these objects. 10 + 5 becomes an \`Add\`, and that whole \`Add\` becomes the left side of a \`Subtract\` with 3 on the right.

The tree shape shows the order things are worked out in.`,
      nodes: ['sub', 'add', 'n3', 'n10', 'n5'],
      edges: tree,
      notes: { sub: '"10 + 5 - 3"' },
      code: [[21, 30]],
    },
    {
      tag: 'Run',
      title: 'interpret() asks the children first',
      body: `Calling \`interpret()\` on the top \`Subtract\` cannot answer yet. It asks its left side and right side. The \`Add\` in turn asks its two numbers.

The question travels down the tree.`,
      nodes: ['sub', 'add', 'n3', 'n10', 'n5'],
      edges: [...tree, 'i-add', 'i-3', 'i-10', 'i-5'],
      flow: [['i-add', 'i-3'], ['i-10', 'i-5']],
      code: [[13, 13], [18, 18]],
    },
    {
      tag: 'Run',
      title: 'Answers flow back up',
      body: `The numbers answer 10 and 5. \`Add\` returns 15. \`Subtract\` gets 15 and 3 and returns 12.

Each object did only its own tiny job.`,
      keyIdea: 'Each piece interprets itself; the tree combines the answers.',
      nodes: ['sub', 'add', 'n3', 'n10', 'n5'],
      edges: [...tree, 'v-10', 'v-5', 'v-add', 'v-3'],
      flow: [['v-10', 'v-5'], ['v-add', 'v-3']],
      notes: { add: '10 + 5 = 15', sub: '15 − 3 = 12' },
      code: [[8, 8], [13, 13], [18, 18], [32, 32]],
    },
    {
      tag: 'Recap',
      title: 'Rare to hand-write, common to use',
      body: `You rarely build interpreters for big languages by hand; tools like parser generators help with that. But the idea is behind many things you use:

• SQL engines, regular expressions and template languages.
• Spreadsheet formulas.
• Rule engines ("if cart total > 500 and user is new, give 10% off").
• Libraries like math.js that evaluate expressions.

Adding a new rule, like \`Multiply\`, is one new class.`,
      keyIdea: 'Interpreter = grammar rules as classes, each able to evaluate itself.',
      nodes: ['sub', 'add', 'n3', 'n10', 'n5'],
      edges: tree,
      code: [[1, 19]],
    },
  ],
  youWillLearn: [
    'How to turn a tiny language into classes',
    'How a parser builds a tree from text',
    'How evaluation flows down and back up the tree',
    'When to use a parser library instead',
  ],
  keyPoints: [
    'Each grammar rule is a class with interpret().',
    'Terminal expressions (Num) return values directly.',
    'Non-terminal expressions (Add, Subtract) combine their children.',
    'A parser turns text into a tree of expressions (an abstract syntax tree).',
    'It is a Composite tree with an evaluate operation.',
  ],
  useWhen: [
    'You have a small, simple language or rule format that users write.',
    'Rules change often and should be data, not code.',
  ],
  avoidWhen: [
    'The language is large or complex. Use a parser generator or an existing library.',
    'Performance matters a lot. Tree-walking interpreters are slow for heavy work.',
  ],
  mistakes: [
    'Hand-writing a parser for a language that is growing quickly, then drowning in edge cases.',
    'Ignoring operator precedence, so 2 + 3 × 4 gives the wrong answer.',
    'Running user-written expressions with eval() instead of a safe interpreter.',
  ],
  realWorld: [
    'SQL and regex engines',
    'Template languages (Handlebars, Liquid)',
    'Spreadsheet formulas',
    'Business rule engines',
    'math.js and similar expression libraries',
  ],
  interview: [
    {
      q: 'What is the Interpreter pattern?',
      a: 'A behavioural pattern that represents the grammar of a simple language as classes, builds a tree of those objects from a sentence, and evaluates the sentence by calling interpret() on the tree.',
    },
    {
      q: 'What are terminal and non-terminal expressions?',
      a: 'Terminal expressions are the leaves, like numbers or variables, which return a value directly. Non-terminal expressions, like Add or And, combine the results of their child expressions.',
    },
    {
      q: 'How is Interpreter related to Composite?',
      a: 'The expression tree is a Composite: leaves and composite nodes share one interface. Interpreter adds the specific operation of evaluating that tree.',
    },
    {
      q: 'Why not just use eval() for user formulas?',
      a: 'eval() runs any JavaScript, which is a serious security risk with user input. An interpreter only understands the small set of rules you define, so it is safe and predictable.',
    },
  ],
  related: [
    { id: 'composite', difference: 'The expression tree in Interpreter is a Composite.' },
    { id: 'visitor', difference: 'Visitor can add more operations (printing, checking) to the same expression tree.' },
  ],
};
