#!/bin/sh
# The web build needs a 5.5 GiB V8 heap in addition to native bundler memory,
# Docker and the running release. Provide temporary swap on small Linux hosts.
set -eu

swap_file=''
cleanup() {
  [ -n "$swap_file" ] || return 0
  if grep -Fq "$swap_file " /proc/swaps && ! swapoff "$swap_file"; then
    echo "Temporary swap still in use: $swap_file" >&2
    return 1
  fi
  rm -f "$swap_file"
}

if [ -r /proc/meminfo ] && [ "$(id -u)" = 0 ]; then
  total_kib=$(awk '/^(MemTotal|SwapTotal):/ { total += $2 } END { print total }' /proc/meminfo)
  if [ "$total_kib" -lt 10485760 ]; then
    umask 077
    swap_file=$(mktemp /var/tmp/black-whale-build.XXXXXXXX)
    trap cleanup EXIT
    trap 'exit 1' HUP INT TERM
    missing_mib=$(( (10485760 - total_kib + 1023) / 1024 ))
    fallocate -l "${missing_mib}M" "$swap_file"
    mkswap "$swap_file" >/dev/null
    swapon "$swap_file"
  fi
fi

docker compose --env-file "$1" -f "$2" build --pull
