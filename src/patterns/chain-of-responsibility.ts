import type { Pattern } from './types';

const code = `abstract class Approver {
  private next?: Approver;

  setNext(next: Approver) {
    this.next = next;
    return next; // lets us write a.setNext(b).setNext(c)
  }

  approve(amount: number): string {
    if (this.canApprove(amount)) return \`\${this.name} approved ₹\${amount}\`;
    if (this.next) return this.next.approve(amount);
    return \`Nobody can approve ₹\${amount}\`;
  }

  protected abstract name: string;
  protected abstract canApprove(amount: number): boolean;
}

class TeamLead extends Approver {
  name = "Team lead";
  canApprove(amount: number) { return amount <= 5000; }
}
class Manager extends Approver {
  name = "Manager";
  canApprove(amount: number) { return amount <= 50000; }
}
class Director extends Approver {
  name = "Director";
  canApprove(amount: number) { return amount <= 500000; }
}

const lead = new TeamLead();
lead.setNext(new Manager()).setNext(new Director());

console.log(lead.approve(3000));   // Team lead approved ₹3000
console.log(lead.approve(20000));  // Manager approved ₹20000
console.log(lead.approve(200000)); // Director approved ₹200000`;

const before = `function approve(amount: number) {
  if (amount <= 5000) return teamLead.approve(amount);
  else if (amount <= 50000) return manager.approve(amount);
  else if (amount <= 500000) return director.approve(amount);
  // New rule "Finance checks anything over ₹1 lakh"? Rewrite this function.
}`;

const links = ['n1', 'n2'];

