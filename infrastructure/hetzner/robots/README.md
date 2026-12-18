# Public crawler signals

Production deploys install the tracking files before migrations and validate the
Caddyfile with the production volume. The first install needs network access.
Later deploys reuse the saved ranges and ASN data. The daily cron refreshes both.
After reload, check_active.py checks the public hostname, log file and masking.
For a manual repair, run `sh infrastructure/hetzner/robots/install.sh` as root
on the production host, then validate, reload and check as in deploy.sh.
Incomplete access records are counted under `skipped` in the report.

The cron job refreshes official address lists daily and downloads the new
monthly [DB-IP Lite](https://db-ip.com/db/download/ip-to-asn-lite) CSV locally
([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). No visitor address
is submitted to a lookup service. The source URLs are in refresh.py.

Run `python3 /usr/local/lib/bw-robots/report.py START END` with UTC ISO timestamps.
Use the same half-open interval as Umami. These are HTTP requests, including
repeated fetches and redirects. A matching signature and published source range
are stronger evidence than a self-reported name. An ASN identifies a network,
not its tenants. Report DB-IP as the data source.

Caddy tests the TCP peer against published ranges before masking it. The private
rotating log drops all request and response headers and the request object.
It keeps a fixed agent class, matching range labels, a /24 or /48 network,
a short hash of the URL path without query, timing and response metadata.
Rotation occurs daily or at 8 MiB, with up to four archives and a three-day
archive expiry at rotation. Path hashes are for matching, not secrecy.
Only a unique 200 response on the same path finishing between 10 seconds before
and one second after a page view is reported as a possible match. Cached pages,
locale normalization, hash collisions and simultaneous visits limit attribution.
Do not publish individual network data or equate HTTP counts with Umami visits.

Each bot_pages entry lists [agent, evidence, ASN, public path, HTTP status]
and a request count. Group by status to distinguish served content from redirects
and errors. Use the live sitemap, its alternates and public source endpoints.
Unresolved or conflicting short hashes stay unassigned. If catalogue_error is
set, the crawler totals are still available but the page mapping is incomplete.
