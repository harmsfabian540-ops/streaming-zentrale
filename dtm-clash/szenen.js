// Menschen und besondere Szenen: Boxencrew, Flutlicht, Siegerehrung
const Szenen=(()=>{
  const T=THREE, F='"Saira Condensed",Arial Narrow,Arial', klemm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), weich=(a,b,x)=>{const u=klemm((x-a)/(b-a));return u*u*(3-2*u);}, misch=(a,b,u)=>a+(b-a)*u, zuf=(a,b=0)=>b+Math.random()*(a-b), v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), OBEN=v3(0,1,0), PI=Math.PI;
  const bild=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t;};

  // ---------- Figuren: jedes Bild neu gesetzt, alle Körperteile als Instanzen ----------
  class Leute {
    constructor(v,max=64){ this.v=v; this.sc=v.sc; this.max=max; this.leib=[]; this.merk=new Map(); this.zt=0; const prof=(l,n)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n), st=o=>new T.MeshStandardMaterial({roughness:.75,...o});
      const M=(g,m,n,wurf=true)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;q.castShadow=wurf;q.setColorAt(0,new T.Color('#fff'));q.count=0;this.sc.add(q);return q;};
      const ring=v.merge([[new T.TorusGeometry(.288,.014,5,24),.156,0,0,0,PI/2],[new T.TorusGeometry(.288,.014,5,24),-.156,0,0,0,PI/2]]), reif=prof([[.23,-.15],[.31,-.155],[.345,-.11],[.345,.11],[.31,.155],[.23,.15]],24);reif.rotateZ(PI/2); // Felge mit zehn Speichen und Zentralverschluss
      const felge=(()=>{ const l=[[prof([[.236,-.14],[.236,.14],[.222,.15],[.215,.11],[.19,.07],[.19,-.13]],28),0,0,0,0,0,PI/2],[new T.CylinderGeometry(.055,.055,.16,6),.03,0,0,0,0,PI/2],[new T.CylinderGeometry(.21,.21,.02,24),-.06,0,0,0,0,PI/2]]; for(let i=0;i<10;i++){const g=new T.BoxGeometry(.03,.17,.026);g.translate(.075,.125,0);g.rotateX(i*PI/5);l.push([g,0,0,0]);const h=g.clone();h.scale(-1,1,1);h.index.array.reverse();l.push([h,0,0,0]);} return v.merge(l); })();
      this.m={ stab:M(new T.CylinderGeometry(1,1,1,8),st({roughness:.5}),60), scheibe:M(new T.CylinderGeometry(.27,.27,.03,20).rotateX(PI/2),st(),10), reif:M(reif,st({color:'#fff',roughness:.9}),60), felge:M(felge,st({roughness:.32,metalness:.75,envMap:v.env,envMapIntensity:.7}),60,false), ring:M(ring,new T.MeshLambertMaterial(),60,false) };
      this.b=new T.Matrix4();this.p=new T.Matrix4();this.q=new T.Quaternion();this.h=new T.Matrix4();this.f=new T.Color(); }
    anfang(dt=0){ this.dt=Math.min(dt,.1); this.zt+=dt; this.zaehl=(this.zaehl||0)+1; this.eigen=undefined; for(const k in this.m)this.m[k].count=0; this.n=0; }
    ende(){ for(let i=this.n;i<this.leib.length;i++)this.leib[i].visible=false;  for(const k in this.m){const q=this.m[k];q.visible=q.count>0;q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true;} }
    basis(p,ry){ this.b.makeRotationY(ry).setPosition(p.x,p.y,p.z); }
    dazu(k,m,farbe){ const q=this.m[k],i=q.count; if(i>=q.instanceMatrix.count)return; q.setMatrixAt(i,this.h.multiplyMatrices(this.b,m));q.setColorAt(i,this.f.set(farbe));q.count++; }
    zwischen(k,a,b,r,farbe,vor){ const d=b.clone().sub(a),l=d.length()||.001,m=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),this.q.setFromUnitVectors(OBEN,d.multiplyScalar(1/l)),v3(r,l,r)); this.dazu(k,vor?m.premultiply(vor):m,farbe); }
    // zwei Knochen vom Ansatz zum Ziel, das Gelenk knickt Richtung k
    gelenk(a,z,l1,l2,k){ const d=z.clone().sub(a),L=klemm(d.length(),.05,(l1+l2)*.998);d.normalize(); const c=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-c*c)),q=k.clone().addScaledVector(d,-k.dot(d)).normalize(); return [a.clone().addScaledVector(d,c).addScaledVector(q,h),a.clone().addScaledVector(d,L)]; }
    // Jede Figur mit Kennung behält ihre Haltung und gleitet in die nächste, statt zu springen
    gleit(id){ let m=this.merk.get(id); if(!m||this.zt-m.z>.4||m.z>this.zt)this.merk.set(id,m={o:null,ry:null}); m.z=this.zt; return m; }
    blick(id,ry,fest){ const m=this.gleit(id); if(fest)return m.ry=ry; if(m.ry==null)return m.ry=ry; const d=Math.atan2(Math.sin(ry-m.ry),Math.cos(ry-m.ry)); return m.ry+=d*(1-Math.exp(-this.dt*11)); }
    weich(id,o){ const m=this.gleit(id),n={huefte:.93,neig:0,hz:0,hx:0,kipp:0,dreh:0,kopf:0,blick:0,fl:[.11,0,0],fr:[-.11,0,0],hl:[.25,.88,.06],hr:[-.25,.88,.06],griffL:o.griff??.45,griffR:o.griff??.45,...o}; if(!m.o){m.o={};for(const k in n)m.o[k]=Array.isArray(n[k])?[...n[k]]:n[k];return m.o;}
      const f=1-Math.exp(-this.dt*(o.flott||15)); for(const k in n){const a=n[k];if(o.fest&&(k==='fl'||k==='fr'||k==='huefte'))m.o[k]=Array.isArray(a)?[...a]:a;else if(Array.isArray(a))for(let i=0;i<3;i++)m.o[k][i]+=(a[i]-m.o[k][i])*f;else if(typeof a==='number'&&typeof m.o[k]==='number')m.o[k]+=(a-m.o[k])*f;else m.o[k]=a;} return m.o; }
    // o: siehe Mensch.haltung, dazu farben {f Fahrer, rolle, gr Bildgröße} und hans (Nackenschutz)
    person(x,y,z,ry,o){ if(!Mensch.da||this.n>=this.max)return; if(o.id){ry=this.blick(o.id,ry,o.fest);o=this.weich(o.id,o);} const P=this.p.makeRotationY(ry).setPosition(x,y,z).premultiply(this.b), v=this.v,e=P.elements,d=Math.hypot(e[12]-v.cp.x,e[13]+.9-v.cp.y,e[14]-v.cp.z)*Math.tan(v.cam.fov/114.6)*2.1,st=v.stufe||0;
      const m=this.leib[this.n]??=(q=>(this.sc.add(q),q))(Mensch.figur()); this.n++; m.visible=true; m.matrix.copy(P); const fern=this.eigen===false; m.geometry=Mensch.netz(d<(o.farben.rolle==='crew'?2.6:st?3.5:6.5)?0:d<(fern?st?5:8:st?12:20)?1:2,m.hans=!!o.hans); m.material=Mensch.stoff(o.farben.f,o.farben.rolle,o.farben.gr,v.env); m.castShadow=fern?d<9:st<1||d<14; if(fern&&d>9&&m.wer===o.id&&(this.zaehl+this.n)%3)return; m.wer=o.id; m.haltung(o); }
    rad(x,y,z,ry,rz,ring){ const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry,rz,'YXZ')).setPosition(x,y,z); this.dazu('reif',m,'#15161a');this.dazu('felge',m,'#6d727c');this.dazu('ring',m,ring); }
    schild(x,y,z,ry,farbe){ this.dazu('scheibe',new T.Matrix4().makeRotationY(ry).setPosition(x,y,z),farbe); }
  }
  const leute=v=>{ if(v.leute?.sc===v.sc)return v.leute; v.leute?.leib.forEach(m=>m.frei()); return v.leute=new Leute(v); };
  // Schritt: der stehende Fuß bleibt am Boden, der andere schwingt nach vorn. ph läuft mit SCHRITT je Meter, dann rutscht nichts
  const SCHRITT=4.2, fuss=(ph,x,k)=>{ const u=((ph/(2*PI))%1+1)%1; if(u<.5)return [x,0,(.374-u*1.496)*k]; const s=(u-.5)*2,e=s*s*(3-2*s); return [x,.17*Math.sin(PI*s)*k,(-.374+.748*e)*k]; };
  const lauf=(ph,k=1)=>({huefte:.9-.022*Math.cos(2*ph)*k,neig:.13*k,dreh:.15*Math.cos(ph)*k,kipp:.03*Math.sin(ph)*k,griff:.8,fl:fuss(ph,.09,k),fr:fuss(ph+PI,-.09,k)});
  const sanft=(u,r=.1)=>{ u=klemm(u); const h=1/(1-r); return u<r?h*u*u/(2*r):u>1-r?1-h*(1-u)*(1-u)/(2*r):h*(u-r/2); }; // weich an- und auslaufen
  const steht=(i,t)=>[{hl:[.06,1.12,.24],hr:[-.08,1.16,.25],griff:.6},{hl:[.24,.97,.05],hr:[-.24,.97,.05],griff:.55},{hl:[.27,.79,.08],hr:[-.1,1.24,.26],griff:.7},{hl:[.05,.85,-.17],hr:[-.05,.83,-.18],griff:.6}].map((o,k)=>({fl:[.15,0,.04],fr:[-.14,0,-.03],...o,huefte:.945+.003*Math.sin(t*2+i),hx:.02*Math.sin(t*.4+i),kipp:.02*Math.sin(t*.4+i),neig:.02,dreh:.08*Math.sin(t*.3+i*1.7),blick:.35*Math.sin(t*.5+i*2)}))[i%4];
  // Laufweg über mehrere Punkte: Ort, Blickrichtung und Schrittlänge
  const weg=(W,u)=>{ let L=0;const l=W.slice(1).map((p,i)=>{const e=Math.hypot(p[0]-W[i][0],p[1]-W[i][1]);L+=e;return e;}); let s=u*L,i=0;while(i<l.length-1&&s>l[i])s-=l[i++]; const a=W[i],b=W[i+1],q=klemm(s/(l[i]||1)); return {x:misch(a[0],b[0],q),z:misch(a[1],b[1],q),ry:Math.atan2(b[0]-a[0],b[1]-a[1]),s:u*L}; };

  // Gehen nach Fußpunkten: F ist die Liste der Tritte {x,z,y,ry,b}. Jeder Fuß bleibt genau auf seinem Punkt, bis er wieder abhebt.
  // Der Körper gleitet als weiche Kurve darüber. T zählt Schritte: -.5 steht am Anfang, F.length-.5 steht am Ende
  const tritte=(F,T)=>{ const n=F.length-1; T=klemm(T,-.5,n+.5); const f=i=>F[klemm(i,0,n)], j=Math.min(n,Math.floor(T+.5)),d=T-j, a=.5*(.5-d)*(.5-d),b=.75-d*d,c=.5*(.5+d)*(.5+d), m=k=>a*f(j-1)[k]+b*f(j)[k]+c*f(j+1)[k], q=klemm(d+.5);
    const x=m('x'),z=m('z'),ry=m('ry'),y=misch(f(j-1).y,f(j).y,weich(.04,.8,q)), C=Math.cos(ry),S=Math.sin(ry);
    const ort=i=>{const p=f(i),s=(((i%2)+2)%2?-1:1)*(p.b??.095);return [p.x+Math.cos(p.ry)*s,p.y,p.z-Math.sin(p.ry)*s];}, lokal=p=>{const X=p[0]-x,Z=p[2]-z;return [X*C-Z*S,p[1]-y,X*S+Z*C];};
    const A=ort(j-1),B=ort(j+1),s=klemm((q-.07)/.86),vor=weich(.06,1,s),stufe=Math.max(0,B[1]-A[1]),weit=Math.hypot(B[0]-A[0],B[2]-A[2]),heb=(.05+.075*klemm(weit/1.2)+stufe*.12)*Math.sin(PI*s)**1.5;
    const schwung=lokal([misch(A[0],B[0],vor),misch(A[1],B[1],stufe>.03?weich(.02,.62,s):weich(.3,1,s))+heb,misch(A[2],B[2],vor)]),stand=lokal(ort(j)),links=!(j%2); // gerade Tritte: linker Fuß
    const k=klemm(weit/1.3),w=PI*(T+.5),geht=klemm((T+.5)*1.2)*klemm((n+.5-T)*1.2)*k;
    return {x,y,z,ry,k:geht,w,fertig:T>=n+.5,o:{huefte:.945-.035*geht-.018*Math.cos(2*w)*geht,neig:.07*geht+klemm(stufe*.35,0,.14)*Math.sin(PI*q),dreh:.12*Math.cos(w)*geht,kipp:.022*Math.sin(w)*geht,hx:.022*Math.sin(w)*geht,fl:links?stand:schwung,fr:links?schwung:stand}}; };

  // ---------- Boxenstopp ----------
  const platz=(S,r,c)=>-S.L*S.box*.72+c.i*S.L*S.box*1.6/r.autos.length, kleid=(v,f,rolle,gr)=>({f,rolle,gr:v.halbeAnzuege?gr/2:gr}); // Größe bleibt über das ganze Rennen gleich, Anzüge neu malen dauert zu lange
  // Fortschritt: 0 wartet, 0–1 Stopp läuft, danach fährt das Auto los
  const stand=(S,c,T)=>{ if(c.gehalten)return 1; const x=((c.d%S.L)+S.L)%S.L,re=x>S.L/2?x-S.L:x; return re>=c.boxPos?klemm(1-(T??c.standT)/(c.standzeit/S.skala),0,.995):0; };
  // Ein Stopp an einem Auto, Fortschritt P von 0 bis 1. g.altR und g.neuR sind die Reifen. Auch die Trainingshalle nutzt das
  function stopp(L,g,nr,P,I,t,K){
      const hub=.14*weich(.07,.13,P)*(1-weich(.86,.92,P)), alt=(Sim.REIFEN[g.altR]||Sim.REIFEN.medium).farbe,neu=(Sim.REIFEN[g.neuR]||Sim.REIFEN.medium).farbe, y0=.35; g.position.y+=hub;
      // Sparsam bei fernen Autos: L.voll 2 ganze Mannschaft, 1 nur die sichtbare Seite, 0 nur die Räder
      const alle=L.voll??2, sicht=Math.sign((L.v.cp.x-L.b.elements[12])*L.b.elements[0]+(L.v.cp.z-L.b.elements[14])*L.b.elements[2])||1;
      g.raeder.forEach((q,k)=>{ if(!alle||alle<2&&Math.sign(q.position.x)!==sicht)return; const hx=q.position.x,hz=q.position.z,s=Math.sign(hx),spur=s===I,vorn=hz>0,ri=vorn?1:-1, ziel=[hx+s*.78,hz], aussen=[-I*1.95,hz+(vorn?.2:-.2)], W=spur?[[-I*1.8,ri*3.1],[I*.5,ri*3.05],[I*1.75,ri*2.7],ziel]:[aussen,ziel];
        const hin=weich(0,.17,P),rueck=weich(.79,.97,P), da=P>=.17&&P<.79, w=weg(W,da?1:P<.5?hin:1-rueck), ph=w.s*SCHRITT+k; let o,ry2;
        const neuP=[hx+s*.5,y0,hz-ri*.82],altP=[hx+s*.62,y0,hz+ri*.8];
        if(!da){ const rennt=P>0&&P<1; ry2=P>=.79&&rennt?w.ry+PI:P>=1||P===0?I*PI/2:w.ry; ry2=L.blick(nr+'r'+k,ry2); o={...(rennt?lauf(ph):{huefte:.92,neig:.05}),hl:[.3,.97,.33],hr:[-.3,.93,.33],griff:.35}; const vx=Math.sin(ry2)*.36,vz=Math.cos(ry2)*.36; L.rad(w.x+vx,.95,w.z+vz,ry2,0,P<.5?neu:alt); }
        else { ry2=L.blick(nr+'r'+k,-s*PI/2); const runter=weich(.17,.2,P)*(1-weich(.75,.79,P)), schraub=P>.2&&P<.32||P>.6&&P<.75; o={griff:.4,huefte:misch(.92,.46,runter),neig:misch(.1,.5,runter),hz:-.12*runter,fl:[.17,0,.2*runter],fr:[-.16,runter*.06,-.28*runter],kopf:.1};
          const Hy=y0+hub-0; let hand=null;
          // neues Rad: abgestellt, dann auf die Nabe; altes Rad: herunter und zur Seite
          if(P<.6){ const u=weich(.17,.21,P),a=weich(.42,.52,P),b=weich(.52,.6,P); const X=misch(neuP[0],misch(hx+s*.42,hx,b),a),Y=misch(misch(.95,neuP[1],u),Hy,a),Z=misch(neuP[2],hz,a); L.rad(X,Y,Z,misch(PI/2,0,a),0,neu); if(P>.41)hand=[X,Y,Z]; }
          if(P>=.32){ const a=weich(.32,.37,P),b=weich(.36,.42,P),e=weich(.76,.79,P); const X=misch(misch(hx,hx+s*.4,a),altP[0],b),Y=misch(misch(Hy,altP[1],b),.95,e),Z=misch(hz,altP[2],b); L.rad(X,Y,Z,misch(0,PI/2,b),0,alt); if(P<.42||P>.76)hand=[X,Y,Z]; if(P<.6){q.w.visible=false;g.radAb=true;} }
          const lok=(x,y,z)=>[ -s*(z-w.z)*-1, y, -s*(x-w.x) ]; // Boxkoordinaten in Blickrichtung des Mechanikers
          if(hand){const [a,b,e]=lok(...hand);o.hl=[a+.33,b+.05,e-.04];o.hr=[a-.33,b+.05,e-.04];}
          else if(schraub){ const z=Math.sin(t*70)*.008,[a,b,e]=lok(hx+s*.3,Hy+z,hz); o.griff=1;o.hl=[a+.04,b-.12,e-.03];o.hr=[a-.03,b+.03,e-.2]; const n=v3(hx+s*.1,Hy+z,hz),h2=v3(hx+s*.5,Hy+z,hz); L.zwischen('stab',n,h2,.045,'#2a2e38');L.zwischen('stab',h2,h2.clone().add(v3(s*.02,-.2,0)),.028,'#e1121d'); }
          else {o.hl=[.2,.5,.35];o.hr=[-.2,.5,.35];} }
        L.person(w.x,0,w.z,ry2,{...o,id:nr+'r'+k,flott:22,farben:K}); });
      // Luftlanze am Heck hebt das Auto an
      if(alle>1){ const an=P>.04&&P<.93,u=weich(.02,.06,P)*(1-weich(.92,.98,P)),x=-I*misch(1.25,.75,u),z=-misch(3.5,3.05,u); L.person(x,0,z,an?.15*I:I*PI/2,{huefte:misch(.92,.6,u),neig:misch(.05,.45,u),fl:[.15,0,.16*u],fr:[-.15,0,-.24*u],hl:[.1,misch(1,.62,u),.36],hr:[-.1,misch(1,.6,u),.3],griff:1,id:nr+'l',farben:K}); if(an)L.zwischen('stab',v3(x+I*.03,.62,z+.34),v3(-I*.55,.5,-2.35),.022,'#ffd800'); L.zwischen('stab',v3(x,misch(1,.6,u),z+.25),v3(-I*2.3,.04,-3.4),.014,'#ffd800'); }
      // Lollipop vorn: Rot heißt stehen, Grün heißt fahren
      if(alle){ const auf=P>=1?weich(0,.25,g.nach):0,x=-I*1.6,z=3.7,k=v3(-I*misch(.35,1.35,auf),misch(1.45,2.35,auf),misch(3.05,3.5,auf)),h=v3(x+I*.3,1.12,z-.2); L.person(x,0,z,PI-I*.7,{neig:.03,hl:[.12,1.2,.32],hr:[-.14,1.05,.34],griff:1,id:nr+'s',farben:K}); L.zwischen('stab',h.clone().lerp(k,-.25),k,.018,'#e8ebf2'); L.schild(k.x,k.y,k.z,0,P>=1?'#17c14b':'#e1121d'); }
  }
  function crew(v,r,dt,t){ const S=v.S,I=S.innen,L=leute(v),p=v3(); L.anfang(dt);
    const st=v.stufe||0,weitG=v.kamera==='heli'?75:105,ort=c=>{const g=v.autos.get(c.fahrer.nr);return (c.wer==='ich'?0:1000)+g.position.distanceTo(v.cp);};
    const zahl=r.autos.map(c=>[ort(c),c]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),voll=r.autos.reduce((n,c)=>n+(c.zustand==='box'),0),max=[[3,7],[2,5],[1,3]][st]; let rang=0;
    for(const c of zahl){ const g=v.autos.get(c.fahrer.nr); if(g.radAb){g.raeder.forEach(q=>q.w.visible=true);g.radAb=false;} const imStopp=c.zustand==='box'&&c.boxPos!=null, d=imStopp?c.boxPos:platz(S,r,c);
      v.punkt(d,I*15.6,p); if(c.zustand==='aus'||p.distanceTo(v.cp)>weitG)continue; const ry=Math.atan2(p.tx,p.tz),f=c.fahrer; L.basis(p,ry); const K=kleid(v,f,'crew',c.wer==='ich'?1024:512);
      if(!imStopp){ if(st<2&&voll<4&&p.distanceTo(v.cp)*Math.tan(v.cam.fov/114.6)*2.1<42)for(const k of [0,1])L.person(-I*(1.75+.25*((c.i+k)%2)),0,v.auszug===c?k*4.2-2.1:k*1.1-.6,I*PI/2+(c.i%3-1)*.25,{...steht(c.i*3+k,t),id:f.nr+'w'+k,farben:K}); continue; }
      const P=stand(S,c,g.T); if(P>=1)g.nach=(g.nach||0)+(v.zweit?0:dt);else {g.nach=0;g.altR=c.reifen;g.neuR=c.box||c.reifen;} g.altR??=c.reifen;g.neuR??=c.reifen;
      L.voll=c.wer==='ich'||rang<max[0]?2:rang<max[1]?1:0; L.eigen=c.wer==='ich'; rang++; stopp(L,g,f.nr,P,I,t,K); L.voll=2;L.eigen=true;
    }
    L.ende(); }
  // Kamera an der Boxengasse, solange das eigene Auto steht
  function boxKamera(v,c,z,b,schmal){ const S=v.S,I=S.innen; if(c.zustand!=='box'||c.boxPos==null)return false; const g=v.autos.get(c.fahrer.nr),d=g.s?.d??c.d,l=g.s?.l??c.lat,x=((d%S.L)+S.L)%S.L,re=x>S.L/2?x-S.L:x,eng=schmal>1,o=d-re;
    // Anfahrt und Ausfahrt: dicht hinter dem Auto durch die Gasse
    if(re<c.boxPos-13||c.gehalten&&re>c.boxPos+6.5){ v.punkt(d-(eng?8.5:7.5),I*Math.max(5.4,Math.abs(l)*.9),z);z.y+=eng?3.4:2.7; v.punkt(d+8,l,b);b.y+=.5; return eng?60:54; }
    if(c.gehalten){ v.punkt(o+c.boxPos+8.6,I*10,z);z.y+=.95; v.punkt(d+.3,l,b);b.y+=.7; return Math.min(eng?70:58,2*Math.atan((eng?4.4:2.9)/Math.max(.1,z.distanceTo(b)))*57.3); }
    const u=stand(S,c,g.T); v.punkt(o+c.boxPos+misch(6.4,-3.4,weich(.08,1,u)),I*(eng?9:9.2),z);z.y+=misch(eng?3.3:2.5,eng?2.7:2,weich(.1,.5,u)); v.punkt(o+c.boxPos+misch(.2,0,u),I*15.3,b);b.y+=eng?.5:.7; return eng?62:48; }

  // ---------- Flutlicht ----------
  const nachthimmel=()=>bild(2048,1024,(g,w,h)=>{ const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#030716');a.addColorStop(.45,'#0a1636');a.addColorStop(.7,'#26305f');a.addColorStop(.8,'#5e4170');a.addColorStop(.88,'#a4584f');a.addColorStop(1,'#2a2238');g.fillStyle=a;g.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){const y=Math.random()**1.4*h*.66;g.fillStyle=`rgba(255,255,${200+zuf(55)|0},${zuf(.95,.2)*(1-y/h*1.25)})`;const s=Math.random()<.06?2.4:1.2;g.fillRect(Math.random()*w,y,s,s);} const mx=w*.3,my=h*.4;let q=g.createRadialGradient(mx,my,10,mx,my,130);q.addColorStop(0,'rgba(200,215,255,.4)');q.addColorStop(1,'rgba(200,215,255,0)');g.fillStyle=q;g.fillRect(mx-130,my-130,260,260);g.fillStyle='#f3f1e4';g.beginPath();g.arc(mx,my,17,0,7);g.fill();g.fillStyle='rgba(150,150,150,.35)';for(const [x,y,r] of [[-5,-4,4],[6,3,5],[-2,8,3]]){g.beginPath();g.arc(mx+x,my+y,r,0,7);g.fill();}
    for(let i=0;i<14;i++){const x=zuf(w),y=h*zuf(.86,.68);for(let k=0;k<9;k++){const r=zuf(46,20),X=x+k*zuf(34,16),Y=y+zuf(5,-5);q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,'rgba(34,28,58,.22)');q.addColorStop(1,'rgba(34,28,58,0)');g.fillStyle=q;g.fillRect(X-r,Y-r,r*2,r*2);}} });
  function abend(v){ const s=v.sc; v.himmel[0].set('#0a1430');v.himmel[1].set('#0b111f');v.nebel[0].set('#141a35');v.nebel[1].set('#10151f');s.fog.near=70; v.hemi.color.set('#9fb3e6');v.hemi.groundColor.set('#20263a');v.sonne.color.set('#fff1dc');
    v.dom.material.map.dispose();v.dom.material.map=nachthimmel();
    s.traverse(o=>{for(const m of [o.material].flat())if(m?.isMeshBasicMaterial&&m!==v.dom.material&&m!==v.ampel&&m.blending===T.NormalBlending&&!o.parent?.raeder&&!o.parent?.parent?.raeder)m.color.multiplyScalar(.42);else if(m?.leucht){m.emissive.set('#fff');m.emissiveMap=m.map;m.emissiveIntensity=m.leucht;m.needsUpdate=true;}});
    if(v.hausM){v.hausM.color.set('#5d6478');v.hausM.emissive.set('#fff');v.hausM.emissiveMap=bild(128,96,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let x=10;x<w;x+=24)for(let y=10;y<h;y+=22)if(Math.random()<.55){g.fillStyle=['#ffcf7a','#ffe7b8','#d8a24e'][Math.random()*3|0];g.fillRect(x,y,12,13);}});v.hausM.needsUpdate=true;} }
  function nacht(v,frei,inBox){ const S=v.S,s=v.sc; abend(v);
    // Masten abwechselnd links und rechts, dazu Lichtkegel auf der Strecke
    const n=Math.round(S.L/44),mast=[],o=new T.Object3D(); for(let i=0;i<n;i++){const d=(i+.5)*S.L/n,k=Math.round(d/S.ds)%S.N;for(const l of i%2?[16.4,-16.4]:[-16.4,16.4])if(!inBox(k,l)&&frei(k,l)){mast.push([d,l]);break;}}
    const pf=new T.InstancedMesh(new T.CylinderGeometry(.14,.24,17,8),new T.MeshLambertMaterial({color:'#8a92a3'}),mast.length),lampe=new T.MeshBasicMaterial({toneMapped:false,map:bild(256,128,(g,w,h)=>{g.fillStyle='#20242e';g.fillRect(0,0,w,h);for(let x=0;x<4;x++)for(let y=0;y<2;y++){const X=32+x*64,Y=32+y*64,q=g.createRadialGradient(X,Y,4,X,Y,30);q.addColorStop(0,'#fff4e0');q.addColorStop(.6,'#d9d3c6');q.addColorStop(1,'#4a5060');g.fillStyle=q;g.beginPath();g.arc(X,Y,27,0,7);g.fill();}})}),grau=new T.MeshLambertMaterial({color:'#2a2e38'}),kopf=new T.InstancedMesh(new T.BoxGeometry(4.2,2,.3),[grau,grau,grau,grau,lampe,grau],mast.length);
    v.flut=Umwelt.punkte(mast.length,true); const G=v.flut.geometry.attributes,p=v3(); mast.forEach(([d,l],i)=>{ v.punkt(d,l,p); o.rotation.set(0,0,0);o.position.set(p.x,p.y+8,p.z);o.updateMatrix();pf.setMatrixAt(i,o.matrix); const z=v.punkt(d,0).clone(); o.position.y=p.y+16.6;o.rotation.order='YXZ';o.rotation.set(.75,Math.atan2(z.x-p.x,z.z-p.z),0);o.updateMatrix();kopf.setMatrixAt(i,o.matrix); G.position.setXYZ(i,p.x+(z.x-p.x)*.02,p.y+16.4,p.z+(z.z-p.z)*.02);G.farbe.setXYZ(i,.86,.92,1);G.mass.setXY(i,7,.32); });
    pf.frustumCulled=kopf.frustumCulled=false; s.add(pf,kopf,v.flut);
    const schein=new T.MeshBasicMaterial({map:bild(64,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#000');q.addColorStop(.5,'#fff');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,h);}),transparent:true,opacity:.035,color:'#e4ecff',blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
    v.band(-6.1,6.1,.02,.02,schein,0,null,S.L/n);v.band(-6.1,-14,.02,-.3,schein,0,null,S.L/n);v.band(6.1,14,.02,-.3,schein,0,null,S.L/n);
    // Blitzlichter auf den Tribünen
    const B=v.blitze=Umwelt.punkte(40,true),l=v.tribuenen; B.t=new Float32Array(40); for(let i=0;i<40;i++){const [a,b,q]=l[i%l.length],u=Math.random();v.punkt(zuf(b,a)*S.ds,q*misch(19,31,u),p);B.geometry.attributes.position.setXYZ(i,p.x,p.y+misch(2.4,9.6,u),p.z);B.geometry.attributes.farbe.setXYZ(i,1,1,1);B.t[i]=zuf(9);} s.add(B); }
  function abendBild(v,w){ v.hemi.intensity=.2;v.sonne.intensity=.62-w*.1; v.sc.fog.far=560-w*200; v.dom.material.color.setScalar(1); if(v.baumM)for(const m of v.baumM)m.color.setRGB(.17,.2,.27); v.grasM?.color.setRGB(.5,.56,.5); if(v.berg){v.berg.color.setRGB(.2,.22,.36);v.berg.opacity=1-w*.6;} v.asphalt.envMapIntensity=.1+w*.1; v.regen.material.opacity=.6*w; v.sc.background.copy(v.himmel[0]);v.sc.fog.color.copy(v.nebel[0]); }
  function nachtBild(v,w,dt){ abendBild(v,w); if(!v.eh){v.hemi.intensity=.12;v.sonne.intensity=.5-w*.1;} const h=v.h*v.r.getPixelRatio()/2; v.flut.material.uniforms.hoehe.value=v.blitze.material.uniforms.hoehe.value=h; const B=v.blitze,m=B.geometry.attributes.mass; for(let i=0;i<40;i++){B.t[i]-=dt;if(B.t[i]<0)B.t[i]=zuf(9,1);m.setXY(i,2.2,B.t[i]<.09?.95:0);}m.needsUpdate=true; }
  // Lichtkegel vor den Autos
  function kegel(v,g,an){ if(!an){ if(g.kegel){g.remove(g.kegel);g.kegel=null;} return; } if(g.kegel)return; v.kegelM??=new T.MeshBasicMaterial({map:bild(128,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';for(const x of [.36,.64])for(let i=0;i<3;i++){g.filter=`blur(${7+i*4}px)`;g.fillStyle=`rgba(255,247,225,${.34})`;g.beginPath();g.moveTo(w*x-5,h);g.lineTo(w*x+5,h);g.lineTo(w*x+30,h*.12+i*34);g.lineTo(w*x-30,h*.12+i*34);g.fill();}}),transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
    const k=g.kegel=new T.Mesh(v.kegelG??=new T.PlaneGeometry(6.4,17),v.kegelM);k.rotation.set(-PI/2,0,PI);k.position.set(0,.07,10.4);k.renderOrder=3;g.add(k); }

  // ---------- Siegerehrung als kurzer Film ----------
  // Schnitte in Sekunden: Platz 3, Platz 2, Einlauf des Siegers, Pokal und Feuerwerk, Sektdusche, ganze Bühne
  const SCHNITT=[0,4,8,17,22.6,28.1], N_FEUER=1500;
  // Pokal wie 2026: schwarzer Sockel mit Platzierung, nach oben breiter werdende Platte mit der Strecke und gelbem DTM-Schild
  function pokal(v,S,n){ const g=new T.Group(),m=o=>new T.MeshStandardMaterial({envMap:v.env,...o}),M=(G,q,x,y,z)=>{const k=new T.Mesh(G,q);k.position.set(x,y,z);k.castShadow=true;g.add(k);return k;}, sw=m({color:'#101114',roughness:.25});
    const tafel=(w,h,fn)=>m({roughness:.3,metalness:.1,envMapIntensity:.6,map:bild(w,h,fn)}); M(new T.BoxGeometry(.15,.1,.11),[sw,sw,sw,sw,tafel(192,128,(c,w,h)=>{c.fillStyle='#101114';c.fillRect(0,0,w,h);c.fillStyle='#e8ebf0';c.textAlign='center';c.textBaseline='middle';c.font=`italic 800 62px ${F}`;c.fillText(n+'. PLATZ',w/2,46);c.fillStyle='#ffd800';c.font=`700 24px ${F}`;c.fillText(S.name.toUpperCase(),w/2,98,w-16);}),sw],0,.05,0);
    M(new T.CylinderGeometry(.022,.03,.05,12),m({color:'#c9ced8',metalness:1,roughness:.2}),0,.12,0);
    const G=new T.BoxGeometry(1,.44,.028),P=G.attributes.position;for(let i=0;i<P.count;i++){const o=P.getY(i)>0;P.setX(i,P.getX(i)*(o?.27:.1));P.setZ(i,P.getZ(i)+(o?.03:0));}G.computeVertexNormals(); const rand=m({color:['#f1f3f6','#aab0bb','#b87a48'][n-1],metalness:1,roughness:.22,envMapIntensity:1.3});
    const pl=Array.from({length:120},(_,k)=>k*S.N/120|0).map(i=>[S.X[i],S.Z[i]]),x0=Math.min(...pl.map(a=>a[0])),x1=Math.max(...pl.map(a=>a[0])),y0=Math.min(...pl.map(a=>a[1])),y1=Math.max(...pl.map(a=>a[1]));
    const front=tafel(384,640,(c,w,h)=>{const q=c.createLinearGradient(0,0,w,h);q.addColorStop(0,'#2b2f36');q.addColorStop(.5,'#0e5a58');q.addColorStop(1,'#15181c');c.fillStyle=q;c.fillRect(0,0,w,h);c.globalAlpha=.16;for(let i=0;i<60;i++){c.fillStyle=i%2?'#fff':'#000';c.fillRect(0,i*11,w,5);}c.globalAlpha=1;c.fillStyle='#ffd800';c.fillRect(w*.14,24,w*.72,104);c.fillStyle='#111318';c.textAlign='center';c.textBaseline='middle';c.font=`italic 800 98px ${F}`;c.fillText('DTM',w/2,80);
      const hoch=(x1-x0)>(y1-y0),k=Math.min((hoch?270/(y1-y0):270/(x1-x0)),(hoch?400/(x1-x0):400/(y1-y0)));for(const [b,f] of [[26,'#0a0b0d'],[17,'#eef1f5']]){c.strokeStyle=f;c.lineWidth=b;c.lineJoin='round';c.beginPath();for(const [x,y] of pl){const a=(x-(x0+x1)/2)*k,d=(y-(y0+y1)/2)*k;hoch?c.lineTo(w/2+d,370+a):c.lineTo(w/2+a,370+d);}c.closePath();c.stroke();}});
    M(G,[rand,rand,rand,rand,front,rand],0,.36,0); return g; }
  // Teamfarben fürs Feuerwerk: leuchtend gemacht, Schwarz kann nicht leuchten und fällt weg
  const leuchtfarben=f=>{ const l=f.farben.map(x=>{const c=new T.Color(x).convertLinearToSRGB(),m=Math.max(c.r,c.g,c.b);return m<.3?null:[c.r/m,c.g/m,c.b/m];}).filter(Boolean); return l.length?l:[[1,.8,.3]]; };
  function feuer(v,art,x,y,z,farbe){ const e=v.eh,G=e.feuer.geometry.attributes,neu=(vx,vy,vz,t,gr,g)=>{const i=e.fi=(e.fi+1)%N_FEUER,q=e.fp[i];q.t=q.t0=t;q.g=g;q.gr=gr;q.v.set(vx,vy,vz);G.position.setXYZ(i,x,y,z);G.farbe.setXYZ(i,...farbe);};
    if(art==='kugel'){ const n=(v.stufe||0)>0?70:130,k=zuf(15,10),form=Math.random(); for(let i=0;i<n;i++){ const a=Math.random()*PI*2,b=Math.acos(zuf(1,-1)),r=k*(form<.3?(i%2?1:.55):zuf(1.05,.85)); neu(Math.sin(b)*Math.cos(a)*r,Math.cos(b)*r,Math.sin(b)*Math.sin(a)*r,zuf(2.6,1.7),1.5,3.2); } e.blitz=1;e.blitzF=farbe;e.knall?.(); }
    else if(art==='spur')neu(zuf(.4,-.4),zuf(-1,-3),zuf(.4,-.4),.5,.5,2); else neu(zuf(.7,-.7),zuf(6.2,4.4),zuf(.5,-.5),zuf(.8,.5),.16,8); }
  function ehrung(v,drei){ const S=v.S,I=S.innen,s=v.sc,B=v3(),d0=24; v.punkt(d0,I*13.4,B); const ry=Math.atan2(B.tx,B.tz)+I*PI/2,gr=new T.Group(); gr.position.copy(B);gr.rotation.y=ry;gr.updateMatrixWorld(true); const lm=c=>new T.MeshStandardMaterial({color:c,roughness:.6}), boden=(x,z)=>{const q=v3(x,0,z).applyMatrix4(gr.matrixWorld);return v.hoehe(q.x,q.z)-B.y+.01;};
    if(!v.nacht)abend(v); if(v.boxen)v.boxen.mauer.visible=v.boxen.galgen.visible=false;
    const kiste=(b,h,t,x,y,z,m)=>{const q=new T.Mesh(new T.BoxGeometry(b,h,t),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;gr.add(q);return q;}, ws=lm('#c3c9d6'),blau=lm('#14227c');
    kiste(9.4,2.7,4,0,-.65,0,blau); kiste(9.42,.12,4.02,0,.62,0,new T.MeshBasicMaterial({color:'#b02a16'})); [.52,.34,.16].forEach((h,i)=>kiste(2.2,h+1.4,.36,0,h/2-.7,2.18+i*.36,ws));
    const zahl=n=>new T.MeshBasicMaterial({color:'#9a9a9a',map:bild(256,128,(g,w,h)=>{g.fillStyle='#f4f6fb';g.fillRect(0,0,w,h);g.fillStyle=['#e0a800','#8b96b5','#b5652a'][n-1];g.font=`italic 800 118px ${F}`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2,h/2+8);})}); const X=[0,-2,2],H=[.56,.4,.26]; H.forEach((h,i)=>kiste(1.8,h,1.5,X[i],.7+h/2,-.2,[ws,ws,ws,ws,zahl(i+1),ws]));
    const wand=new T.MeshBasicMaterial({color:'#8c8c8c',map:bild(1024,512,(g,w,h)=>{ const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#1b3bd6');a.addColorStop(1,'#0c1a78');g.fillStyle=a;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ff3b1d';g.fillRect(0,0,w,92);g.fillStyle='#fff';g.font=`italic 800 72px ${F}`;g.fillText('DTM CLASH  '+S.name.toUpperCase(),w/2,50,w-60); for(let y=0;y<4;y++)for(let x=0;x<6;x++){const X=w*(x+.5+(y%2?0:.25))/6-20,Y=150+y*98;if((x+y)%2){g.fillStyle='#ffd800';g.fillRect(X-62,Y-20,124,40);g.fillStyle='#c8151c';g.font='900 27px Arial';g.fillText('PIRELLI',X,Y+1);}else{g.fillStyle='#fff';g.font=`italic 800 52px ${F}`;g.fillText('DTM',X,Y+3);}} })}); kiste(9.8,4.1,.25,0,2.7,-1.95,[ws,ws,ws,ws,wand,ws]);
    // Teppich folgt dem Gelände
    { const p=[],ix=[];for(let i=0;i<=16;i++){const z=2.9+i*.66;for(const x of [-1.05,1.05])p.push(x,boden(x,z)+.03,z);if(i<16){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const q=new T.Mesh(g,new T.MeshStandardMaterial({color:'#b5101c',roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3}));q.receiveShadow=true;gr.add(q); }
    const gold=['#ffc62e','#d5dbe6','#d08444'].map(c=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:.22,envMap:v.env,envMapIntensity:1.6,side:T.DoubleSide})),fg=new T.LatheGeometry([[0,0],[.045,0],[.047,.17],[.02,.25],[.018,.32],[0,.32]].map(a=>new T.Vector2(...a)),12),fm=new T.MeshStandardMaterial({color:'#123a22',roughness:.2,envMap:v.env}); const pokale=drei.map((_,i)=>{const q=pokal(v,S,i+1);q.scale.setScalar(i?.9:1.12);gr.add(q);return q;}),flaschen=gold.map(()=>{const q=new T.Mesh(fg,fm);gr.add(q);return q;}); s.add(gr);
    const spritz=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(900).fill(-99),3)),new T.PointsMaterial({color:'#fffbe8',size:.085,transparent:true,opacity:.85,depthWrite:false}));spritz.frustumCulled=false;spritz.p=Array.from({length:300},()=>({t:0,v:v3()}));spritz.i=0;gr.add(spritz);
    const f1=leuchtfarben(drei[0].fahrer),kf=new T.InstancedMesh(new T.PlaneGeometry(.11,.07),new T.MeshBasicMaterial({side:T.DoubleSide}),170);kf.p=Array.from({length:170},(_,i)=>{const c=i%4?f1[i%f1.length]:[1,1,1];kf.setColorAt(i,new T.Color(...c).convertSRGBToLinear());return [zuf(5.5,-5.5),zuf(11,5),zuf(6,-1.5),zuf(6)];});kf.frustumCulled=false;gr.add(kf);
    const fw=Umwelt.punkte(N_FEUER,true);gr.add(fw);
    for(const g of v.autos.values()){g.visible=false;kegel(v,g,false);if(g.pfeil)g.pfeil.visible=false;g.raeder.forEach((w,k)=>{w.w.visible=true;if(k<2)w.rotation.y=0;});}
    const parke=(i,x,z,dr)=>{const g=v.autos.get(drei[i].fahrer.nr),q=v3(x,0,z).applyMatrix4(gr.matrixWorld),r2=ry+dr,h=(k)=>v.hoehe(q.x+Math.sin(r2)*k,q.z+Math.cos(r2)*k); g.visible=true;g.position.set(q.x,h(0)+.01,q.z);g.rotation.set(-Math.atan2(h(2)-h(-2),4),r2,0);g.detail(true);}; parke(1,-7.8,3,.55);parke(2,7.8,3,-.55);
    for(const o of [v.lampen,v.gischt,v.fk,...(v.rauch||[])])if(o)o.visible=false;
    v.eh={gr,ry,B,drei,X,H,pokale,flaschen,spritz,kf,boden,parke,f1,feuer:fw,fi:0,fp:Array.from({length:N_FEUER},()=>({t:0,v:v3()})),wege:drei.map((_,i)=>{ const s=Math.sign(X[i]),h=.7+H[i],F=[]; // Tritte bis auf das Treppchen, zuletzt auf der Stelle nach vorn drehen
        if(i){ for(const [x,z] of [[4.45,1.35],[3.8,1.35],[3.12,1.33],[2.5,1.22]])F.push({x:s*x,z,y:.7,ry:-s*PI/2}); F.push({x:s*2.08,z:.9,y:.7,ry:-s*PI*.8}); F.push({x:s*2,z:.12,y:h,ry:-s*PI}); }
        else { for(let k=0;k<10;k++){const z=11-k*.832;F.push({x:0,z,y:boden(0,z)+.03,ry:PI});} for(const [z,y] of [[2.9,.16],[2.54,.34],[2.18,.52],[1.55,.7],[.9,.7],[.12,h]])F.push({x:0,z,y,ry:PI}); }
        const r=i?-s*PI:PI; F.push({x:X[i],z:-.2,y:h,ry:r*.72,b:.11},{x:X[i],z:-.2,y:h,ry:r*.3,b:.13},{x:X[i],z:-.2,y:h,ry:0,b:.15},{x:X[i],z:-.2,y:h,ry:0,b:.15}); return F; }),raketen:[],naechste:0,blitz:0,t:0,szene:-1}; if(Mensch.da)drei.forEach(c=>{const a=kleid(v,c.fahrer,'fahrer',2048),b=kleid(v,c.fahrer,'crew',1024);v.r.initTexture(Mensch.stoff(a.f,a.rolle,a.gr,v.env).karte);v.r.initTexture(Mensch.stoff(b.f,b.rolle,b.gr,v.env).karte);}); v.r.compile(s,v.cam); }
  function ehrungBild(v,dt){ const e=v.eh,L=leute(v),t=e.t+=dt,sz=SCHNITT.filter(x=>t>=x).length-1,u=t-SCHNITT[sz]; if(sz!==e.szene){ e.szene=sz; e.neu=true; // Siegerauto: erst hinter dem Sieger auf der Strecke, nach dem Schnitt neben der Bühne
      if(sz<3)e.parke(0,0,16,PI);else e.parke(0,-5.6,7.2,.8); }
    const spr=sz===4&&u>.5||sz===5&&u%14>9&&u%14<12.5; L.anfang(dt);L.basis(e.B,e.ry);
    // Einlauf: 3 und 2 von der Seite, der Sieger über den Teppich und die Treppe
    let sieger={x:0,z:11},gast=null;
    e.drei.forEach((c,i)=>{ const K=kleid(v,c.fahrer,'fahrer',2048),F=e.wege[i],start=[SCHNITT[2]-.3,SCHNITT[1]-.5,-.7][i],tempo=i?2.6:2.45; if(t<start&&i){e.pokale[i].visible=e.flaschen[i].visible=false;return;}
      const w=tritte(F,(t-start)*tempo-.5),y=w.y,dauer=F.length/tempo; if(!i)sieger=w;else if(i===(sz?1:2))gast=w;
      if(!w.fertig){ e.pokale[i].visible=e.flaschen[i].visible=false; const pendel=Math.cos(w.w)*w.k, ab=i?0:weich(11.2,10.2,w.z)*weich(3.4,4.4,w.z),s=Math.sin(w.w*.5),wink=.09*Math.sin(t*4.6),gr=i?weich(1.2,2.6,t-start):1-ab; // rechter Arm winkt, der linke pendelt; der Sieger klatscht links und rechts ab
        const arm=(sg,oben,an)=>[sg*misch(.27,.38+wink*.8,oben)+sg*.26*an,misch(.93,1.8+wink*.35,oben)+.5*an,misch(-sg*.2*pendel+.05,.1,oben)+.14*an];
        L.person(w.x,y,w.z,w.ry,{...w.o,hl:arm(1,i?0:gr,i?0:ab*(.62+.38*s)),hr:arm(-1,gr,i?0:ab*(.62-.38*s)),blick:ab*.35*s,griff:i?.55:.3+.4*gr,flott:9,fest:true,hans:!i,id:'f'+i,farben:K}); return; }
      e.pokale[i].visible=e.flaschen[i].visible=sz>=3; const seit=t-start-dauer; let hl,hr,neig=0,hops=0,gl=.9,grr=.9;
      if(sz<3){ const a=.06*Math.sin(t*4.6+i); hr=[-.38-a*.8,1.8+a*.35,.1]; hl=i?[.28,.93,.05]:[.38+a*.8,1.8+a*.35,.1]; hops=i?0:.11*Math.sin(seit*3.6)**2*weich(0,.5,seit); }
      else if(spr){ const k=Math.sin(t*2.3+i*2)*.3; hl=[.02+k*.4,1.3,.4];hr=[-.06+k*.3,1.12,.3];neig=-.08; const f=e.flaschen[i];f.position.set(w.x+k*.4,y+1.16,.04);f.rotation.set(.75,0,-k*1.2); for(let j=0;j<3;j++){const p=e.spritz.p[e.spritz.i=(e.spritz.i+1)%300];p.t=zuf(1.1,.6);p.v.set(i?-Math.sign(e.X[i])*zuf(3.2,1.4):k*3+zuf(.7,-.7),zuf(4,2.8),zuf(2.4,i?.4:1.4));e.spritz.geometry.attributes.position.setXYZ(e.spritz.i,w.x+k*.45,y+1.42,.28);} e.pokale[i].position.set(w.x+.62,y,.2); }
      else { e.flaschen[i].position.set(w.x-.62,y,.25);e.flaschen[i].rotation.set(0,0,0); const hebt=sz===3?weich(i?1.9:.5,i?2.7:1.3,u):sz===5?weich(.2,1,u%14)*(1-weich(8.2,8.9,u%14)):0; hops=hebt*(i?.035:.08)*Math.sin(t*3.2+i)**2;
        // Pokal erst vor der Brust, dann einarmig neben dem Helm in die Höhe
        const px=misch(-.05,-.36,hebt),py=misch(.95,1.7,hebt)+hebt*.025*Math.sin(t*3.2+i),pz=misch(.3,.14,hebt),r=Math.sin(t*.7+i)*.15,q=e.pokale[i]; hr=[px,py,pz];hl=[misch(.09,.42,hebt),misch(.93,1.74+.05*Math.sin(t*3.2+i),hebt),misch(.3,.1,hebt)];gl=hebt>.5?1:.4;grr=.6;neig=-.06*hebt; q.position.set(w.x+px*Math.cos(r)+pz*Math.sin(r),y+py-.13+hops,-.2-px*Math.sin(r)+pz*Math.cos(r));q.rotation.set(0,r,-.1*hebt); }
      L.person(w.x,y+hops,-.2,Math.sin(t*.7+i)*.15*weich(0,1.2,seit),{huefte:.945-.02*Math.sin(t*1.3+i)**2,neig,flott:sz<3?7:15,hl,hr,griffL:gl,griffR:grr,fl:[.15,0,0],fr:[-.15,0,0],hx:.015*Math.sin(t*1.1+i)*weich(0,1.2,seit),kopf:sz===3?-.12:0,hans:!i&&sz<3,id:'f'+i,farben:K}); });
    // Spalier der Siegercrew am Teppich, dahinter die beiden anderen Teams
    for(let k=0;k<22;k++){ const s=k%2?1:-1,spalier=k<14,c=e.drei[spalier?0:k%2?2:1],r=k>>1,x=s*(spalier?1.62:2.9+(r%2)*.8),z=spalier?4.1+r*1.12:3.4+(r%4)*.75,j=k%4===1?0:.085*Math.sin(t*(3+.4*Math.sin(k*2.1))+k*1.7)**2,a=k%4,dr=spalier?Math.max(sz>2?1:0,weich(z-.1,z-1.7,sieger.z)):1,nah=spalier&&sz===2?weich(z+2.6,z+1.4,sieger.z)*(1-weich(z+.1,z-.8,sieger.z)):0;
      const f=.07*Math.sin(t*4+k*1.3),kl=.05+.05*Math.sin(t*9+k),frei=a===1?{hl:[.02+kl,1.33,.36],hr:[-.02-kl,1.31,.36]}:{hl:[.32+f,1.88,.1],hr:a===2?[-.26,.9,.1]:[-.32-f,1.88,.1]},ab=(p,x)=>p.map((q,i)=>misch(q,[x,1.42,.55][i],nah)),o={hl:ab(frei.hl,.12),hr:ab(frei.hr,-.12)}; L.person(x,e.boden(x,z)+j,z,spalier?-s*(PI/2+dr*(PI/2-.35)):PI-s*.35,{huefte:.93-(a===1?.012*Math.sin(t*4.5+k)**2:0),flott:10,...o,id:'s'+k,farben:kleid(v,c.fahrer,'crew',1024)}); }
    L.ende();
    const P=e.spritz.geometry.attributes.position; e.spritz.p.forEach((q,i)=>{if(q.t<=0)return;q.t-=dt;q.v.y-=6*dt;q.t<=0?P.setY(i,-99):P.setXYZ(i,P.getX(i)+q.v.x*dt,P.getY(i)+q.v.y*dt,P.getZ(i)+q.v.z*dt);});P.needsUpdate=true;
    const o=new T.Object3D(); if(e.kf.visible=t>SCHNITT[2]+7){ e.kf.p.forEach((q,i)=>{q[1]-=dt*1.25;if(q[1]<-.2)q[1]=zuf(9,7);o.position.set(q[0]+Math.sin(t*1.6+q[3])*.35,q[1],q[2]);o.rotation.set(t*3+q[3],t*2+q[3]*2,0);o.updateMatrix();e.kf.setMatrixAt(i,o.matrix);});e.kf.instanceMatrix.needsUpdate=true; }
    // Feuerwerk in den Farben des Siegers, erst wenn er die Bühne erreicht
    if(t>SCHNITT[2]+4.6&&(e.naechste-=dt)<=0){ e.naechste=sz===3?zuf(.5,.22):sz===2?.8:zuf(1.3,.6); e.raketen.push({x:zuf(13,-13),y:6,z:zuf(-20,-30),ziel:zuf(27,17),f:e.f1[Math.random()*e.f1.length|0]}); }
    e.raketen=e.raketen.filter(q=>{q.y+=dt*34;feuer(v,'spur',q.x,q.y,q.z,[1,.8,.5]);if(q.y<q.ziel)return true;feuer(v,'kugel',q.x,q.y,q.z,q.f);return false;});
    if(sz===3&&u<4.5||sz===2&&sieger.z<3)for(const x of [-4.3,-3.1,3.1,4.3])for(let k=0;k<2;k++)feuer(v,'quelle',x,.75,1.75,k?[1,.85,.5]:e.f1[0]);
    const G=e.feuer.geometry.attributes; e.fp.forEach((q,i)=>{ if(q.t<=0){G.mass.setXY(i,0,0);return;} q.t-=dt;q.v.multiplyScalar(Math.max(0,1-dt*(q.g===3.2?1.35:.3)));q.v.y-=q.g*dt;G.position.setXYZ(i,G.position.getX(i)+q.v.x*dt,G.position.getY(i)+q.v.y*dt,G.position.getZ(i)+q.v.z*dt); const a=klemm(q.t/q.t0);G.mass.setXY(i,q.gr,q.t>0?Math.pow(a,.7)*(q.g===3.2?.72:1)*(a<.4?.55+.45*Math.random():1):0); }); for(const a of Object.values(G))a.needsUpdate=true; e.feuer.material.uniforms.hoehe.value=v.h*v.r.getPixelRatio()/2;
    // Kamera: eine Einstellung je Szene, auf dem Hochformat weiter weg
    const asp=v.cam.aspect,weit=(halb,min)=>Math.max(min,halb/(.466*asp)); let k,z;
    if(sz<2){ const s=sz?-1:1,x=gast?gast.x:s*4.4; const y=.7+e.H[sz?1:2]; const a=(gast?.y??.7)-y; k=v3(x-s*misch(1.3,.4,weich(0,3.6,u)),y+1.3+a*.5,weit(.8,3.4)-u*.12);z=v3(x,y+.98+a*.6,(gast?.z??1)*.5); }
    else if(sz===2&&sieger.z>6.6){ const a=weit(.95,3.5); k=v3(.55,e.boden(0,Math.max(3.1,sieger.z-a))+1.35,sieger.z-a);k.y=Math.max(k.y,sieger.z-a<2.6?1.9:0);z=v3(0,e.boden(0,sieger.z)+1.15,sieger.z); }
    else if(sz===2){ const a=weit(1.25,4.2); k=v3(-.5,misch(1.9,2.3,weich(5,0,sieger.z)),sieger.z+a);z=v3(0,misch(1.7,2.8,weich(6.6,0,sieger.z)),-.5); }
    else if(sz===3){ const a=weich(1.6,5.2,u); k=v3(misch(-.7,asp<.8?0:.6,a),misch(1.5,asp<.8?2.6:1.9,a),misch(weit(1.0,3.3),weit(2.5,9.6),a));z=v3(0,misch(2.5,4.3,a),-.3); }
    else if(sz===4){ k=v3(misch(1.5,-1.3,u/5.5),2.5,weit(2.4,5));z=v3(0,2.3,0); }
    else { k=v3(Math.sin(u*.16)*(asp<.8?.5:2.6),3,weit(3,11));z=v3(0,4.6,0); }
    k.applyMatrix4(e.gr.matrixWorld);z.applyMatrix4(e.gr.matrixWorld);k.y=Math.max(k.y,v.hoehe(k.x,k.z)+.7); v.cp.copy(k);v.cl.copy(z); v.jubel=sz>1?1.2:.8; Fans.bild(v,dt,t,e.B,1);
    const s=v3(-14,60,50).applyMatrix4(e.gr.matrixWorld);v.sonne.target.position.copy(e.B);v.sonne.position.copy(s);v.dom.position.set(k.x,-60,k.z); if(v.nacht)nachtBild(v,v.R.regen,dt);else abendBild(v,v.R.regen);
    e.blitz=Math.max(0,e.blitz-dt*2.5); if(e.blitz&&e.blitzF){v.hemi.color.set('#9fb3e6').lerp(new T.Color(...e.blitzF).convertSRGBToLinear(),e.blitz*.7);v.hemi.intensity+=e.blitz*.5;}
    if(v.regen.visible)v.regen.position.set(k.x,k.y-12-((t*32)%8),k.z); v.cam.position.copy(k);v.cam.lookAt(z);v.cam.fov=50;v.mitte(v.oben);v.r.render(v.sc,v.cam); }
  const anzug=(v,c)=>Mensch.stoff(c.fahrer,'crew',kleid(v,c.fahrer,'crew',c.wer==='ich'?1024:512).gr,v.env);
  // Boxengasse einmal zeichnen, damit Shader und Texturen aller Teams bereitliegen
  function probe(v,r){ const I=v.S.innen,k=v3(),z=v3(); for(const a of [-.6,-.2,.2,.6]){ v.punkt(v.S.L*v.S.box*a,I*7,k);v.punkt(v.S.L*v.S.box*(a+.12),I*15.6,z);k.y+=2; v.cp.copy(k);v.cl.copy(z);v.cam.position.copy(k);v.cam.lookAt(z);v.cam.fov=60;v.mitte(v.oben);crew(v,r,0,0);v.r.render(v.sc,v.cam); } }
  return {leute,kleid,stopp,steht,lauf,SCHRITT,pokal,SCHNITT,anzug,probe,crew,boxKamera,nacht,nachtBild,kegel,ehrung,ehrungBild,stand};
})();
