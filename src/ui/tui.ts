import blessed from 'blessed';
import contrib from 'blessed-contrib';
import chalk from 'chalk';
import { MCPClient } from '../mcp/client.js';
import { RUBY, ruby, rubyBold, gray, green, red, yellow } from '../cli/colors.js';

const RUBY_HEX = '#E0115F';

const frames = ['💎', '✨', '💎', '🔮'];

export class RubyTUI {
  private screen: blessed.Widgets.Screen;
  private log: blessed.Widgets.ListbarElement | null = null;
  private input: blessed.Widgets.TextboxElement;
  private sidebar: blessed.Widgets.BoxElement;
  private main: blessed.Widgets.BoxElement;
  private chatBox: blessed.Widgets.ListElement | null = null;
  private statusBox: blessed.Widgets.BoxElement;
  private mascotBox: blessed.Widgets.BoxElement;
  private mcp: MCPClient;
  private currentOwner: string | null = null;
  private currentRepo: string | null = null;
  private animationInterval: NodeJS.Timeout | null = null;
  private messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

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

    this.setupLayout();
    this.setupKeybindings();
    this.renderBanner();
  }

  private setupLayout(): void {
    // Sidebar gauche
    this.sidebar = blessed.box({
      parent: this.screen,
      left: 0,
      top: 0,
      width: 30,
      height: '100%-1',
      border: { type: 'line' },
      style: { fg: RUBY_HEX, border: { fg: RUBY_HEX } },
      padding: { left: 1, right: 1 },
    });

    // Logo Ruby
    blessed.box({
      parent: this.sidebar,
      top: 0,
      height: 6,
      content: rubyBold('  💎 RUBY CLI 💎\n  Claude-like Agent'),
      tags: true,
    });

    // Mascotte animée
    this.mascotBox = blessed.box({
      parent: this.sidebar,
      top: 6,
      height: 3,
      content: '  ✨',
      tags: true,
      style: { fg: RUBY_HEX },
    });

    // Statut
    this.statusBox = blessed.box({
      parent: this.sidebar,
      top: 9,
      height: 6,
      content: gray('Statut: Prêt\nWorkspace: -\nMCP: Connecté'),
      tags: true,
    });

    // Commandes rapides
    const cmdList = blessed.listbar({
      parent: this.sidebar,
      top: 15,
      height: 'shrink',
      border: { type: 'line' },
      style: { fg: RUBY_HEX, border: { fg: RUBY_HEX } },
      items: [
        { key: 'm', handler: () => this.cmdModel() },
        { key: 'a', handler: () => this.cmdAgent() },
        { key: 'p', handler: () => this.cmdProvider() },
        { key: 'c', handler: () => this.cmdConnect() },
        { key: 'g', handler: () => this.cmdGitHub() },
        { key: 'q', handler: () => process.exit(0) },
      ],
    });

    // Zone principale (chat)
    this.main = blessed.box({
      parent: this.screen,
      left: 30,
      top: 0,
      width: '100%-30',
      height: '100%-1',
      border: { type: 'line' },
      style: { border: { fg: RUBY_HEX } },
    });

    // Zone de chat scrollable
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

    // Barre de saisie en bas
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

    this.input.key(['enter'], () => {
      const value = this.input.getValue().trim();
      this.input.clearValue();
      if (!value) return;
      this.handleInput(value);
    });

    this.screen.key(['C-c'], () => process.exit(0));
  }

  private renderBanner(): void {
    this.addMessage('system', rubyBold('Ruby CLI — Interface type Claude Code\nCouleur: #E0115F\nMascotte: Ruby (pierre précieuse)\nTapez votre message ou utilisez /commandes\n'));
  }

  private addMessage(role: 'user' | 'assistant' | 'system', content: string): void {
    if (!this.chatBox) return;
    const prefix = role === 'user' ? gray('> ') : role === 'assistant' ? green('💎 ') : yellow('⚡ ');
    const line = prefix + content;
    this.messages.push({ role: role as 'user' | 'assistant', content });
    this.chatBox.addItem(line);
    this.screen.render();
  }

  private handleInput(input: string): void {
    this.addMessage('user', input);

    if (input.startsWith('/')) {
      this.handleSlashCommand(input);
      return;
    }

    this.sendToLLM(input);
  }

  private async handleSlashCommand(cmd: string): void {
    const parts = cmd.slice(1).split(' ');
    const name = parts[0];
    const args = parts.slice(1);

    switch (name) {
      case 'model':
        this.cmdModel();
        break;
      case 'agent':
        this.cmdAgent();
        break;
      case 'provider':
        this.cmdProvider();
        break;
      case 'connect':
        this.cmdConnect();
        break;
      case 'github':
        if (args.length >= 2) {
          this.currentOwner = args[0];
          this.currentRepo = args[1];
          this.addMessage('system', `Repo GitHub configuré: ${args[0]}/${args[1]}`);
        } else {
          this.addMessage('system', 'Usage: /github <owner> <repo>');
        }
        break;
      case 'workspace':
        this.addMessage('system', 'Workspace: ' + (args[0] || process.cwd()));
        break;
      case 'plugins':
        this.addMessage('system', 'Plugins: non implémenté dans la TUI');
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
    this.addMessage('system', `Modèle: ${process.env.LLM_MODEL || 'gpt-4o-mini'}`);
  }

  private cmdAgent(): void {
    this.addMessage('system', 'Agent: outils intégrés (read_file, list_dir)');
  }

  private cmdProvider(): void {
    this.addMessage('system', `Provider: ${process.env.LLM_BASE_URL || 'https://api.openai.com'}`);
  }

  private cmdConnect(): void {
    this.addMessage('system', 'Connect: utilisez /github <owner> <repo>');
  }

  private cmdGitHub(): void {
    if (!this.currentOwner || !this.currentRepo) {
      this.addMessage('system', 'Usage: /github <owner> <repo>');
      return;
    }
    this.addMessage('system', `GitHub MCP: ${this.currentOwner}/${this.currentRepo}`);
  }

  private async sendToLLM(message: string): void {
    this.startAnimation();
    try {
      // Simulation de réponse LLM (à remplacer par vrai appel)
      const response = await this.callLLM(message);
      this.stopAnimation();
      this.addMessage('assistant', response);
    } catch (err) {
      this.stopAnimation();
      this.addMessage('system', red('Erreur: ' + (err as Error).message));
    }
  }

  private async callLLM(message: string): Promise<string> {
    // Appel LLM réel via l'API configurée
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
        messages: [{ role: 'user', content: message }],
      }),
    });

    if (!res.ok) throw new Error('LLM API error: ' + res.status);
    const json = await res.json();
    return json.choices?.[0]?.message?.content || 'Pas de réponse';
  }

  private startAnimation(): void {
    let i = 0;
    this.animationInterval = setInterval(() => {
      this.mascotBox!.setContent('  ' + frames[i % frames.length]);
      this.screen.render();
      i++;
    }, 200);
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
  const tui = new RubyTUI();
}