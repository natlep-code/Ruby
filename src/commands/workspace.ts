import { ruby, yellow, gray } from '../cli/colors.js';
import * as path from 'path';

export async function cmdWorkspace(target?: string): Promise<void> {
  console.log(ruby('\n💎 /workspace — Workspace actuel'));
  const ws = target || process.cwd();
  console.log(yellow(path.resolve(ws)));
  console.log(gray('Tous les chemins relatifs utiliseront ce workspace comme racine.\n'));
}