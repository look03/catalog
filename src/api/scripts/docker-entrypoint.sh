#!/bin/sh
set -eu

node scripts/create-user.js --if-missing --role admin

if [ "${NODE_ENV}" = "production" ]; then
  exec node dist/main
fi

exec npm run start:dev
