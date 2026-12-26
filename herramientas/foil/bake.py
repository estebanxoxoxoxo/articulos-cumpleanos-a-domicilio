"""Genera los relieves de los números (assets/img/foil/N.jpg). La web no lo necesita para funcionar.
Requiere Python 3 con Pillow y un compilador de C. Uso, desde una copia de esta carpeta:
  cc -O3 -ffast-math sim.c -o sim -lm && cc -O3 -ffast-math pack.c -o pack -lm && cc -O3 dil.c -o dil
  python3 bake.py 0123456789 .5 5000 .03 .00016   # deja oN.f32
  ./pack o3.f32 > a3.raw                          # gris de 1408x2020; guardar como JPEG calidad 88
Las formas están en G, el grosor en AN y la boquilla en CUELLO."""
import subprocess,sys,json,math,os
from PIL import Image,ImageDraw,ImageFilter
from concurrent.futures import ThreadPoolExecutor
# Caja 120 x 172 (margen 10). Trazos gordos con esquinas, luego redondeados
X,Y=120,172;K=8
def bez(p0,p1,p2,p3,n=24):
  r=[]
  for i in range(n+1):
    t=i/n;c=((1-t)**3,3*(1-t)**2*t,3*(1-t)*t*t,t**3);r.append(tuple(sum(k*p[a] for k,p in zip(c,(p0,p1,p2,p3))) for a in (0,1)))
  return r
def path(s):
  import re
  tk=re.findall(r'[MLC]|-?[\d.]+',s);i=0;P=[];cur=None
  while i<len(tk):
    c=tk[i];i+=1
    if c in 'ML': cur=(float(tk[i]),float(tk[i+1]));i+=2;P.append(cur)
    else:
      while i<len(tk) and tk[i] not in 'MLC':
        a=[float(z) for z in tk[i:i+6]];i+=6
        P+=bez(cur,a[:2],a[2:4],a[4:])[1:];cur=tuple(a[4:])
  return P
AN={0:41,1:43,2:40,3:36,4:29,5:37,6:39,7:40,8:35,9:39}  # ancho del trazo
R=11  # radio de las esquinas
G={0:['M60 30C81 30 90 50 90 85C90 120 81 140 60 140C39 140 30 120 30 85C30 50 39 30 60 30Z'],
1:['M30 56L64 32','M66 13L66 157'],
2:['M27 62C28 40 42 31 58 31C77 31 89 42 89 59C89 88 56 104 33 137L102 137'],
3:['M24 50C29 35 42 28 57 28C76 28 89 39 89 55C89 71 77 82 50 82C79 82 93 93 93 111C93 131 78 141 57 141C40 141 27 133 22 117'],
4:['M73 22L19 114L108 114','M83 24L83 156'],
5:['M37 14L37 84','M21 30L99 30','M37 82C44 75 53 72 62 72C82 72 94 86 94 106C94 128 79 141 57 141C40 141 27 133 22 118'],
6:['M84 34C52 40 30 68 30 103C30 127 42 140 61 140C80 140 91 128 91 109C91 90 80 79 62 79C46 79 34 89 31 103'],
7:['M17 32L103 32','M85 36C70 62 60 98 56 146'],
8:['M60 81C40 80 30 69 30 54C30 38 42 27 60 27C78 27 90 38 90 54C90 69 80 80 60 81C38 82 26 95 26 111C26 130 40 142 60 142C80 142 94 130 94 111C94 95 82 82 60 81Z'],
9:['M36 137C68 131 90 103 90 68C90 44 78 31 59 31C40 31 29 43 29 62C29 81 40 92 58 92C74 92 86 82 89 68']}
CUELLO={0:60,1:66,2:60,3:57,4:83,5:57,6:61,7:56,8:60,9:44}
def mask(d):
  W2=AN[d]
  im=Image.new('L',(X*K,Y*K),0);g=ImageDraw.Draw(im);w=(W2-2*R)/2
  for s in G[d]:
    cl=s.endswith('Z');P=path(s.rstrip('Z'))
    if not cl:  # el redondeo alarga las puntas: se recortan antes
      for _ in (0,1):
        q=R*.8
        while len(P)>2 and math.dist(P[0],P[1])<q: q-=math.dist(P[0],P[1]);P=P[1:]
        l=math.dist(P[0],P[1]);P[0]=tuple(a+(b-a)*q/l for a,b in zip(P[0],P[1]));P=P[::-1]
    for a,e in zip(P,P[1:]):
      dx,dy=e[0]-a[0],e[1]-a[1];l=math.hypot(dx,dy)
      if l<1e-6: continue
      nx,ny=-dy/l*w,dx/l*w
      g.polygon([(x*K,y*K) for x,y in ((a[0]+nx,a[1]+ny),(e[0]+nx,e[1]+ny),(e[0]-nx,e[1]-ny),(a[0]-nx,a[1]-ny))],fill=255)
    for p in P[1:-1] if not cl else P: g.ellipse([(p[0]-w)*K,(p[1]-w)*K,(p[0]+w)*K,(p[1]+w)*K],fill=255)
  open(f't{d}.raw','wb').write(im.tobytes())
  subprocess.run(['./dil',f't{d}.raw',f'd{d}.raw',str(im.width),str(im.height),str(R*K)],check=True)
  im=Image.frombytes('L',im.size,open(f'd{d}.raw','rb').read())
  im=im.filter(ImageFilter.GaussianBlur(2.2*K)).point(lambda v:255 if v>127 else 0);g=ImageDraw.Draw(im)
  x=CUELLO[d];col=im.crop((int(x*K),0,int(x*K)+1,Y*K)).tobytes();ys=max(i for i,v in enumerate(col) if v)/K
  g.polygon([((x-6)*K,(ys-3)*K),((x+6)*K,(ys-3)*K),((x+2.6)*K,(ys+6)*K),((x-2.6)*K,(ys+6)*K)],fill=255)
  im=im.filter(ImageFilter.GaussianBlur(1*K)).point(lambda v:255 if v>127 else 0)
  return im.resize((X*K//2,Y*K//2),0),(x,ys+5)
TW,TH=704,1010
if __name__=='__main__':
  h,N,kb,pr=sys.argv[2:6];nk={}
  def one(d):
    im,k=mask(d);nk[d]=k;open(f'm{d}.raw','wb').write(im.tobytes())
    subprocess.run(['./sim',f'm{d}.raw',str(im.width),str(im.height),str(K/2),h,N,f'o{d}.f32',str(TW*2),str(TH*2),kb,pr],check=True)
  with ThreadPoolExecutor(6) as e: list(e.map(one,[int(c) for c in sys.argv[1]]))
  json.dump(nk,open('necks'+sys.argv[1]+'.json','w'))
