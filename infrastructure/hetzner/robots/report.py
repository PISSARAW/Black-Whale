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

BASE = Path('/usr/local/lib/bw-robots')
ROOT = Path('/var/lib/docker/volumes/black-whale_caddy_config/_data/bw-robots')
UTC = timezone.utc

def route(path):
    return hashlib.sha256(path.encode()).hexdigest()[:8]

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
                except ValueError:
                    skipped += 1
                    continue
                if not start.timestamp()-12 <= row['ts'] < end.timestamp():
                    continue
                mask = 48 if ':' in row['network'] else 24
                network = ipaddress.ip_network(f"{row['network']}/{mask}", strict=True)
                ts = row['ts'] + row.get('duration',0)
                hit = (ts, network, *evidence(row))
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
    networks = {h[1] for h in hits if h[2:] != ('Unknown','non identifié')}
    networks.update(h[1] for _,_,found in candidates for h in found)
    names = operators(networks,db) if networks else {}
    def label(hit):
        _,net,agent,proof = hit
        return agent,proof,names.get((net.version,int(net.network_address)), 'ASN indéterminé')
    bots = collections.Counter(label(h) for h in hits if h[2:] != ('Unknown','non identifié'))
    linked = collections.Counter((country,path,*label(found[0])) for country,path,found in candidates if len(found)==1)
    print(json.dumps(dict(source='DB-IP Lite https://db-ip.com/ '+db.name,
        ranges_checked=(BASE/'ranges-checked').read_text().strip(), skipped=skipped,
        requests=len(hits), pageviews=len(matches), unmatched=sum(not f for _,_,f in candidates),
        ambiguous=sum(len(f)>1 for _,_,f in candidates), signals=bots.most_common(),
        possible_matches=linked.most_common()),ensure_ascii=False))

if __name__ == '__main__':
    report(*(datetime.fromisoformat(arg) for arg in sys.argv[1:]))
