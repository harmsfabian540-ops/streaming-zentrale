// Rennsimulation ohne Darstellung. Läuft auch in Node, siehe test.js.
const Sim = (() => {
  const N = 1000, clamp = (v,a,b) => Math.max(a, Math.min(b, v)), weich = u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);}, rnd = (a=1,b) => b===undefined ? Math.random()*a : a+Math.random()*(b-a);
  const REIFEN = {
    soft:{name:'Soft',k:'S',farbe:'#e8202a',grip:.014,wear:.165}, medium:{name:'Medium',k:'M',farbe:'#f4c415',grip:.006,wear:.112},
    hard:{name:'Hard',k:'H',farbe:'#ffffff',grip:0,wear:.08}, regen:{name:'Regen',k:'R',farbe:'#2c7df0',grip:0,wear:.1},
  };
  function baueStrecke(t) {
    const P = t.pkt, n = P.length, raw = [];
    for (let i=0;i<n;i++) {
      const [a,b,c,d] = [P[(i-1+n)%n],P[i],P[(i+1)%n],P[(i+2)%n]];
      for (let j=0;j<40;j++) { const u=j/40,u2=u*u,u3=u2*u;
        raw.push([0,1].map(k => .5*((2*b[k])+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u2+(3*b[k]-a[k]-3*c[k]+d[k])*u3))); }
    }
    const cum=[0]; for (let i=0;i<raw.length;i++) { const a=raw[i],b=raw[(i+1)%raw.length]; cum.push(cum[i]+Math.hypot(b[0]-a[0],b[1]-a[1])); }
    const tot=cum[raw.length], sc=t.laenge/tot, X=new Float32Array(N),Z=new Float32Array(N),TX=new Float32Array(N),TZ=new Float32Array(N);
    for (let i=0,j=0;i<N;i++) { const d=i/N*tot; while(cum[j+1]<d) j++; const f=(d-cum[j])/(cum[j+1]-cum[j]),a=raw[j],b=raw[(j+1)%raw.length];
      X[i]=(a[0]+(b[0]-a[0])*f-50)*sc; Z[i]=(a[1]+(b[1]-a[1])*f-50)*sc; }
    // Knicke der Kurve glätten, sonst wird der Radius innen zu klein
    for(const A of [X,Z])for(let r=0;r<2;r++){const B=A.slice();for(let i=0;i<N;i++){let s=0;for(let j=-6;j<=6;j++)s+=B[(i+j+N)%N];A[i]=s/13;}}
    const ds=t.laenge/N; let area=0;
    for (let i=0;i<N;i++) { const a=(i+N-1)%N,b=(i+1)%N,dx=X[b]-X[a],dz=Z[b]-Z[a],l=Math.hypot(dx,dz); TX[i]=dx/l; TZ[i]=dz/l; area+=X[i]*Z[b]-X[b]*Z[i]; }
    let K=new Float32Array(N); for (let i=0;i<N;i++) { const b=(i+3)%N,a=(i+N-3)%N; K[i]=(TX[a]*TZ[b]-TZ[a]*TX[b])/(6*ds); }
    const glatt=(A,r)=>A.map((_,i)=>{let s=0;for(let j=-r;j<=r;j++)s+=A[(i+j+N)%N];return s/(2*r+1)});
    K=glatt(K,4); const linie=glatt(K,22);
    const V=new Float32Array(N); for (let i=0;i<N;i++) V[i]=Math.min(62,Math.sqrt(24/Math.max(Math.abs(K[i]),1e-4)));
    for (let r=0;r<2;r++) { for (let i=2*N-1;i>=0;i--) V[i%N]=Math.min(V[i%N],Math.sqrt(V[(i+1)%N]**2+2*24*ds)); for (let i=0;i<2*N;i++) V[(i+1)%N]=Math.min(V[(i+1)%N],Math.sqrt(V[i%N]**2+2*12*ds)); }
    let zeit=0; for (let i=0;i<N;i++) zeit+=ds/V[i];
    return {...t,N,L:t.laenge,X,Z,TX,TZ,K,linie,V,ds,rundenzeit:zeit,skala:t.real/zeit,box:t.laenge<1000?.08:.06,innen:Math.sign(area)||1};
  }
  const idx = (S,d) => Math.floor((((d%S.L)+S.L)%S.L)/S.ds)%N;

  // eintrag: {fahrer, werte[6], auto:{leistung,aero,grip,zuv,box}, wer:'ich'|'gegner'|''}
  // Grundzeit ohne Zufall, damit rechnet auch das selbst gefahrene Qualifying
  const qualiZeit=e=>1.03-.00042*(e.auto.leistung+e.auto.aero+e.auto.grip)/3-.00036*(e.werte[0]+e.werte[2])/2;
  function qualifying(eintraege) {
    return eintraege.map(e => {
      return {e, zeit:qualiZeit(e)-rnd(-1,1)*(.011-.00007*e.werte[2])}; }).sort((a,b)=>a.zeit-b.zeit);
  }
  function wetter(S) {
    const a=[], n=S.runden+2; let w=0;
    if (Math.random()<S.regen) { const nass=Math.random()<.25, von=nass?0:Math.floor(rnd(2,S.runden-2)), bis=von+Math.floor(rnd(3,S.runden)); for(let i=0;i<n;i++){ const ziel=i>=von&&i<bis?rnd(.6,1):0; w=i===0?ziel:w+(ziel-w)*.7; a.push(w<.08?0:w);} }
    else for(let i=0;i<n;i++) a.push(0);
    return a;
  }
  // Talente der eigenen Fahrer (talente.js): Stufe 0 bis 3, Gegner haben keine
  const tl=(c,k)=>c.tal?.[k]||0;
  // Spezial: lädt sich nur durch gutes Fahren auf. Der Fahrstil bestimmt die Wirkung
  const SPEZ={ruhig:.028,druck:.034,konst:.014,star:.02};
  function lade(r,c,x){ if(!c.tal?._s||r.show||c.spezT>0||c.ziel)return; const v=c.spez||0; c.spez=Math.min(1,v+x*(1+.1*tl(c,'lade_'+c.tal._s))); if(c.spez>=1&&v<1)meldung(r,'spezvoll',c); }
  function spezial(r,c){ const s=c.tal?._s; if(!s||(c.spez||0)<1||c.zustand!=='renn'||c.ziel||!r.gruen||still(r))return false; c.spez=0;c.spezT=c.spezD=7+tl(c,'dauer_'+s);c.spezK=1+.2*tl(c,'kraft_'+s);c.spezN=(c.spezN||0)+1; if(s==='konst'){c.schildT=Math.max(c.schildT||0,c.spezT);c.wear=Math.max(0,c.wear-.06*c.spezK);} if(tl(c,'zen')){c.risiko=0;c.hitze=0;} return true; }
  function neu(S, startfeld, plan, wx) {
    const r={S,t:0,sc:0,gruen:false,startT:-4,ende:false,ereignisse:[],wx,regen:wx[0]};
    r.autos=startfeld.map((e,i)=>{
      const p=e.wer==='ich'?plan[e.fahrer.nr]:null, reifen=p?.reifen||(wx[0]>.45?'regen':['soft','soft','medium','medium','hard'][Math.floor(rnd(5))]);
      const c={art:e.fahrer.art,...e,i,d:-14-Math.floor(i/2)*9-(i%2)*2,lat:i%2?2.4:-2.4,v:20,reifen,wear:0,sprit:100,tempo:1,motor:1,boost:S.runden>10?5:3,latV:0,boostT:0,stopps:0,box:null,zustand:'renn',runde:0,letzte:0,beste:0,rundeStart:0,laune:0,fehlerT:0,ueber:null,ueberT:0,versuch:rnd(1),platz:i+1,start:i+1,ziel:0,strafe:0,schaden:0,stossT:0,auto_:e.wer!=='ich'}; c.boost+=tl(c,'feuer');
      c.plan = reifen==='soft'?Math.round(S.runden*rnd(.38,.55)):reifen==='medium'?Math.round(S.runden*rnd(.45,.68)):Math.round(S.runden*rnd(.55,.78)); c.zoegern=Math.floor(rnd(0,2.4)); return c; });
    return r;
  }
  const meldung=(r,art,c,text,b)=>r.ereignisse.push({art,nr:c?.fahrer.nr,wer:c?.wer||'',b:b?.fahrer.nr,bwer:b?.wer||'',text,t:r.t});
  function tempoFaktor(r,c,i) {
    const S=r.S,v=S.V[i],g=clamp((v-34)/22,0,1),a=c.auto,R=REIFEN[c.reifen],w=r.regen;
    let f=1+.00042*(a.leistung*g+a.grip*(1-g)*.6+a.aero*(.4+.0*g)*(1-g*.5))+.00036*(c.werte[2]*.6+c.werte[0]*.4);
    f+=R.grip+c.laune-.035*c.wear*c.wear-(c.wear>.8?(c.wear-.8)*.35:0);
    f+=(c.tempo-1)*.012+(c.motor-1)*.01-c.sprit*.00008;
    if(c.reifen==='regen') f-=.055*(1-w)+.02; else f-=.15*w*(tl(c,'eis')?.5:1); f+=.0026*tl(c,'linie')*(1-g)+.006*w*tl(c,'nass')+(c.platz>c.start?.0026*tl(c,'aufhol'):0); f-=.05*w*(1-c.werte[5]/140);
    if(c.art==='regen')f+=.01*w; if(c.art==='wild'&&c.tempo===2)f+=.003; if(c.tempo===0)f+=.002*tl(c,'leicht'); if(c.spezT>0)f+=SPEZ[c.tal._s]*c.spezK; if(c.sprit<=0) f-=.14; f-=c.schaden*.03*(1-.2*tl(c,'zaeh')); if(c.boostT>0) f+=.04*(c.boostK||1); if(c.windT>0) f+=.03; if(c.siegT>0) f+=.05; if(c.opferT>0) f-=.045; if(c.fehlerT>0) f*=.5; return f;
  }
  function kiDenken(r,c) {
    const S=r.S,rest=S.runden-c.runde,w=r.regen,q=Math.max(1,S.runden/8);
    c.tempo=c.wear>.7?0:c.wear<.35&&Math.random()<.45?2:1;
    const soll=100*((rest+1)/S.runden); c.motor=c.sprit<soll-1?0:c.sprit>soll+6||Math.random()<.2&&c.sprit>soll+1?2:1;
    if(rest<=1||c.box) return;
    if(w>.45&&c.reifen!=='regen'){ if(c.zoegern--<=0){c.box='regen';c.zoegern=1;} return; }
    if(w<.22&&c.reifen==='regen'){ if(c.zoegern--<=0){c.box=rest>5*q?'medium':'soft';c.zoegern=1;} return; }
    if((!c.stopps&&(c.runde>=c.plan||r.sc>0&&c.runde>S.runden*.25))||c.wear>.88) c.box=w>.45?'regen':rest>=7*q?'hard':rest>=4*q?'medium':'soft';
    if(!c.stopps&&rest===2&&!c.box) c.box='soft';
  }
  // ---------- Flaggen ----------
  // Gelb gilt nur rund um die Stelle, Safety-Car und Rot überall
  const gelb=(r,d,t,grund)=>{ if(r.sc>0||r.rot)return; const neu=!r.gelb; r.gelb={d:((d%r.S.L)+r.S.L)%r.S.L,t,grund}; if(neu)meldung(r,'gelb',null,grund); };
  const imGelb=(r,c)=>{ if(!r.gelb)return false; const L=r.S.L,g=((r.gelb.d-c.d)%L+L)%L; return g<95||g>L-20; };
  const still=r=>r.sc>0||!!r.rot;
  const flagge=r=>r.rot?'rot':r.sc>0?'sc':!r.gruen?'start':r.gelb?'gelb':'gruen';
  function safety(r,grund){ if(still(r)||!r.gruen||r.show)return; const f=(r.reihe||r.autos).find(c=>c.zustand!=='aus'&&!c.ziel); if(!f||r.S.runden-f.runde<2)return; r.gelb=null; r.sc=r.S.rundenzeit*1.3; r.scAuto={d:f.d+46,vd:f.d+46,lat:0,vl:0,latV:0,v:Math.max(22,f.v*.8)}; meldung(r,'sc',null,grund); }
  function rot(r,grund){ const f=(r.reihe||r.autos).find(c=>c.zustand!=='aus'&&!c.ziel); if(r.rot||r.rotWar||r.show||!r.gruen||!f||r.S.runden-f.runde<3)return false; r.rotWar=true; r.sc=0;r.scAuto=null;r.gelb=null;r.scIn=0; r.rot={t:6,grund}; meldung(r,'rot',null,grund); return true; }
  // Nach Rot: alle stehen in ihrer Reihenfolge am Start, Reifen und Schäden sind erledigt, dann fliegender Neustart
  function neustart(r){ if(!r.rot)return; const S=r.S,l=[...r.autos].filter(c=>c.zustand!=='aus'&&!c.ziel).sort((a,b)=>b.d-a.d),f=l[0],k0=f.runde,d0=f.d; if(r.rot.regen)for(let j=k0;j<r.wx.length;j++)r.wx[j]=Math.min(r.wx[j],.6);
    l.forEach((c,i)=>{ const K=Math.max(0,k0-Math.round((d0-c.d)/S.L)); if(c.zustand==='box'&&!c.gehalten)c.stopps++; const w=r.wx[Math.min(k0,r.wx.length-1)]; c.reifen=c.neuR||(c.auto_?(w>.45?'regen':S.runden-k0>7?'medium':'soft'):c.reifen); c.neuR=null;
      Object.assign(c,{runde:K,startD:K*S.L,gi:i,d:K*S.L-14-Math.floor(i/2)*9-(i%2)*2,lat:i%2?2.4:-2.4,latV:0,v:20,wear:0,schaden:0,zustand:'renn',box:null,gehalten:false,fehlerT:0,stossT:0,boostT:0,siegT:0,opferT:0,ueber:null,jagt:null,risiko:0,rundeStart:null}); c.vd=c.d0=c.d;c.vl=c.lat; });
    for(const c of r.autos)if(c.zustand==='aus'){c.weg=true;c.v=0;} r.rot=null; r.gruen=false; r.startT=-(r.t+4); r.regen=Math.min(r.regen,.6); meldung(r,'neustart'); }
  const S0=c=>c.fahrer.nr%2?1:-1;
  function ausfall(r,c){ const rest=r.S.runden-c.runde,q=Math.random(); c.zustand='aus'; c.box=null; c.ausBei=0; if(c.unfall){c.schaden=1;c.sv=S0(c);c.sh=-S0(c);c.fehlerT=2.2;(r.funken??=[]).push({a:c.fahrer.nr,b:c.fahrer.nr,w:12});} meldung(r,'aus',c,c.unfall?'unfall':'defekt');
    if(c.unfall&&q<.35&&rot(r,'Schwerer Unfall'))return; if(rest>1&&q<(c.unfall?1:.5))safety(r,c.unfall?'Unfall':'Auto steht'); else gelb(r,c.d+40,11,c.unfall?'Unfall':'Auto steht'); }
  const neueLuft=(r,c)=>{ const vor=c.groll>=1&&r.reihe?.[c.platz-2]?.wer==='ich'; c.luft=Math.random()<(vor?.85:{angreifer:.55,wild:.45,mauer:.15,sanft:.15}[c.art]??.28)?0:rnd(8,20); };
  function neueRunde(r,c) {
    const S=r.S; c.runde++;
    if(c.runde>1&&c.rundeStart!=null){ c.letzte=(r.t-c.rundeStart)*S.skala; if(!c.beste||c.letzte<c.beste)c.beste=c.letzte; if(!r.show&&c.letzte<(r.besteR||1e9)-.0005){r.besteR=c.letzte;if(c.runde>3)meldung(r,'schnell',c,c.letzte);} } c.rundeStart=r.t;
    if(c.runde>S.runden){ c.ziel=r.t; meldung(r,'ziel',c); return; }
    c.laune=rnd(-1,1)*(.009-.00006*c.werte[2])*(1-.25*tl(c,'rhyth'))+.0011*tl(c,'rhyth'); neueLuft(r,c);
    if(c.tal?._s&&c.runde>1){ if(!c.patzer&&c.schaden<=(c.schR||0))lade(r,c,.1+.03*tl(c,'serie')); c.patzer=false;c.schR=c.schaden; if(c.runde===S.runden&&tl(c,'finale'))lade(r,c,1); }
    if(c.zustand==='renn'&&r.gruen&&c.runde>1&&!still(r)&&!r.show&&!c.ausBei) {
      const je=Math.min(1,8/S.runden), p=(c.art==='uhr'?.5:c.art==='wild'?1.4:1)*(.008+(100-c.werte[2])*.0003)+(c.tempo===2?.015:0)+(c.wear>.85?.07:0)+(r.regen>.4&&c.reifen!=='regen'?.09:0);
      const defekt=.0004+Math.max(0,100-c.auto.zuv)*.00003+(c.motor===2?.0012:0);
      const mein=c.wer==='ich'; if(mein){ // Belastung sammelt sich an, bei 1 passiert es. Vorher warnt der Funk
        const r0=c.risiko||0,h0=c.hitze||0; c.risiko=Math.max(0,r0+(c.tempo===0?-.25:0)+Math.max(0,p*je-.009)/.14*(1-.15*tl(c,'fehler'))); c.hitze=Math.max(0,h0+(c.motor===2?(.11+Math.max(0,70-c.auto.zuv)*.0012)*(1-.15*tl(c,'ruhe')):c.motor===1?-.06:-.2));
        if(c.risiko>=.6&&r0<.6)meldung(r,'warnR',c); if(c.hitze>=.6&&h0<.6)meldung(r,'warnM',c); }
      if((mein?c.hitze>=1:Math.random()<defekt*je)&&c.runde<S.runden) { c.ausBei=c.d+rnd(.1,.8)*S.L; }
      else if(!mein&&c.runde<S.runden&&Math.random()<.0028*je) { c.unfall=true; c.ausBei=c.d+rnd(.1,.8)*S.L; }
      if(mein&&c.risiko>=1&&tl(c,'uhr')&&!c.uhrWeg){ c.uhrWeg=true;c.risiko=.3;meldung(r,'uhrwerk',c); }
      if(mein?c.risiko>=1:Math.random()<p*je) { c.risiko=0; c.patzer=true; c.fehlerT=rnd(1.2,2.4)*(1-.2*tl(c,'fang')); gelb(r,c.d+45,4.5,'Dreher'); c.wear=Math.min(1,c.wear+.05); meldung(r,'fehler',c); }
    }
    if(c.auto_) kiDenken(r,c);
  }
  function schritt(r,dt) {
    const S=r.S; for(const c of r.autos){c.vd=c.d;c.vl=c.lat;c.vT=c.standT;} if(r.scAuto){r.scAuto.vd=r.scAuto.d;r.scAuto.vl=r.scAuto.lat;}
    if(r.rot){ if(!r.rot.steht&&(r.rot.t-=dt)<=0)r.rot.steht=true; if(r.rot.steht){ if(r.warte)return; neustart(r); } } r.t+=dt; // Stand davor, die Anzeige rechnet Zwischenbilder
    if(!r.gruen&&r.t+r.startT>=0){ r.gruen=true; meldung(r,'gruen'); }
    const fuehrt=r.reihe?.find(c=>c.zustand!=='aus')||r.autos[0], rf=clamp(fuehrt.d/S.L,0,r.wx.length-1.01),ri=Math.floor(rf),alt=r.regen; r.regen=r.wx[ri]+(r.wx[ri+1]-r.wx[ri])*(rf-ri);
    if(alt<=.3&&r.regen>.3) meldung(r,'regen'); if(alt>.22&&r.regen<=.22) meldung(r,'trocken');
    if(r.gelb&&(r.gelb.t-=dt)<=0){ r.gelb=null; meldung(r,'frei'); }
    if(r.scIn>0&&(r.scIn-=dt)<=0) safety(r,r.scGrund);
    if(r.regen>.95&&rot(r,'Zu viel Regen')) r.rot.regen=true;
    if(r.sc>0){ const vorher=r.sc; r.sc-=dt; if(vorher>6&&r.sc<=6)meldung(r,'scEnde'); if(r.sc<=0){r.sc=0;meldung(r,'restart'); for(const c of r.autos)if(c.zustand==='aus')c.weg=true;} }
    if(r.scAuto){ const a=r.scAuto,z=r.sc>0?22:42; a.v+=clamp(z-a.v,-9*dt,14*dt); a.d+=a.v*dt; if(r.sc<=0){a.weg=(a.weg||0)+dt; {const x=((a.d%S.L)+S.L)%S.L;a.latV=Math.min(x,S.L-x)<S.L*S.box+30?0:clamp((S.innen*8.6-a.lat)*2,-5,5);} a.lat+=a.latV*dt; if(a.weg>5)r.scAuto=null;} }
    const lauf=r.autos.filter(c=>c.zustand!=='aus'||c.v>0&&Math.abs(c.lat)<7.5).sort((a,b)=>b.d-a.d);
    // Platzbedarf in Fahrtrichtung: innen in der Kurve ist der Weg kürzer, also mehr Abstand auf der Mittellinie
    for(const c of lauf){ c.ix=idx(S,c.d); c.lang=5.05/clamp(1-S.K[c.ix]*c.lat,.45,1.25)+Math.abs(S.K[c.ix])*11; c.rel=((c.d%S.L)+S.L)%S.L; }
    // Reihenfolge auf der Strecke, unabhängig von der Runde: so gelten die Regeln auch beim Überrunden
    const kreis=[...lauf].sort((a,b)=>b.rel-a.rel), Z=kreis.length; kreis.forEach((c,i)=>c.kp=i); const vorne=(o,c)=>((o.d-c.d)%S.L+S.L)%S.L, nah=(o,c)=>{const g=vorne(o,c);return g>S.L/2?g-S.L:g;};
    let vor=null;
    for(let n=0;n<lauf.length;n++) { const c=lauf[n]; if(c.zustand==='aus') continue;
      const i=c.ix; c.roh=S.V[i]*tempoFaktor(r,c,i); let v=c.roh, latZ=clamp(S.linie[i]*70,-1,1)*3.4;
      if(!r.gruen){ v=20; latZ=(c.gi??c.i)%2?2.4:-2.4; }
      else if(c.d-(c.startD||0)<60) { v=Math.min(v,20+Math.max(0,r.t+r.startT)*(11+(c.startK||0))); latZ=(c.gi??c.i)%2?2.4:-2.4; }
      if(c.ausBei&&c.d>=c.ausBei&&c.zustand==='renn'&&r.gruen){ ausfall(r,c); continue; }
      if(c.boostT>0)c.boostT-=dt; if(c.spezT>0)c.spezT-=dt; if(c.fehlerT>0)c.fehlerT-=dt; if(c.stossT>0)c.stossT-=dt; if(c.windT>0)c.windT-=dt; if(c.siegT>0)c.siegT-=dt; if(c.opferT>0)c.opferT-=dt; if(c.schildT>0)c.schildT-=dt;
      if(c.zustand==='box') {
        const rel=((c.d%S.L)+S.L)%S.L, x=rel>S.L/2?rel-S.L:rel, B=S.L*S.box, steht=(a,b)=>lauf.some(o=>o!==c&&o.zustand==='box'&&Math.abs(o.lat)>12.4&&nah(o,c)+x>c.boxPos+a&&nah(o,c)+x<c.boxPos+b);
        // Im Bogen in die Box und wieder hinaus. Steht der Nachbar im Weg, geht es wie bisher seitlich hinein
        if(!c.gehalten&&!c.bogen&&x>c.boxPos-11&&x<c.boxPos-9&&!steht(-13,-2))c.bogen=1; if(c.gehalten&&c.bogen!==2&&c.bogen!==3)c.bogen=steht(2,12)||lauf.some(o=>o!==c&&o.zustand==='box'&&!o.gehalten&&o.bogen===1&&nah(o,c)>-9&&nah(o,c)<12)?3:2;
        if(c.v<.3&&c.gehalten&&c.bogen===2&&x>c.boxPos+.8)c.bogen=3; if(c.v<.2&&!c.gehalten&&c.bogen===1&&x<c.boxPos-1.5){if((c.bogenT=(c.bogenT||0)+dt)>1.2)c.bogen=0;}else c.bogenT=0; // steckt fest: seitlich lösen
        const park=!c.gehalten&&x>c.boxPos-3, rein=!c.gehalten&&c.bogen===1, u=rein?weich((x+1.2-c.boxPos+10)/9.2):c.bogen===2?1-weich((x+.6-c.boxPos)/10):0;
        latZ=S.innen*(rein||c.bogen===2?11.2+4.4*u:park?15.6:11.2); v=rein||park?Math.max(.7,Math.min(rein?9.5:8,Math.sqrt(12*Math.max(0,c.boxPos-x)))):c.gehalten&&Math.abs(c.lat)>13.2?(c.bogen===2?9:4):17;
        // Einfahrt und Ausfahrt laufen über die asphaltierte Spur
        if(!c.gehalten&&x<6-B)latZ=c.latEin+(S.innen*11.2-c.latEin)*weich((x+B+24)/28); if(c.gehalten&&x>B-6&&x<S.L/2){latZ=S.innen*(11.2-6.4*weich((x+3-B+6)/28));v=Math.min(34,17+Math.max(0,x-B+6)*.7);}
        // hinter anderen Autos in der Gasse warten
        for(let k=1;k<Z;k++){const o=kreis[(c.kp-k+Z)%Z],g=vorne(o,c);if(g>c.lang+8)break;if((park||rein)&&o.zustand==='box'&&!o.gehalten&&o.v<.1&&Math.abs(o.lat)>14)continue;if(o.zustand==='box'&&Math.abs(o.lat-c.lat)<2.3)v=Math.min(v,g<c.lang+1.4?Math.max(0,o.v-1):o.v+2);}
        // Einparken erst, wenn der Nachbar draußen ist
        if(park&&x<c.boxPos&&lauf.some(o=>o!==c&&o.zustand==='box'&&o.gehalten&&Math.abs(o.lat)>12&&nah(o,c)>-7&&nah(o,c)<9)&&(c.wart=(c.wart||0)+dt)<2.5) v=0;
        if(!c.gehalten&&x>=c.boxPos){ v=0; c.v=0; c.standT-=dt; const frei=!lauf.some(o=>o!==c&&o.zustand==='box'&&Math.abs(o.lat)<13.4&&nah(o,c)>-15&&nah(o,c)<6||o!==c&&o.zustand==='box'&&(o.gehalten?Math.abs(o.lat)>12.2:o.v>.3)&&nah(o,c)>-8&&nah(o,c)<(o.gehalten?11:7)); if(c.standT<=0&&frei){ c.gehalten=true; c.wart=0; c.boxBest=Math.min(c.boxBest||99,c.standzeit); c.reifen=c.box||c.reifen; c.wear=0; c.schaden=0; c.box=null; c.stopps++; c.versuch=2; meldung(r,'box',c,c.standzeit.toFixed(1)); } }
        if(c.gehalten&&x>B&&x<S.L/2&&Math.abs(c.lat)<7.3){ c.zustand='renn'; c.bogen=0; }
      } else {
        const ruhe=still(r),gz=imGelb(r,c); if(r.sc>0){ const a=r.scAuto; v=Math.min(v,vor||!a?36:a.d-c.d<13?a.v*.97:34); } if(r.rot)v=Math.min(v,20+r.rot.t*5); if(gz)v*=.88;
        if(vor&&(ruhe||!r.gruen)){ if(vor.d-c.d<9.5) v=Math.min(v,vor.v*.97); c.ueber=null; }
        // nächstes Auto auf der eigenen Spur
        let block=null; for(let k=1;k<Z;k++){const o=kreis[(c.kp-k+Z)%Z],g=vorne(o,c);if(g>32)break;if(o.zustand!=='box'&&Math.abs(o.lat-c.lat)<2.2){block=o;break;}}
        const platz=(o,seite)=>{const z=o.lat+seite*2.55;if(Math.abs(z)>4.9)return -9;let q=5-Math.abs(z);for(const w of lauf)if(w!==c&&w!==o&&w.zustand!=='box'&&Math.abs(nah(w,c))<9&&Math.abs(w.lat-z)<2.2)q-=8;return q;};
        const seite=o=>{const a=platz(o,1),b=platz(o,-1);return Math.max(a,b)<-1?0:a>b?1:-1;};
        // Guter Start: der Reihe nach an den nächsten Autos vorbei, solange der Schwung reicht
        if(c.startN>0&&!c.jagt&&r.gruen&&!ruhe){ if(r.t>c.startBis)c.startN=0; else { const o=kreis.filter(o=>o!==c&&o.zustand==='renn'&&!(c.wer==='ich'&&o.wer==='ich')&&nah(o,c)>c.lang*.6&&nah(o,c)<34).sort((a,b)=>nah(a,c)-nah(b,c))[0]; if(o){c.startN--;c.jagt=o;c.jagtT=c.startZ;} } }
        // Gewonnenes Duell: dranbleiben, bis das Auto wirklich vorbei ist
        if(c.jagt){ const o=c.jagt; c.jagtT-=dt; if(c.jagtT<=0||o.zustand!=='renn'||o.ziel||c.d>o.d+c.lang||ruhe)c.jagt=null; else { c.siegT=Math.max(c.siegT||0,1); o.opferT=Math.max(o.opferT||0,1); if(!c.ueber&&nah(o,c)<14){const s_=seite(o);if(s_){c.ueber=o;c.ueberT=4;c.seite=s_;}} } }
        if(block&&ruhe&&r.gruen){ v=Math.min(v,Math.max(0,block.v+(vorne(block,c)-c.lang-3)*.6)); c.ueber=null; }
        if(block&&r.gruen&&!ruhe) { const gap=vorne(block,c), lang=Math.max(c.lang,block.lang), ueberrundet=c.d-block.d>S.L*.5, langsam=ueberrundet||block.zustand==='aus'||block.fehlerT>0||block.ziel>0&&!c.ziel||c.v-block.v>9;
          if(gap<26&&gap>6&&S.V[i]>48) v*=1.007+.003*tl(c,'sog');
          if(langsam&&c.ueber!==block){ const s_=seite(block); if(s_){c.ueber=block;c.ueberT=4;c.seite=s_;} }
          if(c.ueber!==block&&gap<lang+2.6){ const adv=(c.roh-block.roh)/block.roh; c.versuch-=dt;
            if(c.versuch<=0&&!gz){ c.versuch=1; if(!(block.schildT>0)&&(adv>0||c.boostT>0)){ const p=clamp(.13+adv*9+(c.werte[0]-block.werte[1])*.004+(c.art==='angreifer'?.04:0)-(block.art==='mauer'?.04:0)+.06*(tl(c,'instinkt')-tl(block,'abwehr'))+(c.boostT>0?.36:c.spezT>0&&c.tal._s==='druck'?.25:0)-(block.boostT>0?.22:0)+(S.V[i]>48?.1:0),.03,.92);
              if(c.druckAuf!==block){c.druckAuf=block;c.druck=0;} c.druck+=p; if(c.druck>=1){ c.druck=0; const s_=seite(block); if(s_){c.ueber=block;c.ueberT=6;c.seite=s_;} } else if(adv>.004) c.wear=Math.min(1,c.wear+.002);} } }
          // Bremsen, bevor es kracht: erlaubte Geschwindigkeit aus dem freien Weg
          if(!(c.fehlerT>0)) v=Math.min(v,Math.sqrt(Math.max(0,block.v*block.v+2*20*(gap-lang-.35)))+(gap>lang+.35?.3:-.8));
        }
        // Etwas Luft lassen, wer gerade nicht angreift. Eigene Autos: Attacke fährt dicht auf, Schonen hält Abstand
        if(r.gruen&&!ruhe&&c.runde>1&&!c.ueber&&!c.ziel&&!(c.boostT>0||c.siegT>0||c.windT>0)){ const o=kreis[(c.kp-1+Z)%Z],g=vorne(o,c),luft=(c.auto_?c.luft||0:[12,4,0][c.tempo])*clamp(c.v/42,.55,1.2)*(o.roh&&c.roh>o.roh*1.012?.5:1);
          if(luft&&o!==c&&o.zustand==='renn'&&!(o.fehlerT>0)&&Math.abs(o.d-c.d)<S.L*.5&&g<c.lang+luft) v=Math.min(v,o.v*(1-.07*(c.lang+luft-g)/luft)); }
        if(c.ueber){ const o=c.ueber; c.ueberT-=dt; if(c.ueberT<=0||nah(o,c)<-c.lang-.6||nah(o,c)>14||o.zustand==='box') c.ueber=null; else { v*=1.03; latZ=clamp(o.lat+c.seite*2.55,-4.9,4.9); } }
        if(c.ziel){ v=Math.min(v,46); if(!c.ueber) latZ=-S.innen*4.7; }
        // Wer schon nebeneinander fährt, lässt dem anderen Platz
        for(let k=0;k<lauf.length;k++){const o=lauf[k];if(o===c||o.zustand==='box')continue;const g=Math.abs(nah(o,c));if(g>c.lang+1.2)continue;const q=c.lat-o.lat;if(Math.abs(q)<1.7)continue;latZ=q>0?Math.max(latZ,Math.min(4.9,o.lat+2.35)):Math.min(latZ,Math.max(-4.9,o.lat-2.35));}
        { const k=S.K[i],m=.36/Math.max(.02,Math.abs(k)); if(k*latZ>0) latZ=clamp(latZ,-m,m); } // in Haarnadeln nicht zu weit innen
        const rel=((c.d%S.L)+S.L)%S.L;
        if(c.box&&rel>S.L*(1-S.box)-26&&rel<S.L*(1-S.box*.75)&&c.runde>=1&&c.runde<S.runden&&!c.ziel){ c.zustand='box'; c.gehalten=false; c.ueber=null; c.bogen=0; c.latEin=c.lat; c.boxPos=-S.L*S.box*.72+c.i*S.L*S.box*1.6/r.autos.length; c.standzeit=clamp(9.4-.035*c.auto.box-.25*tl(c,'box')+c.schaden*6+(c.wer==='ich'?0:rnd(-.4,.7)+(Math.random()<.04?3:0)),4.6,18); c.standT=c.standzeit/S.skala; meldung(r,'einfahrt',c); }
      }
      const beschl=v>c.v?(c.zustand==='box'?14:16):c.fehlerT>0||c.stossT>0?26:c.zustand==='box'&&!c.gehalten&&c.v>10?30:45; c.v+=clamp(v-c.v,-beschl*dt,beschl*dt); if(c.v<0)c.v=0;
      const quer=c.zustand==='box'||Math.abs(c.lat)>6?15:c.ueber?5.5:4.2; c.d0=c.d; c.d+=c.v*dt; { const box=c.zustand==='box'||Math.abs(c.lat)>6,ziel=clamp((latZ-c.lat)*(box?9:2.6),-quer,quer),m=(box?90:c.ueber?13:9)*dt; c.latV+=clamp(ziel-c.latV,-m,m); c.lat+=c.latV*dt; }
      const anteil=c.v*dt/S.L*(8/S.runden), lang=still(r)?.35:1;
      if(r.gruen&&c.zustand==='renn'&&!c.ziel){
        const R=REIFEN[c.reifen]; c.wear=Math.min(1,c.wear+R.wear*anteil*[.62,1,1.5][c.tempo]*(1.2-c.werte[3]*.004)*(1-.06*tl(c,'reifen'))*(1-(c.auto.schon||0))*(c.art==='sanft'?.85:c.art==='angreifer'?1.06:1)*lang*(c.spezT>0&&c.tal._s==='ruhig'?0:tl(c,'eisern')&&c.runde>S.runden*.75?.5:1)*(c.reifen==='regen'?1+1.8*(1-r.regen):1-.3*r.regen));
        c.sprit=Math.max(0,c.sprit-c.v*dt/S.L*verbrauch(r,c,c.motor)*lang-(c.boostT>0?dt*.35:0));
      }
      if(c.auto_&&c.boost>0&&c.boostT<=0&&r.gruen&&!still(r)&&c.zustand==='renn'&&vor&&vor.d-c.d<9&&c.runde>1&&Math.random()<dt*.05) boost(r,c);
      if(c.zustand==='renn') vor=c;
    }
    trennen(r,lauf,dt);
    for(const c of lauf) if(c.zustand!=='aus'&&c.d>=c.runde*S.L) neueRunde(r,c);
    for(const c of r.autos) if(c.zustand==='aus'&&c.fehlerT>0)c.fehlerT-=dt; for(const c of r.autos) if(c.zustand==='aus'&&c.v>0){ c.v=Math.max(0,c.v-14*dt); c.d+=c.v*dt; c.lat+=clamp(-S.innen*9.8-c.lat,-6.5*dt,6.5*dt); }
    // Reihenfolge und Überholmeldungen
    const neuR=[...r.autos].sort((a,b)=>(a.zustand==='aus')-(b.zustand==='aus')||(a.ziel&&b.ziel?a.ziel-b.ziel:b.d-a.d));
    neuR.forEach((c,i)=>{ const p=i+1; if(r.gruen&&p<c.platz&&c.zustand==='renn'&&!c.ziel&&r.t-(c.meldT||-9)>1.5){ const o=r.autos.find(x=>x.platz===p); if(o&&o!==c&&o.zustand==='renn'&&(c.wer||o.wer)){ c.meldT=r.t; meldung(r,'vorbei',c,p,o); if(c.wer==='ich'&&o.wer!=='ich'){c.ov=(c.ov||0)+1;if(c.spezT>0&&c.tal._s==='star')c.show_=Math.min(500,(c.show_||0)+Math.round(100*c.spezK));lade(r,c,.2);} if(tl(o,'konter')&&r.t-(o.konT??-99)>20){o.konT=r.t;o.windT=Math.max(o.windT||0,tl(o,'konter'));} } } });
    neuR.forEach((c,i)=>c.platz=i+1); r.reihe=neuR;
    const ich=r.autos.filter(c=>c.wer), f=ich.filter(c=>c.ziel||c.zustand==='aus').length;
    if(f===ich.length&&!r.schlussT) r.schlussT=r.t+7; if(r.schlussT&&r.t>r.schlussT||r.autos.every(c=>c.ziel||c.zustand==='aus')) r.ende=true;
  }
  // Karosserien sind fest: Autos dürfen sich nie überdecken. Harte Treffer kosten Tempo, Reifen und Schaden.
  const BREIT=2.12;
  function treffer(r,a,b,wucht) { if(r.t-(a.trefferT||-9)<2.5||!r.gruen||r.t+r.startT<3) return; a.trefferT=b.trefferT=r.t; const s=clamp(wucht/45,.02,.3);
    for(const [c,k] of [[a,1],[b,.7]]){ if(c.zustand!=='renn')continue; c.stossT=.7; c.schaden=Math.min(1,c.schaden+s*k*(1-.2*tl(c,'sanft'))); { const o=c===a?b:a,q=Math.sign(o.lat-c.lat)||1; if(c===a||Math.abs(a.d-b.d)<2.5)c.sv=q; if(c===b||Math.abs(a.d-b.d)<2.5)c.sh=q; } c.wear=Math.min(1,c.wear+.03*k); }
    if(wucht>7&&(a.wer==='ich'||b.wer==='ich'?wucht>10:Math.random()<.4)) b.fehlerT=Math.max(b.fehlerT,1.3); r.funken=(r.funken||[]); r.funken.push({a:a.fahrer.nr,b:b.fahrer.nr,w:wucht}); meldung(r,'kontakt',a,wucht>7?'hart':'leicht',b); }
  function trennen(r,lauf,dt) { const S=r.S;
    for(let lauf_=0;lauf_<3;lauf_++) { const Z=lauf.length; for(const c of lauf)c.rel=((c.d%S.L)+S.L)%S.L; const kr=[...lauf].sort((a,b)=>b.rel-a.rel);
      for(let n=0;n<Z;n++) for(let j=1;j<Z;j++) { const h=kr[n],v=kr[(n-j+Z)%Z],g=((v.d-h.d)%S.L+S.L)%S.L; if(g>11) break; const L=Math.max(h.lang||4.95,v.lang||4.95); if(g>=L) continue;
        const q=h.lat-v.lat,u=BREIT-Math.abs(q); if(u<=0) continue; if(h.zustand==='box'&&v.zustand==='box'&&(Math.abs(h.lat)>13.3||Math.abs(v.lat)>13.3)) continue;
        const dv=h.v-v.v, laengs=L-g;
        if(laengs<u*1.6||h.lat===v.lat&&g>1) { // von hinten: auflaufen, nicht hindurch
          if(dv>3.2) treffer(r,h,v,dv); const fest=v.zustand==='aus'||v.v<1; h.d-=Math.min(laengs,.25+Math.max(0,h.d-(h.d0??h.d))); h.v=Math.min(h.v,Math.max(0,v.v-.2)); if(!fest&&dv>0) v.v+=dv*.25; }
        else { // Seite an Seite: auseinanderschieben
          const s=q>=0?1:-1, grenze=c=>c.zustand==='box'?17:c.zustand==='aus'?10:5.1, vh=v.zustand==='aus'||v.v<.5?0:.5; let hz=h.lat+s*u*(1-vh),vz=v.lat-s*u*vh; if(h.zustand!=='box'){const m=grenze(h);if(Math.abs(hz)>m){vz-=hz-Math.sign(hz)*m;hz=Math.sign(hz)*m;}} if(v.zustand!=='box'){const m=grenze(v);if(Math.abs(vz)>m){hz-=vz-Math.sign(vz)*m;vz=Math.sign(vz)*m;}} if((h.latV-v.latV)*s<0)h.latV=v.latV=(h.latV+v.latV)/2; h.lat=hz;v.lat=vz;
          if(lauf_===0&&(h.wer==='ich'||v.wer==='ich'?Math.abs(h.latV-v.latV)>3:Math.random()<dt*.9)) treffer(r,h,v,rnd(1.5,5)); }
      } } }
  // Lage vor einem Überholversuch: nächste Kurve, Tempo, Reifen, Linie des Vordermanns. Nichts davon ist gewürfelt
  function lage(r,a,b){ const S=r.S,i=idx(S,a.d),w=Math.round(230/S.ds); let v0=0,j=0,m=1e9; for(let k=0;k<w;k++){const v=S.V[(i+k)%S.N];if(v<m){m=v;j=k;}} for(let k=0;k<=j;k++)v0=Math.max(v0,S.V[(i+k)%S.N]);
    let q=0; for(let k=Math.max(0,j-6);k<j+30;k++){const x=S.K[(i+k)%S.N];if(Math.abs(x)>Math.abs(q))q=x;} const ab=v0-m,art=ab>13?'hart':ab>4||m<46?'schnell':'gerade',hin=Math.sign(q)||1,o=(i+Math.round(j/2))%S.N,ta=tempoFaktor(r,a,o),tb=tempoFaktor(r,b,o),x=b.lat*hin;
    const adv=(ta-tb)/tb; return {art,hin,weit:Math.round(j*S.ds/10)*10,kmh:adv*S.V[i]*3.6,fa:a.art==='fuchs',fb:b.art==='fuchs',deckt:x>1?'innen':x<-1?'aussen':'mitte',reifen:b.wear-a.wear,abgefahren:a.wear>.6,nass:r.regen>.35,
      plus:clamp(adv*70,-2.5,2.5)+clamp((b.wear-a.wear)*3,-1.5,1.5)+clamp((a.werte[0]-b.werte[1])*.02,-1,1)+(a.art==='angreifer'?.4:0)-(b.art==='mauer'?.6:0)+.3*(tl(a,'spaet')-tl(b,'abwehr'))+(b.wer==='ich'?(a.groll||0)*.25:0)-(a.wer==='ich'?(b.groll||0)*.25:0)}; }
  // Wie gut passt ein Angriff zur Lage? Über 0 reicht es, wenn der Bremspunkt stimmt
  function passt(l,zug,deckt=l.deckt){ return l.plus+(zug==='innen'?{hart:2,schnell:-.6,gerade:.2}[l.art]-(deckt==='innen'?3.5:0)-(l.nass?.5:0):zug==='aussen'?{hart:-.7,schnell:1.2,gerade:1.6}[l.art]-(deckt==='aussen'?3.5:0)+(l.nass?.8:0):{hart:1.4,schnell:.5,gerade:-1.8}[l.art]+(deckt==='mitte'?-1.8:1)-(l.abgefahren?1.2:0)+(l.fa?.7:0)-(l.fb?3:0)); }
  // Ausgang eines Duells auf die Strecke bringen: a greift an, b verteidigt, s ist die Seite von a
  function duell(r,a,b,ok,s){ if(Math.abs(b.lat+s*2.55)>4.9)s=-s; a.ueber=null;
    if(ok){ a.ueber=b;a.ueberT=11;a.seite=s;a.siegT=8;a.versuch=2;b.boostT=0;b.opferT=6;a.jagt=b;a.jagtT=16;b.versuch=6;b.ueber=null; } else { a.versuch=9;a.siegT=0;a.jagt=null;a.opferT=3.5;a.wear=Math.min(1,a.wear+.015);b.siegT=1.5; } }
  // Start: n Plätze Schwung nach guter Reaktion, bei Frühstart (-1) kommt das Auto schlechter weg
  function starten(r,c,n){ if(n<0){c.startK=-4;c.opferT=Math.max(c.opferT||0,3-(r.t+r.startT));} else {c.startK=n+.7*tl(c,'start');c.startN=n;c.startZ=[0,3.3,4,6][n];c.startBis=r.t+[0,7,12,18][n];} }
  function boost(r,c,k=1,t=4.5){ if(c.boost<=0||c.boostT>0||c.zustand!=='renn'||!r.gruen||still(r)) return false; c.boost--; c.boostT=t+.6*tl(c,'boost'); c.boostK=k; return true; }
  function ergebnis(r) {
    const S=r.S; for(const c of r.autos){ c.gesamt=c.zustand==='aus'?1e9-c.d:((c.ziel||r.t+(S.runden*S.L-c.d)/(S.L/S.rundenzeit))-0)*S.skala; if(c.zustand!=='aus'){c.strafe=(c.stopps?0:30)+(c.extra||0);c.gesamt+=c.strafe;} }
    const l=[...r.autos].sort((a,b)=>a.gesamt-b.gesamt); l.forEach((c,i)=>c.endplatz=i+1); return l;
  }
  // Abstand in Rennsekunden
  const abstand=(r,a,b)=>(a.ziel&&b.ziel?b.ziel-a.ziel:Math.max(0,(a.d-b.d)/(r.S.L/r.S.rundenzeit)))*r.S.skala;
  // Sprit in Prozent je Runde. Dieselbe Zahl nutzt das Tankfenster, damit die Anzeige stimmt
  function verbrauch(r,c,motor){ return 89/r.S.runden*[.74,1,1.3][motor]*(1.08-c.werte[4]*.0014)*(1-.03*tl(c,'sprit')); }
  return {verbrauch,REIFEN,baueStrecke,qualifying,qualiZeit,wetter,neu,schritt,boost,lade,spezial,starten,flagge,gelb,imGelb,still,neustart,rot,safety,duell,lage,passt,ergebnis,abstand,idx,clamp,rnd};
})();
if (typeof module !== 'undefined') module.exports = Sim;
