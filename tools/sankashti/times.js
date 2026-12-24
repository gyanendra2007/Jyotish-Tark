// Sankashti Chaturthi: Krishna chaturthi that is running at moonrise (New Delhi). If at moonrise on two days, the first; if on none, the second day.
const A=require('astronomy-engine');const D=864e5,IST=5.5*36e5;const obs=new A.Observer(28.6139,77.2090,216);const C=JSON.parse(process.argv[2]||'[]');
const el=t=>{const d=new Date(t),m=A.EclipticGeoMoon(d).lon,s=A.SunPosition(d).elon;return ((m-s)%360+360)%360};
const cross=(target,from)=>{const f=t=>((el(t)-target+540)%360)-180;let x=from;while(!(f(x)<=0&&f(x+36e5)>0&&Math.abs(f(x))<5))x+=36e5;let lo=x,hi=x+36e5;for(let i=0;i<30;i++){const m=(lo+hi)/2;f(m)<=0?lo=m:hi=m}return (lo+hi)/2};
const rise=(d,o)=>{const r=A.SearchAltitude('Moon',o||obs,+1,new Date(d+12*36e5),1,0);return r?r.date.getTime():null};  // the Moon's centre at the true horizon, after local noon (as the printed panchangs give it)
const f=t=>new Date(Math.round(t/6e4)*6e4+IST).toISOString().slice(0,16);
let out=[],x=Date.UTC(2026,11,20);const end=Date.UTC(2028,0,31);
while(x<end){const b=cross(216,x),e=cross(228,b);const day=Math.floor((b+IST)/D)*D-IST;let pick=null;
 for(const d of [day,day+D]){const m=rise(d);if(m&&m>=b&&m<=e){pick=[d,m];break}}
 if(!pick)pick=[day+D,rise(day+D)];
 out.push({day:f(pick[0]).slice(0,10),b:f(b),e:f(e),moon:f(pick[1]),c:C.map((c,i)=>f(rise(pick[0],new A.Observer(c[0],c[1],0))+(i===C.length-1?15*6e4:0)))});x=e+20*D}
console.log(JSON.stringify(out,null,0));
