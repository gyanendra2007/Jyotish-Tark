// ghatasthapana is best from sunrise until Vaidhriti yoga begins
// Mahashivratri (four prahars, nishita), Holika Dahan (pradosh), Chaitra Navratri (ghatasthapana, Ram Navami midday) of 2027.
// argument: JSON [[lat,lon,minutes from IST],...]
const A=require('astronomy-engine');const D=864e5,H=36e5,I=198e5;const C=JSON.parse(process.argv[2]).map(c=>[new A.Observer(c[0],c[1],0),c[2]||0]);
const f=(t,z=0)=>new Date(Math.round(t/6e4)*6e4+I+z*6e4).toISOString().slice(0,16);
const el=t=>{const d=new Date(t);return ((A.EclipticGeoMoon(d).lon-A.SunPosition(d).elon)%360+360)%360};
const cr=(T,from)=>{const g=t=>((el(t)-T+540)%360)-180;let x=from;while(!(g(x)<=0&&g(x+H)>0&&Math.abs(g(x))<5))x+=H;let a=x,b=x+H;for(let i=0;i<30;i++){const m=(a+b)/2;g(m)<=0?a=m:b=m}return a};
const day=(y,m,d)=>Date.UTC(y,m-1,d)-I;
const rise=(d,o)=>A.SearchRiseSet('Sun',o,1,new Date(d),1).date.getTime(),set=(d,o)=>A.SearchRiseSet('Sun',o,-1,new Date(d+6*H),1).date.getTime();
const aya=t=>{const T=(t/D+2440587.5-2451545)/36525;return 23.85305+1.396971*T+.000308*T*T};   // Lahiri (Chitrapaksha)
const yoga=t=>{const d=new Date(t);return (((A.EclipticGeoMoon(d).lon+A.SunPosition(d).elon-2*aya(t))%360+360)%360)/(360/27)};
const out={shiv:{b:f(cr(336,day(2027,3,5))),e:f(cr(348,day(2027,3,6))),c:[]},holi:{b:f(cr(168,day(2027,3,20))),m:f(cr(174,day(2027,3,21))),e:f(cr(180-1e-9,day(2027,3,21))),c:[]},nav:{b:f(cr(0,day(2027,4,6))),e:f(cr(12,day(2027,4,6))),t:[],c:[]}};
for(const [o,z] of C){
 let s=set(day(2027,3,6),o),r=rise(day(2027,3,7),o),n=(r-s);out.shiv.c.push({p:[0,1,2,3,4].map(i=>f(s+n*i/4,z)),n:[f(s+n*7/15,z),f(s+n*8/15,z)]});
 s=set(day(2027,3,21),o);r=rise(day(2027,3,22),o);out.holi.c.push({p:[f(Math.max(s,cr(168,day(2027,3,20))),z),f(s+(r-s)/5,z)],r:f(r,z)});
 r=rise(day(2027,4,7),o);let v=r;while(Math.floor(yoga(v))!==26&&v<r+12*H)v+=6e4;
 const r2=rise(day(2027,4,15),o),s2=set(day(2027,4,15),o),d=(s2-r2)/5;out.nav.c.push({g:[f(r,z),f(v,z)],m:[f(r2+2*d,z),f(r2+3*d,z)]})}
for(let i=0;i<9;i++)out.nav.t.push(Math.floor(el(rise(day(2027,4,7+i),C[0][0]))/12)+1);
out.nav.ash=[f(cr(84,day(2027,4,12))),f(cr(96,day(2027,4,13))),f(cr(108,day(2027,4,14)))];
console.log(JSON.stringify(out));
