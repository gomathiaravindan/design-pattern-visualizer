import type { Pattern } from './types';

const code = `// The product: anything that can deliver
interface Vehicle {
  deliver(item: string): void;
}

class Bike implements Vehicle {
  deliver(item: string) { console.log(\`Bike rides \${item} across town\`); }
}

class Ship implements Vehicle {
  deliver(item: string) { console.log(\`Ship sails \${item} overseas\`); }
}

// The creator: has the steps, but lets subclasses pick the vehicle
abstract class Delivery {
  abstract createVehicle(): Vehicle; // <- the factory method

  send(item: string) {
    const vehicle = this.createVehicle();
    vehicle.deliver(item);
  }
}

class LocalDelivery extends Delivery {
  createVehicle() { return new Bike(); }
}

class OverseasDelivery extends Delivery {
  createVehicle() { return new Ship(); }
}

// The caller never writes "new Bike()" or "new Ship()"
function shipOrder(delivery: Delivery) {
  delivery.send("a parcel");
}

shipOrder(new LocalDelivery());    // Bike rides a parcel across town
shipOrder(new OverseasDelivery()); // Ship sails a parcel overseas`;

const before = `function send(item: string, type: string) {
  if (type === "local") {
    new Bike().deliver(item);
  } else if (type === "overseas") {
    new Ship().deliver(item);
  } else if (type === "air") {   // every new vehicle = edit this function
    new Plane().deliver(item);
  }
}`;

