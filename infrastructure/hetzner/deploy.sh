#!/bin/sh
set -eu

project_dir="$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)"
compose_file="$project_dir/infrastructure/docker/docker-compose.prod.yml"
env_file="${1:-$project_dir/.env.production}"
# One line per successful deploy, oldest first: the tag and when it went live.
# rollback.sh reads it backwards. It lives outside the repo tree's tracked
# files because it describes this host, not the code.
history_file="$project_dir/.deploy-history"
# Keep the live release and two known-good rollback targets. Override this on a
# larger host when retaining more local releases is worth the disk space.
retain_releases="${BLACK_WHALE_RETAIN_RELEASES:-3}"

if [ ! -f "$env_file" ]; then
  echo "Missing production environment file: $env_file" >&2
  echo "Copy .env.production.example and replace every placeholder." >&2
  exit 1
fi

if grep -q 'replace-with-' "$env_file"; then
  echo "Refusing to deploy with placeholder secrets in $env_file" >&2
  exit 1
fi

# The images are named after the commit they were built from. Without it every
# build overwrote the same untagged image, so the previous release stopped
# existing the moment the new one was built — the only way back was a checkout
# and a rebuild, which is not a rollback, it is a second deploy under pressure.
if ! IMAGE_TAG="$(git -C "$project_dir" rev-parse --short=12 HEAD 2>/dev/null)"; then
  echo "Not a git checkout: cannot tag the images with the commit they contain." >&2
  exit 1
fi
if [ -n "$(git -C "$project_dir" status --porcelain 2>/dev/null)" ]; then
  echo "Refusing to deploy: the checkout has uncommitted changes, so the tag" >&2
  echo "$IMAGE_TAG would not describe what is in the image." >&2
  exit 1
fi
export IMAGE_TAG

case "$retain_releases" in
  ''|*[!0-9]*|0)
    echo "BLACK_WHALE_RETAIN_RELEASES must be a positive integer." >&2
    exit 1
    ;;
esac

compose() {
  IMAGE_TAG="$IMAGE_TAG" docker compose --env-file "$env_file" -f "$compose_file" "$@"
}

