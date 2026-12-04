import { Auth, loadAuth, saveAuth } from './store.js';

// Le Client ID est public : aucun secret n'est nécessaire avec le "device flow".
export const CLIENT_ID = 'Iv23liQz9ppB4rCB6jJa';

async function oauth(url: string, body: Record<string, string>): Promise<any> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json: any = await res.json().catch(() => ({}));
  if (!res.ok && !json.error) throw new Error('GitHub a répondu ' + res.status);
  return json;
}

function toTokens(json: any) {
  return {
    accessToken: json.access_token as string,
    refreshToken: json.refresh_token as string | undefined,
    expiresAt: json.expires_in ? Date.now() + json.expires_in * 1000 : undefined,
  };
}

export async function api(token: string, path: string, method = 'GET', body?: unknown): Promise<any> {
  const res = await fetch('https://api.github.com' + path, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'ruby-cli',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json: any = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(`GitHub ${res.status} : ${json?.message || res.statusText}`) as Error & { status: number };
    error.status = res.status;
    throw error;
  }
  return json;
}

export async function listInstallations(token: string): Promise<any[]> {
  return (await api(token, '/user/installations?per_page=100')).installations;
}

/** Ligne "Co-authored-by" du bot de l'application, si elle est installée. */
async function findCoAuthor(token: string): Promise<string | undefined> {
  const [installation] = await listInstallations(token);
  if (!installation?.app_slug) return undefined;
  const name = installation.app_slug + '[bot]';
  const bot = await api(token, '/users/' + encodeURIComponent(name));
  return `Co-authored-by: ${name} <${bot.id}+${name}@users.noreply.github.com>`;
}

export async function login(
  show: (url: string, code: string) => void,
  sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)),
): Promise<Auth> {
  const device = await oauth('https://github.com/login/device/code', { client_id: CLIENT_ID });
  if (!device.device_code) {
    if (device.error === 'device_flow_disabled') {
      throw new Error('"Enable Device Flow" doit être coché dans les réglages de la GitHub App.');
    }
    throw new Error(device.error_description || device.error || 'Connexion impossible');
  }
  show(device.verification_uri, device.user_code);

  let interval = device.interval || 5;
  const deadline = Date.now() + (device.expires_in || 900) * 1000;
  while (Date.now() < deadline) {
    await sleep(interval * 1000);
    const json = await oauth('https://github.com/login/oauth/access_token', {
      client_id: CLIENT_ID,
      device_code: device.device_code,
      grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
    });
    if (json.access_token) {
      const tokens = toTokens(json);
      const user = await api(tokens.accessToken, '/user');
      const auth: Auth = { ...tokens, login: user.login, coAuthor: await findCoAuthor(tokens.accessToken) };
      await saveAuth(auth);
      return auth;
    }
    if (json.error === 'slow_down') interval = json.interval || interval + 5;
    else if (json.error !== 'authorization_pending') {
      throw new Error(json.error_description || json.error || 'Connexion refusée');
    }
  }
  throw new Error('Code expiré, relancez la connexion.');
}

/** Session enregistrée, renouvelée si le jeton arrive à expiration. */
export async function session(): Promise<Auth> {
  let auth = await loadAuth();
  if (!auth) throw new Error('Non connecté. Utilisez /connect github');
  if (auth.expiresAt && Date.now() > auth.expiresAt - 60000) {
    const json = await oauth('https://github.com/login/oauth/access_token', {
      client_id: CLIENT_ID,
      grant_type: 'refresh_token',
      refresh_token: auth.refreshToken || '',
    });
    if (!json.access_token) throw new Error('Session expirée. Utilisez /connect github');
    auth = { ...auth, ...toTokens(json) };
    await saveAuth(auth);
  }
  if (!auth.coAuthor) {
    // L'application a peut-être été installée après la connexion.
    auth.coAuthor = await findCoAuthor(auth.accessToken);
    if (auth.coAuthor) await saveAuth(auth);
  }
  return auth;
}
