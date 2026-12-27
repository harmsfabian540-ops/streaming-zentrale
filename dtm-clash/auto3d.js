// GT3-Autos als 3D-Modell: je Marke eigene Form, Front, Lichter und Heck. Vorne ist +z, Maße in Metern.
const Auto3D = (() => {
  const RAD=.345, BOGEN=.392, S1=.5, S2=.68;
  // Jede Marke hat eigene Linien.
  // k Karosserie: [z, halbe Breite, Schulterhöhe, Höhe Mitte]; d Dach: [z, halbe Breite, Höhe]
  // rv/rh Achsen, ka Kantenradius oben, bauch Wölbung der Seite, taille Einzug der Tür, flair Kotflügelbreite, weich Übergang der Radläufe, falz Seitenkante
  const M={
    // rund, hohe Kotflügel, kurze flache Haube, Dach fällt in einem Bogen bis zum Heck
    porsche:{typ:'heck',rv:1.24,rh:-1.24,ka:.25,bauch:.05,taille:.045,flair:.12,weich:2,falz:0,
      k:[[-2.3,.5,.5,.55],[-2.26,.66,.62,.68],[-2.16,.8,.74,.82],[-1.95,.89,.84,.91],[-1.6,.93,.9,.97],[-1.24,.94,.92,.99],[-.7,.9,.85,.93],[0,.87,.8,.86],[.6,.88,.83,.81],[1.0,.9,.87,.76],[1.3,.91,.87,.72],[1.65,.89,.8,.66],[1.92,.83,.69,.58],[2.1,.74,.56,.5],[2.22,.62,.43,.41],[2.29,.48,.32,.32]],
      d:[[-2.12,.46,.86],[-1.75,.56,1.0],[-1.3,.65,1.13],[-.85,.71,1.23],[-.4,.73,1.28],[-.02,.72,1.27],[.35,.71,1.15],[.86,.67,.83]],
      grill:[[0,.4,.15,.25],[.56,.14,.16,.28],[-.56,.14,.16,.28]],licht:'rund',heck:'balken'},
    // lange hohe Haube, aufrechte Front, Stufenheck
    bmw:{typ:'front',rv:1.42,rh:-1.4,ka:.12,bauch:.02,taille:.05,flair:.11,weich:3.2,falz:.022,
      k:[[-2.46,.78,.6,.64],[-2.42,.87,.86,.9],[-2.32,.91,.95,1.0],[-1.95,.92,.95,1.01],[-1.4,.92,.92,.99],[-.6,.9,.88,.95],[0,.89,.87,.94],[.6,.9,.89,.98],[1.4,.92,.89,.96],[1.95,.92,.85,.91],[2.22,.88,.79,.85],[2.36,.82,.72,.77],[2.43,.75,.54,.58],[2.47,.66,.34,.36]],
      d:[[-1.78,.62,.96],[-1.5,.68,1.09],[-1.08,.72,1.25],[-.6,.74,1.325],[-.1,.73,1.31],[.3,.72,1.17],[.76,.7,.94]],
      grill:[[.17,.14,.3,.74],[-.17,.14,.3,.74],[0,.68,.13,.26]],licht:'schmal',heck:'L'},
    // sehr lange Haube, kleine Kabine weit hinten, breiter Kühler, kurzes rundes Heck
    mercedes:{typ:'front',rv:1.5,rh:-1.2,ka:.17,bauch:.03,taille:.035,flair:.1,weich:2.4,falz:0,
      k:[[-2.2,.62,.52,.58],[-2.16,.78,.72,.78],[-2.05,.87,.84,.91],[-1.8,.92,.91,.98],[-1.2,.93,.93,1.0],[-.6,.91,.88,.95],[0,.9,.86,.94],[.6,.91,.87,.97],[1.2,.92,.88,.98],[1.6,.92,.86,.95],[2.0,.9,.81,.88],[2.26,.85,.74,.8],[2.4,.78,.62,.67],[2.47,.68,.43,.47],[2.5,.58,.28,.31]],
      d:[[-1.98,.52,.93],[-1.7,.6,1.05],[-1.3,.68,1.18],[-.9,.72,1.255],[-.5,.72,1.25],[-.12,.71,1.14],[.34,.69,.93]],
      grill:[[0,.46,.26,.64,.74],[0,.7,.12,.22]],licht:'tropfen',heck:'oval',stern:1},
    // tief, fließende Kotflügel, schmale Taille, Kabine weit vorn
    ferrari:{typ:'mitte',rv:1.32,rh:-1.28,ka:.2,bauch:.04,taille:.1,flair:.1,weich:2.2,falz:0,
      k:[[-2.28,.74,.56,.6],[-2.24,.84,.76,.8],[-2.12,.91,.88,.9],[-1.8,.94,.93,.92],[-1.28,.95,.93,.93],[-.7,.92,.83,.87],[0,.87,.73,.79],[.6,.88,.73,.71],[1.0,.91,.77,.64],[1.32,.92,.76,.58],[1.7,.9,.66,.5],[2.0,.84,.53,.43],[2.2,.73,.41,.36],[2.31,.58,.31,.3],[2.35,.46,.25,.26]],
      d:[[-1.7,.46,.94],[-1.25,.56,1.02],[-.75,.67,1.12],[-.3,.71,1.17],[.08,.7,1.155],[.55,.69,1.0],[1.12,.64,.68]],
      grill:[[0,.5,.13,.23,.85]],licht:'schmal',heck:'eck'},
    // Keil mit scharfen Kanten: eine Linie von der Nase bis zum Dach
    lamborghini:{typ:'mitte',rv:1.31,rh:-1.33,ka:.07,bauch:0,taille:.07,flair:.09,weich:4.5,falz:.04,
      k:[[-2.34,.86,.6,.62],[-2.3,.93,.84,.86],[-2.15,.95,.89,.89],[-1.33,.95,.89,.9],[-.7,.92,.82,.86],[0,.89,.74,.78],[.6,.9,.71,.69],[1.0,.92,.74,.64],[1.31,.93,.75,.59],[1.75,.92,.61,.5],[2.15,.88,.44,.41],[2.36,.78,.34,.34],[2.42,.66,.27,.28]],
      d:[[-1.95,.55,.9],[-1.3,.63,1.0],[-.65,.69,1.11],[-.2,.7,1.14],[.12,.69,1.11],[.6,.68,.94],[1.26,.66,.62]],
      grill:[[.42,.26,.12,.28,1.25],[-.42,.26,.12,.28,1.25]],licht:'Y',heck:'Y'},
    // Tropfenform: Kuppelkabine, weiche Flächen, sehr kurze Nase
    mclaren:{typ:'mitte',rv:1.33,rh:-1.33,ka:.23,bauch:.06,taille:.085,flair:.1,weich:2,falz:0,
      k:[[-2.24,.66,.5,.56],[-2.2,.8,.7,.75],[-2.05,.9,.84,.87],[-1.7,.94,.9,.91],[-1.33,.94,.9,.91],[-.7,.91,.82,.86],[0,.87,.75,.79],[.6,.88,.75,.72],[1.33,.92,.76,.61],[1.7,.9,.67,.53],[1.98,.83,.54,.45],[2.16,.71,.42,.38],[2.26,.56,.31,.31],[2.3,.44,.25,.26]],
      d:[[-1.6,.4,.93],[-1.2,.52,1.05],[-.75,.65,1.155],[-.3,.71,1.205],[.1,.71,1.18],[.5,.69,1.05],[.85,.66,.88],[1.16,.62,.7]],
      grill:[[.36,.22,.13,.25],[-.36,.22,.13,.25]],licht:'auge',heck:'linie'},
    // elegant: spitz zulaufende Nase, ausgeprägte Taille, Fließheck
    aston:{typ:'front',rv:1.42,rh:-1.28,ka:.21,bauch:.04,taille:.085,flair:.11,weich:2.2,falz:0,
      k:[[-2.24,.6,.6,.66],[-2.2,.76,.78,.84],[-2.08,.87,.88,.94],[-1.8,.93,.93,.98],[-1.28,.95,.93,.98],[-.6,.9,.86,.92],[0,.87,.82,.9],[.6,.88,.83,.93],[1.42,.92,.84,.89],[1.8,.89,.77,.82],[2.08,.83,.68,.73],[2.28,.73,.56,.62],[2.4,.61,.42,.47],[2.46,.5,.28,.32]],
      d:[[-2.04,.48,.93],[-1.6,.6,1.07],[-1.1,.69,1.2],[-.6,.72,1.265],[-.15,.71,1.23],[.25,.7,1.08],[.7,.67,.89]],
      grill:[[0,.5,.16,.54,.62]],licht:'tropfen',heck:'linie'},
    // Muskelauto: hoch, breit, flache lange Haube, senkrechte Front
    ford:{typ:'front',rv:1.38,rh:-1.34,ka:.09,bauch:.012,taille:.05,flair:.1,weich:3.6,falz:.03,
      k:[[-2.4,.82,.62,.66],[-2.36,.9,.9,.94],[-2.24,.93,.97,1.0],[-1.34,.94,.95,1.0],[-.6,.91,.91,.96],[0,.9,.9,.96],[.6,.91,.92,1.02],[1.38,.94,.92,1.0],[1.95,.94,.87,.94],[2.26,.91,.81,.87],[2.38,.87,.74,.79],[2.44,.81,.5,.54],[2.47,.74,.32,.34]],
      d:[[-2.15,.56,.95],[-1.7,.65,1.09],[-1.15,.71,1.25],[-.6,.74,1.33],[-.15,.73,1.31],[.22,.72,1.18],[.62,.7,.98]],
      grill:[[0,.64,.4,.66,.96],[0,.68,.13,.3]],licht:'schmal',heck:'drei'},
  };
  const kurve=(A,z)=>{ const n=A.length; if(z<=A[0][0])return A[0]; if(z>=A[n-1][0])return A[n-1]; let i=0;while(A[i+1][0]<z)i++; const a=A[Math.max(0,i-1)],b=A[i],c=A[i+1],d=A[Math.min(n-1,i+2)],h=c[0]-b[0],u=(z-b[0])/h; return b.map((_,q)=>{ if(!q)return z; const st=(p,r,s)=>{const l=(r[q]-p[q])/(r[0]-p[0]||1),m=(s[q]-r[q])/(s[0]-r[0]||1);return p===r?m:r===s?l:l*m<=0?0:2*l*m/(l+m);}; const m1=st(a,b,c)*h,m2=st(b,c,d)*h; return b[q]*(1+2*u)*(1-u)**2+m1*u*(1-u)**2+c[q]*u*u*(3-2*u)+m2*u*u*(u-1); }); };
  const glocke=(z,w,b,P=4)=>Math.max(0,1-Math.abs((z-w)/b)**P);
  function flaeche(m) { const RV=m.rv,RH=m.rh,KA=m.ka;
    const ring=z=>{ const [,b,sh,tp]=kurve(m.k,z),f=Math.max(glocke(z,RV,.66,m.weich),glocke(z,RH,.74,m.weich)); let y0=.15; for(const w of [RV,RH]){const e=BOGEN*BOGEN-(z-w)**2;if(e>0)y0=Math.max(y0,RAD+Math.sqrt(e));} const ende=Math.max(0,Math.abs(z)-2.1)*.25; y0=Math.min(Math.max(y0,.15+ende),sh-.05); return {b:b+f*m.flair-.03,sh:sh+f*(.02+m.ka*.12),tp,y0,f}; };
    const punkt=(z,v)=>{ const r=ring(z),s=(v<.5?v:1-v)*2,vz=v<.5?1:-1,yk=Math.max(r.y0+.01,r.sh-(.05+KA*.62)); let x,y;
      if(s<S1){const t=s/S1,taille=(1-r.f)*(m.taille*Math.sin(t*Math.PI)+(m.falz&&t>.55?m.falz*Math.min(1,(t-.55)*9)*(1-(t-.55)/.45):0))-r.f*m.bauch*Math.sin(t*Math.PI);y=r.y0+(yk-r.y0)*t;x=r.b*(.965+.035*Math.sin(Math.min(1,t*1.3)*Math.PI/2))-taille-.02*t*t;}
      else { const xk=r.b-.02,xi=r.b-KA; if(s<S2){const t=(s-S1)/(S2-S1);x=(1-t)**2*xk+2*t*(1-t)*(xk-.015)+t*t*xi;y=(1-t)**2*yk+2*t*(1-t)*(r.sh)+t*t*r.sh;} else {const t=(s-S2)/(1-S2),g=t*t*(3-2*t);x=xi*(1-t);y=r.sh+(r.tp-r.sh)*g;} }
      return [x*vz,y,z]; };
    const zA=m.k[0][0],zE=m.k[m.k.length-1][0];
    // vorderster (oder hinterster) Punkt der Karosserie an der Stelle x,y
    const stirn=(x,y,vorn=1)=>{ const drin=z=>{const r=ring(z),q=Math.abs(x);if(q>r.b)return false;const t=Math.max(0,1-q/(r.b-KA)),g=q>r.b-KA?0:t*t*(3-2*t);const top=q>r.b-KA?r.sh-(.05+KA*.62)*((q-r.b+KA)/KA)**2:r.sh+(r.tp-r.sh)*g;return y<=top;}; let z=vorn?zE:zA; const d=vorn?-.008:.008; for(let i=0;i<160&&!drin(z);i++)z+=d; return z; };
    const dA=m.d[0][0],dE=m.d[m.d.length-1][0];
    const dach=(z,v)=>{ const [,b,h]=kurve(m.d,z),yb=ring(z).tp-.05,s=(v<.5?v:1-v)*2,vz=v<.5?1:-1,H=Math.max(.012,h-yb),xo=b-.36*H,A=.46,B=.62; let x,y; if(s<A){const t=s/A;x=b+(xo+.02-b)*t+.02*Math.sin(t*Math.PI);y=yb+(H*.84)*t;} else if(s<B){const t=(s-A)/(B-A);x=(1-t)**2*(xo+.02)+2*t*(1-t)*(xo-.01)+t*t*(xo-.12);y=yb+H*((1-t)**2*.84+2*t*(1-t)*.965+t*t*.975);} else {const t=(s-B)/(1-B);x=(xo-.12)*(1-t);y=yb+H*(.975+.025*Math.sin(t*Math.PI/2));} return [x*vz,y,z]; };
    return {ring,punkt,stirn,dach,zA,zE,dA,dE};
  }
  const geo=(pos,uv,ix)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;};
  function gitter(fn,nu,nv,dreh,deckel){ const p=[],uv=[],ix=[]; for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=fn(i/nu,j/nv);p.push(q[0],q[1],q[2]);uv.push(q[3]??i/nu,q[4]??j/nv);} const W=nv+1; for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*W+j,b=a+1,c=a+W,d=c+1;dreh?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c);}
    if(deckel)for(const [i,s] of [[0,0],[nu,1]]){const m=p.length/3;let y=0;for(let j=0;j<=nv;j++)y+=p[(i*W+j)*3+1]/(nv+1);const z=p[i*W*3+2];p.push(0,y,z);uv.push(i?.995:.005,.5);const st=m+1;for(let j=0;j<=nv;j++){const o=(i*W+j)*3;p.push(p[o],p[o+1],p[o+2]);uv.push(i?.995:.005,j/nv);}for(let j=0;j<=nv;j++){const a=st+j,b=st+(j+1)%(nv+1);s?ix.push(m,a,b):ix.push(m,b,a);}}
    return geo(p,uv,ix); }
  function vereine(l){ const p=[],n=[]; for(let [g,x=0,y=0,z=0,rx=0,ry=0,rz=0] of l){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z);g=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(m);for(const v of g.attributes.position.array)p.push(v);for(const v of g.attributes.normal.array)n.push(v);} const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return g; }
  const cache={}; let rad=null;
  function form(marke) {
    if(cache[marke])return cache[marke]; const T=THREE,m=M[marke],RV=m.rv,RH=m.rh,VM=m.typ==='front',f=flaeche(m),L=f.zE-f.zA, B=(x,y,z)=>new T.BoxGeometry(x,y,z);
    // Ringe an den Radläufen verdichten
    const zs=[];for(let i=0;i<=74;i++)zs.push(f.zA+L*i/74);for(const w of [RV,RH])for(let i=-10;i<=10;i++)zs.push(w+Math.sin(i/10*Math.PI/2)*BOGEN*(Math.abs(i)===10?1.001:1)); zs.sort((a,b)=>a-b);
    const koerper=gitter((u,v)=>{const z=zs[Math.round(u*(zs.length-1))];return[...f.punkt(z,v),(z-f.zA)/L,v];},zs.length-1,44,false,true);
    const dach=gitter((u,v)=>f.dach(f.dA+(f.dE-f.dA)*u,v),44,36,false,true);
    // Flächen, die auf Front oder Heck liegen
    const auf=(x0,b0,y0,y1,vorn,eng=1,h=.012)=>gitter((u,v)=>{const y=y0+(y1-y0)*v,b=b0*(1+(eng-1)*v)*(1-.12*(2*v-1)**4),x=x0+(u*2-1)*b;return[x,y,f.stirn(x,y,vorn)+(vorn?h:-h)];},14,8,!!vorn);
    // Fläche auf der Oberseite, z abhängig von v für schräge Formen
    const oben=(v0,v1,z0,z1,schraeg=0,h=.01)=>gitter((u,w)=>{const v=v0+(v1-v0)*w,z=z0+(z1-z0)*u+schraeg*w,p=f.punkt(z,v),e=.004,a=f.punkt(z+e,v),b=f.punkt(z,v+e),A=[a[0]-p[0],a[1]-p[1],a[2]-p[2]],C=[b[0]-p[0],b[1]-p[1],b[2]-p[2]],n=[C[1]*A[2]-C[2]*A[1],C[2]*A[0]-C[0]*A[2],C[0]*A[1]-C[1]*A[0]],l=(Math.hypot(...n)||1)*(n[0]*Math.sign(p[0])*.5+n[1]+n[2]*.3<0?-1:1);return p.map((q,i)=>q+n[i]/l*h);},10,8,true);
    const dunkel=[],hell=[],rot=[],carbon=[],chrom=[];
    for(const [x,b,y0,y1,e] of m.grill) if(b){ dunkel.push([auf(x,b,y0,y1,1,e||1)]); const n=marke==='bmw'&&x||marke==='mercedes'&&y0>.2?Math.round(b*2/.05):0; for(let i=1;i<n;i++){const q=x-b*.9+b*1.8*i/n;chrom.push([auf(q,.007,y0+.03,y1-.03,1,1,.022)]);} if(!n)for(let i=1;i<4;i++){const y=y0+(y1-y0)*i/4;carbon.push([auf(x,b*.88,y-.006,y+.006,1,1,.02)]);} }
    if(m.stern){const y=.46,z=f.stirn(0,y)+.035;const t=new T.TorusGeometry(.085,.009,6,28);chrom.push([t,0,y,z]);for(let i=0;i<3;i++){const a=i*2.094;chrom.push([B(.014,.085,.012),Math.sin(a)*.042,y+Math.cos(a)*.042,z,0,0,-a]);}}
    // Scheinwerfer: Gehäuse und Leuchtstreifen auf der Karosserie
    for(const s of [1,-1])for(const w of [RV,RH])dunkel.push([gitter((u,v)=>{const a=v*Math.PI;return[s*(.62+.33*u),RAD+Math.sin(a)*(BOGEN+.004),w+Math.cos(a)*(BOGEN+.004)];},1,20,s<0)]);
    for(const s of [1,-1])for(const w of [RV,RH]){const k=new T.CircleGeometry(BOGEN+.03,28);k.rotateY(s*Math.PI/2);dunkel.push([k,s*.6,RAD,w]);}
    const seite=(v0,v1,z0,z1,sch,h=.008)=>[0,1].map(s=>[gitter((u,w)=>{const a=v0+(v1-v0)*w,p=f.punkt(z0+(z1-z0)*u+sch*w,s?1-a:a);return[p[0]+(s?-h:h),p[1],p[2]];},8,8,true)]);
    const mitteM=m.typ==='mitte'; dunkel.push(...seite(.03,.22,RV-.5,RV-.43,-.08)); if(VM)dunkel.push(...seite(.06,.19,RV-.6,RV-.575,-.07)); if(mitteM)dunkel.push(...seite(.13,.25,-.84,-.55,.12)); carbon.push(...seite(0,.022,-.78,.8,0,.03));
    const spiegel=(fn)=>{for(const s of [0,1])fn((a,b)=>s?[1-b,1-a]:[a,b],s);};
    const zl={porsche:1.74,bmw:2.2,mercedes:2.16,ferrari:1.84,lamborghini:2.0,mclaren:1.82,aston:2.06,ford:2.2}[marke];
    spiegel((q,s)=>{ const p=(a,b,z0,z1,sc=0,h)=>{const [c,d]=q(a,b);return [oben(c,d,z0+(s?sc:0),z1+(s?sc:0),s?-sc:sc,h)];};
      if(m.licht==='rund'){ const o=f.punkt(zl-.02,s?.66:.34),x=o[0],y=o[1]-.03; const sch=new T.CylinderGeometry(.125,.125,.05,28);sch.rotateX(Math.PI/2);dunkel.push([sch,x,y-.012,zl+.045,-.62,(s?-1:1)*.22]); const r=new T.TorusGeometry(.108,.011,8,30);chrom.push([r,x,y+.004,zl+.067,-.62,(s?-1:1)*.22]); for(const [dx,dy] of [[-.045,.045],[.045,.045],[-.045,-.045],[.045,-.045]]){const e=new T.CylinderGeometry(.03,.03,.02,14);e.rotateX(Math.PI/2);hell.push([e,x+dx,y+dy*.81+.004,zl+.045-dy*.58+.022,-.62]);} }
      else if(m.licht==='schmal'){ dunkel.push(p(.24,.37,zl-.1,zl+.1,-.06)); if(marke==='ford')for(let i=0;i<3;i++)hell.push(p(.262+i*.034,.274+i*.034,zl-.07,zl+.06,0,.02));else for(const d of [0,1])hell.push(p(.255+d*.055,.295+d*.055,zl+.015,zl+.05,0,.02)); }
      else if(m.licht==='tropfen'){ dunkel.push(p(.23,.37,zl-.16,zl+.1,-.05)); hell.push(p(.25,.35,zl+.045,zl+.07,-.03,.02)); for(const a of [.265,.315])hell.push(p(a,a+.026,zl-.06,zl-.01,0,.02)); }
      else if(m.licht==='Y'){ dunkel.push(p(.24,.38,zl-.12,zl+.06,-.09)); hell.push(p(.25,.37,zl-.03,zl-.005,-.1,.02),p(.3,.37,zl-.0,zl+.025,.03,.02)); }
      else { dunkel.push(p(.23,.38,zl-.26,zl+.05,-.1)); hell.push(p(.25,.36,zl-.03,zl-.005,-.12,.02)); }
      // Haubenauslass und Kotflügellamellen
      const vorn=VM; dunkel.push(p(.4,.462,vorn?1.2:1.35,vorn?1.55:1.68,-.05,.006)); for(let i=0;i<4;i++)dunkel.push(p(.292,.332,RV-.12+i*.065,RV-.085+i*.065,0,.007)); });
    // Heckleuchten
    for(const s of [1,-1]){ const r=(x,b,y0,y1,e)=>rot.push([auf(s*x,b,y0,y1,0,e||1,.02)]); switch(m.heck){case 'L':r(.55,.2,.7,.735);r(.7,.035,.62,.72);break;case 'oval':r(.52,.21,.66,.73,.8);break;case 'eck':r(.6,.1,.66,.76);break;case 'Y':r(.52,.2,.7,.722);r(.62,.02,.63,.77);r(.45,.02,.65,.71);break;case 'linie':r(.55,.24,.7,.72);r(.75,.018,.6,.71);break;case 'drei':for(const x of [.46,.56,.66])r(x,.028,.62,.77);break;} } if(m.heck==='balken')rot.push([auf(0,.74,.64,.665,0,1,.02)]);
    dunkel.push([auf(0,.72,.3,.5,0,.95)]); for(const s of [1,-1]){const e=new T.CylinderGeometry(.05,.05,.12,16);e.rotateX(Math.PI/2);chrom.push([e,s*(marke==='porsche'?.12:.3),.36,f.zA-.03]);}
    // Unterboden, Radkästen, Splitter, Schweller, Diffusor
    dunkel.push([B(1.3,.34,3.5),0,.33,0],[B(1.7,.05,L-.25),0,.15,.02]); carbon.push([B(1.84,.016,.42),0,.085,f.zE-.24],[B(1.3,.016,.16),0,.085,f.zE+.02],[B(1.72,.03,.5),0,.12,f.zA+.18]); for(const s of [1,-1]){carbon.push([B(.1,.03,1.72),s*.94,.12,0],[B(.012,.13,.3),s*.93,.15,f.zE-.22],[B(.012,.14,.5),s*.8,.18,f.zA+.12]);} for(let i=-3;i<=3;i++)carbon.push([B(.012,.16,.42),i*.2,.19,f.zA+.12]); for(const s of [1,-1])for(const y of [.36,.47])carbon.push([B(.17,.01,.17),s*.86,y,f.zE-.34,.35,0,s*.12]);
    // Heckflügel mit Schwanenhals
    const wy=marke==='ford'||marke==='bmw'?1.3:1.26,wz=f.zA-.02,prof=gitter((u,v)=>{const a=v*Math.PI*2,c=.17*Math.cos(a),d=.02*Math.sin(a)*(1+.6*Math.cos(a))-.05*(1-(c/.17)**2)+c*-.16;return[(u*2-1)*.9,wy+d,wz+c];},2,20,true); carbon.push([prof],[B(1.78,.04,.05),0,wy+.055,wz-.17,-.5]); for(const s of [1,-1]){carbon.push([B(.022,.42,.09),s*.42,wy-.14,wz+.22,.28],[B(.022,.05,.26),s*.42,wy+.055,wz+.1,-.12]);}
    const farbe=[];for(const s of [1,-1]){farbe.push([B(.014,.17,.36),s*.905,wy-.01,wz-.01]);const sp=new T.SphereGeometry(.1,16,10);sp.scale(1.05,.62,.75);const mi=m.typ==='mitte',dz=f.dE-(mi?.62:.42),my=mi?.93:.985;farbe.push([sp,s*.98,my,dz]);carbon.push([B(mi?.42:.28,.02,.05),s*(mi?.76:.83),my-.05,dz,0,0,s*.16]);chrom.push([B(.15,.075,.006),s*.98,my,dz-.072]);}
    // Wischer, Antenne, Tankstutzen
    carbon.push([B(.012,.012,.52),.1,f.dach(f.dE-.3,.5)[1]+.02,f.dE-.3,Math.atan2(f.dach(f.dE-.5,.5)[1]-f.dach(f.dE-.1,.5)[1],.4),.5],[B(.008,.16,.02),0,f.dach(-.9,.5)[1]+.07,-.9]);
    const logoV=(()=>{const z1=f.zE-(m.typ==='heck'?.4:marke==='mercedes'||marke==='aston'?.3:VM?.17:.36),b=['aston'].includes(marke)?.075:.032,h=.11,g=oben(.5-b,.5+b,z1-h,z1,0,.014),u=g.attributes.uv;for(let i=0;i<u.count;i++){const a=u.getX(i),w=u.getY(i);u.setXY(i,1-w,a);}return g;})(), logoH=(()=>{const g=auf(0,.36,.545,.62,0,1,.022),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,1-u.getX(i),1-u.getY(i));return g;})();
    if(!rad){ // Rad: Reifen mit runder Flanke, Felge mit Doppelspeichen, Bremsscheibe
      const prof=[[.235,-.15],[.3,-.157],[.33,-.145],[.345,-.115],[.345,.115],[.33,.145],[.3,.157],[.235,.15]].map(a=>new T.Vector2(...a)),reif=new T.LatheGeometry(prof,36);reif.rotateZ(Math.PI/2); const bett=new T.LatheGeometry([[.238,-.14],[.225,-.12],[.21,-.02],[.21,.02],[.225,.12],[.238,.14]].map(a=>new T.Vector2(...a)),36);bett.rotateZ(Math.PI/2);
      const sp=[];for(const s of [1,-1]){const r=new T.TorusGeometry(.232,.011,6,36);r.rotateY(Math.PI/2);sp.push([r,s*.142]);for(let i=0;i<10;i++)for(const d of [-.075,.075]){const a=i*Math.PI/5+d;sp.push([B(.02,.19,.02),s*.108,Math.cos(a)*.135,Math.sin(a)*.135,a,0,s*-.12]);}const n=new T.CylinderGeometry(.05,.058,.05,12);n.rotateZ(Math.PI/2);sp.push([n,s*.1]);}
      const sch=new T.CylinderGeometry(.175,.175,.03,28);sch.rotateZ(Math.PI/2); const ring=new T.RingGeometry(.262,.322,40,1); const rp=ring.attributes.position,ru=ring.attributes.uv;for(let i=0;i<rp.count;i++){const a=Math.atan2(rp.getY(i),rp.getX(i));ru.setXY(i,0,0);const gr=i%41;ru.setXY(i,gr/40,i>40?1:0);}
      rad={reif,felge:vereine(sp),bett,scheibe:sch,schrift:ring}; }
    const H=l=>vereine(l), F_={koerper,dach,dunkel:H(dunkel),hell:hell.length?H(hell):null,rot:H(rot),carbon:H(carbon),chrom:H(chrom),farbe:H(farbe),logoV,logoH,...rad};
    return cache[marke]={g:F_,f,m,L,name:NAME[marke]}; }
  // Lack: x läuft von hinten nach vorne, y quer über das Auto (0 = linke Seite unten, 1 = rechte Seite unten)
  const SCH='"Saira Condensed","Arial Narrow",Arial,sans-serif', hellig=c=>{const n=parseInt(c.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255;};
  function lack(F,f,gr) { const RV=F.m.rv,RH=F.m.rh; const [a,b,c]=f.farben,cv=document.createElement('canvas');cv.width=gr*2;cv.height=gr;const g=cv.getContext('2d'),W=gr*2,H=gr,X=z=>(z-F.f.zA)/F.L*W; g.fillStyle=a;g.fillRect(0,0,W,H);
    const seiten=fn=>{for(const s of [0,1]){g.save();if(s){g.translate(0,H);g.scale(1,-1);}fn();g.restore();}}, pl=(...p)=>{g.beginPath();p.forEach(([z,v])=>g.lineTo(X(z),v*H));g.closePath();g.fill();};
    seiten(()=>{ const m=f.muster??f.nr%4; g.fillStyle=b; if(m===0)for(let i=0;i<3;i++)pl([-1.25+i*.34,0],[-1.05+i*.34,0],[-.45+i*.34,.33],[-.65+i*.34,.33]); else if(m===1){pl([-2.4,0],[-.95,0],[-.35,.33],[-.9,.5],[-2.4,.5]);pl([1.95,0],[2.5,0],[2.5,.5],[2.25,.5]);} else if(m===2){pl([-2.4,.06],[2.5,.0],[2.5,.1],[.6,.2],[-2.4,.3]);pl([.9,.46],[2.5,.42],[2.5,.5],[.9,.5]);} else {pl([-2.4,0],[2.5,0],[2.5,.085],[-2.4,.12]);pl([.55,.0],[1.0,0],[1.7,.33],[2.1,.5],[1.5,.5],[1.2,.33]);}
      g.fillStyle=c;pl([-2.4,.125],[2.5,.09],[2.5,.1],[-2.4,.14]);
      // Fugen: Tür, Haube, Stoßfänger
      g.strokeStyle='rgba(0,0,0,.42)';g.lineWidth=gr/420;g.beginPath();g.moveTo(X(.62),.012*H);g.lineTo(X(.68),.27*H);g.moveTo(X(-.62),.012*H);g.lineTo(X(-.7),.27*H);g.moveTo(X(1.86),0);g.lineTo(X(1.8),.3*H);g.moveTo(X(-1.88),0);g.lineTo(X(-1.88),.3*H);g.moveTo(X(1.8),.34*H);g.lineTo(X(.95),.35*H);g.moveTo(X(1.8),.34*H);g.lineTo(X(1.95),.5*H);g.stroke(); g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X(.38),.17*H,X(.52)-X(.38),.012*H); const v=g.createLinearGradient(0,0,0,.05*H);v.addColorStop(0,'rgba(0,0,0,.45)');v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;g.fillRect(0,0,W,.05*H); });
    // Beschriftung: linke Seite steht im Bild auf dem Kopf, damit sie außen richtig herum ist
    const text=(t,z,v,h,farbe,dreh,mw)=>{g.save();g.translate(X(z),v*H);g.rotate(dreh);g.font=`italic 800 ${h*gr}px ${SCH}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.fillStyle=farbe;g.fillText(t,0,h*gr*.05,mw?mw*gr:undefined);g.restore();}, tafel=(z,v,b,h,dreh)=>{g.save();g.translate(X(z),v*H);g.rotate(dreh);g.fillStyle='#fff';g.fillRect(-b*gr/2,-h*gr/2,b*gr,h*gr);g.fillStyle='#d81f2a';g.fillRect(-b*gr/2,h*gr*.36,b*gr,h*gr*.14);g.fillStyle='#111';g.font=`italic 800 ${h*.78*gr}px ${SCH}`;g.textAlign='center';g.textBaseline='middle';g.fillText(f.nr,-h*gr*.03,-h*gr*.03,b*gr*.92);g.restore();};
    for(const [v,d] of [[.135,Math.PI],[.865,0]]){tafel(-.05,v,.2,.17,d); const q=v<.5?1:-1; text('PIRELLI',RV+.68,v<.5?.05:.95,.05,hellig(f.muster===3||f.nr%4===3?b:a)>.55?'#111':'#fff',d,.2); text('DTM',-2.03,v<.5?.215:.785,.07,hellig(f.nr%4===1?b:a)>.55?'#111':'#fff',d,.34);}
    tafel(1.36,.5,.2,.15,-Math.PI/2);
    for(const [v,d] of [[1,Math.PI],[-1,0]]){ const o=x=>v>0?x:1-x; const w=f.werbung||f.team||'DTM'; text(w.toUpperCase(),-.02,o(.228),.058,hellig(a)>.55?'#111':'#fff',d,.5); text(F.name,-.02,o(.05),.046,hellig(f.nr%4===1||f.muster===1?a:b)>.55?'#111':'#fff',d,.34); }
    // Steinschlag und Gummiabrieb unten
    for(let i=0;i<gr*1.4;i++){const u=Math.random()*W,q=Math.random()**2*.09;g.fillStyle=`rgba(25,22,20,${Math.random()*.35})`;for(const v of [q,1-q])g.fillRect(u,v*H,gr/500,gr/500);}
    const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=8;return t; }
  const NAME={porsche:'PORSCHE',bmw:'BMW',mercedes:'MERCEDES-AMG',ferrari:'Ferrari',lamborghini:'LAMBORGHINI',mclaren:'McLaren',aston:'ASTON MARTIN',ford:'FORD MUSTANG'};
  // Vereinfachte Markenzeichen, gezeichnet
  const zeichen={}; function logo(marke){ if(zeichen[marke])return zeichen[marke]; const breit=marke==='aston',cv=document.createElement('canvas');cv.width=breit?512:256;cv.height=256;const g=cv.getContext('2d'),w=cv.width/2,K=(r,c)=>{g.beginPath();g.arc(w,128,r,0,7);g.fillStyle=c;g.fill();},schild=(r,c)=>{g.beginPath();g.moveTo(w-r*.78,128-r);g.quadraticCurveTo(w,128-r*1.18,w+r*.78,128-r);g.quadraticCurveTo(w+r*.95,128+r*.45,w,128+r*1.08);g.quadraticCurveTo(w-r*.95,128+r*.45,w-r*.78,128-r);g.fillStyle=c;g.fill();},txt=(t,s,c,y=128,sch=SCH)=>{g.fillStyle=c;g.font=`800 ${s}px ${sch}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w,y);};
    if(marke==='bmw'){K(122,'#d8dce2');K(116,'#0c0d10');K(72,'#d8dce2');for(let i=0;i<4;i++){g.beginPath();g.moveTo(w,128);g.arc(w,128,67,i*Math.PI/2,(i+1)*Math.PI/2);g.fillStyle=i%2?'#fff':'#1c7fd6';if(i===0||i===2)g.fillStyle='#1c7fd6';g.fill();}for(const [t,a] of [['B',-.62],['M',0],['W',.62]]){g.save();g.translate(w,128);g.rotate(a);g.fillStyle='#fff';g.font=`800 38px ${SCH}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,-93);g.restore();}}
    else if(marke==='mercedes'){g.strokeStyle='#eceff3';g.lineWidth=11;g.beginPath();g.arc(w,128,108,0,7);g.stroke();g.fillStyle='#eceff3';for(let i=0;i<3;i++){const a=-Math.PI/2+i*2.0944;g.beginPath();g.moveTo(w+Math.cos(a)*108,128+Math.sin(a)*108);g.lineTo(w+Math.cos(a+1.047)*16,128+Math.sin(a+1.047)*16);g.lineTo(w+Math.cos(a-1.047)*16,128+Math.sin(a-1.047)*16);g.fill();}}
    else if(marke==='porsche'){schild(112,'#8a6a1c');schild(104,'#e0b93c');g.save();g.beginPath();g.rect(w-90,92,90,58);g.rect(w,150,90,90);g.clip();schild(96,'#b3151d');g.restore();g.fillStyle='#111';for(const x of [w-60,w-34])g.fillRect(x,96,9,48);for(const x of [w+18,w+42])g.fillRect(x,152,9,42);g.beginPath();g.ellipse(w,142,31,39,0,0,7);g.fillStyle='#e0b93c';g.fill();g.beginPath();g.moveTo(w-14,172);g.quadraticCurveTo(w-20,136,w,112);g.quadraticCurveTo(w+14,118,w+14,132);g.lineTo(w+2,134);g.quadraticCurveTo(w+20,150,w+10,172);g.fillStyle='#111';g.fill();txt('PORSCHE',36,'#111',46);}
    else if(marke==='ferrari'){schild(112,'#111');schild(106,'#ffdf1b');g.fillStyle='#0a8f4a';g.fillRect(w-70,24,46,11);g.fillStyle='#fff';g.fillRect(w-24,20,48,11);g.fillStyle='#d3151c';g.fillRect(w+24,24,46,11);g.fillStyle='#111';g.beginPath();g.moveTo(w-10,186);g.quadraticCurveTo(w+6,150,w-20,128);g.quadraticCurveTo(w-28,96,w+2,62);g.lineTo(w+26,72);g.lineTo(w+14,88);g.quadraticCurveTo(w+34,112,w+22,136);g.lineTo(w+40,164);g.lineTo(w+30,170);g.lineTo(w+10,142);g.lineTo(w+4,188);g.fill();g.beginPath();g.moveTo(w-18,120);g.quadraticCurveTo(w-54,96,w-44,66);g.quadraticCurveTo(w-34,96,w-10,104);g.fill();g.font='italic 700 34px Georgia,serif';g.fillStyle='#111';g.textAlign='center';g.fillText('S',w-34,206);g.fillText('F',w+30,206);}
    else if(marke==='lamborghini'){schild(112,'#d9ad3a');schild(100,'#0d0d0f');g.fillStyle='#d9ad3a';g.beginPath();g.moveTo(w-58,150);g.quadraticCurveTo(w-40,98,w+20,100);g.lineTo(w+52,84);g.lineTo(w+46,112);g.lineTo(w+66,140);g.lineTo(w+38,136);g.lineTo(w+28,184);g.lineTo(w+14,184);g.lineTo(w+10,150);g.lineTo(w-24,152);g.lineTo(w-42,186);g.lineTo(w-54,182);g.fill();txt('LAMBORGHINI',26,'#d9ad3a',52);}
    else if(marke==='mclaren'){g.fillStyle='#ff7a14';g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(20,96);g.quadraticCurveTo(170,40,238,150);g.quadraticCurveTo(200,132,176,142);g.quadraticCurveTo(150,84,20,96);g.fill();g.stroke();txt('McLaren',56,'#fff',200);}
    else if(marke==='aston'){g.fillStyle='#e7eaee';for(const s of [-1,1])for(let i=0;i<7;i++){g.beginPath();g.moveTo(w+s*50,96+i*11);g.lineTo(w+s*(246-i*22),70+i*17);g.lineTo(w+s*(236-i*22),82+i*17);g.lineTo(w+s*50,104+i*11);g.fill();}g.fillStyle='#0d5c49';g.fillRect(w-96,100,192,48);g.strokeStyle='#e7eaee';g.lineWidth=5;g.strokeRect(w-96,100,192,48);txt('ASTON MARTIN',31,'#fff',126);}
    else {g.beginPath();g.ellipse(w,128,122,58,0,0,7);g.fillStyle='#e7eaee';g.fill();g.beginPath();g.ellipse(w,128,114,50,0,0,7);g.fillStyle='#0b3a8c';g.fill();g.fillStyle='#fff';g.font='italic 700 76px "Brush Script MT","Segoe Script",Georgia,cursive';g.textAlign='center';g.textBaseline='middle';g.fillText('Ford',w,130);}
    const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=8;const c2=document.createElement('canvas');c2.width=512;c2.height=54;const q=c2.getContext('2d');q.fillStyle='#e7eaee';q.strokeStyle='#15171b';q.lineWidth=6;q.lineJoin='round';q.font=`${marke==='ferrari'?'italic 700 48px Georgia,serif':'800 50px '+SCH}`;q.textAlign='center';q.textBaseline='middle';q.strokeText(NAME[marke],256,29,500);q.fillText(NAME[marke],256,29,500);const s=new THREE.CanvasTexture(c2);s.encoding=THREE.sRGBEncoding;s.flipY=false;s.anisotropy=8;
    const mk=map=>new THREE.MeshBasicMaterial({map,color:'#d9dbe0',transparent:true,alphaTest:.05,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}); return zeichen[marke]=[mk(t),mk(s)]; }
  function dachLack(F,f,gr){ const [a,b,c]=f.farben,cv=document.createElement('canvas');cv.width=cv.height=gr;const g=cv.getContext('2d'),W=gr,H=gr,zF=F.f.dE,zR=F.f.dA,X=z=>(z-zR)/(zF-zR)*W,G='#0a0c10', mitte=F.m.typ==='mitte'; g.fillStyle=a;g.fillRect(0,0,W,H);
    const top=F.m.d.reduce((p,q)=>q[2]>p[2]?q:p),vorn=top[0]+(zF-top[0])*.24,hint=top[0]-(top[0]-zR)*.52,bs=top[0]-.02; g.fillStyle=b;g.fillRect(X(hint),H*.44,X(vorn)-X(hint),H*.12); g.fillStyle=G; for(const s of [0,1]){g.save();if(s){g.translate(0,H);g.scale(1,-1);} const p=(...q)=>{g.beginPath();q.forEach(([z,v])=>g.lineTo(X(z),v*H));g.closePath();g.fill();}; p([zF-.34,.03],[vorn-.02,.2],[bs+.03,.215],[bs-.01,.03]);p([bs-.07,.03],[bs-.03,.215],[hint+.1,.2],[hint-.25,.04]); g.restore();}
    g.beginPath();g.moveTo(X(zF),.16*H);g.lineTo(X(vorn),.27*H);g.lineTo(X(vorn),.73*H);g.lineTo(X(zF),.84*H);g.fill(); g.beginPath();g.moveTo(X(zR),.26*H);g.lineTo(X(hint-.08),.3*H);g.lineTo(X(hint-.08),.7*H);g.lineTo(X(zR),.74*H);g.fill(); if(mitte||F.m.typ==='heck'){g.fillStyle='#2a2e36';for(let i=0;i<5;i++)g.fillRect(X(zR+.1+i*.13),.33*H,W*.012,.34*H);}
    g.strokeStyle='rgba(150,160,175,.4)';g.lineWidth=gr/110;for(const s of [0,1]){g.save();if(s){g.translate(0,H);g.scale(1,-1);}g.beginPath();g.moveTo(X(-.62),.05*H);g.lineTo(X(-.5),.2*H);g.moveTo(X(-.42),.19*H);g.lineTo(X(-.02),.06*H);g.moveTo(X(-.9),.19*H);g.lineTo(X(-.6),.06*H);g.stroke();g.strokeStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(X(vorn+.05),.3*H);g.lineTo(X(zF-.05),.24*H);g.stroke();g.restore();}
    // Sonnenstreifen auf der Frontscheibe
    g.fillStyle=c==='#111318'?b:c;g.beginPath();g.moveTo(X(vorn+.17),.255*H);g.lineTo(X(vorn),.27*H);g.lineTo(X(vorn),.73*H);g.lineTo(X(vorn+.17),.745*H);g.fill(); g.save();g.translate(X(vorn+.085),.5*H);g.rotate(-Math.PI/2);g.font=`italic 800 ${W*.055}px ${SCH}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=hellig(c==='#111318'?b:c)>.55?'#111':'#fff';g.fillText(F.name+'   '+f.kurz,0,0,H*.42);g.restore();
    const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=4;return t; }
  let mat=null;
  function baue(f,env,schatten,fein=512) { const T=THREE,F=form(f.marke),G=F.g,o=new T.Group(),P=(k)=>new T.MeshPhysicalMaterial({envMap:env,...k}),S=(k)=>new T.MeshStandardMaterial({envMap:env,...k});
    mat??={dunkel:S({side:T.DoubleSide,color:'#0b0c0f',metalness:.4,roughness:.38}),carbon:S({color:'#1b1d22',metalness:.35,roughness:.42}),chrom:S({color:'#d5d8de',metalness:1,roughness:.16}),hell:new T.MeshBasicMaterial({side:T.DoubleSide,color:'#ffffff',toneMapped:false}),rot:new T.MeshBasicMaterial({color:'#ff1420',toneMapped:false}),reif:S({color:'#17181b',roughness:.82,envMapIntensity:.35}),felge:S({color:'#777c86',metalness:.8,roughness:.32}),bett:S({color:'#15171b',metalness:.5,roughness:.5,side:T.DoubleSide}),scheibe:S({color:'#6d6f74',metalness:.8,roughness:.45}),
      schrift:new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,map:(()=>{const c=document.createElement('canvas');c.width=1024;c.height=48;const g=c.getContext('2d');g.fillStyle='#e9e9e9';g.font=`italic 800 44px ${SCH}`;g.textAlign='center';g.textBaseline='middle';for(const x of [256,768])g.fillText('PIRELLI',x,26);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;})()})};
    const m=(g,k,wurf)=>{const q=new T.Mesh(g,k);q.castShadow=!!wurf;o.add(q);return q;}, farb={metalness:.15,roughness:.42,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.8};
    m(G.koerper,P({...farb,map:lack(F,f,fein)}),1); m(G.dach,P({...farb,map:dachLack(F,f,fein/2)}),1); m(G.farbe,P({...farb,color:f.farben[1]}),1); m(G.dunkel,mat.dunkel,1); m(G.carbon,mat.carbon,1); m(G.chrom,mat.chrom); const lo=logo(f.marke);m(G.logoV,lo[0]);m(G.logoH,lo[1]); if(G.hell)m(G.hell,mat.hell); o.rueck=m(G.rot,mat.rot);
    o.raeder=[]; for(const [x,z] of [[.8,F.m.rv],[-.8,F.m.rv],[.8,F.m.rh],[-.8,F.m.rh]]){const p=new T.Group(),w=new T.Group(),q=(g,k,c)=>{const e=new T.Mesh(g,k);e.castShadow=!!c;w.add(e);return e;};q(G.reif,mat.reif,1);q(G.felge,mat.felge);q(G.bett,mat.bett);q(G.scheibe,mat.scheibe);const s=q(G.schrift,mat.schrift);s.rotation.y=x>0?Math.PI/2:-Math.PI/2;s.position.x=x>0?.158:-.158;p.position.set(x,RAD,z);p.add(w);p.w=w;o.add(p);o.raeder.push(p);}
    const sch=m(new T.PlaneGeometry(2.7,5.5),schatten);sch.rotation.x=-Math.PI/2;sch.position.y=.03; return o; }
  return {baue,MARKEN:Object.keys(M),geteilt:()=>new Set(Object.values(cache).flatMap(c=>Object.values(c.g)))};
})();
