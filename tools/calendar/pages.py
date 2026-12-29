"""Shop calendar 2027: writes the form, the lists, the questions and the head of dukaan-calendar-2027.html (hi) and en/, then the Bengali page
through tools/bn (its words are BN below). Run: python3 tools/calendar/pages.py . The designs themselves: jt-cal-design.js."""
import re, os, json, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
P = "499"
DS = [("classic", "पारंपरिक पंचांग", "Traditional panchang", "ঐতিহ্যবাহী পঞ্জিকা"), ("window", "झरोखा, फ़ोटो वाला", "Window with a photo", "ঝরোখা, ছবিসহ"), ("big", "बड़े अंक", "Big numbers", "বড় সংখ্যা"), ("mandala", "मंडला", "Mandala", "মণ্ডলা"), ("lotus", "कमल बॉर्डर", "Lotus border", "পদ্ম বর্ডার"), ("side", "साइड पट्टी", "Side band", "পাশের পট্টি"), ("plain", "सादा मॉडर्न", "Plain modern", "সাদামাটা আধুনিক"), ("quarter", "तीन महीने साथ", "Three months together", "তিন মাস একসঙ্গে"), ("poster", "एक पन्ने में साल", "The year on one sheet", "এক পাতায় বছর"), ("desk", "टेबल कैलेंडर", "Desk calendar", "টেবিল ক্যালেন্ডার")]
CS = [("maroon", "मैरून", "Maroon", "মেরুন"), ("green", "हरा", "Green", "সবুজ"), ("blue", "नीला", "Blue", "নীল"), ("orange", "केसरिया", "Saffron", "গেরুয়া"), ("purple", "बैंगनी", "Purple", "বেগুনি"), ("black", "काला-सुनहरा", "Black, gold", "কালো-সোনালি")]
# key: (Hindi, English, Bengali)
W = dict(how=("कैलेंडर सस्ते में कैसे छपवाएँ: पूरा लेख", "How to print calendars cheaply: full guide in Hindi", "সস্তায় ক্যালেন্ডার কীভাবে ছাপাবেন: পুরো লেখা (হিন্দিতে)"), 
 title=(f"दुकान के नाम वाला 2027 पंचांग कैलेंडर — छपाई के लिए PDF | ₹{P} | Jyotish Tark", f"2027 Panchang Calendar with Your Shop’s Name — Print-ready PDF | ₹{P} | Jyotish Tark", "দোকানের নামসহ ২০২৭ পঞ্জিকা ক্যালেন্ডার — ছাপার জন্য PDF | ₹৪৯৯ | জ্যোতিষ তর্ক"),
 desc=(f"दुकान का नाम लिखिए और 2027 का हिंदी पंचांग कैलेंडर अपने नाम के साथ मुफ़्त देखिए। 10 डिज़ाइन, 6 रंग, दीवार और टेबल के साइज़। तिथि, त्योहार, एकादशी और मुहूर्त सहित। छपाई के लिए तैयार PDF ₹{P}।", f"Write your shop’s name and see the 2027 Hindi panchang calendar with your name free. 10 designs, 6 colours, wall and desk sizes, with tithis, festivals, Ekadashi and muhurats. Print-ready PDF ₹{P}.", "দোকানের নাম লিখুন আর ২০২৭-এর হিন্দি পঞ্জিকা ক্যালেন্ডার নিজের নামসহ বিনামূল্যে দেখুন। ১০টি ডিজাইন, ৬টি রং, দেওয়াল ও টেবিলের মাপ। তিথি, উৎসব, একাদশী ও মুহূর্তসহ। ছাপার জন্য তৈরি PDF ₹৪৯৯।"),
 h1=("दुकान का 2027 कैलेंडर", "Shop Calendar 2027", "দোকানের ২০২৭ ক্যালেন্ডার"), h1s=("हर पन्ने पर आपका नाम", "your name on every page", "প্রতিটি পাতায় আপনার নাম"),
 lead=("ग्राहक तारीख़, व्रत और मुहूर्त देखने के लिए पंचांग कैलेंडर साल भर दीवार पर रखते हैं। नाम लिखिए, डिज़ाइन चुनिए, आपका कैलेंडर यहीं बनता दिखेगा। पूरा नमूना मुफ़्त है, छपाई वाली PDF ₹499 की।", "Customers keep a panchang calendar on the wall all year to check dates, fasts and muhurats. Write your name, choose a design and watch your calendar being made here. The full sample is free, the print-ready PDF is ₹499. The calendar is printed in Hindi.", "তারিখ, ব্রত আর মুহূর্ত দেখার জন্য ক্রেতারা পঞ্জিকা ক্যালেন্ডার সারা বছর দেওয়ালে রাখেন। নাম লিখুন, ডিজাইন বাছুন, আপনার ক্যালেন্ডার এখানেই তৈরি হতে দেখবেন। পুরো নমুনা বিনামূল্যে, ছাপার PDF ₹৪৯৯। ক্যালেন্ডারটি হিন্দিতে ছাপা।"),
 name=("दुकान का नाम", "Name of the shop", "দোকানের নাম"), namep=("जैसे श्री बालाजी ज्वैलर्स", "e.g. Shri Balaji Jewellers", "যেমন শ্রী গণেশ মিষ্টান্ন ভাণ্ডার"), design=("डिज़ाइन", "Design", "ডিজাইন"), color=("रंग", "Colour", "রং"), size=("साइज़", "Size", "মাপ"), pages=("आपके कैलेंडर के पन्ने", "Pages of your calendar", "আপনার ক্যালেন্ডারের পাতা"), all=("पूरे 14 पन्ने मुफ़्त देखें", "See all 14 pages free", "পুরো ১৪ পাতা বিনামূল্যে দেখুন"),
 addr=("पता", "Address", "ঠিকানা"), addrp=("जैसे 12, अमीनाबाद, लखनऊ", "e.g. 12, Aminabad, Lucknow", "যেমন ১২, গড়িয়াহাট রোড, কলকাতা"), phone=("फ़ोन", "Phone", "ফোন"), line=("एक लाइन", "One line", "এক লাইন"), opt=("वैकल्पिक", "optional", "ঐচ্ছিক"), linep=("जैसे विश्वास का दूसरा नाम, 1985 से", "e.g. Trusted since 1985", "যেমন ১৯৮৫ থেকে আপনার ভরসা"),
 logo=("लोगो", "Logo", "লোগো"), logoc=("लोगो चुनें", "Choose a logo", "লোগো বাছুন"), logox=("लोगो हटाएँ", "Remove the logo", "লোগো সরান"), photo=("फ़ोटो", "Photo", "ছবি"), photoc=("फ़ोटो चुनें", "Choose a photo", "ছবি বাছুন"), photox=("फ़ोटो हटाएँ", "Remove the photo", "ছবি সরান"),
 wa=(f"WhatsApp पर ऑर्डर करें, ₹{P}", f"Order on WhatsApp, ₹{P}", "WhatsApp-এ অর্ডার করুন, ₹৪৯৯"), pay=(f"यहीं ₹{P} का भुगतान करें", f"Pay ₹{P} here", "এখানেই ₹৪৯৯ পেমেন্ট করুন"),
 note=("WhatsApp पर आपका चुना डिज़ाइन और पता अपने-आप लिखा मिलेगा, बस भेज दीजिए। यहाँ UPI से भुगतान करें तो पुष्टि होते ही PDF इसी पेज पर खुलता है।", "On WhatsApp your design and address are already written, just press send. If you pay by UPI here, the PDF opens on this page once the payment is confirmed.", "WhatsApp-এ আপনার বাছা ডিজাইন আর ঠিকানা আগে থেকেই লেখা থাকবে, শুধু পাঠিয়ে দিন। এখানে UPI-তে পেমেন্ট করলে নিশ্চিত হলেই PDF এই পাতাতেই খোলে।"), samp=("सभी 10 डिज़ाइन की PDF खोलें", "Open a PDF of all 10 designs", "১০টি ডিজাইনের PDF খুলুন"))
