import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from xml.etree.ElementTree import ParseError

import report
from sitemap import publish


class Sitemap(unittest.TestCase):
    def test_snapshot_and_fallback(self):
        xml = ('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
               ''.join('<url><loc>https://exploreblackwhale.com' + path + '</loc></url>'
                       for path in ['/', '/ship', '/theories', '/chapters']) + '</urlset>').encode()
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / 'sitemap.xml'
            publish(xml, target)
            for bad in [xml[:-2], xml.replace(b'/ship', b'/other'),
                        xml.replace(b'exploreblackwhale.com', b'example.org'), b'<html/>']:
                with self.assertRaises((ParseError, ValueError)):
                    publish(bad, target)
                self.assertEqual(target.read_bytes(), xml)
            with patch.object(report, 'CACHE', target), patch.object(report, 'fetch_sitemap', return_value=xml) as fetch:
                self.assertEqual(report.catalogue()[report.route('/ship')], '/ship')
                fetch.assert_not_called()
                os.utime(target, (1, 1))
                report.catalogue()
                fetch.assert_called_once()
                target.unlink()
                report.catalogue()
                self.assertEqual(fetch.call_count, 2)
