#!/bin/sh
set -e

# O volume pode ser montado como root: garante que o usuário "node" consiga gravar o banco
mkdir -p "$(dirname "${DATABASE_PATH:-/app/data/galeai.db}")"
chown -R node:node "$(dirname "${DATABASE_PATH:-/app/data/galeai.db}")"

if [ -z "$GEMINI_API_KEY" ]; then
  echo "AVISO: GEMINI_API_KEY não definida. Configure-a nas variáveis de ambiente do serviço." >&2
fi

for var in APP_URL OAUTH_GOOGLE_CLIENT_ID OAUTH_GOOGLE_REDIRECT_URL JWT_SECRET; do
  if [ -z "$(printenv "$var")" ]; then
    echo "AVISO: $var não definida. O login com Google pode não funcionar." >&2
  fi
done

exec su-exec node node server.js
