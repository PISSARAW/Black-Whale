# Clash backups and restoration

The web coordinator stores profiles, Elo and competition history in the `clash_data`
volume. Plan a maintenance window to capture both files with one stopped writer.
Stopping web interrupts active matches. Recovery records the interrupted match
without a winner. Back up Clash separately from PostgreSQL, including before a
deployment that could affect its data, and retain an encrypted copy off the server.

On the Hetzner host, use the same Compose project and environment as the deployed
stack. Keep deployments paused while taking the backup. Put the archive in a
private directory outside the checkout.

```sh
compose() {
  docker compose --env-file .env.production -f infrastructure/docker/docker-compose.prod.yml "$@"
}
web_container="$(compose ps -q web)"
compose stop web
sh infrastructure/hetzner/backup-clash.sh "$web_container" \
  /var/lib/black-whale/state/clash /path/to/private-backups/clash-YYYYMMDD.tar
compose start web
```

For the first upgrade from the previous Compose configuration, take that backup
**before replacing the old web container**. Use its configured absolute data
path, usually `/app/.clash-data`. Leave the old web stopped between capture and
import so no newer results can be written to its container. If no file is
found, verify the old path and confirm whether the installation had persisted
data before replacing it.

To restore to a fresh Clash volume, keep its web service stopped. Build or select
the updated web image first, then run the importer with that image as the regular
`node` user. The importer refuses an existing state directory, so an incident on
an existing volume calls for preserving that volume and selecting a fresh one.

```sh
compose run --rm --no-deps -T --entrypoint /usr/local/bin/restore-clash web \
  < /path/to/private-backups/clash-YYYYMMDD.tar
```

For the first upgrade with legacy data, run this import before starting the
updated web service on the volume. The deploy script checks any files still held
by the previous unmounted web container against the restored copies and requires
that previous container to be stopped before replacing it.

The archive contains `seasons.json` and, once competition state exists,
`competition.json`. The importer checks the archive and file headers before
publishing the directory. Clash validates the full records when it loads them.
In an isolated Compose project, restore a test backup and verify a known profile,
its series and Elo, then restart and verify the same result is counted once.
The CI Clash state recovery tests exercise the importer and both sides of the
Elo write, including the month boundary. The PostgreSQL restore drill runs separately.
