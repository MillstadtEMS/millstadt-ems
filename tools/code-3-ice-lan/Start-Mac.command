#!/bin/sh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' 2>/dev/null; then
  echo 'Install Node.js 22 or newer from https://nodejs.org/ and run this file again.'
  read -r _
  exit 1
fi
exec node tools/code-3-ice-lan/server.mjs
