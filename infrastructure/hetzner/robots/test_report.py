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

    def test_incomplete_access_record_does_not_hide_next_hit(self):
        import contextlib
        import io
        import json
        import report
        from unittest.mock import patch
        from datetime import datetime, timezone

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / 'logs').mkdir()
            (root / 'asn-test.csv.gz').write_bytes(gzip.compress(b''))
            (root / 'ranges-checked').write_text('2026-12-18')
            row = dict(ts=10, agent='GPTBot', network='192.0.2.0',
                       status=200, route_hash=route('/ship'))
            (root / 'logs/traffic.json').write_text('{"ts":9,"status":502}\n' + json.dumps(row))
            output = io.StringIO()
            with patch.multiple(report, ROOT=root, BASE=root, views=lambda *_: [],
                                catalogue=lambda: {route('/ship'): '/ship'}), contextlib.redirect_stdout(output):
                report.report(datetime.fromtimestamp(0, timezone.utc), datetime.fromtimestamp(20, timezone.utc))
            result = json.loads(output.getvalue())
            self.assertEqual(result['skipped'], 1)
            self.assertEqual(result['requests'], 1)
            self.assertEqual(result['bot_pages'][0][0][3], '/ship')

    def test_require_masked_log_for_public_domain(self):
        from check_active import check
        fields = {k: {'filter': 'delete'} for k in ('request', 'resp_headers', 'user_id')}
        fields['network'] = dict(filter='ip_mask', ipv4_cidr=24, ipv6_cidr=48)
        fields['route_hash'] = dict(filter='hash')
        log = dict(writer=dict(filename='/config/bw-robots/logs/traffic.json'), encoder=dict(fields=fields))
        names = {'exploreblackwhale.com': ['log0']}
        server = dict(logs=dict(logger_names=names))
        config = dict(logging=dict(logs=dict(log0=log)), apps=dict(http=dict(servers=dict(srv0=server))))
        check(config)
        fields['network']['ipv4_cidr'] = 32
        with self.assertRaises(SystemExit):
            check(config)
        fields['network']['ipv4_cidr'] = 24
        names.clear()
        with self.assertRaises(SystemExit):
            check(config)
