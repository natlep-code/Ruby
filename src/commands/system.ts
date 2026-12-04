import * as readline from 'readline';
import { gray, green, red } from '../cli/colors.js';
import { describeRepos, setRepo } from '../github/repos.js';
import { loadRepo } from '../github/store.js';
import { checkUpdate } from '../system/update.js';
import { uninstall } from '../system/uninstall.js';

async function print(task: () => Promise<string>): Promise<void> {
  try {
    console.log(green(await task()));
  } catch (err) {
    console.log(red('❌ ' + (err as Error).message));
    process.exitCode = 1;
  }
}

export const cmdRepository = (action?: string, name?: string) =>
  print(async () => {
    if (action === 'set') {
      const ref = await setRepo(name || '');
      return `Dépôt sélectionné : ${ref.owner}/${ref.repo}`;
    }
    const current = await loadRepo();
    return (await describeRepos()) + (current ? `\n\nSélectionné : ${current.owner}/${current.repo}` : '');
  });

export const cmdCheckUpdate = () => print(checkUpdate);

export async function cmdUninstall(options: { yes?: boolean }): Promise<void> {
  if (!options.yes) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = await new Promise<string>((resolve) => {
      rl.on('close', () => resolve(''));
      rl.question('Désinstaller Ruby ? (oui/non) ', resolve);
    });
    rl.close();
    if (answer.trim().toLowerCase() !== 'oui') {
      console.log(gray('Annulé.'));
      return;
    }
  }
  await print(uninstall);
}
