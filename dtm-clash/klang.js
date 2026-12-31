// Klang: Motoren je Marke, Lautstärke und ruhige Menümusik. Alles wird hier berechnet, keine fremden Aufnahmen.
// Motor: eine Schleife aus einzelnen Zündungen (Zylinderzahl, Zündfolge, zwei Auspuffseiten), dahinter der Klangkörper der Marke
const Klang=K=>{ const st=()=>K.st(); let c=null,haupt=null,mus=null;
  const kurve=x=>Math.max(0,Math.min(1,x))**1.6;
  function ac(){ if(!st().ton)return null; try{ if(!c){c=new (window.AudioContext||window.webkitAudioContext)();haupt=c.createGain();haupt.gain.value=kurve(st().laut??.6);const k=c.createDynamicsCompressor();k.threshold.value=-12;k.ratio.value=5;haupt.connect(k).connect(c.destination);mus=c.createGain();mus.gain.value=0;mus.connect(k);} if(c.state==='suspended')c.resume(); }catch(e){} return c; }
  // ---------- Motoren ----------
  // z Zylinder, folge = Auspuffseite je Zündung, weg = Laufzeit der zweiten Seite (ms), u Drehzahl, k1/k2 Klangkörper [Hz, Güte, dB], tp Tiefpass leise/laut, pf Turbopfeifen, sp Spratzeln
  const KREUZ=[0,1,0,0,1,0,1,1], WECHSEL=[0,1,0,1,0,1,0,1,0,1];
  const M={ ford:{z:8,folge:KREUZ,weg:1.5,u:[4000,7500],k1:[120,1.1,9],k2:[430,1.4,6],tp:[1100,3400],rauh:.2,sp:1},
    mercedes:{z:8,folge:KREUZ,weg:1.15,u:[3700,7000],k1:[92,1.2,11],k2:[300,1.3,7],tp:[800,2500],rauh:.13,sp:1.2},
    aston:{z:8,folge:KREUZ,weg:.8,u:[4000,7200],k1:[150,1.2,7],k2:[620,1.8,8],tp:[1200,3300],rauh:.12,pf:.35,sp:.7},
    bmw:{z:6,folge:[0,1,0,1,0,1],weg:.35,u:[4200,7400],k1:[190,1.3,6],k2:[880,2.2,8],tp:[1500,3900],rauh:.09,pf:.6,sp:.6},
    porsche:{z:6,folge:[0,1,0,1,0,1],weg:.6,u:[5200,9300],k1:[290,1.2,4],k2:[1650,1.9,10],tp:[2100,6200],rauh:.16,sp:.5},
    ferrari:{z:6,folge:[0,1,0,1,0,1],weg:.15,u:[4900,8300],k1:[240,1.4,7],k2:[1180,2.4,9],tp:[1900,5000],rauh:.07,pf:.8,sp:.5},
    lamborghini:{z:8,folge:WECHSEL,weg:.25,u:[5000,9200],k1:[210,1.2,6],k2:[1400,1.6,8],tp:[2000,5600],rauh:.14,pf:.3,sp:.9},
    mclaren:{z:8,folge:WECHSEL,weg:.5,u:[4400,8000],k1:[165,1.3,8],k2:[720,2.6,9],tp:[1500,4000],rauh:.08,pf:1,sp:.4},
    audi:{z:10,folge:WECHSEL,weg:.3,u:[4800,8600],k1:[230,1.2,6],k2:[980,1.8,8],tp:[1900,5200],rauh:.1,sp:.6},
    kart:{z:1,folge:[0],weg:0,u:[5200,11500],k1:[420,1.3,6],k2:[1250,1.5,6],tp:[1300,3000],rauh:.2,sp:0} };
  const BASIS=6000, puffer={};
  function schleife(sr,q){ const T=120/BASIS,ZY=14,n=Math.round(T*ZY*sr),d=new Float32Array(n); let s=11;const zu=()=>(s=s*16807%2147483647)/2147483647; for(let z=0;z<ZY;z++)for(let i=0;i<q.z;i++){ const seite=q.folge[i],t0=((z+i/q.z)*T+seite*q.weg/1000)*sr,a=(seite?.8:1)*(1+(zu()-.5)*q.rauh*1.6),tau=sr*.0011*(1+(zu()-.5)*q.rauh),L=Math.round(tau*8); let r=0; for(let j=0;j<L;j++){const x=j/tau;r+=((zu()*2-1)-r)*.35;d[Math.floor(t0+j)%n]+=a*((1-x)*Math.exp(-x)*Math.min(1,j/5)+r*q.rauh*Math.exp(-x*.6));} }
    let e=0;for(const x of d)e+=x*x;e=.18/Math.sqrt(e/n);for(let i=0;i<n;i++)d[i]*=e; return d; }
  const lade=(x,q,name)=>{ const p=puffer[name+x.sampleRate]??=schleife(x.sampleRate,q),b=x.createBuffer(1,p.length,x.sampleRate); b.getChannelData(0).set(p); return b; };
  // Eine Stimme: setz(drehzahl 0..1, last 0..1, pegel 0..1)
  function motor(marke,x=ac(),ziel=haupt){ if(!x)return null; const q=M[marke]||M.audi,s=x.createBufferSource(),fi=(typ,[f,g,d])=>{const b=x.createBiquadFilter();b.type=typ;b.frequency.value=f;b.Q.value=g;if(d)b.gain.value=d;return b;},k1=fi('peaking',q.k1),k2=fi('peaking',q.k2),hp=fi('highpass',[55,.7]),tp=fi('lowpass',[q.tp[0],.5]),g=x.createGain(); s.buffer=lade(x,q,M[marke]?marke:'audi');s.loop=true;s.playbackRate.value=q.u[0]/BASIS;g.gain.value=0;s.connect(k1).connect(k2).connect(hp).connect(tp).connect(g).connect(ziel);s.start();
    let pf=null,pg=null;if(q.pf){pf=x.createOscillator();pg=x.createGain();pf.frequency.value=2600;pg.gain.value=0;pf.connect(pg).connect(g);pf.start();} let ul=0,ll=0,knall=0;
    return {marke,setz(u,last,pegel){ const t=x.currentTime;u=Math.max(0,Math.min(1.05,u));const r=(q.u[0]+(q.u[1]-q.u[0])*u)/BASIS;s.playbackRate.setTargetAtTime(r,t,.035);tp.frequency.setTargetAtTime(q.tp[0]+(q.tp[1]-q.tp[0])*(.25+.75*last)*(.45+.55*u),t,.06);g.gain.setTargetAtTime(pegel*(.45+.55*last)*.3,t,.07);if(pf){pf.frequency.setTargetAtTime(2400+3400*u,t,.15);pg.gain.setTargetAtTime(.022*q.pf*last*u,t,.12);}
        if(q.sp&&ll>.5&&last<.3&&ul>.6&&pegel>.2&&t-knall>.5){knall=t;for(let i=0;i<3;i++)plopp(x,ziel,t+.05+i*.085+(i%2)*.03,.055*q.sp*pegel);} ul=u;ll=last; },
      aus(){ const t=x.currentTime;g.gain.setTargetAtTime(0,t,.04);s.stop(t+.3);pf?.stop(t+.3); } }; }
  let rau=null; function plopp(x,ziel,t,a){ if(!rau||rau.sampleRate!==x.sampleRate){rau=x.createBuffer(1,x.sampleRate*.12,x.sampleRate);const d=rau.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/d.length*7);} const s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain();s.buffer=rau;f.type='lowpass';f.frequency.value=700;g.gain.value=a;s.connect(f).connect(g).connect(ziel);s.start(t); }
  // Tempo in Drehzahl: sechs Gänge, oben raus wird geschaltet
  const GANG=[0,15,24,33,42,51,64]; const dreh=v=>{ const i=Math.max(0,GANG.findIndex((x,j)=>v>=x&&v<(GANG[j+1]??999))),a=GANG[i],b=GANG[i+1]??80; return {i,u:i?.38+.62*(v-a)/(b-a):Math.max(.05,v/b)}; };
  // Rennen: das eigene Auto vorn, das nächste fremde Auto leise dahinter
  let ich=null,er=null,va=0,vt=0,gang=0,schalt=0,last=.5;
  function rennen(o){ const x=ac(); if(!x){stille();return;} if(ich?.marke!==o.marke){ich?.aus();ich=motor(o.marke);} const t=x.currentTime,dt=t-vt; if(dt>.04){const a=(o.v-va)/dt;last+=((a>.4?1:a<-2?.05:.6)-last)*Math.min(1,dt*9);va=o.v;vt=t;} const d=dreh(o.v);if(d.i!==gang){if(d.i>gang)schalt=t+.07;gang=d.i;} const da=o.still?0:Math.min(1,14/Math.max(14,o.weit)); ich.setz(d.u,t<schalt?.05:last,da);
    const e=o.gegner&&!o.still?o.gegner:null; if(e&&er?.marke!==e.marke){er?.aus();er=motor(e.marke);} if(er){if(e){const q=dreh(e.v);er.setz(q.u*.97,.7,.42*Math.min(1,9/Math.max(9,e.weit)));}else er.setz(.3,0,0);} }
  function stille(){ ich?.aus();er?.aus();ich=er=null; }
  // ---------- Menümusik: drei eigene, ruhige Stücke ----------
  // a Akkorde je Takt, m Melodie in Achteln (0 = Pause, - = halten), b Grundton je Takt
  const ST=[ {name:'Boxengasse',bpm:98,a:[[53,60,64,69],[55,59,62,69],[57,60,64,67],[52,59,62,67],[53,60,64,69],[55,59,62,69],[48,55,64,67],[48,55,62,67]],b:[41,43,45,40,41,43,36,36],m:['76 0 72 0 69 0 72 74','74 - 0 71 0 67 0 0','72 0 72 74 0 76 0 72','71 - - 0 67 69 71 0','72 0 69 0 72 0 76 77','79 - 0 74 0 71 74 0','72 - - - 0 67 69 72','74 - 72 - - 0 0 0']},
    {name:'Abendrunde',bpm:88,a:[[50,57,61,66],[47,54,57,62],[43,50,54,59],[45,52,57,61],[50,57,61,66],[42,49,57,61],[43,50,54,59],[45,52,55,61]],b:[38,35,43,33,38,42,43,33],m:['0 0 78 - 76 0 73 0','74 - - 0 0 73 71 69','71 0 0 74 0 78 0 74','73 - - 0 69 0 0 0','0 0 78 - 81 0 78 0','76 - 73 0 0 69 73 0','74 0 71 0 74 0 76 78','76 - - - 0 0 0 0']},
    {name:'Morgensonne',bpm:108,a:[[52,59,64,67],[48,55,64,67],[55,59,62,67],[50,57,62,66],[52,59,64,67],[48,55,64,67],[57,60,64,69],[50,57,62,66]],b:[40,36,43,38,40,36,45,38],m:['71 0 74 0 76 0 0 74','0 76 0 74 71 0 67 0','69 0 71 0 74 0 0 71','69 - - 0 0 66 67 69','71 0 74 0 76 0 0 79','0 76 0 74 76 0 74 0','72 0 71 0 69 0 67 0','69 - - - 0 0 0 0']} ];
  const HZ=n=>440*2**((n-69)/12);
  // Es wird immer nur der nächste Takt gesetzt: kostet kaum Rechenzeit und keinen Speicher
  const TK=24; function instrument(x,ziel){ const sr=x.sampleRate,raus=x.createGain(); raus.connect(ziel); const echo=x.createDelay(1),eg=x.createGain(),ef=x.createBiquadFilter(),es=x.createGain(); eg.gain.value=.34;ef.type='lowpass';ef.frequency.value=2100;es.gain.value=.4;echo.connect(ef).connect(eg).connect(echo);ef.connect(es).connect(raus);
    const flaeche=x.createGain(),ff=x.createBiquadFilter();ff.type='lowpass';ff.frequency.value=620;ff.Q.value=.4;flaeche.connect(ff).connect(raus);
    const note=(typ,f,t,d,a,an,ab,z,pan=0,verst=0)=>{const o=x.createOscillator(),g=x.createGain();o.type=typ;o.frequency.value=f;o.detune.value=verst;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+an);g.gain.setValueAtTime(a,t+Math.max(an,d-ab));g.gain.linearRampToValueAtTime(0,t+d+.02);let q=o.connect(g);if(pan){const p=x.createStereoPanner();p.pan.value=pan;q=q.connect(p);}for(const y of [z].flat())q.connect(y);o.start(t);o.stop(t+d+.05);}, zupf=(f,t,a,lang,z,pan)=>{for(const [m,k,l] of [[1,1,1],[2,.28,.5],[3,.1,.25]]){const o=x.createOscillator(),g=x.createGain(),p=x.createStereoPanner();o.type=m===1?'triangle':'sine';o.frequency.value=f*m;p.pan.value=pan;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*k,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+lang*l);o.connect(g).connect(p);for(const y of z)p.connect(y);o.start(t);o.stop(t+lang*l+.02);}};
    const rb=x.createBuffer(1,Math.round(sr*.3),sr),rd=rb.getChannelData(0);let zs=5;for(let i=0;i<rd.length;i++){zs=zs*16807%2147483647;rd[i]=zs/1073741823.5-1;} const rausch=(t,f,typ,d,a,pan=0)=>{const s=x.createBufferSource(),q=x.createBiquadFilter(),g=x.createGain(),p=x.createStereoPanner();s.buffer=rb;q.type=typ;q.frequency.value=f;q.Q.value=.8;p.pan.value=pan;g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0003,t+d);s.connect(q).connect(g).connect(p).connect(raus);s.start(t);s.stop(t+d+.01);};
    return {raus,takt(S,t,s){ const ach=30/S.bpm,takt=ach*8; echo.delayTime.setValueAtTime(ach*1.5,s); ff.frequency.setTargetAtTime(620+(t>=8&&t<20?420:0),s,1.2);for(let k=0;k<4;k++){flaeche.gain.setTargetAtTime(t>=8&&t<22?.55:1,s+k*ach*2,.015);flaeche.gain.setTargetAtTime(1,s+k*ach*2+.07,.13);}
      const i=t%8,A_=S.a[i],voll=t>=8&&t<20,leise=t>=20; A_.forEach((n,j)=>{note('sawtooth',HZ(n),s,takt*1.02,.034,.35,.5,flaeche,(j-1.5)*.35,-6);note('sawtooth',HZ(n),s,takt*1.02,.034,.35,.5,flaeche,(1.5-j)*.35,7);});
      if(t>=2||leise)for(const [k,l,o] of voll?[[0,2.6,0],[3,1,0],[4,1.6,0],[6,1.2,12]]:[[0,6,0]])note('sine',HZ(S.b[i]+o),s+k*ach,l*ach,.17,.012,.08,raus);
      for(let k=0;k<8;k++){const n=A_[[0,2,1,3,2,1,3,2][k]]+12;if(t>=4||k%2===0)zupf(HZ(n),s+k*ach+(k%2)*.012,voll?.045:.036,.42,[raus,echo],k%2?.45:-.45);}
      if(t>=8&&t<22||t>=22&&t<24&&t%2===0){const w=S.m[i].split(' ');w.forEach((n,k)=>{if(+n){let l=1;while(w[k+l]==='-')l++;zupf(HZ(+n),s+k*ach,.11,.55+l*.3,[raus,echo],.06);}});}
      if(voll){for(const k of [0,4]){const z=s+k*ach,o=x.createOscillator(),g=x.createGain();o.frequency.setValueAtTime(125,z);o.frequency.exponentialRampToValueAtTime(44,z+.11);g.gain.setValueAtTime(.24,z);g.gain.exponentialRampToValueAtTime(.001,z+.26);o.connect(g).connect(raus);o.start(z);o.stop(z+.28);} for(const k of [2,6])rausch(s+k*ach,1500,'bandpass',.16,.075); } if(t>=6&&t<21)for(let k=0;k<8;k++)rausch(s+k*ach+(k%2)*.014,7500,'highpass',k%2?.05:.03,k%2?.028:.015,.2);  return takt; }}; }
  const PEGEL=1; let spiel=null,soll=false,nr=0;
  function weiter(){ if(!soll||!c||c.state!=='running')return; const j=c.currentTime; spiel??={i:instrument(c,mus),t:0,s:j+.15,an:true}; if(spiel.s<j){spiel.s=j+.15;if(!spiel.an){spiel.t=0;nr++;}} spiel.an=true; while(spiel.s<j+1.6){ spiel.s+=spiel.i.takt(ST[nr%ST.length],spiel.t,spiel.s); if(++spiel.t>=TK){spiel.t=0;nr++;spiel.s+=1.4;} } }
  // an = Menü sichtbar, leiser = Übungen und Filme
  function musik(an,leiser=1){ const v=st().ton?kurve(st().musik??.5)*.62*leiser:0; soll=an&&v>0; if(!c||c.state!=='running')return; mus.gain.setTargetAtTime(soll?v:0,c.currentTime,soll?.8:.3); if(soll)weiter();else if(spiel)spiel.an=false; }
  function laut(v){ st().laut=v; if(haupt)haupt.gain.setTargetAtTime(kurve(v),c.currentTime,.03); }
  return {ac,get ziel(){return haupt},motor,rennen,stille,musik,laut,M,ST,schleife,instrument,dreh,get lage(){return {spielt:!!spiel?.an,takt:spiel?.t,nr,mus:mus?.gain.value,zustand:c?.state};}}; };
