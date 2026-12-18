import gzip
import ipaddress
import tempfile
import unittest
from pathlib import Path
from report import evidence, operators, route


class Attribution(unittest.TestCase):
    def test_signature_is_not_proof(self):
        self.assertEqual(evidence({'agent': 'GPTBot'})[1], 'signature seule')
        self.assertIn('discordance', evidence({'agent': 'GPTBot', 'range_Bingbot': 'yes'})[1])
        self.assertEqual(evidence({'agent': 'Bingbot', 'range_Bingbot': 'yes'})[1],
                         'signature + plage officielle')

    def test_caddy_hash(self):
        self.assertEqual(route('/ship'), '54217e11')

    def test_only_complete_networks(self):
        with tempfile.TemporaryDirectory() as tmp:
            db = Path(tmp) / 'data.gz'
            db.write_bytes(gzip.compress(b'192.0.2.0,192.0.2.127,1,partial\n'
                                         b'2001:db8::,2001:db8:0:ffff:ffff:ffff:ffff:ffff,2,full\n'))
            nets = [ipaddress.ip_network(n) for n in ('192.0.2.0/24', '2001:db8::/48')]
            self.assertEqual(list(operators(nets, db).values()), ['AS2 full'])

    def test_public_pages_and_sources(self):
        from report import public_routes, index_routes, pages_by_bot
        xml = b'''<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"><url>
        <loc>https://exploreblackwhale.com/events/example?ignored=1</loc>
        <xhtml:link href="https://exploreblackwhale.com/fr/events/example"/>
        <xhtml:link href="https://example.org/private"/></url></urlset>'''
        paths = public_routes(xml)
        self.assertIn('/fr/events/example/source.md', paths)
        self.assertNotIn('/private', paths)
        index = index_routes(paths)
        key = route('/events/example')
        self.assertEqual(index[key], '/events/example')
        hit = (0, None, 'Googlebot', 'verified', key, 200)
        hits = [hit,hit,(*hit[:5],404),(*hit[:4],'unknown',200),
                (0,None,'Unknown','non identifié',key,200)]
        counts = dict(pages_by_bot(hits,index,lambda h: h[2:4]+('AS-test',)))
        self.assertEqual(sum(counts.values()),4)
        self.assertEqual(counts['Googlebot','verified','AS-test','/events/example',200],2)
        index[key] = None
        self.assertEqual(pages_by_bot([hit],index,lambda h: h[2:4])[0][0][-2],
                         '[empreinte ambiguë]')
