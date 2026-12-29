// Qualifying zum Selberfahren: eine schnelle Runde je Fahrer, vier Bremspunkte. Kein Zufall, nur Fahrer, Auto und Timing zählen
const Quali=K=>{ const {$,esc,ton}=K; let q=null;
  const WERT={perfekt:-.0028,gut:-.0006,mies:.0032};
  // Die vier härtesten Bremszonen der Strecke. d ist die Stelle, an der gebremst werden muss
  function punkte(S){ const l=[],n=S.N,w=Math.round(26/S.ds); for(let i=0;i<n;i++){ let min=true; for(let k=1;k<=w;k++)if(S.V[(i+k)%n]<S.V[i]||S.V[(i-k+n)%n]<=S.V[i]){min=false;break;} if(!min)continue; let j=i; while(i-j<n/2&&S.V[(j-1+n)%n]>S.V[(j+n)%n])j--; const d=j*S.ds; if(d>70&&d<S.L-40)l.push({d,ab:S.V[j]-S.V[i]}); }
    const x=[]; for(const p of l.sort((a,b)=>b.ab-a.ab))if(x.length<4&&x.every(o=>Math.abs(o.d-p.d)>65))x.push(p); return x.sort((a,b)=>a.d-b.d); }
  function auf(V,liste,danach){ q={V,liste,danach,i:-1,bereit:false}; K.v3().laedt=true; naechster(); }
  const platz=z=>q.V.q.filter(x=>x.e!==q.e&&x.zeit<z).length+1, zeitJetzt=()=>q.basis+q.arten.reduce((a,x)=>a+WERT[x],0);
  function naechster(){ q.i++; if(q.i>=q.liste.length)return schluss(); const {V}=q,e=q.e=V.q.find(x=>x.e.fahrer.nr===q.liste[q.i]).e,v3=K.v3(),S=V.S; q.bereit=false; q.fertig=false; q.arten=[]; q.k=0; q.f=1; q.acc=0; q.basis=K.Sim.qualiZeit(e); q.p=punkte(S); q.g=(2.6+e.werte[0]*.02)*[1.3,1,.8][K.st().stufe??1];
    const r=q.r=K.Sim.neu(S,[e],{[e.fahrer.nr]:{reifen:V.wx[0]>.45?'regen':'soft'}},V.wx.map(()=>V.wx[0])),c=q.c=r.autos[0]; r.show=true;r.gruen=true;r.t=60;r.startT=0;r.reihe=[c]; Object.assign(c,{d:-150,vd:-150,lat:0,vl:0,v:44,startD:-1e5,luft:0,sprit:40,auto_:false});
    K.bild(`<div class="q-kopf"><small>Qualifying</small><b>${esc(K.name(e.fahrer))}</b></div><div class="q-platz"><small>Aktuell</small><b id="q-pl"></b></div><div class="q-punkte">${q.p.map(()=>'<i></i>').join('')}</div><div id="q-ruf" role="status"></div><div id="pulte" class="q-pult"><p id="q-text">Tippe, wenn dein Auto auf dem grünen Feld ist.</p><div class="ak-bahn"><u></u><u class="p"></u><i></i></div><button class="cta" data-a="bremse"><span>Bremsen!</span></button><button class="zwei" data-a="qWeg">Ingenieur fahren lassen</button></div>`,c);
    const bahn=$('.q-pult .ak-bahn').children; for(const [x,b] of [[bahn[0],q.g*3],[bahn[1],q.g]]){x.style.left=(90-b)/115*100+'%';x.style.width=b*2/115*100+'%';} stand();
    K.laden(V,r,()=>{ if(!q||q.r!==r)return; v3.kamera='jagd'; v3.bremsfeld(q.p,q.g); q.bereit=true; ruf('Fliegende Runde!',''); }); }
  const ruf=(t,a)=>{const e=$('#q-ruf');if(!e)return;e.textContent=t;e.className='';void e.offsetWidth;e.className='an '+a;};
  function stand(){ const e=$('#q-pl'); if(e)e.textContent='Platz '+platz(zeitJetzt()); }
  function werte(x){ const p=q.p[q.k],a=Math.abs(x)<=q.g?'perfekt':Math.abs(x)<=q.g*3?'gut':'mies'; q.arten.push(a); $('.q-punkte').children[q.k].className=a; q.k++; if(a==='perfekt')q.c.siegT=1.1; else if(a==='mies'){ if(x>0){q.c.fehlerT=.9;}else q.c.opferT=1.6; } ruf(a==='perfekt'?'Perfekt!':a==='gut'?x<0?'Etwas früh':'Etwas spät':x<0?'Viel zu früh!':'Zu spät!',a); ton(a==='perfekt'?'perfekt':a==='gut'?'box':'daneben'); stand(); }
  function bremse(){ if(!q?.bereit||q.fertig||q.k>=q.p.length||performance.now()-(q.tipp||0)<380)return; q.tipp=performance.now(); const x=q.c.d-q.p[q.k].d; if(x<-90)return; werte(x); }
  function lauf(dt,t,roh){ if(!q?.bereit)return; const c=q.c,p=q.p[q.k],x=p?c.d-p.d:-999; if(p&&x>q.g*3+2)werte(x);
    const z=q.fertig?.25:p&&x>-80?.5:1.55; q.f+=(z-q.f)*(1-Math.exp(-dt*(z<q.f?9:3))); q.acc+=dt*q.f; while(q.acc>=1/60){K.Sim.schritt(q.r,1/60);q.acc-=1/60;} q.r.ereignisse.length=0;
    const n=$('.q-pult .ak-bahn i'),an=p&&x>-90; if(n){n.style.left=an?(90+Math.min(25,x))/115*100+'%':'0%';$('.q-pult').classList.toggle('heiss',!!an);}
    if(!q.fertig&&c.d>=q.r.S.L)ziel(); const v=K.v3(); v.messen(roh); v.bild(c,dt*q.f,t,Math.min(1,q.acc*60)); }
  function ziel(){ q.fertig=true; const V=q.V,z=zeitJetzt(),x=V.q.find(x=>x.e===q.e); x.zeit=x.zeit0=z; x.selbst=true; V.q.sort((a,b)=>a.zeit-b.zeit); const pl=V.q.indexOf(x)+1,n=q.arten.filter(a=>a==='perfekt').length,vor=V.q[pl-2]; ton(n>2?'sieg':'gruen'); if(pl===1)K.konfetti();
    $('#pulte').innerHTML=`<div class="q-erg"><div><small>Startplatz</small><b>${pl}</b></div><div><small>Rundenzeit</small><b>${K.zeit(z*V.S.real)}</b></div></div><p>${n} von ${q.p.length} Bremspunkten perfekt${vor?`. ${K.zeit((z-vor.zeit)*V.S.real).replace(/^0:0?/,'')} s fehlen auf ${esc(vor.e.fahrer.name)}`:'. Pole-Position!'}</p><button class="cta" data-a="qWeiter"><span>${q.i+1<q.liste.length?'Nächster Fahrer':'Weiter zum Rennen'}</span></button>`; K.mass(); K.sprich(pl===1?'Pole-Position! Wahnsinnsrunde!':`Startplatz ${pl}.`); }
  function weiter(){ if(q)naechster(); } function weg(){ if(q&&!q.fertig)naechster(); }
  function schluss(){ const d=q.danach; K.v3().bremsfeld(null); q=null; d(); }
  addEventListener('pointerdown',e=>{ if(!q?.bereit||q.fertig||e.button)return; const b=e.target.closest?.('button'); if(b&&b.dataset.a!=='bremse')return; e.preventDefault(); bremse(); });
  addEventListener('keydown',e=>{ if(!q?.bereit||e.repeat)return; if(e.target.closest?.('button')&&e.key==='Enter')return; if([' ','Enter','ArrowDown','s','S'].includes(e.key)){ e.preventDefault(); q.fertig?weiter():bremse(); } });
  return {auf,lauf,weiter,weg,bremse,punkte,get an(){return !!q},get q(){return q}};
};