GET = (("इसमें क्या मिलता है", "What you get", "এতে কী কী পাবেন"), [
 (("एक डिज़ाइन की पूरी PDF", "The full PDF of one design", "একটি ডিজাইনের পুরো PDF"), ("मुखपृष्ठ, 12 महीने और साल की मुहूर्त सूची; “तीन महीने साथ” में 5 पन्ने, “एक पन्ने में साल” में 1", "Cover, 12 months and the year’s muhurat list; 5 pages in “Three months together”, 1 in “The year on one sheet”", "প্রচ্ছদ, ১২ মাস আর সারা বছরের মুহূর্তের তালিকা; “তিন মাস একসঙ্গে”-তে ৫ পাতা, “এক পাতায় বছর”-এ ১টি")),
 (("हर पन्ने पर आपकी दुकान", "Your shop on every page", "প্রতিটি পাতায় আপনার দোকান"), ("नाम, पता और फ़ोन; चाहें तो लोगो भी", "Name, address and phone; a logo too if you like", "নাম, ঠিকানা ও ফোন; চাইলে লোগোও")),
 (("रोज़ की तिथि", "The tithi of every day", "প্রতিদিনের তিথি"), ("कई डिज़ाइन में नक्षत्र भी; “एक पन्ने में साल” में सिर्फ़ तारीख़ें और त्योहार", "Nakshatra too in several designs; only dates and festivals in “The year on one sheet”", "কয়েকটি ডিজাইনে নক্ষত্রও; “এক পাতায় বছর”-এ শুধু তারিখ ও উৎসব")),
 (("त्योहार, पूर्णिमा और अमावस्या", "Festivals, Purnima and Amavasya", "উৎসব, পূর্ণিমা ও অমাবস্যা"), ("केंद्र सरकार के अवकाश भी", "Central government holidays too", "কেন্দ্রীয় সরকারের ছুটিও")),
 (("विवाह और गृह प्रवेश मुहूर्त", "Wedding and griha pravesh muhurats", "বিবাহ ও গৃহপ্রবেশ মুহূর্ত"), ("“एक पन्ने में साल” को छोड़कर हर डिज़ाइन में", "In every design except “The year on one sheet”", "“এক পাতায় বছর” ছাড়া প্রতিটি ডিজাইনে")),
 (("PDF आपका", "The PDF is yours", "PDF আপনার"), ("जितनी चाहें उतनी प्रतियाँ छपवाएँ", "Print as many copies as you like", "যত খুশি কপি ছাপান"))])
