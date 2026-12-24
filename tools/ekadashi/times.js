const A=require('astronomy-engine');const D=864e5,IST=5.5*36e5;const obs=new A.Observer(28.6139,77.2090,216);
const el=t=>{const m=A.EclipticGeoMoon(t).lon,s=A.SunPosition(t).elon;return ((m-s)%360+360)%360};
const cross=(target,from)=>{let a=from,f=t=>((el(new Date(t))-target+540)%360)-180;let x=a;while(!(f(x)<=0&&f(x+36e5)>0&&Math.abs(f(x))<5))x+=36e5;let lo=x,hi=x+36e5;for(let i=0;i<30;i++){const m=(lo+hi)/2;f(m)<=0?lo=m:hi=m}return (lo+hi)/2};
const day0=(y,m,d)=>Date.UTC(y,m-1,d)-IST;
const sr=d=>A.SearchRiseSet('Sun',obs,+1,new Date(d),1).date.getTime(), ss=d=>A.SearchRiseSet('Sun',obs,-1,new Date(d+6*36e5),1).date.getTime();
const r5=t=>Math.round(t/6e4)*6e4;
function info(y,m,d,second){const F=day0(y,m,d);let t=el(new Date(F+12*36e5));const kr=t>200;const st=kr?300:120;const b=cross(st,F-2.5*D),e=cross(st+12,b+36e5),dw=cross((st+24)%360,e+36e5);const hv=e+(dw-e)/4;
 const P=F+D,s=sr(P),l=(ss(P)-s)/5;let a=s,z=s+l,why='';
 if(!second){if(hv>s){if(hv<s+l)a=hv;else{a=s+3*l;z=s+4*l;why='hv'}} if(dw>s&&dw<z&&dw>a)z=dw}
 return {b,e,hv,dw,s,a,z,why}}
const f=t=>new Date(r5(t)+IST).toISOString().slice(5,16).replace('T',' ');
module.exports={info,f,r5,IST};
if(require.main===module){for(const [n,...x] of [['Saphala ref 2/2:24P 3/4:08P par 7:15-9:19',2027,1,3],['Putrada ref 10:26A 18, 7:49A 19, HV 1:02P par 1:35-3:42P',2027,1,18],['Putrada2 par 20 7:14-9:21',2027,1,19,1],['Nirjala ref 2:11A 14,2:07A 15,HV 8:13 par 1:45-4:33P',2027,6,14],['Devshayani ref 12:08P 13,1:10P 14 dw 2:40P par 5:33-8:19',2027,7,14],['Mohini ref (5:47A..)',2027,5,16],['Apara',2027,6,1],['Yogini',2027,6,30],['Kamika',2027,7,29],['Rama',2027,10,25]]){const i=info(...x);console.log(n,'=>',f(i.b),'|',f(i.e),'| hv',f(i.hv),'dw',f(i.dw),'| par',f(i.a),'-',f(i.z),i.why)}}
