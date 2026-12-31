// Foto-Auftrag: Im Fotomodus zählt Können. Fünf Dinge machen ein gutes Bild, jedes gibt einen Stern.
// Die besten Bilder liegen klein im Album auf diesem Gerät, nie im Spielstand.
function Fotostudio(K){
  const FACH='dtm-clash-fotos', MAX=12, GELD=80, v=new THREE.Vector3(), {esc,zahl}=K;
  const AUFTRAG=[
    ['kurve','In der Kurve','Fotografiere mitten in einer Kurve',s=>s.kurve],
    ['paar','Beide Autos','Bring deine beiden Autos auf ein Bild',s=>s.paar],
    ['front','Gesicht zeigen','Zeig das Auto von vorne',s=>s.winkel<62],
    ['drei','Volles Feld','Drei Autos auf einem Bild',s=>s.zahl>=3],
    ['heck','Rücklichter','Zeig das Auto von hinten',s=>s.winkel>118],
    ['eng','Rad an Rad','Ein Gegner ganz dicht daneben',s=>s.nah<7],
  ];
  const auftrag=()=>AUFTRAG[(K.st().rennen||0)%AUFTRAG.length];
  // Auto auf dem Bildschirm: acht Ecken des Kastens, Werte von 0 bis 1
  function rahmen(g){ const c=K.v3().cam; let a=9,b=-9,o=9,u=-9; for(let i=0;i<8;i++){ v.set(i&1?1:-1,i&2?1.25:0,i&4?2.35:-2.35).applyMatrix4(g.matrixWorld).project(c); if(v.z>1)return null; a=Math.min(a,v.x);b=Math.max(b,v.x);o=Math.min(o,v.y);u=Math.max(u,v.y); } return {x0:(a+1)/2,x1:(b+1)/2,y0:(1-u)/2,y1:(1-o)/2}; }
  const drin=(r,t=.02)=>r&&r.x0>t&&r.x1<1-t&&r.y0>t&&r.y1<1-t;
  function schau(){ const V=K.v3(),c=K.fokus(),g=V.autos.get(c.fahrer.nr); if(!g)return null; V.cam.updateMatrixWorld(); g.updateMatrixWorld(); const r=rahmen(g),S=K.R().S,p=V.cam.position,dx=p.x-g.position.x,dz=p.z-g.position.z;
    const w=Math.acos(Math.max(-1,Math.min(1,(dx*Math.sin(g.rotation.y)+dz*Math.cos(g.rotation.y))/(Math.hypot(dx,dz)||1))))*57.3; let zahl_=drin(r,-.03)?1:0,nah=99,paar=false;
    for(const q of K.R().autos){ const h=V.autos.get(q.fahrer.nr); if(q===c||!h?.visible)continue; const e=h.position.distanceTo(g.position); if(e>60)continue; h.updateMatrixWorld(); const f=rahmen(h); if(!drin(f,-.02)||f.x1-f.x0<.035)continue; zahl_++; if(q.wer==='ich')paar=drin(r,-.03); nah=Math.min(nah,e); }
    const gr=r?Math.max(r.x1-r.x0,(r.y1-r.y0)*1.15):0;
    return {winkel:w,zahl:zahl_,nah,paar,kurve:Math.abs(S.K[K.idx(S,c.d)])>.006,ganz:drin(r,-.03),gross:drin(r,-.03)&&gr>.3,mitte:r&&Math.abs((r.x0+r.x1)/2-.5)<.3,tief:p.y-g.position.y<1.15,schraeg:w>18&&w<72||w>108&&w<162}; }
  function punkte(){ const s=schau(); if(!s)return null; const a=auftrag(); return [['Groß und ganz im Bild',s.gross],['Schräger Winkel',s.ganz&&s.schraeg],['Kamera tief am Asphalt',s.ganz&&s.tief],['Noch ein Auto mit drauf',s.ganz&&s.zahl>1],[a[1],s.ganz&&a[3](s)]]; }
  const stern='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.700 7.300.9-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.400-5 7.300-.9z"/></svg>', sterne=n=>`<span class="ft-s" role="img" aria-label="${n} von 5 Sternen">${[0,1,2,3,4].map(i=>`<i class="${i<n?'an':''}">${stern}</i>`).join('')}</span>`;
  let letzte='',uhr=0;
  const html=()=>`<div class="ft-l"><p>Auftrag: <b>${auftrag()[2]}</b></p><div class="ft-p"></div></div>`;
  // Läuft mit dem Bild mit, malt aber nur neu, wenn sich etwas geändert hat
  function takt(neu){ const t=performance.now(); if(!neu&&t-uhr<140)return; uhr=t; const e=document.querySelector('.ft-p'); if(!e)return; const p=punkte(); if(!p)return; const k=p.map(x=>+!!x[1]).join(''); if(k===letzte&&e.childElementCount)return; letzte=k; e.innerHTML=p.map(([n,an])=>`<span class="${an?'an':''}">${stern}${n}</span>`).join(''); }
  const album=()=>{ try{const l=JSON.parse(localStorage.getItem(FACH));return Array.isArray(l)?l.filter(x=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x?.b)):[];}catch{return [];} };
  function ablegen(c,n,text){ const w=560,h=Math.round(c.height/c.width*w),q=document.createElement('canvas'); q.width=w;q.height=h; q.getContext('2d').drawImage(c,0,0,w,h); const l=[{b:q.toDataURL('image/jpeg',.78),n,t:text,j:K.jahr()},...album()]; while(l.length>MAX){ let k=l.length-1; for(let i=l.length-1;i>0;i--)if(l[i].n<l[k].n)k=i; l.splice(k||l.length-1,1); }
    for(;l.length;l.pop())try{localStorage.setItem(FACH,JSON.stringify(l));return true;}catch{} return false; }
  // Bild ist im Kasten: Sterne zählen, Lohn nur für das, was besser ist als vorher in diesem Rennen
  function ergebnis(c,text){ const p=punkte(); if(!p)return ''; const n=p.filter(x=>x[1]).length,R=K.R(),s=K.st(),alt=R.fotoBest||0; let lohn=''; if(n>alt&&K.zaehlt()){ const m=(n-alt)*GELD; s.muenzen+=m; lohn=`+${m} Münzen`; if(n===5){s.beliebt=Math.min(100,s.beliebt+2);lohn+=', Beliebtheit +2';} R.fotoBest=n; s.fotos=(s.fotos||0)+1; K.speichern(); }
    const da=n>=3&&ablegen(c,n,text); if(n===5){K.ton('sieg');K.konfetti();}
    return `<div class="ft-e">${sterne(n)}<b>${['Da geht noch mehr','Ein Anfang','Nicht schlecht','Starkes Bild','Fast perfekt','Titelseite!'][n]}</b><small>${[lohn||(n<5&&K.zaehlt()?'Mehr Sterne bringen Münzen':''),da?'Liegt im Album':''].filter(Boolean).join('. ')}</small></div>`; }
  function auf(i){ const l=album(); if(i!==undefined&&l[i]){ const x=l[i]; K.zeigDlg(`<div class="kopf"><div><h1>${esc(x.t)}</h1><p>Saison ${+x.j||''}</p></div>${K.X}</div><img class="foto" src="${x.b}" alt="${esc(x.t)}">${sterne(x.n)}<button class="zwei d" data-a="album">Zurück zum Album</button>`); return; }
    K.zeigDlg(`<div class="kopf"><div><h1>Fotoalbum</h1><p>${l.length?`${l.length} von ${MAX} Plätzen. Hier hängen deine besten Bilder.`:'Noch leer.'}</p></div>${K.X}</div>${l.length?`<div class="ft-a">${l.map((x,i)=>`<button data-a="album" data-v="${i}" style="--w:${[-2.2,1.4,-.8,2.1,-1.5,.9][i%6]}deg"><img src="${x.b}" alt=""><b>${esc(x.t)}</b>${sterne(x.n)}</button>`).join('')}</div>`:'<p>Halte ein Rennen an und tippe auf die Kamera. Ab drei Sternen kommt das Bild hierher.</p>'}`); document.querySelector('#dialog .dlg')?.classList.add('breit'); }
  return {html,takt,ergebnis,auf,zahl:()=>album().length};
}
