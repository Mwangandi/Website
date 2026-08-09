#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

usage() {
  cat <<USAGE
Usage: $0 <remote-user@host> <remote-path> [options]

Example:
  $0 frappe@203.161.56.134 /home/frappe/county-website-2 --ssh-port 21098

Options:
  --ssh-port PORT     SSH port (default: 22)
  --skip-frontend     Don't rebuild the frontend (npm run build) after sync
  --composer           Run 'composer install --no-dev --optimize-autoloader' after sync
                        (only needed if composer.json/composer.lock changed)
  --migrate            Run 'php artisan migrate --force' after sync
  --restart-fpm         Restart the ea-php82 PHP-FPM pool after sync (picks up
                        backend PHP changes served via opcache)
  --help                Show this message and exit
USAGE
  exit 1
}

if [[ $# -lt 2 ]]; then usage; fi

REMOTE="$1"
REMOTE_PATH="$2"
shift 2

SSH_PORT=22
SKIP_FRONTEND=false
RUN_COMPOSER=false
RUN_MIGRATE=false
RESTART_FPM=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --ssh-port) SSH_PORT="$2"; shift 2 ;;
    --skip-frontend) SKIP_FRONTEND=true; shift ;;
    --composer) RUN_COMPOSER=true; shift ;;
    --migrate) RUN_MIGRATE=true; shift ;;
    --restart-fpm) RESTART_FPM=true; shift ;;
    --help) usage ;;
    *) echo "Unknown option: $1"; usage ;;
  esac
done

shell_quote() {
  printf "'%s'" "$(printf '%s' "$1" | sed "s/'/'\\''/g")"
}
Q_REMOTE_PATH=$(shell_quote "$REMOTE_PATH")

EXCLUDES=(
  --exclude='.git'
  --exclude='node_modules'
  --exclude='frontend/node_modules'
  --exclude='laravel-backend/vendor'
  --exclude='laravel-backend/node_modules'
  --exclude='frontend/dist'
  --exclude='frontend/.vite'
  --exclude='.env'
  --exclude='laravel-backend/.env'
  --exclude='**/*.log'
)

echo "Syncing to ${REMOTE}:${REMOTE_PATH}..."
rsync -avz -e "ssh -p $SSH_PORT" "${EXCLUDES[@]}" ./ "$REMOTE:$REMOTE_PATH"

Q_SKIP_FRONTEND=$(shell_quote "$SKIP_FRONTEND")
Q_RUN_COMPOSER=$(shell_quote "$RUN_COMPOSER")
Q_RUN_MIGRATE=$(shell_quote "$RUN_MIGRATE")
Q_RESTART_FPM=$(shell_quote "$RESTART_FPM")

ssh -p "$SSH_PORT" "$REMOTE" bash -se <<EOF
set -euo pipefail
REMOTE_PATH=$Q_REMOTE_PATH
SKIP_FRONTEND=$Q_SKIP_FRONTEND
RUN_COMPOSER=$Q_RUN_COMPOSER
RUN_MIGRATE=$Q_RUN_MIGRATE
RESTART_FPM=$Q_RESTART_FPM

cd "\$REMOTE_PATH"

if [[ -d laravel-backend ]]; then
  cd laravel-backend
  if [[ "\$RUN_COMPOSER" == "true" ]]; then
    echo "Running composer install..."
    composer install --no-dev --optimize-autoloader
  fi
  if [[ "\$RUN_MIGRATE" == "true" ]]; then
    echo "Running migrations..."
    php artisan migrate --force
  fi
  php artisan config:clear
  php artisan cache:clear
  cd ..
fi

if [[ "\$SKIP_FRONTEND" != "true" && -d frontend && -f frontend/package.json ]]; then
  echo "Rebuilding frontend..."
  cd frontend
  npm install
  npm run build
  cd ..
fi

if [[ "\$RESTART_FPM" == "true" ]]; then
  echo "Restarting PHP-FPM..."
  sudo systemctl restart ea-php82-php-fpm
fi

echo "Sync complete."
EOF