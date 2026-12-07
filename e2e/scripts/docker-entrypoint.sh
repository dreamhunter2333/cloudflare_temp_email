#!/usr/bin/env bash
set -euo pipefail

case "${PLAYWRIGHT_PROJECT:-*}" in
  api)
    export FRONTEND_URL= FRONTEND_URL_ENV_OFF= SMTP_PROXY_TLS_HOST=
    ;;
  browser)
    export WORKER_URL_SUBDOMAIN= WORKER_GZIP_URL= \
      WORKER_URL_SEND_MAIL_DOMAIN= WORKER_URL_SITE_PASSWORD= SMTP_PROXY_TLS_HOST=
    ;;
  telegram)
    export WORKER_URL_SUBDOMAIN= WORKER_GZIP_URL= \
      WORKER_URL_SEND_MAIL_DOMAIN= WORKER_URL_SITE_PASSWORD= \
      FRONTEND_URL_ENV_OFF= SMTP_PROXY_TLS_HOST=
    ;;
  webhook)
    export WORKER_URL_SUBDOMAIN= WORKER_URL_ENV_OFF= WORKER_GZIP_URL= \
      WORKER_URL_SEND_MAIL_DOMAIN= WORKER_URL_SITE_PASSWORD= \
      FRONTEND_URL_ENV_OFF= SMTP_PROXY_TLS_HOST=
    ;;
  smtp-proxy)
    export WORKER_URL_SUBDOMAIN= WORKER_URL_ENV_OFF= WORKER_GZIP_URL= \
      WORKER_URL_SEND_MAIL_DOMAIN= WORKER_URL_SITE_PASSWORD= \
      FRONTEND_URL= FRONTEND_URL_ENV_OFF=
    ;;
esac

echo "==> Waiting for worker at $WORKER_URL ..."
for i in $(seq 1 60); do
  if curl -sf "$WORKER_URL/health_check" > /dev/null 2>&1; then
    echo "    Worker ready after ${i}s"
    break
  fi
  if [ "$i" -eq 60 ]; then
    echo "ERROR: Worker not ready after 60s"
    exit 1
  fi
  sleep 1
done

if [ -n "${WORKER_URL_SUBDOMAIN:-}" ]; then
  echo "==> Waiting for subdomain worker at $WORKER_URL_SUBDOMAIN ..."
  for i in $(seq 1 60); do
    if curl -sf "$WORKER_URL_SUBDOMAIN/health_check" > /dev/null 2>&1; then
      echo "    Subdomain worker ready after ${i}s"
      break
    fi
    if [ "$i" -eq 60 ]; then
      echo "ERROR: Subdomain worker not ready after 60s"
      exit 1
    fi
    sleep 1
  done
fi

if [ -n "${WORKER_URL_ENV_OFF:-}" ]; then
  echo "==> Waiting for env-off worker at $WORKER_URL_ENV_OFF ..."
  for i in $(seq 1 60); do
    if curl -sf "$WORKER_URL_ENV_OFF/health_check" > /dev/null 2>&1; then
      echo "    Env-off worker ready after ${i}s"
      break
    fi
    if [ "$i" -eq 60 ]; then
      echo "ERROR: Env-off worker not ready after 60s"
      exit 1
    fi
    sleep 1
  done
fi

if [ -n "${WORKER_GZIP_URL:-}" ]; then
  echo "==> Waiting for worker-gzip at $WORKER_GZIP_URL ..."
  for i in $(seq 1 60); do
    if curl -sf "$WORKER_GZIP_URL/health_check" > /dev/null 2>&1; then
      echo "    Worker-gzip ready after ${i}s"
      break
    fi
    if [ "$i" -eq 60 ]; then
      echo "ERROR: Worker-gzip not ready after 60s"
      exit 1
    fi
    sleep 1
  done
fi

if [ -n "${WORKER_URL_SITE_PASSWORD:-}" ]; then
  echo "==> Waiting for site-password worker at $WORKER_URL_SITE_PASSWORD ..."
  for i in $(seq 1 60); do
    if curl --connect-timeout 5 --max-time 10 -sf -H "x-custom-auth: e2e-site-pass" "$WORKER_URL_SITE_PASSWORD/health_check" > /dev/null 2>&1; then
      echo "    Site-password worker ready after ${i}s"
      break
    fi
    if [ "$i" -eq 60 ]; then
      echo "ERROR: Site-password worker not ready after 60s"
      exit 1
    fi
    sleep 1
  done
