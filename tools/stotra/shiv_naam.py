#!/usr/bin/env python3
"""The Shiva-names mantra as one more page in the six Mahadev books, before the back cover, with its line in the contents, link and bookmark.
usage: python3 tools/stotra/shiv_naam.py <node_modules with @fontsource/{noto-serif-devanagari,noto-serif,tiro-devanagari-hindi}>. Safe to run again after a book was rebuilt."""
import sys, os, io, asyncio
from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Link
from pypdf.generic import Fit
import pdfplumber
R = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../..'); os.chdir(R)
T = 'शिव नाम मंत्र'; DV = str.maketrans('0123456789', '०१२३४५६७८९')
BOOKS = {'Shiv_Stotra_Sangrah': 'शिव स्तोत्र संग्रह', 'Shiv_Chalisa': 'शिव चालीसा', 'Shiv_Tandav_Stotram': 'शिव तांडव स्तोत्र', 'Amogh_Shiv_Kavach': 'अमोघ शिव कवच', 'Mahashivratri_Vrat_Katha': 'महाशिवरात्रि व्रत कथा', 'Sampoorna_Pradosh_Vrat_Katha': 'सम्पूर्ण प्रदोष व्रत कथा'}
def fonts(nm):
    o = ''
    for fam, pk, ws in (('N', 'noto-serif-devanagari', (400, 700)), ('N', 'noto-serif', (400,)), ('T', 'tiro-devanagari-hindi', (400,))):
        for w in ws:
            for s, u in ((('devanagari', 'U+0900-097F,U+200C-200D,U+25CC,U+1CD0-1CFF'),) if fam == 'N' and 'dev' in pk else (('latin', 'U+0000-00FF,U+2000-200B,U+2010-206F'),) if pk == 'noto-serif' else (('devanagari', 'U+0900-097F,U+200C-200D'), ('latin', 'U+0000-00FF'))):
                o += "@font-face{font-family:%s;font-weight:%d;src:url(file://%s/@fontsource/%s/files/%s-%s-%d-normal.woff2);unicode-range:%s}" % (fam, w, os.path.abspath(nm), pk, pk, s, w, u)
    return o
ICON = '<svg width="50" height="50" viewBox="-25 -25 50 50"><circle r="23.4" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/><path d="M0 16V-15M-9 -11C-10 -1 -6 2 0 2S10 -1 9 -11M-9 -11L-11.6 -7M-9 -11L-6.6 -7M9 -11L6.6 -7M9 -11L11.6 -7M0 -16L-2.8 -11.4M0 -16L2.8 -11.4M-4 7H4" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def page(F, c, book, no):
    return f'''<!doctype html><meta charset="utf-8"><style>{F}@page{{size:148mm 210mm;margin:0}}*{{box-sizing:border-box;margin:0}}body{{width:148mm;height:210mm;padding:10.4mm 14mm 0;font:400 10.6pt/1.62 N;color:#241D22;position:relative}}
.t{{display:flex;justify-content:space-between;font-size:8.2pt;line-height:1.4;color:#6B6470}}.t b{{font-weight:400;color:#B07A1E}}
.b{{position:relative;margin-top:2.6mm;height:20mm;border-radius:3mm;background:{c};color:#fff;display:flex;align-items:center;gap:5mm;padding:0 7mm;overflow:hidden}}.b svg.h{{position:absolute;left:0;right:0;bottom:0;width:100%;height:8mm}}.b h1{{font:400 19pt/1.3 T}}.b p{{font-size:9.4pt;opacity:.92;line-height:1.3}}.b>*{{position:relative}}
.m{{text-align:center;font:400 13.6pt/1.72 T;color:{c};margin-top:5.4mm}}.r{{text-align:center;font-size:8.8pt;line-height:1.6;color:#6B6470;margin-top:2.4mm;font-style:normal}}
hr{{border:0;border-top:.35mm solid #E2B765;margin:4mm 0 3.4mm}}h2{{font:700 11pt/1.5 N;color:{c}}}.s{{font-size:9pt;line-height:1.55;color:#5B545F;margin-top:1.6mm}}.n{{position:absolute;left:0;right:0;bottom:9.6mm;text-align:center;font-size:10pt;color:#6B6470}}</style>
<div class="t"><span>{T}</span><b>{book}</b></div>
<div class="b"><svg class="h" viewBox="0 0 400 40" preserveAspectRatio="none" style="position:absolute"><path d="M0 40V26L60 12L120 28L190 8L260 27L330 13L400 25V40Z" fill="#fff" fill-opacity=".09"/></svg>{ICON}<div><h1>{T}</h1><p>महादेव के ग्यारह नामों को प्रणाम</p></div></div>
<p class="m">ॐ नमो भगवते रुद्राय सदाशिवाय<br>नीलकण्ठाय त्र्यम्बकाय महेश्वराय ।<br>गङ्गाधराय जटाधराय योगेश्वराय<br>मृत्युञ्जयाय त्रिपुरान्तकाय पार्वतीपतये नमः ॥<br>ॐ नमः शिवाय ॥</p>
<p class="r">Om Namo Bhagavate Rudraya Sadashivaya Neelakanthaya Tryambakaya Maheshwaraya, Gangadharaya Jatadharaya Yogeshwaraya Mrityunjayaya Tripurantakaya Parvatipataye Namah. Om Namah Shivaya.</p>
<hr><h2>सरल अर्थ</h2><p>भगवान रुद्र को, सदा कल्याण करने वाले, नीले कंठ वाले, तीन नेत्रों वाले और सबके ईश्वर महादेव को प्रणाम। गंगा और जटा धारण करने वाले, योग के स्वामी, मृत्यु को जीतने वाले, तीन पुरों का अंत करने वाले पार्वती के पति को प्रणाम।</p>
<p class="s">ये सभी शिव जी के प्रचलित नाम हैं। इस पूरे रूप का कोई एक मूल ग्रंथ हमें नहीं मिला, इसलिए इसे नाम-स्मरण की तरह पढ़िए।</p>
<hr><h2>श्री रुद्रम् के साथ पढ़ा जाने वाला मंत्र</h2><p class="m" style="font-size:11.4pt;line-height:1.66;margin-top:1.6mm">नमस्ते अस्तु भगवन् विश्वेश्वराय महादेवाय त्र्यम्बकाय<br>त्रिपुरान्तकाय त्रिकाग्निकालाय कालाग्निरुद्राय नीलकण्ठाय<br>मृत्युञ्जयाय सर्वेश्वराय सदाशिवाय श्रीमन्महादेवाय नमः ॥</p>
<div class="n">{str(no).translate(DV)}</div>'''
def row(F, c, y, no, sz, x):
    return f'''<!doctype html><meta charset="utf-8"><style>{F}@page{{size:148mm 210mm;margin:0}}*{{margin:0}}body{{width:148mm;height:210mm;position:relative;font:400 {sz}pt/1 N;color:#241D22}}div{{position:absolute;left:39.7pt;width:340.5pt;top:{y}pt;height:20pt;display:flex;align-items:center;border-bottom:.6pt solid #E4DCE2;box-sizing:border-box}}i{{position:absolute;left:10.4pt;width:5pt;height:5pt;border-radius:50%;background:#D0962B}}span{{margin-left:{x - 39.7}pt}}b{{margin-left:auto;color:{c}}}</style><div><i></i><span>{T}</span><b>{str(no).translate(DV)}</b></div>'''
