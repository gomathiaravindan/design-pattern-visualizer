import type { Pattern } from './types';

const code = `// The items only know how to "accept" a visitor
interface Item {
  accept<T>(visitor: Visitor<T>): T;
}

class Book implements Item {
  constructor(public price: number) {}
  accept<T>(v: Visitor<T>) { return v.visitBook(this); }
}

class Fruit implements Item {
  constructor(public kg: number, public pricePerKg: number) {}
  accept<T>(v: Visitor<T>) { return v.visitFruit(this); }
}

// Each new operation is one new visitor class
interface Visitor<T> {
  visitBook(book: Book): T;
  visitFruit(fruit: Fruit): T;
}

class PriceVisitor implements Visitor<number> {
  visitBook(book: Book) { return book.price; }
  visitFruit(fruit: Fruit) { return fruit.kg * fruit.pricePerKg; }
}

class ShippingVisitor implements Visitor<number> {
  visitBook() { return 40; }                         // flat rate
  visitFruit(fruit: Fruit) { return 20 * fruit.kg; } // by weight
}

const cart: Item[] = [new Book(350), new Fruit(2, 120)];
const total = (v: Visitor<number>) => cart.reduce((sum, item) => sum + item.accept(v), 0);

console.log(total(new PriceVisitor()));    // 590
console.log(total(new ShippingVisitor())); // 80`;

const before = `class Book {
  price() { /* ... */ }
  shipping() { /* ... */ }
  tax() { /* ... */ }          // every new feature = edit every item class
  giftWrapCost() { /* ... */ }
}
// ...and the same four methods again in Fruit, Toy, Laptop...`;

