"""Aggregate Caddy signals and candidate Umami matches. Never print addresses."""
import bisect
import collections
import csv
from datetime import datetime, timezone
import gzip
import hashlib
import ipaddress
import json
from pathlib import Path
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

BASE = Path('/usr/local/lib/bw-robots')
ROOT = Path('/var/lib/docker/volumes/black-whale_caddy_config/_data/bw-robots')
UTC = timezone.utc

def route(path):
    return hashlib.sha256(path.encode()).hexdigest()[:8]

def public_routes(xml):
    # Only resolve hashes against published URLs. Never log the original request URI.
    paths = {'/', '/robots.txt', '/sitemap.xml', '/sitemap-video.xml', '/llms.txt', '/llms-full.txt'}
    root = ET.fromstring(xml)
    if not root.tag.endswith('urlset'):
        raise ValueError('unexpected sitemap')
    for item in root:
        for node in item:
            if node.tag == '{http://www.sitemaps.org/schemas/sitemap/0.9}loc':
                url = node.text
            elif node.tag == '{http://www.w3.org/1999/xhtml}link':
                url = node.get('href')
            else:
                continue
            parts = urlsplit(url or '')
            if parts.netloc == 'exploreblackwhale.com' and parts.path.startswith('/'):
                paths.add(parts.path)
    # Public machine-readable versions are not all listed in the sitemap.
    for path in list(paths):
        if any(f'/{section}/' in path for section in ('events','cinema','theories')):
            paths.add(path.rstrip('/') + '/source.md')
    for locale in ('','/fr','/ar','/pt-br','/es','/zh','/ja','/de','/id','/it','/ko','/pl','/ru'):
        for suffix in ('/recap','/llms.txt','/llms-full.txt','/theories/graph.jsonld',
                       '/theories/answers.json','/theories/feed.xml','/theories/sources.md',
                       '/theories/catalog.json','/cite/answers.md','/cite/answers.json',
                       '/cinema.rss','/site.webmanifest'):
            paths.add(locale + suffix)
    return paths

def index_routes(paths):
    index = {}
    for path in paths:
        for variant in {path, path.rstrip('/') + '/'}:
            key = route(variant)
            if index.setdefault(key, path) != path:
                index[key] = None
    return index

CACHE = ROOT.parent / 'public-sitemap' / 'sitemap.xml'

def fetch_sitemap():
    # Get the live sitemap over loopback without creating a public crawler hit.
    xml = subprocess.check_output(['docker','exec','black-whale-web-1','node','-e',
        "fetch('http://127.0.0.1:3000/sitemap.xml').then(async r=>{"
        "if(!r.ok)throw Error('sitemap');process.stdout.write(await r.text())})"],timeout=25)
    return xml

def catalogue():
    # Use the same validated snapshot as Caddy, without depending on SSR.
    try:
        if time.time() - CACHE.stat().st_mtime < 3600:
            return index_routes(public_routes(CACHE.read_bytes()))
    except (OSError, ET.ParseError, ValueError):
        pass
    return index_routes(public_routes(fetch_sitemap()))

def pages_by_bot(hits, index, label):
    pages = collections.Counter()
    for hit in hits:
        _, _, agent, proof, key, status = hit
        if (agent, proof) == ('Unknown', 'non identifié'):
            continue
        path = index.get(key, '[hors catalogue]') or '[empreinte ambiguë]'
        pages[(*label(hit), path, status)] += 1
    return pages.most_common()

def operators(networks, database):
    # Only use a mapping if a single DB-IP range covers the entire masked prefix.
    starts = {4: [], 6: []}
    answer = {}
    for net in networks:
        starts[net.version].append(int(net.network_address))
    for addresses in starts.values():
        addresses.sort()
    with gzip.open(database, 'rt') as f:
        for first, last, asn, name in csv.reader(f):
            v = 6 if ':' in first else 4
            if not starts[v]:
                continue
            lo, hi = int(ipaddress.ip_address(first)), int(ipaddress.ip_address(last))
            idx = bisect.bisect_left(starts[v], lo)
            size = 1 << (80 if v == 6 else 8)
            while idx < len(starts[v]) and starts[v][idx] + size - 1 <= hi:
                answer[v, starts[v][idx]] = f'AS{asn} {name[:90]}'
                idx += 1
    return answer

