"""Publish a complete public sitemap atomically, retaining the last good copy on failure."""
import fcntl
import os
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

from report import CACHE, fetch_sitemap

NS = '{http://www.sitemaps.org/schemas/sitemap/0.9}'


def publish(xml, target):
    if len(xml) > 50 * 1024 * 1024:
        raise ValueError('Sitemap too large')
    root = ET.fromstring(xml)
    if root.tag != NS + 'urlset' or not 1 <= len(root) <= 50000:
        raise ValueError('Invalid sitemap')
    paths = set()
    for entry in root:
        loc = urlsplit(entry.findtext(NS + 'loc') or '')
        if (entry.tag != NS + 'url' or loc.scheme != 'https' or
                loc.netloc != 'exploreblackwhale.com' or not loc.path.startswith('/')):
            raise ValueError('Unexpected public URL')
        paths.add(loc.path)
    if not {'/', '/ship', '/theories', '/chapters'} <= paths:
        raise ValueError('Missing core routes')
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as tmp:
        path = Path(tmp.name)
        try:
            tmp.write(xml)
            tmp.flush()
            os.fsync(tmp.fileno())
            os.replace(path, target)
        finally:
            path.unlink(missing_ok=True)


def refresh():
    CACHE.parent.mkdir(mode=0o700, exist_ok=True)
    with (CACHE.parent / '.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        publish(fetch_sitemap(), CACHE)


if __name__ == '__main__':
    refresh()
