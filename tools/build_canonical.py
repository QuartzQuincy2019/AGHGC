# Build canonical Fandom pool/version data.
# Inputs: doc/staging/fandom-warps-full.json, current-versions.json
import json,io,re,datetime,os,copy
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rows=json.load(io.open(root+r"\doc\staging\fandom-warps-full.json",encoding="utf-8"))["rows"]
items=json.load(io.open(root+r"\doc\staging\aghgc-items.json",encoding="utf-8"))["items"]
inc=json.load(io.open(root+r"\doc\staging\increment-4.2-4.7.json",encoding="utf-8"))
cur=json.load(io.open(root+r"\doc\staging\current-versions.json",encoding="utf-8"))
def norm(s):
    s=s.lower().replace("★"," ").replace("•"," ").replace("·"," ").replace("・"," ").replace("&"," and ")
    return re.sub(r"[^a-z0-9]+","",s)
idx={}
for it in items:
    for lang,name in it["names"].items(): idx.setdefault((it["kind"],norm(name)),it["code"])
    for a in it.get("aliases",[]): idx.setdefault((it["kind"],norm(a)),it["code"])
for m in inc["missing_items"]:
    code=m["confirmed_code"]
    for name in [m["name"]]:
        idx.setdefault((m["kind"],norm(name)),code)
def code(kind,name):
    k=norm(name)
    if (kind,k) in idx: return idx[(kind,k)]
    return idx.get((kind,norm(re.sub(r"\([^)]*\)","",name))))
# Fill version for early pages that predate the Version field.
for r in rows:
    if r.get("version"): continue
    d=datetime.date.fromisoformat(r["time_start"][:10])
    best=None; bestdist=10**9
    for v in cur:
        vs=datetime.date.fromisoformat(v["dateStart"]); ve=vs+datetime.timedelta(days=v["last"]-1)
        if vs<=d<=ve: best=v["mainVersion"]; bestdist=0; break
        dist=min(abs((d-vs).days),abs((d-ve).days))
        if dist<bestdist: bestdist=dist; best=v["mainVersion"]
    r["version"]=best
# phases per main version from Fandom unique starts
byver={}
for r in rows: byver.setdefault(r["version"],[]).append(r)
versions=[]; phase_by_key={}
for ver, rs in sorted(byver.items(), key=lambda kv: tuple(int(x) for x in kv[0].split("."))):
    dates=sorted({r["time_start"][:10] for r in rs if r["time_start"]})
    first_start={d:min(r["time_start"] for r in rs if r["time_start"][:10]==d) for d in dates}
    curvers=[v for v in cur if v["mainVersion"]==ver]
    title=curvers[0]["title"] if curvers else {"zh-CN":ver,"en":"Version "+ver,"jp":ver}
    used_sessions=set()
    for i,date in enumerate(dates):
        start=first_start[date]
        end=(datetime.datetime.fromisoformat(first_start[dates[i+1]])-datetime.timedelta(seconds=1)).isoformat(timespec="seconds") if i+1<len(dates) else None
        # existing phase matching start date
        match=None
        for v in curvers:
            if v["dateStart"]==date and v["session"] not in used_sessions: match=v; break
        session=match["session"] if match else str(i+1)
        used_sessions.add(session)
        codev=f"{ver}@{session}"
        if end is None:
            finite=[r["time_end"] for r in rs if r["time_start"][:10]==date and r["time_end"]]
            end=max(finite) if finite else None
        n=len(dates)
        label=("单期" if n==1 else ("上半" if i==0 else "下半")) if n<=2 else f"第{i+1}期"
        rec={"code":codev,"mainVersion":ver,"session":session,"start":start,"end":end,"permanent":end is None,"title":title,"phaseLabel":label,"phaseIndex":i+1,"phaseCount":n}
        versions.append(rec); phase_by_key[codev]=rec

def split_multi_sup(pools):
    """Rerun groups are independent single-Up banners, not one multi-Up pool."""
    out=[]
    for p in pools:
        if len(p.get("sup", []))>1:
            for i, code in enumerate(p["sup"]):
                q=copy.deepcopy(p)
                q["code"]=p["code"]+"_"+str(i+1)
                q["sup"]=[code]
                out.append(q)
        else:
            out.append(p)
    return out

