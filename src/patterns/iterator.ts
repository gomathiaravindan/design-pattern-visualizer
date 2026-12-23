import type { Pattern } from './types';

const code = `class Playlist {
  // How songs are stored is private. Today an array, tomorrow maybe a database.
  private songs: string[] = [];

  add(song: string) {
    this.songs.push(song);
    return this;
  }

  // The iterator: hands out songs one at a time
  *[Symbol.iterator]() {
    for (const song of this.songs) {
      yield song;
    }
  }

  // A second way to walk, without changing the playlist
  *backwards() {
    for (let i = this.songs.length - 1; i >= 0; i--) {
      yield this.songs[i];
    }
  }
}

const mix = new Playlist().add("Song A").add("Song B").add("Song C");

for (const song of mix) {
  console.log(\`Now playing: \${song}\`);
}

for (const song of mix.backwards()) {
  console.log(\`From the end: \${song}\`);
}`;

const before = `// The caller reaches inside and depends on how songs are stored
for (let i = 0; i < playlist.songs.length; i++) {
  console.log(playlist.songs[i]);
}
// If songs become a linked list or load page by page, every loop like this breaks.`;

export const iterator: Pattern = {
  id: 'iterator',
  name: 'Iterator',
  category: 'Behavioral',
  tagline: 'Walk through a collection without knowing how it is stored.',
  analogy:
    'A music player\'s "Next" button gives you one song at a time. You do not need to know whether the songs are on your phone, on a server, or in a shuffled list. You just keep pressing Next until there are none left.',
  level: 'Beginner',
  minutes: 5,
  nodes: [
    { id: 'client', label: 'for...of', sublabel: 'your loop', kind: 'client', x: 110, y: 230, icon: '🔁' },
    { id: 'iter', label: 'Iterator', sublabel: 'next()', kind: 'class', x: 390, y: 230, icon: '⏭️' },
    { id: 'playlist', label: 'Playlist', sublabel: 'private storage', kind: 'object', x: 680, y: 230, icon: '🎵' },
  ],
  edges: [
    { id: 'bad', from: 'client', to: 'playlist', kind: 'bad', label: 'songs[i]', curve: 120 },
    { id: 'read', from: 'iter', to: 'playlist', kind: 'uses', label: 'reads' },
    { id: 'ask', from: 'client', to: 'iter', kind: 'call', label: 'next()', curve: -35 },
    { id: 'give', from: 'iter', to: 'client', kind: 'call', label: 'a song', curve: -35 },
  ],
  code,
  steps: [
    {
      tag: 'Problem',
      title: 'The loop reaches inside the collection',
      body: `To play every song, the quick way is a \`for\` loop over \`playlist.songs\` with an index.

Now every loop in your app knows that songs are stored in an array. If the playlist changes to load songs page by page from a server, all of those loops break.`,
      keyIdea: 'Code that loops over a collection should not need to know how it is stored.',
      nodes: ['client', 'playlist'],
      edges: ['bad'],
      flow: [['bad']],
      altCode: { label: 'Without the pattern', code: before },
      code: [[2, 5]],
    },
    {
      tag: 'Idea',
      title: 'Let the collection hand out an iterator',
      body: `The playlist offers an iterator: a small helper with one job, giving you the next item until there are no more.

In TypeScript you get this by adding a \`[Symbol.iterator]\` method. The \`*\` and \`yield\` make it a generator, which produces values one at a time.`,
      nodes: ['client', 'iter', 'playlist'],
      edges: ['read'],
      highlight: ['iter'],
      code: [[10, 15]],
    },
    {
      tag: 'Run',
      title: 'for...of asks for the next song',
      body: `\`for (const song of mix)\` asks the iterator for the next item. It gets "Song A" and runs the loop body.

The loop never touches \`songs\` directly. It cannot even see it, because it is private.`,
      nodes: ['client', 'iter', 'playlist'],
      edges: ['read', 'ask', 'give'],
      flow: [['ask'], ['give']],
      notes: { client: 'Now playing: Song A', iter: 'position 1 of 3' },
      code: [[11, 14], [27, 29]],
    },
    {
      tag: 'Run',
      title: 'Keep asking until it says "done"',
      body: `The loop asks again and gets "Song B", then "Song C". On the next ask, the iterator says it is done, and the loop stops by itself.

The iterator remembers where it is, so the playlist does not have to.`,
      keyIdea: 'The iterator keeps track of the position, not the caller.',
      nodes: ['client', 'iter', 'playlist'],
      edges: ['read', 'ask', 'give'],
      flow: [['ask'], ['give'], ['ask'], ['give']],
      notes: { client: 'Song B, then Song C', iter: 'done: true' },
      code: [[27, 29]],
    },
    {
      tag: 'Run',
      title: 'A different way to walk, same loop',
      body: `\`backwards()\` is a second iterator over the same songs, from the end. The \`for...of\` loop looks exactly the same.

You could add \`shuffled()\` or \`onlyFavourites()\` the same way, without changing how songs are stored.`,
      nodes: ['client', 'iter', 'playlist'],
      edges: ['read', 'ask', 'give'],
      flow: [['ask'], ['give']],
      notes: { client: 'Song C, B, A', iter: 'backwards()' },
      code: [[17, 22], [31, 33]],
    },
    {
      tag: 'Recap',
      title: 'Iterators are built into the language',
      body: `JavaScript and TypeScript use iterators all the time:

• \`for...of\`, the spread \`[...items]\` and \`Array.from()\`.
• \`Map\`, \`Set\` and strings are all iterable.
• Generators (\`function*\`) make writing iterators easy.
• \`for await...of\` walks through data that arrives slowly, like paginated API results.`,
      keyIdea: 'Iterator = "give me the next one" without "show me how you store them".',
      nodes: ['client', 'iter', 'playlist'],
      edges: ['read', 'ask', 'give'],
      code: [[10, 22]],
    },
  ],
  youWillLearn: [
    'Why loops should not depend on how data is stored',
    'How an iterator hands out items one at a time',
    'How Symbol.iterator and generators work in TypeScript',
    'How to offer several ways to walk the same collection',
  ],
  keyPoints: [
    'The collection provides an iterator; the caller only calls next().',
    'The iterator remembers the current position.',
    'The collection\'s storage stays private and can change freely.',
    'Several iterators can walk the same collection in different ways.',
    'In TS, implement [Symbol.iterator] (often as a generator) to support for...of.',
  ],
  useWhen: [
    'You have a custom collection and want it to work with for...of.',
    'You want to hide how data is stored or loaded.',
    'You need different walking orders (reverse, filtered, paged).',
  ],
  avoidWhen: [
    'It is already a plain array and you control all the code. Arrays are iterable already.',
  ],
  mistakes: [
    'Changing the collection while iterating over it, which can skip or repeat items.',
    'Exposing the internal array "for convenience", undoing the encapsulation.',
    'Loading everything into memory before iterating when a lazy generator would do.',
  ],
  realWorld: [
    'for...of with arrays, Map, Set and strings',
    'Generators and async generators',
    'Paginated API clients with for await...of',
    'Database cursors',
  ],
  interview: [
    {
      q: 'What is the Iterator pattern?',
      a: 'A behavioural pattern that provides a way to access the elements of a collection one by one without exposing how the collection is stored. The iterator keeps track of the current position.',
    },
    {
      q: 'How do you make a class iterable in TypeScript?',
      a: 'Implement a [Symbol.iterator]() method that returns an iterator, an object with next() returning { value, done }. The easiest way is a generator: *[Symbol.iterator]() { yield ... }.',
    },
    {
      q: 'What is the difference between an iterable and an iterator?',
      a: 'An iterable is something you can loop over; it has [Symbol.iterator]() which returns a fresh iterator. An iterator is the object doing the walking, with next() and an internal position.',
    },
    {
      q: 'What are async iterators used for?',
      a: 'For data that arrives over time, such as pages from an API or chunks from a stream. You consume them with for await...of, and each next() returns a promise.',
    },
  ],
  related: [
    { id: 'composite', difference: 'Iterators are often used to walk through a Composite tree.' },
    { id: 'visitor', difference: 'Iterator walks the items; Visitor performs an operation on each item.' },
  ],
};
