import numpy as np,base64
from hdr import lese
def pack(a,name,W,H,clamp,ziel,dreh=0,asphalt=False):
    a=np.minimum(a,clamp*np.median(a)*4); h,w,_=a.shape; a=a.reshape(H,h//H,W,w//W,3).mean((1,3)); a=np.roll(a,dreh*W//1024,1)
    if asphalt:
        for y in range(H//2+4,H):
            k=min(1,(y-H//2-4)/10); a[y]=a[y]*(1-k)+np.array([.33,.34,.36])*a[y].mean()*k
    a=a/a.mean()*ziel; print(name,'max',a.max(),'median',np.median(a)); a=a[::-1]
    m=a.max(2); e=np.where(m>1e-9,np.ceil(np.log2(np.maximum(m,1e-9))),-128); q=np.clip(a/np.exp2(e)[...,None]*255,0,255).astype(np.uint8); o=np.dstack([q,np.clip(e+128,0,255).astype(np.uint8)])
    return base64.b64encode(o.tobytes()).decode()
import math
# Sonne im Bild auf die Richtung der Lichtquelle (200,260,120) drehen
u=math.atan2(120,200)/(2*math.pi)+.5
A=pack(lese('spruit_sunrise_1k'),'a',512,256,45,.44,int(u*1024)-613,True); S=pack(lese('monochrome_studio_02_1k'),'s',256,128,9,.34)
open('hdr.json','w').write('{"aussen":[512,256,"%s"],"studio":[256,128,"%s"]}'%(A,S)); print(len(A),len(S))
