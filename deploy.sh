#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

usage() {
  cat <<USAGE
Usage: $0 <remote-user@host> <remote-path> [options]

Example:
  $0 deploy@203.161.56.134 /var/www/taitataveta \
    --ssh-port 22 \
    --env-file /path/to/local/laravel-backend.env \
    --db-name taitataveta \
    --db-user taita_user \
    --db-pass secretpass \
    --db-root-pass rootpass \
    --install-packages \
    --apache-port 8666 \
    --app-slug myapp \
    --doc-root frontend/dist \
    --backend-public laravel-backend/public

Options:
  --ssh-port PORT          SSH port on the VPS (default: 22)
  --env-file PATH          Local .env file to copy into laravel-backend/.env on the remote host
  --db-name NAME           MariaDB database name to create/use
  --db-user USER           MariaDB user to create/use
  --db-pass PASS           MariaDB password for that user
  --db-root-pass PASS      MariaDB root password if required for remote mysql commands
  --install-packages       Attempt to install PHP, Composer, Node, npm, MariaDB using apt-get
  --skip-db                Skip MariaDB creation/user setup
  --skip-build             Skip frontend/backend build steps after sync
  --wipe-remote             Delete REMOTE_PATH entirely on the remote host before syncing
                            (for replacing an old project with a differently-structured one
                            under the same directory name, e.g. Node -> Laravel rewrites).
                            Refuses to run on obviously unsafe paths (empty, /, $HOME, etc).

  --apache-port PORT       Port for the generated Apache vhost (also passed to Listen).
                            Generating the Apache config is skipped unless this is set.
  --app-slug NAME           Short slug used for the PHP-FPM socket name, log file names,
                            and the BEGIN/END marker in the includes file. Required if
                            --apache-port is set.
  --app-label TEXT          Human-readable comment line above the vhost block
                            (default: same as --app-slug)
  --server-ip IP            IP the vhost binds to (default: 203.161.56.134)
  --doc-root PATH            Path (relative to REMOTE_PATH) served as DocumentRoot
                            (default: frontend/dist)
  --backend-public PATH      Path (relative to REMOTE_PATH) to the Laravel public/ dir
                            (default: laravel-backend/public)
  --php-sock PATH            PHP-FPM socket path
                            (default: /opt/cpanel/ea-php82/root/var/run/php-fpm/<app-slug>.sock)
  --apache-includes-file PATH  Remote file the vhost block is appended into
                            (default: /etc/apache2/conf.d/includes/post_virtualhost_global.conf)
  --skip-apache             Sync/build only, never touch Apache config even if --apache-port is set
  --replace-legacy-vhost    Also strip any pre-existing, hand-written "Listen <apache-port>"
                            + <VirtualHost ...:<apache-port>> block from the includes file
                            before appending the new one (for migrating an old app off the
                            same port, e.g. an old Node/pm2 version proxied on that port).
  --pm2-stop NAME           Stop and delete this pm2 process on the remote host (the old
                            version being replaced), then pm2 save.

  --help                   Show this message and exit
USAGE
  exit 1
}

if [[ $# -lt 2 ]]; then
  usage
fi

REMOTE="$1"
REMOTE_PATH="$2"
shift 2
SSH_PORT=22
ENV_FILE=""
DB_NAME=""
DB_USER=""
DB_PASS=""
DB_ROOT_PASS=""
INSTALL_PACKAGES=false
SKIP_DB=false
SKIP_BUILD=false
WIPE_REMOTE=false

APACHE_PORT=""
APP_SLUG=""
APP_LABEL=""
SERVER_IP="203.161.56.134"
DOC_ROOT="frontend/dist"
BACKEND_PUBLIC="laravel-backend/public"
PHP_SOCK=""
APACHE_INCLUDES_FILE="/etc/apache2/conf.d/includes/post_virtualhost_global.conf"
SKIP_APACHE=false
REPLACE_LEGACY_VHOST=false
PM2_STOP_NAME=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --ssh-port) SSH_PORT="$2"; shift 2 ;;
    --env-file) ENV_FILE="$2"; shift 2 ;;
    --db-name) DB_NAME="$2"; shift 2 ;;
    --db-user) DB_USER="$2"; shift 2 ;;
    --db-pass) DB_PASS="$2"; shift 2 ;;
    --db-root-pass) DB_ROOT_PASS="$2"; shift 2 ;;
    --install-packages) INSTALL_PACKAGES=true; shift ;;
    --skip-db) SKIP_DB=true; shift ;;
    --skip-build) SKIP_BUILD=true; shift ;;
    --wipe-remote) WIPE_REMOTE=true; shift ;;
    --apache-port) APACHE_PORT="$2"; shift 2 ;;
    --app-slug) APP_SLUG="$2"; shift 2 ;;
    --app-label) APP_LABEL="$2"; shift 2 ;;
    --server-ip) SERVER_IP="$2"; shift 2 ;;
    --doc-root) DOC_ROOT="$2"; shift 2 ;;
    --backend-public) BACKEND_PUBLIC="$2"; shift 2 ;;
    --php-sock) PHP_SOCK="$2"; shift 2 ;;
    --apache-includes-file) APACHE_INCLUDES_FILE="$2"; shift 2 ;;
    --skip-apache) SKIP_APACHE=true; shift ;;
    --replace-legacy-vhost) REPLACE_LEGACY_VHOST=true; shift ;;
    --pm2-stop) PM2_STOP_NAME="$2"; shift 2 ;;
    --help) usage ;;
    *) echo "Unknown option: $1"; usage ;;
  esac
