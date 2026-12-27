import sys,json
from collections import defaultdict
rows=defaultdict(list)
for ref,stats in map(json.loads,open(sys.argv[1])):
 for name,x in next(z['limbs'] for z in stats if 'limbs' in z).items():rows[name].append(x)
for name,seq in rows.items():
 print(name,*[sum(x[k] for x in seq) for k in ('frames','ground','slide','fold')],*[max((round(x[k],3),round(x.get(t,0),3)) for x in seq) for k,t in [('peak','hit'),('elbow','when')]],any(x.get('missing') for x in seq))
