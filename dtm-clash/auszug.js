// Der Weg ins Rennen: das Auto rollt aus der Garage, danach die Startampel mit der eigenen Reaktion
const Auszug=K=>{
  const T=THREE,klemm=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),misch=(a,b,u)=>a+(b-a)*u,weich=u=>{u=klemm(u);return u*u*(3-2*u);},DAUER=4.7,SCHNITT=2.75;
  let f=null;
  // Lage der Garagen wie in boxen.js
  const garage=(S,n,c)=>{const B=S.L*S.box,W=B*1.6/n;return -B*.72-W/2+(c.i+.5)*W;};
  function los(v,R,c,danach){ if(!v?.sc||!v.boxen||!c)return false; const S=v.S,m=garage(S,R.autos.length,c),P=[];
    // Weg: gerade aus der Garage, Bogen in die Gasse, dann geradeaus. [entlang, quer]
    const A=[[m,21.7],[m,16.2],[m+.4,11.2],[m+7,10.6]]; for(let i=0;i<=60;i++){const u=i/60,w=1-u;P.push([0,1].map(k=>w*w*w*A[0][k]+3*w*w*u*A[1][k]+3*w*u*u*A[2][k]+u*u*u*A[3][k]));} for(let i=1;i<=50;i++)P.push([m+7+i,10.6]);
    const L=[0]; for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    f={v,R,c,S,m,P,L,t:0,s:0,danach,a:new T.Vector3(),b:new T.Vector3()}; const e=f.e=document.createElement('div'); e.id='film'; e.innerHTML='<i class="f-oben"></i><i class="f-unten"></i><button class="f-weg">Überspringen</button>'; const h=K.$('#hud'); h.append(e); h.classList.add('film'); e.addEventListener('pointerdown',q=>{q.preventDefault();q.stopPropagation();ende();}); v.film=kamera; v.auszug=c; v.kb=null; return true; }
  function ende(){ if(!f)return; const {v,R,e,danach}=f; f=null; v.film=null;v.auszug=null;v.kb=null;v.kc=null; for(const c of R.autos){const g=v.autos.get(c.fahrer.nr);if(g)g.raeder.forEach(q=>q.rotation.y=0);} e.classList.add('zu'); K.$('#hud')?.classList.remove('film'); setTimeout(()=>e.remove(),260); danach(); }
  const stelle=(s,z)=>{ const {P,L}=f; let i=1; while(i<L.length-1&&L[i]<s)i++; const u=klemm((s-L[i-1])/(L[i]-L[i-1])); return [misch(P[i-1][0],P[i][0],u),misch(P[i-1][1],P[i][1],u)]; };
  function setz(g,p,q){ const I=f.S.innen; f.v.punkt(p[0],I*p[1],f.a); f.v.punkt(q[0],I*q[1],f.b); g.position.copy(f.a); g.rotation.set(0,Math.atan2(f.b.x-f.a.x,f.b.z-f.a.z),0); }
  function bild(dt,t){ const q=f; q.t+=dt; if(q.t>=DAUER)return ende(); if(!q.w&&q.t>DAUER-.42){q.w=1;q.e.insertAdjacentHTML('beforeend','<i class="w-wisch"></i>');} if(!q.k&&q.t>.9){q.k=1;K.ton('duell');} q.ds=(1.75*Math.max(0,q.t-.85)**2)-q.s; q.s+=q.ds; q.v.bild(q.c,0,t,1); }
  // Wird kurz vor dem Zeichnen gerufen: Autos in die Garagen, das eigene auf seinen Weg
  function kamera(z,b,fs,g,schmal){ const {v,R,S,c,m,s,t}=f,I=S.innen,n=R.autos.length,eng=schmal>1;
    for(const o of R.autos){const h=v.autos.get(o.fahrer.nr);if(!h||o===c)continue;const x=garage(S,n,o);setz(h,[x,21.7],[x,20]);}
    const p=stelle(s),q=stelle(s+1.4); setz(g,p,q); const r=stelle(s+3.4),w=Math.atan2(r[0]-q[0],q[1]-r[1])-Math.atan2(q[0]-p[0],p[1]-q[1]); g.raeder.forEach((e,i)=>{e.w.rotation.x=(e.w.rotation.x+(f.ds||0)/.35)%6.2832;if(i<2)e.rotation.y=klemm(-I*w*.9,-.5,.5);});
    if(t<SCHNITT){ const u=weich(t/SCHNITT); v.punkt(m+misch(-2.2,-3.4,u),I*misch(eng?8.4:9.6,eng?8.2:9,u),z);z.y+=misch(1,1.5,u); v.punkt(misch(m,p[0],.75),I*misch(18,p[1],.75),b);b.y+=.75; return eng?57:52; }
    const u=weich((t-SCHNITT)/(DAUER-SCHNITT)); v.punkt(p[0]-misch(6.4,8.6,u),I*misch(11.6,10.9,u),z);z.y+=misch(1.1,2.5,u); v.punkt(p[0]+6,I*10.5,b);b.y+=.7; return eng?62:50; }
  return {los,bild,ende,get an(){return !!f;}};
};
// Fliegender Start: Rot baut sich auf, dann Grün. Wie schnell man drückt, entscheidet über den Schwung der eigenen Autos
const Startampel=K=>{
  let q=null; const an=()=>K.V()?.modus!=='show'&&K.st().selbst!==false;
  // Vor dem Rennen: wann es grün wird. Das Feld startet entsprechend weiter hinten, die Startplätze bleiben gleich
  function plan(R){ q?.e?.remove(); q=null; if(!an())return; const T=4+K.rnd(0,1.5),x=20*(T-4); R.startT=-T; for(const c of R.autos){c.d-=x;c.vd=c.d;} }
  function auf(R){ if(!an()||R.gruen)return; const zwei=K.zwei(),e=document.createElement('div'); e.id='start'; e.innerHTML=`<div class="st-l" aria-hidden="true">${'<i></i>'.repeat(5)}</div><div class="st-k">${(zwei?[0,1]:[0]).map(i=>`<button data-start="${i}" ${zwei?`class="sp${i+1}"`:''}><span>Warte</span><small>${zwei?K.esc(K.st().namen[i]):'Drück, sobald es grün wird'}</small></button>`).join('')}</div>`; K.$('#hud').append(e); K.$('#hud').classList.add('start'); q={R,e,n:0,T0:R.t,T:-R.startT,l:[...e.querySelectorAll('.st-l i')],k:[...e.querySelectorAll('button')],da:[]}; e.addEventListener('pointerdown',x=>{const b=x.target.closest('button');if(b){x.preventDefault();x.stopPropagation();druck(+b.dataset.start);}}); }
  const zeig=(i,k,a,b)=>{const e=q.k[i];e.classList.add('fertig',k);e.innerHTML=`<span>${a}</span><small>${b}</small>`;};
  function druck(i){ if(!q||q.da[i]!=null||!q.k[i]||!K.laeuft())return; const M=K.zwei()?[K.meine()[i]]:K.meine();
    if(!q.gruen){ q.da[i]=-1; for(const c of M)Sim.starten(q.R,c,-1); zeig(i,'frueh','Frühstart!','Dein Auto kommt schlechter weg'); K.ton('crash'); return; }
    const s=(performance.now()-q.gruen)/1000,n=s<.32?3:s<.46?2:s<.7?1:0; q.da[i]=s; for(const c of M)Sim.starten(q.R,c,n); zeig(i,'gut',['Etwas spät','Guter Start','Starker Start!','Raketenstart!'][n],s.toFixed(3).replace('.',',')+' Sekunden'); K.ton(n>1?'gruen':'karte'); try{navigator.vibrate?.(30);}catch{} }
  function lauf(){ if(!q)return; const {R,e}=q; if(!e.isConnected){q=null;return;} if(!q.gruen){ const n=Math.min(5,Math.floor((R.t-q.T0)/((q.T-q.T0-1)/5))); while(q.n<n){q.l[q.n++].className='an';K.ton('box');} if(R.gruen){ q.gruen=performance.now(); e.classList.add('gruen'); K.$('.st-l',e).classList.add('los'); q.k.forEach((b,i)=>{if(q.da[i]==null)b.firstChild.textContent='Jetzt!';}); } return; }
    const z=(performance.now()-q.gruen)/1000; if(!q.zu&&z>1.6){ q.k.forEach((b,i)=>{if(q.da[i]==null){q.da[i]=9;zeig(i,'spaet','Verschlafen','Nächstes Mal schneller drücken');}}); q.zu=z; } if(q.zu&&z>q.zu+1&&!q.aus){q.aus=1;e.classList.add('weg');K.$('#hud').classList.remove('start');const w=q;setTimeout(()=>{e.remove();if(q===w)q=null;},320);} }
  addEventListener('keydown',x=>{ if(!q||x.repeat||x.target.matches?.('input'))return; const k=x.key.toUpperCase(),i=K.zwei()?['W','I'].indexOf(k):[' ','W','ENTER'].includes(k)?0:-1; if(i>=0&&q.da[i]==null){x.preventDefault();x.stopImmediatePropagation();druck(i);} },true);
  return {plan,auf,lauf,druck,get q(){return q;}};
};
