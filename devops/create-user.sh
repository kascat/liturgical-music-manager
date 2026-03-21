#!/bin/bash

if docker ps | grep -q "liturgical-music-dev"; then
  docker exec -it liturgical-music-dev ./node_modules/.bin/tsx scripts/create-user.ts
elif docker ps | grep -q "liturgical-music-app"; then
  docker exec -it liturgical-music-app ./node_modules/.bin/tsx scripts/create-user.ts
else
  echo "⚠️  Nenhum container rodando. Inicie com start-dev.sh ou start-prod.sh"
fi