PRT = (("प्रिंटर को क्या बताएँ", "What to tell the printer", "প্রিন্টারকে কী বলবেন"), [
 (("PDF का साइज़", "The size of the PDF", "PDF-এর মাপ"), ("A4, A3, 12×18, 15×20 या 18×23 इंच; टेबल के लिए 8×6 इंच या A5", "A4, A3, 12×18, 15×20 or 18×23 inches; 8×6 inches or A5 for a desk", "A4, A3, ১২×১৮, ১৫×২০ বা ১৮×২৩ ইঞ্চি; টেবিলের জন্য ৮×৬ ইঞ্চি বা A5")),
 (("रंगीन, एक तरफ़", "In colour, on one side", "রঙিন, এক পিঠে"), ("छपाई PDF के पूरे साइज़ (100%) पर", "Printed at the full size of the PDF (100%)", "PDF-এর পুরো মাপে (১০০%) ছাপা")),
 (("ऊपर से स्पाइरल या टिन की पट्टी", "Spiral or tin strip at the top", "উপরে স্পাইরাল বা টিনের পাত"), ("ताकि दीवार पर टँग सके", "So that it can hang on a wall", "যাতে দেওয়ালে ঝোলানো যায়")),
 (("पहले एक प्रति छपवाकर देख लें", "Print one copy first and check it", "আগে এক কপি ছাপিয়ে দেখে নিন"), None)])