export const chainOfResponsibility: Pattern = {
  id: 'chain-of-responsibility',
  name: 'Chain of Responsibility',
  category: 'Behavioral',
  tagline: 'Pass a request along a line of handlers until one deals with it.',
  analogy:
    'An expense claim goes to your team lead first. Small amounts, they approve. Bigger ones, they pass to the manager, and very big ones go up to the director. You only ever hand it to the first person.',
  level: 'Intermediate',
  minutes: 6,
  nodes: [
    { id: 'client', label: 'Expense', sublabel: 'a request', kind: 'client', x: 95, y: 395, icon: '🧾' },
    { id: 'lead', label: 'Team lead', sublabel: 'up to ₹5,000', kind: 'class', x: 280, y: 300, icon: '🧑‍💼' },
    { id: 'manager', label: 'Manager', sublabel: 'up to ₹50,000', kind: 'class', x: 485, y: 210, icon: '👩‍💼' },
    { id: 'director', label: 'Director', sublabel: 'up to ₹5 lakh', kind: 'class', x: 690, y: 120, icon: '🏛️' },
  ],
  edges: [
    { id: 'bad-lead', from: 'client', to: 'lead', kind: 'bad', label: 'if ≤ 5k' },
    { id: 'bad-manager', from: 'client', to: 'manager', kind: 'bad', label: 'if ≤ 50k', curve: -90 },
    { id: 'bad-director', from: 'client', to: 'director', kind: 'bad', label: 'if ≤ 5 lakh', curve: -150 },
    { id: 'n1', from: 'lead', to: 'manager', kind: 'uses', label: 'next' },
    { id: 'n2', from: 'manager', to: 'director', kind: 'uses', label: 'next' },
    { id: 'send', from: 'client', to: 'lead', kind: 'call', label: 'approve()', curve: 30 },
    { id: 'p1', from: 'lead', to: 'manager', kind: 'call', label: 'pass on', curve: 40 },
    { id: 'p2', from: 'manager', to: 'director', kind: 'call', label: 'pass on', curve: 40 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'One function that knows every rule',
      body: `Who approves an expense depends on the amount. The quick way is one function with an \`if\` for each level.

That function knows everyone and every limit. Adding a new step, like "Finance checks anything over ₹1 lakh", means rewriting it.`,
      keyIdea: 'When the sender must know every possible handler, the rules are hard to change.',
      nodes: ['client', 'lead', 'manager', 'director'],
      edges: ['bad-lead', 'bad-manager', 'bad-director'],
      flow: [['bad-lead', 'bad-manager', 'bad-director']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 5]],
    },
    {
      tag: 'Idea',
      title: 'Line up the approvers',
      body: `Link the approvers into a chain: team lead, then manager, then director. Each one only knows two things: "can I approve this?" and "who is next?".

If it can, it approves. If not, it passes the request to the next one.`,
      keyIdea: 'Each handler decides or passes. Nobody needs the full picture.',
      nodes: ['client', 'lead', 'manager', 'director'],
      edges: links,
      highlight: ['lead', 'manager', 'director'],
      code: [[1, 17], [32, 33]],
    },
    {
      tag: 'Run',
      title: '₹3,000: the team lead handles it',
      body: `The expense always goes to the first link, the team lead. ₹3,000 is within their limit, so they approve it and the chain stops there.`,
      nodes: ['client', 'lead', 'manager', 'director'],
      edges: [...links, 'send'],
      flow: [['send']],
      notes: { lead: 'approved ✓' },
      code: [[10, 10], [35, 35]],
    },
    {
      tag: 'Run',
      title: '₹20,000: passed to the manager',
      body: `₹20,000 is too much for the team lead, so they pass it on. The manager can approve up to ₹50,000, so they approve it.

The expense still only went to the team lead. It did not need to know about the manager.`,
      nodes: ['client', 'lead', 'manager', 'director'],
      edges: [...links, 'send', 'p1'],
      flow: [['send'], ['p1']],
      notes: { lead: 'too big, pass on', manager: 'approved ✓' },
      code: [[9, 11], [36, 36]],
    },
    {
      tag: 'Run',
      title: '₹2 lakh: all the way to the director',
      body: `₹2 lakh goes past the team lead and the manager until it reaches the director, who approves it.

If no one in the chain could approve, the last one returns "Nobody can approve".`,
      nodes: ['client', 'lead', 'manager', 'director'],
      edges: [...links, 'send', 'p1', 'p2'],
      flow: [['send'], ['p1'], ['p2']],
      notes: { director: 'approved ✓' },
      code: [[11, 12], [37, 37]],
    },
    {
      tag: 'Recap',
      title: 'Chains you use every day',
      body: `Adding Finance is now just inserting a new link with \`setNext()\`. Nothing else changes.

You see this pattern in:

• Express and Koa middleware: each one handles the request or calls \`next()\`.
• Browser events bubbling up from a button to its parents.
• Support escalation: bot, then agent, then specialist.
• Validation pipelines and logging levels.`,
      keyIdea: 'Chain of Responsibility = handle it or pass it along.',
      nodes: ['client', 'lead', 'manager', 'director'],
      edges: [...links, 'send'],
      code: [[32, 33]],
    },
  ],
  youWillLearn: [
    'Why a central if/else that knows every handler is hard to change',
    'How each handler decides or passes the request on',
    'How to add or reorder handlers without touching others',
    'Where chains appear in web frameworks',
  ],
  keyPoints: [
    'Handlers share one interface and each holds a reference to the next.',
    'Each handler either handles the request or forwards it.',
    'The sender only knows the first handler.',
    'Handlers can be added, removed or reordered at runtime.',
    'Decide what happens if no handler takes the request.',
  ],
  useWhen: [
    'Several objects might handle a request, and which one is decided at runtime.',
    'You want to build processing steps that can be rearranged (middleware).',
    'The sender should not be tied to a specific receiver.',
  ],
  avoidWhen: [
    'There is exactly one handler.',
    'Every request must be handled and silently dropping one would be dangerous, unless you add a safe default.',
  ],
  mistakes: [
    'Forgetting to call the next handler, so the chain stops by accident (common in middleware).',
    'Creating a loop in the chain, which never ends.',
    'Requests that fall off the end with no response and no error.',
  ],
  realWorld: [
    'Express / Koa / NestJS middleware',
    'DOM event bubbling',
    'Customer support escalation',
    'Logging handlers and validation pipelines',
  ],
  interview: [
    {
      q: 'What is Chain of Responsibility?',
      a: 'A behavioural pattern where a request is passed along a chain of handlers. Each handler either processes it or passes it to the next, so the sender does not need to know which object will handle it.',
    },
    {
      q: 'How does Express middleware relate to this pattern?',
      a: 'Each middleware receives the request and a next() function. It can respond, change the request, or call next() to pass it on. That is a chain of responsibility, though often several handlers do some work rather than just one.',
    },
    {
      q: 'What happens if no handler can process the request?',
      a: 'It falls off the end of the chain. Good designs handle this explicitly: a final default handler, an error, or a clear "not handled" result.',
    },
    {
      q: 'Chain of Responsibility vs Decorator?',
      a: 'Both link objects together. Decorators always pass the call through and add behaviour. In a chain, a handler can stop the request and not pass it on at all.',
    },
  ],
  related: [
    { id: 'decorator', difference: 'Decorators always forward and add behaviour; a chain handler may stop the request.' },
    { id: 'command', difference: 'Command wraps a request as an object; Chain decides who handles it.' },
    { id: 'composite', difference: 'Requests often travel up a Composite tree from child to parent, like event bubbling.' },
  ],
};
