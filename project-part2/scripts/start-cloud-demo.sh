#!/usr/bin/env bash
set -euo pipefail
if [ -z "${MONGODB_URI:-}" ]; then
  mkdir -p /tmp/portfolioforge-db
  mongod --bind_ip 127.0.0.1 --port 27017 --dbpath /tmp/portfolioforge-db --wiredTigerCacheSizeGB 0.25 --fork --logpath /tmp/portfolioforge-mongod.log
  export MONGODB_URI=mongodb://127.0.0.1:27017/portfolioforge
fi
export SEED_PORTFOLIO="${SEED_PORTFOLIO:-true}"
exec node /app/server.js