export const visitor: Pattern = {
  id: 'visitor',
  name: 'Visitor',
  category: 'Behavioral',
  tagline: 'Add new operations to a set of classes without editing them.',
  analogy:
    'A tax inspector visits a shop, a restaurant and a factory, and calculates tax differently for each. Next month a safety inspector visits the same places with a different checklist. The places just let each visitor in; they do not change.',
  level: 'Advanced',
  minutes: 8,
  nodes: [
    { id: 'book', label: 'Book', sublabel: '₹350', kind: 'object', x: 130, y: 120, icon: '📘' },
    { id: 'fruit', label: 'Fruit', sublabel: '2 kg × ₹120', kind: 'object', x: 130, y: 340, icon: '🍎' },
    { id: 'price', label: 'Price', sublabel: 'PriceVisitor', kind: 'class', x: 660, y: 120, icon: '💰' },
    { id: 'ship', label: 'Shipping', sublabel: 'ShippingVisitor', kind: 'class', x: 660, y: 340, icon: '🚚' },
    { id: 'bloat', label: '+ tax, wrap...', sublabel: 'edit every class', kind: 'class', x: 420, y: 230, icon: '💥' },
  ],
  edges: [
    { id: 'bad-book', from: 'book', to: 'bloat', kind: 'bad', label: 'add methods' },
    { id: 'bad-fruit', from: 'fruit', to: 'bloat', kind: 'bad', label: 'add methods' },
    { id: 'pb', from: 'book', to: 'price', kind: 'call', label: 'visitBook()' },
    { id: 'pf', from: 'fruit', to: 'price', kind: 'call', label: 'visitFruit()' },
    { id: 'sb', from: 'book', to: 'ship', kind: 'call', label: 'visitBook()' },
    { id: 'sf', from: 'fruit', to: 'ship', kind: 'call', label: 'visitFruit()' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Every new feature edits every class',
      body: `A cart has books and fruit. First you need prices, then shipping, then tax, then gift wrapping. If each feature is a method on every item class, every new feature means editing all of them.

The item classes grow fatter and fatter with code that is not really about books or fruit.`,
      keyIdea: 'When operations keep changing but the classes stay the same, move the operations out.',
      nodes: ['book', 'fruit', 'bloat'],
      edges: ['bad-book', 'bad-fruit'],
      flow: [['bad-book', 'bad-fruit']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[1, 7]],
    },
    {
      tag: 'Idea',
      title: 'Put each operation in a visitor',
      body: `Move "work out the price" into its own class, \`PriceVisitor\`, with one method per item type: \`visitBook()\` and \`visitFruit()\`.

Each item gets just one small method, \`accept(visitor)\`, which calls the matching \`visit\` method on the visitor.`,
      nodes: ['book', 'fruit', 'price'],
      edges: [],
      highlight: ['price'],
      code: [[1, 25]],
    },
    {
      tag: 'Run',
      title: 'Visiting the cart for prices',
      body: `We pass a \`PriceVisitor\` to every item. The book calls \`visitBook(this)\`, the fruit calls \`visitFruit(this)\`. Each method knows how to price that type.

The total is ₹590.`,
      keyIdea: 'accept() picks the right visit method for the item\'s type. This is called double dispatch.',
      nodes: ['book', 'fruit', 'price'],
      edges: ['pb', 'pf'],
      flow: [['pb'], ['pf']],
      notes: { book: '₹350', fruit: '2 × 120 = ₹240', price: 'total ₹590' },
      code: [[8, 8], [13, 13], [22, 25], [35, 35]],
    },
    {
      tag: 'Run',
      title: 'A new operation, no item changes',
      body: `Now we need shipping. We write one new class, \`ShippingVisitor\`, and pass it to the same items.

\`Book\` and \`Fruit\` were not touched at all.`,
      nodes: ['book', 'fruit', 'price', 'ship'],
      edges: ['sb', 'sf'],
      flow: [['sb'], ['sf']],
      dim: ['price'],
      notes: { book: '₹40 flat', fruit: '2 × 20 = ₹40', ship: 'total ₹80' },
      code: [[27, 30], [36, 36]],
    },
    {
      tag: 'Recap',
      title: 'The trade-off, and where it shines',
      body: `Visitor makes adding operations easy, but adding a new item type harder: a new \`Toy\` class means adding \`visitToy()\` to every visitor.

So it fits best when the set of types is stable and the operations keep growing:

• Compilers and code tools walking a syntax tree (Babel plugins, ESLint rules).
• Exporting a document to HTML, PDF and Markdown.
• Reports and calculations over a fixed set of records.`,
      keyIdea: 'Visitor = new operations as new classes, items stay untouched.',
      nodes: ['book', 'fruit', 'price', 'ship'],
      edges: ['pb', 'pf', 'sb', 'sf'],
      code: [[1, 20]],
    },
  ],
  youWillLearn: [
    'Why adding features to every class gets messy',
    'How accept() and visit methods work together',
    'What double dispatch means',
    'When Visitor is a good or bad fit',
  ],
  keyPoints: [
    'Elements (Book, Fruit) have an accept(visitor) method.',
    'accept() calls the visitor method for its own type: visitBook(this).',
    'Each visitor is one operation, with one method per element type.',
    'Adding an operation = a new visitor class. Elements do not change.',
    'Adding an element type = a new method in every visitor.',
  ],
  useWhen: [
    'You have a stable set of types and many different operations on them.',
    'You walk a tree of mixed node types (like a syntax tree).',
    'You want to keep unrelated logic out of your data classes.',
  ],
  avoidWhen: [
    'New element types are added often. Every visitor would need changing.',
    'There are only one or two operations. Plain methods are simpler.',
    'In TypeScript, a discriminated union with a switch may be clearer.',
  ],
  mistakes: [
    'Using Visitor where a simple switch on a type field would be easier to read.',
    'Visitors needing private data from elements, forcing you to make everything public.',
    'Forgetting to add a visit method for a new type (TypeScript\'s interface check helps here).',
  ],
  realWorld: [
    'Babel and ESLint walking syntax trees',
    'TypeScript compiler API visitors',
    'Document exporters (HTML, PDF, Markdown)',
    'Reporting over a fixed set of entity types',
  ],
  interview: [
    {
      q: 'What is the Visitor pattern?',
      a: 'A behavioural pattern that lets you add new operations to a group of classes without changing them. Each operation is a visitor with one method per class; each class has an accept() method that calls the right visitor method.',
    },
    {
      q: 'What is double dispatch?',
      a: 'Choosing which code runs based on two types: the element\'s type and the visitor\'s type. element.accept(visitor) picks the element type, and inside it visitor.visitBook(this) picks the operation.',
    },
    {
      q: 'What is the main drawback of Visitor?',
      a: 'Adding a new element type requires changing every visitor. It also tends to need elements to expose data that might otherwise be private.',
    },
    {
      q: 'In TypeScript, what is a common alternative to Visitor?',
      a: 'A discriminated union (type Item = Book | Fruit with a kind field) and functions that switch on kind. TypeScript\'s exhaustiveness checking warns you when a new type is not handled.',
    },
  ],
  related: [
    { id: 'composite', difference: 'Visitors are often used to run an operation over every node in a Composite tree.' },
    { id: 'iterator', difference: 'Iterator walks the items; Visitor does the work on each one.' },
    { id: 'interpreter', difference: 'An interpreter can be written as a visitor over the syntax tree.' },
  ],
};
