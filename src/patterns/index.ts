import type { Category, Pattern, PatternStub } from './types';
import { observer } from './observer';
import { singleton } from './singleton';
import { factoryMethod } from './factory-method';
import { builder } from './builder';
import { strategy } from './strategy';
import { decorator } from './decorator';
import { adapter } from './adapter';
import { facade } from './facade';
import { proxy } from './proxy';
import { command } from './command';
import { state } from './state';
import { templateMethod } from './template-method';
import { iterator } from './iterator';
import { chainOfResponsibility } from './chain-of-responsibility';
import { mediator } from './mediator';
import { memento } from './memento';
import { visitor } from './visitor';
import { interpreter } from './interpreter';
import { abstractFactory } from './abstract-factory';
import { prototype } from './prototype';
import { composite } from './composite';
import { bridge } from './bridge';
import { flyweight } from './flyweight';

/** Patterns with full lessons. Add new ones here. */
export const patterns: Pattern[] = [
  observer, strategy, singleton, factoryMethod, builder, decorator, adapter, facade, proxy, command,
  state, templateMethod, iterator, chainOfResponsibility, mediator, memento, visitor, interpreter,
  abstractFactory, prototype, composite, bridge, flyweight,
];

/** All 23 Gang of Four patterns, so the sidebar shows what is coming. */
const catalog: PatternStub[] = [
  // Creational
  { id: 'singleton', name: 'Singleton', category: 'Creational', tagline: 'Make sure there is only one of something, and give everyone the same one.' },
  { id: 'factory-method', name: 'Factory Method', category: 'Creational', tagline: 'Let a method decide which class to create, so callers do not have to.' },
  { id: 'builder', name: 'Builder', category: 'Creational', tagline: 'Build a complicated object one clear step at a time.' },
  { id: 'abstract-factory', name: 'Abstract Factory', category: 'Creational', tagline: 'Create whole families of related objects that are made to work together.' },
  { id: 'prototype', name: 'Prototype', category: 'Creational', tagline: 'Make new objects by copying an existing one.' },
  // Structural
  { id: 'adapter', name: 'Adapter', category: 'Structural', tagline: 'Make two things with different shapes fit together, like a travel plug.' },
  { id: 'decorator', name: 'Decorator', category: 'Structural', tagline: 'Add extra features to an object by wrapping it, without changing it.' },
  { id: 'facade', name: 'Facade', category: 'Structural', tagline: 'Give a messy system one simple front door.' },
  { id: 'proxy', name: 'Proxy', category: 'Structural', tagline: 'Put a stand-in in front of an object to control access to it.' },
  { id: 'composite', name: 'Composite', category: 'Structural', tagline: 'Treat a group of things the same way as a single thing.' },
  { id: 'bridge', name: 'Bridge', category: 'Structural', tagline: 'Split a big idea into two parts that can change separately.' },
  { id: 'flyweight', name: 'Flyweight', category: 'Structural', tagline: 'Share the common parts of many objects to save memory.' },
  // Behavioral
  { id: 'observer', name: 'Observer', category: 'Behavioral', tagline: observer.tagline },
  { id: 'strategy', name: 'Strategy', category: 'Behavioral', tagline: 'Swap one way of doing something for another, like picking a route in a map app.' },
  { id: 'command', name: 'Command', category: 'Behavioral', tagline: 'Turn a request into an object, so you can queue it, log it or undo it.' },
  { id: 'state', name: 'State', category: 'Behavioral', tagline: 'Let an object change how it behaves when its situation changes.' },
  { id: 'template-method', name: 'Template Method', category: 'Behavioral', tagline: 'Fix the steps of a recipe, and let subclasses fill in some of them.' },
  { id: 'iterator', name: 'Iterator', category: 'Behavioral', tagline: 'Walk through a collection without knowing how it is stored.' },
  { id: 'chain-of-responsibility', name: 'Chain of Responsibility', category: 'Behavioral', tagline: 'Pass a request along a line of handlers until one deals with it.' },
  { id: 'mediator', name: 'Mediator', category: 'Behavioral', tagline: 'Let objects talk through one hub instead of directly to each other.' },
  { id: 'memento', name: 'Memento', category: 'Behavioral', tagline: 'Save a snapshot of an object so you can go back to it later.' },
  { id: 'visitor', name: 'Visitor', category: 'Behavioral', tagline: 'Add new operations to a set of classes without editing them.' },
  { id: 'interpreter', name: 'Interpreter', category: 'Behavioral', tagline: 'Give a small language a grammar and a way to run it.' },
];

export const categories: Category[] = ['Creational', 'Structural', 'Behavioral'];

export const categoryBlurb: Record<Category, string> = {
  Creational: 'How objects get created',
  Structural: 'How objects fit together',
  Behavioral: 'How objects talk and share work',
};

export interface CatalogEntry extends PatternStub {
  ready: boolean;
}

export const allPatterns: CatalogEntry[] = catalog.map((stub) => ({
  ...stub,
  ready: patterns.some((p) => p.id === stub.id),
}));

export function findPattern(id: string): Pattern | undefined {
  return patterns.find((p) => p.id === id);
}

export function findEntry(id: string): CatalogEntry | undefined {
  return allPatterns.find((p) => p.id === id);
}
