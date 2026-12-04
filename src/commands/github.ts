import * as fs from 'fs/promises';
import { ruby, gray, green, red } from '../cli/colors.js';
import { createBranch, createPullRequest, putFile, setRepo } from '../github/repos.js';

async function run(task: () => Promise<string>): Promise<void> {
  try {
    console.log(green('✅ ' + (await task())));
  } catch (err) {
    console.log(red('❌ ' + (err as Error).message));
    process.exitCode = 1;
  }
}

export async function cmdGitHub(owner: string, repo: string): Promise<void> {
  console.log(ruby('\n💎 /github — Dépôt cible'));
  console.log(gray(`Repo demandé : ${owner}/${repo}`));
  await run(async () => {
    await setRepo(`${owner}/${repo}`);
    return 'Dépôt sélectionné';
  });
}

export const cmdGitHubPush = (owner: string, repo: string, filePath: string, message: string) =>
  run(async () => {
    const content = await fs.readFile(filePath, 'utf-8');
    const branch = `ruby-cli-${Date.now()}`;
    await createBranch({ owner, repo }, branch);
    await putFile({ owner, repo }, filePath, content, message, branch);
    return `Fichier poussé sur la branche ${branch}`;
  });

export const cmdGitHubPr = (owner: string, repo: string, title: string, body: string, head: string) =>
  run(async () => 'Pull Request : ' + (await createPullRequest({ owner, repo }, title, body, head)));
