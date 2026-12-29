# makes samples/prashna-uttar-namuna-*.pdf and images/sample/prashna-*.webp from tools/ask/sample.json
import asyncio,json,base64,io,sys
from playwright.async_api import async_playwright
from PIL import Image
import h; from h import *
F2=h.F
for fam,pk in(("Tiro Bangla","tiro-bangla"),("Hind Siliguri","hind-siliguri")):
  for sub,rng in(("bengali","U+0951-0952,U+0964-0965,U+0980-09FE,U+200C-200D,U+20B9,U+25CC"),("latin","U+0000-00FF,U+2000-206F")):
    for w in((400,) if "Tiro" in fam else (500,700)): h.css+=f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(https://fonts.gstatic.com/zz-{pk}-{sub}-{w}-normal.woff2);unicode-range:{rng}}}"
async def rt(r):
  u=r.request.url
  if "/zz-" in u: n=u.split("/zz-")[1]; pk="tiro-bangla" if n.startswith("tiro") else "hind-siliguri"; return await r.fulfill(path=F2+f"@fontsource/{pk}/files/{n}",content_type="font/woff2",headers={"access-control-allow-origin":"*"})
  if "fonts.googleapis" in u: return await r.fulfill(body=h.css,content_type="text/css",headers={"access-control-allow-origin":"*"})
  return await route(r)
R="/home/claude/jyotish-tark/";D=json.load(open(R+"tools/ask/sample.json"))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(locale="hi-IN",timezone_id="Asia/Kolkata");await c.route("**/*",rt);g=await c.new_page();g.on("pageerror",lambda e:print("PE",e));await g.goto(B+"malik-kundali.html");await g.wait_for_timeout(1200)
    for l in("hi","en","bn"):
      d=dict(D[l],hd=D["hd"],lang=l,sample=True,date=1798520000000)
      r=await g.evaluate("""async d=>{const P=await JTKundaliPDF.pages(d),b=await JTTarotPDF.pdf(P),a=new Uint8Array(await b.arrayBuffer());let s="";for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return {pdf:btoa(s),im:P.map(c=>c.toDataURL("image/png"))}}""",d)
      open(R+f"samples/prashna-uttar-namuna-{l}.pdf","wb").write(base64.b64decode(r["pdf"]));I=[Image.open(io.BytesIO(base64.b64decode(x.split(",")[1]))).convert("RGB") for x in r["im"]]
      for i in I[:2]: i.resize((900,1273),Image.LANCZOS).save(R+f"images/sample/prashna-{l}-{I.index(i)+1}.webp",quality=80)
      S=Image.new("RGB",(700*len(I),990));[S.paste(i.resize((695,983)),(k*700,0)) for k,i in enumerate(I)];S.save(f"/tmp/S-{l}.png");print(l,len(I),len(r["pdf"])*3//4)
    await b.close()
asyncio.run(m())
