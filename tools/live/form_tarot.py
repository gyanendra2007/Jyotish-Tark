#!/usr/bin/env python3
"""en/live-tarot.html and live-tarot-form.js, made from the English kundali form: only a first name and a question.   python3 tools/live/form_tarot.py"""
import os, re
os.chdir(os.path.join(os.path.dirname(__file__), "..", ".."))
s = open("live-en-form.js", encoding="utf-8").read()
def sub(a, b, n=1):
    global s
    assert s.count(a) >= 1, a[:80]; s = s.replace(a, b)
s = re.sub(r"^/\*.*?\*/", "/* en/live-tarot.html (written by tools/live/form_tarot.py from live-en-form.js, change it there): a visitor takes a number for the live tarot show. No birth details. */", s, count=1, flags=re.S)
sub('KEY = "jt_live_no"', 'KEY = "jt_live_no_t"')
sub('Object.assign({ action: "liveline", op: op }', 'Object.assign({ action: "liveline", op: op, t: "tarot" }')
sub("For example: when will I find a better job?", "For example: what can I do about my job?")
a = s.index("'<fieldset class=\"kn-r\" data-dmy>"); b = s.index("'<div class=\"kn-r\"><label class=\"lv-ok\">")
s = s[:a] + """'<div class="kn-r"><label class="kn-l" for="lvN">Your three cards, if you want to choose</label><input id="lvN" class="kn-i" maxlength="20" inputmode="text" placeholder="For example 7, 21, 55"><p class="kn-n">Three different numbers from 1 to 78. Leave it empty and the cards are drawn for you.</p><p class="kn-e" role="alert" hidden></p></div>' +\n      """ + s[b:]
sub("These are my own details or those of my child, or the person has said yes. I agree that the first name, the question and the chart are shown to everyone on YouTube.", "I agree that this first name, the question and the cards are shown to everyone on YouTube.")
sub("Your birth date, time and city are not shown on the screen. They are deleted from our line after your chart has been read.", "We need no birth date and no last name. Your question is deleted from our line after the reading.")
sub("window.JTDmy.init(R); J.placeSearch(pl, $(\"#lvPl\"));", "")
sub('var f = $("#lvF"), pl = $("#lvPlace"); ', 'var f = $("#lvF"); ')
sub('f.querySelector("[data-dmy]").jt.check(true), er(pl, pl.dataset.lat ? "" : "Please choose the city from the list."), ', 'er($("#lvN"), !$("#lvN").value.trim() || nums() ? "" : "Please write three different numbers from 1 to 78, or leave this empty."), ')
sub("    var er = function", "    var nums = function () { var n = ($(\"#lvN\").value.match(/\\d+/g) || []).map(Number); return n.length === 3 && n.every(function (x, i) { return x > 0 && x < 79 && n.indexOf(x) === i; }) ? n : null; };\n    var er = function")
sub('dob: $("#lvDob").value, time: $("#lvTime").value, place: pl.value, lat: +pl.dataset.lat, lng: +pl.dataset.lng, gender: $("#lvSex").value, q: q, lang: $("#lvLang").value', 'q: q, nums: nums(), lang: "en"')
sub('dob: "Please check the date of birth.", place: "Please choose the city from the list."', 'empty: "Please write your question and a name."')
sub("Your chart is being read live right now!", "Your cards are on the table right now!"); sub("Your chart has been read.", "Your cards have been read.")
sub('s.ahead * 2.5', 's.ahead * 3'); sub("Remove your number and the details you gave?", "Remove your number and your question?")
sub('<a href="en/kundali-form.html">See your full birth chart free in the meantime</a>', '<a href="en/tarot.html">Draw your own cards free in the meantime</a>'); sub(', J = window.JTCalc', '')
assert "Place" not in s.replace("placeholder", "") and "dob" not in s and "chart" not in s, "a word of the kundali form is left"
open("live-tarot-form.js", "w", encoding="utf-8").write(s)

p = open("en/live.html", encoding="utf-8").read()
def psub(a, b):
    global p
    assert a in p, a[:80]; p = p.replace(a, b)
psub("Free Vedic Astrology Reading Live: Get Your Number | Jyotish Tark", "Free Live Tarot Reading: Ask One Question | Jyotish Tark")
psub("Ask one question and get your Vedic birth chart read free on our YouTube live. Take a number here. Your birth details stay off the screen.", "Ask one question and see three tarot cards opened for you on our YouTube live, free of charge. No birth date needed. Take your number here.")
psub('  <link rel="alternate" hreflang="hi" href="https://jyotishtark.in/live.html">\n', "")
psub("https://jyotishtark.in/en/live.html", "https://jyotishtark.in/en/live-tarot.html")
a = p.index("<span>Live chart readings</span>"); b = p.index("</main>", a)
p = p[:a] + """<span>Live tarot readings</span></nav>
<section><h1>Ask one question, get three cards live</h1><p class="rp-lead">Write one question and take a number. When it is your turn on our YouTube live, three tarot cards are shuffled, opened and explained for you.</p></section>
<div id="lvApp"></div>
<p class="kn-n">The cards are shuffled at random by a computer, and the readings are prepared with AI. They are for reflection, not a promise.</p>
<script defer src="jt-guard.js?v=3"></script><script defer src="live-tarot-form.js?v=1"></script>
""" + p[b:]
open("en/live-tarot.html", "w", encoding="utf-8").write(p)
