// Menschen und besondere Szenen: Boxencrew, Flutlicht, Siegerehrung
const Szenen=(()=>{
  const T=THREE, F='"Saira Condensed",Arial Narrow,Arial', klemm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), weich=(a,b,x)=>{const u=klemm((x-a)/(b-a));return u*u*(3-2*u);}, misch=(a,b,u)=>a+(b-a)*u, zuf=(a,b=0)=>b+Math.random()*(a-b), v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), OBEN=v3(0,1,0), PI=Math.PI;
  const bild=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t;};

  // ---------- Figuren: jedes Bild neu gesetzt, alle Körperteile als Instanzen ----------
  class Leute {
    constructor(v,max=96){ this.sc=v.sc; this.max=max; const prof=(l,n)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n), st=o=>new T.MeshStandardMaterial({roughness:.75,...o});
      const anzug=bild(256,128,(g,w,h)=>{ g.fillStyle='#fff';g.fillRect(0,0,w,h); g.fillStyle='rgba(20,22,30,.85)';for(const x of [58,186])g.fillRect(x,0,12,h); g.fillStyle='rgba(20,22,30,.6)';g.fillRect(0,0,2,h);g.fillRect(w-2,0,2,h); g.textAlign='center';g.textBaseline='middle';g.fillStyle='#14161c';g.font=`italic 800 34px ${F}`;g.fillText('DTM',128,44);g.fillStyle='#ffd800';g.fillRect(8,34,40,13);g.fillRect(206,34,40,13);g.fillStyle='#c8151c';g.font='900 10px Arial';g.fillText('PIRELLI',28,41);g.fillText('PIRELLI',226,41);g.fillStyle='rgba(20,22,30,.8)';g.fillRect(0,96,w,8); });
      const M=(g,m,n,wurf=true)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;q.castShadow=wurf;q.setColorAt(0,new T.Color('#fff'));q.count=0;this.sc.add(q);return q;};
      const helm=new T.SphereGeometry(.134,16,12);helm.scale(.94,1.05,1.12); const vis=new T.SphereGeometry(.139,14,6,PI/2-1.05,2.1,1.18,.56);vis.scale(.94,1.05,1.12); const schuh=new T.SphereGeometry(.5,10,6);schuh.scale(.125,.13,.3);schuh.translate(0,.045,.055); const hand=new T.SphereGeometry(.058,8,6);
      const ring=v.merge([[new T.TorusGeometry(.288,.014,5,24),.156,0,0,0,PI/2],[new T.TorusGeometry(.288,.014,5,24),-.156,0,0,0,PI/2]]), reif=prof([[.23,-.15],[.31,-.155],[.345,-.11],[.345,.11],[.31,.155],[.23,.15]],24);reif.rotateZ(PI/2); const felge=new T.CylinderGeometry(.235,.235,.24,10);felge.rotateZ(PI/2);
      this.m={ glied:M(prof([[0,-.6],[.6,-.57],[.92,-.5],[1,-.38],[1.12,.05],[1.08,.4],[.95,.5],[.6,.58],[0,.61]],8),st(),max*8), rumpf:M(prof([[0,-.1],[.13,-.09],[.185,0],[.178,.12],[.186,.26],[.212,.38],[.2,.47],[.13,.53],[.07,.56],[.062,.64],[0,.64]],14).scale(1,1,.68),st({map:anzug}),max), helm:M(helm,st({roughness:.25,envMap:v.env,envMapIntensity:.5}),max), visier:M(vis,st({roughness:.12,envMap:v.env,envMapIntensity:.8}),max,false), schuh:M(schuh,st(),max*2,false), hand:M(hand,st(),max*2,false), stab:M(new T.CylinderGeometry(1,1,1,8),st({roughness:.5}),60), scheibe:M(new T.CylinderGeometry(.27,.27,.03,20).rotateX(PI/2),st(),10), reif:M(reif,st({color:'#fff',roughness:.9}),60), felge:M(felge,st({roughness:.35,metalness:.6}),60,false), ring:M(ring,new T.MeshLambertMaterial(),60,false) };
      this.b=new T.Matrix4();this.p=new T.Matrix4();this.q=new T.Quaternion();this.h=new T.Matrix4();this.f=new T.Color(); }
    anfang(){ for(const k in this.m)this.m[k].count=0; this.n=0; }
    ende(){ for(const k in this.m){const q=this.m[k];q.visible=q.count>0;q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true;} }
    basis(p,ry){ this.b.makeRotationY(ry).setPosition(p.x,p.y,p.z); }
    dazu(k,m,farbe){ const q=this.m[k],i=q.count; if(i>=q.instanceMatrix.count)return; q.setMatrixAt(i,this.h.multiplyMatrices(this.b,m));q.setColorAt(i,this.f.set(farbe));q.count++; }
    zwischen(k,a,b,r,farbe,vor){ const d=b.clone().sub(a),l=d.length()||.001,m=new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),this.q.setFromUnitVectors(OBEN,d.multiplyScalar(1/l)),v3(r,l,r)); this.dazu(k,vor?m.premultiply(vor):m,farbe); }
    // zwei Knochen vom Ansatz zum Ziel, das Gelenk knickt Richtung k
    gelenk(a,z,l1,l2,k){ const d=z.clone().sub(a),L=klemm(d.length(),.05,(l1+l2)*.998);d.normalize(); const c=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-c*c)),q=k.clone().addScaledVector(d,-k.dot(d)).normalize(); return [a.clone().addScaledVector(d,c).addScaledVector(q,h),a.clone().addScaledVector(d,L)]; }
    // o: huefte (Höhe), neig (nach vorn), kopf, fl/fr Füße, hl/hr Hände [x,y,z], farben {a Jacke, b Hose, h Helm}
    person(x,y,z,ry,o){ if(this.n>=this.max)return; this.n++; const P=this.p.makeRotationY(ry).setPosition(x,y,z).clone(), H=v3(0,o.huefte??.93,o.hz||0),u=v3(0,Math.cos(o.neig||0),Math.sin(o.neig||0)),f=o.farben,dunkel='#17191f';
      this.dazu('rumpf',new T.Matrix4().makeRotationX(o.neig||0).setPosition(H.x,H.y,H.z).premultiply(P),f.a);
      const k=H.clone().addScaledVector(u,.72),kp=new T.Matrix4().makeRotationFromEuler(new T.Euler((o.neig||0)*.35+(o.kopf||0),o.blick||0,0,'YXZ')).setPosition(k.x,k.y,k.z).premultiply(P); this.dazu('helm',kp,f.h);this.dazu('visier',kp,'#0b0d12');
      for(const [s,fu,ha] of [[1,o.fl||[.11,0,0],o.hl||[.25,.88,.06]],[-1,o.fr||[-.11,0,0],o.hr||[-.25,.88,.06]]]){
        const h=H.clone().add(v3(s*.09,0,0)),fz=v3(fu[0],fu[1]+.09,fu[2]),[knie,fuss]=this.gelenk(h,fz,.44,.44,v3(s*.18,.1,1)); this.zwischen('glied',knie,h,.086,f.b,P);this.zwischen('glied',fuss,knie,.066,f.b,P); this.dazu('schuh',new T.Matrix4().makeTranslation(fuss.x,fuss.y-.09,fuss.z).premultiply(P),dunkel);
        const a=H.clone().addScaledVector(u,.45).add(v3(s*.2,-.015,0)),[ell,hd]=this.gelenk(a,v3(...ha),.29,.28,v3(s*.5,-.7,-.5)); this.zwischen('glied',ell,a,.062,f.c||f.a,P);this.zwischen('glied',hd,ell,.05,f.a,P); this.dazu('hand',new T.Matrix4().makeTranslation(hd.x,hd.y,hd.z).premultiply(P),dunkel); } }
    rad(x,y,z,ry,rz,ring){ const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,ry,rz,'YXZ')).setPosition(x,y,z); this.dazu('reif',m,'#15161a');this.dazu('felge',m,'#6d727c');this.dazu('ring',m,ring); }
    schild(x,y,z,ry,farbe){ this.dazu('scheibe',new T.Matrix4().makeRotationY(ry).setPosition(x,y,z),farbe); }
  }
  const leute=v=>v.leute?.sc===v.sc?v.leute:v.leute=new Leute(v);
  const lauf=(ph,k=1)=>({huefte:.9+.03*Math.abs(Math.cos(ph)),neig:.22*k,fl:[.1,Math.max(0,.2*Math.cos(ph))*k,.36*Math.sin(ph)*k],fr:[-.1,Math.max(0,-.2*Math.cos(ph))*k,-.36*Math.sin(ph)*k]});
  const steht=(i,t)=>[{hl:[.09,1.13,.2],hr:[-.09,1.17,.22]},{hl:[.3,.98,.02],hr:[-.3,.98,.02]},{hl:[.25,.86,.06],hr:[-.12,1.2,.24]},{hl:[.08,.86,-.16],hr:[-.08,.86,-.16]}].map(o=>({...o,huefte:.93+.004*Math.sin(t*2+i),neig:.02,blick:.35*Math.sin(t*.5+i*2)}))[i%4];
  // Laufweg über mehrere Punkte: Ort, Blickrichtung und Schrittlänge
  const weg=(W,u)=>{ let L=0;const l=W.slice(1).map((p,i)=>{const e=Math.hypot(p[0]-W[i][0],p[1]-W[i][1]);L+=e;return e;}); let s=u*L,i=0;while(i<l.length-1&&s>l[i])s-=l[i++]; const a=W[i],b=W[i+1],q=klemm(s/(l[i]||1)); return {x:misch(a[0],b[0],q),z:misch(a[1],b[1],q),ry:Math.atan2(b[0]-a[0],b[1]-a[1]),s:u*L}; };

  // ---------- Boxenstopp ----------
  const platz=(S,r,c)=>-S.L*S.box*.72+c.i*S.L*S.box*1.6/r.autos.length, dunkelHose=f=>f.farben[1]&&f.farben[1]!==f.farben[0]?f.farben[1]:'#20242e', kleid=f=>({a:f.farben[0],b:f.farben[0],c:dunkelHose(f),h:dunkelHose(f)});
  // Fortschritt: 0 wartet, 0–1 Stopp läuft, danach fährt das Auto los
  const stand=(S,c)=>{ if(c.gehalten)return 1; const x=((c.d%S.L)+S.L)%S.L,re=x>S.L/2?x-S.L:x; return re>=c.boxPos?klemm(1-c.standT/(c.standzeit/S.skala),0,.995):0; };
  function crew(v,r,dt,t){ const S=v.S,I=S.innen,L=leute(v),p=v3(); L.anfang();
    const zahl=[...r.autos].sort((a,b)=>(b.wer==='ich')-(a.wer==='ich'));
    for(const c of zahl){ const g=v.autos.get(c.fahrer.nr); if(g.radAb){g.raeder.forEach(q=>q.w.visible=true);g.radAb=false;} const imStopp=c.zustand==='box'&&c.boxPos!=null, d=imStopp?c.boxPos:platz(S,r,c);
      v.punkt(d,I*15.6,p); if(c.zustand==='aus'||p.distanceTo(v.cp)>(v.kamera==='heli'?75:105))continue; const ry=Math.atan2(p.tx,p.tz),f=c.fahrer; L.basis(p,ry); const K=kleid(f);
      if(!imStopp){ if((v.stufe||0)<2)for(const k of [0,1])L.person(-I*(1.75+.25*((c.i+k)%2)),0,k*1.1-.6,I*PI/2+(c.i%3-1)*.25,{...steht(c.i*3+k,t),farben:K}); continue; }
      const P=stand(S,c); if(P>=1)g.nach=(g.nach||0)+dt;else {g.nach=0;g.altR=c.reifen;g.neuR=c.box||c.reifen;}
      const hub=.14*weich(.07,.13,P)*(1-weich(.86,.92,P)), alt=Sim.REIFEN[g.altR].farbe,neu=Sim.REIFEN[g.neuR].farbe, y0=.35; g.position.y+=hub;
      g.raeder.forEach((q,k)=>{ const hx=q.position.x,hz=q.position.z,s=Math.sign(hx),spur=s===I,vorn=hz>0,ri=vorn?1:-1, ziel=[hx+s*.78,hz], aussen=[-I*1.95,hz+(vorn?.2:-.2)], W=spur?[[-I*1.8,ri*3.1],[I*.5,ri*3.05],[I*1.75,ri*2.7],ziel]:[aussen,ziel];
        const hin=weich(0,.17,P),rueck=weich(.79,.97,P), da=P>=.17&&P<.79, w=weg(W,da?1:P<.5?hin:1-rueck), ph=w.s*3.1+k; let o,ry2;
        const neuP=[hx+s*.5,y0,hz-ri*.82],altP=[hx+s*.62,y0,hz+ri*.8];
        if(!da){ const rennt=P>0&&P<1; ry2=P>=.79&&rennt?w.ry+PI:P>=1||P===0?I*PI/2:w.ry; o={...(rennt?lauf(ph):{huefte:.92,neig:.05}),hl:[.24,.92,.34],hr:[-.24,.92,.34]}; const vx=Math.sin(ry2)*.36,vz=Math.cos(ry2)*.36; L.rad(w.x+vx,.95,w.z+vz,ry2,0,P<.5?neu:alt); }
        else { ry2=-s*PI/2; const runter=weich(.17,.2,P)*(1-weich(.75,.79,P)), schraub=P>.2&&P<.32||P>.6&&P<.75; o={huefte:misch(.92,.46,runter),neig:misch(.1,.5,runter),hz:-.12*runter,fl:[.17,0,.2*runter],fr:[-.16,runter*.06,-.28*runter],kopf:.1};
          const Hy=y0+hub-0; let hand=null;
          // neues Rad: abgestellt, dann auf die Nabe; altes Rad: herunter und zur Seite
          if(P<.6){ const u=weich(.17,.21,P),a=weich(.42,.52,P),b=weich(.52,.6,P); const X=misch(neuP[0],misch(hx+s*.42,hx,b),a),Y=misch(misch(.95,neuP[1],u),Hy,a),Z=misch(neuP[2],hz,a); L.rad(X,Y,Z,misch(PI/2,0,a),0,neu); if(P>.41)hand=[X,Y,Z]; }
          if(P>=.32){ const a=weich(.32,.37,P),b=weich(.36,.42,P),e=weich(.76,.79,P); const X=misch(misch(hx,hx+s*.4,a),altP[0],b),Y=misch(misch(Hy,altP[1],b),.95,e),Z=misch(hz,altP[2],b); L.rad(X,Y,Z,misch(0,PI/2,b),0,alt); if(P<.42||P>.76)hand=[X,Y,Z]; if(P<.6){q.w.visible=false;g.radAb=true;} }
          const lok=(x,y,z)=>[ -s*(z-w.z)*-1, y, -s*(x-w.x) ]; // Boxkoordinaten in Blickrichtung des Mechanikers
          if(hand){const [a,b,e]=lok(...hand);o.hl=[a+.27,b+.05,e-.06];o.hr=[a-.27,b+.05,e-.06];}
          else if(schraub){ const z=Math.sin(t*70)*.008,[a,b,e]=lok(hx+s*.3,Hy+z,hz); o.hl=[a+.03,b-.07,e-.1];o.hr=[a-.02,b+.02,e-.16]; const n=v3(hx+s*.1,Hy+z,hz),h2=v3(hx+s*.5,Hy+z,hz); L.zwischen('stab',n,h2,.045,'#2a2e38');L.zwischen('stab',h2,h2.clone().add(v3(s*.02,-.2,0)),.028,'#e1121d'); }
          else {o.hl=[.2,.5,.35];o.hr=[-.2,.5,.35];} }
        L.person(w.x,0,w.z,ry2,{...o,farben:K}); });
      // Luftlanze am Heck hebt das Auto an
      { const an=P>.04&&P<.93,u=weich(.02,.06,P)*(1-weich(.92,.98,P)),x=-I*misch(1.25,.75,u),z=-misch(3.5,3.05,u); L.person(x,0,z,an?.15*I:I*PI/2,{huefte:misch(.92,.6,u),neig:misch(.05,.45,u),fl:[.15,0,.16*u],fr:[-.15,0,-.24*u],hl:[.1,misch(1,.62,u),.36],hr:[-.1,misch(1,.6,u),.3],farben:K}); if(an)L.zwischen('stab',v3(x+I*.03,.62,z+.34),v3(-I*.55,.5,-2.35),.022,'#ffd800'); L.zwischen('stab',v3(x,misch(1,.6,u),z+.25),v3(-I*2.3,.04,-3.4),.014,'#ffd800'); }
      // Lollipop vorn: Rot heißt stehen, Grün heißt fahren
      { const auf=P>=1?weich(0,.25,g.nach):0,x=-I*1.6,z=3.7,k=v3(-I*misch(.35,1.35,auf),misch(1.45,2.35,auf),misch(3.05,3.5,auf)),h=v3(x+I*.3,1.12,z-.2); L.person(x,0,z,PI-I*.7,{neig:.03,hl:[.12,1.2,.32],hr:[-.14,1.05,.34],farben:K}); L.zwischen('stab',h.clone().lerp(k,-.25),k,.018,'#e8ebf2'); L.schild(k.x,k.y,k.z,0,P>=1?'#17c14b':'#e1121d'); }
    }
    L.ende(); }
  // Kamera an der Boxengasse, solange das eigene Auto steht
  function boxKamera(v,c,z,b,schmal){ const S=v.S,I=S.innen; if(c.zustand!=='box'||c.boxPos==null)return false; const x=((c.d%S.L)+S.L)%S.L,re=x>S.L/2?x-S.L:x; if(re<c.boxPos-15||re>c.boxPos+7)return false; const u=stand(S,c),eng=schmal>1; v.punkt(c.boxPos+misch(6.4,-3.2,weich(.1,1,u)),I*(eng?6.6:8.3),z);z.y+=eng?3.3:2.5; v.punkt(c.boxPos+.2,I*15.3,b);b.y+=.75; return eng?60:46; }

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
  const SCHNITT=[0,3.4,7,15.4,21,26.5], N_FEUER=1500;
  const pokal=()=>new T.LatheGeometry([[0,0],[.1,0],[.1,.05],[.035,.08],[.03,.2],[.07,.24],[.13,.34],[.15,.5],[.14,.5],[.115,.36],[0,.26]].map(a=>new T.Vector2(...a)),20);
  // Teamfarben fürs Feuerwerk: leuchtend gemacht, Schwarz kann nicht leuchten und fällt weg
  const leuchtfarben=f=>{ const l=f.farben.map(x=>{const c=new T.Color(x).convertLinearToSRGB(),m=Math.max(c.r,c.g,c.b);return m<.3?null:[c.r/m,c.g/m,c.b/m];}).filter(Boolean); return l.length?l:[[1,.8,.3]]; };
  function feuer(v,art,x,y,z,farbe){ const e=v.eh,G=e.feuer.geometry.attributes,neu=(vx,vy,vz,t,gr,g)=>{const i=e.fi=(e.fi+1)%N_FEUER,q=e.fp[i];q.t=q.t0=t;q.g=g;q.gr=gr;q.v.set(vx,vy,vz);G.position.setXYZ(i,x,y,z);G.farbe.setXYZ(i,...farbe);};
    if(art==='kugel'){ const n=(v.stufe||0)>0?70:130,k=zuf(15,10),form=Math.random(); for(let i=0;i<n;i++){ const a=Math.random()*PI*2,b=Math.acos(zuf(1,-1)),r=k*(form<.3?(i%2?1:.55):zuf(1.05,.85)); neu(Math.sin(b)*Math.cos(a)*r,Math.cos(b)*r,Math.sin(b)*Math.sin(a)*r,zuf(2.3,1.5),1.25,3.2); } e.blitz=1;e.blitzF=farbe;e.knall?.(); }
    else if(art==='spur')neu(zuf(.4,-.4),zuf(-1,-3),zuf(.4,-.4),.5,.5,2); else neu(zuf(.7,-.7),zuf(6.2,4.4),zuf(.5,-.5),zuf(.8,.5),.16,8); }
  function ehrung(v,drei){ const S=v.S,I=S.innen,s=v.sc,B=v3(),d0=24; v.punkt(d0,I*13.4,B); const ry=Math.atan2(B.tx,B.tz)+I*PI/2,gr=new T.Group(); gr.position.copy(B);gr.rotation.y=ry;gr.updateMatrixWorld(true); const lm=c=>new T.MeshStandardMaterial({color:c,roughness:.6}), boden=(x,z)=>{const q=v3(x,0,z).applyMatrix4(gr.matrixWorld);return v.hoehe(q.x,q.z)-B.y+.01;};
    if(!v.nacht)abend(v);
    const kiste=(b,h,t,x,y,z,m)=>{const q=new T.Mesh(new T.BoxGeometry(b,h,t),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;gr.add(q);return q;}, ws=lm('#c3c9d6'),blau=lm('#14227c');
    kiste(9.4,2.7,4,0,-.65,0,blau); kiste(9.42,.12,4.02,0,.62,0,new T.MeshBasicMaterial({color:'#b02a16'})); [.52,.34,.16].forEach((h,i)=>kiste(2.2,h+1.4,.36,0,h/2-.7,2.18+i*.36,ws));
    const zahl=n=>new T.MeshBasicMaterial({color:'#9a9a9a',map:bild(256,128,(g,w,h)=>{g.fillStyle='#f4f6fb';g.fillRect(0,0,w,h);g.fillStyle=['#e0a800','#8b96b5','#b5652a'][n-1];g.font=`italic 800 118px ${F}`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2,h/2+8);})}); const X=[0,-2,2],H=[.8,.52,.32]; H.forEach((h,i)=>kiste(1.8,h,1.5,X[i],.7+h/2,-.2,[ws,ws,ws,ws,zahl(i+1),ws]));
    const wand=new T.MeshBasicMaterial({color:'#8c8c8c',map:bild(1024,512,(g,w,h)=>{ const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#1b3bd6');a.addColorStop(1,'#0c1a78');g.fillStyle=a;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ff3b1d';g.fillRect(0,0,w,92);g.fillStyle='#fff';g.font=`italic 800 72px ${F}`;g.fillText('DTM CLASH  '+S.name.toUpperCase(),w/2,50,w-60); for(let y=0;y<4;y++)for(let x=0;x<6;x++){const X=w*(x+.5+(y%2?0:.25))/6-20,Y=150+y*98;if((x+y)%2){g.fillStyle='#ffd800';g.fillRect(X-62,Y-20,124,40);g.fillStyle='#c8151c';g.font='900 27px Arial';g.fillText('PIRELLI',X,Y+1);}else{g.fillStyle='#fff';g.font=`italic 800 52px ${F}`;g.fillText('DTM',X,Y+3);}} })}); kiste(9.8,4.1,.25,0,2.7,-1.95,[ws,ws,ws,ws,wand,ws]);
    // Teppich folgt dem Gelände
    { const p=[],ix=[];for(let i=0;i<=16;i++){const z=2.9+i*.66;for(const x of [-1.05,1.05])p.push(x,boden(x,z)+.03,z);if(i<16){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const q=new T.Mesh(g,new T.MeshStandardMaterial({color:'#b5101c',roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3}));q.receiveShadow=true;gr.add(q); }
    const gold=['#ffc62e','#d5dbe6','#d08444'].map(c=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:.22,envMap:v.env,envMapIntensity:1.6,side:T.DoubleSide})),pg=pokal(),fg=new T.LatheGeometry([[0,0],[.045,0],[.047,.17],[.02,.25],[.018,.32],[0,.32]].map(a=>new T.Vector2(...a)),12),fm=new T.MeshStandardMaterial({color:'#123a22',roughness:.2,envMap:v.env}); const pokale=gold.map((m,i)=>{const q=new T.Mesh(pg,m);q.scale.setScalar(i?1:1.35);q.castShadow=true;gr.add(q);return q;}),flaschen=gold.map(()=>{const q=new T.Mesh(fg,fm);gr.add(q);return q;}); s.add(gr);
    const spritz=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(900).fill(-99),3)),new T.PointsMaterial({color:'#fffbe8',size:.085,transparent:true,opacity:.85,depthWrite:false}));spritz.frustumCulled=false;spritz.p=Array.from({length:300},()=>({t:0,v:v3()}));spritz.i=0;gr.add(spritz);
    const f1=leuchtfarben(drei[0].fahrer),kf=new T.InstancedMesh(new T.PlaneGeometry(.11,.07),new T.MeshBasicMaterial({side:T.DoubleSide}),170);kf.p=Array.from({length:170},(_,i)=>{const c=i%4?f1[i%f1.length]:[1,1,1];kf.setColorAt(i,new T.Color(...c).convertSRGBToLinear());return [zuf(5.5,-5.5),zuf(11,5),zuf(6,-1.5),zuf(6)];});kf.frustumCulled=false;gr.add(kf);
    const fw=Umwelt.punkte(N_FEUER,true);gr.add(fw);
    for(const g of v.autos.values()){g.visible=false;kegel(v,g,false);if(g.pfeil)g.pfeil.visible=false;g.raeder.forEach((w,k)=>{w.w.visible=true;if(k<2)w.rotation.y=0;});}
    const parke=(i,x,z,dr)=>{const g=v.autos.get(drei[i].fahrer.nr),q=v3(x,0,z).applyMatrix4(gr.matrixWorld),r2=ry+dr,h=(k)=>v.hoehe(q.x+Math.sin(r2)*k,q.z+Math.cos(r2)*k); g.visible=true;g.position.set(q.x,h(0)+.01,q.z);g.rotation.set(-Math.atan2(h(2)-h(-2),4),r2,0);g.detail(true);}; parke(1,-7.8,3,.55);parke(2,7.8,3,-.55);
    for(const o of [v.lampen,v.gischt,v.fk,...(v.rauch||[])])if(o)o.visible=false;
    v.eh={gr,ry,B,drei,X,H,pokale,flaschen,spritz,kf,boden,parke,f1,feuer:fw,fi:0,fp:Array.from({length:N_FEUER},()=>({t:0,v:v3()})),raketen:[],naechste:0,blitz:0,t:0,szene:-1}; }
  function ehrungBild(v,dt){ const e=v.eh,L=leute(v),t=e.t+=dt,sz=SCHNITT.filter(x=>t>=x).length-1,u=t-SCHNITT[sz]; if(sz!==e.szene){ e.szene=sz; e.neu=true; // Siegerauto: erst hinter dem Sieger auf der Strecke, nach dem Schnitt neben der Bühne
      if(sz<3)e.parke(0,0,16,PI);else e.parke(0,-5.6,7.2,.8); }
    const spr=sz===4&&u>.5||sz===5&&u%14>9&&u%14<12.5; L.anfang();L.basis(e.B,e.ry);
    // Einlauf: 3 und 2 von der Seite, der Sieger über den Teppich und die Treppe
    const hoch=(x,z,i)=>{ const oben=.7+e.H[i],vorn=z>3.1?e.boden(x,z):z>2?misch(.7,e.boden(x,3.1),weich(2,3.1,z)):.7; return z<.95?misch(vorn,oben,klemm((.95-z)/.6))+.22*Math.sin(PI*klemm((.95-z)/.6)):vorn; };
    let sieger={x:0,z:12.6};
    e.drei.forEach((c,i)=>{ const K=kleid(c.fahrer),start=[SCHNITT[2]+.3,SCHNITT[1]+.1,.1][i],dauer=[7,2.1,2.1][i],W=i?[[Math.sign(e.X[i])*4.5,1.3],[e.X[i],1.2],[e.X[i],-.2]]:[[0,12.6],[0,1.3],[0,-.2]],q=klemm((t-start)/dauer),da=q>=1; if(t<start-.35&&i){e.pokale[i].visible=e.flaschen[i].visible=false;return;}
      const w=weg(W,q),y=hoch(w.x,w.z,i); if(!i)sieger=w;
      if(!da){ const ph=w.s*3.4,o=lauf(ph,.7),wink=Math.sin(t*8)*.08; e.pokale[i].visible=e.flaschen[i].visible=false; // Sieger klatscht links und rechts ab
        const ab=!i&&w.z>3.6&&w.z<11.6,s=Math.sin(w.s*2.6); L.person(w.x,y,w.z,w.ry,{...o,hl:ab?[.62,1.42+.1*s,.2]:[.36,1.86+wink,.08],hr:ab?[-.62,1.42-.1*s,.2]:i?[-.26,.95,.16*Math.sin(ph)]:[-.36,1.86-wink,.08],blick:ab?.4*s:0,farben:K}); return; }
      e.pokale[i].visible=e.flaschen[i].visible=sz>=3; const seit=t-start-dauer; let hl,hr,neig=0,hops=0;
      if(sz<3){ hr=[-.34,1.78+.05*Math.sin(t*9+i),.12]; hl=i?[.3,.98,.04]:[.34,1.8-.05*Math.sin(t*9),.12]; hops=i?0:.12*Math.abs(Math.sin(seit*6)); }
      else if(spr){ const k=Math.sin(t*2.3+i*2)*.3; hl=[.02+k*.4,1.3,.4];hr=[-.06+k*.3,1.12,.3];neig=-.08; const f=e.flaschen[i];f.position.set(w.x+k*.4,y+1.16,.04);f.rotation.set(.75,0,-k*1.2); for(let j=0;j<3;j++){const p=e.spritz.p[e.spritz.i=(e.spritz.i+1)%300];p.t=zuf(1.1,.6);p.v.set(i?-Math.sign(e.X[i])*zuf(3.2,1.4):k*3+zuf(.7,-.7),zuf(4,2.8),zuf(2.4,i?.4:1.4));e.spritz.geometry.attributes.position.setXYZ(e.spritz.i,w.x+k*.45,y+1.42,.28);} e.pokale[i].position.set(w.x+.62,y,.2); }
      else { e.flaschen[i].position.set(w.x-.62,y,.25);e.flaschen[i].rotation.set(0,0,0); const hebt=sz===3?weich(i?1.9:.5,i?2.7:1.3,u):sz===5?weich(.2,1,u%14)*(1-weich(8.2,8.9,u%14)):0,py=misch(.88,i?1.72:1.84,hebt),pz=misch(.34,.14,hebt); hops=hebt*(i?.04:.09)*Math.abs(Math.sin(t*5+i)); hl=[.13,py+.05,pz];hr=[-.13,py+.05,pz];neig=-.06*hebt;e.pokale[i].position.set(w.x,y+py+hops,pz-.2); }
      L.person(w.x,y+hops,-.2,Math.sin(t*.7+i)*.15,{huefte:.93,neig,hl,hr,kopf:sz===3?-.12:0,farben:K}); });
    // Spalier der Siegercrew am Teppich, dahinter die beiden anderen Teams
    for(let k=0;k<22;k++){ const s=k%2?1:-1,spalier=k<14,c=e.drei[spalier?0:k%2?2:1],r=k>>1,x=s*(spalier?1.62:2.9+(r%2)*.8),z=spalier?4.1+r*1.12:3.4+(r%4)*.75,j=.09*Math.abs(Math.sin(t*4.4+k*1.7)),a=k%4,vorbei=sz>2||sieger.z<z-.3,nah=spalier&&!vorbei&&sz===2&&sieger.z<z+2.2;
      const hoch_=Math.sin(t*5+k)*.1,o=nah?{hl:[.12,1.42,.55],hr:[-.12,1.42,.55]}:a===1?{hl:[.09,1.35+.06*Math.sin(t*14),.32],hr:[-.07,1.35-.06*Math.sin(t*14),.32]}:{hl:[.3,1.95,.05+hoch_],hr:a===2?[-.26,.9,.1]:[-.3,1.95,.05-hoch_]}; L.person(x,e.boden(x,z)+j,z,spalier&&!vorbei?-s*PI/2:PI-s*.35,{huefte:.93,...o,farben:kleid(c.fahrer)}); }
    L.ende();
    const P=e.spritz.geometry.attributes.position; e.spritz.p.forEach((q,i)=>{if(q.t<=0)return;q.t-=dt;q.v.y-=6*dt;q.t<=0?P.setY(i,-99):P.setXYZ(i,P.getX(i)+q.v.x*dt,P.getY(i)+q.v.y*dt,P.getZ(i)+q.v.z*dt);});P.needsUpdate=true;
    const o=new T.Object3D(); if(e.kf.visible=t>SCHNITT[2]+7){ e.kf.p.forEach((q,i)=>{q[1]-=dt*1.25;if(q[1]<-.2)q[1]=zuf(9,7);o.position.set(q[0]+Math.sin(t*1.6+q[3])*.35,q[1],q[2]);o.rotation.set(t*3+q[3],t*2+q[3]*2,0);o.updateMatrix();e.kf.setMatrixAt(i,o.matrix);});e.kf.instanceMatrix.needsUpdate=true; }
    // Feuerwerk in den Farben des Siegers, erst wenn er die Bühne erreicht
    if(t>SCHNITT[2]+4.6&&(e.naechste-=dt)<=0){ e.naechste=sz===3?zuf(.5,.22):sz===2?.8:zuf(1.3,.6); e.raketen.push({x:zuf(15,-15),y:6,z:zuf(-26,-42),ziel:zuf(44,25),f:e.f1[Math.random()*e.f1.length|0]}); }
    e.raketen=e.raketen.filter(q=>{q.y+=dt*34;feuer(v,'spur',q.x,q.y,q.z,[1,.8,.5]);if(q.y<q.ziel)return true;feuer(v,'kugel',q.x,q.y,q.z,q.f);return false;});
    if(sz===3&&u<4.5||sz===2&&sieger.z<3)for(const x of [-4.3,-3.1,3.1,4.3])for(let k=0;k<2;k++)feuer(v,'quelle',x,.75,1.75,k?[1,.85,.5]:e.f1[0]);
    const G=e.feuer.geometry.attributes; e.fp.forEach((q,i)=>{ if(q.t<=0){G.mass.setXY(i,0,0);return;} q.t-=dt;q.v.multiplyScalar(Math.max(0,1-dt*(q.g===3.2?1.35:.3)));q.v.y-=q.g*dt;G.position.setXYZ(i,G.position.getX(i)+q.v.x*dt,G.position.getY(i)+q.v.y*dt,G.position.getZ(i)+q.v.z*dt); const a=klemm(q.t/q.t0);G.mass.setXY(i,q.gr,q.t>0?Math.pow(a,.7)*(q.g===3.2?.72:1)*(a<.4?.55+.45*Math.random():1):0); }); for(const a of Object.values(G))a.needsUpdate=true; e.feuer.material.uniforms.hoehe.value=v.h*v.r.getPixelRatio()/2;
    // Kamera: eine Einstellung je Szene, auf dem Hochformat weiter weg
    const asp=v.cam.aspect,weit=(halb,min)=>Math.max(min,halb/(.466*asp)); let k,z;
    if(sz<2){ const s=sz?-1:1,x=misch(s*3.6,s*2,weich(0,1.9,u)); k=v3(x-s*misch(1.6,.7,weich(0,3.4,u)),2.35,weit(1.05,4.3)-u*.12);z=v3(x,1.95,0); }
    else if(sz===2&&sieger.z>6.6){ const a=weit(.95,3.5); k=v3(.55,e.boden(0,Math.max(3.1,sieger.z-a))+1.35,sieger.z-a);k.y=Math.max(k.y,sieger.z-a<2.6?1.9:0);z=v3(0,e.boden(0,sieger.z)+1.15,sieger.z); }
    else if(sz===2){ const a=weit(1.25,4.2); k=v3(-.5,misch(1.9,2.3,weich(5,0,sieger.z)),sieger.z+a);z=v3(0,misch(1.7,2.8,weich(6.6,0,sieger.z)),-.5); }
    else if(sz===3){ const a=weich(1.6,5.2,u); k=v3(misch(-.7,asp<.8?0:.6,a),misch(1.5,asp<.8?2.6:1.9,a),misch(weit(1.3,5),weit(2.6,15.5),a));z=v3(0,misch(2.7,5.9,a),-.3); }
    else if(sz===4){ k=v3(misch(1.5,-1.3,u/5.5),2.5,weit(2.5,7));z=v3(0,2.35,0); }
    else { k=v3(Math.sin(u*.16)*(asp<.8?.5:2.6),3,weit(3.35,16.5));z=v3(0,5.4,0); }
    k.applyMatrix4(e.gr.matrixWorld);z.applyMatrix4(e.gr.matrixWorld);k.y=Math.max(k.y,v.hoehe(k.x,k.z)+.7); v.cp.copy(k);v.cl.copy(z);
    const s=v3(-14,60,50).applyMatrix4(e.gr.matrixWorld);v.sonne.target.position.copy(e.B);v.sonne.position.copy(s);v.dom.position.set(k.x,-60,k.z); if(v.nacht)nachtBild(v,v.R.regen,dt);else abendBild(v,v.R.regen);
    e.blitz=Math.max(0,e.blitz-dt*2.5); if(e.blitz&&e.blitzF){v.hemi.color.set('#9fb3e6').lerp(new T.Color(...e.blitzF).convertSRGBToLinear(),e.blitz*.7);v.hemi.intensity+=e.blitz*.5;}
    if(v.regen.visible)v.regen.position.set(k.x,k.y-12-((t*32)%8),k.z); v.cam.position.copy(k);v.cam.lookAt(z);v.cam.fov=50;v.mitte(v.oben);v.r.render(v.sc,v.cam); }
  return {SCHNITT,crew,boxKamera,nacht,nachtBild,kegel,ehrung,ehrungBild,stand};
})();
