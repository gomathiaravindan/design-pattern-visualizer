import type { Pattern } from './types';

const code = `interface Weather {
  today(city: string): Promise<string>;
}

// The real thing: slow, and costs money for every call
class WeatherApi implements Weather {
  async today(city: string) {
    console.log(\`Calling the paid API for \${city}...\`);
    return \`\${city}: 31°C, sunny\`;
  }
}

// The proxy: same interface, stands in front of the real one
class CachedWeather implements Weather {
  private cache = new Map<string, string>();

  constructor(private real: Weather) {}

  async today(city: string) {
    if (this.cache.has(city)) return this.cache.get(city)!; // instant, free
    const answer = await this.real.today(city);
    this.cache.set(city, answer);
    return answer;
  }
}

// The app cannot tell the difference
const weather: Weather = new CachedWeather(new WeatherApi());
await weather.today("Chennai"); // Calling the paid API for Chennai...
await weather.today("Chennai"); // (from the cache, no API call)`;

const before = `// Every screen calls the paid API directly
await weatherApi.today("Chennai"); // charged
await weatherApi.today("Chennai"); // charged again, same answer
await weatherApi.today("Chennai"); // and again...`;

const impls = ['impl-proxy', 'impl-real'];

export const proxy: Pattern = {
  id: 'proxy',
  name: 'Proxy',
  category: 'Structural',
  tagline: 'Put a stand-in in front of an object to control access to it.',
  analogy:
    'A receptionist at a doctor\'s clinic answers "what time do you close?" without bothering the doctor. Only real appointments go through. To you, it feels like talking to the clinic either way.',
  level: 'Intermediate',
  minutes: 6,
  nodes: [
    { id: 'app', label: 'Your app', sublabel: 'asks for weather', kind: 'client', x: 110, y: 240, icon: '📱' },
    { id: 'iface', label: 'Weather', sublabel: 'interface', kind: 'interface', x: 410, y: 60, icon: '🤝' },
    { id: 'proxy', label: 'CachedWeather', sublabel: 'the proxy', kind: 'class', x: 410, y: 240, icon: '🛡️' },
    { id: 'real', label: 'WeatherApi', sublabel: 'slow and paid', kind: 'object', x: 705, y: 240, icon: '🌦️' },
    { id: 'cache', label: 'Cache', sublabel: 'Map of answers', kind: 'object', x: 410, y: 390, icon: '🗂️' },
  ],
  edges: [
    { id: 'bad', from: 'app', to: 'real', kind: 'bad', label: 'today()  ₹', curve: 0 },
    { id: 'impl-proxy', from: 'proxy', to: 'iface', kind: 'implements' },
    { id: 'impl-real', from: 'real', to: 'iface', kind: 'implements' },
    { id: 'ask', from: 'app', to: 'proxy', kind: 'call', label: 'today()', curve: -30 },
    { id: 'fwd', from: 'proxy', to: 'real', kind: 'call', label: 'today()', curve: -30 },
    { id: 'back', from: 'real', to: 'proxy', kind: 'call', label: '31°C', curve: -30 },
    { id: 'store', from: 'proxy', to: 'cache', kind: 'call', label: 'save', curve: -30 },
    { id: 'hit', from: 'cache', to: 'proxy', kind: 'call', label: 'found it', curve: -30 },
    { id: 'ret', from: 'proxy', to: 'app', kind: 'call', label: '31°C, sunny', curve: -30 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'Paying again for the same answer',
      body: `Your app shows today's weather on several screens. Each one calls the weather API, which is slow and charges per call.

Ask for Chennai three times and you wait three times and pay three times, for exactly the same answer.`,
      keyIdea: 'Sometimes you need a gatekeeper in front of an expensive object.',
      nodes: ['app', 'real'],
      edges: ['bad'],
      flow: [['bad'], ['bad'], ['bad']],
      notes: { real: '₹ ₹ ₹ for one answer' },
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 4]],
    },
    {
      tag: 'Idea',
      title: 'A stand-in with the same interface',
      body: `Create \`CachedWeather\`. It implements the same \`Weather\` interface as the real API and holds the real one inside.

Because the interface is the same, the app cannot tell whether it is talking to the proxy or the real thing.`,
      keyIdea: 'Same interface as the real object, so callers do not change at all.',
      nodes: ['app', 'iface', 'proxy', 'real'],
      edges: impls,
      highlight: ['proxy'],
      code: [[13, 17]],
    },
    {
      tag: 'Run',
      title: 'First request: pass it through and remember',
      body: `The app asks for Chennai. The cache is empty, so the proxy forwards the call to the real API, waits for the answer, saves it in the cache and returns it.`,
      nodes: ['app', 'iface', 'proxy', 'real', 'cache'],
      edges: [...impls, 'ask', 'fwd', 'back', 'store', 'ret'],
      flow: [['ask'], ['fwd'], ['back'], ['store', 'ret']],
      notes: { cache: 'Chennai → 31°C, sunny' },
      code: [[19, 24], [29, 29]],
    },
    {
      tag: 'Run',
      title: 'Next request: answered instantly',
      body: `The app asks for Chennai again. This time the proxy finds it in the cache and answers straight away.

The real API is never called. No waiting, no charge.`,
      keyIdea: 'The proxy decides when the real object is really needed.',
      nodes: ['app', 'iface', 'proxy', 'real', 'cache'],
      edges: [...impls, 'ask', 'hit', 'ret'],
      flow: [['ask'], ['hit'], ['ret']],
      dim: ['real'],
      notes: { proxy: 'from cache, ₹0' },
      code: [[20, 20], [30, 30]],
    },
    {
      tag: 'Recap',
      title: 'Many kinds of proxy, one idea',
      body: `A proxy always stands in front of the real object with the same interface. What it does there varies:

• Caching proxy: remember answers (this example).
• Protection proxy: check the user is allowed before passing the call on.
• Virtual proxy: create a heavy object only when it is first used, like loading a big image on scroll.
• Remote proxy: looks local, but talks to a server over the network.

JavaScript even has a built-in \`Proxy\` object, which Vue uses for reactivity.`,
      keyIdea: 'Proxy = same interface, controlled access to the real thing.',
      nodes: ['app', 'iface', 'proxy', 'real', 'cache'],
      edges: [...impls, 'ask', 'fwd'],
      code: [[13, 25]],
    },
  ],
  youWillLearn: [
    'When you need a gatekeeper in front of an object',
    'How a proxy keeps the same interface as the real object',
    'How a caching proxy saves time and money',
    'The four common kinds of proxy',
  ],
  keyPoints: [
    'The proxy implements the same interface as the real subject.',
    'It holds (or creates) the real object and forwards calls when needed.',
    'It adds control: caching, permission checks, lazy creation, logging, remote calls.',
    'Callers do not change; they cannot tell proxy from real.',
  ],
  useWhen: [
    'The real object is slow, expensive or remote.',
    'You need to check permissions before allowing a call.',
    'You want to delay creating a heavy object until it is actually used.',
  ],
  avoidWhen: [
    'The object is cheap and fast. The extra layer only adds complexity.',
    'You want to add new features rather than control access. That is Decorator.',
  ],
  mistakes: [
    'Caching forever, so users see stale data. Add an expiry time.',
    'Letting the proxy\'s interface drift from the real one, so it is no longer a drop-in replacement.',
    'Hiding slow network calls behind something that looks local, then calling it in a loop.',
  ],
  realWorld: [
    'HTTP caches and CDNs',
    'Reverse proxies like nginx',
    'JavaScript Proxy (used by Vue and MobX)',
    'Lazy-loaded images and modules',
    'ORM lazy-loading of related records',
  ],
  interview: [
    {
      q: 'What is the Proxy pattern?',
      a: 'A structural pattern where a stand-in object implements the same interface as a real object and controls access to it, for example by caching results, checking permissions, creating it lazily or calling it over the network.',
    },
    {
      q: 'Name the common types of proxy.',
      a: 'Virtual proxy (lazy creation), protection proxy (access control), remote proxy (local stand-in for a remote object), caching proxy, and logging or smart-reference proxies.',
    },
    {
      q: 'Proxy vs Decorator?',
      a: 'Both wrap an object with the same interface. A proxy controls access and often manages the real object\'s lifecycle. A decorator adds new behaviour, and decorators are usually stacked by the client.',
    },
    {
      q: 'What is the JavaScript Proxy object and how does it relate?',
      a: 'It is a built-in that lets you intercept operations on an object, like reading or setting properties. It is a language-level way to build proxies; frameworks such as Vue use it to track changes for reactivity.',
    },
  ],
  related: [
    { id: 'decorator', difference: 'Decorator adds features; Proxy controls access with the same interface.' },
    { id: 'adapter', difference: 'Adapter changes the interface; Proxy keeps it the same.' },
    { id: 'facade', difference: 'Facade simplifies many objects; Proxy stands in for one.' },
  ],
};
