/* Reel maker (reel.html, owner only): what the pandit ji voice says on each slide, and the voice itself.
   The voice comes the same way as on awaaz.html: one short-lived token per slide ("voicetest" in Code.gs), then Gemini Live
   straight from this browser. Works only in the browser that is in owner mode. */
(function(){
"use strict";
var API="https://script.google.com/macros/s/AKfycbw1dACJE9HKwOxwmsMlTJQWP3mQ2BsoIXme2FpHO1WnWut2O3_4slsNQkM1RlKCfgNr/exec";
var WS="wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=";
var N="शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ".split(" ");
function part(h,pm){if(!pm)return h===12||h<4?"रात":"सुबह";return h===12||h<4?"दोपहर":h<7?"शाम":"रात";}
function one(h,m,ap,noPart){h=+h;m=+m;return (noPart?"":part(h,ap==="PM")+" ")+N[h]+(m?" बजकर "+N[m]+" मिनट":" बजे");}
// "11:47 AM - 12:29 PM" → "सुबह ग्यारह बजकर सैंतालीस मिनट से दोपहर बारह बजकर उनतीस मिनट तक"
function range(s){var a=String(s).match(/(\d+):(\d+) ([AP]M)/g)||[];if(a.length<2)return "";var t=a.map(function(x){return x.match(/(\d+):(\d+) ([AP]M)/);});
  var p0=part(+t[0][1],t[0][3]==="PM"),p1=part(+t[1][1],t[1][3]==="PM");return one(t[0][1],t[0][2],t[0][3])+" से "+one(t[1][1],t[1][2],t[1][3],p0===p1)+" तक";}
function at(s){var t=String(s).match(/(\d+):(\d+) ([AP]M)/);return t?one(t[1],t[2],t[3]):"";}
// "कृष्ण पंचमी (02:58 PM तक), उपरांत षष्ठी" → name, until, next
function limb(s){s=String(s||"");var nm=s.replace(/\s*\(.*$/,"").replace(/,.*$/,"").trim(),t=s.match(/(\d+):(\d+) ([AP]M)(?: \((\d+) ([A-Za-z]+)\))?/),nx=(s.match(/उपरांत\s+([^(,]+)/)||[])[1];
  return {name:nm,till:t?(t[4]&&part(+t[1],t[3]==="PM")!=="रात"?"कल ":"")+one(t[1],t[2],t[3])+" तक":"",next:(nx||"").trim()};}
function limbSay(s){var l=limb(s);return l.name+(l.till?", "+l.till:"")+(l.till&&l.next?", फिर "+l.next:"");}

// what we tell about Jyotish Tark: only things that are really on the website today
var PROMO={
 site:{n:"ज्योतिष तर्क क्या है",t:"ज्योतिष तर्क क्या है?",r:["🔮 मुफ़्त जन्म कुंडली","🌅 रोज़ का पंचांग और राशिफल","📿 व्रत कथाएँ, स्तोत्र और चालीसा","💬 अपने सवाल का उत्तर"],f:"ज्योतिष — डर से नहीं, तर्क से",
  s:"एक ज़रूरी बात। ज्योतिष तर्क पर हम ज्योतिष को डर से नहीं, तर्क से समझाते हैं। मुफ़्त कुंडली, रोज़ का पंचांग, राशिफल और व्रत कथाएँ, सब एक जगह, आसान हिंदी में। नाम याद रखिए, ज्योतिष तर्क डॉट इन।",
  s2:"अगर आप पहली बार आए हैं, तो बता दूँ, ज्योतिष तर्क एक वेबसाइट है जहाँ हर बात का कारण भी बताया जाता है। कुंडली, पंचांग, व्रत कथा और स्तोत्र, सब मुफ़्त पढ़िए। पता है, ज्योतिष तर्क डॉट इन।"},
 kundali:{n:"मुफ़्त कुंडली",t:"अपनी कुंडली मुफ़्त बनाएँ",r:["1️⃣ वेबसाइट खोलिए","2️⃣ जन्म की तारीख़, समय, स्थान भरिए","3️⃣ कुंडली तुरंत सामने"],f:"राशिफल सबका एक, कुंडली सिर्फ़ आपकी",
  s:"एक बात और। राशिफल लाखों लोगों का एक ही होता है, पर जन्म कुंडली सिर्फ़ आपकी होती है। ज्योतिष तर्क डॉट इन पर अपनी कुंडली मुफ़्त बनाइए। बस जन्म की तारीख़, समय और स्थान चाहिए।",
  s2:"क्या आपने अपनी जन्म कुंडली देखी है? ज्योतिष तर्क डॉट इन पर जन्म की तारीख़, समय और स्थान भरिए, कुंडली तुरंत बन जाएगी, बिल्कुल मुफ़्त। अपने परिवार की भी बना सकते हैं।"},
 tarot:{n:"टैरो: रोज़ 11 मुफ़्त उत्तर",t:"मन में कोई सवाल है?",r:["🃏 सवाल सोचिए, कार्ड चुनिए","📖 रोज़ 11 पूरे उत्तर मुफ़्त"],f:"उत्तर AI एक्सपर्ट तैयार करते हैं",
  s:"मन में कोई सवाल अटका है? ज्योतिष तर्क डॉट इन पर टैरो कार्ड चुनिए, और अपने सवाल का उत्तर पढ़िए। तीन पूरे उत्तर बिल्कुल मुफ़्त हैं।",
  s2:"हाँ या ना, रुकूँ या बढ़ूँ, ऐसा कोई सवाल है? ज्योतिष तर्क डॉट इन पर अपना सवाल लिखिए और टैरो कार्ड चुनिए। पहले तीन पूरे उत्तर मुफ़्त मिलते हैं।"},
 call:{n:"एक्सपर्ट कॉल: 2 मिनट मुफ़्त",t:"ज्योतिष एक्सपर्ट से बात",r:["📞 फ़ोन की तरह बोलकर पूछिए","🎁 पहले 2 मिनट मुफ़्त"],f:"यह कॉल AI एक्सपर्ट से होती है",
  s:"अपनी कुंडली पर बोलकर सवाल पूछना है? ज्योतिष तर्क डॉट इन पर ज्योतिष एक्सपर्ट से बात कीजिए। पहले दो मिनट मुफ़्त हैं।",
  s2:"लिखने का मन नहीं है? ज्योतिष तर्क डॉट इन पर ज्योतिष एक्सपर्ट को कॉल कीजिए और अपनी कुंडली पर सवाल पूछिए। शुरू के दो मिनट मुफ़्त मिलते हैं।"}};
var ORDER=["kundali","site","tarot","kundali","call","site","kundali"];   // Sunday … Saturday, for "रोज़ अलग"
function promo(k,wd){return PROMO[k]||PROMO[ORDER[wd]];}

// ---------- the voice ----------
function ls(k){try{return localStorage.getItem(k)||"";}catch(e){return "";}}
function bytes(b){var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
function call(b){b.owner=ls("jt-owner")||undefined;return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(b)}).then(function(r){return r.json();}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)||"net");return r;});}
function token(voice,persona,mode){return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"voicetest",voice:voice,persona:persona,reel:mode||(window.JTReelVoice.lang==="en"?"en":true),owner:ls("jt-owner")||undefined,pass:window.JTReelVoice.pass})}).then(function(r){return r.json();}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)||"net");return r;});}
function speak(voice,persona,text,mode){
  return token(voice,persona,mode).then(function(r){return new Promise(function(res,rej){
    var ws=new WebSocket(WS+encodeURIComponent(r.token)),bits=[],rate=24000,heard="",done=false;
    var to=setTimeout(function(){end(new Error("समय पूरा"));},75000);
    function end(e){if(done)return;done=true;clearTimeout(to);try{ws.close();}catch(x){}
      if(e)return rej(e);var n=bits.reduce(function(a,b){return a+b.length;},0),u=new Uint8Array(n),o=0;bits.forEach(function(b){u.set(b,o);o+=b.length;});
      if(n<4800)return rej(new Error("ख़ाली आवाज़"));res({pcm:new Int16Array(u.buffer,0,n>>1),rate:rate,heard:heard.trim()});}
    function got(t){var m;try{m=JSON.parse(t);}catch(e){return;}
      if(m.setupComplete)ws.send(JSON.stringify({clientContent:{turns:[{role:"user",parts:[{text:text}]}],turnComplete:true}}));
      var c=m.serverContent;if(!c)return;if(c.outputTranscription&&c.outputTranscription.text)heard+=c.outputTranscription.text;
      ((c.modelTurn||{}).parts||[]).forEach(function(p){if(p.inlineData&&p.inlineData.data){var q=/rate=(\d+)/.exec(p.inlineData.mimeType||"");if(q)rate=+q[1];bits.push(bytes(p.inlineData.data));}});
      if(c.turnComplete)setTimeout(end,350);}   // the last words of the transcript come a moment after the sound
    ws.onopen=function(){ws.send(JSON.stringify({setup:r.setup}));};
    var q=Promise.resolve();   // the parts are taken strictly in the order they came
    ws.onmessage=function(e){q=q.then(function(){return typeof e.data==="string"?e.data:e.data&&e.data.text?e.data.text():"";}).then(got,function(){});};
    ws.onclose=function(e){setTimeout(function(){end(new Error("कनेक्शन बंद "+e.code+" "+String(e.reason||"").slice(0,80)));},400);};
  });});
}
// cut silence at both ends and shorten long silences inside to 0.38 s, so the reel does not drag
function tidy(pcm,rate){
  var F=Math.round(rate/100),n=Math.floor(pcm.length/F),lv=[],pk=300,i,j;
  for(i=0;i<n;i++){var e=0;for(j=0;j<F;j++){var v=pcm[i*F+j];e+=v*v;}lv[i]=Math.sqrt(e/F);if(lv[i]>pk)pk=lv[i];}
  var q=lv.map(function(x){return x<pk*0.03;}),a=0,b=n-1;while(a<n&&q[a])a++;while(b>a&&q[b])b--;a=Math.max(0,a-4);b=Math.min(n-1,b+12);
  var keep=[],run=0;for(i=a;i<=b;i++){run=q[i]?run+1:0;if(run<=38)keep.push(i);}
  var out=new Float32Array(keep.length*F),mx=1;for(i=0;i<keep.length;i++)for(j=0;j<F;j++){var s=pcm[keep[i]*F+j]/32768;out[i*F+j]=s;if(Math.abs(s)>1/mx)mx=1/Math.abs(s);}
  // a tiny fade at every join, so no click is heard
  for(i=1;i<keep.length;i++)if(keep[i]!==keep[i-1]+1)for(j=0;j<60;j++){out[i*F-1-j]*=j/60;out[i*F+j]*=j/60;}
  var gain=Math.min(mx*0.9,2.5);for(i=0;i<out.length;i++)out[i]*=gain;
  return out;
}
function words(s){return String(s).toLowerCase().replace(/[।,.?!…:;"“”\-–—’']/g," ").replace(/[़ँं]/g,"").split(/\s+/).filter(Boolean);}
// how much of the text was really said (needs the transcript; null when the server does not send it)
function match(text,heard){if(/[\u0980-\u09FF]/.test(text)||(/[A-Za-z]{3}/.test(text)&&window.JTReelVoice.lang!=="en"))return null;if(!heard||!/[\u0900-\u097F]/.test(heard)&&window.JTReelVoice.lang!=="en")return null;var h=words(heard),w=words(text),k=0;w.forEach(function(x){var i=h.indexOf(x);if(i>=0){k++;h.splice(i,1);}});return k/Math.max(1,w.length);}
// the voice sometimes says its last sentence twice. In the transcript the end then stands there two times, though the text has it once
// the same word, however it was written down
function like(a,b){if(a===b)return true;var x=a.replace(/ये/g,"ए").replace(/यी/g,"ई"),y=b.replace(/ये/g,"ए").replace(/यी/g,"ई");if(x===y)return true;var m=Math.min(x.length,y.length);return m>3&&Math.abs(x.length-y.length)<3&&x.slice(0,m-1)===y.slice(0,m-1);}
function twice(text,heard){var W=words(text),H=words(heard||""),i,n=W.length;
  // where does the text end in what was heard? Two words or more after that place were not in the text any more
  if(n>5&&H.length>5){for(i=Math.floor(H.length*0.45);i+3<=H.length;i++)if(like(H[i],W[n-3])&&like(H[i+1],W[n-2])&&like(H[i+2],W[n-1])){var inner=0,z;for(z=0;z+3<n;z++)if(like(W[z],W[n-3])&&like(W[z+1],W[n-2])&&like(W[z+2],W[n-1]))inner++;if(!inner&&H.length-i-3>=2)return true;break;}}
  var tail=function(a){for(var k=Math.min(40,a.length>>1);k>2;k--){var same=0,i,n=a.length;for(i=0;i<k;i++)if(like(a[n-k+i],a[n-2*k+i]))same++;if(same>=Math.ceil(k*0.8))return k;}return 0;};var h=words(heard||"");return h.length>5&&tail(h)>0&&!tail(words(text));}
// how fast this voice speaks, learned from its own good lines: a line that takes far longer than usual has something said twice or added
var pace={};
function slow(v,mode,t,sec){var a=pace[v+mode]||[];if(a.length<6||t.length<40)return false;var s=a.slice().sort(function(x,y){return x-y;}),m=s[s.length>>1];return sec>t.length/m*1.15+0.5;}
var cache={};
function key(v,p,t){return v+"|"+p+"|"+t;}
function get(v,p,t){return cache[key(v,p,t)]||null;}
// mode: how the voice is told to read ("live", "live_bn", "live_en" for live-desk.html); left out, it is the reel voice
function make(v,p,t,again,mode){
  var k=key(v,p,t);if(cache[k]&&!again)return Promise.resolve(cache[k]);
  function once(){return speak(v,p,t,mode).then(function(r){var d=tidy(r.pcm,r.rate),sec=d.length/r.rate,m=match(t,r.heard),low=t.length/26,high=t.length/5+4;
    return {data:d,rate:r.rate,sec:sec,heard:r.heard,good:sec>=low&&sec<=high&&(m===null||m>=0.6),ok:sec>=low&&sec<=high&&(m===null||m>=0.6)&&!twice(t,r.heard)&&!(mode&&slow(v,mode,t,sec))};});}
  function learn(a){if(a.ok&&mode&&t.length>39){var l=pace[v+mode]=pace[v+mode]||[];l.push(t.length/a.sec);if(l.length>40)l.shift();}return a;}
  // of two lines that are both complete, the shorter one is the one without the repetition
  function better(a,b){return b.ok||!a.sec?b:b.good&&a.good?(b.sec<a.sec?b:a):a;}
  // two tries of nearly the same length, and no repetition in the words: this line is simply a slow one
  function same(a,b){return a.good&&b.good&&Math.abs(a.sec-b.sec)<0.05*a.sec&&!twice(t,a.heard)&&!twice(t,b.heard);}
  return once().then(function(a){if(a.ok)return learn(a);return once().then(function(b){var eq=same(a,b);b=better(a,b);if(b.ok||!mode||eq)return learn(b);return once().then(function(c){return learn(better(b,c));},function(){return b;});},function(){return a;});},function(e){if(/owner|off|voice/.test(e.message))throw e;return new Promise(function(r){setTimeout(r,1500);}).then(once);}).then(function(a){cache[k]=a;return a;});
}
// three at a time
function all(v,p,list,tell){var i=0,n=0,todo=list.filter(function(t,j){return t&&list.indexOf(t)===j&&!get(v,p,t);});if(!todo.length)return Promise.resolve();
  function next(){if(i>=todo.length)return Promise.resolve();var t=todo[i++];return make(v,p,t).then(function(){n++;tell(n,todo.length);return next();});}
  tell(0,todo.length);return Promise.all([next(),next(),next()]);}
window.JTReelVoice={twice:twice,drop:function(v,p,t){delete cache[key(v,p,t)];},call:call,lang:"hi",N:N,range:range,at:at,limbSay:limbSay,PROMO:PROMO,promo:promo,make:make,get:get,all:all,tidy:tidy,match:match,isOwner:function(){return !!ls("jt-owner");}};
})();
