// Liest GLB oder ZIP (glTF), behält nur Form, Farben und kleine Bilder, packt alles und legt es in Stücken in der Datenbank ab.
{
const $=i=>document.getElementById(i), pause=()=>new Promise(r=>setTimeout(r,20));
const melde=(t,p,art='')=>{$('lauf').hidden=false;$('lauf').className=art;$('text').textContent=t;$('balken').style.width=(p||0)+'%';};
class Halt extends Error{}
const packen=async(u,art,F)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new F(art))).arrayBuffer());

// ZIP: Verzeichnis am Ende lesen, einzelne Dateien auf Abruf entpacken
function zip(buf){ const d=new DataView(buf); let e=buf.byteLength-22; while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--; if(e<0)throw new Halt('Die ZIP-Datei ist beschädigt. Lade sie bitte noch einmal herunter.');
  const n=d.getUint16(e+10,true),L=new Map(); let p=d.getUint32(e+16,true); for(let i=0;i<n;i++){ const nl=d.getUint16(p+28,true),name=new TextDecoder().decode(new Uint8Array(buf,p+46,nl)); L.set(name,{art:d.getUint16(p+10,true),lang:d.getUint32(p+20,true),ab:d.getUint32(p+42,true)}); p+=46+nl+d.getUint16(p+30,true)+d.getUint16(p+32,true); }
  return {namen:[...L.keys()],async lies(name){ const x=L.get(name); if(!x)return null; const a=x.ab+30+d.getUint16(x.ab+26,true)+d.getUint16(x.ab+28,true),roh=new Uint8Array(buf,a,x.lang); return x.art===0?roh.slice():packen(roh,'deflate-raw',DecompressionStream); }}; }

async function oeffne(buf){ const k=new DataView(buf).getUint32(0,true);
  if(k===0x46546C67){ const d=new DataView(buf); let p=12,json,bin; while(p+8<=buf.byteLength){const l=d.getUint32(p,true),t=d.getUint32(p+4,true); if(t===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,p+8,l))); else if(t===0x004E4942&&!bin)bin=new Uint8Array(buf,p+8,l); p+=8+l;} return {json,hol:async u=>u===undefined?bin:null}; }
  if(k===0x04034b50){ const z=zip(buf),g=z.namen.find(n=>/\.glb$/i.test(n)); if(g)return oeffne((await z.lies(g)).buffer); const s=z.namen.find(n=>/\.gltf$/i.test(n)); if(!s)throw new Halt('In der ZIP ist kein glTF- oder GLB-Modell. Wähle auf Sketchfab beim Herunterladen das Format GLB.');
    const pf=s.slice(0,s.lastIndexOf('/')+1); return {json:JSON.parse(new TextDecoder().decode(await z.lies(s))),hol:u=>z.lies(pf+decodeURIComponent(u))}; }
  throw new Halt('Das ist keine GLB-Datei. Wähle auf Sketchfab beim Herunterladen das Format GLB.'); }

