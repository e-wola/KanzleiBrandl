# Raw AI photos (src/img-raw) -> site/img. Cuts the figure out of its green background.
from PIL import Image, ImageFilter
import numpy as np, os
R='src/img-raw/'; O='site/img/'; os.makedirs(O,exist_ok=True)
a=np.asarray(Image.open(R+'anwalt-green.png').convert('RGB')).astype(np.float32)/255
r,g,b=a[...,0],a[...,1],a[...,2]; m=np.maximum(r,b); k=np.clip((g-m-.06)/(.52-.06),0,1); al=1-k          # matte
g2=np.minimum(g,np.maximum(m,(r+b)/2*1.02)); rgb=np.stack([r,g2,b],-1)                                     # despill
im=Image.fromarray((np.dstack([rgb,al])*255).round().clip(0,255).astype(np.uint8),'RGBA'); A=im.split()[3].filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7)); im.putalpha(A); bb=A.point(lambda v:255 if v>40 else 0).getbbox(); print('figure',im.size,bb); im=im.crop(bb); im.save('src/img-raw/anwalt.png')
def out(i,n,w,q=80): i=i.copy(); i.thumbnail((w,4000),Image.LANCZOS); i.save(O+n+'.webp',quality=q,method=6); print(n,i.size,os.path.getsize(O+n+'.webp')//1024,'KB')
out(im,'anwalt',1000,86); out(im,'anwalt-m',800,82); out(im,'anwalt-s',560,82)
for n,w in (('buero',1536),('beratung',1344),('brief',760),('strasse',1344),('unfall',1000),('gericht',1344),('schluessel',1000)):
    i=Image.open(R+n+'.png').convert('RGB')
    if n not in ('buero',): i=i.crop((0,0,i.width,int(i.height*.94)) if n in('gericht','strasse','beratung') else (0,0,int(i.width*.93),int(i.height*.93)))   # trims the Gemini mark in the corner
    out(i,n,w,76); out(i,n+'-m',min(900,int(w*.8)),74); out(i,n+'-s',640,74)
