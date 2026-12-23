import type { Pattern } from './types';

const code = `interface OrderState {
  next(order: Order): void;
  cancel(order: Order): void;
}

class Placed implements OrderState {
  next(order: Order) { order.setState(new Shipped()); }
  cancel(order: Order) { console.log("Cancelled. Full refund."); order.setState(new Cancelled()); }
}

class Shipped implements OrderState {
  next(order: Order) { order.setState(new Delivered()); }
  cancel() { console.log("Too late to cancel. You can return it after delivery."); }
}

class Delivered implements OrderState {
  next() { console.log("Already delivered."); }
  cancel() { console.log("Start a return instead."); }
}

class Cancelled implements OrderState {
  next() { console.log("This order was cancelled."); }
  cancel() { console.log("Already cancelled."); }
}

// The order just passes each request to its current state
class Order {
  private state: OrderState = new Placed();
  setState(state: OrderState) { this.state = state; }
  next() { this.state.next(this); }
  cancel() { this.state.cancel(this); }
}

const order = new Order();
order.next();   // Placed -> Shipped
order.cancel(); // "Too late to cancel..."
order.next();   // Shipped -> Delivered`;

const before = `class Order {
  status = "placed";
  cancel() {
    if (this.status === "placed") { /* refund */ this.status = "cancelled"; }
    else if (this.status === "shipped") { /* say it is too late */ }
    else if (this.status === "delivered") { /* suggest a return */ }
    else if (this.status === "cancelled") { /* nothing to do */ }
  }
  // next(), track(), refund()... each one repeats the same if/else
}`;

