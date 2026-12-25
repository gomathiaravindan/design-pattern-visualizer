import type { Pattern } from './types';

const code = `class Cart {
  // The one shared cart is kept here, on the class itself
  private static shared?: Cart;

  items: string[] = [];

  // "private" means only code inside Cart can write "new Cart()"
  private constructor() {}

  // The only way to get a cart
  static get(): Cart {
    if (!Cart.shared) {
      Cart.shared = new Cart(); // first time: make it
    }
    return Cart.shared;         // every time: hand out the same one
  }
}

// The product page adds a phone
const cartOnProductPage = Cart.get();
cartOnProductPage.items.push("Phone");

// The header shows how many items are in the cart
const cartInHeader = Cart.get();
console.log(cartInHeader.items.length);          // 1
console.log(cartOnProductPage === cartInHeader); // true: the same cart

// new Cart(); // Error: the constructor is private`;

const before = `class Cart {
  items: string[] = [];
}

// Each part of the site makes its own cart
const cartOnProductPage = new Cart();
cartOnProductPage.items.push("Phone");

const cartInHeader = new Cart();
console.log(cartInHeader.items.length); // 0  -- the header shows an empty cart!`;

export const singleton: Pattern = {
  id: 'singleton',
  name: 'Singleton',
  category: 'Creational',
  tagline: 'Make sure there is only one of something, and everyone shares it.',
  analogy:
    'In a shop, you take one shopping cart and use it in every aisle. It would be strange to get a new, empty cart in each aisle. A Singleton makes sure your code also has just one cart that every part of the app shares.',
  level: 'Beginner',
  minutes: 6,
  nodes: [
    { id: 'product', label: 'Product page', sublabel: 'adds items', kind: 'client', x: 120, y: 100, icon: '📱' },
    { id: 'header', label: 'Header', sublabel: 'shows the count', kind: 'client', x: 120, y: 360, icon: '🧭' },
    { id: 'get', label: 'Cart.get()', sublabel: 'the only way in', kind: 'class', x: 380, y: 230, icon: '🚪' },
    { id: 'shelf', label: 'Cart.shared', sublabel: 'where it is kept', kind: 'class', x: 420, y: 390, icon: '🗄️' },
    { id: 'cart', label: 'Cart', sublabel: 'shared by all', kind: 'object', x: 705, y: 230, icon: '🛒' },
    { id: 'copy1', label: 'Cart', sublabel: 'cart #1', kind: 'object', x: 680, y: 100, icon: '🛒' },
    { id: 'copy2', label: 'Cart', sublabel: 'cart #2', kind: 'object', x: 680, y: 360, icon: '🛒' },
  ],
  edges: [
    { id: 'bad-p', from: 'product', to: 'copy1', kind: 'bad', label: 'new Cart()' },
    { id: 'bad-h', from: 'header', to: 'copy2', kind: 'bad', label: 'new Cart()' },
    { id: 'blocked', from: 'product', to: 'copy1', kind: 'bad', label: 'new Cart()  ✗' },
    { id: 'use-p', from: 'product', to: 'cart', kind: 'uses', label: 'same cart' },
    { id: 'use-h', from: 'header', to: 'cart', kind: 'uses', label: 'same cart' },
    { id: 'check', from: 'get', to: 'shelf', kind: 'uses', label: 'looks here' },
    { id: 'hold', from: 'shelf', to: 'cart', kind: 'uses', label: 'holds' },
    { id: 'ask-p', from: 'product', to: 'get', kind: 'call', label: 'Cart.get()', curve: 35 },
    { id: 'ret-p', from: 'get', to: 'product', kind: 'call', label: 'here you go', curve: 35 },
    { id: 'ask-h', from: 'header', to: 'get', kind: 'call', label: 'Cart.get()', curve: -35 },
    { id: 'ret-h', from: 'get', to: 'header', kind: 'call', label: 'same one', curve: -35 },
    { id: 'create', from: 'get', to: 'cart', kind: 'call', label: 'make it once' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Two carts, and they disagree',
      body: `On a shopping site, the product page lets you add a phone to your cart. The header at the top shows how many items are in the cart.

If each part writes \`new Cart()\`, each one gets its own separate cart. The product page puts the phone in cart #1, but the header looks at cart #2, which is empty. The header says "0 items". That is a bug.`,
      keyIdea: 'Some things should exist only once. If anyone can write `new`, you get copies.',
      nodes: ['product', 'header', 'copy1', 'copy2'],
      edges: ['bad-p', 'bad-h'],
      flow: [['bad-p', 'bad-h']],
      notes: { copy1: 'items: Phone', copy2: 'items: (empty)' },
      altCode: { label: 'Without the pattern', code: before },
      code: [[5, 10]],
    },
    {
      tag: 'Idea',
      title: 'What we want: one cart for everyone',
      body: `We want just one cart in the whole app. The product page and the header should both use that same cart.

That is all "Singleton" means: there is only one, and everyone shares it. The next three steps are the three small rules that make this happen.`,
      keyIdea: 'Singleton = only one object of this class, shared by everyone.',
      nodes: ['product', 'header', 'cart'],
      edges: ['use-p', 'use-h'],
      highlight: ['cart'],
    },
    {
      tag: 'Build',
      title: 'Rule 1: nobody can make a new cart',
      body: `First, we stop people from making their own carts. We mark the constructor \`private\`.

\`private\` means "only code inside this class can use it". So if the product page tries \`new Cart()\`, TypeScript shows an error. No more extra carts.`,
      keyIdea: 'A private constructor closes the front door: no one outside can write `new Cart()`.',
      nodes: ['product', 'copy1'],
      edges: ['blocked'],
      flow: [['blocked']],
      notes: { copy1: 'Error: constructor is private' },
      code: [[7, 8], [28, 28]],
    },
    {
      tag: 'Build',
      title: 'Rule 2: one place to keep the cart',
      body: `Next, we need somewhere to keep the one cart once it exists. We add a field called \`shared\` and mark it \`static\`.

\`static\` means the field belongs to the class itself, not to each object. There is only ever one \`Cart.shared\`, like a single hook on the wall where the shop keeps the cart. At the start it is empty.`,
      keyIdea: '`static` = one value for the whole class, shared by everyone.',
      nodes: ['shelf'],
      edges: [],
      highlight: ['shelf'],
      notes: { shelf: 'empty for now' },
      code: [[2, 3]],
    },
    {
      tag: 'Build',
      title: 'Rule 3: one way in, Cart.get()',
      body: `Finally, we add one public way to get the cart: \`Cart.get()\`. It does two simple things:

• If the shelf is empty, make a cart and put it there.
• Hand back whatever is on the shelf.

Because \`get()\` is also \`static\`, you call it on the class: \`Cart.get()\`, not on an object.`,
      nodes: ['product', 'header', 'get', 'shelf'],
      edges: ['check'],
      highlight: ['get'],
      code: [[10, 16]],
    },
    {
      tag: 'Run',
      title: 'The product page asks first: a cart is made',
      body: `The product page calls \`Cart.get()\`. \`get()\` looks at the shelf. It is empty, so it makes the cart, puts it on the shelf and hands it back.

The product page adds the phone.`,
      nodes: ['product', 'header', 'get', 'shelf', 'cart'],
      edges: ['ask-p', 'check', 'create', 'hold', 'ret-p'],
      flow: [['ask-p'], ['check'], ['create'], ['ret-p']],
      notes: { cart: 'items: Phone' },
      code: [[12, 15], [20, 21]],
    },
    {
      tag: 'Run',
      title: 'The header asks next: it gets the same cart',
      body: `Now the header calls \`Cart.get()\`. This time the shelf already has a cart, so \`get()\` skips the "make it" part and hands back that same cart.

The header sees the phone and shows "1 item". Both parts are holding the very same object.`,
      keyIdea: 'Make it the first time, then always hand out the same one.',
      nodes: ['product', 'header', 'get', 'shelf', 'cart'],
      edges: ['ask-h', 'check', 'hold', 'ret-h'],
      flow: [['ask-h'], ['check'], ['ret-h']],
      notes: { header: 'shows: 1 item', cart: 'items: Phone' },
      code: [[15, 15], [24, 26]],
    },
    {
      tag: 'Recap',
      title: 'Three rules, one shared object',
      body: `To make a Singleton:

• Rule 1: a \`private\` constructor, so nobody can write \`new\`.
• Rule 2: a \`static\` field that keeps the one object.
• Rule 3: a \`static get()\` that makes it the first time and returns it every time.

Good uses: a shopping cart, app settings, a logger. In TypeScript there is an even simpler way: a file that does \`export const cart = new Cart()\`. Files (modules) run only once, so everyone who imports \`cart\` gets the same one.

Use it sparingly: a singleton can be reached from anywhere, which can make code harder to test.`,
      keyIdea: 'Singleton = one object, kept by the class, handed to everyone who asks.',
      nodes: ['product', 'header', 'get', 'shelf', 'cart'],
      edges: ['ask-p', 'ask-h', 'check', 'hold'],
      code: [[1, 17]],
    },
  ],
  youWillLearn: [
    'Why having two copies of something can cause bugs',
    'What private and static mean, in plain words',
    'The three small rules that make a Singleton',
    'The simpler TypeScript way, and when not to use Singleton',
  ],
  keyPoints: [
    'Private constructor: nobody outside can call new.',
    'A static field holds the single instance.',
    'A static get() creates it the first time and returns it every time.',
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
      a: 'Make the constructor private, keep a private static field for the instance, and add a static method (usually called getInstance() or get()) that creates the instance if the field is empty and returns it. In practice, exporting a single const from a module gives the same effect.',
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
