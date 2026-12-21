import json,math,time,urllib.request
B="/private/tmp/claude-501/s/836795977098/scratchpad/";D=B+"mock2/"
F={c:json.load(open(D+f"transit/{c}.json")) for c in("tokyo","kyoto","osaka")}
def unpack(p):
    a=b=0;o=[]
    for i in range(0,len(p),2): a+=p[i];b+=p[i+1];o.append((a/1e5,b/1e5))
    return o
def dist(p,q): return math.hypot((p[0]-q[0])*111320,(p[1]-q[1])*111320*math.cos(math.radians(p[0])))
def length(l): return sum(dist(a,b) for a,b in zip(l,l[1:]))
def station(c,name,line):
    f=F[c];li=[i for i,l in enumerate(f["lines"]) if l[0]==line][0]
    s=[x for x in f["stations"] if li in x[3] and (x[2]==name or x[2].startswith(name))]
    if not s: raise KeyError(f"{c} {name} {line}: "+", ".join(x[2] for x in f["stations"] if li in x[3]))
    s.sort(key=lambda x:len(x[2]));return (s[0][0],s[0][1]),li
def cut(c,line,a,b):
    p,li=station(c,a,line);q,_=station(c,b,line);best=None
    for path in F[c]["lines"][li][2]:
        l=unpack(path);i=min(range(len(l)),key=lambda k:dist(l[k],p));j=min(range(len(l)),key=lambda k:dist(l[k],q));miss=dist(l[i],p)+dist(l[j],q)
        opts=[l[i:j+1] if i<=j else l[j:i+1][::-1]]
        if dist(l[0],l[-1])<400: opts.append(l[i:]+l[:j+1] if i>j else (l[j:]+l[:i+1])[::-1])
        s=min((o for o in opts if len(o)>1),key=length,default=None)
        if s and (best is None or miss<best[0]): best=(miss,s)
    if best is None or best[0]>1500: raise ValueError(f"{line} {a} {b} miss {best and best[0]}")
    return [p]+best[1]+[q],F[c]["lines"][li][1]
T={
"haneda>shinjuku":[("tokyo","Keikyu Line","Haneda Airport Terminal 3","Keikyu-Kamata","Shinagawa"),("tokyo","Yamanote Line","Shinagawa","Shinjuku")],
"shibuya>haneda":[("tokyo","Yamanote Line","Shibuya","Shinagawa"),("tokyo","Keikyu Line","Shinagawa","Keikyu-Kamata","Haneda Airport Terminal 3")],
"shinjuku>shinagawa":[("tokyo","Yamanote Line","Shinjuku","Shinagawa")],
"shinjuku>tsukiji":[("tokyo","Oedo Line","Shinjuku","Tsukijishijo")],
"ginza>azabudai":[("tokyo","Hibiya Line","Ginza","Kamiyacho")],
"shinjuku>disneysea":[("tokyo","Chuo Line","Shinjuku","Tokyo"),("tokyo","Keiyo Line","Tokyo","Maihama"),("tokyo","Disney Resort Line","Resort Gateway","Tokyo DisneySea")],
"disneysea>shinjuku":[("tokyo","Disney Resort Line","Tokyo DisneySea","Resort Gateway"),("tokyo","Keiyo Line","Maihama","Tokyo"),("tokyo","Chuo Line","Tokyo","Shinjuku")],
"akihabara>shinjuku":[("tokyo","Chuo-Sobu Line","Akihabara","Shinjuku")],
"kawaguchiko>chureito":[("tokyo","Fujikyu Line","Kawaguchiko","Mt. Fuji","Shimoyoshida")],
"chureito>kawaguchiko":[("tokyo","Fujikyu Line","Shimoyoshida","Mt. Fuji","Kawaguchiko")],
"namba>shin-osaka":[("osaka","Midosuji Line","Namba","Shin-Osaka")],
"kyoto-station>shijo":[("kyoto","Karasuma Line","Kyoto","Shijo")],
"shijo>monkey-park":[("kyoto","Hankyu Line","Karasuma","Katsura","Arashiyama")],
"togetsukyo>shijo":[("kyoto","Hankyu Line","Arashiyama","Katsura","Karasuma")],
"shijo>inari":[("kyoto","Keihan Line","Gion-shijo","Fushimi-Inari")],
"kimono>nishiki":[("kyoto","Keihan Line","Fushimi-Inari","Gion-shijo")],
"namba>nara-station":[("osaka","Kintetsu Nara Line","Osaka Namba","Kintetsu Nara")],
"osaka-castle>tenjinbashi":[("osaka","Tanimachi Line","Tanimachi 4","Minami-Morimachi")],
"umeda-sky>namba":[("osaka","Midosuji Line","Umeda","Namba")],
"minoh-station>namba":[("osaka","Hankyu Takarazuka and Minoh Lines","Minoh","Ishibashi","Osaka-Umeda"),("osaka","Midosuji Line","Umeda","Namba")],
}
R={};bad=[]
for k,segs in T.items():
    try:
        o=[]
        for c,line,*st in segs:
            pts=[]
            for a,b in zip(st,st[1:]):
                p,col=cut(c,line,a,b);pts+=p if not pts else p[1:]
            o.append({"line":line,"color":col,"pts":pts})
        R[k]=o
    except Exception as e: bad.append((k,str(e)[:600]))
print("BAD",*bad,sep="\n")
for k,o in R.items(): print(k,[(s["line"],round(length(s["pts"])/1000,1)) for s in o])
if not bad or "--go" in __import__("sys").argv:
    def osrm(kind,a,b):
        prof={"foot":("routed-foot","foot"),"car":("routed-car","driving")}[kind]
        u=f"https://routing.openstreetmap.de/{prof[0]}/route/v1/{prof[1]}/{a[1]},{a[0]};{b[1]},{b[0]}?overview={'full' if kind=='foot' else 'simplified'}&geometries=geojson"
        for t in range(3):
            try:
                r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"TripPageMockup/1.0"}),timeout=20))["routes"][0];time.sleep(1);return [(p[1],p[0]) for p in r["geometry"]["coordinates"]],r["distance"],r["duration"]
            except Exception as e: print("retry",e);time.sleep(4)
    legs=json.load(open(B+"legs.json"))
    for l in legs:
        if l["key"] in R or l["mode"] in("train","plane") or l["key"]=="shinjuku>shinjuku-night": continue
        g=osrm("foot" if l["mode"]=="walk" else "car",l["a"],l["b"])
        if g: R[l["key"]]=[{"line":l["mode"],"pts":g[0]}];print(l["key"],l["mode"],l["min"],round(g[1]),round(g[2]/60,1))
    hub=(35.6901,139.7006)
    for k,p in {"omoide":(35.69288,139.6994),"godzilla":(35.69536,139.70203),"kabukicho":(35.69594,139.70066),"golden-gai":(35.69399,139.7047),"hanazono":(35.69331,139.70576),"tocho":(35.6896,139.6917),"one-piece-base":(35.69092,139.70407)}.items():
        g=osrm("foot",hub,p);R["hub>"+k]=[{"line":"walk","pts":g[0]}];print("hub",k,round(g[1]),round(g[2]/60,1))
    for o in R.values():
        for s in o: s["pts"]=[[round(a,5),round(b,5)] for a,b in s["pts"]]
    open(D+"routes.js","w").write("// Real routes between stops: train lines cut from transit/*.json, streets routed on OpenStreetMap (ODbL). Made by a script.\nwindow.TRIP_ROUTES = "+json.dumps(R,separators=(",",":"))+";\n")
    import os;print(os.path.getsize(D+"routes.js"))