done

if [[ -n "$ENV_FILE" && ! -f "$ENV_FILE" ]]; then
  echo "Error: env file '$ENV_FILE' not found."
  exit 2
fi

if [[ -n "$DB_NAME" || -n "$DB_USER" || -n "$DB_PASS" ]]; then
  if [[ -z "$DB_NAME" || -z "$DB_USER" || -z "$DB_PASS" ]]; then
    echo "Error: when using DB options, --db-name, --db-user and --db-pass are all required."
    exit 2
  fi
fi

if [[ "$WIPE_REMOTE" == "true" ]]; then
  # Refuse obviously unsafe / too-shallow paths (e.g. "", "/", "/home", "/home/frappe").
  DEPTH=$(awk -F'/' '{c=0; for(i=1;i<=NF;i++) if ($i!="") c++; print c}' <<< "$REMOTE_PATH")
  if [[ -z "$REMOTE_PATH" || "$REMOTE_PATH" == "/" || "$DEPTH" -lt 3 ]]; then
    echo "Error: --wipe-remote refuses to rm -rf '$REMOTE_PATH' — path looks too shallow/unsafe. Use a full path like /home/frappe/county-website-2." >&2
    exit 5
  fi
fi

if [[ -n "$APACHE_PORT" && "$SKIP_APACHE" != "true" ]]; then
  if [[ -z "$APP_SLUG" ]]; then
    echo "Error: --app-slug is required when --apache-port is set."
    exit 2
  fi
  if [[ -z "$APP_LABEL" ]]; then
    APP_LABEL="$APP_SLUG"
  fi
  if [[ -z "$PHP_SOCK" ]]; then
    PHP_SOCK="/opt/cpanel/ea-php82/root/var/run/php-fpm/${APP_SLUG}.sock"
  fi

  # Warn loudly about known port collisions on this VPS's Apache config.
  case "$APACHE_PORT" in
    8555) echo "WARNING: port 8555 is already used by another vhost (proxies to 127.0.0.1:3055). Pick a different --apache-port or you WILL break that site." >&2 ;;
    8004) echo "WARNING: port 8004 is already used by the Pending Bills vhost." >&2 ;;
    8666) echo "WARNING: port 8666 is already used by the TTEDMS vhost." >&2 ;;
    8444) echo "WARNING: port 8444 is already used by the VTC portal vhost." >&2 ;;
    8002) echo "WARNING: port 8002 is already used by the Mwatate GRM vhost." >&2 ;;
    2020) echo "WARNING: port 2020 is already used by the resolution-tracker vhost." >&2 ;;
  esac
fi

shell_quote() {
  printf "'%s'" "$(printf '%s' "$1" | sed "s/'/'\\''/g")"
}

Q_REMOTE_PATH=$(shell_quote "$REMOTE_PATH")
Q_ENV_FILE=$(shell_quote "$ENV_FILE")
Q_DB_NAME=$(shell_quote "$DB_NAME")
Q_DB_USER=$(shell_quote "$DB_USER")
Q_DB_PASS=$(shell_quote "$DB_PASS")
Q_DB_ROOT_PASS=$(shell_quote "$DB_ROOT_PASS")
Q_INSTALL_PACKAGES=$(shell_quote "$INSTALL_PACKAGES")
Q_SKIP_DB=$(shell_quote "$SKIP_DB")
Q_SKIP_BUILD=$(shell_quote "$SKIP_BUILD")

RSYNC_SSH="ssh -p $SSH_PORT"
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
  --exclude='**/storage/*.key'
)

if [[ "$WIPE_REMOTE" == "true" ]]; then
  echo "Wiping ${REMOTE}:${REMOTE_PATH} before sync..."
  ssh -p "$SSH_PORT" "$REMOTE" bash -se <<EOF0
set -euo pipefail
RP=$Q_REMOTE_PATH
if [[ -e "\$RP" ]]; then
  rm -rf -- "\$RP"
fi
EOF0
fi

