import zlib,struct

def load(path):
    d=open(path,'rb').read()
    p=8; idat=b''; w=h=bd=ct=None
    while p<len(d):
        ln=struct.unpack('>I',d[p:p+4])[0]; typ=d[p+4:p+8]; data=d[p+8:p+8+ln]
        if typ==b'IHDR': w,h,bd,ct=struct.unpack('>IIBB',data[:10])
        elif typ==b'IDAT': idat+=data
        p+=12+ln
    assert bd==8 and ct in (2,6), (bd,ct)
    raw=zlib.decompress(idat); ch=3 if ct==2 else 4
    stride=w*ch; out=bytearray(); prev=bytearray(stride); i=0
    for y in range(h):
        f=raw[i]; i+=1
        line=bytearray(raw[i:i+stride]); i+=stride
        if f:
            for x in range(stride):
                a=line[x-ch] if x>=ch else 0
                b=prev[x]; c=prev[x-ch] if x>=ch else 0
                if f==1: line[x]=(line[x]+a)&255
                elif f==2: line[x]=(line[x]+b)&255
                elif f==3: line[x]=(line[x]+(a+b)//2)&255
                else:
                    pp=a+b-c; pa=abs(pp-a); pb=abs(pp-b); pc=abs(pp-c)
                    pr=a if (pa<=pb and pa<=pc) else (b if pb<=pc else c)
                    line[x]=(line[x]+pr)&255
        out+=line; prev=line
    return w,h,ch,out

def save_rgba(path,w,h,buf):
    raw=bytearray()
    for y in range(h):
        raw.append(0); raw+=buf[y*w*4:(y+1)*w*4]
    def chunk(t,d):
        c=struct.pack('>I',len(d))+t+d
        return c+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))
    png+=chunk(b'IDAT',zlib.compress(bytes(raw),9))+chunk(b'IEND',b'')
    open(path,'wb').write(png)

def save_rgb(path,w,h,buf):
    """buf = RGBA-Bytes; speichert ohne Alphakanal."""
    raw=bytearray()
    for y in range(h):
        raw.append(0)
        row=buf[y*w*4:(y+1)*w*4]
        for x in range(w):
            raw+=row[x*4:x*4+3]
    def chunk(t,d):
        c=struct.pack('>I',len(d))+t+d
        return c+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))
    png+=chunk(b'IDAT',zlib.compress(bytes(raw),9))+chunk(b'IEND',b'')
    open(path,'wb').write(png)
