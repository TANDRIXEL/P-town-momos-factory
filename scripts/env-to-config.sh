#!/bin/sh
set -eu

if [ ! -f .env ]; then
  echo "Missing .env. Copy .env.example to .env first." >&2
  exit 1
fi

set -a
. ./.env
set +a

python3 - "$SUPABASE_URL" "$SUPABASE_ANON_KEY" "${WHATSAPP_NUMBER:-}" <<'PY' > config.local.js
import json, sys
print('window.PTOWN_CONFIG = {')
print(f"  supabaseUrl: {json.dumps(sys.argv[1])},")
print(f"  supabaseAnonKey: {json.dumps(sys.argv[2])},")
print(f"  whatsappNumber: {json.dumps(sys.argv[3])}")
print('};')
PY

echo "Wrote config.local.js"
