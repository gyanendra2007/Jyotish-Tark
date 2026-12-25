// Sunrise, sunset of 14 Jan, 15 Jan, 11 Feb 2027 and the Sun's entry into sidereal Capricorn. argument: JSON [[lat,lon,minutes from IST],...]
const A=require('astronomy-engine');const D=864e5,H=36e5,I=198e5;const C=JSON.parse(process.argv[2]).map(c=>[new A.Observer(c[0],c[1],0),c[2]||0]);
const f=(t,z=0)=>new Date(Math.round(t/6e4)*6e4+I+z*6e4).toISOString().slice(0,16);
const day=(m,d)=>Date.UTC(2027,m-1,d)-I;
const rise=(d,o)=>A.SearchRiseSet('Sun',o,1,new Date(d),1).date.getTime(),set=(d,o)=>A.SearchRiseSet('Sun',o,-1,new Date(d+6*H),1).date.getTime();
const aya=t=>{const T=(t/D+2440587.5-2451545)/36525;return 23.85305+1.396971*T+.000308*T*T};
let a=day(1,14),b=day(1,16);for(let i=0;i<40;i++){const m=(a+b)/2;(A.SunPosition(new Date(m)).elon-aya(m)<270)?a=m:b=m}
console.log(JSON.stringify({s:f(a),c:C.map(([o,z])=>{const r=rise(day(1,15),o),s=set(day(1,15),o),r2=rise(day(2,11),o),s2=set(day(2,11),o);return {l:f(set(day(1,14),o),z),p:[f(r,z),f(r+(s-r)/6,z),f(s,z)],v:[f(r2,z),f((r2+s2)/2,z)]}})}));
