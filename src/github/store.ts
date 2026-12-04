import * as fs from 'fs/promises';
import * as path from 'path';
import { CONFIG_DIR } from '../system/paths.js';

export interface Auth {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  login: string;
  coAuthor?: string;
}

export interface RepoRef {
  owner: string;
  repo: string;
}

async function read<T>(name: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(CONFIG_DIR, name), 'utf-8')) as T;
  } catch {
    return null;
  }
}

async function write(name: string, value: unknown): Promise<void> {
  await fs.mkdir(CONFIG_DIR, { recursive: true, mode: 0o700 });
  await fs.writeFile(path.join(CONFIG_DIR, name), JSON.stringify(value, null, 2), { mode: 0o600 });
}

export const loadAuth = () => read<Auth>('auth.json');
export const saveAuth = (auth: Auth) => write('auth.json', auth);
export const loadRepo = () => read<RepoRef>('repo.json');
export const saveRepo = (ref: RepoRef) => write('repo.json', ref);