async def main(nm):
    from playwright.async_api import async_playwright
    F = fonts(nm)
    async with async_playwright() as p:
        br = await p.chromium.launch(); g = await br.new_page()
        async def pdf(h):
            open('/tmp/_sn.html', 'w', encoding='utf-8').write(h); await g.goto('file:///tmp/_sn.html'); await g.evaluate('document.fonts.ready'); assert await g.evaluate('(document.querySelector(".n")?document.querySelector(".n").getBoundingClientRect().top-Math.max(...[...document.querySelectorAll("p")].map(e=>e.getBoundingClientRect().bottom)):99)') > 6, 'too long'
            return PdfReader(io.BytesIO(await g.pdf(prefer_css_page_size=True, print_background=True)))
        for f, book in BOOKS.items():
            fn = f + '.pdf'; old = PdfReader(fn)
            if any(T in (o.title if not isinstance(o, list) else '') for o in old.outline): print(fn, 'has it already'); continue
            n = len(old.pages)   # the new page takes the number that the back cover would have
            with pdfplumber.open(fn) as d:
                q = d.pages[1]; ln = max(x['bottom'] for x in q.lines + q.rects if x['x1'] - x['x0'] > 200 and x['top'] > 100); dig = [x for x in q.chars if x['text'] in '०१२३४५६७८९' and x['x0'] > 350]; left = min(x['x0'] for x in q.chars if abs(x['top'] - ln + 14) < 9 and 60 < x['x0'] < 340); col = '#%02x%02x%02x' % tuple(round(v * 255) for v in dig[-1]['non_stroking_color'])
            w = PdfWriter(clone_from=fn); np = (await pdf(page(F, col, book, n))).pages; assert len(np) == 1, (fn, len(np))
            w.insert_page(np[0], n - 1); tw = (await pdf(row(F, col, ln + 1.5, n, min(12.4, max(10, dig[-1]['size'] - .4)), left))).pages[0]; w.pages[1].merge_page(tw)
            H = float(w.pages[1].mediabox.height); w.add_annotation(1, Link(rect=(39.7, H - ln - 21.5, 380, H - ln - 1.5), target_page_index=n - 1, fit=Fit.fit())); w.add_outline_item(T, n - 1)
            for pg in w.pages: pg.compress_content_streams()
            w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True); w.write(fn); print(fn, n, '->', n + 1, 'pages', os.path.getsize(fn) // 1024, 'KB', col)
        await br.close()
if __name__ == '__main__': asyncio.run(main(sys.argv[1]))
