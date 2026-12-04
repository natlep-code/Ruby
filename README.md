# Ruby CLI

CLI agent de type Claude Code avec **Agent Autonome v2** (planification, mémoire, auto-correction), mascotte Ruby (pierre précieuse), couleur #E0115F, interface TUI (blessed), GitHub et binaires pré-compilés.

## 💎 Caractéristiques

- **Interface TUI** style Claude Code (sidebar, chat scrollable, mascotte animée)
- **Agent Autonome v2** : planification de tâches, mémoire persistante, auto-correction d'erreurs
- **Couleur principale** : `#E0115F` (ruby)
- **Mascotte animée** : 💎 ✨ 💎 🔮 quand l'agent travaille
- **Commandes slash** : `/connect`, `/repository`, `/push`, `/check-update`, `/uninstall`, `/help`
- **GitHub** : connexion par code (device flow), bot en co-auteur des commits
- **Plugins communautaires** : registre extensible
- **Multi-plateforme** : Linux x64/arm64, Android (Termux), Windows, macOS Intel/Apple Silicon
- **Binaires pré-compilés** via GitHub Actions + `pkg`

## 🚀 Installation

### Android (Termux)

```bash
curl -fsSL https://raw.githubusercontent.com/natlep-code/Ruby/main/install-termux.sh | sh
```

Si le langage Ruby est déjà installé, la commande s'appelle `ruby-cli`.
Pour tout retirer : `ruby uninstall`, puis `rm -r $PREFIX/lib/ruby-cli $PREFIX/bin/ruby`.

### Linux x64

```bash
sudo curl -fL https://github.com/natlep-code/Ruby/releases/latest/download/ruby-linux-x64 -o /usr/local/bin/ruby-cli && sudo chmod +x /usr/local/bin/ruby-cli
```

### Linux ARM64

```bash
sudo curl -fL https://github.com/natlep-code/Ruby/releases/latest/download/ruby-linux-arm64 -o /usr/local/bin/ruby-cli && sudo chmod +x /usr/local/bin/ruby-cli
```

### macOS (Apple Silicon)

```bash
sudo mkdir -p /usr/local/bin && sudo curl -fL https://github.com/natlep-code/Ruby/releases/latest/download/ruby-macos-arm64 -o /usr/local/bin/ruby-cli && sudo chmod +x /usr/local/bin/ruby-cli
```

### macOS (Intel)

```bash
sudo mkdir -p /usr/local/bin && sudo curl -fL https://github.com/natlep-code/Ruby/releases/latest/download/ruby-macos-x64 -o /usr/local/bin/ruby-cli && sudo chmod +x /usr/local/bin/ruby-cli
```

### Windows (PowerShell)

```powershell
iwr https://github.com/natlep-code/Ruby/releases/latest/download/ruby-win-x64.exe -OutFile "$env:LOCALAPPDATA\Microsoft\WindowsApps\ruby-cli.exe"
```

### Depuis les sources

```bash
git clone https://github.com/natlep-code/Ruby.git
cd Ruby
npm install
npm run compile
node dist/ruby.cjs
```

## 📖 Utilisation

Sous Linux, macOS et Windows, la commande est `ruby-cli` ; sous Termux, `ruby`.

```bash
ruby-cli                                  # interface TUI
ruby-cli connect github                   # connexion à GitHub
ruby-cli repository                       # lister les dépôts
ruby-cli repository set pseudo/projet     # choisir un dépôt
ruby-cli check-update                     # chercher une mise à jour
ruby-cli uninstall                        # désinstaller
```

### Commandes dans la TUI

| Commande | Description |
|----------|-------------|
| `/connect github` | Se connecter avec un code, sans secret à copier |
| `/repository` | Lister les dépôts accessibles |
| `/repository set pseudo/projet` | Choisir le dépôt |
| `/push <fichier> <message>` | Envoyer un fichier sur la branche principale |
| `/check-update` | Chercher une nouvelle version |
| `/uninstall confirm` | Désinstaller |
| `/help` | Aide |
| `/exit` | Quitter |

## 🧠 Agent Autonome v2

L'agent décompose votre demande en étapes :

1. **Planification** : décompose la tâche en étapes (lire, écrire, pousser, PR)
2. **Exécution itérative** : exécute chaque étape avec retry automatique
3. **Auto-correction** : si une étape échoue, l'agent reformule et réessaie (jusqu'à 3 fois)
4. **Mémoire** : stocke les faits, fichiers récents et erreurs dans `.ruby-memory.json`

Limite actuelle : le planificateur ne remplit pas encore les fichiers ni les messages tout seul.

## 🔗 Serveur MCP (Vercel)

Optionnel : la CLI parle directement à GitHub. Le serveur (`natlep-code/Server-ruby-app`) est à l'adresse
`https://server-ruby-app.vercel.app/api/mcp` et exige l'en-tête `Authorization: Bearer <MCP_SECRET>`.

## 📦 Variables d'environnement

| Variable | Description |
|----------|-------------|
| `LLM_API_KEY` | Clé API du fournisseur LLM |
| `LLM_BASE_URL` | URL de base de l'API LLM |
| `LLM_MODEL` | Modèle par défaut |

## 📦 Releases

Chaque changement sur `main` construit les binaires et l'archive Termux, puis publie une release.

## 📄 Licence

MIT — voir fichier LICENSE.