export const state: Pattern = {
  id: 'state',
  name: 'State',
  category: 'Behavioral',
  tagline: 'Let an object change how it behaves when its situation changes.',
  analogy:
    'Pressing "Cancel" on a food order does different things at different times. Before the restaurant starts, you get a refund. Once the rider has it, you cannot cancel. Same button, different behaviour, depending on the order\'s state.',
  level: 'Intermediate',
  minutes: 7,
  nodes: [
    { id: 'order', label: 'Order', sublabel: 'the context', kind: 'object', x: 110, y: 250, icon: '📦' },
    { id: 'placed', label: 'Placed', sublabel: 'state', kind: 'class', x: 360, y: 90, icon: '🧾' },
    { id: 'shipped', label: 'Shipped', sublabel: 'state', kind: 'class', x: 640, y: 90, icon: '🛵' },
    { id: 'delivered', label: 'Delivered', sublabel: 'state', kind: 'class', x: 640, y: 300, icon: '✅' },
    { id: 'cancelled', label: 'Cancelled', sublabel: 'state', kind: 'class', x: 360, y: 390, icon: '🚫' },
  ],
  edges: [
    { id: 'bad-placed', from: 'order', to: 'placed', kind: 'bad', label: 'if placed' },
    { id: 'bad-shipped', from: 'order', to: 'shipped', kind: 'bad', label: 'else if shipped' },
    { id: 'bad-delivered', from: 'order', to: 'delivered', kind: 'bad', label: 'else if delivered' },
    { id: 'cur-placed', from: 'order', to: 'placed', kind: 'uses', label: 'current state' },
    { id: 'cur-shipped', from: 'order', to: 'shipped', kind: 'uses', label: 'current state' },
    { id: 'ask-cancel', from: 'order', to: 'shipped', kind: 'call', label: 'cancel()', curve: 50 },
    { id: 't1', from: 'placed', to: 'shipped', kind: 'call', label: 'next()' },
    { id: 't2', from: 'shipped', to: 'delivered', kind: 'call', label: 'next()' },
    { id: 'tc', from: 'placed', to: 'cancelled', kind: 'call', label: 'cancel()' },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'The same if/else in every method',
      body: `An order can be placed, shipped, delivered or cancelled. What \`cancel()\` should do depends on which one it is.

The quick way is an \`if/else\` on a \`status\` string. But \`next()\`, \`track()\` and \`refund()\` each need the same \`if/else\` too. Add a new status like "Out for delivery" and you must edit every one of them.`,
      keyIdea: 'When many methods switch on the same status field, each status wants its own class.',
      nodes: ['order', 'placed', 'shipped', 'delivered'],
      edges: ['bad-placed', 'bad-shipped', 'bad-delivered'],
      flow: [['bad-placed', 'bad-shipped', 'bad-delivered']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[3, 9]],
    },
    {
      tag: 'Idea',
      title: 'Each status becomes a class',
      body: `Make one small class per status: \`Placed\`, \`Shipped\`, \`Delivered\`, \`Cancelled\`. Each one knows how an order behaves while it is in that status.

They all keep the same promise, the \`OrderState\` interface, with \`next()\` and \`cancel()\`.`,
      nodes: ['order', 'placed', 'shipped', 'delivered', 'cancelled'],
      edges: [],
      highlight: ['placed', 'shipped', 'delivered', 'cancelled'],
      code: [[1, 24]],
    },
    {
      tag: 'Build',
      title: 'The order holds its current state',
      body: `\`Order\` keeps one field, \`state\`, which starts as \`Placed\`. When you call \`order.cancel()\`, it simply passes the call to whatever state it is in right now.

The order itself has no \`if\` statements at all.`,
      nodes: ['order', 'placed', 'shipped', 'delivered', 'cancelled'],
      edges: ['cur-placed'],
      highlight: ['order'],
      notes: { order: 'state: Placed' },
      code: [[26, 32]],
    },
    {
      tag: 'Run',
      title: 'next() moves the order to Shipped',
      body: `Calling \`order.next()\` asks the \`Placed\` state what happens next. \`Placed\` replaces itself with \`Shipped\`.

The states decide the transitions, so the rules about "what can follow what" live right where they belong.`,
      keyIdea: 'States can switch the context to the next state themselves.',
      nodes: ['order', 'placed', 'shipped', 'delivered', 'cancelled'],
      edges: ['cur-shipped', 't1'],
      flow: [['t1']],
      dim: ['placed'],
      notes: { order: 'state: Shipped' },
      code: [[7, 7], [35, 35]],
    },
    {
      tag: 'Run',
      title: 'Same cancel(), different answer',
      body: `Now the user presses Cancel. The order passes it to \`Shipped\`, which says it is too late.

If the order had still been \`Placed\`, the very same call would have refunded it. Same method, different behaviour, with no \`if\` in sight.`,
      nodes: ['order', 'placed', 'shipped', 'delivered', 'cancelled'],
      edges: ['cur-shipped', 'ask-cancel'],
      flow: [['ask-cancel']],
      notes: { shipped: 'Too late to cancel' },
      code: [[13, 13], [36, 36]],
    },
    {
      tag: 'Recap',
      title: 'State machines are everywhere',
      body: `The diagram now shows every allowed move: placed to shipped to delivered, or placed to cancelled.

You find this in:

• Order and payment status flows.
• Media players (playing, paused, stopped).
• UI screens with loading, error and success states.
• Game characters (idle, running, jumping) and network connections.

Libraries like XState help you build bigger state machines.`,
      keyIdea: 'State = the object\'s behaviour lives in a swappable "current state" object.',
      nodes: ['order', 'placed', 'shipped', 'delivered', 'cancelled'],
      edges: ['cur-placed', 't1', 't2', 'tc'],
      code: [[26, 32]],
    },
  ],
  youWillLearn: [
    'Why repeated if/else on a status field is fragile',
    'How each status becomes its own class',
    'How states switch the object to the next state',
    'How State differs from Strategy',
  ],
  keyPoints: [
    'Context (Order) holds a reference to its current state object.',
    'Each state class implements the same interface in its own way.',
    'The context forwards calls to the current state.',
    'States can change the context\'s state (transitions).',
    'Adding a new state means adding a class, not editing every method.',
  ],
  useWhen: [
    'An object behaves very differently depending on its status.',
    'Several methods switch on the same status value.',
    'The rules about which status can follow which are getting complex.',
  ],
  avoidWhen: [
    'There are only two states and little behaviour. A boolean and an if is clearer.',
    'States rarely change behaviour; they are just labels.',
  ],
  mistakes: [
    'Creating new state objects on every transition when they hold no data. Reuse shared instances.',
    'Letting states change the context\'s other fields freely, hiding logic in many places.',
    'Forgetting to handle "impossible" requests in a state, so they fail silently.',
  ],
  realWorld: [
    'Order, payment and ticket workflows',
    'Media players and video streaming states',
    'UI loading / error / success states',
    'TCP connections and game characters',
    'XState and other state machine libraries',
  ],
  interview: [
    {
      q: 'What is the State pattern?',
      a: 'A behavioural pattern that lets an object change its behaviour when its internal state changes. Each state is a class with the same interface; the object holds the current one and delegates to it. It looks as if the object changed its class.',
    },
    {
      q: 'State vs Strategy?',
      a: 'The structure is the same. With Strategy, the client picks the algorithm and strategies do not know about each other. With State, the states themselves trigger transitions to other states as things happen.',
    },
    {
      q: 'Who should decide the transitions: the context or the states?',
      a: 'Either can. Letting states decide keeps each rule next to the state it belongs to. Keeping it in the context (or a transition table) gives one place to see the whole state machine. Pick one approach and stay consistent.',
    },
    {
      q: 'How does State relate to finite state machines?',
      a: 'It is an object-oriented way to implement a finite state machine: a fixed set of states, events that cause transitions, and behaviour that depends on the current state.',
    },
  ],
  related: [
    { id: 'strategy', difference: 'Strategy is chosen from outside; State switches itself as things happen.' },
    { id: 'memento', difference: 'Memento saves a snapshot of state to return to; State changes behaviour based on the current state.' },
  ],
};
