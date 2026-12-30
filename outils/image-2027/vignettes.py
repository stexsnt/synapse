# image de partage (1200 × 630) et icônes du site
import os
from playwright.sync_api import sync_playwright
from PIL import Image
R='/home/claude/synapse/2027/'
H='''<!DOCTYPE html><meta charset=utf-8><base href="http://localhost:8127/2027/"><link rel=stylesheet href="css/style.css"><style>body{padding:0;width:1200px;height:630px;overflow:hidden}h1{font:700 76px/1 var(--titre);letter-spacing:-2.8px;margin:0;position:absolute;left:56px;top:104px}b{position:absolute;left:56px;top:34px;font:700 34px/1 var(--titre);letter-spacing:-1px}b i{font-style:normal;color:var(--encre2)}canvas{position:absolute;left:0;top:290px}</style><b>synapse <i>2027</i></b><h1>Comprendre l’IA<br>pour ne pas la subir.</h1><canvas width=1200 height=340></canvas><script src="js/image.js"></script><script>Dessin.charger().then(()=>{const c=document.querySelector("canvas"),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,1200,340);const h=140,P=[1,.9,.55,.5,.1];for(let q=0;q<5;q++)for(let r=0;r<4;r++)Dessin.morceau(x,q,r,{x:q*240+(q?1:0),y:r*h-110+1,l:238,h:h-2},P[q]);document.title="ok"})</script>'''
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1200,'height':630}); g.goto('http://localhost:8127/2027/'); g.set_content(H); g.wait_for_timeout(1500); g.screenshot(path=R+'apercu.png'); b.close()
im=Image.open('/home/claude/refonte/oiseau.png').convert('RGB'); print(im.size)
k=im.width/2400; c=im.crop(tuple(int(v*k) for v in (1310,330,1910,930)))
os.makedirs(R+'icones',exist_ok=True)
for n in (180,192,512): c.resize((n,n),Image.LANCZOS).save(f'{R}icones/icone-{n}.png',optimize=True)
c.resize((48,48),Image.LANCZOS).save(R+'icones/icone-48.png',optimize=True)
i=Image.open(R+'apercu.png').convert('RGB'); i.quantize(200,dither=0).save(R+'apercu.png',optimize=True)
m=Image.new('RGB',(1730,630),'gray'); m.paste(i,(0,0)); m.paste(Image.open(R+'icones/icone-512.png'),(1210,0)); m.save('/tmp/vig.png')
