import { ruby, yellow, gray } from '../cli/colors.js';

export async function cmdPlugins(action?: string): Promise<void> {
  console.log(ruby('\n💎 /plugins — Plugins communautaires'));
  console.log(gray('Actions : list, install <nom>, remove <nom>'));
  console.log(gray('Les plugins se chargent depuis le registre MCP communautaire.\n'));
}