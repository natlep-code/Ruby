#!/usr/bin/env node
import { Command } from 'commander';
import { launchTUI } from './ui/tui.js';
import { cmdModel } from './commands/model.js';
import { cmdAgent } from './commands/agent.js';
import { cmdProvider } from './commands/provider.js';
import { cmdConnect } from './commands/connect.js';
import { cmdWorkspace } from './commands/workspace.js';
import { cmdPlugins } from './commands/plugins.js';
import { cmdGitHub } from './commands/github.js';
import { cmdGitHubPush } from './commands/github.js';
import { cmdGitHubPr } from './commands/github.js';
import { showBanner } from './cli/banner.js';

const program = new Command();

program
  .name('ruby')
  .description('CLI agent de type Claude Code')
  .version('1.0.0');

program
  .command('chat [message]')
  .alias('c')
  .description('Démarre l\'interface TUI Claude-like')
  .action(async (msg) => {
    launchTUI();
    if (msg) {
      // En mode TUI, le message initial est ignoré (l'UI gère l'input)
      console.log('Message initial ignoré en mode TUI. Utilisez la barre de saisie.');
    }
  });

program.command('model').alias('m').description('Configurer le modèle LLM').action(cmdModel);
program.command('agent').alias('a').description('Configurer l\'agent et ses compétences').action(cmdAgent);
program.command('provider').alias('p').description('Configurer le fournisseur LLM').action(cmdProvider);
program.command('connect [service]').description('Se connecter à un service externe (ex: github)').action(cmdConnect);
program.command('workspace [path]').description('Sélectionner le workspace du projet').action(cmdWorkspace);
program.command('plugins [action]').description('Gérer les plugins communautaires').action(cmdPlugins);
program.command('github <owner> <repo>').description('Configure le repo GitHub cible via MCP').action(cmdGitHub);
program.command('github-push <owner> <repo> <file> <message>').description('Pousse un fichier via MCP GitHub').action(cmdGitHubPush);
program.command('github-pr <owner> <repo> <title> <body> <head>').description('Crée une Pull Request via MCP GitHub').action(cmdGitHubPr);

program.parse(process.argv);

if (!process.argv.slice(2).length) {
  showBanner();
  launchTUI();
}