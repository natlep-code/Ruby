import * as fs from 'fs/promises';
import * as path from 'path';
import { CONFIG_DIR } from './paths.js';

export async function uninstall(): Promise<string> {
  const done: string[] = [];
  await fs.rm(CONFIG_DIR, { recursive: true, force: true });
  done.push('Connexion et réglages supprimés : ' + CONFIG_DIR);
  await fs.rm(path.join(process.cwd(), '.ruby-memory.json'), { force: true });
  done.push('Mémoire du dossier courant supprimée.');

  // "pkg" n'existe que dans le binaire : depuis les sources, execPath est Node lui-même.
  if ((process as { pkg?: unknown }).pkg) {
    try {
      await fs.unlink(process.execPath);
      done.push('Programme supprimé : ' + process.execPath);
    } catch {
      done.push('Supprimez ce fichier à la main : ' + process.execPath);
    }
  } else {
    done.push('Installation depuis les sources : supprimez le dossier Ruby (ou : npm uninstall -g ruby-cli).');
  }
  done.push("Pour retirer l'autorisation : https://github.com/settings/apps/authorizations");
  return done.join('\n');
}
