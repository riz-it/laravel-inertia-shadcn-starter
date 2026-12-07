#!/bin/sh

set -eu

if [ -n "${VAULT_RUNTIME_ENV_FILE:-}" ]; then
    VAULT_RUNTIME_WAIT_SECONDS="${VAULT_RUNTIME_WAIT_SECONDS:-60}"
    VAULT_RUNTIME_WAITED=0

    while [ ! -s "$VAULT_RUNTIME_ENV_FILE" ] && [ "$VAULT_RUNTIME_WAITED" -lt "$VAULT_RUNTIME_WAIT_SECONDS" ]; do
        sleep 1
        VAULT_RUNTIME_WAITED=$((VAULT_RUNTIME_WAITED + 1))
    done

    if [ ! -s "$VAULT_RUNTIME_ENV_FILE" ]; then
        echo "Vault runtime environment file was not created before the startup timeout." >&2
        exit 1
    fi

    set -a
    # shellcheck source=/dev/null
    . "$VAULT_RUNTIME_ENV_FILE"
    set +a
fi

if [ -n "${VAULT_SECRET_PATH:-}" ]; then
    : "${VAULT_ADDR:?VAULT_ADDR is required when VAULT_SECRET_PATH is set}"
    : "${VAULT_ROLE_ID:?VAULT_ROLE_ID is required when VAULT_SECRET_PATH is set}"
    : "${VAULT_SECRET_ID:?VAULT_SECRET_ID is required when VAULT_SECRET_PATH is set}"

    VAULT_LOGIN_PAYLOAD="$(php -r 'echo json_encode(["role_id" => getenv("VAULT_ROLE_ID"), "secret_id" => getenv("VAULT_SECRET_ID")], JSON_THROW_ON_ERROR);')"
    VAULT_TOKEN="$(curl --fail --silent --show-error \
        --request POST \
        --header 'Content-Type: application/json' \
        --data "$VAULT_LOGIN_PAYLOAD" \
        "$VAULT_ADDR/v1/auth/approle/login" \
        | php -r '$response = json_decode(stream_get_contents(STDIN), true, 512, JSON_THROW_ON_ERROR); echo $response["auth"]["client_token"] ?? "";')"

    if [ -z "$VAULT_TOKEN" ]; then
        echo "Vault AppRole authentication did not return a client token." >&2
        exit 1
    fi

    VAULT_RUNTIME_ENVIRONMENT="$(curl --fail --silent --show-error \
        --header "X-Vault-Token: $VAULT_TOKEN" \
        "$VAULT_ADDR/v1/$VAULT_SECRET_PATH" \
        | php -r '$response = json_decode(stream_get_contents(STDIN), true, 512, JSON_THROW_ON_ERROR); $secrets = $response["data"]["data"] ?? null; if (!is_array($secrets)) { exit(1); } foreach ($secrets as $key => $value) { if (!is_string($key) || preg_match("/^[A-Za-z_][A-Za-z0-9_]*$/", $key) !== 1 || !is_scalar($value)) { exit(1); } echo "export {$key}=" . escapeshellarg((string) $value) . PHP_EOL; }')"

    unset VAULT_LOGIN_PAYLOAD VAULT_TOKEN VAULT_ROLE_ID VAULT_SECRET_ID
    set -a
    # shellcheck source=/dev/null
    eval "$VAULT_RUNTIME_ENVIRONMENT"
    unset VAULT_RUNTIME_ENVIRONMENT
    set +a
fi

mkdir -p \
    /app/storage/app \
    /app/storage/framework/cache/data \
    /app/storage/framework/sessions \
    /app/storage/framework/views \
    /app/storage/logs \
    /app/bootstrap/cache \
    /data/caddy \
    /config/caddy

touch /app/storage/logs/laravel.log

if [ "${DB_CONNECTION:-}" = "sqlite" ]; then
    DATABASE_PATH="${DB_DATABASE:-/app/database/database.sqlite}"

    if [ "$DATABASE_PATH" != ":memory:" ]; then
        mkdir -p "$(dirname "$DATABASE_PATH")"
        touch "$DATABASE_PATH"
        chmod 775 "$(dirname "$DATABASE_PATH")"
        chmod 664 "$DATABASE_PATH"
    fi
fi

chmod -R 775 /app/storage /app/bootstrap/cache

exec /usr/bin/supervisord -n -c /etc/supervisor/conf.d/supervisord.conf
