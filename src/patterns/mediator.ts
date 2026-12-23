import type { Pattern } from './types';

const code = `class ControlTower {
  private runwayFree = true;
  private waiting: Plane[] = [];

  requestLanding(plane: Plane) {
    if (this.runwayFree) {
      this.runwayFree = false;
      plane.land();
    } else {
      this.waiting.push(plane);
      plane.hold();
    }
  }

  runwayCleared() {
    this.runwayFree = true;
    const next = this.waiting.shift();
    if (next) this.requestLanding(next);
  }
}

class Plane {
  constructor(public name: string, private tower: ControlTower) {}
  arrive() { this.tower.requestLanding(this); }
  land() { console.log(\`\${this.name}: landing\`); }
  hold() { console.log(\`\${this.name}: circling, waiting for the runway\`); }
}

const tower = new ControlTower();
const ai101 = new Plane("AI101", tower);
const sg202 = new Plane("SG202", tower);

ai101.arrive();        // AI101: landing
sg202.arrive();        // SG202: circling, waiting for the runway
tower.runwayCleared(); // SG202: landing`;

const before = `// Every plane checks every other plane before landing
if (!ai101.isLanding && !sg202.isLanding && !uk303.isLanding) {
  me.land();
}
// 10 planes = 45 pairs that all need to know about each other`;

const spokes = ['t1', 't2', 't3', 't4'];