export const factoryMethod: Pattern = {
  id: 'factory-method',
  name: 'Factory Method',
  category: 'Creational',
  tagline: 'Let a method decide which class to create, so callers do not have to.',
  analogy:
    'You book a delivery and just say "send this". The local branch sends a bike rider, the overseas branch books a ship. You never pick the vehicle yourself; each branch knows what it uses.',
  level: 'Beginner',
  minutes: 7,
  nodes: [
    { id: 'delivery', label: 'Delivery', sublabel: 'the creator', kind: 'class', x: 190, y: 70, icon: '🏢' },
    { id: 'vehicle', label: 'Vehicle', sublabel: 'interface', kind: 'interface', x: 610, y: 70, icon: '🤝' },
    { id: 'local', label: 'Local', sublabel: 'LocalDelivery', kind: 'class', x: 95, y: 250, icon: '🏠' },
    { id: 'overseas', label: 'Overseas', sublabel: 'OverseasDelivery', kind: 'class', x: 285, y: 250, icon: '🌍' },
    { id: 'bike', label: 'Bike', sublabel: 'Vehicle', kind: 'object', x: 515, y: 250, icon: '🚲' },
    { id: 'ship', label: 'Ship', sublabel: 'Vehicle', kind: 'object', x: 705, y: 250, icon: '🚢' },
    { id: 'client', label: 'Your code', sublabel: 'shipOrder()', kind: 'client', x: 190, y: 390, icon: '🧑‍💻' },
  ],
  edges: [
    { id: 'bad-bike', from: 'client', to: 'bike', kind: 'bad', label: 'new Bike()' },
    { id: 'bad-ship', from: 'client', to: 'ship', kind: 'bad', label: 'new Ship()' },
    { id: 'makes', from: 'delivery', to: 'vehicle', kind: 'uses', label: 'createVehicle()' },
    { id: 'ext-local', from: 'local', to: 'delivery', kind: 'implements', label: 'extends' },
    { id: 'ext-over', from: 'overseas', to: 'delivery', kind: 'implements', label: 'extends' },
    { id: 'impl-bike', from: 'bike', to: 'vehicle', kind: 'implements' },
    { id: 'impl-ship', from: 'ship', to: 'vehicle', kind: 'implements' },
    { id: 'send-local', from: 'client', to: 'local', kind: 'call', label: 'send()' },
    { id: 'send-over', from: 'client', to: 'overseas', kind: 'call', label: 'send()' },
    { id: 'make-bike', from: 'local', to: 'bike', kind: 'call', label: 'new Bike()', curve: 100 },
    { id: 'make-ship', from: 'overseas', to: 'ship', kind: 'call', label: 'new Ship()', curve: -100 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Your code picks every vehicle itself',
      body: `The quick way to send a parcel is an \`if/else\` that creates the right vehicle: a bike for local, a ship for overseas.

Now your code is tied to every vehicle class. Adding planes means opening this function again, and the same \`if/else\` tends to get copied into other places too.`,
      keyIdea: 'Scattering `new SomeClass()` decisions around the code makes it hard to add new kinds.',
      nodes: ['client', 'bike', 'ship'],
      edges: ['bad-bike', 'bad-ship'],
      flow: [['bad-bike', 'bad-ship']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 8]],
    },
    {
      tag: 'Idea',
      title: 'Give creating its own method',
      body: `Move the "which vehicle?" decision into one method: \`createVehicle()\`. This is the factory method.

The base class \`Delivery\` uses it, but does not decide what it returns. It only promises that it returns some \`Vehicle\`.`,
      nodes: ['delivery', 'vehicle', 'bike', 'ship'],
      edges: ['makes', 'impl-bike', 'impl-ship'],
      highlight: ['delivery'],
      code: [[1, 22]],
    },
    {
      tag: 'Build',
      title: 'Each subclass decides',
      body: `\`LocalDelivery\` overrides \`createVehicle()\` to return a \`Bike\`. \`OverseasDelivery\` returns a \`Ship\`.

The shared steps in \`send()\` stay in the base class and are written only once.`,
      keyIdea: 'Same steps, different product. Subclasses fill in only the "what to create" part.',
      nodes: ['delivery', 'vehicle', 'local', 'overseas', 'bike', 'ship'],
      edges: ['makes', 'impl-bike', 'impl-ship', 'ext-local', 'ext-over'],
      highlight: ['local', 'overseas'],
      code: [[24, 30]],
    },
    {
      tag: 'Run',
      title: 'A local order',
      body: `Your code calls \`shipOrder(new LocalDelivery())\`. Inside \`send()\`, the delivery calls its own \`createVehicle()\`, which makes a bike.

Your code never mentioned bikes.`,
      nodes: ['delivery', 'vehicle', 'local', 'overseas', 'bike', 'ship', 'client'],
      edges: ['ext-local', 'ext-over', 'impl-bike', 'impl-ship', 'send-local', 'make-bike'],
      flow: [['send-local'], ['make-bike']],
      notes: { bike: 'Bike rides a parcel across town' },
      code: [[18, 21], [33, 37]],
    },
    {
      tag: 'Run',
      title: 'An overseas order, same code',
      body: `Pass in \`new OverseasDelivery()\` instead. The exact same \`shipOrder\` function now ends up with a ship.

To add planes later, you write \`Plane\` and \`AirDelivery\`. Nothing that already exists has to change.`,
      nodes: ['delivery', 'vehicle', 'local', 'overseas', 'bike', 'ship', 'client'],
      edges: ['ext-local', 'ext-over', 'impl-bike', 'impl-ship', 'send-over', 'make-ship'],
      flow: [['send-over'], ['make-ship']],
      dim: ['local', 'bike'],
      notes: { ship: 'Ship sails a parcel overseas' },
      code: [[28, 30], [38, 38]],
    },
    {
      tag: 'Recap',
      title: 'Where factories show up',
      body: `You see this idea whenever code asks "give me the right object" without naming the class:

• \`document.createElement("button")\` returns the right element type.
• UI kits that create a button which looks right on each platform.
• Frameworks where you override a \`createSomething()\` hook in a subclass.

In everyday TypeScript, a simple function like \`createVehicle(type)\` is also called a factory. Factory Method is the version that uses subclasses to decide.`,
      keyIdea: 'Factory Method = a method that creates objects, overridden by subclasses to choose which.',
      nodes: ['delivery', 'vehicle', 'local', 'overseas', 'bike', 'ship'],
      edges: ['makes', 'impl-bike', 'impl-ship', 'ext-local', 'ext-over'],
      code: [[14, 30]],
    },
  ],
  youWillLearn: [
    'Why scattered "new" calls make code hard to extend',
    'What a factory method is and who overrides it',
    'How the same steps can produce different objects',
    'The difference between a simple factory function and Factory Method',
  ],
  keyPoints: [
    'The creator (Delivery) declares an abstract createVehicle() that returns the product interface.',
    'Subclasses override it to return a specific product (Bike, Ship).',
    'Shared logic that uses the product lives once in the base class.',
    'Callers depend on interfaces, not concrete classes.',
    'New products are added with new subclasses, not by editing old code.',
  ],
  useWhen: [
    'A class has shared steps but the object it needs varies.',
    'You want to let users of your library or framework plug in their own classes.',
    'You see the same if/else that picks a class in several places.',
  ],
  avoidWhen: [
    'There is only one product type. Just call new.',
    'A simple function with a switch is clear enough. Not everything needs subclasses.',
  ],
  mistakes: [
    'Creating a subclass for every tiny variation, ending with many classes that do almost nothing.',
    'Returning concrete types from the factory method, so callers become tied to them again.',
    'Confusing it with Abstract Factory (which creates whole families of related objects).',
  ],
  realWorld: [
    'document.createElement()',
    'Framework hooks like createServer() or createLogger() in subclasses',
    'Cross-platform UI kits creating native-looking buttons',
    'Payment or notification providers picked by region',
  ],
  interview: [
    {
      q: 'What problem does Factory Method solve?',
      a: 'It removes the "which class should I create?" decision from the code that uses the object. A base class defines the steps and calls an abstract creation method; subclasses override it to return the right product. Callers depend only on interfaces.',
    },
    {
      q: 'Factory Method vs Abstract Factory?',
      a: 'Factory Method is one method, overridden by subclasses, that creates one product. Abstract Factory is an object with several creation methods that produce a family of related products meant to be used together (for example a dark-theme button, checkbox and menu).',
    },
    {
      q: 'Factory Method vs a simple factory function?',
      a: 'A simple factory is one function with a switch that returns different classes. Factory Method uses inheritance: each subclass decides. The simple factory is often enough in TypeScript; Factory Method helps when the creation is part of a larger reusable algorithm.',
    },
    {
      q: 'Which SOLID principles does it support?',
      a: 'Open/Closed, because new products come from new subclasses without editing old code, and Dependency Inversion, because high-level code depends on the product interface.',
    },
  ],
  related: [
    { id: 'abstract-factory', difference: 'Abstract Factory makes families of related objects; Factory Method makes one product via a subclass.' },
    { id: 'template-method', difference: 'Factory Method is often one step inside a Template Method.' },
    { id: 'builder', difference: 'Builder assembles one complex object step by step; Factory Method picks which class to create.' },
  ],
};
