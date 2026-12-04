import { api, listInstallations, session } from './auth.js';
import { RepoRef, saveRepo } from './store.js';

const INSTALL_HELP = "Installez l'application sur vos dépôts : https://github.com/settings/installations";

export async function listRepos(): Promise<string[]> {
  const { accessToken } = await session();
  const names: string[] = [];
  for (const installation of await listInstallations(accessToken)) {
    for (let page = 1; ; page++) {
      const { repositories } = await api(accessToken, `/user/installations/${installation.id}/repositories?per_page=100&page=${page}`);
      names.push(...repositories.map((r: any) => r.full_name));
      if (repositories.length < 100) break;
    }
  }
  return names;
}

export async function setRepo(fullName: string): Promise<RepoRef> {
  const match = /^([\w.-]+)\/([\w.-]+)$/.exec(fullName);
  if (!match) throw new Error('Format attendu : /repository set pseudo/projet');
  const found = (await listRepos()).find((n) => n.toLowerCase() === fullName.toLowerCase());
  if (!found) throw new Error(`Dépôt inaccessible : ${fullName}. ${INSTALL_HELP}`);
  const [owner, repo] = found.split('/');
  await saveRepo({ owner, repo });
  return { owner, repo };
}

export async function describeRepos(): Promise<string> {
  const names = await listRepos();
  return names.length ? 'Dépôts accessibles :\n' + names.join('\n') : 'Aucun dépôt. ' + INSTALL_HELP;
}

const encodePath = (p: string) => p.replace(/\\/g, '/').replace(/^\.\//, '').split('/').map(encodeURIComponent).join('/');

export async function createBranch({ owner, repo }: RepoRef, branch: string, base?: string): Promise<void> {
  const { accessToken } = await session();
  const from = base || (await api(accessToken, `/repos/${owner}/${repo}`)).default_branch;
  const ref = await api(accessToken, `/repos/${owner}/${repo}/git/ref/heads/${from}`);
  await api(accessToken, `/repos/${owner}/${repo}/git/refs`, 'POST', { ref: 'refs/heads/' + branch, sha: ref.object.sha });
}

export async function putFile({ owner, repo }: RepoRef, path: string, content: string, message: string, branch?: string): Promise<void> {
  const { accessToken, coAuthor } = await session();
  const url = `/repos/${owner}/${repo}/contents/${encodePath(path)}`;
  let sha: string | undefined;
  try {
    sha = (await api(accessToken, url + (branch ? '?ref=' + encodeURIComponent(branch) : ''))).sha;
  } catch (err) {
    if ((err as { status?: number }).status !== 404) throw err;
  }
  await api(accessToken, url, 'PUT', {
    message: coAuthor ? `${message}\n\n${coAuthor}` : message,
    content: Buffer.from(content, 'utf-8').toString('base64'),
    branch,
    sha,
  });
}

export async function createPullRequest({ owner, repo }: RepoRef, title: string, body: string, head: string, base?: string): Promise<string> {
  const { accessToken } = await session();
  const target = base || (await api(accessToken, `/repos/${owner}/${repo}`)).default_branch;
  const pr = await api(accessToken, `/repos/${owner}/${repo}/pulls`, 'POST', { title, body, head, base: target });
  return pr.html_url;
}