export const mediator: Pattern = {
  id: 'mediator',
  name: 'Mediator',
  category: 'Behavioral',
  tagline: 'Let objects talk through one hub instead of directly to each other.',
  analogy:
    'Pilots do not radio every other plane to agree who lands first. They all talk to the control tower, and the tower decides. Each pilot only needs to know one contact.',
  level: 'Intermediate',
  minutes: 6,
  nodes: [
    { id: 'tower', label: 'Tower', sublabel: 'the mediator', kind: 'class', x: 400, y: 230, icon: '🗼' },
    { id: 'p1', label: 'AI101', sublabel: 'Plane', kind: 'object', x: 130, y: 85, icon: '✈️' },
    { id: 'p2', label: 'SG202', sublabel: 'Plane', kind: 'object', x: 670, y: 85, icon: '✈️' },
    { id: 'p3', label: 'UK303', sublabel: 'Plane', kind: 'object', x: 130, y: 375, icon: '✈️' },
    { id: 'p4', label: '6E404', sublabel: 'Plane', kind: 'object', x: 670, y: 375, icon: '✈️' },
  ],
  edges: [
    { id: 'b12', from: 'p1', to: 'p2', kind: 'bad' },
    { id: 'b13', from: 'p1', to: 'p3', kind: 'bad' },
    { id: 'b14', from: 'p1', to: 'p4', kind: 'bad' },
    { id: 'b23', from: 'p2', to: 'p3', kind: 'bad' },
    { id: 'b24', from: 'p2', to: 'p4', kind: 'bad' },
    { id: 'b34', from: 'p3', to: 'p4', kind: 'bad' },
    { id: 't1', from: 'p1', to: 'tower', kind: 'uses' },
    { id: 't2', from: 'p2', to: 'tower', kind: 'uses' },
    { id: 't3', from: 'p3', to: 'tower', kind: 'uses' },
    { id: 't4', from: 'p4', to: 'tower', kind: 'uses' },
    { id: 'req1', from: 'p1', to: 'tower', kind: 'call', label: 'may I land?', curve: 30 },
    { id: 'land1', from: 'tower', to: 'p1', kind: 'call', label: 'land()', curve: 30 },
    { id: 'req2', from: 'p2', to: 'tower', kind: 'call', label: 'may I land?', curve: 30 },
    { id: 'hold2', from: 'tower', to: 'p2', kind: 'call', label: 'hold()', curve: 30 },
    { id: 'land2', from: 'tower', to: 'p2', kind: 'call', label: 'land()', curve: 30 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Everyone talks to everyone',
      body: `Four planes want the same runway. If each plane checks every other plane before landing, every plane must know about all the others.

With 4 planes that is 6 connections. With 10 planes it is 45. Adding one more plane means updating all of them.`,
      keyIdea: 'Many-to-many connections grow very fast and tangle the code.',
      nodes: ['p1', 'p2', 'p3', 'p4'],
      edges: ['b12', 'b13', 'b14', 'b23', 'b24', 'b34'],
      flow: [['b12', 'b13', 'b14', 'b23', 'b24', 'b34']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 5]],
    },
    {
      tag: 'Idea',
      title: 'One tower in the middle',
      body: `Add a \`ControlTower\`. Each plane only knows the tower. The tower knows the runway and the queue, and makes the decisions.

Connections drop from "everyone to everyone" to "everyone to one".`,
      keyIdea: 'Objects talk to the mediator, never to each other.',
      nodes: ['tower', 'p1', 'p2', 'p3', 'p4'],
      edges: spokes,
      highlight: ['tower'],
      code: [[1, 3], [22, 24]],
    },
    {
      tag: 'Run',
      title: 'AI101 asks, and the runway is free',
      body: `AI101 arrives and calls \`requestLanding()\` on the tower. The runway is free, so the tower marks it busy and tells AI101 to land.`,
      nodes: ['tower', 'p1', 'p2', 'p3', 'p4'],
      edges: [...spokes, 'req1', 'land1'],
      flow: [['req1'], ['land1']],
      notes: { p1: 'landing', tower: 'runway: busy' },
      code: [[5, 8], [33, 33]],
    },
    {
      tag: 'Run',
      title: 'SG202 asks, and has to wait',
      body: `SG202 arrives while the runway is busy. The tower puts it in the waiting queue and tells it to hold.

SG202 never had to ask AI101 anything.`,
      nodes: ['tower', 'p1', 'p2', 'p3', 'p4'],
      edges: [...spokes, 'req2', 'hold2'],
      flow: [['req2'], ['hold2']],
      notes: { p2: 'circling...', tower: 'waiting: [SG202]' },
      code: [[9, 12], [34, 34]],
    },
    {
      tag: 'Run',
      title: 'Runway clear: the tower lands the next plane',
      body: `When the runway is clear, the tower takes the next plane from its queue and tells it to land.

All the coordination rules live in one place, the tower.`,
      nodes: ['tower', 'p1', 'p2', 'p3', 'p4'],
      edges: [...spokes, 'land2'],
      flow: [['land2']],
      dim: ['p1'],
      notes: { p2: 'landing', tower: 'runway: busy' },
      code: [[15, 19], [35, 35]],
    },
    {
      tag: 'Recap',
      title: 'Hubs in real software',
      body: `• Chat rooms: users send messages to the room, which delivers them.
• Forms where fields affect each other: a form controller enables the Submit button when the checkbox is ticked.
• An event bus or a central store that components talk through.
• Controllers in MVC coordinating views and models.

Watch out: if the mediator takes on too many jobs, it becomes a "god object". Split it by area.`,
      keyIdea: 'Mediator = one hub that coordinates, so the parts stay simple.',
      nodes: ['tower', 'p1', 'p2', 'p3', 'p4'],
      edges: spokes,
      code: [[1, 20]],
    },
  ],
  youWillLearn: [
    'Why many-to-many connections get out of hand',
    'How a mediator turns them into one-to-one connections',
    'Where the coordination rules should live',
    'How to keep a mediator from becoming a god object',
  ],
  keyPoints: [
    'Colleagues (planes) only hold a reference to the mediator.',
    'The mediator holds the coordination logic and the shared state.',
    'Colleagues tell the mediator what happened; the mediator decides what others should do.',
    'It reduces coupling from N×N to N×1.',
  ],
  useWhen: [
    'Many objects interact in complex ways and changes ripple through all of them.',
    'You want to reuse a component without dragging along all the others it talks to.',
    'UI pieces need to react to each other (forms, dialogs, dashboards).',
  ],
  avoidWhen: [
    'Only two objects talk. A direct call is simpler.',
    'The mediator would end up containing all of your business logic.',
  ],
  mistakes: [
    'Letting the mediator grow into one giant class that knows everything.',
    'Colleagues still talking directly "just this once", which defeats the purpose.',
    'Confusing Mediator with Observer: a mediator usually contains decisions, not just broadcasts.',
  ],
  realWorld: [
    'Air traffic control (the classic example)',
    'Chat rooms and group calls',
    'Form and dialog controllers',
    'Event buses and central stores',
  ],
  interview: [
    {
      q: 'What is the Mediator pattern?',
      a: 'A behavioural pattern that defines an object which controls how a set of objects interact. Instead of referring to each other, objects communicate through the mediator, which reduces direct dependencies.',
    },
    {
      q: 'Mediator vs Observer?',
      a: 'Observer is one subject broadcasting changes to listeners who decide what to do. A mediator sits in the middle of many objects and actively coordinates them, often containing the rules about who should do what.',
    },
    {
      q: 'Mediator vs Facade?',
      a: 'A facade is a one-way simple entry point to a subsystem; the subsystem does not know about it. With a mediator, the colleagues know the mediator and send it messages; it is two-way.',
    },
    {
      q: 'What is the main risk of the Mediator pattern?',
      a: 'The mediator can become a god object that holds too much logic and is hard to change. Keep mediators focused on one area and split them as they grow.',
    },
  ],
  related: [
    { id: 'observer', difference: 'Observer broadcasts changes; Mediator coordinates who does what.' },
    { id: 'facade', difference: 'Facade is a one-way simple front door; Mediator is a two-way hub.' },
  ],
};
