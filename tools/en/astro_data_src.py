#!/usr/bin/env python3
"""tools/en/src/astro_data.js = astro_data.js without the precomputed Hindi days (the English page computes every day live).
Then: node tools/en/segtr.js astro_data --src tools/en/src/astro_data.js --out astro_data-en.js"""
import re, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s = open(os.path.join(ROOT, 'astro_data.js'), encoding='utf-8').read()
s, n = re.subn(r'^const PANCHANG_2026 = \{.*\};?$', 'const PANCHANG_2026 = {}; // English site: every day comes from the live engine (panchang-engine-en.js)', s, count=1, flags=re.M)
assert n == 1
open(os.path.join(ROOT, 'tools/en/src/astro_data.js'), 'w', encoding='utf-8').write('// made from astro_data.js by tools/en/astro_data_src.py — the Hindi precomputed days are left out\n' + s)
