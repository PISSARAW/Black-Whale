"""Refresh local DB-IP Lite data and official crawler prefixes. No visitor data sent."""
import datetime as dt
import gzip
import ipaddress
import json
import os
from pathlib import Path
import subprocess
import sys
import urllib.request

ROOT = Path('/var/lib/docker/volumes/black-whale_caddy_config/_data/bw-robots')
BASE = Path('/usr/local/lib/bw-robots')
SOURCES = {
    'GPTBot': 'https://openai.com/gptbot.json',
    'OAI-SearchBot': 'https://openai.com/searchbot.json',
    'ChatGPT-User': 'https://openai.com/chatgpt-user.json',
    'Googlebot': 'https://developers.google.com/static/search/apis/ipranges/googlebot.json',
    'Bingbot': 'https://www.bing.com/toolbox/bingbot.json',
    'PerplexityBot': 'https://www.perplexity.com/perplexitybot.json',
    'Perplexity-User': 'https://www.perplexity.com/perplexity-user.json',
}

def fetch(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        if not r.url.startswith('https://'):
            raise ValueError('insecure redirect')
        return r.read(32000000)

def refresh():
    os.umask(0o077)
    today = dt.date.today()
    for date in (today, today.replace(day=1) - dt.timedelta(days=1)):
        target = BASE / f'asn-{date:%Y-%m}.csv.gz'
        if target.exists():
            break
        try:
            blob = subprocess.check_output(['curl','-fsSL','--proto','=https','--max-time','90',f'https://download.db-ip.com/free/dbip-asn-lite-{date:%Y-%m}.csv.gz'])
            if gzip.decompress(blob).count(b'\n') < 100000:
                raise ValueError('empty ASN database')
            target.with_suffix('.tmp').write_bytes(blob)
            target.with_suffix('.tmp').replace(target)
            break
        except Exception as exc:
            print('ASN refresh failed', type(exc).__name__)
    for old in sorted(BASE.glob('asn-*.csv.gz'))[:-2]:
        old.unlink()
    lines = []
    for label, url in SOURCES.items():
        nets = [ipaddress.ip_network(row.get('ipv4Prefix') or row.get('ipv6Prefix'))
                for row in json.loads(fetch(url))['prefixes']]
        if not 0 < len(nets) < 10000 or any(n.prefixlen < 8 for n in nets):
            raise ValueError(label)
        lines += ['@bw' + label + ' remote_ip ' + ' '.join(map(str, nets)),
                  f'log_append @bw{label} range_{label} yes']
    data = '\n'.join(lines) + '\n'
    path = ROOT / 'ranges/official.caddy'
    old = path.read_text() if path.exists() else ''
    if data != old:
        tmp = path.with_suffix('.tmp')
        tmp.write_text(data)
        tmp.replace(path)
        try:
            if '--install' not in sys.argv:
                config = Path('/opt/black-whale/infrastructure/docker/Caddyfile').read_bytes()
                for action in ('validate', 'reload'):
                    subprocess.run(['docker','exec','-i','black-whale-caddy-1','caddy',action,
                                    '--config','-','--adapter','caddyfile'],input=config,check=True)
        except Exception:
            tmp.write_text(old)
            tmp.replace(path)
            raise
    (BASE / 'ranges-checked').write_text(today.isoformat())

if __name__ == '__main__':
    refresh()
