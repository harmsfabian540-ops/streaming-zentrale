// Streckenkarte im Rennen: gekippte Strecke mit Seitenwand, die eigene Runde leuchtet mit.
// Antippen wechselt zwischen ganzer Strecke und Mitfahren
const Rennkarte=(()=>{ const B=420,H=350,KIPP=.7,FONT='"Saira Condensed",sans-serif'; let nah=false,zoom=0;
  const leer=()=>{const c=document.createElement('canvas');c.width=B;c.height=H;return c;};
  // Einpassen: Platz für Kopfzeile oben und Schilder über den Autos
  function mass(S){ let a=1e9,b=-1e9,c=1e9,d=-1e9; for(let i=0;i<S.N;i++){a=Math.min(a,S.X[i]);b=Math.max(b,S.X[i]);c=Math.min(c,S.Z[i]);d=Math.max(d,S.Z[i]);} const q=Math.min(350/(b-a),226/((d-c)*KIPP)); return {q,ox:B/2-q*(a+b)/2,oy:210-q*KIPP*(c+d)/2}; }
  const ring=(g,S,P,von,n,schritt,dy=0)=>{ g.beginPath(); for(let k=0;k<=n;k+=schritt){const p=P(((von+k)%S.N+S.N)%S.N);k?g.lineTo(p[0],p[1]+dy):g.moveTo(p[0],p[1]+dy);} };
  const strich=(g,w,f)=>{g.lineWidth=w;g.strokeStyle=f;g.stroke();};
  function band(g,S,P,von,n,s,w,farbe,wand){ // erst Schatten und Wand, dann die Fahrbahn obendrauf
    g.lineJoin=g.lineCap='round'; ring(g,S,P,von,n,s,15*w);strich(g,20*w,'rgba(0,4,24,.45)'); for(let y=8;y>0;y-=2){ring(g,S,P,von,n,s,y*w);strich(g,15*w,wand);} ring(g,S,P,von,n,s);strich(g,16*w,farbe);strich(g,10.5*w,'#232a47'); }
  const linie=(g,S,P,w)=>{ const a=P(0),b=P(4),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l,y=(b[0]-a[0])/l; g.lineCap='butt';for(let r=0;r<2;r++)for(let k=-2;k<2;k++){g.fillStyle=(k+r)&1?'#fff':'#0a0e22';g.save();g.translate(a[0]+(b[0]-a[0])/l*(r-1)*5*w,a[1]+(b[1]-a[1])/l*(r-1)*5*w);g.transform(x,y,-y,x,0,0);g.fillRect(k*5*w,0,5*w,5*w);g.restore();} };
  function grund(S,fl){ const c=leer(),g=c.getContext('2d'),k=S.rk; const P=i=>[S.X[i]*k.q+k.ox,S.Z[i]*k.q*KIPP+k.oy],[hell,dunkel]={sc:['#ffd21f','#8a6a00'],rot:['#ff4a2e','#7d1608']}[fl]||['#f2f5ff','#5d6ca8'];
    band(g,S,P,0,S.N,4,1,hell,dunkel); linie(g,S,P,1); g.lineCap='round'; return c; }
  function punkt(g,x,y,r,f,rand='#fff'){ g.beginPath();g.ellipse(x,y+r*.55,r*1.05,r*.6,0,0,7);g.fillStyle='rgba(0,4,24,.5)';g.fill();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill();strich(g,2.5,rand); }
  function schild(g,x,y,t,f,hoch){ g.font=`italic 800 25px ${FONT}`;const b=g.measureText(t).width+18,X=Math.max(b/2+6,Math.min(B-b/2-6,x)),Y=y-hoch; g.beginPath();g.moveTo(x,y-9);g.lineTo(X,Y+10);strich(g,3,f); g.fillStyle=f;g.beginPath();g.roundRect(X-b/2,Y-17,b,30,6);g.fill(); g.fillStyle='#04122b';g.textAlign='center';g.textBaseline='middle';g.fillText(t,X,Y-1); }
  function bild(cv,R,fokus,dt=.016){ if(!cv)return; const S=R.S,g=cv.getContext('2d'),L=R.reihe||R.autos,fl=Sim.flagge(R),t=performance.now()/1000; S.rk??=mass(S);
    const ich=fokus&&fokus.zustand!=='aus'?fokus:L.find(c=>c.wer==='ich'&&c.zustand!=='aus')||L[0]; if(!ich)return; zoom+=((nah?1:0)-zoom)*(1-Math.exp(-dt*7)); if(Math.abs(zoom-(nah?1:0))<.004)zoom=nah?1:0;
    g.clearRect(0,0,B,H); const k=S.rk,w=1+zoom*1.5; let P,ort;
    if(!zoom){ ort=(x,z)=>[x*k.q+k.ox,z*k.q*KIPP+k.oy]; }
    else { // Mitfahren: das eigene Auto steht unten, die Strecke dreht sich davor
      const i=Sim.idx(S,ich.d+14),x0=S.X[i],z0=S.Z[i],ri=Math.atan2(S.TX[i],-S.TZ[i]); S.rkR=S.rkR==null?ri:S.rkR+Math.atan2(Math.sin(ri-S.rkR),Math.cos(ri-S.rkR))*(1-Math.exp(-dt*5)); const a=-S.rkR*zoom,c=Math.cos(a),s=Math.sin(a),q=k.q+(1.15-k.q)*zoom,mx=k.ox+x0*k.q,my=k.oy+z0*k.q*KIPP,X=mx+(B/2-mx)*zoom,Y=my+(262-my)*zoom; ort=(x,z)=>{x-=x0;z-=z0;return [X+(x*c-z*s)*q,Y+(x*s+z*c)*q*KIPP];}; }
    P=i=>ort(S.X[i],S.Z[i]);
    if(zoom){ const [a,b]={sc:['#ffd21f','#8a6a00'],rot:['#ff4a2e','#7d1608']}[fl]||['#f2f5ff','#5d6ca8']; g.save();g.beginPath();g.roundRect(3,44,B-6,H-48,16);g.clip(); band(g,S,P,0,S.N,3,w,a,b);linie(g,S,P,w);g.lineCap='round'; }
    else g.drawImage((S.rkB??={})[fl]??=grund(S,fl),0,0);
    // Die laufende eigene Runde leuchtet vom Start bis zum Auto
    const farbe=ich.wer==='ich'?ich.farbe||'#2ee6ff':'#2ee6ff',bis=Sim.idx(S,Math.max(0,ich.d)); if(ich.d>0&&bis>3){ ring(g,S,P,0,bis,3);g.globalAlpha=.3;strich(g,15*w,farbe);g.globalAlpha=1;strich(g,5*w,farbe); }
    if(R.gelb){ ring(g,S,P,Sim.idx(S,R.gelb.d-95),Math.round(120/S.ds),3); g.globalAlpha=.65+.35*Math.sin(t*6);strich(g,11*w,'#ffcf1a');g.globalAlpha=1; }
    const auto=c=>{const i=Sim.idx(S,c.d),l=(c.lat||0)*(.4+.6*zoom);return ort(S.X[i]-S.TZ[i]*l,S.Z[i]+S.TX[i]*l);}, da=[...L].filter(c=>c.zustand!=='aus'), r=1+zoom*.5;
    for(const c of da.filter(c=>!c.wer).map(c=>[c,auto(c)]).sort((a,b)=>a[1][1]-b[1][1])){ punkt(g,...c[1],7.5*r,c[0].fahrer.farben[0],c[0]===L[0]?'#ffc62e':'#fff'); }
    if(R.scAuto){const [x,y]=ort(S.X[Sim.idx(S,R.scAuto.d)],S.Z[Sim.idx(S,R.scAuto.d)]);punkt(g,x,y,11*r,'#ff6a00');g.fillStyle='#fff';g.font=`800 14px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('SC',x,y+1);}
    const meine=da.filter(c=>c.wer).map(c=>({c,p:auto(c),f:c.wer==='ich'?c.farbe||'#2ee6ff':'#ff5a3c'})).sort((a,b)=>(a.c===ich)-(b.c===ich)); let vor=null;
    for(const m of meine){ const [x,y]=m.p; if(m.c===ich){const u=t*.9%1;g.beginPath();g.ellipse(x,y+3,12*r+u*20,(12*r+u*20)*KIPP,0,0,7);g.globalAlpha=1-u;strich(g,3,m.f);g.globalAlpha=1;} const eng=vor&&Math.abs(vor[0]-x)<78&&Math.abs(vor[1]-y)<34; m.h=eng?68:32; vor=m.p; }
    for(const m of meine)schild(g,...m.p,m.c.fahrer.kurz,m.f,m.h*(1+zoom*.25)); for(const m of meine)punkt(g,...m.p,10.5*r,m.f);
    if(zoom)g.restore();
    // Kopfzeile: Ort und Stand der Runde
    g.textBaseline='middle';g.textAlign='left';g.fillStyle='#fff';g.font=`italic 800 29px ${FONT}`;g.fillText(S.ort,18,26,250); g.textAlign='right';g.fillStyle=farbe;g.fillText(Math.round(Math.max(0,((ich.d%S.L)+S.L)%S.L)/S.L*100)+' %',B-18,26); }
  return {bild,wechsel(){nah=!nah;return nah;},get nah(){return nah;}};
})();
