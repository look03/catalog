#!/bin/sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)"
ENV_FILE="${ROOT_DIR}/.env"
EXAMPLE_FILE="${ROOT_DIR}/.env.example"

if [ ! -f "$ENV_FILE" ]; then
  echo "Error: .env is missing. Copy .env.example to .env and fill in all values." >&2
  exit 1
fi

if [ ! -f "$EXAMPLE_FILE" ]; then
  echo "Error: .env.example is missing." >&2
  exit 1
fi

missing=""

while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    ''|\#*) continue ;;
  esac

  key="${line%%=*}"
  key="$(printf '%s' "$key" | tr -d '[:space:]')"
  [ -n "$key" ] || continue

  value="$(awk -F= -v key="$key" '
    $0 ~ "^[[:space:]]*" key "=" {
      sub(/^[^=]*=/, "", $0)
      print $0
      exit
    }
  ' "$ENV_FILE")"

  value="$(printf '%s' "$value" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"

  if [ -z "$value" ]; then
    if [ -n "$missing" ]; then
      missing="${missing}, ${key}"
    else
      missing="$key"
    fi
  fi
done < "$EXAMPLE_FILE"

if [ -n "$missing" ]; then
  echo "Error: required environment variables are missing or empty: ${missing}" >&2
  exit 1
fi

echo "Environment variables are set."
