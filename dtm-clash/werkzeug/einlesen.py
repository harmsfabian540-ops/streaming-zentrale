import json,glob,base64,gzip,struct,sys,math
import numpy as np
T={}
for f in glob.glob('/root/.claude/projects/-home-user-streaming-zentrale/4e1fdc2d-06b6-5590-8f78-62e64bd5c4d8/tool-results/mcp-claude-artifacts-blob-*.txt'):
    for l in open(f):
        l=l.strip(); 
        if not l.startswith('{'): l=l[l.find('{'):]
        try:d=json.loads(l)
        except Exception:continue
        x=d.get('data',{})
        if 'modell' in x: T.setdefault(x['modell'],{})[x['i']]=x['d']
for m,t in T.items():
    print(m,len(t),sorted(t)==list(range(len(t))))
    u=gzip.decompress(b''.join(base64.b64decode(t[i]) for i in sorted(t))); open(f'modelle_ein/{m}.bin','wb').write(u)
    n=struct.unpack('<I',u[:4])[0]; J=json.loads(u[4:4+n]); B=u[4+n:]
    print(json.dumps(J["asset"])); print('nodes',len(J['nodes']),'netze',len(J['netze']),'bilder',{k:v[1] for k,v in J['bilder'].items()})
    for i,M in enumerate(J['materialien']): print(i,M['name'],json.dumps(M['pbr'])[:130],M.get('alpha'))
    def mat(n):
        if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
        A=np.eye(4)
        x,y,z,w=n.get('rotation',[0,0,0,1]); R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
        A[:3,:3]=R*np.array(n.get('scale',[1,1,1])); A[:3,3]=n.get('translation',[0,0,0]); return A
    def geh(i,P):
        n=J['nodes'][i]; W=P@mat(n)
        if 'mesh' in n:
            for p in J['netze'][n['mesh']]['prims']:
                o,c=p['pos']['d']; q=np.frombuffer(B,np.uint16,c,o).reshape(-1,3)/65535.; lo,hi=np.array(p['pos']['lo']),np.array(p['pos']['hi']); v=(lo+q*(hi-lo))@W[:3,:3].T+W[:3,3]
                print(n.get('name','')[:34],'|',J['materialien'][p['mat']]['name'] if p.get('mat') is not None else None,'|',p['idx']['d'][1]//3 if 'idx' in p else 0,'|',v.min(0).round(3),v.max(0).round(3))
        for k in n.get('children',[]): geh(k,W)
    for r in J['scenes'][J.get('scene',0)]['nodes']: geh(r,np.eye(4))
    for k,(o,c) in J['bilder'].items(): open(f'modelle_ein/{m}_{k}.jpg','wb').write(B[o:o+c])
