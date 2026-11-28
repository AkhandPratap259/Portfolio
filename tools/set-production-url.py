#!/usr/bin/env python3
"""Set the canonical root, OG URLs, sitemap.xml and robots.txt for a REAL deployment.

Usage from the portfolio root:
    python tools/set-production-url.py https://your-production-domain.com

This keeps all SEO links grounded in a URL explicitly supplied by the deployer.
"""
from pathlib import Path
from urllib.parse import urlparse
from xml.sax.saxutils import escape
import sys

ROOT = Path(__file__).resolve().parents[1]

def main():
    if len(sys.argv) != 2:
        sys.exit('Usage: python tools/set-production-url.py https://your-real-domain.com')
    url = sys.argv[1].strip().rstrip('/') + '/'
    parsed = urlparse(url)
    if parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password or parsed.query or parsed.fragment or parsed.path not in ('', '/'):
        sys.exit('Use the site origin only, e.g. https://example.com (https required; no path/query)')
    if parsed.hostname.endswith(('.example','.invalid','.test','.localhost')) or parsed.hostname in ('localhost','127.0.0.1'):
        sys.exit('Supply a REAL public production hostname, not a placeholder or local address.')
    # Canonical and social image URLs go in the existing HTML head, if not already present.
    p = ROOT / 'index.html'
    html = p.read_text(encoding='utf-8')
    from html import escape as html_escape
    import re
    canonical = html_escape(url, quote=True)
    image = html_escape(url + 'assets/og-image.png', quote=True)
    html = re.sub(r'\s*<link rel="canonical"[^>]*>', '', html)
    html = re.sub(r'\s*<meta property="og:url"[^>]*>', '', html)
    html = re.sub(r'(<meta property="og:image" content=")[^"]*(")', lambda m:m.group(1)+image+m.group(2),html,count=1)
    html = re.sub(r'\s*<meta name="twitter:image"[^>]*>', '', html)
    tags = f'\n <link rel="canonical" href="{canonical}">\n <meta property="og:url" content="{canonical}">\n <meta name="twitter:image" content="{image}">'
    html = html.replace('</head>', tags+'\n</head>',1)
    p.write_text(html,encoding='utf-8')
    (ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>'+escape(url)+'</loc>\n  </url>\n</urlset>\n',encoding='utf-8')
    (ROOT / 'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+url+'sitemap.xml\n',encoding='utf-8')
    print('Configured canonical URL, OG image, robots.txt and sitemap.xml:',url)

if __name__ == '__main__':main()
