export interface MCPServer {
  name: string;
  url: string;
  capabilities: string[];
}

const registry: Map<string, MCPServer> = new Map();

export function registerMCP(server: MCPServer): void {
  registry.set(server.name, server);
}

export function listMCP(): MCPServer[] {
  return Array.from(registry.values());
}

export function getMCP(name: string): MCPServer | undefined {
  return registry.get(name);
}

registerMCP({
  name: 'github',
  url: process.env.MCP_GITHUB_URL || 'https://VOTRE-PROJET.vercel.app/api/mcp',
  capabilities: ['issues', 'pull_requests', 'repos']
});