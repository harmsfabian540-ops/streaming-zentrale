// Wiederholung: schneidet das Rennen im Hintergrund mit und zeigt nach dem Ziel deine besten Überholmanöver
const Wieder=(()=>{
  const TAKT=.1, VOR=3.3, NACH=1.7, N=Math.ceil((VOR+NACH)/TAKT)+4, HALB=1.05, klemm=(v,a,b)=>Math.max(a,Math.min(b,v)), weich=u=>{u=klemm(u,0,1);return u*u*(3-2*u);};
  let R=null,band=null,kopf=0,letzt=0,offen=[],liste=[],W=null;
  // Ringspeicher: je Auto Weg, Seite und Tempo, zehnmal je Sekunde
  function neu(r){ R=r; band=Array.from({length:N},()=>({t:-1,w:new Float64Array(r.autos.length*3)})); kopf=0; letzt=-9; offen=[]; liste=[]; }
  function takt(r){ if(r!==R||r.t-letzt<TAKT-1e-6)return; letzt=r.t; const b=band[kopf=(kopf+1)%N]; b.t=r.t; r.autos.forEach((c,i)=>{b.w[i*3]=c.d;b.w[i*3+1]=c.lat;b.w[i*3+2]=c.v;});
    if(offen.length&&r.t>=offen[0].t+NACH)schnitt(offen.shift()); }
  // Ein eigenes Überholmanöver. Wert: vorn zählt mehr, der Rivale, ein gewonnenes Duell und die letzten Runden auch
  function merke(r,nr,b,platz,extra=0){ if(r!==R||r.sc>0||r.rot)return; const A=r.autos.find(c=>c.fahrer.nr===nr),B=r.autos.find(c=>c.fahrer.nr===b); if(!A||!B||A.v<9||B.v<9||B.wer==='ich')return;
    offen.push({t:r.t,nr,b,platz:+platz,runde:Math.max(1,Math.min(r.S.runden,A.runde)),wert:26-platz+extra+(B.wer==='gegner'?4:0)+(A.runde>=r.S.runden-1?5:0)}); }
  function schnitt(e){ const bilder=band.filter(b=>b.t>=e.t-VOR-1e-6&&b.t<=e.t+NACH+1e-6).sort((x,y)=>x.t-y.t); if(bilder.length<26)return; const i=R.autos.findIndex(c=>c.fahrer.nr===e.nr),j=R.autos.findIndex(c=>c.fahrer.nr===e.b),z=bilder[bilder.length-1].w;
    if(z[i*3]<z[j*3])return; // gleich wieder verloren: lohnt sich nicht
    const nah=liste.findIndex(q=>Math.abs(q.t-e.t)<VOR+NACH); if(nah>=0){ if(liste[nah].wert>=e.wert)return; liste.splice(nah,1); } if(liste.length>=3){ liste.sort((x,y)=>y.wert-x.wert); if(liste[2].wert>=e.wert)return; liste.length=2; }
    liste.push({...e,i,j,regen:R.regen,b_:bilder.map(b=>({t:b.t,w:b.w.slice()})),lack:R.autos.map(c=>[c.schaden,c.sv,c.sh,c.zustand==='aus',!!c.weg])}); }
  // ---------- Abspielen ----------
  function zeig(k,danach){ const v=k.v3(),r=R; while(offen.length)schnitt(offen.shift()); if(!v?.sc||!v.autos||r!==k.R()||!liste.length||k.ruhig)return danach(); liste.sort((x,y)=>x.t-y.t);
    const F=Object.create(r); Object.assign(F,{autos:r.autos.map(c=>Object.assign(Object.create(c),{zustand:'renn',ziel:0,weg:false,fehlerT:0,stossT:0,latV:0,standT:null,vT:null,bogen:0,box:null})),scAuto:null,sc:0,rot:null,gelb:null,gruen:true,funken:[]});
    const h=document.querySelector('#hud'),e=document.createElement('div'); e.id='film'; e.className='wdh'; e.innerHTML='<i class="f-oben"></i><i class="f-unten"></i><b class="w-marke">Wiederholung</b><div class="f-tx" role="status"></div><button class="f-weg" data-a="wdhWeiter">Überspringen</button><i class="w-wisch"></i>'; h.append(e); h.classList.add('film');
    W={k,v,r,F,e,h,danach,n:-1,u:0,rate:1}; v.R=F; v.duell=null;v.lage=null; naechste(); k.mass(); }
  function naechste(){ if(++W.n>=liste.length)return ende(); const c=liste[W.n]; W.c=c; W.t=c.b_[0].t; W.s=-1; W.F.regen=c.regen; W.p=0; const f=nr=>W.k.esc(W.r.autos.find(q=>q.fahrer.nr===nr).fahrer.name.split(' ').slice(1).join(' '));
    c.lack.forEach(([a,sv,sh,aus,weg],i)=>{ const q=W.F.autos[i],g=W.v.autos.get(q.fahrer.nr); Object.assign(q,{schaden:a,sv,sh}); g.s=null; g.visible=!aus&&!weg; });
    W.e.querySelector('.f-tx').innerHTML=`<small>${f(c.nr)} überholt ${f(c.b)}, Runde ${c.runde}</small><b>Platz ${c.platz}</b>`; const w=W.e.querySelector('.w-wisch'),m=W.e.querySelector('.f-tx'); for(const q of [w,m]){q.style.animation='none';void q.offsetWidth;q.style.animation='';} W.k.ton('wisch');
    // Kamera am Rand: auf der Seite deines Autos, damit der Gegner es nicht verdeckt. Neben der Boxengasse immer gegenüber
    const S=W.r.S,A=c.b_.reduce((x,y)=>Math.abs(y.t-c.t)<Math.abs(x.t-c.t)?y:x).w,d=A[c.i*3],q=A[c.i*3+1]-A[c.j*3+1],k=((Math.floor(d/S.ds)%S.N)+S.N)%S.N,rel=((d%S.L)+S.L)%S.L,box=Math.min(rel,S.L-rel)<S.L*S.box+40; W.d=d; W.sei=box?-S.innen:Math.abs(q)>.8?Math.sign(q):S.linie[k]>0?-1:1; W.hoch=0; W.v.film=kamera; W.v.kb=null; }
  function kamera(z,b,fs,g,schmal){ const {v,c,F,sei}=W,B=F.autos[c.j],eng=schmal>1,A=F.autos[c.i]; let fov;
    if(W.s===0){ // vor beiden Autos her, Blick zurück
      const vorn=Math.max(A.d,B.d); const zd=vorn+(eng?9.5:8),zl=klemm((A.lat+B.lat)/2+sei*2.8,-6.5,6.5),voll=F.autos.some(q=>q!==A&&q!==B&&Math.abs(q.d-zd+3)<9&&Math.abs(q.lat-zl)<3.4); W.hoch+=((voll?1:0)-W.hoch)*W.f; v.punkt(zd,zl,z);z.y+=1.3+W.hoch*2.9; const u=klemm((A.d+B.d)/2,vorn-9,vorn); v.punkt(u,(A.lat+B.lat)/2,b);b.y+=.6; fov=eng?64:46; }
    else { // fest am Streckenrand, schwenkt mit
      v.punkt(W.d+17,sei*7.5,z);z.y+=2.35; const m=weich((W.t-c.t)/.9),u=klemm((A.d+B.d)/2,A.d-7,A.d+7)*(1-m)+A.d*m; v.punkt(u,(A.lat+B.lat)/2,b);b.y+=.55; const e=z.distanceTo(b),breit=4.6+Math.min(9,Math.abs(A.d-B.d))*.55; fov=klemm(2*Math.atan(breit*(eng?1.25:.72)/e)*57.3,eng?26:16,eng?82:60); }
    z.y=Math.max(z.y,v.hoehe(z.x,z.z)+.8); return fov; }
  function bild(dt,t){ if(!W)return; const {c,F,v}=W,L=c.b_,x=W.t-c.t, ziel=x>-HALB&&x<.95?.34:1; W.rate+=(ziel-W.rate)*(1-Math.exp(-dt*6)); const h=Math.min(dt,.05)*W.rate; W.f=1-Math.exp(-dt*5); W.t+=h; if(W.t>=L[L.length-1].t)return naechste();
    while(W.p<L.length-2&&L[W.p+1].t<=W.t)W.p++; const a=L[W.p],b=L[W.p+1],u=klemm((W.t-a.t)/(b.t-a.t),0,1); F.t=W.t; F.autos.forEach((q,i)=>{ const m=k=>a.w[i*3+k]+(b.w[i*3+k]-a.w[i*3+k])*u; q.vd=q.d=m(0);q.vl=q.lat=m(1);q.v=m(2);q.latV=(b.w[i*3+1]-a.w[i*3+1])/(b.t-a.t); });
    const s=x<-HALB-.35?0:1; if(s!==W.s){W.s=s;v.kb=null;} v.bild(F.autos[c.i],h,t,1); }
  function ende(){ if(!W)return; const {v,r,e,h,danach}=W; W=null; v.film=null; v.kb=null; v.R=r; for(const c of r.autos){const g=v.autos.get(c.fahrer.nr);g.s=null;g.visible=!c.weg&&c.zustand!=='aus';} e.remove(); h.classList.remove('film'); liste=[]; danach(); }
  return {neu,takt,merke,zeig,bild,ende,get an(){return !!W;},get liste(){return liste;}};
})();
