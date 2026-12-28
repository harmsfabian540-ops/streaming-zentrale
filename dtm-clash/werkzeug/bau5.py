# Baut den Rennfahrer aus den freien MakeHuman-Daten (CC0): Anzug mit Falten, Handschuhe, Schuhe, dazu Helm und HANS aus eigenen Formeln.
# Aufruf: MH_DATEN=<Datenordner> python3 -I bau5.py <dieser Ordner> <Zieldatei.json>, danach bau5.mjs
import sys;sys.path.insert(0,sys.argv[1])
from koerper import *
from koerper import _t,_T,_A,_m
rnd=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
R={'macrodetails/caucasian-male-young':1,'macrodetails/universal-male-young-maxmuscle-averageweight':.5,'macrodetails/universal-male-young-averagemuscle-averageweight':.5,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions':.7,'torso/torso-vshape-incr':.35,'torso/torso-scale-horiz-incr':.32,'hip/hip-scale-horiz-decr':.35,'armslegs/l-upperarm-shoulder-muscle-incr':.3,'armslegs/r-upperarm-shoulder-muscle-incr':.3}
P=koerper(R)
# etwas breitere Brust und Schultern, die Arme wandern mit nach außen
ax=np.abs(P[:,0]);P[:,0]+=np.sign(P[:,0])*.14*np.minimum(1,ax/1.7)*np.where((ax>1.7)&(P[:,1]>0),1,rnd(1.6,3.8,P[:,1])*(1-rnd(5.6,6.2,P[:,1])))
J={k:P[v].mean(0) for k,v in _m['joints'].items()};SK=.1045
oW,wB,wV,BO,_=gewichte();namen=[b['name'] for b in BO]
B=['hueft','brust','schL','schR','oaL','oaR','uaL','uaR','haL','haR','fiL','fiR','fjL','fjR','osL','osR','usL','usR','fuL','fuR','kopf'];bi={n:i for i,n in enumerate(B)}
def karte(n):
    s=n[-1] if n[-2:] in('.L','.R') else '';k=n[:-2] if s else n
    if k in('root','pelvis','spine05'):return[('hueft',1)]
    if k=='spine04':return[('hueft',.5),('brust',.5)]
    if k in('spine03','spine02','spine01','breast','neck01'):return[('brust',1)]
    if k=='clavicle':return[('brust',.45),('sch'+s,.55)]
    if k=='shoulder01':return[('sch'+s,1)]
    if k.startswith('upperarm'):return[('oa'+s,1)]
    if k.startswith('lowerarm'):return[('ua'+s,1)]
    if k=='wrist' or k.startswith('metacarpal') or k=='finger1-1':return[('ha'+s,1)]
    if k=='finger1-2':return[('ha'+s,.4),('fi'+s,.6)]
    if k=='finger1-3':return[('fi'+s,1)]
    if k.startswith('finger'):return[('fi'+s,1)] if k.endswith('-1') else [('fj'+s,1)]
    if k=='upperleg01':return[('hueft',.4),('os'+s,.6)]
    if k=='upperleg02':return[('os'+s,1)]
    if k.startswith('lowerleg'):return[('us'+s,1)]
    if k=='foot' or k.startswith('toe'):return[('fu'+s,1)]
    return[('kopf',1)]
W=np.zeros((len(P),len(B)));K=[karte(n) for n in namen]
for v in range(len(P)):
    for j in range(oW[v],oW[v+1]):
        for n,g in K[wB[j]]:W[v,bi[n]]+=wV[j]*g
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
G=lambda n:J[n]
gel={'hueft':(G('spine05____head')+G('spine05____tail'))/2,'brust':G('spine04____tail'),'kopf':G('neck02____head')}
for s in 'LR':
    gel.update({'sch'+s:G(f'clavicle.{s}____head'),'oa'+s:G(f'upperarm01.{s}____head'),'ua'+s:G(f'lowerarm01.{s}____head'),'ha'+s:G(f'wrist.{s}____head'),'fi'+s:(G(f'finger2-1.{s}____head')+G(f'finger5-1.{s}____head'))/2,'fj'+s:(G(f'finger2-2.{s}____head')+G(f'finger5-2.{s}____head'))/2,'os'+s:G(f'pelvis.{s}____tail')+np.array([0,-.45,.05]),'us'+s:G(f'lowerleg01.{s}____head'),'fu'+s:G(f'foot.{s}____head')})
hand={s:G(f'finger3-1.{s}____head') for s in 'LR'}
teile=[]   # (Name, Punkte, Dreiecke, uv Falten, uv Farbe, Glanz, Gewichte)
def glatt(V,T,n,m,k=.5):
    N=[set() for _ in V]
    for a,b,c in T:N[a]|={b,c};N[b]|={a,c};N[c]|={a,b}
    A=np.concatenate([np.full(len(q),i) for i,q in enumerate(N)]);C=np.concatenate([list(q) for q in N]).astype(int);z=np.bincount(A,minlength=len(V))
    for _ in range(n):
        S=np.stack([np.bincount(A,V[C,d],len(V)) for d in range(3)],1)/np.maximum(z,1)[:,None];V=V+(S-V)*(k*m)[:,None]
    return V
def normal(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);N=np.zeros_like(V)
    for k in range(3):np.add.at(N,T[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
# ---- Farbkarte: Felder in Metern, Ursprung oben links; je Feld Mitte a und Unterkante b
F=dict(vorn=(.30,.66),hinten=(.90,.66),armL=(1.42,.66),armR=(1.86,.66),beinL=(.34,1.61),beinR=(1.02,1.61),helm=(1.72,1.13),schuh=(1.54,1.30),hand=(1.90,1.30),hals=(1.42,1.45),hans=(1.55,1.45),sohle=(1.70,1.45),visier=(1.72,1.60))
BR,HO=2.08,1.61
feld=lambda n,a,b:(lambda x,y:np.stack([x,y],-1))(*np.broadcast_arrays((F[n][0]+np.asarray(a,float))/BR,(F[n][1]-np.asarray(b,float))/HO))
FLACH=np.array([.66,.5])
def dazu(name,V,T,uv,uf,gl,w):teile.append((name,V,np.asarray(T),uv,uf,np.broadcast_to(np.asarray(gl,float),len(V)).copy(),w))
# ---- Anzug
m,V,T,uv,ut,r,w=proxy('proxies/outfit_male_casualsuit01.pack',P);WS=(W[r]*w[...,None]).sum(1);WS=np.clip(WS,0,None);WS/=WS.sum(1,keepdims=True)
bund=rnd(-.3,.7,V[:,1])*(1-rnd(1.9,2.9,V[:,1]));V=glatt(V,T,60,bund,.6)
# Taille: der Gürtel zieht den Anzug etwas zusammen
q=np.exp(-((V[:,1]-1.75)/.22)**2);V[:,0]*=1-.035*q;V[:,2]=.12+(V[:,2]-.12)*(1-.05*q);q=np.exp(-((V[:,1]-2.15)/.16)**2)+np.exp(-((V[:,1]-1.35)/.16)**2);V[:,0]*=1+.012*q;V[:,2]=.12+(V[:,2]-.12)*(1+.02*q)
# Revers glätten, der Stehkragen kommt darüber
V=glatt(V,T,25,rnd(4.6,5.2,V[:,1])*rnd(1.5,1.0,np.abs(V[:,0]))*rnd(.2,.6,V[:,2]),.6)
insel=ut.max(1)*0;U0=uv[ut].mean(1);art=np.where(U0[:,0]<.345,'jacke',np.where(U0[:,0]>.72,'arm','bein'));art[(U0[:,0]>.72)&(U0[:,1]>.29)&(U0[:,1]<.48)]='jacke'
Pt={};PV=[];PU=[];PF=[];PW=[];PT=[];quelle=[]
def achse(p,q):
    d=q-p;return d/np.linalg.norm(d)
def laengs(X,pts):
    # Lage entlang einer geknickten Achse: Strecke, Achspunkt, Richtung
    L=0;best=None
    for a,b in zip(pts,pts[1:]):
        d=b-a;l=np.linalg.norm(d);u=(X-a)@d/l;uc=np.clip(u,0 if a is not pts[0] else None,l if b is not pts[-1] else None);q=a+uc[:,None]*d/l;e=np.linalg.norm(X-q,axis=1)
        n=(L+uc,q,np.broadcast_to(d/l,X.shape),e);best=n if best is None else tuple(np.where((e<best[3]) if x.ndim==1 else (e<best[3])[:,None],x,y) for x,y in zip(n,best));L+=l
    return best
def farbe(name,X):
    s=1 if name.endswith('L') else -1
    if name in('vorn','hinten'):
        q=1 if name=='vorn' else -1;x,y,z=X.T;zc=.15;th=np.arctan2(x*q/1.72,(z-zc)*q/1.15);R=1.62+0*y;hoch=rnd(4.9,5.7,y)
        flach=np.maximum(hoch,1-rnd(.95,1.6,np.abs(th))) # vorn und hinten gerade aufgedruckt, erst an der Flanke herum
        a=th*R*SK*(1-flach)+flach*x*q*1.12*SK;return a,(y-.6+.75*rnd(5.2,5.8,y)*np.clip(1.0-(z-zc)*q,0,2))*SK
    if name.startswith('arm'):
        S='LR'[s<0];pts=[gel['oa'+S],gel['ua'+S],gel['ha'+S]];t,q,d,_=laengs(X,pts);aus=np.array([s*.55,.83,0]);e1=aus-d*(d@aus)[:,None];e1/=np.linalg.norm(e1,axis=1,keepdims=True);e2=np.cross(d,e1);v=X-q;th=np.arctan2((v*e2).sum(1),(v*e1).sum(1))
        return -th*.62*SK,(4.9-t)*SK
    S='LR'[s<0];x,y,z=X.T;yh=gel['os'+S];yk=gel['us'+S];yf=gel['fu'+S];cx=np.interp(-y,[-yh[1],-yk[1],-yf[1]],[yh[0],yk[0],yf[0]]);cz=np.interp(-y,[-yh[1],-yk[1],-yf[1]],[yh[2],yk[2],yf[2]]-np.array([0,.05,.0]));th=np.arctan2((z-cz),(x-cx)*s)
    return th*.88*SK*-s,(y+7.6)*SK
def setz(X,Tr,fel,uvq,utq,gl,Wq,name,XG):
    # Punkte je Feld verdoppeln, damit die Farbkarte Nähte haben darf
    idx={};V2=[];U2=[];F2=[];W2=[];T2=[];Fa={f:farbe(f,X if f in('vorn','hinten') else XG) for f in set(fel)}
    for t,u,f in zip(Tr,utq,fel):
        a=[Fa[f][0][k] for k in t];um=[0,0,0]
        lim={'arm':.62*SK*np.pi,'bei':.88*SK*np.pi,'vor':1.62*SK*np.pi,'hin':1.62*SK*np.pi}[f[:3]]
        if max(a)-min(a)>lim:um=[(2*lim if x<0 else 0) for x in a] if sum(x>0 for x in a)>1 else [(-2*lim if x>0 else 0) for x in a]
        q=[]
        for k,(p,uu) in enumerate(zip(t,u)):
            key=(p,uu,f,um[k])
            if key not in idx:idx[key]=len(V2);V2.append(X[p]);U2.append(uvq[uu]);F2.append(feld(f,Fa[f][0][p]+um[k],Fa[f][1][p]));W2.append(Wq[p])
            q.append(idx[key])
        T2.append(q)
    dazu(name,np.array(V2),T2,np.array(U2),np.array(F2),gl,np.array(W2))
C=V[T].mean(1);fel=[];zc=.15
for c,a in zip(C,art):fel.append(('vorn' if c[2]>zc+(-.12 if c[1]>5.2 else 0) else 'hinten') if a=='jacke' else ('arm' if a=='arm' else 'bein')+('L' if c[0]>0 else 'R'))
GL=glatt(V,T,12,np.ones(len(V)),.5) # Ärmel und Beine nach der glatten Form, sonst verzerren die Falten die Schrift
setz(V,T,fel,uv,ut,0,WS,'anzug',GL)
# ---- Körperteile: Handschuhe und Hals
Q=_A['faceVerts'].reshape(-1,4);Q=Q[(Q<13380).all(1)];TK=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
def ausschnitt(maske,dick,gl,glm=1):
    t=TK[maske[TK].all(1)];u=np.unique(t);n={v:i for i,v in enumerate(u)};t=np.vectorize(n.get)(t);X=P[u];X=glatt(X,t,gl,np.full(len(u),glm),.5);return X+normal(X,t)*dick,t,W[u]
for s,S in((1,'L'),(-1,'R')):
    a,b=gel['ua'+S],gel['ha'+S];d=achse(a,b);l=(P-b)@d;arm=W[:,[bi[k+S] for k in('ua','ha','fi','fj')]].sum(1)>.5
    X,t,w_=ausschnitt(arm&(l>-.75)&(P[:,0]*s>0),.055,3,.6);hx=hand[S]-b;d2=hx/np.linalg.norm(hx);q=np.cross(d2,[0,0,1.]);q=np.cross(d2,np.array([s*1.,0,0]));
    e=(X-b);la=e@d2;br=e@np.cross(d2,np.cross([s*.8,.6,0],d2)/1.)*0+e@(np.cross(np.array([s*.8,.55,-.2]),d2));dazu('handschuh',X,t,np.tile(FLACH,(len(X),1)),feld('hand',np.clip(la-.55,-1.6,1.6)*SK,.08+np.clip(br,-.75,.75)*SK),.12,w_)
X,t,w_=ausschnitt((P[:,1]>5.45)&(P[:,1]<7.2)&(np.abs(P[:,0])<1.1)&(W[:,bi['kopf']]+W[:,bi['brust']]>.9)&(P[:,1]-.45*np.clip(P[:,2]-.3,0,2)<6.55),.03,4);dazu('hals',X,t,np.tile(FLACH,(len(X),1)),np.tile(feld('hals',0,.05),(len(X),1)),0,w_)
# Kragen: steht um den Hals, vorn etwas tiefer, dazu die Leiste über dem Ausschnitt
def netz(f,nu,nv,zu=False):
    X=[f(i/(nu if zu else nu-1),j/(nv-1)) for j in range(nv) for i in range(nu)];T=[]
    for j in range(nv-1):
        for i in range(nu if zu else nu-1):a=j*nu+i;b=j*nu+(i+1)%nu;T+=[[a,b,a+nu],[b,b+nu,a+nu]]
    return np.array(X),np.array(T)
hm=J['neck01____tail']
def kr(u,v):
    a=u*2*np.pi;vorn=(1+np.cos(a))/2;o=v if v<.62 else 1.24-v;weit=1.0-.12*o;y0=5.62-.42*vorn;y1=6.5-.38*vorn;d=0 if v<=.62 else -.07
    return [np.sin(a)*(.80*weit+d),y0+(y1-y0)*min(1,o/.62),hm[2]-.02+.12*vorn*(1-o)+np.cos(a)*(.80*weit+d)]
X,t=netz(kr,40,8,True);w_=np.zeros((len(X),len(B)));w_[:,bi['brust']]=1;xa=(np.arange(len(X))%40)/40*2*np.pi;xa=np.where(xa>np.pi,xa-2*np.pi,xa)
dazu('kragen',X,t[:, [0,1,2]],np.tile(FLACH,(len(X),1)),feld('vorn',np.clip(np.sin(xa/2)*.17,-.2,.2),.585+np.minimum(np.arange(len(X))//40/7,.62)*.1),0,w_)
# Leiste unter dem Kragen schließt den Ausschnitt
X,t,w_=ausschnitt((P[:,1]>4.2)&(P[:,1]<5.95)&(np.abs(P[:,0])<1.0)&(P[:,2]>.25)&(W[:,bi['brust']]>.5),.09,12);a_,b_=farbe('vorn',X);dazu('leiste',X,t,np.tile(FLACH,(len(X),1)),feld('vorn',a_,b_),0,w_)
# ---- Schuhe
m,X,t,_,_,r,w=proxy('proxies/shoes_shoes05.pack',P);w_=(W[r]*w[...,None]).sum(1);w_/=w_.sum(1,keepdims=True);t=t[(X[t][:,:,1]<X[:,1].min()+1.45).all(1)]
for s,S in((1,'L'),(-1,'R')):
    k=X[t].mean(1)[:,0]*s>0;tt=t[k];u=np.unique(tt);n={v:i for i,v in enumerate(u)};tt=np.vectorize(n.get)(tt);Y=X[u];nn=normal(Y,tt);y0=Y[:,1].min();soh=(Y[:,1]-y0<.22)
    c=Y.mean(0);dazu('schuh',Y,tt,np.tile(FLACH,(len(Y),1)),np.where((nn[:,1]<-.7)[:,None]&soh[:,None],feld('sohle',0,.05),feld('schuh',(Y[:,2]-c[2])*SK*.98,np.clip(Y[:,1]-y0,0,1.55)*SK)),.15,w_[u])
# ---- Helm
HM=np.array([0,7.56,.32]);pi=np.pi
def helm(th,y):
    # y in Einheiten von der Mitte aus, th = 0 vorn
    c,s=np.cos(th),np.sin(th);h=np.sqrt(np.maximum(0,1-np.abs(np.clip(y/1.33,-1,1))**2.25)) if y>=0 else 1-.17*(-y/1.3)**1.8
    vor=rnd(-.2,1,c);a=1.24*h;zv=1.50;zh=1.52;n=(abs(s)**2.25+abs(c)**2.25)**(-1/2.25);z=(zv if c>0 else zh)*h*c*n;x=a*s*n
    if y<0:
        a*=1;kinn=np.exp(-((y+.82)/.42)**2)*rnd(.35,.95,c);z+=.20*kinn;x*=1-.08*rnd(0,1,-y/1.3)*rnd(.2,1,c)
        if c<0:z*=1-.20*rnd(.2,1.2,-y)
    sp=np.exp(-((y-.80)/.10)**2)*rnd(.55,.9,-c);z-=.17*sp;y2=y+.05*sp
    for t0 in(-.33,.33):x+=0;z+=.05*np.exp(-((th-t0)/.10)**2-((y-1.02)/.09)**2)
    return np.array([x,y2,z])
def rand(th):return -1.30+.32*rnd(.1,1,-np.cos(th))+.0*th
N1,N2=64,34
def hf(u,v):
    th=(u-.5)*2*pi;yr=rand(th)
    if v<.06:q=helm(th,yr+.07);return HM+q*np.array([.90,1,.90])+[0,-.02+v,0]
    v=(v-.06)/.94;y=yr+(1.33-yr)*np.sin(v*pi/2)**1.0 if False else yr+(1.329-yr)*(v if v<.55 else .55+.45*np.sin((v-.55)/.45*pi/2))
    return HM+helm(th,min(y,1.329))
X,t=netz(hf,N1+1,N2);th=(np.arange(len(X))%(N1+1)/N1-.5)*2*pi;yy=X[:,1]-HM[1];w_=np.zeros((len(X),len(B)));w_[:,bi['kopf']]=1
dazu('helm',X,t,np.tile(FLACH,(len(X),1)),feld('helm',th/pi*.355,(yy+1.35)/2.75*.45),np.where(np.arange(len(X))<2*(N1+1),.0,.85),w_)
def vis(u,v):
    th=(u-.5)*2*1.50;e=abs(u-.5)*2;y=-.40+.05*e+(.98-.12*e**3)*v+.0;q=helm(th,y);aus=.055-.05*max(0,(e-.93)/.07)-.03*(v<.01 or v>.99);n=np.array([q[0]/1.5,0,q[2]/2.2]);n/=np.linalg.norm(n);return HM+q+n*aus
X,t=netz(vis,33,9);w_=np.zeros((len(X),len(B)));w_[:,bi['kopf']]=1;dazu('visier',X,t,np.tile(FLACH,(len(X),1)),feld('visier',(np.arange(len(X))%33/32-.5)*.70,np.arange(len(X))//33/8*.13),1,w_)
for s in(1,-1):
    c=HM+helm(s*1.44,.02);n=np.array([s*.97,0,.2]);a=np.array([0,1,0]);b=np.cross(n,a);X,t=netz(lambda u,v:c+(a*np.cos(u*2*pi)+b*np.sin(u*2*pi))*[.23,.20,0][round(v*2)]+n*[.0,.10,.11][round(v*2)],16,3,True);t=t if s>0 else t[:,[0,2,1]]
    w_=np.zeros((len(X),len(B)));w_[:,bi['kopf']]=1;dazu('scharnier',X,t[:,[0,2,1]],np.tile(FLACH,(len(X),1)),np.tile(feld('hans',0,.05),(len(X),1)),.5,w_)
# ---- HANS: Bügel hinter dem Nacken, zwei Arme über die Brust
AV=np.concatenate([V,np.array([kr(i/40,.3) for i in range(40)])])
def auf(x,y):
    k=(np.abs(AV[:,0]-x)<.22)&(np.abs(AV[:,1]-y)<.22)&(AV[:,2]>.0);return AV[k,2].max() if k.any() else .8
weg=[]
for s in(1,):
    weg=[np.array(q,float) for q in([.66,4.25,0],[.72,4.6,0],[.80,5.0,0],[.90,5.4,0],[1.0,5.75,.62],[1.03,5.98,.15],[.97,6.08,-.32],[.80,6.24,-.70],[.45,6.36,-.92],[0,6.40,-.98])]
for q in weg[:4]:q[2]=auf(q[0],q[1])+.09
weg=np.array(weg+[q*[-1,1,1] for q in weg[-2::-1]]);hw=np.array([.24,.25,.26,.27,.28,.29,.32,.42,.50,.52]);hw=np.r_[hw,hw[-2::-1]]
fein=np.linspace(0,len(weg)-1,49);weg=np.stack([np.interp(fein,range(len(hw)),weg[:,k]) for k in range(3)],1);hw=np.interp(fein,range(len(hw)),hw)
for _ in range(3):weg[1:-1]=(weg[:-2]+2*weg[1:-1]+weg[2:])/4
mitte=np.array([0,5.3,.1])
def ha(u,v):
    i=round(u*48);p=weg[i];d=weg[min(48,i+1)]-weg[max(0,i-1)];d/=np.linalg.norm(d);n=p-mitte;n[1]*=.35 if abs(p[0])<.9 and p[2]<0 else 1;n-=d*(n@d);n/=np.linalg.norm(n);q=np.cross(d,n);a=v*2*pi;c,s=np.cos(a),np.sin(a);k=(abs(c)**4+abs(s)**4)**-.25
    e=.35 if i in(0,48) else 1;return p+q*c*k*hw[i]*(.6+.4*e)+n*(s*k*.10*e+.05)
X,t=netz(ha,49,11);w_=np.zeros((len(X),len(B)));w_[:,bi['brust']]=1;ii=np.arange(len(X))%49
dazu('hans',X,t[:,[0,1,2]],np.tile(FLACH,(len(X),1)),feld('hans',0*ii,.05),.25,w_)
# ---- Normalen richten (Außenseite), alles in Meter, Sohle auf 0
unten=min(t[1][:,1].min() for t in teile);aus=[]
for n,X,t,uv_,uf,gl,w_ in teile:
    c=X.mean(0)
    if n in('kragen','helm','visier','hans','scharnier'):
        N=normal(X,t);z=HM if n in('helm','visier','scharnier') else None
        if z is not None and ((X-z)*N).sum()<0:t=t[:,[0,2,1]]
        if n=='kragen' and ((X-hm)*N*[1,0,1])[:120].sum()<0:t=t[:,[0,2,1]]
        if n=='hans' and ((X-mitte)*N).sum()<0 and True:t=t[:,[0,2,1]]
    # doppelte Punkte teilen sich die Normale
    key=np.round(X,4);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();nn=np.cross(X[t[:,1]]-X[t[:,0]],X[t[:,2]]-X[t[:,0]]);S=np.zeros((inv.max()+1,3))
    for k in range(3):np.add.at(S,inv[t[:,k]],nn)
    N=S[inv];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    o=np.argsort(-w_,1)[:,:4];g=np.take_along_axis(w_,o,1);g/=g.sum(1,keepdims=True);aus.append(dict(n=n,p=((X-[0,unten,0])*SK).round(5).ravel().tolist(),nn=N.round(3).ravel().tolist(),i=t.ravel().tolist(),u=uv_.round(5).ravel().tolist(),f=uf.round(5).ravel().tolist(),g=gl.tolist(),b=o.ravel().tolist(),w=g.round(4).ravel().tolist()));print(n,len(X),len(t))
# Achse, um die sich die Finger krümmen
kur={}
for S in 'LR':
    a=G(f'finger5-1.{S}____head')-G(f'finger2-1.{S}____head');a/=np.linalg.norm(a);h=hand[S]-gel['ha'+S];d=G(f'finger3-2.{S}____head')-G(f'finger3-1.{S}____head');kur['kur'+S]=(a*np.sign(np.cross(h,d)@a)).round(4).tolist()
json.dump(dict(teile=aus,knochen=B,gelenke={k:((np.array(v)-[0,unten,0])*SK).round(4).tolist() for k,v in {**gel,'mitL':hand['L'],'mitR':hand['R'],'zehL':G('toe1-1.L____head'),'zehR':G('toe1-1.R____head')}.items()}|kur),open(sys.argv[2],'w'))
