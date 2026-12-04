import { api } from '../github/auth.js';
import { REPO, VERSION } from '../version.js';

export function isNewer(candidate: string, current: string): boolean {
  const parts = (v: string) => v.replace(/^v/, '').split('-')[0].split('.').map((n) => parseInt(n, 10) || 0);
  const a = parts(candidate);
  const b = parts(current);
  for (let i = 0; i < 3; i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
}

export async function checkUpdate(): Promise<string> {
  try {
    const release = await api('', `/repos/${REPO}/releases/latest`);
    if (!isNewer(release.tag_name, VERSION)) return `Ruby est à jour (v${VERSION}).`;
    return `Nouvelle version : ${release.tag_name} (installée : v${VERSION})\n${release.html_url}`;
  } catch (err) {
    if ((err as { status?: number }).status === 404) return `Aucune release publiée pour le moment (version installée : v${VERSION}).`;
    throw err;
  }
}
