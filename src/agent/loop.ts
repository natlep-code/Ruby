export interface ToolDef {
  name: string;
  description: string;
  parameters: Record<string, any>;
  execute: (args: Record<string, any>) => Promise<string>;
}

const tools: Map<string, ToolDef> = new Map();

export function registerTool(tool: ToolDef): void {
  tools.set(tool.name, tool);
}

export async function execTool(name: string, args: Record<string, any>): Promise<string> {
  const tool = tools.get(name);
  if (!tool) throw new Error('Outil inconnu : ' + name);
  return tool.execute(args);
}

export function listTools(): ToolDef[] {
  return Array.from(tools.values());
}

import * as fs from 'fs/promises';

registerTool({
  name: 'read_file',
  description: 'Lit le contenu d\'un fichier du workspace',
  parameters: {
    type: 'object',
    properties: { path: { type: 'string', description: 'Chemin du fichier' } },
    required: ['path']
  },
  execute: async ({ p }: { p: string }) => {
    const content = await fs.readFile(p, 'utf-8');
    return content;
  }
});

registerTool({
  name: 'list_dir',
  description: 'Liste le contenu d\'un répertoire',
  parameters: {
    type: 'object',
    properties: { path: { type: 'string', description: 'Chemin du répertoire' } },
    required: ['path']
  },
  execute: async ({ p }: { p: string }) => {
    const entries = await fs.readdir(p, { withFileTypes: true });
    return entries.map(e => (e.isDirectory() ? '[DIR]' : '[FILE]') + ' ' + e.name).join('\n');
  }
});