import type { Pattern } from './types';

const code = `interface Button { render(): string; }
interface Checkbox { render(): string; }

// A factory makes a whole matching family
interface ThemeFactory {
  createButton(): Button;
  createCheckbox(): Checkbox;
}

class LightTheme implements ThemeFactory {
  createButton() { return { render: () => "[ white button ]" }; }
  createCheckbox() { return { render: () => "[ ] white checkbox" }; }
}

class DarkTheme implements ThemeFactory {
  createButton() { return { render: () => "[ black button ]" }; }
  createCheckbox() { return { render: () => "[ ] black checkbox" }; }
}

// The screen asks the factory and never names a theme
function settingsScreen(theme: ThemeFactory) {
  const save = theme.createButton();
  const notify = theme.createCheckbox();
  console.log(save.render(), notify.render());
}

settingsScreen(new LightTheme()); // white button, white checkbox
settingsScreen(new DarkTheme());  // black button, black checkbox`;

const before = `const save = isDark ? new DarkButton() : new LightButton();
const notify = isDark ? new DarkCheckbox() : new LightCheckbox();
const menu = new LightMenu(); // oops, forgot the check: a light menu on a dark screen`;

const impls = ['impl-light', 'impl-dark'];
const lightMakes = ['make-lb', 'make-lc'];
const darkMakes = ['make-db', 'make-dc'];