const TYP={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},ANZ={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
async function schrumpfe(buf){ const {json:J,hol}=await oeffne(buf); if((J.extensionsRequired||[]).some(e=>/draco|meshopt/i.test(e)))throw new Halt('Dieses Modell ist schon gepackt, das kann ich hier nicht lesen. Schreib das bitte Claude.');
  const puffer=await Promise.all((J.buffers||[]).map(async b=>b.uri?.startsWith('data:')?Uint8Array.from(atob(b.uri.split(',')[1]),c=>c.charCodeAt(0)):hol(b.uri))); if(puffer.some(b=>!b))throw new Halt('In der Datei fehlt ein Teil des Modells. Lade sie bitte noch einmal herunter.');
  const sicht=i=>{const v=J.bufferViews[i],b=puffer[v.buffer];return b.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);};
  const lies=i=>{ const a=J.accessors[i],T=TYP[a.componentType],n=ANZ[a.type],o=new (T===Float32Array||a.normalized?Float32Array:T)(a.count*n); if(a.bufferView===undefined)return{o,n}; const v=J.bufferViews[a.bufferView],b=puffer[v.buffer],st=v.byteStride||T.BYTES_PER_ELEMENT*n,s=b.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),D=new DataView(b.buffer),g={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'}[a.componentType],q=a.normalized?1/{5120:127,5121:255,5122:32767,5123:65535}[a.componentType]:1; for(let k=0;k<a.count;k++)for(let c=0;c<n;c++)o[k*n+c]=D[g](s+k*st+c*T.BYTES_PER_ELEMENT,true)*q; return{o,n}; };
  const teile=[]; let ort=0; const leg=t=>{const u=new Uint8Array(t.buffer,t.byteOffset,t.byteLength),r=[ort,t.length];teile.push(u);ort+=u.length;const f=(4-ort%4)%4;if(f){teile.push(new Uint8Array(f));ort+=f;}return r;};
  const eng=({o,n})=>{const lo=Array(n).fill(Infinity),hi=Array(n).fill(-Infinity);for(let i=0;i<o.length;i++){const c=i%n;if(o[i]<lo[c])lo[c]=o[i];if(o[i]>hi[c])hi[c]=o[i];}const q=new Uint16Array(o.length);for(let i=0;i<o.length;i++){const c=i%n;q[i]=Math.round((o[i]-lo[c])/((hi[c]-lo[c])||1)*65535);}return{lo,hi,d:leg(q)};};
  let ecken=0,drei=0; const fertig=new Map(),einmal=(k,f)=>{if(!fertig.has(k))fertig.set(k,f());return fertig.get(k);}, netze=[],N=(J.meshes||[]).length;
  for(let m=0;m<N;m++){ const M=J.meshes[m]; netze.push({name:M.name,prims:M.primitives.filter(p=>p.attributes.POSITION!==undefined).map(p=>{const A=p.attributes,r={mode:p.mode,mat:p.material,pos:einmal('p'+A.POSITION,()=>{const x=lies(A.POSITION);ecken+=x.o.length/3;return eng(x);})}; if(A.NORMAL!==undefined)r.nor=einmal('n'+A.NORMAL,()=>{const{o}=lies(A.NORMAL),q=new Int8Array(o.length);for(let i=0;i<o.length;i++)q[i]=Math.round(o[i]*127);return leg(q);}); if(A.TEXCOORD_0!==undefined)r.uv=einmal('u'+A.TEXCOORD_0,()=>eng(lies(A.TEXCOORD_0))); if(p.indices!==undefined)r.idx=einmal('i'+p.indices,()=>{const{o}=lies(p.indices);drei+=o.length/3;const gr=o.some(v=>v>65535),t=gr?Uint32Array.from(o):Uint16Array.from(o);return{b:gr?4:2,d:leg(t)};}); return r;})}); if(m%8===0){melde('Form wird verkleinert …',10+m/N*30);await pause();} }
  // Nur Farbbilder behalten, klein und als JPEG
  const bilder={},wahl=new Set((J.materials||[]).map(m=>m.pbrMetallicRoughness?.baseColorTexture?.index).filter(i=>i!==undefined).map(i=>J.textures[i].source).filter(i=>i!==undefined)); const seite=wahl.size>12?512:1024; let z=0;
  for(const i of wahl){ melde('Bilder werden verkleinert …',42+z++/wahl.size*18); try{ const b=J.images[i],roh=b.bufferView!==undefined?sicht(b.bufferView):b.uri.startsWith('data:')?Uint8Array.from(atob(b.uri.split(',')[1]),c=>c.charCodeAt(0)):await hol(b.uri),im=await createImageBitmap(new Blob([roh],{type:b.mimeType||(/png$/i.test(b.uri)?'image/png':'image/jpeg')})),f=Math.min(1,seite/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*f));c.height=Math.max(1,Math.round(im.height*f));c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();const j=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));bilder[i]=leg(new Uint8Array(await j.arrayBuffer()));c.width=0; }catch(e){ console.warn('Bild übersprungen',i,e); } }
  const kopf=new TextEncoder().encode(JSON.stringify({v:1,asset:J.asset,scene:J.scene,scenes:J.scenes,nodes:J.nodes,netze,bilder,texturen:(J.textures||[]).map(t=>t.source),materialien:(J.materials||[]).map(m=>({name:m.name,pbr:m.pbrMetallicRoughness,glow:m.emissiveFactor,alpha:m.alphaMode,ext:m.extensions}))}));
  const ganz=new Uint8Array(4+kopf.length+ort);new DataView(ganz.buffer).setUint32(0,kopf.length,true);ganz.set(kopf,4);let p=4+kopf.length;for(const t of teile){ganz.set(t,p);p+=t.length;}
  melde('Wird gepackt …',62);await pause(); return {daten:await packen(ganz,'gzip',CompressionStream),ecken,drei:Math.round(drei)}; }

const mb=n=>(n/1048576).toLocaleString('de-DE',{maximumFractionDigits:1})+' MB';
async function los(f){ $('feld').classList.add('aus'); try{ melde(`${f.name} wird gelesen …`,4); await pause(); const {daten,ecken,drei}=await schrumpfe(await f.arrayBuffer());
    window.ergebnis=daten; if(daten.length>45e6)throw new Halt(`Auch verkleinert sind es noch ${mb(daten.length)}. Nimm auf Sketchfab bitte die kleinste Größe.`);
    melde('Verbindung zum Ablegen …',64); const db=await Promise.race([window.claude?.use?window.claude.use('db'):null,new Promise(r=>setTimeout(r,60000,null))]); if(!db)throw new Halt('Ich kann hier nichts ablegen. Öffne die Seite in der Claude-App oder auf claude.ai und melde dich an.');
    const id='m'+Date.now(),S=180000,n=Math.ceil(daten.length/S); for(let i=0;i<n;i++){ const u=daten.subarray(i*S,(i+1)*S);let s='';for(let k=0;k<u.length;k+=8192)s+=String.fromCharCode(...u.subarray(k,k+8192)); const ref=db.doc(`teile/${id}-${String(i).padStart(4,'0')}`),x={modell:id,i,d:btoa(s)};
      for(let v=0;;v++){try{await ref.set(x);break;}catch(e){if(v>4||!['unavailable','resource_exhausted'].includes(e.code))throw e;await new Promise(r=>setTimeout(r,1500*(v+1)));}} melde(`Wird abgelegt: ${i+1} von ${n} Teilen. Lass die Seite offen.`,65+(i+1)/n*34); }
    await db.doc('modelle/'+id).set({name:f.name,vorher:f.size,nachher:daten.length,teile:n,ecken,drei});
    melde(`Fertig! Aus ${mb(f.size)} wurden ${mb(daten.length)}. Schreib Claude im Chat jetzt „ist da“.`,100,'fertig');
  }catch(e){ console.error(e); melde(e instanceof Halt?e.message:e.code==='quota_exceeded'?'Der Speicher dieser Seite ist voll. Schreib das bitte Claude.':`Das hat nicht geklappt. Schick Claude diese Meldung: ${e.code||''} ${e.message||e}`,0,'fehler'); }
  $('feld').classList.remove('aus'); }
$('datei').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)los(f);});
}
