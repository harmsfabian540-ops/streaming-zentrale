// Truhen in 3D: Vorschaubild für Menü und Laden, dazu die Bühne fürs Öffnen
const Truhe=(()=>{
  const ART={
    bronze:{haut:'#b8371a',haut2:'#7d1f0d',metall:'#e39a5b',licht:'#ff9a3d',zeichen:'BOX',grund:['#48180c','#160806']},
    silber:{haut:'#1f4fb0',haut2:'#122c6e',metall:'#e4ebf7',licht:'#7fc4ff',zeichen:'P1',grund:['#123064','#050d24']},
    gold:{haut:'#15161d',haut2:'#0a0a10',metall:'#f3bb2c',licht:'#ffd34d',zeichen:'DTM',grund:['#4a3305','#120c04']},
  }, FARBE=['#9aa5b8','#25c268','#2a8cff','#b044f5','#ffbe22','#ff2a3f','#2ee6ff'], v3=(...a)=>new THREE.Vector3(...a), klemm=u=>Math.max(0,Math.min(1,u));
  // Quader mit runden Kanten
  const quader=(w,h,d,r=.06)=>{ const s=new THREE.Shape(),x=w/2-r,y=h/2-r,e=Math.min(r,.05),k=r; s.moveTo(-x,-y-k+e);s.lineTo(x,-y-k+e);s.quadraticCurveTo(x+k-e,-y-k+e,x+k-e,-y);s.lineTo(x+k-e,y);s.quadraticCurveTo(x+k-e,y+k-e,x,y+k-e);s.lineTo(-x,y+k-e);s.quadraticCurveTo(-x-k+e,y+k-e,-x-k+e,y);s.lineTo(-x-k+e,-y);s.quadraticCurveTo(-x-k+e,-y-k+e,-x,-y-k+e); const g=new THREE.ExtrudeGeometry(s,{depth:d-2*e,bevelThickness:e,bevelSize:e,bevelSegments:3,curveSegments:5}); g.translate(0,0,-(d-2*e)/2); return g; };
  // Deckel: gewölbt, Scharnier hinten unten im Ursprung
  const bogen=(w,h,d)=>{ const s=new THREE.Shape(),n=.28; s.moveTo(0,0);s.lineTo(0,h*.45);s.bezierCurveTo(0,h*.95,d*n,h,d*.5,h);s.bezierCurveTo(d*(1-n),h,d,h*.95,d,h*.45);s.lineTo(d,0);s.lineTo(0,0); const e=.04,g=new THREE.ExtrudeGeometry(s,{depth:w-2*e,bevelThickness:e,bevelSize:e*.6,bevelSegments:3,curveSegments:14}); g.translate(0,0,-(w-2*e)/2); g.rotateY(-Math.PI/2); return g; };
  function baue(v,art){ const T=THREE,A=ART[art],g=new T.Group(),k=new T.Group(),deckel=new T.Group(),env=v.envS; g.add(k);
    const lack=v.leinwand(512,256,(c,w,h)=>{ const a=c.createLinearGradient(0,0,0,h);a.addColorStop(0,A.haut);a.addColorStop(1,A.haut2);c.fillStyle=a;c.fillRect(0,0,w,h); if(art==='gold'){for(let y=0;y<h;y+=12)for(let x=0;x<w;x+=12){c.fillStyle=(x+y)/12%2?'#1f212b':'#0c0c12';c.fillRect(x,y,12,12);}} c.fillStyle=A.metall;c.globalAlpha=.9;for(const [x,b] of [[70,34],[118,12],[372,12],[398,34]]){c.beginPath();c.moveTo(x+44,0);c.lineTo(x+44+b,0);c.lineTo(x+b-44+44*(x>250),h);c.lineTo(x-44+44*(x>250),h);c.fill();} c.globalAlpha=1; });
    const haut=new T.MeshStandardMaterial({color:A.haut,roughness:.32,metalness:.15,envMap:env,envMapIntensity:.9}), metall=new T.MeshStandardMaterial({color:A.metall,roughness:.24,metalness:.95,envMap:env,envMapIntensity:1.15}), dunkel=new T.MeshStandardMaterial({color:'#0b0c12',roughness:.8}), front=new T.MeshStandardMaterial({map:lack,roughness:.3,metalness:.1,envMap:env,envMapIntensity:.8});
    const m=(geo,mat,x,y,z,o=k)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);o.add(q);return q;};
    // Unterteil mit offenem Innenraum
    m(quader(2.4,.16,1.5),haut,0,.14,0); for(const s of [-1,1]){m(quader(2.4,1.02,.14),haut,0,.62,s*.68);m(quader(.14,1.02,1.5),haut,s*1.13,.62,0);} m(new T.PlaneGeometry(2.06,.8),front,0,.62,.757); m(new T.BoxGeometry(2.1,.04,1.24),dunkel,0,.3,0);
    // Beschläge
    for(const s of [-1,1]){ for(const t of [-1,1]){m(quader(.2,1.12,.2,.05),metall,s*1.13,.62,t*.68);m(new T.SphereGeometry(.085,16,10),metall,s*1.13,.07,t*.68);} const h=m(new T.TorusGeometry(.2,.045,10,24,Math.PI),metall,s*1.22,.72,0);h.rotation.set(0,Math.PI/2,Math.PI); }
    m(quader(2.46,.12,.18,.04),metall,0,1.12,.68);m(quader(2.46,.12,.18,.04),metall,0,1.12,-.68);for(const s of [-1,1])m(quader(.18,.12,1.5,.04),metall,s*1.13,1.12,0); m(quader(2.4,.1,.1,.03),metall,0,.2,.72);
    // Glut im Inneren
    const glut=m(new T.PlaneGeometry(2.05,1.2),new T.MeshBasicMaterial({color:A.licht,transparent:true,opacity:0,toneMapped:false}),0,1.02,0); glut.rotation.x=-Math.PI/2;
    // Deckel
    deckel.position.set(0,1.18,-.75); k.add(deckel); const D=(geo,mat,x,y,z)=>m(geo,mat,x,y,z,deckel); D(bogen(2.36,.62,1.5),haut,0,0,0); for(const x of [-1.09,0,1.09])D(bogen(x?.2:.3,.66,1.54),metall,x,-.01,-.02);
    // Schloss mit Zielflagge und Schriftzug
    const wappen=v.leinwand(256,256,(c,w,h)=>{c.fillStyle='#f6f8ff';c.fillRect(0,0,w,h);c.fillStyle='#0c0e16';for(let y=0;y<4;y++)for(let x=0;x<8;x++)if((x+y)%2){c.fillRect(x*32,y*18,32,18);c.fillRect(x*32,184+y*18,32,18);}c.fillStyle=art==='gold'?'#c98a00':A.haut;c.font='italic 800 108px "Saira Condensed",Arial Narrow,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(A.zeichen,w/2,h/2+6,226);});
    D(quader(.66,.62,.16,.09),metall,0,.0,1.56); const wm=new T.MeshStandardMaterial({map:wappen,roughness:.35,envMap:env,envMapIntensity:.5}); D(new T.PlaneGeometry(.52,.48),wm,0,0,1.645);
    if(art==='gold'){ const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.12:.28,a=i*Math.PI/5+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);} const q=D(new T.ExtrudeGeometry(s,{depth:.06,bevelThickness:.03,bevelSize:.03,bevelSegments:2}),metall,0,.72,.75);q.rotation.x=-.25; }
    if(art!=='bronze')for(const s of [-1,1])for(const z of [.35,1.15])D(new T.SphereGeometry(.05,12,8),metall,s*.55,z<.5?.55:.55,z);
    g.k=k;g.deckel=deckel;g.glut=glut; g.weg=()=>{const M=new Set();g.traverse(o=>{o.geometry?.dispose();if(o.material)M.add(o.material);});M.forEach(x=>{x.map?.dispose();x.dispose();});}; return g; }
  const licht=(s,A)=>{ const T=THREE; s.add(new T.HemisphereLight('#dfe8ff','#1b1420',.35)); const a=new T.DirectionalLight('#ffffff',.9);a.position.set(3,6,6);const b=new T.DirectionalLight(A.licht,.7);b.position.set(-5,3,-3);s.add(a,b); };
  const bilder={};
  // Vorschaubild mit durchsichtigem Grund, einmal je Art
  function bild(v,art){ if(art in bilder)return bilder[art]; const T=THREE,s=new T.Scene(),W=360,H=300; licht(s,ART[art]); const g=baue(v,art); g.rotation.y=-.42; s.add(g); const c=new T.PerspectiveCamera(24,W/H,.1,50); c.position.set(0,2.7,7.9);c.lookAt(0,.86,0); const rt=new T.WebGLRenderTarget(W,H,{samples:4,encoding:T.sRGBEncoding}),r=v.r; r.setClearColor(0,0);r.setRenderTarget(rt);r.clear();r.render(s,c);const px=new Uint8Array(W*H*4);r.readRenderTargetPixels(rt,0,0,W,H,px);r.setRenderTarget(null);rt.dispose();g.weg();
    const q=document.createElement('canvas');q.width=W;q.height=H;const x=q.getContext('2d'),im=x.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);x.putImageData(im,0,0); return bilder[art]=q.toDataURL('image/png'); }
  // ---------- Bühne ----------
  let B=null; const N=130;
  function auf(v,art,ruhig,KH){ zu(); const T=THREE,A=ART[art],H=KH?Halle.raum(KH,RAUM):null,s=H?H.P.sc:new T.Scene(); if(H){H.ring.visible=false;const b=new T.DirectionalLight(A.licht,.45);b.position.set(-5,3,3);s.add(b);} else s.background=v.leinwand(16,256,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,A.grund[1]);a.addColorStop(.62,A.grund[0]);a.addColorStop(1,'#04040a');g.fillStyle=a;g.fillRect(0,0,w,h);}); if(!H)licht(s,A); const g=baue(v,art); s.add(g);
    if(H)sockel(s,v,A); else {const boden=new T.Mesh(new T.CircleGeometry(9,64),new T.MeshStandardMaterial({color:'#12131b',roughness:.35,metalness:.5,envMap:v.envS,envMapIntensity:.25}));boden.rotation.x=-Math.PI/2;s.add(boden);}
    const weich=v.leinwand(128,128,c=>{const q=c.createRadialGradient(64,64,2,64,64,63);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,128,128);});
    const schein=new T.Mesh(new T.PlaneGeometry(9,6),new T.MeshBasicMaterial({map:weich,color:A.licht,transparent:true,opacity:.3,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));schein.rotation.x=-Math.PI/2;schein.position.y=.01;s.add(schein);
    const schatten=new T.Mesh(new T.PlaneGeometry(4.6,3.4),new T.MeshBasicMaterial({map:weich,color:'#000',transparent:true,opacity:.8,depthWrite:false}));schatten.rotation.x=-Math.PI/2;schatten.position.y=.02;s.add(schatten);
    // Lichtkegel aus der offenen Truhe
    const kt=v.leinwand(128,128,(c,w,h)=>{const m=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=y/(h-1),b=.98-.72*u,q=Math.max(0,1-Math.abs(x/(w-1)*2-1)/b),i=(y*w+x)*4;m.data[i]=m.data[i+1]=m.data[i+2]=255;m.data[i+3]=255*q*q*(3-2*q)*Math.pow(u,1.3)*(u>.96?(1-u)/.04:1);}c.putImageData(m,0,0);}),kegel=new T.Mesh(new T.PlaneGeometry(6.6,6.2),new T.MeshBasicMaterial({map:kt,color:A.licht,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));kegel.position.set(0,4.0,.1);s.add(kegel);
    const lampe=new T.PointLight(A.licht,0,9,2);lampe.position.set(0,1.9,.4);s.add(lampe);
    const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3).fill(-99),3));const pm=new T.PointsMaterial({map:weich,color:A.licht,size:.2,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),punkte=new T.Points(pg,pm);punkte.frustumCulled=false;s.add(punkte);
    const cam=new T.PerspectiveCamera(36,1,.1,80);
    B={v,s,H,g,art,A,schein,schatten,kegel,lampe,punkte,cam,teil:Array.from({length:N},()=>({t:0,p:v3(),v:v3()})),pi:0,t:ruhig?9:0,offen:0,auf:-1,ruck:9,beben:0,ruhig,farbe:new T.Color(A.licht),gelandet:!!ruhig}; if(H)wand(A.licht,KISTEN[art].name.toUpperCase()); v.r.compile(s,cam); return B; }
  // Sockel aus Alu mit Ring in der Farbe der Kiste
  const RAUM={boden(g,m,X,Z){for(const [q,c] of [[0,'#fff'],[.07,'#20263f']]){g.fillStyle=c;g.beginPath();g.arc(X(0),Z(0),m*(2.9-q),0,7);g.fill();}}};
  function sockel(s,v,A){ const T=THREE,alu=new T.MeshStandardMaterial({color:'#8f98ab',roughness:.35,metalness:.85,envMap:v.envS,envMapIntensity:.8}),r=new T.Mesh(new T.CylinderGeometry(2.05,2.2,.3,64),alu);r.position.y=-.15;r.receiveShadow=true;s.add(r); const d=new T.Mesh(new T.CircleGeometry(2,64),new T.MeshStandardMaterial({color:'#1b2036',roughness:.3,metalness:.4,envMap:v.envS,envMapIntensity:.6}));d.rotation.x=-Math.PI/2;d.position.y=.004;d.receiveShadow=true;s.add(d); const l=new T.Mesh(new T.TorusGeometry(2.03,.035,8,72),new T.MeshBasicMaterial({color:A.licht,toneMapped:false}));l.rotation.x=-Math.PI/2;l.position.y=.01;s.add(l); }
  function wand(farbe,text,seite){ if(!B?.H)return; const f='#'+new THREE.Color(farbe).getHexString(); B.H.tafel(f,(g,w,h)=>{ const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'rgba(4,7,26,.1)');l.addColorStop(1,'rgba(4,7,26,.55)');g.fillStyle=l;g.fillRect(0,0,w,h); if(seite){for(const q of [-1,1])Halle.text(g,text,w/2+q*760,h*.5,150,'center',440,12);}else if(innerWidth<innerHeight*.9&&text.includes('-'))text.split('-').forEach((x,i)=>Halle.text(g,x,w/2,h*(.2+i*.25),165,'center',520,14));else Halle.text(g,text,w/2,h*.3,230,'center',1500,18); }); }
  function funken(n,kraft,y,farbe){ if(!B||B.ruhig)return; if(farbe)B.punkte.material.color.set(farbe); for(let i=0;i<n;i++){const q=B.teil[B.pi++%N],a=Math.random()*6.283,r=Math.random();q.t=.6+Math.random()*.9;q.p.set(Math.cos(a)*r,y,Math.sin(a)*r*.6);q.v.set(Math.cos(a)*(1+r)*kraft*.45,(1.2+Math.random()*2)*kraft,Math.sin(a)*(.6+r)*kraft*.4);} }
  function oeffnen(){ if(!B||B.auf>=0)return; B.t=Math.max(B.t,1);B.auf=0; }
  // Eine Karte fliegt heraus: Truhe hüpft, Licht nimmt die Farbe der Seltenheit an. sel 6 = Sonderlackierung
  function stoss(sel,farbe,name){ if(!B)return; B.ruck=0; B.farbe.set(farbe||FARBE[sel]||B.A.licht); wand('#'+B.farbe.getHexString(),name||'',1); funken(sel>2?70:26,sel>2?3.2:2.1,1.2,'#'+B.farbe.getHexString()); if(sel>2)B.beben=.35; }
  const feder=(t,f,d)=>Math.exp(-t*d)*Math.sin(t*f);
  function lauf(dt,hoch){ if(!B)return; const {v,g,cam}=B; B.t+=dt; const t=B.t,w=v.w,h=v.h,eng=w/h<.9;
    // Einflug, Landung mit Stauchen
    let y=0,sq=0,kipp=0; if(t<.5){const u=t/.5;y=7.5*(1-u*u);kipp=(1-u)*.5;} else { if(!B.gelandet){B.gelandet=true;B.beben=.4;funken(46,1.5,.1);B.landung?.();} const e=t-.5; y=Math.max(0,.42*Math.sin(Math.min(1,e/.3)*Math.PI)); sq=feder(Math.max(0,e),24,7)*-.22; }
    // Warten: ab und zu zappeln
    if(B.auf<0&&t>1.2&&!B.ruhig){ const z=(t-1.2)%1.7; if(z<.5){kipp+=Math.sin(z*38)*.05*(1-z*2);y+=.12*Math.sin(z*2*Math.PI);} B.g.deckel.rotation.x=z<.5?-Math.abs(Math.sin(z*38))*.05:0; }
    if(B.auf>=0){ B.auf+=dt; const a=B.auf,vor=B.ruhig?0:.42; if(a<vor){sq=-.16*klemm(a/vor);kipp=Math.sin(a*70)*.035*a/vor;g.deckel.rotation.x=-Math.abs(Math.sin(a*50))*.07;} else { if(!B.knall){B.knall=true;B.beben=.55;funken(100,3.4,1.2);B.geoeffnet?.();} const e=a-vor; g.deckel.rotation.x=-1.95*(1-Math.exp(-e*13))-feder(e,17,5)*.35; sq=feder(e,22,6)*.28; B.offen=klemm(e/.25); } }
    B.ruck+=dt; if(B.ruck<.8){sq+=feder(B.ruck,26,7)*.2;y+=.16*Math.max(0,Math.sin(Math.min(1,B.ruck/.26)*Math.PI));}
    g.position.y=y; g.scale.set(1-sq*.5,1+sq,1-sq*.5); g.rotation.set(0,-.3+Math.sin(t*.7)*.06,kipp);
    const f=1-Math.exp(-dt*7),puls=.88+.12*Math.sin(t*3.1); for(const m of [B.schein.material,B.kegel.material,B.g.glut.material])m.color.lerp(B.farbe,f); B.lampe.color.lerp(B.farbe,f);
    B.schein.material.opacity=(.2+.32*B.offen)*puls; B.kegel.material.opacity=.8*B.offen*puls; B.g.glut.material.opacity=B.offen*.9; B.lampe.intensity=B.offen*1.6*puls; B.kegel.scale.x=.94+.06*Math.sin(t*2.3); B.schatten.material.opacity=.8*klemm(1-y/6); B.schatten.scale.setScalar(1+y*.12);
    if(B.offen&&!B.ruhig&&Math.random()<dt*16)funken(1,1.1,1.15);
    const p=B.punkte.geometry.attributes.position; B.teil.forEach((q,i)=>{ if(q.t>0){q.t-=dt;q.v.y-=4.2*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.05){q.p.y=.05;q.v.y*=-.35;}p.setXYZ(i,q.p.x,q.p.y,q.p.z);if(q.t<=0)p.setXYZ(i,0,-99,0);} }); p.needsUpdate=true;
    // Kamera: Truhe rückt nach dem Öffnen nach unten und macht Platz für die Karte
    B.beben=Math.max(0,B.beben-dt); const e=B.ruhig?0:B.beben*B.beben*.5; B.hoch=(B.hoch??0)+((hoch?1:0)-(B.hoch??0))*(1-Math.exp(-dt*6)); const weit=eng?9.4:8.2; cam.fov=eng?44:34; cam.aspect=w/h; cam.position.set((Math.random()-.5)*e,3.1+(Math.random()-.5)*e,weit+B.hoch*(eng?1.8:1.4)); cam.lookAt(0,1,0); cam.setViewOffset(w,h,0,-Math.round(h*(.05+.25*B.hoch)),w,h); if(B.H){B.s.fog.near=weit+5;B.s.fog.far=weit+26;B.H.P.cp.copy(cam.position);} v.r.render(B.s,cam); }
  function zu(){ if(!B)return; B.g.weg(); B.H?.weg(); B.s.background?.dispose?.(); B.s.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Array.isArray(o.material)){o.material.map?.dispose();o.material.dispose();}}); B=null; }
  return {baue,bild,hat:a=>a in bilder,fehlt:a=>{bilder[a]='';},auf,oeffnen,stoss,lauf,zu,get an(){return !!B;},FARBE};
})();
