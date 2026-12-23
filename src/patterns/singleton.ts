import type { Pattern } from './types';

const code = `class AppSettings {
  private static instance: AppSettings | null = null;
  theme = "light";

  // private: nobody outside can write "new AppSettings()"
  private constructor() {
    console.log("Settings loaded (this happens only once)");
  }

  static getInstance(): AppSettings {
    if (AppSettings.instance === null) {
      AppSettings.instance = new AppSettings();
    }
    return AppSettings.instance;
  }
}

// Two different parts of the app ask for the settings
const header = AppSettings.getInstance();
const footer = AppSettings.getInstance();

header.theme = "dark";
console.log(footer.theme);      // "dark"
console.log(header === footer); // true: it is the same object

// new AppSettings();  // Error: the constructor is private`;

const before = `class AppSettings {
  theme = "light";
}

const header = new AppSettings();
const footer = new AppSettings();

header.theme = "dark";
console.log(footer.theme); // "light"  -- they disagree!`;

export const singleton: Pattern = {
  id: 'singleton',
  name: 'Singleton',
  category: 'Creational',
  tagline: 'Make sure there is only one of something, and give everyone the same one.',
  analogy:
    'Think of the Wi-Fi router at home. Everyone in the house connects to the same router. Nobody brings their own, and when someone changes the password, it changes for everybody.',
  level: 'Beginner',
  minutes: 6,
  nodes: [
    { id: 'header', label: 'Header', sublabel: 'part of the app', kind: 'client', x: 120, y: 100, icon: '🧩' },
    { id: 'footer', label: 'Footer', sublabel: 'part of the app', kind: 'client', x: 120, y: 340, icon: '🧩' },
    { id: 'door', label: 'getInstance()', sublabel: 'the only door', kind: 'class', x: 390, y: 220, icon: '🚪' },
    { id: 'settings', label: 'AppSettings', sublabel: 'the one instance', kind: 'object', x: 670, y: 220, icon: '⚙️' },
    { id: 'copy1', label: 'AppSettings', sublabel: 'copy #1', kind: 'object', x: 670, y: 100, icon: '⚙️' },
    { id: 'copy2', label: 'AppSettings', sublabel: 'copy #2', kind: 'object', x: 670, y: 340, icon: '⚙️' },
  ],
  edges: [
    { id: 'bad-h', from: 'header', to: 'copy1', kind: 'bad', label: 'new' },
    { id: 'bad-f', from: 'footer', to: 'copy2', kind: 'bad', label: 'new' },
    { id: 'ask-h', from: 'header', to: 'door', kind: 'call', label: 'getInstance()' },
    { id: 'ask-f', from: 'footer', to: 'door', kind: 'call', label: 'getInstance()' },
    { id: 'create', from: 'door', to: 'settings', kind: 'call', label: 'create once' },
    { id: 'exists', from: 'door', to: 'settings', kind: 'uses', label: 'already exists' },
    { id: 'ret-h', from: 'door', to: 'header', kind: 'call', label: 'here it is', curve: -45 },
    { id: 'ret-f', from: 'door', to: 'footer', kind: 'call', label: 'same one', curve: 45 },
    { id: 'use-h', from: 'header', to: 'settings', kind: 'uses', label: 'theme = "dark"' },
    { id: 'use-f', from: 'footer', to: 'settings', kind: 'uses', label: 'reads theme' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Two copies that disagree',
      body: `Your app has one set of settings, like the theme. The header and the footer each create their own \`AppSettings\` with \`new\`.

The header switches to dark mode, but the footer is still looking at its own copy, which says light. Now the app disagrees with itself.`,
      keyIdea: 'Some things should exist exactly once. Letting anyone call `new` makes copies.',
      nodes: ['header', 'footer', 'copy1', 'copy2'],
      edges: ['bad-h', 'bad-f'],
      flow: [['bad-h', 'bad-f']],
      notes: { copy1: 'theme: "dark"', copy2: 'theme: "light"' },
      altCode: { label: 'Without the pattern', code: before },
      code: [[5, 9]],
    },
    {
      tag: 'Idea',
      title: 'Lock the front door, leave one side door',
      body: `Make the constructor \`private\`, so nobody outside the class can write \`new AppSettings()\`.

Then add one public way in: a static method called \`getInstance()\`. Everyone must go through this door to get the settings.`,
      nodes: ['header', 'footer', 'door'],
      edges: [],
      highlight: ['door'],
      code: [[5, 8]],
    },
    {
      tag: 'Build',
      title: 'The first visitor creates it',
      body: `The header calls \`getInstance()\` first. The class checks its private \`instance\` field, sees it is empty, and creates the settings object.

It saves that object in the field and hands it back to the header.`,
      nodes: ['header', 'footer', 'door', 'settings'],
      edges: ['ask-h', 'create', 'ret-h'],
      flow: [['ask-h'], ['create'], ['ret-h']],
      notes: { settings: 'Settings loaded' },
      code: [[10, 15], [19, 19]],
    },
    {
      tag: 'Run',
      title: 'Everyone after that gets the same one',
      body: `Now the footer calls \`getInstance()\`. This time the field is already filled, so no new object is made.

The footer gets back the very same object the header has.`,
      keyIdea: 'Create on first use, then always return the saved one.',
      nodes: ['header', 'footer', 'door', 'settings'],
      edges: ['ask-f', 'exists', 'ret-f'],
      flow: [['ask-f'], ['ret-f']],
      code: [[11, 14], [20, 20]],
    },
    {
      tag: 'Run',
      title: 'A change in one place is seen everywhere',
      body: `The header sets \`theme = "dark"\`. Because the footer holds the same object, it reads \`"dark"\` too.

\`header === footer\` is \`true\`. There is only one.`,
      nodes: ['header', 'footer', 'settings'],
      edges: ['use-h', 'use-f'],
      flow: [['use-h'], ['use-f']],
      notes: { settings: 'theme: "dark"' },
      highlight: ['settings'],
      code: [[22, 24]],
    },
    {
      tag: 'Recap',
      title: 'Useful, but use it sparingly',
      body: `Singletons are good for things that truly must be shared: app settings, a logger, a database connection pool.

But a singleton is really a global variable with a nice name. Code that grabs it from anywhere is harder to test. A common middle ground is to create one instance at startup and pass it in to the classes that need it.

In TypeScript and JavaScript, a module that exports one object is already a singleton, because modules load once.`,
      keyIdea: 'Singleton = one instance, one door to get it.',
      nodes: ['header', 'footer', 'door', 'settings'],
      edges: ['ask-h', 'ask-f', 'exists'],
      code: [[1, 16]],
    },
  ],
  youWillLearn: [
    'Why letting anyone create copies can cause bugs',
    'How a private constructor and getInstance() work together',
    'How "create on first use" works',
    'Why Singleton is often called an anti-pattern, and what to do instead',
  ],
  keyPoints: [
    'Private constructor: nobody outside can call new.',
    'A static field holds the single instance.',
    'A static getInstance() creates it the first time and returns it every time.',
    'Everyone shares the same object, so changes are seen everywhere.',
    'In JS/TS, an exported module object is a simpler singleton.',
  ],
  useWhen: [
    'There must be exactly one of something, like a config, a logger or a connection pool.',
    'Creating it is expensive and you want to do it only once.',
  ],
  avoidWhen: [
    'You only want it to be "convenient to reach". That is a global variable in disguise.',
    'You need different versions in tests. Pass the object in instead (dependency injection).',
    'Multiple users or requests on a server need their own separate data.',
  ],
  mistakes: [
    'Using Singleton for everything, making the whole app depend on hidden global state.',
    'Storing per-user or per-request data in a singleton on a server, so users see each other\'s data.',
    'Making tests hard: one test changes the singleton and the next test sees the leftovers.',
    'In multi-threaded languages, two threads creating it at the same time. (Not an issue in single-threaded JavaScript.)',
  ],
  realWorld: [
    'App configuration and feature flags',
    'Logger instances',
    'Database connection pools',
    'A shared store in front-end state libraries',
    'ES modules: an exported object is created once',
  ],
  interview: [
    {
      q: 'How do you implement a Singleton in TypeScript?',
      a: 'Make the constructor private, keep a private static field for the instance, and add a static getInstance() that creates the instance if the field is empty and returns it. In practice, exporting a single const from a module gives the same effect.',
    },
    {
      q: 'Why is Singleton sometimes called an anti-pattern?',
      a: 'It creates hidden global state. Any code can reach it, so dependencies are not visible, classes are tightly coupled to it, and tests become hard because state leaks between them. Dependency injection of a single instance solves the same need more cleanly.',
    },
    {
      q: 'How would you make a Singleton thread-safe (in Java or C#)?',
      a: 'Use eager initialisation, a static holder class, double-checked locking with a volatile field, or the language\'s built-in lazy type (like Lazy<T> in C#). In Java, an enum with one value is also a safe singleton.',
    },
    {
      q: 'What is the difference between a Singleton and a static class?',
      a: 'A singleton is a real object: it can implement interfaces, be passed around, be lazily created and be replaced with a fake in tests. A static class is just a group of functions and fields with no instance.',
    },
  ],
  related: [
    { id: 'factory-method', difference: 'Factory Method decides which class to create; Singleton makes sure only one is ever created.' },
    { id: 'facade', difference: 'A facade is often made a singleton, but its job is to simplify, not to limit copies.' },
  ],
};