echo "Syncing project to ${REMOTE}:${REMOTE_PATH}..."
rsync -avz -e "$RSYNC_SSH" "${EXCLUDES[@]}" ./ "$REMOTE:$REMOTE_PATH"

if [[ -n "$ENV_FILE" ]]; then
  echo "Copying local env file to remote laravel-backend/.env..."
  scp -P "$SSH_PORT" "$ENV_FILE" "$REMOTE:$REMOTE_PATH/laravel-backend/.env"
fi

ssh -p "$SSH_PORT" "$REMOTE" bash -se <<EOF
set -euo pipefail

REMOTE_PATH=$Q_REMOTE_PATH
INSTALL_PACKAGES=$Q_INSTALL_PACKAGES
SKIP_DB=$Q_SKIP_DB
SKIP_BUILD=$Q_SKIP_BUILD
DB_NAME=$Q_DB_NAME
DB_USER=$Q_DB_USER
DB_PASS=$Q_DB_PASS
DB_ROOT_PASS=$Q_DB_ROOT_PASS

mkdir -p "${REMOTE_PATH}"
cd "${REMOTE_PATH}"

if [[ "\$INSTALL_PACKAGES" == "true" ]]; then
  if command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update
    sudo apt-get install -y php8.2-cli php8.2-mysql php8.2-xml php8.2-mbstring php8.2-curl php8.2-zip php8.2-intl unzip curl git mariadb-server nodejs npm perl
  else
    echo "Warning: --install-packages is only supported on apt-based systems."
  fi
fi

if ! command -v php >/dev/null 2>&1; then
  echo "Error: PHP is not installed on the remote host."
  exit 1
fi

if ! command -v mysql >/dev/null 2>&1; then
  echo "Warning: mysql client is not installed. Skipping DB creation unless installed."
fi

if [[ -d "laravel-backend" ]]; then
  cd "laravel-backend"

  if ! command -v composer >/dev/null 2>&1; then
    if command -v php >/dev/null 2>&1; then
      echo "Installing Composer locally..."
      php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
      php composer-setup.php --install-dir=/usr/local/bin --filename=composer
      rm -f composer-setup.php
    else
      echo "Error: PHP is required to install Composer."
      exit 1
    fi
  fi

  if [[ ! -f .env && -f .env.example ]]; then
    cp .env.example .env
  fi

  if [[ "\$SKIP_DB" != "true" && -n "\$DB_NAME" ]]; then
    if grep -q '^DB_DATABASE=' .env 2>/dev/null; then
      perl -pi -e "s/^DB_DATABASE=.*/DB_DATABASE=\$DB_NAME/" .env
    else
      echo "DB_DATABASE=\$DB_NAME" >> .env
    fi
    if grep -q '^DB_USERNAME=' .env 2>/dev/null; then
      perl -pi -e "s/^DB_USERNAME=.*/DB_USERNAME=\$DB_USER/" .env
    else
      echo "DB_USERNAME=\$DB_USER" >> .env
    fi
    if grep -q '^DB_PASSWORD=' .env 2>/dev/null; then
      perl -pi -e "s/^DB_PASSWORD=.*/DB_PASSWORD=\$DB_PASS/" .env
    else
      echo "DB_PASSWORD=\$DB_PASS" >> .env
    fi
  fi

  composer install --no-dev --optimize-autoloader
  php artisan key:generate --force

  if [[ "\$SKIP_DB" != "true" && -n "\$DB_NAME" ]] && command -v mysql >/dev/null 2>&1; then
    MYSQL_CMD=(mysql -u root)
    if [[ -n "\$DB_ROOT_PASS" ]]; then
      MYSQL_CMD=(mysql -u root -p"\$DB_ROOT_PASS")
    fi

    "\${MYSQL_CMD[@]}" -e "CREATE DATABASE IF NOT EXISTS \\\`\$DB_NAME\\\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
    "\${MYSQL_CMD[@]}" -e "CREATE USER IF NOT EXISTS '\$DB_USER'@'localhost' IDENTIFIED BY '\$DB_PASS';"
    "\${MYSQL_CMD[@]}" -e "GRANT ALL PRIVILEGES ON \\\`\$DB_NAME\\\`.* TO '\$DB_USER'@'localhost'; FLUSH PRIVILEGES;"
    php artisan migrate --force
  fi

  cd ..
else
  echo "Warning: laravel-backend directory not found in remote path."
fi

if [[ "\$SKIP_BUILD" != "true" ]]; then
  if [[ -f "package.json" ]]; then
    npm install
    npm run build
  fi

  if [[ -d "frontend" && -f "frontend/package.json" ]]; then
    cd frontend
    npm install
    npm run build
    cd ..
  fi

  if [[ -d "laravel-backend" && -f "laravel-backend/package.json" ]]; then
    cd laravel-backend
    npm install
    if npm run build; then
      echo "Built laravel-backend frontends if present."
    fi
    cd ..
  fi
