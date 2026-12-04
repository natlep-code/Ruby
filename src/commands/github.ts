import { MCPClient } from '../mcp/client.js';
import { ruby, gray, green, red } from '../cli/colors.js';

const mcpUrl = process.env.MCP_GITHUB_URL || 'https://server-ruby-cxh3nqawx-natlep.vercel.app/api/mcp';
const mcp = new MCPClient(mcpUrl);

export async function cmdGitHub(owner?: string, repo?: string): Promise<void> {
  console.log(ruby('\n💎 /github — Bot GitHub via MCP'));
  console.log(gray(`Serveur MCP : ${mcpUrl}`));
  if (!owner || !repo) {
    console.log(gray('Usage : /github <owner> <repo>'));
    console.log(gray('Ensuite : /github push <fichier> <message>  |  /github pr <titre> <corps> <head>'));
    return;
  }
  console.log(gray(`Repo cible : ${owner}/${repo}`));
}

export async function cmdGitHubPush(owner: string, repo: string, filePath: string, message: string): Promise<void> {
  try {
    const fs = await import('fs/promises');
    const content = await fs.readFile(filePath, 'utf-8');
    const branch = `ruby-cli-${Date.now()}`;

    await mcp.callTool('github_create_branch', { owner, repo, branch });
    await mcp.callTool('github_create_or_update_file', { owner, repo, path: filePath, content, message, branch });
    console.log(green(`✅ Fichier poussé sur la branche ${branch} via MCP`));
  } catch (err) {
    console.log(red(`❌ ${(err as Error).message}`));
  }
}

export async function cmdGitHubPr(owner: string, repo: string, title: string, body: string, head: string): Promise<void> {
  try {
    const result = await mcp.callTool('github_create_pull_request', { owner, repo, title, body, head });
    console.log(green(`✅ Pull Request : ${result.html_url || result}`));
  } catch (err) {
    console.log(red(`❌ ${(err as Error).message}`));
  }
}