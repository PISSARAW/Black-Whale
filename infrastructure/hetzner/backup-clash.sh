#!/bin/sh
set -eu
umask 077

if [ "$#" -ne 3 ]; then
  echo "Usage: $0 STOPPED_WEB_CONTAINER CLASH_DATA_DIR OUTPUT.tar" >&2
  exit 2
fi

container="$1"
source_dir="$2"
destination="$3"

container_state() {
  docker inspect --format '{{.State.Status}} {{.State.StartedAt}}' "$container"
}

case "$source_dir" in
  /) echo 'Specify the Clash state directory, not the container root.' >&2; exit 2 ;;
  /*) ;;
  *) echo 'CLASH_DATA_DIR must be an absolute container path.' >&2; exit 2 ;;
esac
state="$(container_state)"
case "$state" in
  'exited '*) ;;
  *) echo 'Stop the single web coordinator before taking a Clash backup.' >&2; exit 1 ;;
esac
if [ -e "$destination" ] || [ -L "$destination" ]; then
  echo 'The destination already exists. Choose a new backup path.' >&2
  exit 1
fi

staging="$(mktemp -d "$(dirname "$destination")/.clash-backup.XXXXXXXX")"
trap 'rm -rf "$staging"' EXIT
trap 'exit 1' HUP INT TERM
mkdir "$staging/state"
docker cp "$container:${source_dir%/}/." "$staging/state"
if [ "$(container_state)" != "$state" ]; then
  echo 'The web coordinator restarted during capture. Take a new backup.' >&2
  exit 1
fi

if [ ! -f "$staging/state/seasons.json" ] || [ -L "$staging/state/seasons.json" ]; then
  echo 'No regular seasons.json was found. Check the source path and any previous backup.' >&2
  exit 1
fi
set -- seasons.json
if [ -e "$staging/state/competition.json" ] || [ -L "$staging/state/competition.json" ]; then
  if [ ! -f "$staging/state/competition.json" ] || [ -L "$staging/state/competition.json" ]; then
    echo 'competition.json must be a regular file.' >&2
    exit 1
  fi
  set -- "$@" competition.json
fi
# Keep the archive portable between a macOS operator and the Alpine container.
COPYFILE_DISABLE=1 tar -cf "$staging/backup.tar" -C "$staging/state" "$@"
ln "$staging/backup.tar" "$destination"
echo "Clash backup created: $destination"
