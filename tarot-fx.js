/* Shared by the two tarot video makers: how the deck moves while it is shuffled, small card sounds, and the AI script. */
(function(){
"use strict";
function ease(k){k=Math.min(1,Math.max(0,k));return 1-Math.pow(1-k,3);}
function io(k){k=Math.min(1,Math.max(0,k));return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;}
// one riffle: the deck splits, the two halves fall into each other, the stack is squared. put(x,y,rot) draws a card back
function riffle(put,x,y,w,u){
  var N=30,i,s=io(u/.22),L=[],top=[];for(i=0;i<N;i++){
    var side=i%2?1:-1,at=.26+.5*i/N,k=io((u-at)/.14),px=x+side*w*.82*s*(1-k),lift=Math.sin(Math.PI*k)*-w*.16*(k>0&&k<1?1:0),h=(k>=1||s===0)?i*1.1:(i>>1)*2.2;
    (k>0?top:L).push([px,y-h+lift,side*.13*s*(1-k)]);}
  if(s<=0){for(i=0;i<N;i++)put(x,y-i*1.1,0);return;}
  L.concat(top).sort(function(a,b){return 0;}).forEach(function(c){put(c[0],c[1]+(u>.84?Math.sin((u-.84)/.16*Math.PI)*-w*.05:0),c[2]);});
}
// sounds made here, no files: tick = a card falling in a riffle, swish = a card moving, thud = the deck put down, chime = a card turned
var NB=null;
function noise(ctx){if(NB&&NB.sampleRate===ctx.sampleRate)return NB;var b=ctx.createBuffer(1,ctx.sampleRate*.4,ctx.sampleRate),d=b.getChannelData(0),i;for(i=0;i<d.length;i++)d[i]=Math.random()*2-1;return NB=b;}
function hit(ctx,dest,t,k){
  var P={tick:[3200,1.2,.035,.10],swish:[1500,.7,.20,.07],thud:[260,.8,.10,.22]}[k];if(!P)return;
  var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise(ctx);f.type='bandpass';f.frequency.setValueAtTime(P[0],t);if(k==='swish')f.frequency.linearRampToValueAtTime(P[0]*2.2,t+P[2]);f.Q.value=P[1];
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(P[3],t+(k==='swish'?P[2]*.4:.003));g.gain.exponentialRampToValueAtTime(.0004,t+P[2]);s.connect(f);f.connect(g);g.connect(dest);s.start(t,Math.random()*.1);s.stop(t+P[2]+.02);
}
// S: slides with d and fx=[[seconds,kind],…]
function sounds(ctx,dest,S){var at=ctx.currentTime;S.forEach(function(s){(typeof s.fx==='function'?s.fx(s):s.fx||[]).forEach(function(e){if(e[0]<s.d)hit(ctx,dest,at+e[0],e[1]);});at+=s.d;});}
function riffleFx(t0,len){var o=[],i;for(i=0;i<30;i++)o.push([t0+len*(.28+.5*i/30),'tick']);o.push([t0+len*.9,'thud']);return o;}

// ---------- the AI script, kept in this browser so a reload does not write it again ----------
var KEEP='jt_tarot_scripts';
function box(){try{return JSON.parse(localStorage.getItem(KEEP)||'{}')||{};}catch(e){return {};}}
function get(k){return box()[k]||null;}
function put(k,v){var b=box(),n=Object.keys(b);b[k]=v;b[k].at=Date.now();n=Object.keys(b).sort(function(a,c){return (b[c].at||0)-(b[a].at||0);});n.slice(24).forEach(function(x){delete b[x];});try{localStorage.setItem(KEEP,JSON.stringify(b));}catch(e){}}
function drop(k){var b=box();delete b[k];try{localStorage.setItem(KEEP,JSON.stringify(b));}catch(e){}}
// words used lately, so the next text finds other pictures
function lately(max){var b=box();return Object.keys(b).sort(function(a,c){return (b[c].at||0)-(b[a].at||0);}).slice(0,3).map(function(k){var v=b[k];return (v.piles||[v]).filter(Boolean).map(function(p){return [p.CARD1,p.CARD2,p.CARD3].filter(Boolean).join(' ');}).join(' ');}).join(' ').slice(0,max);}
var NAMES=/\b(Ace|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Page|Knight|Queen|King) of (Wands|Cups|Swords|Pentacles)\b|\bThe (Fool|Magician|High Priestess|Empress|Emperor|Hierophant|Lovers|Chariot|Hermit|Hanged Man|Devil|Tower)\b/g;
// is the text usable? every line there, sensible length, no card that is not on the table, no web address
function check(s,cards,long){var n=cards.map(function(c){return c.e;}),i,t,w;for(i=0;i<n.length;i++){t=s['CARD'+(i+1)]||'';w=t.split(/\s+/).length;if(long?w<35||w>130:w<14||w>60)return 'length';}
  t=Object.keys(s).map(function(k){return s[k];}).join(' ');if(/https?:|www\.|\.in\b|\.com\b|[\u0900-\u097F]/.test(t))return 'words';w=t.match(NAMES)||[];for(i=0;i<w.length;i++)if(n.indexOf(w[i])<0)return 'card '+w[i];return '';}
function write(b,cards){var V=window.JTReelVoice,n=0;b.action='tarotscript';return (function go(){return V.call(Object.assign({},b)).then(function(r){var e=check(r.s,cards,b.kind!=='short');if(!e&&(r.soft||[]).length>1)e='too sure';if(e)throw new Error(e);Object.keys(r.s).forEach(function(k){r.s[k]=r.s[k].replace(/\s+/g,' ').trim();if(/^KEY/.test(k))r.s[k]=r.s[k].replace(/[.]+$/,'');if(/^(OPEN|CARD|ANSWER|STEP)/.test(k)&&!/[.?!]$/.test(r.s[k]))r.s[k]+='.';});return r.s;}).catch(function(e){if(/owner|off/.test(e.message)||++n>2)throw e;return new Promise(function(ok){setTimeout(ok,2500);}).then(go);});})();}
// ---------- words for YouTube, by topic ----------
var ABOUT={Love:'A pick a card love tarot reading about feelings, silence, mixed signals and where a connection may be going. For singles, couples, a crush or an ex.',Career:'A pick a card career tarot reading about work, money, studies and the next practical step.',Money:'A pick a card money tarot reading about spending, saving, work and practical choices.',Healing:'A pick a card healing tarot reading about letting go, rest and getting your peace back.',Guidance:'A pick a card guidance tarot reading for the days when you want a clear and kind second opinion.',Weekly:'A pick a card tarot reading for the week, about what deserves your attention.',Friendship:'A tarot reading about friendship, trust and honest talk.','Yes or No':'A yes or no tarot reading. Think of one question, then pick a card.',Daily:'The tarot card of the day, with a short and practical reading.',Reading:'A three card tarot reading for a question from the comments.'};
var TAG={Love:['lovetarot','whatdotheythink'],Career:['careertarot','workadvice'],Money:['moneytarot','careertarot'],Healing:['healing','selfcare'],Guidance:['guidance','tarotguidance'],Weekly:['weeklytarot','tarotguidance'],Friendship:['friendship','tarotguidance'],'Yes or No':['yesornotarot','yesorno'],Daily:['dailytarot','cardoftheday'],Reading:['tarotanswers','askthecards']};
var WORDS={Love:'love tarot reading, how do they feel about me, what are they thinking, crush tarot, ex tarot, no contact tarot',Career:'career tarot, job tarot reading, work tarot, money tarot',Money:'money tarot, career tarot, finance tarot',Healing:'healing tarot, letting go tarot, shadow work',Guidance:'guidance tarot, message for you tarot, what do I need to hear',Weekly:'weekly tarot, tarot this week',Friendship:'friendship tarot, trust tarot','Yes or No':'yes or no tarot, yes no tarot reading, one question tarot',Daily:'daily tarot, tarot card of the day, tarot today',Reading:'three card tarot reading, tarot question answer'};
// the first title that fits into YouTube's 100 letters, never cut in the middle
function title(list){for(var i=0;i<list.length;i++)if(list[i].length<=100)return list[i];return list[list.length-1].slice(0,96).replace(/\s+\S*$/,'')+'…';}
function safe(t){return String(t).replace(/[<>]/g,'').slice(0,4900);}   // YouTube refuses < and > in a description
var FINE='A general reading, for reflection and entertainment. The voice is made with AI and the cards are shuffled at random by a computer. Not medical, legal or financial advice.';
window.JTTarotFx={ABOUT:ABOUT,TAG:TAG,WORDS:WORDS,FINE:FINE,title:title,safe:safe,ease:ease,io:io,riffle:riffle,riffleFx:riffleFx,sounds:sounds,get:get,put:put,drop:drop,lately:lately,write:write,check:check};
})();
