// Fans: echte kleine Figuren auf Stufen. Jede hat eigene Farben und Bewegung, gerechnet wird alles auf der Grafikkarte
const Fans=(()=>{
  const T=THREE, zuf=(a,b=0)=>b+Math.random()*(a-b), wahl=a=>a[Math.random()*a.length|0];
  const uni={zeit:{value:0},jubel:{value:0},ola:{value:0},auto_:{value:new T.Vector3(0,-999,0)}};
  // ---------- Figur ----------
  // Teile: 0 Oberteil, 1 Haut mit Gesicht, 2 Haare oder Kappe, 3 Hose, 4 Schal, 5 Schuh, 6 Arm, 7 Kappenschirm, 8 lange Haare. arm -1/1 für links und rechts
  // Schlauch aus Ringen [y, Breite, Tiefe, x, z] mit weichen Normalen. Gesicht, Muster und Kleidung malt der Shader, das kostet keine Dreiecke
  function bau(art){ const P=[],N=[],A=[],I=[];
    const schlauch=(R,n,teil,arm=0,zu=0,dr=0)=>{ const o=P.length/3; R.forEach(([y,b,t,x=0,z=0],k)=>{ const u=R[Math.max(0,k-1)],w=R[Math.min(R.length-1,k+1)],ny=-((w[1]+w[2])-(u[1]+u[2]))/2/((w[0]-u[0])||1); for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2+dr,c=Math.sin(a),e=Math.cos(a),l=Math.hypot(c,e,ny); P.push(x+c*b,y,z+e*t);N.push(c/l,ny/l,e/l);A.push(teil,arm); } });
      const auf=R[R.length-1][0]>R[0][0]; for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){ const a=o+k*(n+1)+i,b=a+n+1; auf?I.push(a,a+1,b,a+1,b+1,b):I.push(a,b,a+1,a+1,b,b+1); }
      if(zu&1)deckel(o,n,!auf);if(zu&2)deckel(o+(R.length-1)*(n+1),n,auf); }, deckel=(o,n,oben)=>{for(let i=1;i<n-1;i++)oben?I.push(o,o+i,o+i+1):I.push(o,o+i+1,o+i);};
    const kugel=(y0,r,t,h,n,m,teil,z,v0,v1)=>schlauch(Array.from({length:m+1},(_,k)=>{const a=v0+(v1-v0)*k/m;return [y0+Math.sin(a)*h,Math.max(.004,Math.cos(a)*r),Math.max(.004,Math.cos(a)*t),0,z];}),n,teil), H=Math.PI/2;
    if(art<2){ const f=art===0,n=f?7:5,b=f?5:4;
      kugel(1.615,.098,.112,.13,f?10:7,f?6:4,1,0,-H,H*.72); kugel(1.625,.108,.122,.135,f?10:7,f?3:2,2,-.012,H*.16,H);
      schlauch([[1.38,.062,.06],[1.52,.052,.055]],b+1,1);
      schlauch(f?[[.84,.158,.112],[1,.15,.105],[1.18,.185,.12],[1.32,.2,.115],[1.4,.14,.085],[1.44,.06,.06]]:[[.84,.158,.112],[1.18,.182,.12],[1.34,.195,.112],[1.44,.06,.06]],n,0);
      schlauch([[.7,.135,.1],[.87,.148,.104]],n,3,0,1);
      for(const s of [-1,1]){ schlauch(f?[[.8,.083,.092,s*.075],[.47,.061,.069,s*.097,.012],[.06,.046,.052,s*.11,-.01]]:[[.8,.083,.092,s*.075],[.47,.06,.068,s*.097,.01],[.06,.046,.052,s*.11,-.01]],b,3);
        schlauch(f?[[0,.05,.125,s*.115,.035],[.05,.05,.12,s*.115,.035],[.1,.038,.055,s*.112,-.005]]:[[0,.05,.125,s*.115,.035],[.095,.036,.05,s*.112,0]],b,5,0,f?0:2);
        schlauch(f?[[1.405,.03,.035,s*.185],[1.35,.058,.06,s*.213],[1.08,.045,.048,s*.23],[.84,.03,.032,s*.236,.008],[.79,.038,.026,s*.234,.014],[.72,.022,.016,s*.226,.022]]:[[1.4,.035,.04,s*.187],[1.33,.056,.058,s*.215],[1.08,.045,.048,s*.23],[.73,.03,.03,s*.23,.01]],f?5:3,6,s,2); }
      schlauch([[1.4,.088,.092,0,.004],[1.465,.092,.098,0,.006]],n,4); if(f)schlauch([[1.465,.092,.098,0,.006],[1.475,.05,.055]],n,4); schlauch([[1.42,.032,.012,.055,.1],[1.17,.03,.012,.07,.128]],4,4,0,2);
      schlauch([[1.638,.088,.1,0,.125],[1.66,.085,.095,0,.1]],f?8:6,7,0,3);
      schlauch([[1.33,.07,.03,0,-.095],[1.48,.105,.055,0,-.075],[1.66,.106,.07,0,-.055]],b,8);
      if(f)schlauch([[1.575,.02,.02,0,.108],[1.625,.008,.01,0,.108]],4,1,0,1,.785); }
    else if(art===3){ // ganz weit weg: nur die Vorderseite, leicht gefaltet, 18 Dreiecke
      const falte=(y0,b0,y1,b1,t,teil,arm=0,x0=0,x1=0)=>{const o=P.length/3;for(const [y,b,x] of [[y0,b0,x0],[y1,b1,x1]])for(const k of [-1,0,1]){P.push(x+k*b,y,k?-t*.4:t);N.push(k*.6,.15,.8);A.push(teil,arm);}I.push(o,o+1,o+3,o+1,o+4,o+3,o+1,o+2,o+4,o+2,o+5,o+4);}, blatt=(y0,b0,x0,y1,b1,x1,teil,arm=0)=>{const o=P.length/3;for(const [y,b,x] of [[y0,b0,x0],[y1,b1,x1]])for(const k of [-1,1]){P.push(x+k*b,y,.02);N.push(0,.2,.98);A.push(teil,arm);}I.push(o,o+1,o+2,o+1,o+3,o+2);};
      falte(.82,.165,1.44,.19,.11,0); falte(1.46,.085,1.655,.115,.11,1); blatt(1.64,.12,0,1.75,.07,0,2); for(const s of [-1,1]){blatt(0,.06,s*.11,.84,.08,s*.08,3);blatt(.74,.04,s*.234,1.38,.05,s*.21,6,s);} }
    else { schlauch([[1.45,.05,.05],[1.6,.115,.125],[1.655,.112,.122]],4,1,0,0,.785); schlauch([[1.65,.12,.13,0,-.008],[1.755,.05,.05]],4,2,0,2,.785); schlauch([[.82,.17,.115],[1.33,.2,.115],[1.46,.05,.05]],4,0,0,0,.785);
      for(const s of [-1,1]){ schlauch([[0,.062,.075,s*.105],[.84,.08,.09,s*.08]],3,3); schlauch([[1.38,.05,.05,s*.21],[.74,.035,.035,s*.234]],3,6,s); } }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('teil',new T.Float32BufferAttribute(A,2));g.setIndex(I); return g; }
  let netze=null; const netz=()=>netze??=[0,1,2,3].map(bau);
  function stoff(){ const m=new T.MeshLambertMaterial(); m.extensions={derivatives:true}; /* fwidth auch auf älteren Geräten */ m.onBeforeCompile=q=>{ Object.assign(q.uniforms,uni); q.vertexShader=q.vertexShader.replace('#include <common>',`#include <common>
attribute vec2 teil;attribute vec3 fShirt;attribute vec3 fHaut;attribute vec3 fHaar;attribute vec4 fArt;uniform float zeit;uniform float jubel;uniform float ola;uniform vec3 auto_;varying vec3 vS;varying vec3 vK;varying vec3 vC;varying vec3 vP;varying vec4 vH;varying vec3 vT;`)
      .replace('#include <beginnormal_vertex>',`vec3 objectNormal=normal; vS=fShirt;vK=fHaar;vC=fHaut;vP=position;vH=fract(fArt.zzzx*vec4(13.7,29.3,53.1,17.9));
vec3 ort_=(modelMatrix*instanceMatrix*vec4(0.,1.,0.,1.)).xyz; float laune=fArt.y+jubel*.5+.34*(1.-smoothstep(18.,62.,distance(ort_,auto_))); if(ola>0.){float w_o=fract(atan(ort_.z,ort_.x)/6.2832-zeit*.055);laune+=ola*exp(-pow((w_o-.5)*17.,2.));} float takt_=zeit*(4.+fArt.x*1.3)+fArt.z*40.; float hoch_=smoothstep(.56,.76,laune+.1*sin(zeit*.5+fArt.z*31.)); vT=vec3(teil.x,hoch_,step(.5,fArt.w));
// Arme gehen vor dem Körper hoch. Drei Arten: beide Arme, ein Arm winkt, klatschen. Die Hand kommt immer etwas nach dem Ellbogen
float art_=fract(fArt.z*7.31),r_=max(0.,1.36-position.y),nach_=takt_-r_*1.5,vor_=0.,w_=.1;
if(art_<.45){vor_=hoch_*(2.62+.16*sin(nach_));w_+=hoch_*(.42+.16*sin(nach_-.7)-.3*smoothstep(.2,.4,r_));}
else if(art_<.74){float rechts_=step(0.,teil.y*(fArt.x-.5));vor_=hoch_*mix(.22,2.75,rechts_);w_+=hoch_*rechts_*(.08+.36*sin(nach_*.95));}
else{vor_=hoch_*(1.72+.06*sin(takt_));w_-=hoch_*(.3+.09*sin(takt_*1.7));}
float c_=cos(w_*teil.y),s_=sin(w_*teil.y),cv_=cos(vor_),sv_=sin(vor_); if(teil.y!=0.){objectNormal.xy=mat2(c_,s_,-s_,c_)*objectNormal.xy;objectNormal.zy=mat2(cv_,sv_,-sv_,cv_)*objectNormal.zy;}`)
      .replace('#include <begin_vertex>',`vec3 transformed=position;
// Schirm nur mit Kappe, lange Haare und Schal nur bei manchen
if(teil.x>6.5&&teil.x<7.5&&vT.z<.5||teil.x>7.5&&(vH.y<.62||vT.z>.5&&vH.y<.8)||teil.x>3.5&&teil.x<4.5&&vH.w>.3)transformed=vec3(0.,1.3,0.);
if(teil.y!=0.){vec3 a_=vec3(teil.y*.2,1.36,0.);transformed-=a_;transformed.xy=mat2(c_,s_,-s_,c_)*transformed.xy;transformed.zy=mat2(cv_,sv_,-sv_,cv_)*transformed.zy;transformed+=a_;}
float sp_=.5-.5*cos(takt_); transformed.y+=hoch_*(art_<.45?.1:.03)*sp_*sp_*(3.-2.*sp_); float ho_=hoch_*(art_<.45?.05:.018)*(1.-sp_); transformed.y-=ho_*smoothstep(.07,.8,position.y); transformed.z+=ho_*2.2*smoothstep(.07,.47,position.y)*(1.-smoothstep(.47,.85,position.y)); float n_=transformed.y; transformed.x+=n_*n_*.018*sin(zeit*(1.1+fArt.x)+fArt.z*50.); transformed.z+=n_*n_*.012*sin(zeit*.9+fArt.z*23.);`);
      q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vS;varying vec3 vK;varying vec3 vC;varying vec3 vP;varying vec4 vH;varying vec3 vT;
float fk(float d){float w=fwidth(d)*.8+1e-4;return 1.-smoothstep(-w,w,d);} // weiche Kante, innen 1
float ei(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}`).replace('#include <map_fragment>',`float t_=vT.x; vec3 f_=vS,hell_=dot(vS,vec3(.3,.6,.1))>.32?vec3(.05,.07,.16):vec3(.86); float vorn_=step(0.,vP.z);
if(t_<.5){ // Oberteil: Brustring, zweifarbig, Ringel, Aufdruck oder Jacke
  float m_=vH.x; if(m_<.2)f_=mix(f_,hell_,fk(abs(vP.y-1.2)-.045)); else if(m_<.32)f_=mix(f_,hell_,fk(-vP.x)); else if(m_<.44)f_=mix(f_,hell_,fk(abs(fract(vP.y*7.)-.5)-.22)); else if(m_<.72)f_=mix(f_,hell_,vorn_*max(fk(max(abs(vP.x)-.085,abs(vP.y-1.21)-.022)),fk(max(abs(vP.x)-.055,abs(vP.y-1.155)-.014)))); else if(m_<.86)f_=mix(f_*.8,vec3(.75),vorn_*fk(abs(vP.x)-.006));
  f_=mix(f_,hell_,fk(1.408-vP.y)); f_*=.82+.18*smoothstep(.84,1.05,vP.y); }
else if(t_<1.5){ f_=vC; vec2 p=vec2(abs(vP.x)/.098,(vP.y-1.615)/.13);
  if(vP.y>1.475){ vec3 ha_=vT.z>.5?vec3(.07,.045,.03):vK; f_=mix(f_,ha_,fk(max(vP.z-.012+.25*max(0.,1.6-vP.y),1.535-vP.y))); }
  if(vP.y>1.475&&vP.z>.02){ float q=vP.x/.098; // Gesicht
    f_=mix(f_,vC*vec3(1.05,.72,.68),.35*(1.-smoothstep(.0,.24,length(p-vec2(.52,-.2)))));
    if(vH.z>.8)f_=mix(f_,vec3(.09,.055,.035),.8*fk(max(p.y+.2-.35*p.x*p.x,-ei(vec2(q,p.y+.42),vec2(.36,.15))*1.)));
    float auf=vT.y; vec2 m=vec2(q,p.y+.42-.16*q*q*(1.-auf*.4)); // Mund: lächelt, beim Jubeln offen
    f_=mix(f_,vec3(.22,.03,.03),fk(ei(m,vec2(.31,.035+.13*auf)))); f_=mix(f_,vec3(.9),auf*fk(max(ei(m,vec2(.27,.11)),.045-m.y)));
    f_=mix(f_,vC*.62,fk(ei(vec2(q,p.y+.13),vec2(.13,.03)))*.6);
    if(vH.w>.72){ f_=mix(f_,vec3(.02,.025,.04),max(fk(ei(p-vec2(.4,.1),vec2(.33,.2))),fk(max(abs(p.y-.17)-.035,p.x-.95)))); f_=mix(f_,vec3(.35,.5,.7),fk(ei(vec2(q,p.y)-vec2(-.5,.17),vec2(.1,.04)))+fk(ei(vec2(q,p.y)-vec2(.3,.17),vec2(.1,.04)))); }
    else { vec2 e=p-vec2(.38,.08); f_=mix(f_,vec3(.93),fk(ei(e,vec2(.19,.115)))); f_=mix(f_,vec3(.05,.035,.03),fk(ei(e,vec2(.085,.1)))); f_=mix(f_,vC*.3,fk(max(abs(e.y-.24+.25*e.x*e.x)-.035,abs(e.x)-.22))); f_=mix(f_,vC*.45,fk(max(abs(e.y-.115+1.6*e.x*e.x)-.018,abs(e.x)-.2))); } } }
else if(t_<2.5||t_>6.5&&t_<7.5){ f_=vK; if(vT.z>.5&&vP.y<1.665)f_*=.7; }
else if(t_<3.5){ float h=vH.z; f_=h<.42?vec3(.045,.085,.2):h<.68?vec3(.03,.033,.042):h<.84?vec3(.32,.25,.16):vec3(.13,.14,.16); if(vH.y<.34){f_=mix(vC,f_,fk(.46-vP.y));f_=mix(f_,vec3(.8),fk(vP.y-.17));} f_*=.8+.2*smoothstep(.0,.12,abs(vP.x)); }
else if(t_<4.5){ f_=mix(vS,vec3(.88),step(.5,fract(vP.y>1.4&&vP.z<.1?atan(vP.x,vP.z)*1.9:vP.y*14.))); }
else if(t_<5.5){ f_=vH.x<.5?vec3(.75):vH.x<.8?vec3(.04):vec3(.5,.04,.04); f_=mix(f_,vec3(.8),fk(vP.y-.022)); }
else if(t_<6.5){ float l=vH.y<.7?1.14:.845; f_=mix(vC,vS,fk(l-vP.y)); f_=mix(f_,hell_,fk(abs(vP.y-l-.012)-.012)); }
else f_=vK;
diffuseColor.rgb*=f_;`); }; m.customProgramCacheKey=()=>'fans'; return m; }
  function tuch(){ const m=new T.MeshLambertMaterial({side:T.DoubleSide}); m.onBeforeCompile=q=>{ q.uniforms.zeit=uni.zeit; q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fA;attribute vec3 fB;attribute vec3 fC;attribute float fZ;uniform float zeit;varying vec3 vA;varying vec3 vB;varying vec3 vC;varying vec2 vU;')
      .replace('#include <begin_vertex>','vec3 transformed=position; vU=uv; vA=fA;vB=fB;vC=fC; float k_=step(.02,position.x)*position.x; transformed.z+=k_*.22*sin(position.x*5.-zeit*7.+fZ*20.); transformed.y+=k_*.08*sin(position.x*3.-zeit*5.+fZ*9.); float r_=.35*sin(zeit*2.2+fZ*17.); transformed.xy=mat2(cos(r_),sin(r_),-sin(r_),cos(r_))*transformed.xy;'); q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vA;varying vec3 vB;varying vec3 vC;varying vec2 vU;').replace('#include <map_fragment>','diffuseColor.rgb*=vU.x<-.5?vec3(.55):vU.y>.667?vA:vU.y>.333?vB:vC;'); }; m.customProgramCacheKey=()=>'tuch'; return m; }
  const fahneG=()=>{ const g=new T.PlaneGeometry(1.25,.8,8,2);g.translate(.65,1.05,0); const s=new T.CylinderGeometry(.014,.014,1.5,4);s.translate(0,.72,0); const u=s.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,-1,0); const P=[],N=[],U=[],I=[];for(const q of [g,s]){const o=P.length/3;P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);U.push(...q.attributes.uv.array);for(const i of q.index.array)I.push(i+o);} const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(P,3));r.setAttribute('normal',new T.Float32BufferAttribute(N,3));r.setAttribute('uv',new T.Float32BufferAttribute(U,2));r.setIndex(I);return r; };
  const HAUT=['#e8b793','#d9a27a','#f0c7a4','#8a5b3c','#b98058','#5f3d29','#e2ad86'], HAAR=['#2a1c12','#5a3a1e','#c9a04e','#16171b','#7a4a26','#8d8f94'], SHIRT=['#f4f4f2','#d11a26','#1d49b4','#ffc81a','#1b1d22','#1f8a48','#ef6c1c','#59616f','#8fc4ea','#d11a26','#1b1d22','#f4f4f2','#7a2bd0'];
  const F=c=>{const q=new T.Color(c);return [q.r,q.g,q.b];};
  // Eine Gruppe Fans: plaetze = [x,y,z,ry]. Nahe Gruppen bekommen das feine Netz
  function gruppe(v,plaetze,farben,mat){ const n=plaetze.length; if(!n)return null; const a=netz(),G=a.map(q=>{const g=new T.BufferGeometry();g.setIndex(q.index);for(const k in q.attributes)g.setAttribute(k,q.attributes[k]);return g;}), S=new Float32Array(n*3),H=new Float32Array(n*3),K=new Float32Array(n*3),A=new Float32Array(n*4),o=new T.Object3D(),box=new T.Box3(),p=new T.Vector3();
    for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[plaetze[i],plaetze[j]]=[plaetze[j],plaetze[i]];} const m=new T.InstancedMesh(G[3],mat,n); plaetze.forEach(([x,y,z,ry,fest],i)=>{ o.position.set(x,y,z); if(fest){ // bestimmte Person statt Zufall: {shirt,haut,haar,kappe,z,s}
      o.rotation.y=ry;o.scale.setScalar(fest.s||1);o.updateMatrix();m.setMatrixAt(i,o.matrix);box.expandByPoint(p.set(x,y+1,z));S.set(F(fest.shirt),i*3);H.set(F(fest.haut),i*3);K.set(F(fest.kappe||fest.haar),i*3);A.set([fest.x||.58,fest.wild||0,fest.z,fest.kappe?1:0],i*4);return; }
      o.rotation.y=ry+zuf(.35,-.35);const s=Math.random()<.09?zuf(.8,.66):zuf(1.07,.9);o.scale.set(s*zuf(1.12,.94),s,s);o.updateMatrix();m.setMatrixAt(i,o.matrix);box.expandByPoint(p.set(x,y+1,z)); const sh=farben&&Math.random()<.5?wahl(farben):wahl(SHIRT);S.set(F(sh),i*3);H.set(F(wahl(HAUT)),i*3);const kappe=Math.random()<.38;K.set(F(kappe?wahl([sh,...(farben||SHIRT)]):wahl(HAAR)),i*3);A.set([Math.random(),Math.random()**1.6*.72,Math.random(),kappe?1:0],i*4); });
    const kugel=box.getBoundingSphere(new T.Sphere());kugel.radius+=1.6; for(const g of G){g.setAttribute('fShirt',new T.InstancedBufferAttribute(S,3));g.setAttribute('fHaut',new T.InstancedBufferAttribute(H,3));g.setAttribute('fHaar',new T.InstancedBufferAttribute(K,3));g.setAttribute('fArt',new T.InstancedBufferAttribute(A,4));g.boundingSphere=kugel;} m.netze=G;m.mitte=kugel;m.n=n; m.frustumCulled=true; return m; } // three.js zeichnet Instanzen sonst immer, auch hinter der Kamera
  function fahnen(v,plaetze,sets,mat,geo){ const n=plaetze.length;if(!n)return null; const g=new T.BufferGeometry();g.setIndex(geo.index);for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]); const D=[0,1,2].map(()=>new Float32Array(n*3)),Z=new Float32Array(n),m=new T.InstancedMesh(g,mat,n),o=new T.Object3D(),box=new T.Box3(); plaetze.forEach(([x,y,z,ry],i)=>{o.position.set(x,y+1.35,z);o.rotation.y=ry;o.scale.setScalar(zuf(1.25,.8));o.updateMatrix();m.setMatrixAt(i,o.matrix);box.expandByPoint(o.position);const s=wahl(sets);for(let k=0;k<3;k++)D[k].set(F(s[k]),i*3);Z[i]=Math.random();}); ['fA','fB','fC'].forEach((k,i)=>g.setAttribute(k,new T.InstancedBufferAttribute(D[i],3)));g.setAttribute('fZ',new T.InstancedBufferAttribute(Z,1)); g.boundingSphere=box.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=2.5; m.frustumCulled=true; return m; }

  // ---------- Tribüne: Betonstufen, Sitzreihen, Treppen, Brüstung ----------
  const REIHEN=12, L0=18.5, TIEF=1.13, H0=1.2, STUFE=.64;
  const sitzBild=()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#2b303b';g.fillRect(0,0,256,128);for(let i=0;i<4;i++){const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#3f63ee');q.addColorStop(.5,'#2446cf');q.addColorStop(1,'#122a8c');g.fillStyle=q;g.beginPath();g.roundRect(i*64+5,6,54,118,14);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(i*64+12,14,40,7);}const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=16;return t;};
  function tribuenen(v,teams){ weg(v); const S=v.S,s=v.sc,gr=v.fans=new T.Group(); s.add(gr); gr.gruppen=[]; const mat=stoff(),tm=tuch(),fg=fahneG(),beton=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),sitz=new T.MeshLambertMaterial({map:sitzBild(),side:T.DoubleSide}),p=new T.Vector3();
    const sets=[['#111','#d00000','#ffce00'],['#d3151c','#ffffff','#d3151c'],['#ff3b1d','#ff3b1d','#1b3bd6'],...teams.map(t=>[t[0],t[1]||'#fff',t[0]]),...teams.map(t=>[t[0],t[1]||'#fff',t[0]])];
    v.tribuenen.forEach(([a,b,q],ti)=>{ const P=[],C=[],I=[],SP=[],SU=[],SI=[]; const band=(l0,y0,l1,y1,c,ziel=P)=>{ const o=ziel.length/3; for(let i=a;i<=b;i+=2){for(const [l,y] of [[l0,y0],[l1,y1]]){v.punkt(i*S.ds,q*l,p);ziel.push(p.x,p.y+y,p.z);if(ziel===P)C.push(...c);else SU.push(i*S.ds/2.4,y===y0?0:1);}} const n=((b-a)>>1);for(let i=0;i<n;i++){const k=o+i*2;(ziel===P?I:SI).push(k,k+1,k+2,k+1,k+3,k+2);} };
      const hell=[.5,.51,.54],dunkel=[.25,.26,.29],gelb=[.75,.55,.05]; for(let r=0;r<REIHEN;r++){ const l=L0+r*TIEF,y=H0+r*STUFE; band(l,y-STUFE,l,y,dunkel); band(l,y,l+TIEF,y,hell); band(l+TIEF*.86,y+.02,l+TIEF*.93,y+.52,null,SP); } band(L0-.5,H0-STUFE,L0,H0-STUFE,hell); band(L0-.5,.6,L0-.5,H0+.35,[.86,.87,.9]);band(L0-.5,H0+.35,L0-.38,H0+.35,[.9,.12,.08]);
      // Treppen
      const lang=(b-a)*S.ds,nT=Math.max(2,Math.round(lang/13)),tr=Array.from({length:nT},(_,i)=>a*S.ds+(i+.5)*lang/nT); for(const d of tr)for(let k=0;k<REIHEN*2;k++){const l=L0+k*TIEF/2,y=H0-STUFE+(k+1)*STUFE/2+.02,o=P.length/3; for(const [dd,ll,yy] of [[-.6,l,y-STUFE/2],[.6,l,y-STUFE/2],[.6,l,y],[-.6,l,y],[-.6,l+TIEF/2,y],[.6,l+TIEF/2,y]]){v.punkt(d+dd,q*ll,p);P.push(p.x,p.y+yy,p.z);C.push(...(yy===y&&ll===l?gelb:[.62,.63,.66]));} I.push(o,o+1,o+2,o,o+2,o+3,o+3,o+2,o+5,o+3,o+5,o+4);}
      for(const [pp,ii,x,m] of [[P,I,C,beton],[SP,SI,SU,sitz]]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));if(m===beton)g.setAttribute('color',new T.Float32BufferAttribute(x,3));else g.setAttribute('uv',new T.Float32BufferAttribute(x,2));g.setIndex(ii);g.computeVertexNormals();if(m===beton){const N=g.attributes.normal;for(let i=0;i<N.count;i++)if(N.getY(i)<-.2)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i));}gr.add(new T.Mesh(g,m));}
      // Fans in Blöcken von rund 14 Metern, jeder Block hat seine Lieblingsfarben
      const fT=[]; const nB=Math.max(1,Math.round(lang/16)); for(let k=0;k<nB;k++){ const d0=a*S.ds+k*lang/nB,d1=d0+lang/nB,pl=[],fl=[],fa=teams.length&&Math.random()<.7?wahl(teams):null,voll=zuf(.97,.8); for(let r=0;r<REIHEN;r++)for(let d=d0+.3;d<d1;d+=.6){ if(tr.some(t=>Math.abs(t-d)<.85)||Math.random()>voll)continue; v.punkt(d+zuf(.1,-.1),q*(L0+(r+.52)*TIEF),p); const ry=Math.atan2(p.tz*q,-p.tx*q),pos=[p.x,p.y+H0+r*STUFE,p.z,ry]; pl.push(pos); if(Math.random()<.014)fl.push(pos); }
        const m=gruppe(v,pl,fa,mat); if(m){gr.add(m);gr.gruppen.push(m);} fT.push(...fl); } const f=fahnen(v,fT,sets,tm,fg); if(f)gr.add(f); });
    gr.mat=mat; return gr; }
  // Weitere Leute, zum Beispiel auf der Terrasse über den Boxen
  function dazu(v,plaetze,farben){ for(let i=0;i<plaetze.length;i+=60){ const m=gruppe(v,plaetze.slice(i,i+60),farben,v.fans.mat); if(m){v.fans.add(m);v.fans.gruppen.push(m);} } }
  function weg(v){ if(!v.fans)return; v.fans.removeFromParent(); v.fans.traverse(o=>{if(o.isInstancedMesh){o.dispose();for(const g of o.netze||[o.geometry])g.dispose();}else o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose();}}); v.fans=null; }
  // je Bild: Zeit, Nähe und Detailstufe
  function bild(v,dt,t,fokus,zo){ if(!v.fans)return; uni.zeit.value=t%1000; { const w=t%64; uni.ola.value=v.S?Math.max(0,Math.min(1,(w-26)/3,(52-w)/3)):0; } /* La-Ola läuft ab und zu einmal rund um die Strecke */ // Stimmung läuft weich nach, sonst springen alle Arme beim Kamerawechsel
    if(fokus){const q=uni.auto_.value;q.y<-900?q.copy(fokus):q.lerp(fokus,1-Math.exp(-dt*2.2));} v.jubel=Math.max(0,(v.jubel||0)-dt*.35); { const z=Math.min(1,v.jubel),j=uni.jubel; j.value+=(z-j.value)*(1-Math.exp(-dt*(z>j.value?5:1.6))); } const st=v.stufe||0,nah=st>1?0:st?2.5:4,mittel=st>1?5:st?9:14,fern=st>1?15:st?24:38; for(const m of v.fans.gruppen){ const d=(m.mitte.center.distanceTo(v.cp)-m.mitte.radius*.55)*zo,g=m.netze[d<nah?0:d<mittel?1:d<fern?2:3]; if(m.geometry!==g)m.geometry=g; m.count=d>(st>1?45:85)?Math.ceil(m.n*.62):m.n; } }
  return {tribuenen,dazu,weg,bild,uni,netz,gruppe,stoff};
})();
