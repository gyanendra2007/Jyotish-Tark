"""Builds demo/*.html — ten demo websites for astrologers (shown on jyotishi-website.html). Run: python3 tools/demo/build.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); HERE = os.path.dirname(os.path.abspath(__file__))
AST = '<script src="https://cdn.jsdelivr.net/npm/astronomy-engine@2.1.19/astronomy.browser.min.js" defer></script>'
ALL = {}
def site(slug, design, title, fonts, css, body, js='', name='आपका नाम', city='आपका शहर', lang='hi', extra=(), theme='#ffffff'):
    ALL[slug] = design
    sc = ''.join(f'<script src="../{x}" defer></script>\n' for x in extra)
    html = f'''<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><meta name="robots" content="noindex"><meta name="description" content="ज्योतिषी वेबसाइट का डेमो डिज़ाइन: {design}"><meta property="og:title" content="{title}"><meta property="og:image" content="https://jyotishtark.in/images/demo/{slug}.jpg"><meta property="og:description" content="अपने नाम की ज्योतिषी वेबसाइट ऐसी दिख सकती है।"><meta name="theme-color" content="{theme}">
<link rel="icon" href="../logo.png"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet"><link rel="stylesheet" href="core.css?v=1"><style>{css.strip()}</style>
{AST}
{sc}<script src="core.js?v=1" defer></script>
</head><body data-design="{design}" data-name="{name}" data-city="{city}">
{body.strip()}
<script>document.addEventListener("DOMContentLoaded",function(){{try{{{js.strip()}}}catch(e){{console.error(e)}}}});</script>
</body></html>
'''
    open(os.path.join(ROOT, 'demo', slug + '.html'), 'w', encoding='utf-8').write(html)
for f in ('a.py', 'b.py'): exec(compile(open(os.path.join(HERE, f), encoding='utf-8').read(), f, 'exec'))
if __name__ == '__main__': print(len(ALL), ALL)
