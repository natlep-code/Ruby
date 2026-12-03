import readline from 'readline';
import { ruby, gray, green, red } from './colors.js';
import { startRubyAnimation, stopRubyAnimation } from './banner.js';
import { streamLLMCallback } from '../llm/client.js';

export async function startChat(initialMessage?: string): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: ruby('> ')
  });

  console.log(gray('Tapez votre message. Commandes : /model, /agent, /provider, /connect, /workspace, /plugins, /exit\n'));
  rl.prompt();

  rl.on('line', async (line) => {
    const cmd = line.trim();

    if (cmd === '/exit' || cmd === 'exit') {
      stopRubyAnimation();
      console.log('\nÀ bientôt ! 💎');
      rl.close();
      return;
    }

    if (cmd.startsWith('/')) {
      await handleSlashCommand(cmd);
      rl.prompt();
      return;
    }

    if (!cmd) {
      rl.prompt();
      return;
    }

    process.stdout.write(green('\nAssistant: '));
    startRubyAnimation();
    try {
      await streamLLMCallback(cmd, (chunk) => {
        process.stdout.write(chunk);
      });
    } catch (err) {
      stopRubyAnimation();
      console.log(red('\nErreur : ' + (err as Error).message));
    }
    stopRubyAnimation();
    console.log();
    rl.prompt();
  });

  if (initialMessage) {
    rl.write(initialMessage + '\n');
  }
}

async function handleSlashCommand(cmd: string): Promise<void> {
  const parts = cmd.slice(1).split(' ');
  const name = parts[0];
  const args = parts.slice(1);
  switch (name) {
    case 'model':
      console.log('[/model] Configuration du modèle LLM');
      break;
    case 'agent':
      console.log('[/agent] Configuration de l\'agent');
      break;
    case 'provider':
      console.log('[/provider] Configuration du fournisseur');
      break;
    case 'connect':
      console.log('[/connect] Connexion à ' + (args.join(' ') || 'service'));
      break;
    case 'workspace':
      console.log('[/workspace] Sélection du workspace');
      break;
    case 'plugins':
      console.log('[/plugins] Gestion des plugins');
      break;
    default:
      console.log(red('Commande inconnue : /' + name));
  }
}