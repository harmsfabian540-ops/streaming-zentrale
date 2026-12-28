import gzip,struct,json,numpy as np
T=dict(Float32Array='<f4',Uint32Array='<u4',Uint16Array='<u2',Int16Array='<i2',Uint8Array='u1')
import os
D=os.environ['MH_DATEN']+'/' # Ordner package/assets der MakeHuman-Daten (npm ara3d-data)
def lade(f):
    b=gzip.decompress(open(D+f,'rb').read());n=struct.unpack('<I',b[4:8])[0];m=json.loads(b[8:8+n]);o=b[8+n:]
    A={a['name']:np.frombuffer(o,T[a['type']],a['length'],a['offset']) for a in m['arrays']}
    return m['meta'],A
