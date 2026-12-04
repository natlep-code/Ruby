import { MCPClient } from '../mcp/client.js';
import { AgentMemoryStore } from './memory.js';
import { TaskPlanner, AgentPlan, PlanStep, AgentContext, AgentTool } from './types.js';
import { RUBY, ruby, gray, green, red, yellow } from '../cli/colors.js';

export class AgentOrchestrator {
  private mcp: MCPClient;
  private memory: AgentMemoryStore;
  private planner: TaskPlanner;
  private context: AgentContext;
  private tools: Map<string, AgentTool> = new Map();
  private maxIterations: number;
  private verbose: boolean;

  constructor(mcpUrl: string, context: AgentContext) {
    this.mcp = new MCPClient(mcpUrl);
    this.memory = new AgentMemoryStore();
    this.planner = new TaskPlanner();
    this.context = context;
    this.maxIterations = this.memory.getPreference('maxIterations') || 10;
    this.verbose = this.memory.getPreference('verbose') ?? true;
    this.registerBuiltinTools();
  }

  private registerBuiltinTools(): void {
    this.registerTool({
      name: 'read_file',
      description: 'Lit le contenu d\'un fichier du workspace',
      parameters: {
        type: 'object',
        properties: { path: { type: 'string', description: 'Chemin du fichier à lire' } },
        required: ['path'],
      },
      execute: async ({ path }: { path: string }) => {
        const fs = await import('fs/promises');
        const content = await fs.readFile(path, 'utf-8');
        this.memory.addRecentFile(path);
        return content;
      },
    });

    this.registerTool({
      name: 'write_file',
      description: 'Écrit du contenu dans un fichier du workspace',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Chemin du fichier' },
          content: { type: 'string', description: 'Contenu à écrire' },
        },
        required: ['path', 'content'],
      },
      execute: async ({ path, content }: { path: string; content: string }) => {
        const fs = await import('fs/promises');
        await fs.writeFile(path, content, 'utf-8');
        this.memory.addRecentFile(path);
        return `Fichier écrit: ${path}`;
      },
    });

    this.registerTool({
      name: 'list_dir',
      description: 'Liste le contenu d\'un répertoire',
      parameters: {
        type: 'object',
        properties: { path: { type: 'string', description: 'Chemin du répertoire' } },
        required: ['path'],
      },
      execute: async ({ path }: { path: string }) => {
        const fs = await import('fs/promises');
        const entries = await fs.readdir(path, { withFileTypes: true });
        return entries.map((e) => (e.isDirectory() ? '[DIR]' : '[FILE]') + ' ' + e.name).join('\n');
      },
    });

    this.registerTool({
      name: 'github_create_branch',
      description: 'Crée une branche sur GitHub via MCP',
      parameters: {
        type: 'object',
        properties: {
          branch: { type: 'string', description: 'Nom de la branche' },
          base: { type: 'string', description: 'Branche de base (défaut: main)' },
        },
        required: ['branch'],
      },
      execute: async ({ branch, base = 'main' }: { branch: string; base?: string }) => {
        if (!this.context.owner || !this.context.repo) {
          throw new Error('Repo GitHub non configuré. Utilisez /github <owner> <repo>');
        }
        await this.mcp.callTool('github_create_branch', {
          owner: this.context.owner,
          repo: this.context.repo,
          branch,
          base,
        });
        return `Branche ${branch} créée`;
      },
    });

    this.registerTool({
      name: 'github_create_or_update_file',
      description: 'Crée ou met à jour un fichier sur GitHub via MCP',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Chemin du fichier sur GitHub' },
          content: { type: 'string', description: 'Contenu du fichier' },
          message: { type: 'string', description: 'Message de commit' },
          branch: { type: 'string', description: 'Branche cible (défaut: main)' },
        },
        required: ['path', 'content', 'message'],
      },
      execute: async ({ path, content, message, branch = 'main' }: { path: string; content: string; message: string; branch?: string }) => {
        if (!this.context.owner || !this.context.repo) {
          throw new Error('Repo GitHub non configuré. Utilisez /github <owner> <repo>');
        }
        await this.mcp.callTool('github_create_or_update_file', {
          owner: this.context.owner,
          repo: this.context.repo,
          path,
          content,
          message,
          branch,
        });
        return `Fichier poussé sur GitHub: ${path}`;
      },
    });

    this.registerTool({
      name: 'github_create_pull_request',
      description: 'Crée une Pull Request sur GitHub via MCP',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Titre de la PR' },
          body: { type: 'string', description: 'Description de la PR' },
          head: { type: 'string', description: 'Branche source' },
          base: { type: 'string', description: 'Branche cible (défaut: main)' },
        },
        required: ['title', 'body', 'head'],
      },
      execute: async ({ title, body, head, base = 'main' }: { title: string; body: string; head: string; base?: string }) => {
        if (!this.context.owner || !this.context.repo) {
          throw new Error('Repo GitHub non configuré. Utilisez /github <owner> <repo>');
        }
        const result = await this.mcp.callTool('github_create_pull_request', {
          owner: this.context.owner,
          repo: this.context.repo,
          title,
          body,
          head,
          base,
        });
        return `PR créée: ${result.html_url || result}`;
      },
    });
  }

  private registerTool(tool: AgentTool): void {
    this.tools.set(tool.name, tool);
  }

  getToolNames(): string[] {
    return Array.from(this.tools.keys());
  }

  async executePlan(plan: AgentPlan, onStep?: (step: PlanStep) => void): Promise<string> {
    await this.memory.load();
    let finalResult = '';

    for (let i = 0; i < plan.steps.length; i++) {
      const step = plan.steps[i];
      plan.currentStepIndex = i;

      if (step.status === 'completed') continue;

      step.status = 'in_progress';
      onStep?.(step);

      let attempts = 0;
      const maxAttempts = 3;

      while (attempts < maxAttempts) {
        attempts++;
        try {
          if (step.tool && this.tools.has(step.tool)) {
            const tool = this.tools.get(step.tool)!;
            const result = await tool.execute(step.args || {});
            step.status = 'completed';
            step.result = result;
            finalResult = result;
            this.memory.markErrorFixed(step.title);
            onStep?.(step);
            break;
          } else if (!step.tool) {
            step.status = 'completed';
            step.result = 'Étape de réponse directe';
            finalResult = step.title;
            onStep?.(step);
            break;
          } else {
            throw new Error(`Outil inconnu: ${step.tool}`);
          }
        } catch (err) {
          const errorMsg = (err as Error).message;
          step.status = 'failed';
          step.result = `Erreur (tentative ${attempts}/${maxAttempts}): ${errorMsg}`;
          this.memory.recordError(errorMsg, step.title);

          if (attempts >= maxAttempts) {
            onStep?.(step);
            break;
          }

          // Auto-correction: reformuler l'étape
          if (this.memory.getPreference('autoFix')) {
            step.args = await this.autoCorrectStep(step, errorMsg);
          }
        }
      }
    }

    await this.memory.save();
    return finalResult;
  }

  private async autoCorrectStep(step: PlanStep, error: string): Promise<Record<string, any>> {
    const prompt = `L'outil ${step.tool} a échoué avec l'erreur: ${error}\n
    Étape: ${step.title}\n
    Arguments actuels: ${JSON.stringify(step.args)}\n
    Propose des arguments corrigés en JSON uniquement.`;

    try {
      const response = await this.callLLM(prompt, 'system');
      const corrected = JSON.parse(response);
      return corrected;
    } catch {
      return step.args || {};
    }
  }

  async createPlanFromGoal(goal: string): Promise<AgentPlan> {
    return this.planner.createPlan(goal);
  }

  async runGoal(goal: string, onStep?: (step: PlanStep) => void): Promise<string> {
    const plan = this.createPlanFromGoal(goal);
    return this.executePlan(plan, onStep);
  }

  private async callLLM(message: string, role: 'user' | 'system' = 'user'): Promise<string> {
    const baseUrl = process.env.LLM_BASE_URL || 'https://api.openai.com';
    const apiKey = process.env.LLM_API_KEY || '';
    const model = process.env.LLM_MODEL || 'gpt-4o-mini';

    const res = await fetch(baseUrl + '/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey,
      },
      body: JSON.stringify({
        model,
        stream: false,
        messages: [{ role, content: message }],
      }),
    });

    if (!res.ok) throw new Error('LLM API error: ' + res.status);
    const json = await res.json();
    return json.choices?.[0]?.message?.content || 'Pas de réponse';
  }

  getContext(): AgentContext {
    return this.context;
  }

  setContext(context: Partial<AgentContext>): void {
    this.context = { ...this.context, ...context };
  }

  getMemory(): AgentMemoryStore {
    return this.memory;
  }
}