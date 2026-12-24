// Pradosh Vrat: trayodashi running in pradosh kaal (sunset to one fifth of the night). Both evenings touched: the longer overlap, the first if equal.
// argument: JSON [[lat,lon,minutes from IST],...]; the first city (New Delhi) decides the day
const A=require('astronomy-engine');const D=864e5,I=198e5;const C=JSON.parse(process.argv[2]).map(c=>[new A.Observer(c[0],c[1],0),c[2]||0]);
const el=t=>{const d=new Date(t);return ((A.EclipticGeoMoon(d).lon-A.SunPosition(d).elon)%360+360)%360};
const f=(t,z=0)=>new Date(Math.round(t/6e4)*6e4+I+z*6e4).toISOString().slice(0,16);
const cr=(T,from)=>{const g=t=>((el(t)-T+540)%360)-180;let x=from;while(!(g(x)<=0&&g(x+36e5)>0&&Math.abs(g(x))<5))x+=36e5;let a=x,b=x+36e5;for(let i=0;i<30;i++){const m=(a+b)/2;g(m)<=0?a=m:b=m}return a};
const eve=(d,o)=>{const s=A.SearchRiseSet('Sun',o,-1,new Date(d+6*36e5),1).date.getTime(),r=A.SearchRiseSet('Sun',o,1,new Date(s),1).date.getTime();return [s,s+(r-s)/5]};
let x=Date.UTC(2026,11,25);const out=[];
while(x<Date.UTC(2028,0,28)){const a=cr(144,x),b=cr(324,x),s=Math.min(a,b),k=s!==a,e=cr(k?336:156,s),day=Math.floor((s+I)/D)*D-I;let best=null;
 for(const d of [day,day+D]){const [p,q]=eve(d,C[0][0]),st=Math.max(p,s),en=Math.min(q,e),ov=en-st;if(!best||ov>best.ov+6e4)best={ov,d}}
 out.push({day:f(best.d).slice(0,10),k:k?1:0,b:f(s),e:f(e),c:C.map(([o,z])=>{const [p,q]=eve(best.d,o);return [f(Math.max(p,s),z),f(Math.min(q,e),z)]})});x=e+D}
console.log(JSON.stringify(out));