FAQ = [
 (("क्या छपाई भी आप करते हैं?", "Do you print it too?", "ছাপার কাজও কি আপনারা করেন?"), ("नहीं, हम छपाई के लिए तैयार PDF देते हैं। अपने शहर के प्रिंटर से जितनी प्रतियाँ चाहें छपवाएँ। छपाई का ख़र्च अलग होगा।", "No, we give a print-ready PDF. Have as many copies as you want printed by a printer in your city. Printing costs are separate.", "না, আমরা ছাপার জন্য তৈরি PDF দিই। নিজের শহরের প্রিন্টারের কাছে যত খুশি কপি ছাপান। ছাপার খরচ আলাদা।")),
 (("एक कैलेंडर कितने का पड़ेगा?", "What will one calendar cost?", "একটি ক্যালেন্ডারের খরচ কত পড়বে?"), (f"PDF एक बार ₹{P} का है, प्रतियाँ कितनी भी हों। 100 प्रतियाँ छपवाएँ तो PDF का हिस्सा एक प्रति पर क़रीब ₹5 आता है, 500 पर क़रीब ₹1। इसमें छपाई और बाइंडिंग जोड़नी होगी, जिसका दाम आपका प्रिंटर बताएगा।", f"The PDF costs ₹{P} once, for any number of copies. For 100 copies that is about ₹5 a copy, for 500 about ₹1. Printing and binding are extra, and your printer will tell you that price.", "PDF একবারই ₹৪৯৯, কপি যতই হোক। ১০০ কপি ছাপালে PDF-এর খরচ কপি পিছু প্রায় ₹৫, ৫০০ কপিতে প্রায় ₹১। এর সঙ্গে ছাপা ও বাঁধাইয়ের খরচ যোগ হবে, সেই দাম আপনার প্রিন্টার জানাবেন।")),
 (("WhatsApp पर ऑर्डर करें तो आगे क्या होगा?", "What happens after I order on WhatsApp?", "WhatsApp-এ অর্ডার করলে তারপর কী হবে?"), ("आपका चुना डिज़ाइन, रंग और साइज़ संदेश में लिखा होता है। लोगो या फ़ोटो हो तो उसी बातचीत में भेज दीजिए। भुगतान का तरीक़ा वहीं बताया जाता है और भुगतान के बाद साफ़ PDF वहीं भेजी जाती है।", "The design, colour and size you chose are written in the message. Send your logo or photo in the same chat. You are told how to pay there, and the clean PDF is sent there after the payment.", "আপনার বাছা ডিজাইন, রং আর মাপ বার্তায় লেখা থাকে। লোগো বা ছবি থাকলে সেই চ্যাটেই পাঠিয়ে দিন। পেমেন্ট কীভাবে করবেন তা সেখানেই জানানো হয়, আর পেমেন্টের পরে পরিষ্কার PDF সেখানেই পাঠানো হয়।")),
 (("यहीं भुगतान करें तो PDF कब मिलेगा?", "If I pay here, when do I get the PDF?", "এখানে পেমেন্ট করলে PDF কখন পাব?"), ("UPI से भुगतान की पुष्टि होते ही इसी पेज पर खुल जाता है। कोई समस्या हो तो ऑर्डर नंबर के साथ WhatsApp +91 92364 91389 पर लिखिए।", "It opens on this same page as soon as the UPI payment is confirmed. If there is a problem, write on WhatsApp to +91 92364 91389 with the order number.", "UPI পেমেন্ট নিশ্চিত হলেই এই পাতাতেই খুলে যায়। কোনো সমস্যা হলে অর্ডার নম্বরসহ WhatsApp-এ +91 92364 91389 নম্বরে লিখুন।")),
 (("कैलेंडर किस भाषा में है?", "Which language is the calendar in?", "ক্যালেন্ডারটি কোন ভাষায়?"), ("हिंदी में। दुकान का नाम, लाइन और पता आप किसी भी भाषा में लिख सकते हैं।", "In Hindi. You can write the shop’s name, line and address in any language.", "হিন্দিতে। দোকানের নাম, লাইন আর ঠিকানা আপনি যে কোনো ভাষায় লিখতে পারেন।")),
 (("तिथि और मुहूर्त की गणना कैसे होती है?", "How are the tithis and muhurats calculated?", "তিথি আর মুহূর্ত কীভাবে গণনা করা হয়?"), ("सूर्य और चंद्र की स्थिति से, लाहिड़ी अयनांश पर, लखनऊ के सूर्योदय के समय के लिए। उत्तर भारत में तिथि लगभग एक ही रहती है। कभी-कभी सीमा पर एक दिन का अंतर हो सकता है। किसी ख़ास शहर का पक्का मुहूर्त चाहिए तो वहाँ का पंचांग देख लें।", "From the positions of the Sun and Moon, with the Lahiri ayanamsa, for sunrise at Lucknow. Across North India the tithi is nearly the same. Sometimes there can be a difference of one day at the boundary. For an exact muhurat in a particular city, check the panchang of that city.", "সূর্য ও চন্দ্রের অবস্থান থেকে, লাহিড়ী অয়নাংশে, লখনউয়ের সূর্যোদয়ের সময়ের জন্য। উত্তর ভারতে তিথি প্রায় একই থাকে। পূর্ব ভারতে সূর্যোদয় আগে হয়, তাই কখনো কখনো এক দিনের তফাত হতে পারে। কোনো নির্দিষ্ট শহরের সঠিক মুহূর্ত চাইলে সেখানকার পঞ্জিকা দেখে নিন।")),
 (("नाम ग़लत हो गया तो?", "What if the name is wrong?", "নাম ভুল হয়ে গেলে?"), ("भुगतान से पहले पूरा नमूना देख लें। फिर भी ग़लती रह जाए तो WhatsApp करें, हम सुधारकर दे देंगे।", "See the full sample before you pay. If there is still a mistake, message us on WhatsApp and we will correct it.", "পেমেন্টের আগে পুরো নমুনা দেখে নিন। তবুও ভুল থেকে গেলে WhatsApp করুন, আমরা ঠিক করে দেব।"))]

