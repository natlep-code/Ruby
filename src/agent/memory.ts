import * as fs from 'fs/promises';
import * as path from 'path';
import { AgentMemory } from './types.js';

const MEMORY_FILE = path.join(process.cwd(), '.ruby-memory.json');

export class AgentMemoryStore {
  private memory: AgentMemory;

  constructor() {
    this.memory = {
      facts: {},
      recentFiles: [],
      errors: [],
      preferences: {
        autoFix: true,
        maxIterations: 10,
        verbose: true,
      },
    };
  }

  async load(): Promise<void> {
    try {
      const data = await fs.readFile(MEMORY_FILE, 'utf-8');
      this.memory = JSON.parse(data);
    } catch {
      // First run, use defaults
    }
  }

  async save(): Promise<void> {
    await fs.writeFile(MEMORY_FILE, JSON.stringify(this.memory, null, 2));
  }

  getFact(key: string): string | undefined {
    return this.memory.facts[key];
  }

  setFact(key: string, value: string): void {
    this.memory.facts[key] = value;
  }

  addRecentFile(file: string): void {
    if (!this.memory.recentFiles.includes(file)) {
      this.memory.recentFiles.unshift(file);
      if (this.memory.recentFiles.length > 50) {
        this.memory.recentFiles.pop();
      }
    }
  }

  getRecentFiles(): string[] {
    return this.memory.recentFiles;
  }

  recordError(message: string, context: string): void {
    this.memory.errors.push({ message, context, fixed: false });
  }

  markErrorFixed(message: string): void {
    const err = this.memory.errors.find((e) => e.message === message && !e.fixed);
    if (err) err.fixed = true;
  }

  getUnfixedErrors(): Array<{ message: string; context: string }> {
    return this.memory.errors.filter((e) => !e.fixed);
  }

  getPreference(key: string): any {
    return this.memory.preferences[key];
  }

  setPreference(key: string, value: any): void {
    this.memory.preferences[key] = value;
  }
}