#!/bin/bash

echo "🛑 Parando containers..."

if docker ps | grep -q "liturgical-music-dev"; then
  echo "   Parando dev..."
  docker compose -f docker-compose.dev.yml down
fi

if docker ps | grep -q "liturgical-music-app"; then
  echo "   Parando prod..."
  docker compose down
fi

echo "✅ Containers parados."
