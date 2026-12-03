# Ruby CLI

CLI agent de type Claude Code avec mascotte Ruby (pierre précieuse), couleur #E0115F, commandes slash, MCP, plugins communautaires et binaires pré-compilés pour toutes les plateformes (y compris Termux).

## 💎 Caractéristiques

- **Couleur principale** : `#E0115F` (ruby)
- **Mascotte animée** : pierre précieuse ruby quand l'IA écrit
- **Commandes slash** : `/model`, `/agent`, `/provider`, `/connect`, `/workspace`, `/plugins`
- **MCP** : ajout de serveurs MCP externes (GitHub, etc.)
- **Plugins communautaires** : registre extensible
- **Multi-platforme** : Linux x64/arm64 (Termux), Windows, macOS Intel/Apple Silicon
- **Binaires pré-compilés** via GitHub Actions + `pkg`

## 🚀 Installation

```bash
# Depuis les releases (binaires pré-compilés)
curl -L https://github.com/natlep-code/Ruby/releases/latest/download/ruby-linux-x64 -o ruby
chmod +x ruby
./ruby chat

# Depuis les sources
git clone https://github.com/natlep-code/Ruby.git
cd Ruby
npm install
npm run dev
```

## 📖 Utilisation

```bash
ruby chat "Bonjour, analyse ce projet"
ruby chat          # session interactive
ruby model         # configurer le LLM
ruby agent         # compétences de l'agent
ruby provider      # fournisseur LLM
ruby connect github # connexion OAuth GitHub App
ruby workspace ./mon-projet
ruby plugins list
```

## 🔗 Connexion GitHub App

Le serveur MCP sur Vercel gère l'OAuth avec une [GitHub App](https://github.com/settings/apps).

Variables d'environnement à configurer sur Vercel :
- `GITHUB_APP_CLIENT_ID`
- `GITHUB_APP_CLIENT_SECRET`

Flux :
1. `ruby connect github` ouvre l'URL d'autorisation GitHub
2. Vous autorisez l'app
3. Le callback Vercel échange le code contre un token
4. Le CLI est authentifié pour les opérations MCP GitHub

## 📦 Build multi-platforme

```bash
# Tous les binaires
npm run build:all

# Termux (Android ARM64)
npm run build:termux
```

Cibles supportées :
- `node20-linux-x64`
- `node20-linux-arm64` (Termux)
- `node20-win-x64`
- `node20-macos-x64`
- `node20-macos-arm64`

## 🏗️ Architecture

```
src/
  index.ts          # Point d'entrée CLI (commander)
  cli/
    chat.ts         # Session interactive
    colors.ts       # Couleurs #E0115F
    banner.ts       # Logo + mascotte animée
  commands/
    model.ts        # /model
    agent.ts        # /agent
    provider.ts     # /provider
    connect.ts      # /connect github
    workspace.ts    # /workspace
    plugins.ts      # /plugins
  llm/
    client.ts       # Client LLM streaming
  agent/
    loop.ts         # Boucle agent + outils intégrés
  mcp/
    registry.ts     # Registre des serveurs MCP
vercel/
  mcp-server/
    api/mcp.ts      # Serveur MCP Vercel (OAuth GitHub)
```

## 🛠️ Variables d'environnement

| Variable | Description |
|----------|-------------|
| `LLM_API_KEY` | Clé API du fournisseur LLM |
| `LLM_BASE_URL` | URL de base de l'API LLM |
| `LLM_MODEL` | Modèle par défaut |
| `GITHUB_APP_CLIENT_ID` | ID de l'app GitHub |
| `GITHUB_APP_CLIENT_SECRET` | Secret de l'app GitHub |
| `MCP_GITHUB_URL` | URL du serveur MCP GitHub |

## 📄 Licence

MIT — voir fichier LICENSE.