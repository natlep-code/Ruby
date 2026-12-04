# Ruby CLI

CLI agent de type Claude Code avec **Agent Autonome v2** (planification, mémoire, auto-correction), mascotte Ruby (pierre précieuse), couleur #E0115F, interface TUI (blessed), MCP GitHub et binaires pré-compilés.

## 💎 Caractéristiques

- **Interface TUI** style Claude Code (sidebar, chat scrollable, mascotte animée)
- **Agent Autonome v2** : planification de tâches, mémoire persistante, auto-correction d'erreurs
- **Couleur principale** : `#E0115F` (ruby)
- **Mascotte animée** : 💎 ✨ 💎 🔮 quand l'agent travaille
- **Commandes slash** : `/model`, `/agent`, `/provider`, `/connect`, `/github`, `/workspace`, `/plugins`, `/memory`, `/exit`
- **MCP GitHub** : outils MCP via serveur sur Vercel (auth GitHub App JWT)
- **Plugins communautaires** : registre extensible
- **Multi-platforme** : Linux x64/arm64 (Termux), Windows, macOS Intel/Apple Silicon
- **Binaires pré-compilés** via GitHub Actions + `pkg`

## 🚀 Installation

```bash
# Depuis les releases (binaires pré-compilés)
curl -L https://github.com/natlep-code/Ruby/releases/latest/download/ruby-linux-x64 -o ruby
chmod +x ruby
./ruby

# Depuis les sources
git clone https://github.com/natlep-code/Ruby.git
cd Ruby
npm install
npm run dev
```

## 📖 Utilisation

```bash
ruby                    # Lance l'interface TUI
ruby chat               # Lance l'interface TUI
ruby github-push natlep-code Ruby README.md "Test"
ruby github-pr natlep-code Ruby "Titre" "Corps" branche
```

### Commandes dans la TUI

| Commande | Description |
|----------|-------------|
| `/model` | Voir le modèle LLM actuel |
| `/agent` | Voir les capacités de l'agent |
| `/provider` | Voir le fournisseur LLM |
| `/github <owner> <repo>` | Configurer le dépôt GitHub cible |
| `/workspace <path>` | Définir le workspace |
| `/plugins` | Gérer les plugins |
| `/memory` | Voir les fichiers récents en mémoire |
| `/exit` | Quitter |

## 🧠 Agent Autonome v2

L'agent décompose automatiquement votre demande en étapes :

1. **Planification** : décompose la tâche en étapes (lire, écrire, pousser, PR)
2. **Exécution itérative** : exécute chaque étape avec retry automatique
3. **Auto-correction** : si une étape échoue, l'agent reformule et réessaie (jusqu'à 3 fois)
4. **Mémoire** : stocke les faits, fichiers récents et erreurs dans `.ruby-memory.json`

Exemple : `"Crée un fichier hello.js et pousse-le sur GitHub"` → l'agent planifie, écrit le fichier, crée une branche, pousse, et peut créer une PR.

## 🔗 Serveur MCP (Vercel)

Déployé sur `natlep-code/Server-ruby-app` :
- URL : `https://server-ruby-kawl6ud65-natlep.vercel.app/api/mcp`
- Auth : GitHub App (JWT + installation token)
- Outils : `github_get_file`, `github_create_or_update_file`, `github_create_branch`, `github_create_pull_request`

Variables d'environnement Vercel configurées : `GITHUB_APP_ID`, `GITHUB_INSTALLATION_ID`, `GITHUB_PRIVATE_KEY`.

## 📦 Variables d'environnement

| Variable | Description |
|----------|-------------|
| `LLM_API_KEY` | Clé API du fournisseur LLM |
| `LLM_BASE_URL` | URL de base de l'API LLM |
| `LLM_MODEL` | Modèle par défaut (ex: `claude-3-5-sonnet`) |
| `MCP_GITHUB_URL` | URL du serveur MCP GitHub |

## 📦 Build multi-platforme

```bash
npm run build         # Linux x64
npm run build:termux  # Android ARM64
npm run build:all     # Toutes les plateformes
```

## 🏗️ Architecture

```
src/
  index.ts          # Point d'entrée CLI
  ui/
    tui.ts          # Interface TUI (blessed) + Agent v2
  agent/
    types.ts        # Interfaces (AgentMessage, AgentTool, PlanStep, AgentMemory, AgentContext)
    memory.ts       # Mémoire persistante (.ruby-memory.json)
    planner.ts      # Décomposition de tâches
    orchestrator.ts # Boucle d'exécution + auto-correction
  mcp/
    client.ts       # Client MCP JSON-RPC
  commands/
    model.ts, agent.ts, provider.ts, connect.ts, workspace.ts, plugins.ts, github.ts
vercel/             # (dans repo Server-ruby-app)
  mcp-server/
    api/mcp.ts      # Serveur MCP avec GitHub App auth
```

## 📄 Licence

MIT — voir fichier LICENSE.