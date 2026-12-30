// Weiche Formen aus Querschnitten: für Karts, Hebebühne und Truck
const Formen=(()=>{
  // ringe: [Ort auf der Achse, Mitte u, Mitte v, halbe Breite u, halbe Höhe v, Eckigkeit]. Achse x: u=z,v=y; Achse y: u=x,v=z; Achse z: u=x,v=y
  function schale(achse,ringe,n=20){ const p=[],ix=[],ort=(t,u,v)=>achse==='x'?[t,v,u]:achse==='y'?[u,t,v]:[u,v,t];
    ringe.forEach(([t,cu,cv,ru,rv,e=3])=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);p.push(...ort(t,cu+ru*Math.sign(c)*Math.abs(c)**(2/e),cv+rv*Math.sign(s)*Math.abs(s)**(2/e)));}});
    for(let r=0;r<ringe.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;ix.push(a,b,b+n,a,b+n,a+n);}
    for(const [r,um] of [[0,1],[ringe.length-1,0]]){const q=ringe[r],m=p.length/3;p.push(...ort(q[0],q[1],q[2]));for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;um?ix.push(m,b,a):ix.push(m,a,b);}}
    let vol=0; const P=i=>p.slice(i*3,i*3+3); for(let i=0;i<ix.length;i+=3){const [a,b,c]=[P(ix[i]),P(ix[i+1]),P(ix[i+2])];vol+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]);} if(vol<0)for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g; }
  const rohr=(l,r,n=16)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(q=>new THREE.Vector3(...q))),n,r,8);
  const dreh=(l,n=28)=>new THREE.LatheGeometry(l.map(q=>new THREE.Vector2(...q)),n);
  return {schale,rohr,dreh};
})();