fi

echo "Deployment finished on remote host."
EOF

# ─── Apache vhost generation ──────────────────────────────────────────────
if [[ -n "$APACHE_PORT" && "$SKIP_APACHE" != "true" ]]; then
  TMPL="$SCRIPT_DIR/apache-vhost.conf.tmpl"
  if [[ ! -f "$TMPL" ]]; then
    echo "Error: template not found at $TMPL"
    exit 3
  fi

  ABS_DOC_ROOT="${REMOTE_PATH%/}/${DOC_ROOT#/}"
  ABS_BACKEND_PUBLIC="${REMOTE_PATH%/}/${BACKEND_PUBLIC#/}"

  GENERATED="$(mktemp)"
  sed \
    -e "s|__APP_SLUG__|${APP_SLUG}|g" \
    -e "s|__APP_LABEL__|${APP_LABEL}|g" \
    -e "s|__PORT__|${APACHE_PORT}|g" \
    -e "s|__SERVER_IP__|${SERVER_IP}|g" \
    -e "s|__DOC_ROOT__|${ABS_DOC_ROOT}|g" \
    -e "s|__BACKEND_PUBLIC__|${ABS_BACKEND_PUBLIC}|g" \
    -e "s|__PHP_SOCK__|${PHP_SOCK}|g" \
    "$TMPL" > "$GENERATED"

  echo "Generated Apache vhost block:"
  cat "$GENERATED"

  echo "Uploading vhost block and updating ${APACHE_INCLUDES_FILE} on remote..."
  scp -P "$SSH_PORT" "$GENERATED" "$REMOTE:/tmp/${APP_SLUG}-vhost.conf.new"
  rm -f "$GENERATED"

  Q_INCLUDES_FILE=$(shell_quote "$APACHE_INCLUDES_FILE")
  Q_APP_SLUG=$(shell_quote "$APP_SLUG")
  Q_APACHE_PORT=$(shell_quote "$APACHE_PORT")
  Q_REPLACE_LEGACY=$(shell_quote "$REPLACE_LEGACY_VHOST")
  Q_PM2_STOP_NAME=$(shell_quote "$PM2_STOP_NAME")

  ssh -p "$SSH_PORT" "$REMOTE" bash -se <<EOF2
set -euo pipefail
INCLUDES_FILE=$Q_INCLUDES_FILE
APP_SLUG=$Q_APP_SLUG
APACHE_PORT=$Q_APACHE_PORT
REPLACE_LEGACY=$Q_REPLACE_LEGACY
PM2_STOP_NAME=$Q_PM2_STOP_NAME
NEW_BLOCK="/tmp/\${APP_SLUG}-vhost.conf.new"

sudo test -f "\$INCLUDES_FILE" || { echo "Error: \$INCLUDES_FILE not found on remote"; exit 4; }

# Drop any previously generated block for this slug (idempotent re-runs).
sudo perl -0pi -e "s/# === BEGIN \Q\$APP_SLUG\E ===.*?# === END \Q\$APP_SLUG\E ===\n?//s" "\$INCLUDES_FILE"

# Drop any pre-existing hand-written "Listen PORT" + <VirtualHost ...:PORT>...</VirtualHost>
# block on this port (e.g. an old Node/pm2 version being replaced). Non-greedy, scoped to
# this exact port so it won't touch other vhosts.
if [[ "\$REPLACE_LEGACY" == "true" ]]; then
  echo "Removing any pre-existing vhost block on port \$APACHE_PORT..."
  sudo perl -0pi -e "s/Listen \Q\$APACHE_PORT\E\s*\n<VirtualHost[^>]*:\Q\$APACHE_PORT\E>.*?<\/VirtualHost>\n?//s" "\$INCLUDES_FILE"
fi

cat "\$NEW_BLOCK" | sudo tee -a "\$INCLUDES_FILE" > /dev/null
rm -f "\$NEW_BLOCK"

if [[ -n "\$PM2_STOP_NAME" ]]; then
  echo "Stopping legacy pm2 process \$PM2_STOP_NAME..."
  pm2 stop "\$PM2_STOP_NAME" || true
  pm2 delete "\$PM2_STOP_NAME" || true
  pm2 save
fi

echo "Testing Apache config..."
sudo apachectl configtest || sudo httpd -t

echo "Rebuilding and restarting Apache..."
if [[ -x /scripts/rebuildhttpdconf ]]; then
  sudo /scripts/rebuildhttpdconf
fi
if [[ -x /scripts/restartsrv_httpd ]]; then
  sudo /scripts/restartsrv_httpd
else
  sudo systemctl reload httpd
fi

echo "Apache vhost for \$APP_SLUG deployed on port and reloaded."
EOF2
fi

echo "All done."