fi

if [ -n "${FRONTEND_URL:-}" ]; then
  echo "==> Waiting for frontend at $FRONTEND_URL ..."
  for i in $(seq 1 60); do
    if curl -skf "$FRONTEND_URL" > /dev/null 2>&1; then
      echo "    Frontend ready after ${i}s"
      break
    fi
    if [ "$i" -eq 60 ]; then
      echo "ERROR: Frontend not ready after 60s"
      exit 1
    fi
    sleep 1
  done
fi

if [ -n "${FRONTEND_URL_ENV_OFF:-}" ]; then
  echo "==> Waiting for env-off frontend at $FRONTEND_URL_ENV_OFF ..."
  for i in $(seq 1 60); do
    if curl --connect-timeout 5 --max-time 10 -skf "$FRONTEND_URL_ENV_OFF" > /dev/null 2>&1; then
      echo "    Env-off frontend ready after ${i}s"
      break
    fi
    if [ "$i" -eq 60 ]; then
      echo "ERROR: Env-off frontend not ready after 60s"
      exit 1
    fi
    sleep 1
  done
fi

if [ -n "${SMTP_PROXY_TLS_HOST:-}" ]; then
  echo "==> Waiting for smtp-proxy-tls SMTP on $SMTP_PROXY_TLS_HOST:$SMTP_PROXY_TLS_SMTP_PORT ..."
  for i in $(seq 1 30); do
    if timeout 5 bash -c 'true > /dev/tcp/"$1"/"$2"' _ "$SMTP_PROXY_TLS_HOST" "$SMTP_PROXY_TLS_SMTP_PORT" 2>/dev/null; then
      echo "    smtp-proxy-tls SMTP ready after ${i}s"
      break
    fi
    if [ "$i" -eq 30 ]; then
      echo "WARNING: smtp-proxy-tls SMTP not ready after 30s, continuing anyway"
    fi
    sleep 1
  done
fi

echo "==> Initializing database"
curl -sf -X POST "$WORKER_URL/admin/db_initialize" > /dev/null
curl -sf -X POST "$WORKER_URL/admin/db_migration" > /dev/null
echo "    Database initialized"

if [ -n "${WORKER_URL_SUBDOMAIN:-}" ]; then
  echo "==> Initializing subdomain worker database"
  curl -sf -X POST "$WORKER_URL_SUBDOMAIN/admin/db_initialize" > /dev/null
  curl -sf -X POST "$WORKER_URL_SUBDOMAIN/admin/db_migration" > /dev/null
  echo "    Subdomain worker database initialized"
fi

if [ -n "${WORKER_URL_ENV_OFF:-}" ]; then
  echo "==> Initializing env-off worker database"
  curl -sf -X POST "$WORKER_URL_ENV_OFF/admin/db_initialize" > /dev/null
  curl -sf -X POST "$WORKER_URL_ENV_OFF/admin/db_migration" > /dev/null
  echo "    Env-off database initialized"
fi

if [ -n "${WORKER_GZIP_URL:-}" ]; then
  echo "==> Initializing gzip worker database"
  curl -sf -X POST "$WORKER_GZIP_URL/admin/db_initialize" > /dev/null
  curl -sf -X POST "$WORKER_GZIP_URL/admin/db_migration" > /dev/null
  echo "    Gzip worker database initialized"
fi

if [ -n "${WORKER_URL_SITE_PASSWORD:-}" ]; then
  echo "==> Initializing site-password worker database"
  curl --connect-timeout 5 --max-time 10 -sf -H "x-custom-auth: e2e-site-pass" -H "x-admin-auth: e2e-admin-pass" -X POST "$WORKER_URL_SITE_PASSWORD/admin/db_initialize" > /dev/null
  curl --connect-timeout 5 --max-time 10 -sf -H "x-custom-auth: e2e-site-pass" -H "x-admin-auth: e2e-admin-pass" -X POST "$WORKER_URL_SITE_PASSWORD/admin/db_migration" > /dev/null
  echo "    Site-password worker database initialized"
fi

echo "==> Running Playwright tests"
if [ "${RUN_UNIT_TESTS:-true}" = true ]; then
  npm run test:unit
fi
exec npx playwright test "$@"
