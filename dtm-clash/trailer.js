// Mini-Trailer bei der Einfahrt in die Box, dazu die Kamera bei Entscheidungen
const Trailer=(()=>{
  const T=THREE, klemm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), weich=u=>{u=klemm(u);return u*u*(3-2*u);}, misch=(a,b,u)=>a+(b-a)*u, DAUER=6, SCHNITT=[0,1.55,2.95,4.35];
  let f=null,K=null;
  const ort=(S,c)=>{const x=((c.d%S.L)+S.L)%S.L;return x>S.L/2?x-S.L:x;};
  function los(k,c){ K=k; const v=K.v3(),R=K.R(),S=R?.S; if(f||!v?.sc||v.teil||v.regie||v.foto||!c||c.boxPos==null||K.ruhig)return false; const x0=ort(S,c); if(c.boxPos-x0<12)return false;
    f={c,S,v,t:0,x0,sz:-1,rate:1,neu:Sim.REIFEN[c.box||c.reifen],alt:Sim.REIFEN[c.reifen]}; const e=f.e=document.createElement('div'); e.id='film'; e.innerHTML='<i class="f-oben"></i><i class="f-unten"></i><div class="f-tx"></div><button class="f-weg">Überspringen</button>'; $h().append(e); $h().classList.add('film'); e.addEventListener('pointerdown',q=>{q.preventDefault();q.stopPropagation();ende();}); v.film=kamera; v.kb=null; K.mass(); K.ton('duell'); return true; }
  const $h=()=>document.querySelector('#hud');
  function ende(){ if(!f)return; const {v,e}=f; f=null; v.film=null; v.kb=null; e.classList.add('zu'); $h()?.classList.remove('film'); setTimeout(()=>e.remove(),260); K.mass(); }
  const rad=r=>`<span class="f-rad" style="--r:${r.farbe}">${r.k}</span>`;
  function text(i){ const c=f.c,n=K.esc(c.fahrer.name.split(' ').slice(-1)[0]),q=f.e.querySelector('.f-tx'); q.className='f-tx s'+i; q.innerHTML=[`<small>Platz ${c.platz}, ${n}</small><b>Boxenstopp</b>`,`<small>Die Crew steht bereit</small><b class="f-r">${rad(f.alt)}<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 12h32M25 3l10 9-10 9"/></svg>${rad(f.neu)}</b>`,`<small>Tempolimit in der Boxengasse</small><b><span class="f-v">60</span> km/h</b>`,`<small>${c.stopps?'Noch ein Stopp':'Pflichtstopp'}</small><b>Jetzt zählt es</b>`][i]; K.ton(i?'box':'karte'); }
  // Das Rennen läuft im Trailer so schnell weiter, dass das Auto genau am Ende auf seinem Platz steht
  function takt(dt,tempo){ const {c,S}=f; f.t+=dt; const x=ort(S,c),rest=c.boxPos-x; if(c.zustand!=='box'||c.gehalten||f.t>DAUER+3||rest<.25&&c.v<.8){ende();return dt;}
    const n=SCHNITT.filter(q=>f.t>=q).length-1; if(n!==f.sz){f.sz=n;text(n);} const soll=klemm(rest>9.5?(rest-9)/16.5/Math.max(.3,SCHNITT[3]-.1-f.t):(rest/5.2+.35)/Math.max(.45,DAUER-f.t),.2,2.6); f.rate+=(soll-f.rate)*(1-Math.exp(-dt*7)); const e=f.e.querySelector('.f-v'); if(e){const z=Math.min(60,Math.round(c.v*3.6))+'';if(e.textContent!==z)e.textContent=z;} return dt*f.rate; }
  function kamera(z,b,fs,g,schmal){ const {v,S,c}=f,I=S.innen,s=f.sz,u=(f.t-SCHNITT[Math.max(0,s)])/((SCHNITT[s+1]||DAUER)-SCHNITT[Math.max(0,s)]),eng=schmal>1,D=S.L*Math.round((c.d-ort(S,c))/S.L);
    if(s<=0){ f.a??=c.d+Math.min(21,(c.boxPos-f.x0)*.34); v.punkt(f.a,I*(Boxen.kante(S,ort(S,{d:f.a}))-1.2),z);z.y+=.62+u*.35; v.punkt(fs.d+.4,fs.l,b);b.y+=.62; return klemm(2*Math.atan((eng?4.6:3)/z.distanceTo(b))*57.3,eng?26:16,eng?84:62); }
    if(s===1){ v.punkt(D+c.boxPos+misch(5.4,2.4,weich(u)),I*(eng?10.2:10.9),z);z.y+=misch(1.05,1.5,u); v.punkt(D+c.boxPos+misch(.8,-.6,u),I*17,b);b.y+=1.35; return eng?66:50; }
    if(s===2){ v.punkt(fs.d+misch(4.4,3.1,u),fs.l-I*misch(1.7,2.2,u),z);z.y+=misch(.42,.75,u); v.punkt(fs.d+.2,fs.l+I*.25,b);b.y+=.62; return eng?70:52; }
    const w=weich(u); v.punkt(misch(fs.d-10,D+c.boxPos+6.4,w),I*misch(10.5,eng?9:9.2,w),z);z.y+=misch(7.6,eng?3.3:2.5,w); v.punkt(misch(fs.d+4,D+c.boxPos+.2,w),I*misch(fs.l*I,15.3,w),b);b.y+=.75; return eng?62:48; }

  // ---------- Kamera bei Entscheidungen: hoch und schräg dahinter, man sieht beide Autos und die Kurve davor ----------
  const mitte=(v,nr)=>v.autos.get(nr)?.s;
  function blickDuell(v,z,b,schmal,dt){ const q=v.duell,A=mitte(v,q.a),B=mitte(v,q.b); q.t=(q.t||0)+dt; const vorn=Math.max(A.d,B.d),hint=Math.min(A.d,B.d),eng=schmal>1,e=weich(q.t/1.1),l=(A.l+B.l)/2; q.l=(q.l??l)+(l-(q.l??l))*(1-Math.exp(-dt*3)); v.punkt(hint-misch(6.5,eng?14.6:10.2,e),q.l*.55-(q.s||0)*1.1,z);z.y+=misch(3.2,eng?7.9:5.8,e); z.y=Math.max(z.y,v.hoehe(z.x,z.z)+2.5); v.punkt(vorn+(eng?4.5:7),q.l*.5,b);b.y-=eng?.2:.4; return eng?56:50; }
  function blickLage(v,z,b,fs,schmal,dt){ const q=v.lageT=(v.lageT||0)+dt,eng=schmal>1,e=weich(q/.9); v.punkt(fs.d-misch(6,eng?9.6:8.4,e),v.kl*.7,z);z.y+=misch(2.8,eng?5.6:4.5,e); v.punkt(fs.d+15,v.kl*.5,b);b.y-=.1; return eng?60:54; }
  return {los,takt,ende,blickDuell,blickLage,get an(){return !!f;}};
})();
