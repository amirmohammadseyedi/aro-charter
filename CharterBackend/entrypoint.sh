#!/bin/sh
set -e

echo "[entrypoint] running migrations..."
if ! python manage.py migrate --noinput; then
  echo "[entrypoint] migrate failed — check logs above"
  exit 1
fi

python manage.py makemigrations --check --dry-run 2>&1 | while read -r line; do
  echo "[entrypoint] $line"
done

GUNICORN_ARGS="--bind 0.0.0.0:8082 --access-logfile - --error-logfile - --capture-output --enable-stdio-inheritance --log-level info"

echo "[entrypoint] DJANGO_DEV=$DJANGO_DEV DJANGO_LOG_LEVEL=$DJANGO_LOG_LEVEL"

if [ "$DJANGO_DEV" = "1" ]; then
  echo "[entrypoint] starting gunicorn (dev, reload)"
  exec gunicorn CharterBackend.wsgi:application \
    $GUNICORN_ARGS \
    --workers 1 \
    --reload
fi

echo "[entrypoint] starting gunicorn (prod)"
exec gunicorn CharterBackend.wsgi:application \
  $GUNICORN_ARGS \
  --workers 2
