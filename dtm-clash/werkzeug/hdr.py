import numpy as np
from PIL import Image
def lese(n):
    d=open(f'/home/user/mrdoob/three.js/examples/textures/equirectangular/{n}.hdr','rb').read(); p=d.index(b'-Y '); e=d.index(b'\n',p); h,w=int(d[p:e].split()[1]),int(d[p:e].split()[3]); p=e+1; o=np.zeros((h,w,4),np.uint8)
    for y in range(h):
        assert d[p]==2 and d[p+1]==2; p+=4
        for c in range(4):
            x=0
            while x<w:
                k=d[p];p+=1
                if k>128: o[y,x:x+k-128,c]=d[p];p+=1;x+=k-128
                else: o[y,x:x+k,c]=np.frombuffer(d,np.uint8,k,p);p+=k;x+=k
    f=o.astype(np.float32); return f[...,:3]*np.exp2(f[...,3:]-136)
def tm(a): a=a/ (np.median(a)*4+1e-6); return Image.fromarray((np.clip(a/(1+a)*1.4,0,1)**.45*255).astype(np.uint8))
if __name__=='__main__':
    W=Image.new('RGB',(2048,1024))
    for i,n in enumerate(['blouberg_sunrise_2_1k','venice_sunset_1k','pedestrian_overpass_1k','quarry_01_1k','spruit_sunrise_1k','752-hdri-skies-com_1k','ferndale_studio_04_1k','monochrome_studio_02_1k']):
        a=lese(n); l=a.mean(2); y,x=np.unravel_index(l.argmax(),l.shape); print(n,'median',np.median(l).round(3),'max',l.max().round(1),'sonne',x,y); W.paste(tm(a).resize((512,256)),(i%4*512,i//4*256))
    W.crop((0,0,2048,512)).save('S.png')
