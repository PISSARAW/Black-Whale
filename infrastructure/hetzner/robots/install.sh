#!/bin/sh
set -eu
cd "$(dirname "$0")"
base=/usr/local/lib/bw-robots
volume=/var/lib/docker/volumes/black-whale_caddy_config/_data/bw-robots
install -d -m 700 "$base" "$volume" "$volume/logs" "$volume/ranges"
install -m 600 report.py refresh.py sitemap.py "$base/"
install -m 600 privacy.caddy "$volume/"
# First installation needs the external lists. Routine deployments use the
# last successful refresh, even during a provider outage.
if [ ! -s "$volume/ranges/official.caddy" ] || [ ! -s "$base/ranges-checked" ] ||
   [ -z "$(find "$base" -name 'asn-*.csv.gz' -size +0c -print -quit)" ]; then
  python3 "$base/refresh.py" --install
fi
test -s "$volume/ranges/official.caddy"
test -n "$(find "$base" -name 'asn-*.csv.gz' -size +0c -print -quit)"
printf '%s\n' '21 3 * * * root /usr/bin/python3 /usr/local/lib/bw-robots/refresh.py' >/etc/cron.d/bw-robots
printf '%s\n' '*/15 * * * * root /usr/bin/python3 /usr/local/lib/bw-robots/sitemap.py' >>/etc/cron.d/bw-robots
chmod 644 /etc/cron.d/bw-robots
