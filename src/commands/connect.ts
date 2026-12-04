import { ruby, gray, green, red } from '../cli/colors.js';
import { login } from '../github/auth.js';

export async function cmdConnect(service?: string): Promise<void> {
  console.log(ruby('\n💎 /connect — Connexion à un service externe'));
  if (service !== 'github') {
    console.log(gray('Usage : ruby connect github'));
    return;
  }
  try {
    const auth = await login((url, code) => {
      console.log(green(`Ouvrez ${url} et entrez le code : ${code}`));
      console.log(gray('En attente de votre autorisation...'));
    });
    console.log(green('✅ Connecté : ' + auth.login));
  } catch (err) {
    console.log(red('❌ ' + (err as Error).message));
    process.exitCode = 1;
  }
}