# pools: one per Fandom row; unique counters by version/type
pools=[]; counters={}
for r in sorted(rows,key=lambda x:(x["time_start"] or "",x["type"],x["page_name"])):
    ver=r["version"]
    kind="lightcone" if r["type"].startswith("lightcone") else "character"
    # find primary phase by start
    ph=[v for v in versions if v["mainVersion"]==ver and v["start"]<=r["time_start"] and (v["end"] is None or r["time_start"]<=v["end"])]
    primary=ph[0]["code"] if ph else (f"{ver}@{1}" if any(v["mainVersion"]==ver for v in versions) else None)
    key=(ver,kind); counters[key]=counters.get(key,0)+1
    prefix="C" if kind=="character" else "L"
    pcode=f"{prefix}{ver.replace('.','_')}_{counters[key]}"
    scommon_raw=r["character_5"] if kind=="character" else r["lightcone_5"]
    if not scommon_raw: scommon_raw=r["standard5"]
    rcommon_raw=[]
    for n in r["character_4"]+r["lightcone_4"]:
        c=code("character" if n in r["character_4"] else "lightcone",n)
        if c and c not in rcommon_raw: rcommon_raw.append(c)
    # map with correct kind per field
    def mapnames(kind,names):
        out=[]
        for n in names:
            c=code(kind,n)
            if not c: raise SystemExit(f"UNMATCHED {kind} {n} in {r['title']}")
            if c not in out: out.append(c)
        return out
    sup=mapnames(kind,r["featured5"])
    scommon=mapnames(kind,scommon_raw)
    rup=mapnames(kind,r["featured4"])
    rcommon=mapnames("character",r["character_4"])+mapnames("lightcone",r["lightcone_4"])
    # dedupe preserve
    rcommon=list(dict.fromkeys(rcommon))
    # phases overlapping (finite); permanent store primary only
    if r["time_end"]:
        phases=[]
        s=datetime.datetime.fromisoformat(r["time_start"]); e=datetime.datetime.fromisoformat(r["time_end"])
        for v in versions:
            if v["mainVersion"]!=ver: continue
            # A/C are special concurrent collab phases; do not attach main pools to them.
            if not str(v["session"]).isdigit() and v["code"] != primary: continue
            vs=datetime.datetime.fromisoformat(v["start"]); ve=datetime.datetime.fromisoformat(v["end"]) if v["end"] else None
            if vs<e and (ve is None or s<ve): phases.append(v["code"])
    else:
        phases=[primary]+[v["code"] for v in versions if v["mainVersion"]==ver and str(v["session"]).isdigit() and v["start"]>=r["time_start"]]
    pools.append({"code":pcode,"type":kind,"primaryVersion":primary,"phases":phases,"start":r["time_start"],"end":r["time_end"],"permanent":r["time_end"] is None,"sup":sup,"scommon":scommon,"rup":rup,"rcommon":rcommon,"name":r["page_name"],"source":r["url"],"fetchedAt":"2026-12-01"})
# diagnostics
pools=split_multi_sup(pools)
print("versions",len(versions),"pools",len(pools))
for v in versions:
    if v["mainVersion"] in ("3.4","4.4","4.7"): print(v)
for p in pools:
    if p["name"].startswith(("A Comedy","Brilliant Fixation")) and p["primaryVersion"] in ("4.7@1","4.7@2"):
        print(p["code"],p["primaryVersion"],p["name"],"scommon",len(p["scommon"]),"rcommon",len(p["rcommon"]),"phases",p["phases"])
# write JSON
out={"versions":versions,"pools":pools}
io.open(root+r"\doc\staging\canonical-data.json","w",encoding="utf-8").write(json.dumps(out,ensure_ascii=False,indent=2)+"\n")
# write JS data file
js="// generated from Fandom API; do not edit by hand\nvar CANONICAL_VERSIONS = "+json.dumps(versions,ensure_ascii=False,indent=2)+";\nvar CANONICAL_POOLS = "+json.dumps(pools,ensure_ascii=False,indent=2)+";\n"
io.open(root+r"\js\canonical-data.js","w",encoding="utf-8").write(js)
print("wrote js/canonical-data.js",len(js))
