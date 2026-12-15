#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
# All operators and the hourly timer use this lock on the single Docker host.
exec 9>/run/lock/black-whale-hunter-news.lock
flock -w 60 9
case "${1:-}" in
  purge|remove) ;;
  poll|list|approve)
    set -a
    . /etc/black-whale/hunter-news.env
    set +a ;;
  *) exit 2 ;;
esac
docker compose --env-file .env.production -f infrastructure/docker/docker-compose.prod.yml \
  exec -T -e X_BEARER_TOKEN -e TOGASHI_X_ID -e HUNTER_NEWS_APPROVED_UNTIL -e HUNTER_NEWS_CONTACT -e HUNTER_NEWS_NOTICE \
  web node scripts/hunter-news/cli.mjs "$@"