def main(l):
    t = {k: v[l] for k, v in W.items()}; o = f' <small>{t["opt"]}</small>'
    e = '<p class="kn-e" role="alert" hidden></p>'; up = lambda i, x, d, lab, c, rem, note: f'<div class="kn-r" id="cl{i}w"{d}><p class="kn-l">{lab}{o}</p><div class="cl-g"><label class="kn-btn line cl-u"><span id="cl{i}t">{c}</span><input id="cl{i}" type="file" accept="image/png,image/jpeg,image/webp" aria-describedby="cl{i}m"></label><button type="button" id="cl{i}x" class="kn-lk" hidden>{rem}</button></div><p class="kn-n" id="cl{i}m" role="status">{note}</p></div>'
    ds = "".join(f'<label><input type="radio" name="clD" value="{d[0]}"{" checked" if not i else ""}><span class="cl-d" data-d="{d[0]}" data-bn-skip><img src="images/calendar/d-{d[0]}.webp" width="{360}" height="{270 if d[0] == "desk" else 460 if d[0] == "poster" else 509}" alt="" decoding="async"{" loading=\"lazy\"" if i > 5 else ""}></span><b>{d[1 + l]}</b></label>' for i, d in enumerate(DS))
    cs = "".join(f'<label><input type="radio" name="clC" value="{c[0]}"{" checked" if not i else ""}><span><i class="c-{c[0]}"></i>{c[1 + l]}</span></label>' for i, c in enumerate(CS))
    LN = ("PNG या JPG। यह आपके फ़ोन में ही रहता है।", "PNG or JPG. It stays on your phone.")[l]; HN = ("दुकान या अपने इष्ट देव की तस्वीर, इस डिज़ाइन में लगेगी। न लगाएँ तो मंदिर का चित्र रहेगा।", "Your shop or your deity, for this design. Without a photo the temple picture stays.")[l]
    form = f'''<section id="form">
      <h1>{t["h1"]}<i> </i><span>{t["h1s"]}</span></h1>
      <p class="rp-lead">{t["lead"]}</p>
      <form id="clF" class="kn-f" novalidate autocomplete="off">
        <div class="kn-r"><label class="kn-l" for="clS">{t["name"]}</label><input id="clS" type="text" class="kn-i" maxlength="60" autocapitalize="words" spellcheck="false" placeholder="{t["namep"]}">{e}</div>
        <fieldset class="kn-r cl-w"><legend>{t["design"]}</legend><div class="cl-ds">{ds}</div></fieldset>
        <fieldset class="kn-r"><legend>{t["color"]}</legend><div class="kn-g two cl-c">{cs}</div></fieldset>
        <fieldset class="kn-r"><legend>{t["size"]}</legend><div class="kn-g two" id="clZ"></div></fieldset>
        <div class="rp-pg cl-pg" id="clPg" tabindex="0" role="group" aria-label="{t["pages"]}"></div>
        <button type="button" id="clAll" class="kn-btn line cl-all">{t["all"]}</button>
        <div class="kn-r"><label class="kn-l" for="clA">{t["addr"]}</label><input id="clA" type="text" class="kn-i" maxlength="120" spellcheck="false" placeholder="{t["addrp"]}">{e}</div>
        <div class="kn-r"><label class="kn-l" for="clP">{t["phone"]}</label><input id="clP" type="tel" class="kn-i" maxlength="40" placeholder="98XXXXXXXX">{e}</div>
        <div class="kn-r"><label class="kn-l" for="clT">{t["line"]}{o}</label><input id="clT" type="text" class="kn-i" maxlength="80" placeholder="{t["linep"]}"></div>
        {up("L", 0, "", t["logo"], t["logoc"], t["logox"], LN)}
        {up("H", 0, " hidden", t["photo"], t["photoc"], t["photox"], HN)}
        <div class="gm-go"><button type="submit" class="kn-btn">{t["wa"]}</button><button type="button" id="clPay" class="kn-btn line">{t["pay"]}</button><p class="kn-n">{t["note"]} <a class="kn-lk" href="samples/dukaan-calendar-2027-sample.pdf" target="_blank" rel="noopener">{t["samp"]}</a></p></div>
      </form>
    </section>'''.replace('id="clHw"', 'id="clPw"')
    ol = lambda i, S: f'<section class="rp-s" id="{i}"><h2>{S[0][l]}</h2>\n      <ol class="rp-ol">' + "".join(f'<li><span>{a[l]}{f"<small>{b[l]}</small>" if b else ""}</span></li>' for a, b in S[1]) + "</ol>" + (f'<p class="kn-n"><a class="kn-lk" href="panchang-calendar-kaise-banwaye.html">{t["how"]}</a></p>' if i == "print" else "") + "</section>"
    q = "".join(f"<details><summary>{a[l]}</summary><p>{b[l]}</p></details>" for a, b in FAQ)
    return form, ol("contents", GET), ol("print", PRT), q

