import { ruby, yellow, gray, green, red } from '../cli/colors.js';

export async function cmdConnect(service?: string): Promise<void> {
  console.log(ruby('\n💎 /connect — Connexion à un service externe'));
  if (!service) {
    console.log(gray('Usage : /connect github'));
    console.log(gray('Services disponibles : github'));
    return;
  }

  if (service === 'github') {
    const clientId = process.env.GITHUB_APP_CLIENT_ID;
    if (!clientId) {
      console.log(red('❌ GITHUB_APP_CLIENT_ID non configuré sur le server Vercel.'));
      return;
    }
    const authUrl = 'https://github.com/login/oauth/authorize?client_id=' + clientId + '&scope=repo,read:user';
    console.log(green('Ouvrez cette URL dans votre navigateur :'));
    console.log(ruby(authUrl));
    console.log(gray('Puis copiez le code d\'autorisation fourni par GitHub.'));
  } else {
    console.log(red('Service non supporté : ' + service));
  }
}