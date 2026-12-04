import blessed from 'blessed';
import chalk from 'chalk';
import { MCPClient } from '../mcp/client.js';
import { AgentOrchestrator } from '../agent/orchestrator.js';
import { AgentContext } from '../agent/types.js';
import { RUBY, ruby, rubyBold, gray, green, red, yellow } from '../cli/colors.js';

const RUBY_HEX = '#E0115F';

const frames = ['💎', '✨', '💎', '🔮'];

export class RubyTUI {
  private screen: blessed.Widgets.Screen;
  private input!: blessed.Widgets.TextboxElement;
  private sidebar!: blessed.Widgets.BoxElement;
  private main!: blessed.Widgets.BoxElement;
  private chatBox: blessed.Widgets.ListElement | null = null;
  private statusBox!: blessed.Widgets.BoxElement;
  private mascotBox!: blessed.Widgets.BoxElement;
  private mcp: MCPClient;
  private orchestrator: AgentOrchestrator | null = null;
  private context: AgentContext = { owner: null, repo: null, workspace: process.cwd(), model: '', provider: '' };
  private animationInterval: NodeJS.Timeout | null = null;
  private messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [];
  private isProcessing: boolean = false;

  constructor() {
    this.screen = blessed.screen({
      smartCSR: true,
      title: 'Ruby CLI',
      dockBorders: true,
      fullUnicode: true,
      forceUnicode: true,
      autoPadding: true,
    });

    this.mcp = new MCPClient(
      process.env.MCP_GITHUB_URL || 'https://server-ruby-kawl6ud65-natlep.vercel.app/api/mcp'
    );

    this.context.model = process.env.LLM_MODEL || 'gpt-4o-mini';
    this.context.provider = process.env.LLM_BASE_URL || 'https://api.openai.com';

    this.orchestrator = new AgentOrchestrator(
      process.env.MCP_GITHUB_URL || 'https://server-ruby-kawl6ud65-natlep.vercel.app/api/mcp',
      this.context
    );

    this.setupLayout();
    this.setupKeybindings();
    this.renderBanner();
  }

  private setupLayout(): void {
    this.sidebar = blessed.box({
      parent: this.screen,
      left: 0,
      top: 0,
      width: 32,
      height: '100%-1',
      border: { type: 'line' },
      style: { fg: RUBY_HEX, border: { fg: RUBY_HEX } },
      padding: { left: 1, right: 1 },
    });

    blessed.box({
      parent: this.sidebar,
      top: 0,
      height: 5,
      content: rubyBold('  💎 RUBY CLI 💎\n  Agent Autonome v2\n  Claude-like + Innovations'),
      tags: true,
    });

    this.mascotBox = blessed.box({
      parent: this.sidebar,
      top: 5,
      height: 3,
      content: '  ✨',
      tags: true,
      style: { fg: RUBY_HEX },
    });

    this.statusBox = blessed.box({
      parent: this.sidebar,
      top: 8,
      height: 8,
      content: gray('Statut: Prêt\nWorkspace: -\nMCP: Connecté\nPlanification: ✓\nAuto-correction: ✓'),
      tags: true,
    });

    blessed.listbar({
      parent: this.sidebar,
      top: 17,
      height: 'shrink',
      border: { type: 'line' },
      style: { fg: RUBY_HEX, border: { fg: RUBY_HEX } },
      items: [
        { prefix: 'm', text: 'Modèle', callback: () => this.cmdModel() },
        { prefix: 'a', text: 'Agent', callback: () => this.cmdAgent() },
        { prefix: 'p', text: 'Provider', callback: () => this.cmdProvider() },
        { prefix: 'c', text: 'Connect', callback: () => this.cmdConnect() },
        { prefix: 'g', text: 'GitHub', callback: () => this.cmdGitHub() },
        { prefix: 'q', text: 'Quitter', callback: () => { this.stopAnimation(); process.exit(0); } },
      ],
    } as any);

    this.main = blessed.box({
      parent: this.screen,
      left: 32,
      top: 0,
      width: '100%-32',
      height: '100%-1',
      border: { type: 'line' },
      style: { border: { fg: RUBY_HEX } },
    });

    this.chatBox = blessed.list({
      parent: this.main,
      left: 1,
      top: 1,
      width: '100%-2',
      height: '100%-4',
      border: { type: 'line' },
      style: { fg: 'white', border: { fg: 'gray' } },
      keys: true,
      vi: true,
      mouse: true,
      alwaysScroll: true,
      scrollable: true,
      scrollbar: { ch: ' ', style: { bg: RUBY_HEX } },
    });

    this.input = blessed.textbox({
      parent: this.main,
      bottom: 0,
      left: 1,
      height: 3,
      width: '100%-2',
      border: { type: 'line' },
      style: { fg: 'white', border: { fg: RUBY_HEX } },
      inputOnFocus: true,
    });

    this.input.focus();
    this.screen.render();
  }

  private setupKeybindings(): void {
    this.screen.key(['escape', 'q', 'C-c'], () => {
      this.stopAnimation();
      process.exit(0);
    });

    this.input.key(['enter'], async () => {
      if (this.isProcessing) return;
      const value = this.input.getValue().trim();
      this.input.clearValue();
      if (!value) return;
      this.addMessage('user', value);

      if (value.startsWith('/')) {
        this.handleSlashCommand(value);
      } else {
        await this.runAgent(value);
      }
    });

    this.screen.key(['C-c'], () => process.exit(0));
  }

