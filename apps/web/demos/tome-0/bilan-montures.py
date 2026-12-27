import json,sys,math,collections
m=0;bad=0;touch=0;stats={}
for line in open(sys.argv[1]):
 name,frames=json.loads(line);m+=len(frames);hits=collections.Counter();drift=[];height=[]
 for i,fr in enumerate(frames):
  if len(fr)!=3:print('count',name,len(fr));break
  for j,(tag,p,l,r,h) in enumerate(fr):
   hits.update(h.keys())
   for k,f in enumerate((l,r)):
    height.append(f[1])
    if not i:continue
    old=frames[i-1][j][2+k]
    if max(f[1],old[1])<.014 and math.hypot(f[0]-old[0],f[2]-old[2])>.009:drift.append(math.hypot(f[0]-old[0],f[2]-old[2]))
 bad+=len(drift);touch+=sum(hits.values())
 stats[name]=dict(images=len(frames),contacts=dict(hits),appuis=len(drift),max_cm=round(max(drift,default=0)*100,2),min_y=round(min(height,default=0),3))
 if hits or drift or min(height,default=0)<-.01:print(name,len(drift),round(max(drift,default=0),3),min(height,default=0),dict(hits.most_common(3)))
print('TOTAL',m,bad,touch)
json.dump(stats,open(sys.argv[1]+'.json','w'),indent=2)