def write(f, l):
    s = open(f, encoding="utf-8").read(); form, get, prt, q = main(l); z = lambda a, b, r, s: re.subn(a, lambda m: r, s, count=1, flags=re.S)
    for a, r in ((r'<section id="form">.*?</section>', form), (r'<section class="rp-s" id="contents">.*?</section>', get), (r'<section class="rp-s" id="print">.*?</section>', prt), (r'(?<=</h2>)<details>.*</details>', q)):
        s, n = z(a, 0, r, s); assert n == 1, (f, a)
    T, D = W["title"][l], W["desc"][l]; s = re.sub(r"<title>.*?</title>", lambda m: f"<title>{T}</title>", s); s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m[1] + D, s); s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + T.replace(" | Jyotish Tark", ""), s); s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m[1] + D, s)
    def ld(m):
        j = json.loads(m[1])
        for g in j["@graph"]:
            if g["@type"] == "Service": g["description"] = D; g["offers"]["price"] = P
            if g["@type"] == "FAQPage": g["mainEntity"] = [{"@type": "Question", "name": a[l], "acceptedAnswer": {"@type": "Answer", "text": b[l]}} for a, b in FAQ]
        return '<script type="application/ld+json">' + json.dumps(j, ensure_ascii=False) + "</script>"
    s = re.sub(r'<script type="application/ld\+json">(.*?)</script>', ld, s, count=1, flags=re.S)
    s = s.replace("jt-p-calendar-en.js", "jt-p-calendar.js")
    if "jt-cal-design.js" not in s: s = re.sub(r'(<script src="jt-p-calendar\.js)', r'<script src="jt-cal-design.js?v=2" defer></script>\n\1', s, count=1)
    open(f, "w", encoding="utf-8").write(s)

write("dukaan-calendar-2027.html", 0); write("en/dukaan-calendar-2027.html", 1)
# Bengali words
BN = {v[0]: v[2] for k, v in W.items() if k not in ("title", "desc")}; BN.update({d[1]: d[3] for d in DS + CS})
for S in (GET, PRT):
    BN[S[0][0]] = S[0][2]
    for a, b in S[1]: BN[a[0]] = a[2]; BN.update({b[0]: b[2]} if b else {})
for a, b in FAQ: BN[a[0]] = a[2]; BN[b[0]] = b[2]
BN["दुकान या अपने इष्ट देव की तस्वीर, इस डिज़ाइन में लगेगी। न लगाएँ तो मंदिर का चित्र रहेगा।"] = "দোকান বা ইষ্টদেবতার ছবি, এই ডিজাইনে বসবে। না দিলে মন্দিরের ছবি থাকবে।"
D = "tools/bn/dict.json"; d = json.load(open(D, encoding="utf-8")); new = {k: v for k, v in BN.items() if d.get(k) != v}
print("bn words new or changed:", len(new)); [print("  was:", k[:50], "|", d[k][:50], "->", new[k][:50]) for k in new if k in d]
raw = open(D, encoding="utf-8").read(); d.update(new); ind = 1 if raw.startswith("{\n ") and not raw.startswith("{\n  ") else 2 if raw.startswith("{\n  ") else 0 if raw.startswith("{\n") else None
open(D, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=ind) + ("\n" if raw.endswith("\n") else ""))
f = "tools/bn/pages.py"; s = open(f, encoding="utf-8").read(); s, n = re.subn(r'("dukaan-calendar-2027\.html": \()"[^"]*", "[^"]*"', lambda m: m[1] + json.dumps(W["title"][2], ensure_ascii=False) + ", " + json.dumps(W["desc"][2], ensure_ascii=False), s); assert n == 1; open(f, "w", encoding="utf-8").write(s)
sys.exit(subprocess.run([sys.executable, "build.py", "dukaan-calendar-2027.html"], cwd="tools/bn").returncode)
