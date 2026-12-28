// Sonderlackierungen: erfundene Entwürfe für das Karriereauto, passend für alle acht Marken.
// Gemalt wird mit dem Werkzeugkasten aus lack.js (Meter, vorn +). Neuer Entwurf: unten eintragen und in SONDER benennen.
const SONDER = {
  neon:{name:'Neonblitz',text:'Mattschwarz mit Blitzen in Türkis und Pink',farben:['#0b0d14','#22e6ff','#ff2fa8']},
  gold:{name:'Goldrausch',text:'Goldmetallic mit schwarzer Spitze',farben:['#d9a520','#0c0c0e','#fff3c4']},
  feuer:{name:'Feuersturm',text:'Flammen von der Haube bis zum Heck',farben:['#0d0d10','#ff4a12','#ffc21a']},
  eis:{name:'Eiskristall',text:'Splitter aus Weiß und Eisblau',farben:['#f3f9ff','#3aa7ff','#0a3f8f']},
  polar:{name:'Polarlicht',text:'Grünes Leuchten am Nachthimmel',farben:['#071230','#25e08a','#8a4dff']},
  hai:{name:'Haifisch',text:'Mit Zähnen, Kiemen und bösem Blick',farben:['#4d6478','#f4f6f8','#d3151c']},
  retro:{name:'Retro 84',text:'Cremeweiß mit Streifen aus den Achtzigern',farben:['#f6f0e0','#e2431e','#17346e']},
  heim:{name:'Heimspiel',text:'Schwarz, Rot und Gold',farben:['#0e0e10','#d8101c','#ffcc00']},
  tarn:{name:'Erlkönig',text:'Wirbel wie auf einem geheimen Testwagen',farben:['#f4f4f4','#101012','#ff3b1d']},
  pixel:{name:'Pixelsturm',text:'Das Auto löst sich in Pixel auf',farben:['#5a1fd1','#ff5fb0','#ffe14a']},
};
{ const name=z=>(z.f.team||'DTM').toUpperCase(), W='#ffffff', K='#0c0d11';
  // Teamname auf Tür, Heck und Flügel, Kürzel hinten an der Seite. Jeder Entwurf bestimmt Farbe und Untergrund
  const schrift=(z,tuer,heck,o={})=>{ const t=name(z),w=.64,m=-.25;
    z.seite(()=>{ if(o.kasten)z.p(o.kasten,[m-w/2-.05,.54],[m+w/2,.54],[m+w/2+.05,.7],[m-w/2,.7]); z.text(t,m,o.y||.62,.11,tuer,w-.03); z.text(z.f.kurz,-1.72,.9,.09,heck,.4); });
    z.hinten(()=>z.text(t,0,.68,.07,o.hinten||heck,1.3)); };
  const alles=(z,grund,spiegel,flug,flugText,schweller='#101216')=>{ z.grund(grund);z.spiegel=spiegel;z.fluegel=flug;z.fluegelText=[name(z),flugText]; if(schweller)z.seite(()=>z.p(schweller,[-2.6,0],[2.6,0],[2.6,.17],[-2.6,.17])); };
  const E=Lack.E;
  E.s_neon=z=>{ const [a,t,p]=SONDER.neon.farben; alles(z,a,t,a,t); z.matt=1;z.rau=.6;
    const zack=(q,c)=>{ z.g.save();z.g.shadowColor=c;z.g.shadowBlur=26;z.linie(c,.034,...q);z.g.restore();z.linie('#ffffff',.009,...q); };
    z.seite(()=>{ zack([[2.4,.62],[1.75,.86],[1.9,.72],[1.0,.86],[1.12,.76],[.2,.8]],t); zack([[1.0,.36],[.35,.27],[.48,.4],[-.5,.27],[-.36,.4],[-.95,.33]],p); zack([[-.75,.84],[-1.25,1.0],[-1.12,.86],[-1.9,1.03],[-1.75,.86],[-2.5,.95]],t); zack([[-1.9,.62],[-2.2,.5],[-2.12,.66],[-2.55,.5]],p); });
    z.oben(()=>{ zack([[2.35,.2],[1.95,.42],[2.0,.26],[1.45,.56],[1.52,.4],[1.0,.62]],t); zack([[2.2,.75],[1.7,.86],[1.8,.72],[1.1,.88]],p); zack([[.3,.2],[-.2,.42],[-.14,.26],[-.9,.44]],t); zack([[-1.3,.3],[-1.8,.5],[-1.72,.36],[-2.4,.6]],p); });
    z.vorn(()=>{zack([[-.95,.5],[-.6,.36],[-.66,.48],[-.3,.3]],t);zack([[.95,.5],[.6,.36],[.66,.48],[.3,.3]],t);}); z.hinten(()=>{zack([[-.95,.4],[-.5,.52],[-.58,.4],[0,.5],[.58,.4],[.5,.52],[.95,.4]],p);}); schrift(z,W,W); };
  E.s_gold=z=>{ const [a,k,h]=SONDER.gold.farben; alles(z,a,k,k,a,k); z.metall=.82;z.rau=.26;
    z.seite(()=>{ z.p(k,[2.6,0],[2.6,.5],[1.9,.62,1.1,.4],[.2,.2,-1.1,.24],[-1.9,.3,-2.6,.62],[-2.6,0]); z.linie(h,.014,[2.6,.55],[1.9,.67,1.1,.45],[.2,.25,-1.1,.29],[-1.9,.35,-2.6,.67]); z.p(k,[-1.0,1.25],[-1.35,.86],[-2.0,.92],[-2.6,.98],[-2.6,1.25]); for(let i=0;i<3;i++)z.linie(k,.012,[2.3,.74+i*.05],[1.4,.98+i*.03,.5,.9+i*.05]); });
    z.oben(()=>{ z.p(k,[2.6,0],[2.6,.9],[2.2,.62],[1.7,.32,.95,.22],[.95,0]); z.linie(h,.014,[2.6,.96],[2.2,.67],[1.7,.37,.95,.27]); z.p(k,[.5,0],[-2.6,0],[-2.6,.5],[-1.6,.3],[-.6,.2,.5,.26]); z.linie(h,.012,[-2.6,.55],[-1.6,.35],[-.6,.25,.5,.31]); });
    z.vorn(()=>z.p(k,[-1.05,0],[1.05,0],[1.05,.42],[.5,.52,0,.42],[-.5,.52,-1.05,.42])); z.hinten(()=>z.p(k,[-1.05,0],[1.05,0],[1.05,.44],[-1.05,.44])); schrift(z,k,a,{hinten:k}); };
  E.s_feuer=z=>{ const [a]=SONDER.feuer.farben; alles(z,a,'#ff4a12','#ff4a12',K,'#08080a');
    // Flammenzungen: laufen von vorn nach hinten aus, drei Lagen übereinander
    const L=[['#c4140c',1,0],['#ff5a10',.8,.03],['#ffc21a',.56,.055],['#fff2b0',.26,.09]];
    const zunge=(c,x0,l,y,h,s)=>z.p(c,[x0,y-h],[x0-l*.3,y-h*1.25,x0-l*.55,y-h*.15],[x0-l*.72,y+h*.35,x0-l,y+s],[x0-l*.7,y+h*.95,x0-l*.42,y+h*.75],[x0-l*.15,y+h*.7,x0,y+h]);
    const Z=[[2.3,.3,.13,.1],[3.0,.47,.15,.12],[2.5,.64,.14,.1],[3.2,.8,.15,.12],[1.6,.95,.13,.1]];
    z.seite(()=>{ for(const [c,k,d] of L){ if(k>.3)z.p(c,[2.6,.17],[2.6,1.2],[2.35-d*4,1.2],[2.1-d*5,.17]); for(const [l,y,h,s] of Z)zunge(c,2.42-d*2,l*(.45+.55*k),y,h*(.55+.45*k),s*k); } for(const [c,k,d] of L.slice(0,3))for(const [l,y,h] of [[.75,.4,.12],[1.0,.62,.12],[.8,.84,.11]])zunge(c,-1.62-d,l*(.4+.6*k),y,h*(.5+.5*k),.06); });
    z.oben(()=>{ for(const [c,k,d] of L){ if(k>.3)z.p(c,[2.6,0],[2.6,1.05],[2.3-d*3,1.05],[2.2-d*4,0]); for(const [l,y,h,s] of [[1.55,.0,.15,0],[1.15,.27,.15,.06],[1.6,.55,.16,.06],[1.2,.84,.14,.05]])zunge(c,2.34-d*2,l*(.45+.55*k),y,h*(.55+.45*k),s*k); } for(const [c,k,d] of L.slice(0,3))for(const [l,y,h] of [[.8,.1,.13],[1.1,.36,.12]])zunge(c,.12-d,l*(.4+.6*k),y,h*(.5+.5*k),.05); });
    z.vorn(()=>{ z.p(z.lauf([0,0],[0,.9],'#ffc21a','#ffb014','#ff7a14'),[-1.05,0],[1.05,0],[1.05,.9],[-1.05,.9]); z.p('#101014',[-1.05,0],[1.05,0],[1.05,.14],[-1.05,.14]); }); schrift(z,W,W); };
  E.s_eis=z=>{ const [a,b,c]=SONDER.eis.farben,T=['#ffffff','#dcefff','#b4dcff','#79c2ff',b,'#1c74d0',c]; alles(z,a,b,c,W,c); z.rau=.3;
    // Splitter: Raster aus versetzten Dreiecken, nach hinten dunkler
    const feld=(x0,x1,y0,y1,s,saat,ton)=>{ const r=z.zuf(saat),P=[]; for(let i=0;x0+i*s<=x1+s;i++){P[i]=[];for(let j=0;y0+j*s<=y1+s;j++)P[i][j]=[x0+i*s+(r()-.5)*s*.75,y0+j*s+(r()-.5)*s*.75];} for(let i=0;i<P.length-1;i++)for(let j=0;j<P[i].length-1;j++)for(const q of [[P[i][j],P[i+1][j],P[i][j+1]],[P[i+1][j],P[i+1][j+1],P[i][j+1]]]){ const m=ton((q[0][0]+q[1][0]+q[2][0])/3,(q[0][1]+q[1][1]+q[2][1])/3)+(r()-.5)*2.2,k=T[Math.max(0,Math.min(6,Math.round(m)))]; z.p(k,...q); z.linie(k,.004,...q,q[0]); } };
    z.seite(()=>feld(-2.8,2.8,.1,1.3,.27,11,(x,y)=>x>1.3?(x-1.3)*2.4-y*.8:x<-.9?(-.9-x)*4-y*.3:.2)); z.oben(()=>feld(-2.8,2.8,-.1,1.1,.27,23,(x)=>x>1.5?(x-1.5)*4:x<-.6?(-.6-x)*2.6:.4)); z.vorn(()=>feld(-1.2,1.2,0,.9,.24,7,(x,y)=>4.6-y*3)); z.hinten(()=>feld(-1.2,1.2,0,.9,.24,9,()=>5.4)); schrift(z,c,W,{kasten:'rgba(255,255,255,.88)',hinten:W}); };
  E.s_polar=z=>{ const [a,g,v]=SONDER.polar.farben; alles(z,a,g,a,g,'#040a1c'); z.rau=.34;
    // Auf eigener Leinwand Spalte für Spalte, sonst sieht man Nähte
    const band=(x0,x1,y,h,c,w)=>{ const N=520,M=150,cv=document.createElement('canvas'),q=cv.getContext('2d'); cv.width=N;cv.height=M; for(let i=0;i<N;i++){ const u=i/N,yy=.15+Math.sin(u*5.2+w)*.1+Math.sin(u*11+w*2)*.035,hh=h*(.55+.45*Math.sin(u*7+w*3)),l=q.createLinearGradient(0,yy*M,0,(yy+hh)*M); l.addColorStop(0,c+'00');l.addColorStop(.14,c+'e0');l.addColorStop(1,c+'00'); q.fillStyle=l; q.fillRect(i,yy*M,1,hh*M); } z.g.save();z.g.translate(x0,y-.15);z.g.scale(Math.sign(x1-x0),1);z.g.drawImage(cv,0,0,Math.abs(x1-x0),1);z.g.restore(); };
    const sterne=(n,x,y,s)=>{const r=z.zuf(s);for(let i=0;i<n;i++)z.kreis(`rgba(255,255,255,${.35+r()*.6})`,-2.55+r()*x,y[0]+r()*(y[1]-y[0]),.004+r()*.007);};
    z.seite(()=>{ sterne(150,5.1,[.2,1.24],3); band(2.6,-2.6,.3,.62,v,.4); band(2.6,-2.6,.38,.62,g,1.5); band(2.6,-2.6,.62,.5,'#3fd7ff',3.1); }); z.oben(()=>{ sterne(170,5.1,[0,1.04],8); band(2.6,-2.6,.4,.55,v,2.2); band(2.6,-2.6,.12,.55,g,.6); });
    z.vorn(()=>{band(-1.05,1.05,.2,.6,g,1);}); z.hinten(()=>{band(-1.05,1.05,.25,.55,v,1);}); schrift(z,W,W); };
  E.s_hai=z=>{ const [a,w,r]=SONDER.hai.farben; alles(z,a,w,'#33434f',w,null); z.matt=1;z.rau=.5;
    z.seite(()=>{ z.p(w,[2.6,0],[2.6,.3],[1.9,.42,1.0,.36],[0,.26,-1.0,.33],[-2.0,.4,-2.6,.34],[-2.6,0]); 
      // Maul mit Zähnen vor dem Vorderrad
      z.p('#5c0b10',[2.6,.2],[2.6,.5],[2.2,.5,1.86,.66],[1.92,.42,2.2,.24]); const o=[[2.58,.5],[2.42,.505],[2.27,.53],[2.12,.565],[1.99,.61]],u=[[2.58,.2],[2.43,.21],[2.28,.235],[2.14,.29],[2.02,.37]]; for(let i=0;i<4;i++){z.p(w,o[i],o[i+1],[(o[i][0]+o[i+1][0])/2-.01,(o[i][1]+o[i+1][1])/2-.12]);z.p(w,u[i],u[i+1],[(u[i][0]+u[i+1][0])/2,(u[i][1]+u[i+1][1])/2+.1]);}
      for(let i=0;i<4;i++)z.linie('#24313b',.022,[.93-i*.1,.72],[.87-i*.1,.6,.93-i*.1,.44]); z.p('#3b4e5e',[-.9,1.25],[-1.3,.9],[-2.6,.82],[-2.6,1.25]); });
    z.oben(()=>{ z.p('#3b4e5e',[2.6,0],[-2.6,0],[-2.6,.3],[-1.0,.22],[.6,.26],[1.6,.16],[2.6,.05]); z.p(w,[1.72,.5],[1.5,.6,1.32,.8],[1.6,.82,1.86,.68]); z.kreis(K,1.6,.68,.075,.06); z.linie('#24313b',.025,[1.92,.52],[1.62,.44,1.26,.76]); });
    z.vorn(()=>{ z.p('#5c0b10',[-1.05,.2],[1.05,.2],[1.05,.5],[0,.6,-1.05,.5]); for(let i=0;i<12;i++){const x=-1.02+i*.17,m=x+.085,y=.5+.05*(1-m*m);z.p(w,[x,y],[x+.17,y],[m,y-.15]);z.p(w,[x,.2],[x+.17,.2],[m,.32]);} z.p(w,[-1.05,0],[1.05,0],[1.05,.2],[-1.05,.2]); }); z.hinten(()=>z.p(w,[-1.05,0],[1.05,0],[1.05,.34],[-1.05,.34])); schrift(z,W,W); };
  E.s_retro=z=>{ const [a,o,b]=SONDER.retro.farben,F=[b,'#2f78c4',o,'#f28a1c','#ffc83d']; alles(z,a,o,b,a,b);
    z.seite(()=>{ F.forEach((c,i)=>{ const d=i*.058; z.p(c,[2.6,.26+d],[1.4,.26+d],[.5,.26+d,-.4,.26+d],[-1.1,.26+d,-1.55,.62+d*1.0],[-1.9,.9+d,-2.6,.9+d],[-2.6,.958+d],[-1.86,.958+d,-1.5,.68+d],[-1.06,.318+d,-.4,.318+d],[2.6,.318+d]); }); });
    z.oben(()=>{ F.forEach((c,i)=>z.p(c,[2.6,.3+i*.07],[.9,.3+i*.07],[.9,.37+i*.07],[2.6,.37+i*.07])); F.forEach((c,i)=>z.p(c,[.4,.16+i*.05],[-2.6,.16+i*.05],[-2.6,.21+i*.05],[.4,.21+i*.05])); }); z.vorn(()=>F.forEach((c,i)=>z.p(c,[-1.05,.18+i*.05],[1.05,.18+i*.05],[1.05,.23+i*.05],[-1.05,.23+i*.05]))); z.hinten(()=>F.forEach((c,i)=>z.p(c,[-1.05,.24+i*.05],[1.05,.24+i*.05],[1.05,.29+i*.05],[-1.05,.29+i*.05])));
    z.nrY=.68; schrift(z,b,b,{y:.7}); };
  E.s_heim=z=>{ const [k,r,g]=SONDER.heim.farben; alles(z,k,g,k,g,'#08080a');
    const weh=(y,x)=>y+Math.sin(x*2.1)*.07; z.seite(()=>{ const bahn=(c,u,o)=>{const q=[];for(let x=2.6;x>=-2.6;x-=.1)q.push([x,weh(u,x)+Math.max(0,-x-.6)*.12]);for(let x=-2.6;x<=2.6;x+=.1)q.push([x,weh(o,x)+Math.max(0,-x-.6)*.2]);z.p(c,...q);}; bahn(r,.32,.54);bahn(g,.12,.32); z.linie('#ffffff',.008,...Array.from({length:52},(_,i)=>[2.6-i*.1,weh(.56,2.6-i*.1)+Math.max(0,-(2.6-i*.1)-.6)*.2])); });
    z.oben(()=>{ z.p(r,[2.6,0],[1.5,0],[1.62,1.05],[2.6,1.05]);z.p(g,[2.6,0],[1.98,0],[2.08,1.05],[2.6,1.05]); z.p(r,[.4,.12],[-2.6,.14],[-2.6,.32],[.4,.26]);z.p(g,[.4,.26],[-2.6,.32],[-2.6,.5],[.4,.4]); }); z.vorn(()=>{z.p(g,[-1.05,0],[1.05,0],[1.05,.9],[-1.05,.9]);}); z.hinten(()=>{z.p(r,[-1.05,.3],[1.05,.3],[1.05,.5],[-1.05,.5]);z.p(g,[-1.05,0],[1.05,0],[1.05,.3],[-1.05,.3]);});
    schrift(z,W,W,{y:.72}); };
  E.s_tarn=z=>{ const [a,k,r]=SONDER.tarn.farben; alles(z,a,r,k,W,k); z.matt=1;z.rau=.55;
    // Wirbel in versetzten Reihen, immer andere Drehrichtung
    const wirbel=(x,y,q,d,w)=>{ for(let s=0;s<2;s++){ const P=[],Q=[]; for(let i=0;i<=14;i++){const u=i/14,t=w+s*Math.PI+d*u*4.2,m=q*u,b=q*.38*Math.sin(Math.PI*Math.min(1,u*.92+.08)); P.push([x+Math.cos(t)*(m+b/2),y+Math.sin(t)*(m+b/2)]);Q.unshift([x+Math.cos(t)*Math.max(0,m-b/2),y+Math.sin(t)*Math.max(0,m-b/2)]);} z.p(k,...P,...Q); } };
    const reihen=(x0,x1,y0,y1,q,s)=>{const r2=z.zuf(s);let n=0;for(let y=y0;y<=y1;y+=q*1.55,n++)for(let x=x0+(n%2)*q*.9;x<=x1;x+=q*1.8)wirbel(x+(r2()-.5)*q*.2,y+(r2()-.5)*q*.2,q*(.88+r2()*.2),(n+Math.round(x/q))%2?1:-1,r2()*6);}; z.seite(()=>reihen(-2.6,2.6,.25,1.25,.135,5)); z.oben(()=>reihen(-2.6,2.6,.05,1.05,.135,6)); z.vorn(()=>reihen(-1,1,.2,.9,.12,7)); z.hinten(()=>reihen(-1,1,.2,.9,.12,8));
    schrift(z,W,k,{kasten:r}); const t=name(z); z.hinten(()=>{z.p(r,[-.6,.62],[.56,.62],[.6,.75],[-.56,.75]);z.text(t,0,.685,.08,W,1);}); };
  E.s_pixel=z=>{ const [a,b,c]=SONDER.pixel.farben,F=[b,c,'#22d3ff',b,'#ffffff']; alles(z,a,c,b,W,'#2a0c6e');
    const feld=(x0,x1,y0,y1,s,saat,dichte)=>{const r=z.zuf(saat);for(let x=x0;x<x1;x+=s)for(let y=y0;y<y1;y+=s){const d=dichte(x,y);if(r()<d){const q=d>.8?s+.004:s*.9;z.g.fillStyle=F[Math.floor(r()*5)];if(d>.8&&r()<.62)z.g.fillStyle=b;z.g.fillRect(x,y,q,q);}else if(r()<.12){z.g.fillStyle='#3b12a0';z.g.fillRect(x,y,s*.9,s*.9);}}};
    z.seite(()=>feld(-2.6,2.6,.17,1.25,.075,3,(x)=>Math.max(0,(-x-.55)*.62))); z.oben(()=>feld(-2.6,2.6,0,1.05,.075,4,(x)=>x>1.6?(2.7-x)*.12:Math.max(0,(-x-.1)*.5))); z.hinten(()=>feld(-1.05,1.05,.15,.9,.075,5,()=>.95)); z.vorn(()=>feld(-1.05,1.05,.15,.9,.075,6,()=>.14)); schrift(z,W,K,{hinten:K}); };
}
