// Lackierungen der DTM 2026. Gemalt wird in Metern auf fünf Ansichten (Seiten, oben, vorn, hinten, Flügel);
// der Shader wählt je Bildpunkt die passende Ansicht. So sitzt jede Schrift unverzerrt auf dem echten Modell.
const Lack = (() => {
  const B=5.2,H=5.5,F='"Saira Condensed","Arial Narrow",Arial,sans-serif';
  // Entwürfe je Startnummer
  const E={
    // Karriere-Autos: eigene Farben, vier Muster
    eigen:z=>{ const f=z.f,[a,b,c]=f.farben,m=f.muster??f.nr%4,A=hellig(a)>.55?'#111318':'#fff',t=(f.team||'DTM').toUpperCase(); z.grund(a);z.spiegel=b;z.fluegel=b;z.fluegelText=[t,hellig(b)>.55?'#111318':'#fff'];
      z.seite(()=>{ z.p('#101216',[-2.6,0],[2.6,0],[2.6,.2],[-2.6,.2]);
        if(m===0){for(let i=0;i<4;i++)z.p(i%2?c:b,[-1.0-i*.3,.2],[-.8-i*.3,.2],[-1.35-i*.3,1.3],[-1.55-i*.3,1.3]);z.p(b,[.9,.2],[-.8,.2],[-.95,.3],[.9,.26]);}
        else if(m===1){z.p(b,[-.55,.2],[-2.6,.2],[-2.6,1.3],[-1.2,1.3]);z.p(c,[-.5,.2],[-.42,.2],[-1.07,1.3],[-1.15,1.3]);}
        else if(m===2){z.p(b,[2.6,.2],[2.6,.62],[1.2,.5,0,.36],[-1.4,.3,-2.6,.75],[-2.6,.2]);z.linie(c,.03,[2.6,.66],[1.2,.54,0,.4],[-1.4,.34,-2.6,.79]);}
        else {z.p(b,[2.6,.2],[2.6,1.3],[1.0,1.3],[.4,.2]);z.p(c,[.3,.2],[.38,.2],[.98,1.3],[.9,1.3]);z.p(b,[-1.9,.2],[-2.6,.2],[-2.6,1.3],[-2.3,1.3]);}
        z.text(t,-.32,.62,.13,m===1&&hellig(b)>.55?'#111318':A,.72); z.text(f.kurz,-1.7,.92,.09,hellig(m===1||m===3?b:a)>.55?'#111318':'#fff',.4); });
      z.oben(()=>{ if(m===0)z.p(b,[-2.6,.12],[2.6,.12],[2.6,.34],[-2.6,.34]); else if(m===1)z.p(b,[-1.2,0],[-2.6,0],[-2.6,1.05],[-1.2,1.05]); else if(m===2){z.p(b,[2.6,0],[.9,0],[1.6,.3],[2.6,.42]);z.p(c,[.9,0],[.82,0],[1.55,.36],[2.6,.48],[2.6,.42],[1.6,.3]);z.p(b,[.4,0],[-1.2,0],[-1.2,.16],[.4,.3]);} else z.p(b,[2.6,0],[1.0,0],[1.0,1.05],[2.6,1.05]); });
      z.schrift(t,1.75,0,.13,m===2||m===3?(hellig(b)>.55?'#111318':'#fff'):A,0,.8);
      z.vorn(()=>{ z.p('#101216',[-1,0],[1,0],[1,.22],[-1,.22]); if(m>1)z.p(b,[-1,.22],[1,.22],[1,.9],[-1,.9]); }); z.hinten(()=>{ if(m)z.p(b,[-1,0],[1,0],[1,.9],[-1,.9]); z.p('#101216',[-1,0],[1,0],[1,.35],[-1,.35]); z.text(t,0,.56,.09,m&&hellig(b)>.55?'#111318':m?'#fff':A,.8); }); },
    36:z=>{ const b='#17389f',g='#ffc814',k='#0d0f14'; z.grund(b);z.spiegel=g;z.fluegel=k;z.fluegelText=['MUSTANG','#e9edf5'];
      z.seite(()=>{ z.p(g,[-1.0,.2],[.95,.2],[.95,.225],[-1.0,.225]); z.p(g,[.98,.2],[.7,.2],[.62,.52],[.98,.6]); z.p(g,[.62,.2],[-.75,.2],[-.95,.33],[.5,.27]);
        z.p(g,[-.55,.86],[-.95,1.3],[-1.35,1.3],[-1.62,.92],[-1.95,.86],[-1.75,.8],[-1.2,.84]); for(let i=0;i<13;i++)z.p(i%2?b:g,[-1.35-i*.055,.74],[-1.375-i*.055,.74],[-1.5-i*.055,.98],[-1.475-i*.055,.98]);
        z.linie(g,.014,[-.72,.3],[-.82,.42],[-.74,.52],[-.86,.62],[-.8,.72],[-.93,.8],[-1.08,.76],[-1.2,.8],[-1.5,.82],[-1.85,.8],[-2.05,.7],[-2.12,.52],[-2.04,.42],[-2.1,.3]);
        for(let i=0;i<12;i++)z.p(g,[1.8+i*.05,.45],[1.815+i*.05,.45],[1.86+i*.05,.535],[1.845+i*.05,.535]);
        z.fahne('RAVENOL',-.3,.6,.62,.13,g); });
      z.oben(()=>{ z.p(k,[1.3,.3],[1.62,.36],[1.62,.62],[1.25,.56]); for(let i=0;i<13;i++){const u=.93+i*.055;z.p(g,[u,.64],[u+.024,.64],[u+.1,.86],[u+.076,.86]);} z.p(g,[-1.1,.42],[-1.8,.52],[-1.9,.8],[-1.15,.7]); });
      z.schrift('HRT',1.4,.0,.15,g); z.haube(1.88,0,()=>z.fahne('RAVENOL',0,0,.8,.15,g)); z.schrift('Ford',-.18,0,.17,g,1); z.schrift('RACING',-.0,0,.12,g); z.nrHaube=[1.12,-.42,.22];
      z.vorn(()=>{ for(let i=0;i<34;i++){const x=-.95+i*.056;z.p(g,[x,.45],[x+.022,.45],[x+.05,.535],[x+.028,.535]);} z.p(k,[-.93,.54],[.93,.54],[.9,.69],[.45,.67],[-.45,.67],[-.9,.69]); z.text('HAUPT RACING TEAM',0,.415,.045,g,.9); });
      z.hinten(()=>{ z.text('MUSTANG',0,.5,.07,g); }); },
    64:z=>{ const w='#f4f3f7',p='#c65bd8',v='#6d2fb3',o='#ff8a2a'; z.grund(w);z.spiegel='#ffffff';z.fluegel='#111318';z.fluegelText=['speedlink','#8dff3a'];
      const r=z.zuf(7),fleck=(a,b,s,c)=>{const q=[];const n=9;for(let i=0;i<n;i++){const t=i/n*6.283,d=s*(.55+r()*.75);q.push([a+Math.cos(t)*d*1.5,b+Math.sin(t)*d]);}z.p(c,...q);for(let i=0;i<6;i++)z.kreis(c,a+(r()-.5)*s*4.4,b+(r()-.5)*s*3,s*(.05+r()*.12));},
        strich=(a0,a1,b0,b1,n,C)=>{for(let i=0;i<n;i++){const a=a0+r()*(a1-a0),b=b0+r()*(b1-b0),l=.12+r()*.35;z.g.globalAlpha=.35+r()*.6;z.p(C[Math.floor(r()*C.length)],[a,b],[a+l,b+.02],[a+l*1.1,b+.045],[a+l*.4,b+.04],[a-.02,b+.022]);}z.g.globalAlpha=1;};
      const schnecke=(a,y,h,d)=>{z.p('#ffb26b',[a+d*h*.9,y-h*.5],[a-d*h*.8,y-h*.5],[a-d*h*.2,y-h*.2],[a+d*h*.5,y-h*.2],[a+d*h*.6,y+h*.35],[a+d*h*.85,y+h*.35],[a+d*h*.95,y]);z.kreis(v,a-d*h*.1,y+h*.05,h*.5);z.linie('#ffd9f4',h*.09,...Array.from({length:22},(_,i)=>{const t=i*.62,q=h*.42*(1-i/23);return[a-d*h*.1+Math.cos(t)*q,y+h*.05+Math.sin(t)*q];}));z.kreis('#fff',a+d*h*.78,y+h*.45,h*.13);z.kreis('#111',a+d*h*.81,y+h*.45,h*.06);};
      z.seite(()=>{ strich(-2.5,-.6,.35,1.25,70,[p,v,'#e58cf0',o]); fleck(-1.75,.95,.24,p);fleck(-1.15,.9,.2,v);fleck(-2.2,.75,.2,o);fleck(-.75,.42,.14,p);fleck(.95,.5,.18,p); strich(.6,1.0,.3,.8,14,[p,v]); strich(1.7,2.3,.25,.55,16,[p,'#e58cf0']);
        schnecke(-1.02,.78,.24,1); z.text('speedlink',.05,.68,.1,'#d3151c'); z.text('kiebitzmax',-.2,.52,.07,'#58b526'); z.text('rapoo',-.1,.38,.1,'#1a8bd8'); });
      z.oben(()=>{ strich(-2.4,.4,0,.9,70,[p,v,'#e58cf0',o]); fleck(-.3,.35,.2,p);fleck(-.9,.2,.18,v); strich(.9,1.6,.55,.95,16,[p,v]);strich(1.9,2.3,.1,.9,14,[p,'#e58cf0']); z.p('#0d0f14',[1.3,.3],[1.62,.36],[1.62,.62],[1.25,.56]); });
      z.haube(1.35,0,()=>{fleck(0,0,.17,p);schnecke(0,0,.2,1);}); z.schrift('speedlink',1.72,-.12,.09,'#d3151c'); z.schrift('kiebitzmax',1.95,-.2,.08,'#58b526'); z.schrift('rapoo',1.05,.42,.08,'#1a8bd8'); z.schrift('office people',1.85,.42,.05,'#444'); z.nrHaube=[1.12,-.42,.22];
      z.vorn(()=>{ for(let i=0;i<30;i++){const x=-1+r()*2;z.g.globalAlpha=.7;z.p(r()>.5?p:v,[x,.3],[x+.03,.3],[x+.05,.3+r()*.2],[x+.01,.3+r()*.2]);}z.g.globalAlpha=1; z.p('#0d0f14',[-.93,.54],[.93,.54],[.9,.69],[-.9,.69]); z.text('HAUPT RACING TEAM',0,.415,.045,'#222',.9); });
      z.hinten(()=>{ z.p(p,[-1,.5],[1,.5],[1,.9],[-1,.9]); z.p(o,[.3,.5],[1,.5],[1,.8]); z.text('speedlink',0,.5,.08,'#fff'); }); },
    // Manthey: Grello (gelb) und sein grüner Bruder
    91:z=>manthey(z,'#e8ff0a','#2fd048'), 90:z=>manthey(z,'#08e060','#eaff10'),
    29:z=>{ const r='#d1121f',k='#12141c',w='#f3f4f6'; z.grund(r);z.spiegel=w;z.fluegel=k;z.fluegelText=['joyn','#fff'];
      z.seite(()=>{ z.p(k,[2.6,.1],[2.6,1.3],[.72,1.3],[.62,.8],[.85,.2]); z.p(w,[.72,1.3],[.68,1.3],[.57,.8],[.8,.2],[.85,.2],[.62,.8]); z.p(k,[-.75,.2],[-1.05,.75],[-1.0,1.3],[-2.6,1.3],[-2.6,.1]); z.p(w,[-.7,.2],[-1.0,.75],[-.95,1.3],[-1.0,1.3],[-1.05,.75],[-.75,.2]); z.p(r,[-1.35,.98],[-2.4,.86],[-2.4,.76],[-1.3,.9]);
        z.text('Eibach',-.13,.62,.13,w); z.text('joyn',-1.75,.93,.1,w,0,0,0); z.text('uponu',-2.0,.5,.1,w,0,0,0); z.schild('LAND-MOTORSPORT',0,.24,1.2,.05,w,k); });
      z.oben(()=>{ z.p(k,[.95,.47],[1.4,.5],[2.3,.42],[2.3,1.05],[.7,1.05],[.7,.6]); z.p(w,[.95,.44],[1.4,.47],[2.3,.39],[2.3,.42],[1.4,.5],[.95,.47]); z.p(k,[.4,0],[-1,0],[-1,1],[.4,1]); z.p(r,[.4,.14],[-1,.14],[-1,.32],[.4,.32]); z.p(k,[-1,.45],[-2.3,.5],[-2.3,1],[-1,1]); z.p('#0b0c10',[1.42,0],[1.62,0],[1.62,.3],[1.42,.36]); });
      z.schrift('joyn',1.2,.12,.12,w,0,0); z.schrift('Eibach',1.92,0,.12,w); z.schrift('uponu',2.05,-.56,.07,w,0,0); z.schrift('uponu',2.05,.56,.07,w,0,0);
      z.vorn(()=>{z.p(k,[-1,.1],[-.62,.1],[-.5,.6],[-.62,.9],[-1,.9]);z.p(k,[1,.1],[.62,.1],[.5,.6],[.62,.9],[1,.9]);z.schild('motorsport',0,.42,.34,.06,w,'#d1121f');}); z.hinten(()=>{z.p(k,[-1,0],[1,0],[1,.45],[-1,.45]);z.text('Eibach',0,.52,.09,w);}); },
    11:z=>{ const g='#0c8a4d',w='#f4f7f5',k='#101418'; z.grund(g);z.metall=.45;z.spiegel=w;z.fluegel=k;z.fluegelText=['SCHAEFFLER','#f4f7f5']; niere(z,k);
      z.seite(()=>{ z.p(w,[-.95,.2],[-.6,.2],[-.5,.4],[-.72,.5],[-.62,.56],[-.95,.52]); z.p(w,[-.55,.95],[-1.1,1.3],[-1.75,1.3],[-1.2,1.02],[-1.5,.98],[-1.05,.88]); z.p(w,[-2.0,.3],[-2.6,.3],[-2.6,.95],[-2.3,.7],[-2.45,.62]);
        z.linie(w,.018,[-.1,.88],[-.45,.88],[-.6,.8],[-.95,.84],[-.8,.92]); z.linie(w,.018,[.25,.25],[-.2,.36],[-.12,.42],[-.5,.44]); z.linie(w,.018,[.1,.98],[-.3,1.06],[-.2,1.12],[-.55,1.16]);
        z.p(w,[1.72,.6],[2.6,.5],[2.6,.32],[2.35,.42],[2.4,.3],[2.05,.46],[2.1,.36]); z.text('SCHAEFFLER',-.42,.66,.2,w,1.35,0,0); z.schild('SCHUBERT MOTORSPORT',0,.19,1.1,.055,k,'#dfe3e8'); z.text('SYNOPSYS',.86,.62,.045,w,.2); });
      z.oben(()=>{ z.p(k,[.95,.12],[1.5,.2],[1.62,.62],[1.05,.6]); z.p(k,[.95,0],[1.3,0],[1.42,.2],[1,.2]); z.p(w,[-1.7,.5],[-1.2,.62],[-1.3,.85],[-1.9,.7]); });
      z.schrift('SCHAEFFLER',1.86,0,.17,w,0,1.15); z.schrift('RODENSTOCK',-.05,0,.11,w); z.nrHaube=[1.1,-.52,.24]; z.hinten(()=>{z.p(k,[-1,0],[1,0],[1,.36],[-1,.36]);z.text('SCHAEFFLER',0,.56,.1,w,1,0,0);}); },
    3:z=>{ const g='#b39455',r='#d8171f',w='#f6f6f6',k='#14161a'; z.grund(g);z.metall=.6;z.rau=.38;z.spiegel=k;z.fluegel='#f2f3f5';z.fluegelText=['Shell HELIX','#dd1d21']; niere(z,k);
      z.seite(()=>{ z.p(r,[-.6,.1],[-1.0,1.3],[-2.6,1.3],[-2.6,.1]); const f=[['#f7b21a',0,.34],['#e8521c',.07,.24],['#ffd658',.13,.1],['#c94a12',.2,.1],['#ffb22e',.27,.07],['#ffe28a',.33,.03]];
        for(const [c,o,b] of f)z.p(c,[-.12-o,.1],[-.75-o,.42,-.5-o,.8],[-.42-o,1.05,-.72-o,1.3],[-.72-o-b,1.3],[-.52-o-b,1.02,-.62-o-b,.8],[-.88-o-b*1.3,.42,-.3-o-b,.1]);
        z.muschel(.27,.82,.07); z.text('Shell',-.04,.74,.09,w,0,0,0); z.text('HELIX',-.08,.61,.15,w); z.muschel(-1.7,.94,.055); z.text('BMW Financial Services',-1.85,.82,.035,w); z.schild('BMW  M Motorsport   SCHUBERT',0,.19,1.2,.055,k,'#e6e9ee'); });
      z.oben(()=>{ z.p(r,[-.62,0],[-2.6,0],[-2.6,1.05],[-.5,1.05]); z.p('#e8521c',[-.6,0],[-.66,0],[-.6,1.05],[-.48,1.05]); z.p(k,[.95,.2],[1.5,.26],[1.62,.62],[1.05,.6]); });
      z.haube(-.2,0,()=>z.muschel(0,0,.24)); z.haube(1.8,0,()=>z.muschel(0,0,.17)); z.schrift('M Motorsport',1.28,.42,.05,w); z.nrHaube=[1.12,-.5,.24]; z.hinten(()=>{z.p(r,[-1,0],[1,0],[1,.9],[-1,.9]);z.p(k,[-1,0],[1,0],[1,.36],[-1,.36]);z.text('Shell',0,.56,.12,w,0,0,0);}); },
    22:z=>{ const b='#1f66dc',w='#ffffff'; z.grund(b);z.spiegel=b;z.fluegel='#101216';z.fluegelText=['/////AMG','#e6e9ee'];
      z.oben(()=>{ z.p(w,[1.62,0],[-2.3,0],[-2.3,.045],[1.62,.045]); z.p(w,[1.66,.1],[-2.3,.1],[-2.3,.19],[1.72,.19]); });
      z.seite(()=>{ for(let i=0;i<3;i++)z.p(w,[-1.62-i*.13,.72],[-1.7-i*.13,.72],[-1.62-i*.13-.02,.86+i*.07],[-1.54-i*.13-.02,.86+i*.07]); z.nrTuer=.1;z.pir=[1.82,.21,.2];z.text('adidas',-.45,.6,.18,w,.66,0,0); z.text('LANDGRAF',-.42,.4,.06,w); });
      z.haube(2.13,.02,()=>z.amg(0,0,.12,w)); z.nrHaube=[1.12,-.47,.24];  z.hinten(()=>{z.text('LANDGRAF',0,.5,.07,w);}); },
    84:z=>{ const w='#f6f6f7',r='#d0141f'; z.grund(w);z.spiegel=r;z.fluegel=r;z.fluegelText=['/////AMG','#ffffff'];
      z.seite(()=>{ z.p(r,[-.3,.1],[-1.0,.75],[-.85,.8],[-1.25,1.3],[-2.6,1.3],[-2.6,.1]); z.p('#a30d17',[-.9,.2],[-1.6,1.0],[-1.45,1.05],[-1.7,1.3],[-1.95,1.3],[-1.75,.95],[-1.9,.9],[-1.2,.2]); z.p(w,[-2.1,.35],[-2.6,.75],[-2.6,.62],[-2.2,.3]); z.p(r,[.95,.1],[.35,.1],[.72,.42],[.62,.46],[.95,.8]); z.p(r,[1.72,.1],[2.6,.1],[2.6,.36],[2.1,.3],[2.2,.44],[1.72,.3]); z.p(r,[.4,.86],[-.9,.86],[-.95,1.3],[.4,1.3]);
        z.nrTuer=.1;z.pir=[1.82,.21,.2];z.schild('febi bilstein',-.42,.62,.54,.15,r,w,0); z.text('LANDGRAF',-.35,.42,.055,'#222'); });
      z.oben(()=>{ z.p(r,[.4,0],[-2.4,0],[-2.4,1.05],[.4,1.05]); z.p(r,[.7,0],[1.7,0],[1.72,.27],[1.2,.3],[.95,.5],[.7,.55]); z.p('#a30d17',[.95,.5],[1.2,.3],[1.72,.27],[1.72,.3],[1.24,.34],[1.0,.56]); z.p(r,[1.75,.98],[2.3,.75],[2.3,1.05],[1.4,1.05]); });
      z.schrift('febi',-.3,0,.3,w,0,0); z.schrift('bilstein',-.04,.1,.1,w); z.haube(1.4,0,()=>{z.p(w,[-.19,-.16],[.19,-.16],[.19,.16],[-.19,.16]);z.p(r,[-.17,-.14],[.17,-.14],[.17,.14],[-.17,.14]);z.text('febi',0,.04,.13,w,0,0,0);z.text('bilstein',0,-.08,.06,w,0,0,0);}); z.schrift('LANDGRAF',2.12,0,.09,'#222'); z.nrHaube=[1.18,-.5,.24];  z.vorn(()=>{z.p(r,[-1,.1],[-.75,.1],[-.7,.35],[-1,.45]);z.p(r,[1,.1],[.75,.1],[.7,.35],[1,.45]);}); z.hinten(()=>{z.p(r,[-1,0],[1,0],[1,.9],[-1,.9]);z.text('LANDGRAF',0,.5,.07,w);}); },
    80:z=>{ const b='#1436c4',g='#f0a21c',h='#ffd45a',k='#161616'; z.grund(b);z.spiegel=b;z.fluegel='#101216';z.fluegelText=['/////AMG','#e6e9ee']; const r=z.zuf(5);
      const spritz=(a,y,n,w,q)=>{for(let i=0;i<n;i++)z.kreis(r()>.4?g:h,a+(r()-.5)*w,y+(r()-.5)*q,.008+r()*.03,.008+r()*.024);};
      z.seite(()=>{ z.p(g,[.98,.1],[.98,.5],[.8,.62,.72,.48],[.6,.36,.45,.5],[.3,.66,.12,.5],[0,.4,-.12,.56],[-.3,.78,-.45,.62],[-.6,.5,-.7,.74],[-.85,1.0,-1.05,.88],[-1.4,.98,-1.7,.92],[-1.9,.86,-2.0,.98],[-2.2,1.08,-2.6,.9],[-2.6,.1]); z.p(h,[.9,.1],[.85,.32],[.5,.24,.2,.34],[-.2,.42,-.5,.32],[-.8,.24,-.95,.3],[-.95,.1]); spritz(-.2,.68,34,1.7,.3); spritz(-1.7,1.0,16,1,.2); for(let i=0;i<16;i++){const a=-.9+r()*1.7,y=.24+r()*.18;z.kreis(k,a,y,.022,.016);z.kreis(g,a,y,.01,.007);}
        z.pir=[1.82,.21,.2];z.p(g,[1.72,.1],[1.75,.42],[1.95,.55,2.1,.42],[2.25,.34,2.6,.5],[2.6,.1]); z.nrTuer=.1;z.pir=[1.82,.21,.2];z.text('RAVENOL',-.44,.52,.13,k,.62); z.text('WINWARD',-1.62,.79,.06,k); });
      z.oben(()=>{ z.p(g,[-1.2,.9],[-1.5,.6,-1.8,.62],[-2.0,.5,-2.3,.55],[-2.3,1.05],[-1.2,1.05]); });
      // Gepard auf der Haube
      z.haube(1.3,0,()=>{ z.p(g,[-.33,-.3],[-.4,-.05,-.3,.12],[-.36,.25,-.24,.27],[-.18,.24,-.14,.2],[0,.27,.14,.2],[.18,.24,.24,.27],[.36,.25,.3,.12],[.4,-.05,.33,-.3],[.2,-.36,.12,-.42],[0,-.46,-.12,-.42],[-.2,-.36,-.33,-.3]); z.p(h,[-.12,-.38],[-.2,-.2,-.1,-.08],[0,-.02,.1,-.08],[.2,-.2,.12,-.38],[0,-.44,-.12,-.38]); for(const s of [1,-1]){z.p('#111',[s*.06,.02],[s*.14,.1,s*.2,.05],[s*.13,-.0,s*.06,.02]);z.kreis('#7dff5a',s*.13,.045,.02);z.linie('#111',.014,[s*.055,.0],[s*.12,-.1,s*.11,-.24]);} z.p('#111',[-.05,-.1],[.05,-.1],[0,-.16]); z.p('#111',[-.1,-.22],[0,-.17],[.1,-.22],[.07,-.36],[-.07,-.36]); for(const s of [1,-1]){z.p('#fff',[s*.08,-.22],[s*.05,-.215],[s*.062,-.29]);z.p('#fff',[s*.065,-.355],[s*.04,-.355],[s*.05,-.3]);} for(let i=0;i<34;i++){const x=(r()-.5)*.62,y=(r()-.45)*.5;if(Math.abs(x)>.17||y>.1)z.kreis('#111',x,y,.016+r()*.012);} spritz(0,.0,30,1.0,.9); });
      z.schrift('RAVENOL',.82,0,.07,'#fff'); z.schrift('AMG MOTORSPORT',-.25,0,.12,'#fff',0,.8); z.haube(2.13,.02,()=>z.amg(0,0,.12,'#fff')); z.nrHaube=[1.0,-.52,.22];  z.vorn(()=>{z.p(g,[-1,.1],[-.72,.1],[-.78,.34],[-1,.42]);z.p(g,[1,.1],[.72,.1],[.78,.34],[1,.42]);}); z.hinten(()=>{z.p(g,[-1,0],[1,0],[1,.45],[.5,.55,0,.45],[-.5,.38,-1,.5]);z.text('RAVENOL',0,.52,.08,'#fff');}); },
    48:z=>{ const y='#fff01a',g='#0f9b45',k='#0d1a12'; z.grund(y);z.spiegel=g;z.fluegel='#101216';z.fluegelText=['/////AMG','#e6e9ee'];
      const schuppen=(a0,a1,o,s=.105)=>{ for(let j=0;j<8;j++)for(let i=0;i<=(a1-a0)/s;i++){const a=a0+i*s+(j%2)*s/2,b=.1+j*s*.8,oo=o(a);if(b>oo)continue;const t=Math.min(1,Math.max(0,b/oo));z.g.globalAlpha=1;z.p(g,...[0,1,2,3,4,5].map(q=>[a+Math.cos(q*1.047+.52)*s*.66,b+Math.sin(q*1.047+.52)*s*.62]));z.p(t<.35?'#54c23c':'#c8e01f',...[0,1,2,3,4,5].map(q=>[a+Math.cos(q*1.047+.52)*s*(.3+.27*t),b+Math.sin(q*1.047+.52)*s*(.28+.26*t)]));} };
      const box=(a,b,w,h)=>{z.p(g,[a-w/2,b-h/2],[a+w/2,b-h/2],[a+w/2,b+h/2],[a-w/2,b+h/2]);z.text('MANN',a,b+h*.22,h*.42,y,w*.9,0,0);z.text('FILTER',a,b-h*.24,h*.42,y,w*.9,0,0);};
      z.seite(()=>{ schuppen(-2.5,2.4,a=>a<-.7?.95:a>1.6?.5:.42+.1*Math.sin(a*3)); z.p(k,[.98,.1],[.98,.62],[.86,.4],[.8,.5],[.7,.3],[.6,.38],[.5,.1]); z.p('#fff',[.93,.45],[.86,.4],[.84,.22]); z.p('#fff',[.78,.4],[.71,.32],[.69,.18]); z.linie(g,.02,[.7,.95],[.2,.84],[-.6,.9],[-1.2,1.1]); z.nrTuer=.1;z.pir=[1.82,.21,.2];box(-.43,.62,.54,.27); });
      z.oben(()=>{ for(let i=0;i<7;i++){const a=.9+i*.19;z.p(g,[a,1.05],[a+.19,1.05],[a+.12,.72+.05*(i%2)]);z.linie(g,.014,[a+.12,.72],[a+.05,.6],[a+.14,.52]);} z.p(g,[-1.0,.62],[-2.3,.5],[-2.3,1.05],[-1.0,1.05]); z.linie(k,.012,[.8,.3],[1.0,.22],[.95,.14],[1.2,.2]); });
      z.haube(-.35,0,()=>box(0,0,.62,.3)); z.haube(2.08,0,()=>box(0,0,.5,.2)); z.schrift('TECHEMET',.92,0,.07,'#4b4b1c'); z.schrift('WINWARD',1.4,0,.08,'#222'); z.nrHaube=[1.12,-.5,.24];  z.vorn(()=>{z.p(g,[-1,.1],[-.7,.1],[-.8,.3],[-.72,.38],[-1,.5]);z.p(g,[1,.1],[.7,.1],[.8,.3],[.72,.38],[1,.5]);z.p('#fff',[-.8,.3],[-.72,.38],[-.72,.24]);z.p('#fff',[.8,.3],[.72,.38],[.72,.24]);}); z.hinten(()=>{z.p(g,[-1,0],[1,0],[1,.5],[-1,.5]);z.text('MANN-FILTER',0,.5,.08,y);}); },
    69:z=>{ const b='#1a2d80',r='#dd1a26',k='#23262f'; z.grund(b);z.spiegel=r;z.fluegel='#15171c';z.fluegelText=['VERSTAPPEN.COM','#e8ebf2']; const q=z.zuf(9);
      const netz=(a0,a1,b0,b1,s)=>{for(let a=a0;a<a1;a+=s)for(let c=b0;c<b1;c+=s*.8){const j=()=>(q()-.5)*s*.5,p=[a+j(),c+j()];z.linie(r,.011,p,[a+s+j(),c+j()]);z.linie(r,.011,p,[a+s*.5+j(),c+s*.8+j()]);}};
      z.seite(()=>{ z.p(z.lauf([-.85,0],[-1.7,0],b,'#20284f',k),[-.8,.1],[-.8,1.3],[-2.6,1.3],[-2.6,.1]); z.p('#323642',[-1.0,1.1],[-1.4,.95],[-1.3,.88],[-1.8,.8],[-2.6,.86],[-2.6,1.1]); z.innen([[2.6,.1],[2.6,.36],[1.75,.42],[1.72,.1]],()=>{z.p('#8e131d',[2.6,0],[2.6,.5],[1.7,.5],[1.7,0]);netz(1.7,2.6,.05,.5,.13);}); netz(-.8,.95,.12,.3,.14); z.p(r,[.75,.93],[.1,1.18],[-.35,1.18],[-.62,.86],[-.68,.86],[-.4,1.23],[.12,1.23],[.8,.96]); netz(-.95,-.5,.8,1.15,.12);
        z.kreis('#ffd21f',.17,.6,.27); z.stier(-.2,.56,.36,r,1); z.text('WÜRTH',-.1,.17,.045,'#fff'); z.text('BEER CAPITAL',-1.5,.79,.045,'#dfe3ee'); });
      z.oben(()=>{ netz(1.3,2.4,.55,1.0,.15); z.p('#323642',[1.35,.62],[1.7,.5],[1.9,.75],[1.4,.8]); z.p(r,[.3,.55],[-.45,.62],[-.45,.66],[.3,.59]); z.p(k,[-.8,0],[-2.4,0],[-2.4,1.05],[-.8,1.05]); });
      z.schrift('VERSTAPPEN.COM',.42,0,.085,'#e8ebf2',0,.95); z.haube(.05,0,()=>{z.kreis('#dfe6f7',0,0,.26,.2);z.kreis(b,0,0,.22,.165);z.kreis('#dfe6f7',0,0,.1,.08);}); z.haube(2.25,0,()=>z.redbull(0,0,.17)); z.schrift('ECONOX',1.45,.1,.055,'#fff'); z.nrHaube=[1.62,-.52,.22]; z.pir=[2.02,.27,.24];
      z.vorn(()=>{ z.innen([[-1,.1],[1,.1],[1,.32],[-1,.32]],()=>{z.p('#8e131d',[-1,0],[1,0],[1,.5],[-1,.5]);netz(-1,1,.05,.4,.13);}); }); z.hinten(()=>{z.p(k,[-1,0],[1,0],[1,.9],[-1,.9]);}); },
    14:z=>{ const p='#f39ccb',n='#17235f',r='#d91a28',w='#ffffff'; z.grund(p);z.spiegel=n;z.fluegel=r;z.fluegelText=['windhager','#ffffff'];
      z.seite(()=>{ z.p(r,[-.95,.1],[-1.35,1.3],[-2.6,1.3],[-2.6,.1]); z.p(n,[-.9,.1],[-1.3,1.3],[-1.36,1.3],[-.96,.1]); z.p(w,[-.87,.1],[-1.27,1.3],[-1.3,1.3],[-.9,.1]); z.p(n,[-.81,.1],[-1.21,1.3],[-1.24,1.3],[-.84,.1]); z.p(n,[.6,1.02],[.1,1.18],[-.4,1.18],[-.7,1.3],[.6,1.3]);
        z.text('BWT',-.2,.58,.27,n,.8,0,0); z.text('BEST WATER TECHNOLOGY',-.24,.36,.045,n,.8); z.text('windhager',-1.62,.82,.09,w,.55);  });
      z.oben(()=>{ z.p(n,[.7,0],[-.5,0],[-.9,.3],[-.5,.72],[.7,.72]); z.p(r,[-1.0,0],[-2.4,0],[-2.4,1.05],[-1.3,1.05]); z.p(w,[-.97,0],[-1.0,0],[-1.3,1.05],[-1.27,1.05]); });
      z.schrift('Emil Frey',.35,0,.1,w); z.haube(.05,0,()=>{z.kreis('#dfe6f7',0,0,.26,.2);z.kreis(n,0,0,.22,.165);z.kreis('#dfe6f7',0,0,.1,.08);}); z.schrift('BWT',2.24,0,.17,n,0,.7); z.schrift('BWT',1.45,.0,.13,n,0,.6); z.nrHaube=[1.62,-.52,.22]; z.pir=[2.02,.27,.24]; z.hinten(()=>{z.p(r,[-1,0],[1,0],[1,.9],[-1,.9]);}); },
    130:z=>abt(z,'#f2dc1a'), 10:z=>abt(z,'#e0182a'),
    63:z=>grt(z), 19:z=>grt(z,1), 25:z=>doerr(z), 16:z=>doerr(z,'#2f8dff'),
    7:z=>mascot(z,'#0b6b58','#e6ff14'), 8:z=>mascot(z,'#e6ff14','#0b6b58')
  };
  // Entwürfe, die sich zwei Autos teilen
  const niere=(z,k)=>z.vorn(()=>{for(const s of [1,-1]){z.p(k,[s*.035,.27],[s*.31,.27],[s*.39,.45],[s*.36,.74],[s*.1,.8],[s*.035,.74]);z.p(k,[s*.42,.2],[s*.9,.2],[s*.84,.3],[s*.5,.32]);}z.p(k,[-.4,.1],[.4,.1],[.4,.26],[-.4,.26]);z.schild('PIRELLI',.79,.2,.24,.06,'#ffcb05','#d3151c');z.schild('PIRELLI',-.79,.2,.24,.06,'#ffcb05','#d3151c');z.pir=null;});
  function manthey(z,a,b){ const k='#121410'; z.grund(a);z.spiegel='#7a2fb0';z.fluegel=k;z.fluegelText=['TRICORP','#ffffff'];
    z.seite(()=>{ z.p(b,[.98,.2],[.55,.22],[.72,.5,.95,.72]); z.p(b,[.5,.84],[-.2,.95,-.9,.8],[-1.5,.98,-2.5,.84],[-2.5,.9],[-1.5,1.06,-.9,.88],[-.2,1.04,.5,.9]); z.p(b,[-1.6,.3],[-2.5,.3],[-2.5,.62],[-2.0,.42,-1.65,.55]); z.linie(b,.02,[.4,.25],[-.1,.34,-.55,.24]); z.linie(b,.02,[.35,.3],[-.1,.4,-.5,.3]); z.p(b,[1.65,.3],[2.4,.36],[2.4,.44],[1.62,.42]); z.linie(b,.018,[1.0,.86],[1.4,.82,1.9,.6]);
      z.text('KÜS',-.12,.6,.18,k,0,0,0); z.text('TRICORP',-1.72,.9,.08,k);  });
    z.oben(()=>{ z.p(b,[.75,.44],[1.4,.36],[2.3,.22],[2.3,.27],[1.4,.43],[.75,.52]); z.p(b,[.9,.75],[1.6,.82],[2.2,.72],[2.2,.76],[1.6,.88],[.9,.82]); z.p(b,[.4,.3],[-1,.4],[-2.3,.3],[-2.3,.36],[-1,.47],[.4,.36]); z.p(b,[-1.3,.6],[-2.2,.66],[-2.2,.8],[-1.3,.72]); });
    z.oben(()=>z.p(k,[1.46,0],[1.62,0],[1.6,.27],[1.44,.33])); z.haube(1.18,0,()=>{z.linie(k,.018,[-.1,.09],[-.1,-.07],[.1,-.07],[.1,.09]);z.text('TRICORP',0,.0,.085,k);}); z.schrift('KÜS',1.93,0,.16,k,0,0); for(const x of [-.5,.5])z.schrift('VELTINS',2.03,x,.055,k,0,0); z.schrift('KÜS',-.2,0,.2,k); z.nrHaube=[1.1,-.52,.22];
    z.vorn(()=>{ z.schild('motorsport',0,.45,.34,.06,'#fff','#d3151c'); z.text('H&R',.5,.42,.05,k); z.p('#141414',[-.62,.12],[.62,.12],[.62,.34],[-.62,.34]); z.schild('MOTUL',0,.24,.42,.12,'#c4121e','#fff'); }); z.hinten(()=>{ z.text('MANTHEY',0,.62,.09,k); z.p(b,[-1,.3],[1,.3],[1,.36],[-1,.36]); }); }
  function abt(z,s){ const n='#0c1026',w='#f4f5f8',r='#d3142b'; z.grund(n);z.spiegel=s;z.fluegel='#0c0e14';z.fluegelText=['bihler','#ffffff'];
    z.seite(()=>{ z.innen([[.98,.12],[.98,.85],[.3,.85],[-.42,.6],[-.3,.12]],()=>z.kreis('#ffc906',.45,.52,.42)); z.stier(-.02,.56,.34,r,1); z.text('SCHAEFFLER',-1.4,.81,.065,w,.45,0,0); z.text('SÜDPACK',-1.92,.68,.055,w); z.kreis(w,-.86,.62,.05); z.p(s,[1.72,.22],[2.2,.24],[2.35,.34],[2.2,.29],[1.72,.27]); });
    z.oben(()=>z.p(w,[1.42,0],[2.2,0],[2.16,.4],[1.62,.62],[1.42,.56])); z.schrift('SONAX',2.12,0,.1,r,0,.62); z.haube(2.32,0,()=>z.redbull(0,-.01,.17)); z.schrift('SÜDPACK',.34,0,.12,w,0,.8); z.haube(.08,0,()=>z.redbull(0,0,.24)); for(const x of [-.62,.62])z.schrift('FESER GRAF',2.02,x,.045,w); z.nrHaube=[1.55,-.66,.22]; z.pir=[2.0,.32,.22];
    z.vorn(()=>{z.schild('motorsport',0,.42,.3,.055,'#fff','#d3151c');z.text('ABT',0,.24,.09,s);}); z.hinten(()=>z.text('ABT SPORTSLINE',0,.7,.07,w)); }
  function grt(z,um){ const [g,k]=um?['#0d0d10','#b8934a']:['#b8934a','#0d0d10'],w='#f2f2f2'; z.grund(g);z.metall=.55;z.rau=.36;z.spiegel=k;z.fluegel=g;z.fluegelText=['TGI',k];
    z.seite(()=>{ z.p(k,[2.6,0],[2.6,.36],[1.75,.52],[1.0,.86],[.2,.74],[-.6,.84],[-1.3,.92],[-2.0,.72],[-2.6,.7],[-2.6,0]); for(let i=0;i<9;i++)z.p(g,[.75+i*.03,.8-i*.012],[.76+i*.03,.8-i*.012],[.6+i*.03,.68],[.59+i*.03,.68]); z.p(w,[.9,.1],[-.95,.1],[-.95,.2],[.75,.2]); z.text('GRASSER-RACING.COM',-.05,.15,.05,k,1);
      z.text('TGI',-.01,.53,.29,g,.52,0,0); z.text('Grapos',-1.45,.8,.1,w,0,0,1,SCHREIB); z.text('Grapos',1.98,.46,.07,w,0,0,1,SCHREIB); });
    z.oben(()=>{ z.p(k,[1.4,.55],[2.4,.78],[2.4,1.05],[1.2,1.05]); z.p(k,[.7,0],[-.3,0],[-.6,.35],[-.3,.62],[.7,.62]); for(let i=0;i<5;i++)z.p(k,[-1.0-i*.12,.55],[-1.05-i*.12,.55],[-1.15-i*.12,.85],[-1.1-i*.12,.85]); });
    z.schrift('TGI',2.26,.06,.2,k,0,.45); z.schrift('GRASSER',.3,0,.12,g); z.nrHaube=[1.55,-.6,.22]; z.pir=[2.0,.3,.22];
    z.vorn(()=>{z.p(k,[-1,0],[1,0],[1,.36],[.6,.42],[-.6,.42],[-1,.36]);z.schild('motorsport',-.3,.46,.26,.05,'#fff','#d3151c');z.text('TGI',.0,.25,.1,g);}); z.hinten(()=>{z.p(k,[-1,0],[1,0],[1,.6],[-1,.6]);z.text('GRASSER RACING',0,.68,.07,k);}); }
  function doerr(z,o='#ff7a1f'){ const k='#0e1014',w='#f3f4f6',b='#1b62c0',r='#d3202c'; z.grund(k);z.spiegel=o;z.fluegel='#0c0d10';z.fluegelText=['DÖRR MOTORSPORT','#ffffff'];
    const yuka=(a,y,h)=>{const d=z.s,l=h*3.6,s=d*l,e=d*h;z.p(b,[a-s/2,y-h/2],[a+s*.12,y-h/2],[a+s*.17,y+h/2],[a-s/2+e*.2,y+h/2]);z.p(r,[a+s*.05,y-h*.75],[a+s/2,y-h*.75],[a+s/2+e*.1,y+h*.1],[a+s*.1,y+h*.1]);z.text('YUKA',a-s*.2,y,h*.8,w,l*.5);z.text('tel',a+s*.29,y-h*.33,h*.72,w,l*.32);};
    z.seite(()=>{ z.linie(o,.02,[2.3,.42],[1.9,.6,1.5,.85],[.9,.95,.3,.8],[-.3,.68,-.62,.86],[-1.0,1.05,-1.6,.95],[-2.1,.86,-2.4,.8]); z.linie(o,.02,[.95,.2],[.6,.22,.2,.32],[-.3,.45,-.85,.3]); z.linie(o,.014,[.75,1.02],[.2,1.14,-.4,1.1],[-1.0,1.0,-1.5,.84]); z.p(w,[-.35,.36],[-.95,.36],[-1.3,.84],[-.72,.84]); z.p(b,[-.42,.4],[-.62,.4],[-.92,.8],[-.72,.8]); z.p(r,[-.68,.4],[-.9,.4],[-1.2,.8],[-.98,.8]); yuka(-.05,.62,.15); z.text('RÜHL24',-1.75,.86,.08,o); z.text('Denseo',1.95,.62,.05,w); });
    z.oben(()=>{ z.linie(o,.02,[1.35,.62],[1.8,.55,2.3,.3]); z.linie(o,.02,[1.3,.82],[1.8,.9,2.2,.72]); z.linie(o,.016,[.4,.5],[-.6,.45,-2.0,.62]); for(const [x,h] of [[.05,.03],[.1,.015],[.14,.03],[.2,.05],[.26,.015],[.3,.02]])z.p(w,[-.2,x],[.18,x],[.18,x+h],[-.2,x+h]); });
    z.schrift('RÜHL24',2.03,.0,.1,w); z.haube(2.2,0,()=>yuka(0,0,.12)); z.nrHaube=[1.6,-.55,.23]; z.pir=[2.02,.27,.24];
    z.vorn(()=>{z.schild('RAVENOL',0,.44,.26,.05,w,'#17389f');z.linie(o,.018,[-.95,.45],[-.6,.36],[-.52,.16]);z.linie(o,.018,[.95,.45],[.6,.36],[.52,.16]);}); z.hinten(()=>{z.linie(o,.02,[-1,.62],[1,.62]);z.text('DÖRR MOTORSPORT',0,.7,.06,w);}); }
  function mascot(z,a,b){ const hell=hellig(a)>.5,w=hell?'#0b3d33':'#ffffff',k='#0d1413'; z.grund(a);z.spiegel=b;z.fluegel='#101216';z.fluegelText=['MASCOT','#ffffff'];
    z.seite(()=>{ for(const [o,d] of [[0,.2],[.26,.05],[.35,.05],[.44,.03],[.51,.02]])z.p(b,[-.35-o,.1],[-.35-o-d,.1],[-1.0-o-d,.95],[-1.0-o,.95]); if(hell)z.p('#b3141f',[-1.6,.95],[-2.4,1.02],[-2.4,.86],[-1.75,.84]); z.p(k,[-2.05,.1],[-2.6,.1],[-2.6,.36],[-2.1,.34]); z.linie(b,.02,[.95,.3],[.6,.24],[-.2,.22]); z.linie(b,.03,[1.75,.2],[1.95,.3,2.0,.42]);
      z.nrTuer=.42;z.text('MASCOT',-.12,.67,.15,w,.56); z.text('WORKWEAR',-.12,.53,.08,w,.54); z.text('comtoyou',-1.75,.8,.07,w,0,0,0); z.text('WINMAX',.92,.68,.045,w,.2); });
    z.oben(()=>{ for(const [x,d] of [[0,.13],[.16,.03],[.215,.025],[.265,.02],[.31,.015]])z.p(b,[2.3,x*.75],[1.0,x*1.15],[1.0,(x+d)*1.15],[2.3,(x+d)*.75]); z.p(b,[.0,0],[-2.3,0],[-2.3,.1],[.0,.1]); z.p(b,[0,.14],[-2.3,.14],[-2.3,.17],[0,.17]); });
    z.schrift('MASCOT WORKWEAR',.93,0,.075,w,0,.7); z.nrHaube=[1.18,-.38,.18]; z.pir=[1.86,.3,.22]; 
    z.vorn(()=>{z.p(k,[-.44,.36],[.44,.36],[.5,.46],[.42,.56],[-.42,.56],[-.5,.46]);for(const x of [-.72,.72])z.schild('CHAMPION',x,.42,.24,.055,'#d3151c','#fff');z.schild('motorsport',0,.6,.26,.05,'#fff','#d3151c');}); z.hinten(()=>{z.text('comtoyou racing',0,.62,.07,w);z.p(k,[-1,0],[1,0],[1,.36],[-1,.36]);}); }
  const hellig=c=>{const n=parseInt(c.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255;};
  var SCHREIB='"Brush Script MT","Segoe Script",Georgia,cursive', zuf=n=>{let s=n*9301+49297;return()=>(s=(s*9301+49297)%233280)/233280;};
  // Werkzeugkasten zum Malen: alle Maße in Metern. a = Längsachse z (vorn +), y = Höhe, x = quer
  function karte(f,fm,gr){ const N=Math.min(2048,gr*2),cv=document.createElement('canvas');cv.width=cv.height=N; const g=cv.getContext('2d'); g.scale(N/B,N/H);
    let S=1; // Leserichtung in der aktuellen Ansicht
    const schr=(t,x,y,h,c,mw,w=0,kursiv=1,font=F)=>{ g.save();g.translate(x,y);g.scale(S,-1);g.rotate(w);g.scale(.01,.01);g.font=`${kursiv?'italic ':''}800 ${h*138}px ${font}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,0,h*5,mw?mw*100:undefined);g.restore(); };
    const sicht=(x,y,b,h,ox,oy,sx,fn,s)=>{ z.s=s; g.save();g.beginPath();g.rect(x,y,b,h);g.clip();g.translate(ox,oy);g.scale(sx,-1);S=s;fn(s);g.restore();S=z.s=1; };
    const pfad=q=>{g.beginPath();q.forEach(k=>k.length>2?(k.length>4?g.bezierCurveTo(...k):g.quadraticCurveTo(...k)):g.lineTo(k[0],k[1]));};
    const z={ g, f, fm, s:1, spiegel:f.farben[1], fluegel:'#101216', fluegelText:null, nrHaube:[1.35,-.47,.25], rv:fm.rv, rh:fm.rh, zuf,
      grund(c){g.fillStyle=c;g.fillRect(0,0,B,H);},
      // Fläche; Punkte [a,b], mit Kontrollpunkt [ca,cb,a,b] rund
      p(c,...q){g.fillStyle=c;pfad(q);g.closePath();g.fill();},
      linie(c,w,...q){g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';pfad(q);g.stroke();},
      kreis(c,a,b,r,r2=r){g.fillStyle=c;g.beginPath();g.ellipse(a,b,r,r2,0,0,7);g.fill();},
      // Verlauf von Punkt u nach v als Farbe
      lauf(u,v,...c){const l=g.createLinearGradient(...u,...v);c.forEach((x,i)=>l.addColorStop(i/(c.length-1),x));return l;},
      innen(q,fn){g.save();pfad(q);g.closePath();g.clip();fn();g.restore();},
      // Seiten: x>0 ist die linke Wagenseite, dort zeigt vorn nach links
      seite(fn){sicht(0,0,B,1.25,2.6,1.25,-1,fn,-1);sicht(0,1.25,B,1.25,2.6,2.5,1,fn,1);},
      // Oben, beide Hälften gespiegelt: Punkte [z, |x|]
      oben(fn){for(const s of [1,-1]){g.save();g.beginPath();g.rect(0,s>0?3.55:2.5,B,1.05);g.clip();g.translate(2.6,3.55);g.scale(1,s);fn(s);g.restore();}},
      // Oben, von vorn gelesen: Mittelpunkt z,x; darin x nach rechts, y zur Scheibe
      haube(zz,x,fn,w=0){g.save();g.beginPath();g.rect(0,2.5,B,2.1);g.clip();g.translate(zz+2.6,3.55-x);g.rotate(-Math.PI/2-w);g.scale(1,-1);S=1;fn();g.restore();},
      vorn(fn){sicht(0,4.6,2.1,.9,1.05,5.5,1,fn,1);}, hinten(fn){sicht(2.1,4.6,2.1,.9,3.15,5.5,1,fn,1);},
      text:schr, schrift(t,zz,x,h,c,schreib,mw,w){z.haube(zz,x,()=>schr(t,0,0,h,c,mw,0,1,schreib?SCHREIB:F),w);},
      schild(t,a,y,b,h,grund,c,kursiv=1){z.p(grund,[a-b/2,y-h/2],[a+b/2,y-h/2],[a+b/2,y+h/2],[a-b/2,y+h/2]);schr(t,a,y,h*.78,c,b*.9,0,kursiv);},
      fahne(t,a,y,b,h,c){ const l=b/2,k=h/2; z.linie(c,.012,[a-l,y-k],[a+l,y-k],[a+l-.05,y],[a+l,y+k],[a-l,y+k],[a-l+.05,y],[a-l,y-k]); schr(t,a,y,h*.8,c,b*.82); },
      amg(a,y,h,c){for(let i=0;i<5;i++){const x=a-S*(h*1.95-i*h*.3);z.p(c,[x,y-h/2],[x+S*h*.17,y-h/2],[x+S*h*.52,y+h/2],[x+S*h*.35,y+h/2]);}schr('AMG',a+S*h*.95,y,h,c,h*2.1);},
      muschel(a,y,r){ const m=(k,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(a-r*k*.42,y-r*k*.85);for(let i=0;i<=24;i++){const w=Math.PI*(1.12-i/24*1.24),q=r*k*(1+.045*Math.abs(Math.sin(i/24*Math.PI*3.5)));g.lineTo(a+Math.cos(w)*q*1.08,y+Math.sin(w)*q*.92-.1*r);}g.lineTo(a+r*k*.42,y-r*k*.85);g.closePath();g.fill();}; m(1.22,'#fff');m(1.12,'#dd1d21');m(.9,'#fbce07'); for(let i=-3;i<=3;i++)z.linie('#dd1d21',r*.075,[a+i*r*.09,y-r*.62],[a+i*r*.27,y+r*(.62-Math.abs(i)*.09)]); },
      // Roter Stier vor gelber Sonne; dir 1 = Kopf in Richtung +a
      stier(a,y,h,c='#d3142b',dir=1,sonne){ if(sonne)z.kreis(sonne,a+dir*h*.55,y+h*.1,h*.52); g.save();g.translate(a,y);g.scale(dir*h,h); g.strokeStyle=c;g.lineWidth=.05;g.lineCap='round';pfad([[-.9,.12],[-1.22,.2,-1.14,.48]]);g.stroke();z.kreis(c,-1.13,.5,.055,.08); pfad([[-.88,.18],[-.5,.32,-.1,.3],[.15,.48,.4,.39],[.6,.3,.68,.16],[.74,.22],[.84,.24,.97,.36],[.95,.18,.84,.1],[.99,-.05],[.96,-.16],[.83,-.16],[.72,-.06],[.62,-.14,.54,-.18],[.72,-.28],[.9,-.22],[.94,-.29],[.72,-.42],[.46,-.3],[.38,-.28],[.43,-.45],[.25,-.54],[.22,-.47],[.31,-.41],[.22,-.22],[0,-.12,-.3,-.09],[-.42,-.24],[-.62,-.34],[-.71,-.57],[-.8,-.55],[-.75,-.28],[-.62,-.13],[-.8,-.2],[-1.02,-.26],[-1.16,-.45],[-1.24,-.4],[-1.1,-.15],[-.94,-.05],[-1.0,.08,-.88,.18]]);g.fillStyle=c;g.fill();g.restore(); },
      redbull(a,y,h){ z.kreis('#ffc906',a,y+h*.62,h*.42); z.stier(a-S*h*.62,y+h*.6,h*.62,'#d3142b',S); z.stier(a+S*h*.62,y+h*.6,h*.62,'#d3142b',-S); g.save();g.lineJoin='round';schr('Red Bull',a,y-h*.28,h*.72,'#d3142b',h*2.6,0,0);g.restore(); },
      tafel(a,y,b){ const h=b*1.55; g.save();g.translate(a,y);g.scale(S,1); const s=S;S=1; z.p('#fff',[-b/2,-h/2],[b/2,-h/2],[b/2,h/2],[-b/2,h/2]);z.p('#0b8f4d',[-b/2,h*.2],[b/2,h*.2],[b/2,h/2],[-b/2,h/2]);z.p('#ffcb05',[-b/2,-h/2],[b/2,-h/2],[b/2,-h*.24],[-b/2,-h*.24]); schr('DEKRA',0,h*.345,h*.2,'#fff',b*.9,0,0);schr(z.nr,0,-h*.015,h*.36,'#111',b*.9,0,0);schr('ADAC',0,-h*.37,h*.2,'#111',b*.9,0,0);S=s;g.restore(); },
      pirelli(a,y,b){ z.schild('PIRELLI',a,y,b,b*.24,'#ffcb05','#d3151c'); } };
    z.nr=nummer(f); const e=entwurf(f); e(z);
    if(e!==E.raster){ z.seite(()=>{ const a=z.nrTuer??fm.rv-.95; z.tafel(a,z.nrY??.56,.27); if(z.pir!==null)z.pirelli(...(z.pir||[fm.rv+.63,.32,.26])); }); const [a,x,b]=z.nrHaube; z.haube(a,x,()=>z.tafel(0,0,b),.22);
      // Steinschlag und Reifenabrieb an den Seiten unten
      const r=zuf(f.nr+3); z.seite(()=>{for(let i=0;i<gr*.5;i++){z.g.fillStyle=`rgba(20,18,16,${r()*.3})`;z.g.fillRect(-2.5+r()*5,.1+r()**2*.35,.008,.006);}}); }
    const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=8;t.z=z;return t; }
  const nummer=f=>({7:'007',8:'008'})[f.nr]||String(f.nr), entwurf=f=>f.sonder?E['s_'+f.sonder]:f.eigen?E.eigen:E[f.design??f.nr]||E.eigen;
  // Lackmaterial: wählt je Bildpunkt Seite, Oberseite, Front/Heck, Flügel oder Spiegel
  function lack(f,fm,env,gr){ const t=karte(f,fm,gr),m=new THREE.MeshPhysicalMaterial({envMap:env,metalness:t.z.metall??.15,roughness:t.z.rau??.42,clearcoat:t.z.matt?.25:1,clearcoatRoughness:t.z.matt?.35:.03,envMapIntensity:.8,side:THREE.DoubleSide}), C=c=>({value:new THREE.Color(c)});
    m.onBeforeCompile=s=>{ Object.assign(s.uniforms,{lk:{value:t},sp:C(t.z.spiegel),fw:C(t.z.fluegel),sw:{value:new THREE.Vector4(...(fm.sw||[0,0,0,0]))},fl:{value:new THREE.Vector2(...fm.fl)},sz:{value:new THREE.Vector4(...fm.sp)}});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lP,lN;').replace('#include <begin_vertex>','#include <begin_vertex>\nlP=position;lN=normal;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 lP,lN;uniform sampler2D lk;uniform vec3 sp,fw;uniform vec2 fl;uniform vec4 sz,sw;')
       .replace('#include <map_fragment>',`{ vec3 a=abs(lN); vec2 M=1./vec2(5.2,5.5);
        vec3 cs=texture2D(lk,vec2(lP.x>0.?2.6-lP.z:lP.z+2.6,(lP.x>0.?1.25:2.5)-clamp(lP.y,.01,1.24))*M).rgb;
        vec3 co=texture2D(lk,vec2(lP.z+2.6,3.55-clamp(lP.x,-1.04,1.04))*M).rgb;
        vec3 cv=texture2D(lk,vec2(lP.z>0.?clamp(lP.x,-1.04,1.04)+1.05:3.15-clamp(lP.x,-1.04,1.04),5.5-clamp(lP.y,.01,.89))*M).rgb;
        float fk=.4*smoothstep(.7,.8,abs(lP.x))*step(lP.y,.88)*step(abs(lP.z),1.2), o=smoothstep(-.02,.02,a.y*1.05-max(a.x,a.z)-fk), v=abs(lP.z)>1.75?smoothstep(-.02,.02,a.z-a.x*1.1):0.;
        vec3 c=mix(mix(cs,cv,v),co,o); if(lP.z<fl.x&&lP.y>fl.y)c=abs(lP.x)>.86?vec3(.012):a.x>.5?vec3(.012):fw; if(abs(lP.x)>sz.x&&lP.y>sz.y&&lP.z>sz.z&&lP.z<sz.w)c=sp; if(lP.y<sw.x||(lP.z<sw.y&&lP.y<sw.z)||(lP.z>sw.w&&sw.w>0.&&lP.y<sw.x+.05))c=vec3(.012); diffuseColor.rgb*=c; }`); };
    m.customProgramCacheKey=()=>'lack'; m.addEventListener('dispose',()=>t.dispose()); return [m,t.z]; }
  // Windschutzscheibe ausmessen: Oberkante als Bogen y = y0 - k·x²
  function scheibe(g,ab=0){ const P=g.attributes.position,N=g.attributes.normal,b=Array(6).fill(-9);for(let i=0;i<P.count;i++){const x=Math.abs(P.getX(i)),j=Math.floor(x/.1);if(j<6&&P.getZ(i)>-.3&&N.getZ(i)*Math.sign(N.getY(i)||1)>.12&&Math.abs(N.getX(i))<.6)b[j]=Math.max(b[j],P.getY(i));} const y0=b[0],k=Math.max(0,(y0-Math.max(b[4],b[5]))/.22); return {y0:y0+ab,k:isFinite(k)?k:0}; }
  function glas(f,sch,env){ const cv=document.createElement('canvas');cv.width=512;cv.height=160;const g=cv.getContext('2d'),t=new THREE.CanvasTexture(cv); g.fillStyle='#08090b';g.fillRect(0,0,512,44);g.textBaseline='middle';g.textAlign='center';g.fillStyle='#ffd400';g.font='italic 800 36px '+F;g.fillText('DTM',256,24);g.fillRect(24,8,30,28);g.fillRect(458,8,30,28);g.fillStyle='#fff';g.font='italic 700 22px '+F;g.fillText((f.name||'').split(' ').slice(1).join(' ').toUpperCase(),370,25,130);g.font='italic 800 78px '+F;g.fillStyle='rgba(255,255,255,.92)';g.fillText(nummer(f),98,98,120);
    t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.flipY=false; const m=new THREE.MeshPhysicalMaterial({envMap:env,color:'#07090d',metalness:0,roughness:.04,transparent:true,opacity:.62,envMapIntensity:1.3,side:THREE.DoubleSide,depthWrite:false}),{y0,k}=sch;
    m.onBeforeCompile=s=>{ Object.assign(s.uniforms,{gt:{value:t},gy:{value:new THREE.Vector2(y0,k)}}); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lP,lN;').replace('#include <begin_vertex>','#include <begin_vertex>\nlP=position;lN=normal;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 lP,lN;uniform sampler2D gt;uniform vec2 gy;').replace('#include <map_fragment>',`{ vec2 q=vec2(lP.x/1.3+.5,(gy.x-gy.y*lP.x*lP.x-lP.y)/.29); vec4 b=texture2D(gt,clamp(q,0.,1.)); if(lP.z>-.35&&abs(lN.x)<.72&&lN.z*sign(lN.y)>.1&&q.y>-.4&&q.y<1.&&abs(lP.x)<.64){diffuseColor.rgb=mix(diffuseColor.rgb,b.rgb,b.a);diffuseColor.a=max(diffuseColor.a,b.a);} }`); };
    m.customProgramCacheKey=()=>'glas'; m.addEventListener('dispose',()=>t.dispose()); return m; }
  // Schrift auf dem Heckflügel: Lage aus dem Modell messen
  function fluegel(teile,z,fm){ if(!z.fluegelText)return null; let P=[];for(const g of teile){const a=g?.attributes.position;if(!a)continue;for(let i=0;i<a.count;i+=3){ if(a.getY(i)<fm.fl[1]-.05||a.getZ(i)>fm.fl[0]-.05)continue; for(let k=0;k<3;k++){const u=i+k,v=i+(k+1)%3,p=a.getX(u)-.07,q=a.getX(v)-.07;if(p*q<0){const t=p/(p-q);P.push([a.getZ(u)+(a.getZ(v)-a.getZ(u))*t,a.getY(u)+(a.getY(v)-a.getY(u))*t]);}} }} if(P.length<4)return null;
    const gip=Math.max(...P.map(p=>p[1]));P=P.filter(p=>p[1]>gip-.1);const zs=P.map(p=>p[0]),a=Math.min(...zs),b=Math.max(...zs),d=(b-a)*.36,hoch=(u,v)=>Math.max(-9,...P.filter(p=>p[0]>=u&&p[0]<=v).map(p=>p[1])),y0=hoch(a,a+d),y1=hoch(b-d,b); if(y0<0||y1<0||b-a<.08)return null;
    const cv=document.createElement('canvas');cv.width=512;cv.height=80;const g=cv.getContext('2d');g.font='italic 800 78px '+F;g.textAlign='center';g.textBaseline='middle';g.fillStyle=z.fluegelText[1];g.fillText(z.fluegelText[0],256,44,500); const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
    const l=b-a,m=new THREE.Mesh(new THREE.PlaneGeometry(1.25,l*.7),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4})); m.rotation.x=-Math.PI/2+Math.atan2(y0-y1,l*.7);m.position.set(0,(y0+y1)/2+.022,(a+b)/2);m.renderOrder=1; return m; }
  function auto(f,F,env,gr){ const [m,z]=lack(f,F.m,env,gr); return {lack:m,glas:glas(f,F.scheibe,env),fluegel:fluegel([F.g.echt.nah.carbon,F.g.echt.nah.lack,F.g.echt.nah.dunkel],z,F.m)}; }
  // Messraster zum Entwickeln
  E.raster=z=>{ z.grund('#c9cfd8'); const g=z.g,gitter=(a0,a1,b1)=>{for(let a=a0;a<=a1;a+=.25){z.linie(a%1===0?'#d00':'#334',.006,[a,0],[a,b1]);}for(let b=0;b<=b1;b+=.25){z.linie(b%.5===0?'#06c':'#789',.006,[a0,b],[a1,b]);if(b)for(let a=a0+.125;a<a1;a+=.5)z.text(b+'',a,b,.05,'#06c',0,0,0);}for(let a=a0;a<=a1;a+=.25)for(const b of [.4,.65,.9])z.text(a+'',a,b,.05,'#b00',0,0,0);}; z.seite(()=>gitter(-2.5,2.5,1.25)); z.vorn(()=>gitter(-1,1,.9)); z.hinten(()=>gitter(-1,1,.9));
    z.oben(()=>{for(let a=-2.5;a<=2.5;a+=.25)z.linie(a%1===0?'#d00':'#334',.006,[a,0],[a,1]);for(let b=0;b<=1;b+=.25)z.linie(b%.5===0?'#06c':'#789',.006,[-2.5,b],[2.5,b]);}); for(let a=-2.5;a<=2.5;a+=.25)for(const x of [-.6,-.1,.4])z.schrift(a+'',a,x,.05,'#b00'); };
  return {E,auto,scheibe};
})();
