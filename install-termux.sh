#!/bin/sh
# Installe Ruby CLI dans Termux (Android).
set -eu

if [ -z "${PREFIX:-}" ]; then
  echo "Ce script est prévu pour Termux." >&2
  exit 1
fi

command -v node >/dev/null 2>&1 || pkg install -y nodejs
command -v curl >/dev/null 2>&1 || pkg install -y curl

URL="${RUBY_URL:-https://github.com/natlep-code/Ruby/releases/latest/download/ruby-termux.tar.gz}"
DIR="$PREFIX/lib/ruby-cli"
TMP="$(mktemp)"

curl -fsSL "$URL" -o "$TMP"
mkdir -p "$DIR"
tar -xzf "$TMP" -C "$DIR"
rm -f "$TMP"

# Ne pas écraser le langage Ruby s'il est déjà installé.
NAME=ruby
if [ -e "$PREFIX/bin/ruby" ] && ! grep -q ruby-cli "$PREFIX/bin/ruby" 2>/dev/null; then
  NAME=ruby-cli
fi

printf '#!%s/bin/sh\nexec node "%s/ruby.cjs" "$@"\n' "$PREFIX" "$DIR" > "$PREFIX/bin/$NAME"
chmod +x "$PREFIX/bin/$NAME"

echo "Ruby CLI installé. Lancez : $NAME"
