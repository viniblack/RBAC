#!/bin/bash
set -e

echo ">>> Iniciando processo de importação de SQL..."

# Executa todas as migrations
if [ -d /docker-entrypoint-initdb.d/migrations ]; then
  for f in /docker-entrypoint-initdb.d/migrations/*.sql; do
    [ -e "$f" ] || continue
    echo ">>> Executando migração: $(basename "$f")"
    mysql -u"root" -p"$MYSQL_ROOT_PASSWORD" --default-character-set=utf8mb4 "$MYSQL_DATABASE" < "$f"
  done
else
  echo ">>> Pasta de migrations não encontrada."
fi

# Executa todas as seeds
if [ -d /docker-entrypoint-initdb.d/seeds ]; then
  for f in /docker-entrypoint-initdb.d/seeds/*.sql; do
    [ -e "$f" ] || continue
    echo ">>> Executando seed: $(basename "$f")"
    mysql -u"root" -p"$MYSQL_ROOT_PASSWORD" --default-character-set=utf8mb4 "$MYSQL_DATABASE" < "$f"
  done
else
  echo ">>> Pasta de seeds não encontrada."
fi

echo ">>> Processo de importação SQL concluído com sucesso!"
