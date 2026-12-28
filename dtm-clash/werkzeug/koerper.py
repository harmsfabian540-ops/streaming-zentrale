from pack import *
_m,_A=lade('base.pack');_t,_T=lade('targets.pack')
def _ent(lo,hi,s,n):
    d=(lo[s:s+n].astype(np.uint16)|(hi[s:s+n].astype(np.uint16)<<8)).astype(np.uint32);return (np.cumsum(d)&65535).astype(np.uint16).astype(np.int16)
def ziel(P,name,w):
    s,n,k=_t['targets'][name];i=_T['idx'][s:s+n];
    for a,(l,h) in enumerate((('xlo','xhi'),('ylo','yhi'),('zlo','zhi'))):P[i,a]+=_ent(_T[l],_T[h],s,n)*k*w
def koerper(R):
    P=_A['positions'].reshape(-1,3).astype(float).copy()
    for n,w in R.items():ziel(P,n,w)
    return P
def proxy(f,P):
    m,A=lade(f);r=A['refs'].reshape(-1,3);w=A['weights'].reshape(-1,3);o=A['offsets'].reshape(-1,3)
    s=np.array([abs(P[a][k]-P[b][k])/d for k,(a,b,d) in enumerate(m['scale'])]) if 'scale' in m else np.ones(3)
    V=(P[r]*w[...,None]).sum(1)+o*s
    fs=A['faceSizes'];off=np.r_[0,np.cumsum(fs)];tri=[];ut=[]
    F=A['faceVerts'];U=A['faceUVs']
    st=len(F)//len(fs)
    for i,n in enumerate(fs):
        k=i*st if len(F)==st*len(fs) else off[i]
        for a in range(1,n-1):tri.append([F[k],F[k+a],F[k+a+1]]);ut.append([U[k],U[k+a],U[k+a+1]])
    return m,V,np.array(tri),A['uvs'].reshape(-1,2),np.array(ut),r,w
def gewichte():
    o,b,v=_A['wOff'],_A['wBone'],_A['wVal'];return o,b,v,_m['bones'],_m['joints']
REZ={'macrodetails/caucasian-male-young':1,'macrodetails/universal-male-young-maxmuscle-averageweight':.45,'macrodetails/universal-male-young-averagemuscle-averageweight':.55,'macrodetails/height/male-young-averagemuscle-averageweight-maxheight':.12,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions':.6}
