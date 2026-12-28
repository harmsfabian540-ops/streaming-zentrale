// Lackierungen der DTM 2026. Gemalt wird in Metern auf fünf Ansichten (Seiten, oben, vorn, hinten, Flügel);
// der Shader wählt je Bildpunkt die passende Ansicht. So sitzt jede Schrift unverzerrt auf dem echten Modell.
const Lack = (() => {
  const B=5.2,H=5.5,F='"Saira Condensed","Arial Narrow",Arial,sans-serif';
  // Entwürfe je Startnummer
  const E={
    36:z=>{ const b='#17389f',g='#ffc814',k='#0d0f14'; z.grund(b);z.spiegel=g;z.fluegel=k;z.fluegelText=['MUSTANG','#e9edf5'];
      z.seite(()=>{ z.p(k,[-2.6,0],[2.6,0],[2.6,.2],[-2.6,.2]); z.p(g,[-1.0,.2],[.95,.2],[.95,.225],[-1.0,.225]);
        z.p(g,[.98,.2],[.7,.2],[.62,.52],[.98,.6]); z.p(g,[.62,.2],[-.75,.2],[-.95,.33],[.5,.27]);
        z.p(g,[-.55,.86],[-.95,1.3],[-1.35,1.3],[-1.62,.92],[-1.95,.86],[-1.75,.8],[-1.2,.84]); for(let i=0;i<13;i++)z.p(i%2?b:g,[-1.35-i*.055,.74],[-1.375-i*.055,.74],[-1.5-i*.055,.98],[-1.475-i*.055,.98]);
        z.linie(g,.014,[-.72,.3],[-.82,.42],[-.74,.52],[-.86,.62],[-.8,.72],[-.93,.8],[-1.08,.76],[-1.2,.8],[-1.5,.82],[-1.85,.8],[-2.05,.7],[-2.12,.52],[-2.04,.42],[-2.1,.3]);
        for(let i=0;i<16;i++)z.p(g,[1.72+i*.05,.45],[1.735+i*.05,.45],[1.78+i*.05,.535],[1.765+i*.05,.535]);
        z.fahne('RAVENOL',-.3,.6,.62,.13,g); z.text('HAUPT RACING TEAM',-.1,.12,.06,g); });
      z.oben(()=>{ z.p(k,[.95,.3],[1.62,.36],[1.5,.62],[.9,.56]); for(let i=0;i<13;i++){const u=.93+i*.055;z.p(g,[u,.6],[u+.024,.6],[u+.1,.86],[u+.076,.86]);} z.p(g,[-1.1,.42],[-1.8,.52],[-1.9,.8],[-1.15,.7]); });
      z.schrift('HRT',1.3,.02,.14,g); z.fahneOben('RAVENOL',1.82,0,.8,.15,g); z.schrift('Ford',-.02,0,.19,g,1); z.schrift('RACING',.17,0,.13,g);
      z.vorn(()=>{ z.p(k,[-1,0],[1,0],[1,.3],[-1,.3]); z.p(g,[-1,.075],[1,.075],[1,.1],[-1,.1]); for(let i=0;i<34;i++){const x=-.95+i*.056;z.p(g,[x,.45],[x+.022,.45],[x+.05,.535],[x+.028,.535]);} z.p(k,[-.93,.54],[.93,.54],[.9,.69],[.45,.67],[-.45,.67],[-.9,.69]); z.text('HAUPT RACING TEAM',0,.415,.045,g,.9); });
      z.hinten(()=>{ z.p(k,[-1,0],[1,0],[1,.42],[-1,.42]); z.text('RAVENOL',0,.62,.1,g); }); }
  };
  const hellig=c=>{const n=parseInt(c.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255;};
  function karte(f,fm,gr){ const N=gr*2>2048?2048:gr*2,cv=document.createElement('canvas');cv.width=cv.height=N; const g=cv.getContext('2d'); g.scale(N/B,N/H);
    let S=1; // Leserichtung in der aktuellen Ansicht
    const schr=(t,x,y,h,c,mw,w=0,kursiv=1,font=F)=>{ g.save();g.translate(x,y);g.scale(S,-1);g.rotate(w);g.scale(.01,.01);g.font=`${kursiv?'italic ':''}800 ${h*138}px ${font}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,0,h*5,mw?mw*100:undefined);g.restore(); };
    const sicht=(x,y,b,h,ox,oy,sx,fn,s)=>{ g.save();g.beginPath();g.rect(x,y,b,h);g.clip();g.translate(ox,oy);g.scale(sx,-1);S=s;fn();g.restore();S=1; };
    const z={ g, spiegel:f.farben[1], fluegel:'#101216', fluegelText:null, rv:fm.rv, rh:fm.rh,
      grund(c){g.fillStyle=c;g.fillRect(0,0,B,H);},
      p(c,...q){g.fillStyle=c;g.beginPath();q.forEach(([a,b])=>g.lineTo(a,b));g.closePath();g.fill();},
      linie(c,w,...q){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();q.forEach(([a,b])=>g.lineTo(a,b));g.stroke();},
      // Seiten: x>0 ist die linke Wagenseite, dort zeigt vorn nach links
      seite(fn){sicht(0,0,B,1.25,2.6,1.25,-1,fn,-1);sicht(0,1.25,B,1.25,2.6,2.5,1,fn,1);},
      oben(fn){for(const s of [1,-1]){g.save();g.beginPath();g.rect(0,2.5,B,2.1);g.clip();g.translate(2.6,3.55);g.scale(1,s);fn();g.restore();}},
      vorn(fn){sicht(0,4.6,2.1,.9,1.05,5.5,1,fn,1);}, hinten(fn){sicht(2.1,4.6,2.1,.9,3.15,5.5,1,fn,1);},
      text:schr,
      schrift(t,zz,x,h,c,schreib,mw){g.save();g.translate(zz+2.6,3.55-x);g.rotate(-Math.PI/2);g.scale(1,-1);schr(t,0,0,h,c,mw,0,1,schreib?'"Brush Script MT","Segoe Script",Georgia,cursive':F);g.restore();},
      fahne(t,a,y,b,h,c){ const l=b/2,k=h/2; z.linie(c,.012,[a-l,y-k],[a+l,y-k],[a+l-.05,y],[a+l,y+k],[a-l,y+k],[a-l+.05,y],[a-l,y-k]); schr(t,a,y,h*.8,c,b*.82); },
      fahneOben(t,zz,x,b,h,c){g.save();g.translate(zz+2.6,3.55-x);g.rotate(-Math.PI/2);g.scale(1,-1);z.fahne(t,0,0,b,h,c);g.restore();},
      tafel(a,y,b){ const h=b*1.55; g.save();g.translate(a,y);g.scale(S,1); z.p('#fff',[-b/2,-h/2],[b/2,-h/2],[b/2,h/2],[-b/2,h/2]);z.p('#0b8f4d',[-b/2,h*.2],[b/2,h*.2],[b/2,h/2],[-b/2,h/2]);z.p('#ffcb05',[-b/2,-h/2],[b/2,-h/2],[b/2,-h*.24],[-b/2,-h*.24]); const s=S;S=1;schr('DEKRA',0,h*.345,h*.2,'#fff',b*.9,0,0);schr(z.nr,0,-h*.015,h*.36,'#111',b*.9,0,0);schr('ADAC',0,-h*.37,h*.2,'#111',b*.9,0,0);S=s;g.restore(); },
      pirelli(a,y,b){ const h=b*.24;z.p('#ffcb05',[a-b/2,y-h/2],[a+b/2,y-h/2],[a+b/2,y+h/2],[a-b/2,y+h/2]);schr('PIRELLI',a,y,h*.8,'#d3151c',b*.9); } };
    z.nr=({7:'007',8:'008'})[f.nr]||String(f.nr);
    (E[f.design??f.nr])(z);
    z.seite(()=>{ z.tafel(fm.rv-.95,.56,.27); z.pirelli(fm.rv+.63,.32,.26); });
    { g.save();g.translate(1.32+2.6,3.55+.47);g.rotate(-Math.PI/2+.25);g.scale(1,-1);z.tafel(0,0,.24);g.restore(); }
    // Flügelfeld, halber Maßstab
    g.fillStyle=z.fluegel;g.fillRect(4.2,4.6,1,.9); if(z.fluegelText){g.save();g.translate(4.7,5.05);g.scale(.5,-.5);schr(z.fluegelText[0],0,0,.2,z.fluegelText[1],1.3);g.restore();}
    const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.flipY=false;t.anisotropy=8;t.z=z;zs_[f.nr]=z;return t; }
  function material(m,f,fm,gr){ const t=karte(f,fm,gr),fl=fm.fluegel||[fm.zA+.62,1.0]; m.map=null;
    m.onBeforeCompile=s=>{ Object.assign(s.uniforms,{lk:{value:t},sp:{value:new THREE.Color(t.z.spiegel)},fl:{value:new THREE.Vector2(...fl)}});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lP,lN;').replace('#include <begin_vertex>','#include <begin_vertex>\nlP=position;lN=normal;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 lP,lN;uniform sampler2D lk;uniform vec3 sp;uniform vec2 fl;')
       .replace('#include <map_fragment>',`{ vec3 a=abs(lN); vec2 M=1./vec2(5.2,5.5);
        vec3 cs=texture2D(lk,vec2(lP.x>0.?2.6-lP.z:lP.z+2.6,(lP.x>0.?1.25:2.5)-clamp(lP.y,.01,1.24))*M).rgb;
        vec3 co=texture2D(lk,vec2(lP.z+2.6,3.55-clamp(lP.x,-1.04,1.04))*M).rgb;
        vec3 cv=texture2D(lk,vec2(lP.z>0.?lP.x+1.05:3.15-lP.x,5.5-clamp(lP.y,.01,.89))*M).rgb;
        vec3 cf=texture2D(lk,vec2(4.7+clamp(lP.x,-.98,.98)*.5,5.05+clamp((lP.z-fl.x+.25),-.4,.4)*.5)*M).rgb;
        float o=smoothstep(-.02,.02,a.y*1.05-max(a.x,a.z)), v=abs(lP.z)>1.75?smoothstep(-.02,.02,a.z-a.x*1.1):0.;
        vec3 c=mix(mix(cs,cv,v),co,o); if(lP.z<fl.x&&lP.y>fl.y)c=cf; if(a.x>-1.&&abs(lP.x)>.84&&lP.y>.88&&lP.z>-.2&&lP.z<1.)c=sp; diffuseColor.rgb*=c; }`); };
    m.customProgramCacheKey=()=>'lack'; return m; }
  // Schrift auf dem Heckflügel: Lage aus dem Modell messen
  function fluegel(teile,f,fm){ const z=karteZ(f,fm); if(!z.fluegelText)return null; let P=[];for(const g of teile){const a=g?.attributes.position;if(!a)continue;for(let i=0;i<a.count;i++)if(Math.abs(a.getX(i))<.25&&a.getY(i)>.98&&a.getZ(i)<fm.zA+.75)P.push([a.getZ(i),a.getY(i)]);} const gip=Math.max(...P.map(p=>p[1]));P=P.filter(p=>p[1]>gip-.1);if(P.length<6)return null;
    const zs=P.map(p=>p[0]),a=Math.min(...zs),b=Math.max(...zs),oben=(u,v)=>Math.max(...P.filter(p=>p[0]>=u&&p[0]<=v).map(p=>p[1])),d=(b-a)*.35,y0=oben(a,a+d),y1=oben(b-d,b); if(!isFinite(y0+y1))return null;
    const cv=document.createElement('canvas');cv.width=512;cv.height=80;const g=cv.getContext('2d');g.font='italic 800 78px '+F;g.textAlign='center';g.textBaseline='middle';g.fillStyle=z.fluegelText[1];g.fillText(z.fluegelText[0],256,44,500); const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
    const l=b-a,m=new THREE.Mesh(new THREE.PlaneGeometry(1.25,l*.62),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-4})); m.rotation.x=-Math.PI/2+Math.atan2(y0-y1,l*.65);m.position.set(0,(y0+y1)/2+.012,(a+b)/2); return m; }
  const zs_={},karteZ=(f,fm)=>zs_[f.nr]||(karte(f,fm,64),zs_[f.nr]);
  return {E,material,fluegel,hat:f=>!!E[f.design??f.nr]&&!f.eigen};
})();
