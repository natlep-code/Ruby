import { createHash } from 'crypto';

interface OAuthState {
  codeVerifier: string;
  redirectTo: string;
}

const states = new Map<string, OAuthState>();

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname;

  if (path === '/api/mcp/health') {
    return Response.json({ ok: true, service: 'ruby-mcp-github' });
  }

  if (path === '/api/mcp/github/auth') {
    const clientId = process.env.GITHUB_APP_CLIENT_ID;
    if (!clientId) {
      return Response.json({ error: 'GITHUB_APP_CLIENT_ID non configuré' }, { status: 500 });
    }
    const verifier = crypto.randomUUID().replaceAll('-', '');
    const state = crypto.randomUUID().replaceAll('-', '');
    states.set(state, { codeVerifier: verifier, redirectTo: url.searchParams.get('redirect') || '/' });

    const authUrl = 'https://github.com/login/oauth/authorize?client_id=' + clientId + '&scope=repo,read:user&state=' + state;
    return Response.redirect(authUrl);
  }

  if (path === '/api/mcp/github/callback') {
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    if (!code || !state) {
      return Response.json({ error: 'Paramètres manquants' }, { status: 400 });
    }

    const clientId = process.env.GITHUB_APP_CLIENT_ID;
    const clientSecret = process.env.GITHUB_APP_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return Response.json({ error: 'OAuth GitHub non configuré' }, { status: 500 });
    }

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code })
    });
    const tokenJson = await tokenRes.json();

    return Response.redirect((states.get(state)?.redirectTo || '/') + '?token=' + tokenJson.access_token);
  }

  if (path === '/api/mcp') {
    return Response.json({
      jsonrpc: '2.0',
      id: 1,
      result: {
        capabilities: { tools: {} },
        serverInfo: { name: 'ruby-mcp-github', version: '1.0.0' }
      }
    });
  }

  return Response.json({ error: 'Not found' }, { status: 404 });
}