#!/bin/sh
# Rebuild every English page (run from the repo root after changing tools/en/dict/common.json or shared modules)
set -e
PAGES=$(ls tools/en/dict/*.json | grep -v common | xargs -n1 basename | sed 's/\.json$/.html/' | grep -v 'rashifal\|mera-2027\|^panchang.html')
python3 tools/en/make_en.py $PAGES | grep -v '^    ' | grep -v 'left: 0$' || true
python3 tools/en/rashifal/build.py > /dev/null
python3 tools/en/rashifal/build.py weekly-rashifal.html $(ls masik-rashifal-*.html) rashifal.html rashifal-2027.html mera-2027.html > /dev/null
python3 tools/city-panchang/build_en.py | grep -v 'left: 0$' || true
python3 tools/en/build_en.py > /dev/null
echo rebuilt