check_clash_cutover() (
  previous_web="$(compose ps -aq web)"
  [ -n "$previous_web" ] || exit 0
  mounted="$(docker inspect --format '{{range .Mounts}}{{println .Destination}}{{end}}' "$previous_web")"
  if printf '%s\n' "$mounted" | grep -Fxq /var/lib/black-whale; then exit 0; fi

  old_data="$(docker inspect --format '{{range .Config.Env}}{{println .}}{{end}}' "$previous_web" |
    sed -n 's/^CLASH_DATA_DIR=//p')"
  working_dir="$(docker inspect --format '{{.Config.WorkingDir}}' "$previous_web")"
  case "$old_data" in
    /*) ;;
    *) old_data="${working_dir:-/app}/${old_data:-.clash-data}" ;;
  esac
  umask 077
  scratch="$(mktemp -d)"
  trap 'rm -rf "$scratch"' EXIT
  if ! docker cp "$previous_web:${old_data%/}/." "$scratch" 2>"$scratch/copy-error"; then
    if grep -Fq 'Could not find the file' "$scratch/copy-error"; then exit 0; fi
    echo 'Unable to inspect the previous Clash state. The web service was left in place.' >&2
    exit 1
  fi

  set --
  for file in seasons.json competition.json; do
    if [ -f "$scratch/$file" ]; then set -- "$@" "$file"; fi
  done
  [ "$#" -gt 0 ] || exit 0
  previous_hashes="$(cd "$scratch" && sha256sum "$@")"
  previous_status="$(docker inspect --format '{{.State.Status}}' "$previous_web")"
  if [ "$previous_status" = exited ] &&
    restored_hashes="$(compose run --rm --no-deps -T --entrypoint sh web -ec \
      'cd "$CLASH_DATA_DIR" && sha256sum "$@"' sh "$@")" &&
    [ "$previous_hashes" = "$restored_hashes" ]; then
    exit 0
  fi

  echo 'Legacy Clash data has not been verified on the new volume. The web service was left in place.' >&2
  echo 'Follow the first-upgrade procedure in infrastructure/hetzner/README.md before a web replacement.' >&2
  exit 1
)

prune_old_release_images() {
  # Failed builds are not in the history, so also retain the tag currently
  # being deployed. A running image cannot be removed by `docker image rm`;
  # failures are warnings so cleanup can never take the live site down.
  keep_tags="$IMAGE_TAG"
  if [ -f "$history_file" ]; then
    history_tags="$(tail -n "$retain_releases" "$history_file" | awk '{print $1}')"
    keep_tags="$keep_tags $history_tags"
  fi

  for repository in web admin migrate backup greed-island; do
    docker image ls "black-whale/$repository" --format '{{.Repository}}:{{.Tag}}' |
      while IFS= read -r image; do
        [ -n "$image" ] || continue
        tag="${image##*:}"
        [ "$tag" != '<none>' ] || continue
        case " $keep_tags " in
          *" $tag "*) continue ;;
        esac
        if ! docker image rm "$image"; then
          echo "Warning: could not remove old release image $image." >&2
        fi
      done
  done
}

reclaim_build_space() {
  # BuildKit cache is useful on a workstation but unbounded on this dedicated
  # deploy host. Release images provide rollback; the cache only saves time.
  docker builder prune --all --force
  docker image prune --force
}

echo "Deploying $IMAGE_TAG"
chmod 600 "$env_file"
compose config --quiet
# Initialize the named volume on a fresh host without starting the proxy.
if ! docker volume inspect black-whale_caddy_config >/dev/null 2>&1; then
  compose run --rm --no-deps --entrypoint true caddy
fi
sh "$project_dir/infrastructure/hetzner/robots/install.sh"
compose run --rm --no-deps -T --entrypoint caddy caddy validate --config - --adapter caddyfile < "$project_dir/infrastructure/docker/Caddyfile"
prune_old_release_images
reclaim_build_space
IMAGE_TAG="$IMAGE_TAG" sh "$project_dir/infrastructure/hetzner/build-images.sh" "$env_file" "$compose_file"
check_clash_cutover
# A full four-image build can fill the host before the migration container gets
# its first writable layer. The final tagged images are kept; only build cache
# and dangling intermediates are reclaimed here.
reclaim_build_space

# Retire a pre-publication web before its first guarded backfill. Guarded web
# images can stay up while building, and return 503 for canon while SQL changes.
web_container="$(compose ps -q web)"
if [ -n "$web_container" ] && [ "$(docker inspect --format '{{ index .Config.Labels "org.black-whale.canon-publication" }}' "$web_container")" != 1 ]; then
  compose stop web
fi

if ! compose run --rm migrate; then
  echo "Canon publication failed. Check the compiler output and retry, or republish the last release with rollback.sh." >&2
  exit 1
fi

compose up -d --remove-orphans
# Caddy reads its mounted file at startup; an unchanged proxy container is
# otherwise left serving the old routes after an application deployment. Feed
# the host file through stdin because Git can replace a file bind mount’s inode.
compose exec -T caddy caddy reload --config - --adapter caddyfile < "$project_dir/infrastructure/docker/Caddyfile"
compose exec -T caddy wget -qO- http://127.0.0.1:2019/config/ |
  python3 "$project_dir/infrastructure/hetzner/robots/check_active.py"
python3 "$project_dir/infrastructure/hetzner/robots/sitemap.py" ||
  echo "Warning: sitemap refresh failed, retaining the last valid copy until the next retry." >&2
compose ps

# Discovery submission is deliberately after the healthy stack is live. The
# key is public by design; if it is unset, search submission remains a manual
# Webmaster Tools step and never blocks a deploy.
indexnow_key="$(sed -n 's/^INDEXNOW_KEY=//p' "$env_file" | tail -n 1)"
domain="$(sed -n 's/^DOMAIN=//p' "$env_file" | tail -n 1)"
if [ -n "$indexnow_key" ] && [ -n "$domain" ]; then
  indexnow_since="1970-01-01"
  if [ -f "$history_file" ]; then
    indexnow_since="$(tail -n 1 "$history_file" | awk '{print substr($2,1,10)}')"
  fi
  if ! compose exec -T -e INDEXNOW_SINCE="$indexnow_since" -e SITE_URL="https://$domain" \
    web node scripts/submit-indexnow.mjs; then
    echo "Warning: IndexNow submission failed; the deployed site remains healthy." >&2
  fi
fi

# Recorded only once the stack is actually up, so a failed deploy never becomes
# a rollback target.
printf '%s %s\n' "$IMAGE_TAG" "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" >>"$history_file"
prune_old_release_images
reclaim_build_space
echo "Deployed $IMAGE_TAG. To undo: infrastructure/hetzner/rollback.sh"
