"""Source/assembly checks; no browser or third-party Python packages required."""
import importlib.util
import json
from pathlib import Path
import unittest
from html.parser import HTMLParser
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('builder', ROOT/'scripts/build.py')
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)


class Markup(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.ids = []
        self.anchors = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if tag == 'a' and attrs.get('href','').startswith('#'):
            self.anchors.append(attrs['href'][1:])


class BuildTests(unittest.TestCase):
    def config(self):
        return json.loads((ROOT/'site.config.json').read_text())

    def check_markup(self, html):
        m = Markup(html)
        self.assertEqual(len(m.ids), len(set(m.ids)), 'Duplicate DOM IDs')
        self.assertEqual(set(m.anchors) - set(m.ids), set(), 'Broken internal links')

    def test_generated_files_current(self):
        for path, contents in builder.assemble().items():
            self.assertEqual((ROOT/path).read_text(), contents, f'{path} is stale')
        self.check_markup(builder.assemble()['index.html'])

    def test_search_discovery(self):
        home = 'https://rahul-gembali.vercel.app/'
        head = builder.assemble()['index.html'].split('</head>', 1)[0]
        self.assertEqual(head.count(f'<link rel="canonical" href="{home}">'), 1)
        self.assertIn(f'<meta property="og:url" content="{home}">', head)
        self.assertIn('name="google-site-verification"', head)
        urls = ElementTree.parse(ROOT/'sitemap.xml').findall(
            '{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
        self.assertEqual([url.text for url in urls], [home])
        robots = (ROOT/'robots.txt').read_text()
        self.assertIn('User-agent: *\nAllow: /', robots)
        self.assertIn(f'Sitemap: {home}sitemap.xml', robots)
        self.assertNotIn('Disallow:', robots)

    def test_social_preview(self):
        head = builder.assemble()['index.html'].split('</head>', 1)[0]
        url = 'https://rahul-gembali.vercel.app/assets/social-preview.jpg'
        self.assertIn(f'<meta property="og:image" content="{url}">', head)
        self.assertIn(f'<meta name="twitter:image" content="{url}">', head)
        self.assertIn('<meta name="twitter:card" content="summary_large_image">', head)
        self.assertIn('<meta property="og:image:width" content="1200">', head)
        self.assertIn('<meta property="og:image:height" content="630">', head)
        jpg = (ROOT/'assets/social-preview.jpg').read_bytes()
        self.assertTrue(jpg.startswith(b'\xff\xd8') and jpg.endswith(b'\xff\xd9'))

    def test_resume_and_boot(self):
        html = builder.assemble()['index.html']
        self.assertIn('id="robotBoot"', html)
        self.assertIn("portfolio:robot-ready", html)
        self.assertIn('href="resume/"', html)
        self.assertIn('href="resume/Rahul-Gembali-Resume.pdf" download', html)
        resume = ROOT/'resume'
        self.assertIn('Rahul Gembali', (resume/'index.html').read_text())
        self.assertTrue((resume/'Rahul-Gembali-Resume.pdf').read_bytes().startswith(b'%PDF'))
        config = self.config()
        for s in config['sections']:
            if s['name'] == 'hero':
                s['enabled'] = False
        self.assertNotIn('id="robotBoot"', builder.assemble(config)['index.html'])

    def test_versioned_module_imports(self):
        html = builder.assemble()['index.html']
        import re
        imports = json.loads(re.search(r'<script type="importmap">(.*?)</script>', html).group(1))['imports']
        self.assertIn('./sections/milestones/index.js', imports)
        self.assertIn('./sections/milestones/data.js', imports)
        self.assertIn('./sections/credentials/data.js', imports)
        self.assertIn('./mecha/tilt.js', imports)
        self.assertIn('./shared/springs.js', imports)
        self.assertIn('./shared/fullscreen.js', imports)
        versions = {value.split('?v=')[1] for value in imports.values()}
        self.assertEqual(len(versions), 1)
        release = versions.pop()
        self.assertIn(f'app.js?v={release}', html)
        self.assertIn(f'site.css?v={release}', html)

    def test_fullscreen_control_without_hero(self):
        config = self.config()
        for entry in config['sections']:
            if entry['name'] == 'hero':
                entry['enabled'] = False
        assembled = builder.assemble(config)
        markup = Markup(assembled['index.html'])
        self.assertIn('fullscreenDock', markup.ids)
        self.assertIn('fullscreenStatus', markup.ids)
        self.assertNotIn('fullscreenHero', markup.ids)
        self.assertIn('./shared/fullscreen.js?v=', assembled['app.js'])

    def test_disable_each_section(self):
        for i, original in enumerate(self.config()['sections']):
            with self.subTest(section=original['name']):
                config = self.config()
                config['sections'][i]['enabled'] = False
                out = builder.assemble(config)
                m = Markup(out['index.html'])
                self.assertNotIn(original['anchor'], m.ids)
                self.assertNotIn(f"./sections/{original['name']}/", out['app.js'])
                self.check_markup(out['index.html'])
                self.assertEqual(m.ids.count('scene'), 1)

    def test_each_section_alone(self):
        config = self.config()
        for item in config['sections']:
            with self.subTest(section=item['name']):
                config = self.config()
                for option in config['sections']:
                    option['enabled'] = option['name'] == item['name']
                out = builder.assemble(config)
                self.check_markup(out['index.html'])
                self.assertEqual(Markup(out['index.html']).ids.count('scene'), int(item['name'] in ('hero','milestones')))

    def test_reorder(self):
        config = self.config()
        config['sections'].reverse()
        out = builder.assemble(config)
        markup = Markup(out['index.html'])
        anchors = [s['anchor'] for s in config['sections'] if s.get('enabled', True)]
        self.assertEqual([x for x in markup.ids if x in anchors], anchors)
        self.assertEqual(out['site.css'], builder.assemble()['site.css'])


if __name__ == '__main__':
    unittest.main()
