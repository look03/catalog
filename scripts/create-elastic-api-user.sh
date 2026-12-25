#!/bin/sh
set -eu

ES_URL="${ELASTICSEARCH_URL:-http://127.0.0.1:9200}"
ADMIN_USER="${ELASTIC_ADMIN_USERNAME:-elastic}"
ADMIN_PASSWORD="${ELASTIC_PASSWORD:?ELASTIC_PASSWORD is required}"
API_USER="${ELASTIC_USERNAME:-catalog_api}"
API_PASSWORD="${ELASTIC_API_PASSWORD:?ELASTIC_API_PASSWORD is required}"
ALIAS="${ELASTIC_ALIAS:-catalog_search}"

curl -fsS -u "${ADMIN_USER}:${ADMIN_PASSWORD}" \
  -H 'Content-Type: application/json' \
  -X PUT "${ES_URL}/_security/role/catalog_api" \
  -d "{
    \"cluster\": [\"monitor\"],
    \"indices\": [
      {
        \"names\": [\"${ALIAS}\", \"${ALIAS}_*\"],
        \"privileges\": [\"all\"]
      }
    ]
  }" >/dev/null

curl -fsS -u "${ADMIN_USER}:${ADMIN_PASSWORD}" \
  -H 'Content-Type: application/json' \
  -X PUT "${ES_URL}/_security/user/${API_USER}" \
  -d "{
    \"password\": \"${API_PASSWORD}\",
    \"roles\": [\"catalog_api\"],
    \"full_name\": \"Catalog API\"
  }" >/dev/null

echo "Elasticsearch API user ${API_USER} is ready"
