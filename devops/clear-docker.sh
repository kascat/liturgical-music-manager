#!/bin/bash

echo "🛑 Limpeza Docker (imagens inutilizadas, containers parados, layers órfãos)..."

docker system prune -a

echo "✅ Limpeza concluída."