export const abstractFactory: Pattern = {
  id: 'abstract-factory',
  name: 'Abstract Factory',
  category: 'Creational',
  tagline: 'Create whole families of related objects that are made to work together.',
  analogy:
    'A furniture shop sells matching sets: a modern sofa, modern table and modern lamp, or a classic set. You pick the style once, and every piece you get matches. You never end up with a classic lamp next to a modern sofa.',
  level: 'Intermediate',
  minutes: 7,
  nodes: [
    { id: 'screen', label: 'Settings', sublabel: 'your screen', kind: 'client', x: 105, y: 225, icon: '🖥️' },
    { id: 'iface', label: 'ThemeFactory', sublabel: 'interface', kind: 'interface', x: 380, y: 60, icon: '🏭' },
    { id: 'light', label: 'LightTheme', sublabel: 'factory', kind: 'class', x: 380, y: 225, icon: '☀️' },
    { id: 'dark', label: 'DarkTheme', sublabel: 'factory', kind: 'class', x: 380, y: 385, icon: '🌙' },
    { id: 'lb', label: 'Button', sublabel: 'white', kind: 'object', x: 690, y: 140, icon: '⬜' },
    { id: 'lc', label: 'Checkbox', sublabel: 'white', kind: 'object', x: 690, y: 225, icon: '☑️' },
    { id: 'db', label: 'Button', sublabel: 'black', kind: 'object', x: 690, y: 310, icon: '⬛' },
    { id: 'dc', label: 'Checkbox', sublabel: 'black', kind: 'object', x: 690, y: 395, icon: '☑️' },
  ],
  edges: [
    { id: 'bad-db', from: 'screen', to: 'db', kind: 'bad', label: 'isDark ? ...' },
    { id: 'bad-lc', from: 'screen', to: 'lc', kind: 'bad', label: 'forgot to check' },
    { id: 'asks', from: 'screen', to: 'iface', kind: 'uses', label: 'asks' },
    { id: 'impl-light', from: 'light', to: 'iface', kind: 'implements' },
    { id: 'impl-dark', from: 'dark', to: 'iface', kind: 'implements', curve: -260 },
    { id: 'make-lb', from: 'light', to: 'lb', kind: 'call', label: 'createButton()' },
    { id: 'make-lc', from: 'light', to: 'lc', kind: 'call', label: 'createCheckbox()' },
    { id: 'make-db', from: 'dark', to: 'db', kind: 'call', label: 'createButton()' },
    { id: 'make-dc', from: 'dark', to: 'dc', kind: 'call', label: 'createCheckbox()' },
    { id: 'use-light', from: 'screen', to: 'light', kind: 'call', label: 'create...' },
    { id: 'use-dark', from: 'screen', to: 'dark', kind: 'call', label: 'create...' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Pieces from different sets get mixed',
      body: `Your app has a light and a dark theme. Each screen creates buttons, checkboxes and menus, checking \`isDark\` every time.

Miss one check and you get a light checkbox on a dark screen. The more pieces you add, the more checks there are to forget.`,
      keyIdea: 'When objects must match as a set, picking each one separately invites mistakes.',
      nodes: ['screen', 'lc', 'db'],
      edges: ['bad-db', 'bad-lc'],
      flow: [['bad-db', 'bad-lc']],
      notes: { lc: 'white piece on a dark screen!' },
      altCode: { label: 'Without the pattern', code: before },
      code: [[1, 3]],
    },
    {
      tag: 'Idea',
      title: 'One factory per family',
      body: `Define a \`ThemeFactory\` interface with a method for each piece: \`createButton()\` and \`createCheckbox()\`.

Then write one factory per theme: \`LightTheme\` and \`DarkTheme\`.`,
      keyIdea: 'Choose the family once; every piece you get then matches.',
      nodes: ['iface', 'light', 'dark'],
      edges: impls,
      highlight: ['iface'],
      code: [[4, 8]],
    },
    {
      tag: 'Build',
      title: 'Each factory makes matching pieces',
      body: `\`LightTheme\` only ever makes white pieces. \`DarkTheme\` only ever makes black pieces.

Because the choice is made inside the factory, a mismatch is simply not possible.`,
      nodes: ['iface', 'light', 'dark', 'lb', 'lc', 'db', 'dc'],
      edges: [...impls, ...lightMakes, ...darkMakes],
      code: [[10, 18]],
    },
    {
      tag: 'Run',
      title: 'The screen with the light theme',
      body: `\`settingsScreen(new LightTheme())\`: the screen asks the factory for a button and a checkbox. It never says "light" or "white" itself.`,
      nodes: ['screen', 'iface', 'light', 'dark', 'lb', 'lc', 'db', 'dc'],
      edges: ['asks', ...impls, 'use-light', ...lightMakes],
      flow: [['use-light'], lightMakes],
      dim: ['dark', 'db', 'dc'],
      code: [[21, 25], [27, 27]],
    },
    {
      tag: 'Run',
      title: 'Same screen, dark theme',
      body: `Pass \`new DarkTheme()\` instead, and the exact same screen code produces black pieces.

To add a "high contrast" theme, you write one new factory. No screen changes.`,
      nodes: ['screen', 'iface', 'light', 'dark', 'lb', 'lc', 'db', 'dc'],
      edges: ['asks', ...impls, 'use-dark', ...darkMakes],
      flow: [['use-dark'], darkMakes],
      dim: ['light', 'lb', 'lc'],
      code: [[28, 28]],
    },
    {
      tag: 'Recap',
      title: 'Families in real software',
      body: `• Cross-platform UI kits making native-looking widgets for each OS.
• Database libraries with matching connection, query and transaction objects per database.
• "Real" vs "fake" service families for production and tests.
• Design systems with themed component sets.

The trade-off: adding a new kind of piece (say, a slider) means adding a method to every factory.`,
      keyIdea: 'Abstract Factory = one object that creates a matching family of objects.',
      nodes: ['screen', 'iface', 'light', 'dark', 'lb', 'lc', 'db', 'dc'],
      edges: ['asks', ...impls, ...lightMakes, ...darkMakes],
      code: [[4, 18]],
    },
  ],
  youWillLearn: [
    'Why picking related objects one by one leads to mismatches',
    'How one factory per family keeps everything consistent',
    'How client code stays free of theme checks',
    'How Abstract Factory differs from Factory Method',
  ],
  keyPoints: [
    'The abstract factory interface has one create method per product type.',
    'Each concrete factory creates products from one family.',
    'Client code only uses the factory and product interfaces.',
    'Switching families means passing a different factory.',
    'Adding a product type touches every factory.',
  ],
  useWhen: [
    'Objects come in families that must be used together.',
    'You want to switch the whole family at once (theme, platform, environment).',
  ],
  avoidWhen: [
    'There is only one family, or products do not need to match.',
    'You keep adding new product types; every factory must change each time.',
  ],
  mistakes: [
    'Making factories for things that do not need to match, adding layers for no reason.',
    'Letting client code create some products directly, bypassing the factory and breaking the match.',
    'Confusing it with Factory Method; they solve different problems.',
  ],
  realWorld: [
    'Cross-platform UI toolkits',
    'Database driver families',
    'Theme and design system component sets',
    'Production vs test service factories',
  ],
  interview: [
    {
      q: 'What is the Abstract Factory pattern?',
      a: 'A creational pattern that provides an interface for creating families of related objects without naming their concrete classes. Each concrete factory produces one consistent family.',
    },
    {
      q: 'Abstract Factory vs Factory Method?',
      a: 'Factory Method is a single method, overridden in subclasses, that creates one product. Abstract Factory is an object with several creation methods that create a set of related products. An abstract factory is often built from several factory methods.',
    },
    {
      q: 'What is the downside of Abstract Factory?',
      a: 'Adding a new product type means changing the factory interface and every concrete factory. It also adds several interfaces and classes, which is overkill for simple cases.',
    },
    {
      q: 'Give a real-world example.',
      a: 'A UI library that creates buttons, checkboxes and menus that look native on Windows, macOS or Linux. You choose the platform factory once, and every widget matches.',
    },
  ],
  related: [
    { id: 'factory-method', difference: 'Factory Method creates one product via a subclass; Abstract Factory creates a whole matching family.' },
    { id: 'builder', difference: 'Builder assembles one complex object step by step; Abstract Factory returns finished family members right away.' },
    { id: 'singleton', difference: 'A concrete factory is often a single shared instance.' },
  ],
};