  private renderBanner(): void {
    this.addMessage('system', rubyBold('Ruby CLI — Agent Autonome v2\nCouleur: #E0115F\nInnovations: Planification, Mémoire, Auto-correction\nTapez votre demande ou utilisez /commandes\n'));
  }

  private addMessage(role: 'user' | 'assistant' | 'system', content: string): void {
    if (!this.chatBox) return;
    const prefix = role === 'user' ? gray('> ') : role === 'assistant' ? green('🤖 ') : yellow('⚡ ');
    const line = prefix + content;
    this.messages.push({ role: role as 'user' | 'assistant', content });
    this.chatBox.addItem(line);
    this.screen.render();
  }

  private handleSlashCommand(cmd: string): void {
    const parts = cmd.slice(1).split(' ');
    const name = parts[0];
    const args = parts.slice(1);

    switch (name) {
      case 'model':
        this.addMessage('system', `Modèle: ${this.context.model}`);
        break;
      case 'agent':
        this.addMessage('system', 'Agent: Orchestrateur avec planification + mémoire + auto-correction');
        break;
      case 'provider':
        this.addMessage('system', `Provider: ${this.context.provider}`);
        break;
      case 'connect':
        this.addMessage('system', 'Connect: utilisez /github <owner> <repo>');
        break;
      case 'github':
        if (args.length >= 2) {
          this.context.owner = args[0];
          this.context.repo = args[1];
          if (this.orchestrator) this.orchestrator.setContext(this.context);
          this.addMessage('system', `Repo GitHub: ${args[0]}/${args[1]}`);
          this.statusBox!.setContent(gray('Statut: Prêt\nWorkspace: ' + this.context.workspace + '\nMCP: Connecté\nRepo: ' + args[0] + '/' + args[1] + '\nPlanification: ✓\nAuto-correction: ✓'));
          this.screen.render();
        } else {
          this.addMessage('system', 'Usage: /github <owner> <repo>');
        }
        break;
      case 'workspace':
        this.addMessage('system', 'Workspace: ' + (args[0] || process.cwd()));
        break;
      case 'plugins':
        this.addMessage('system', 'Plugins: registre MCP communautaire');
        break;
      case 'memory':
        this.addMessage('system', 'Mémoire: ' + (this.orchestrator ? this.orchestrator.getMemory().getRecentFiles().join(', ') : 'vide'));
        break;
      case 'exit':
      case 'quit':
        this.stopAnimation();
        process.exit(0);
        break;
      default:
        this.addMessage('system', `Commande inconnue: /${name}`);
    }
  }

  private cmdModel(): void {
    this.addMessage('system', `Modèle LLM: ${this.context.model}`);
  }

  private cmdAgent(): void {
    this.addMessage('system', 'Agent v2: Planification de tâches, mémoire persistante, auto-correction d\'erreurs, exécution itérative');
  }

  private cmdProvider(): void {
    this.addMessage('system', `Fournisseur: ${this.context.provider}`);
  }

  private cmdConnect(): void {
    this.addMessage('system', 'Connectez un dépôt: /github <owner> <repo>');
  }

  private cmdGitHub(): void {
    if (!this.context.owner || !this.context.repo) {
      this.addMessage('system', 'Usage: /github <owner> <repo>');
      return;
    }
    this.addMessage('system', `GitHub MCP: ${this.context.owner}/${this.context.repo}`);
  }

  private async runAgent(message: string): Promise<void> {
    this.isProcessing = true;
    this.startAnimation();
    this.addMessage('system', '🔄 Analyse de la demande...');

    try {
      const result = await this.orchestrator!.runGoal(message, (step) => {
        this.addMessage('system', `📋 Étape: ${step.title} — ${step.status}`);
        this.statusBox!.setContent(gray('Statut: ' + step.status + '\nÉtape: ' + step.title + '\nMCP: Connecté\nPlanification: ✓\nAuto-correction: ✓'));
        this.screen.render();
      });

      this.stopAnimation();
      this.addMessage('assistant', result);
      this.statusBox!.setContent(gray('Statut: Terminé\nWorkspace: ' + this.context.workspace + '\nMCP: Connecté\nPlanification: ✓\nAuto-correction: ✓'));
      this.screen.render();
    } catch (err) {
      this.stopAnimation();
      this.addMessage('system', red('Erreur agent: ' + (err as Error).message));
      this.statusBox!.setContent(gray('Statut: Erreur\nWorkspace: ' + this.context.workspace + '\nMCP: Connecté\nPlanification: ✓\nAuto-correction: ✓'));
      this.screen.render();
    } finally {
      this.isProcessing = false;
    }
  }

  private startAnimation(): void {
    let i = 0;
    this.animationInterval = setInterval(() => {
      this.mascotBox!.setContent('  ' + frames[i % frames.length]);
      this.screen.render();
      i++;
    }, 150);
  }

  private stopAnimation(): void {
    if (this.animationInterval) {
      clearInterval(this.animationInterval);
      this.animationInterval = null;
      this.mascotBox!.setContent('  💎');
      this.screen.render();
    }
  }
}

export function launchTUI(): void {
  new RubyTUI();
}
