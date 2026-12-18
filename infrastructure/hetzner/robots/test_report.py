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