def evidence(row):
    agent = row['agent']
    ranges = sorted(k[6:] for k in row if k.startswith('range_') and row[k] == 'yes')
    if agent in ranges:
        return agent, 'signature + plage officielle'
    if ranges:
        return agent, 'plage seule ou discordance: ' + ', '.join(ranges)
    return agent, 'non identifié' if agent == 'Unknown' else 'signature seule'

def views(start, end):
    sql = f"""BEGIN READ ONLY;
    SELECT json_build_array(extract(epoch from e.created_at),s.country,e.url_path)
    FROM website_event e JOIN website w USING(website_id) JOIN session s USING(session_id)
    WHERE w.domain='exploreblackwhale.com' AND e.event_type=1
    AND e.created_at>='{start.isoformat()}' AND e.created_at<'{end.isoformat()}';
    ROLLBACK;"""
    rows = subprocess.check_output(['docker','exec','-i','black-whale-umami-db-1','psql',
        '-X','-qAt','-U','umami','-d','umami','-v','ON_ERROR_STOP=1'],input=sql,text=True)
    return [json.loads(line) for line in rows.splitlines()]

def parse_hit(row):
    mask = 48 if ':' in row['network'] else 24
    network = ipaddress.ip_network(f"{row['network']}/{mask}", strict=True)
    ts = row['ts'] + row.get('duration', 0)
    return ts, network, *evidence(row), row['route_hash'], row['status']


def report(start, end):
    assert start.tzinfo and end.tzinfo and start < end
    files = sorted((ROOT/'logs').glob('traffic*.json*'))
    if not files:
        raise RuntimeError('No Caddy data')
    hits = []
    by_path = collections.defaultdict(list)
    skipped = 0
    for file in files:
        with (gzip.open if file.suffix == '.gz' else open)(file,'rt') as f:
            for line in f:
                try:
                    row = json.loads(line)
                    if not start.timestamp()-12 <= row['ts'] < end.timestamp():
                        continue
                    hit = parse_hit(row)
                except (KeyError, TypeError, ValueError):
                    # Some early Caddy errors bypass the log_append handlers.
                    skipped += 1
                    continue
                if row['ts'] >= start.timestamp():
                    hits.append(hit)
                if row['status'] == 200:
                    by_path[row['route_hash']].append(hit)
    db = sorted(BASE.glob('asn-*.csv.gz'))[-1]
    matches = views(start,end)
    candidates = []
    for ts, country, path in matches:
        urls = {route(path),route(path.rstrip('/')+'/')}
        found = [h for key in urls for h in by_path[key] if -1 <= ts-h[0] <= 10]
        candidates.append((country,path,found))
    networks = {h[1] for h in hits if h[2:4] != ('Unknown','non identifié')}
    networks.update(h[1] for _,_,found in candidates for h in found)
    names = operators(networks,db) if networks else {}
    def label(hit):
        _,net,agent,proof = hit[:4]
        return agent,proof,names.get((net.version,int(net.network_address)), 'ASN indéterminé')
    bots = collections.Counter(label(h) for h in hits if h[2:4] != ('Unknown','non identifié'))
    linked = collections.Counter((country,path,*label(found[0])) for country,path,found in candidates if len(found)==1)
    try:
        index = catalogue() if bots else {}
        catalogue_error = None
    except (OSError, ValueError, ET.ParseError, subprocess.SubprocessError) as exc:
        index, catalogue_error = {}, type(exc).__name__
    print(json.dumps(dict(bot_pages=pages_by_bot(hits, index, label), catalogue_error=catalogue_error,
        source='DB-IP Lite https://db-ip.com/ '+db.name,
        ranges_checked=(BASE/'ranges-checked').read_text().strip(), skipped=skipped,
        requests=len(hits), pageviews=len(matches), unmatched=sum(not f for _,_,f in candidates),
        ambiguous=sum(len(f)>1 for _,_,f in candidates), signals=bots.most_common(),
        possible_matches=linked.most_common()),ensure_ascii=False))

if __name__ == '__main__':
    report(*(datetime.fromisoformat(arg) for arg in sys.argv[1:]))
