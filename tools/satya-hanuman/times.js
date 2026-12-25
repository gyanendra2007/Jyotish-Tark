// Purnima vrat days (New Delhi): the first day if purnima begins before midday, otherwise the next one.
const A=require('astronomy-engine');const D=864e5,H=36e5,I=198e5,o=new A.Observer(28.6139,77.209,0);
const f=t=>new Date(Math.round(t/6e4)*6e4+I).toISOString().slice(0,16);
const el=t=>{const d=new Date(t);return ((A.EclipticGeoMoon(d).lon-A.SunPosition(d).elon)%360+360)%360};
const cr=(T,from)=>{const g=t=>((el(t)-T+540)%360)-180;let x=from;while(!(g(x)<=0&&g(x+H)>0&&Math.abs(g(x))<5))x+=H;let a=x,b=x+H;for(let i=0;i<30;i++){const m=(a+b)/2;g(m)<=0?a=m:b=m}return a};
let x=Date.UTC(2026,11,26);const out=[];
while(x<Date.UTC(2028,0,20)){const s=cr(168,x),e=cr(180-1e-9,s),d=Math.floor((s+I)/D)*D-I,n=A.SearchHourAngle('Sun',o,0,new Date(d+3*H)).time.date.getTime();out.push({day:f(s<n?d:d+D).slice(0,10),b:f(s),e:f(e)});x=e+D}
console.log(JSON.stringify(out));
