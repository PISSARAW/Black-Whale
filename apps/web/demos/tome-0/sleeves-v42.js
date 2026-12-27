import {reach} from '/returnCast.ts'
// Minimum clearance for each forearm in the local cross-section of the garment.
export function sleeves(T,list,record,world,save){
 const arms=[]
 for(const a of list){
  const elder=a.stat.role==='lukso-elder'
  if(!elder&&a.stat.role!=='pairo')continue
  for(const side of ['left','right']){
   const get=s=>a.o.getObjectByName(s+'-'+side)
   const shoulder=get('shoulder'),elbow=get('elbow'),hand=get('hand')
   if(!shoulder||!elbow||!hand)continue
   const stats={bad:0,depth:0}
   ;(a.stat.sleeves??={})[side]=stats
   arms.push({a,elder,side,shoulder,elbow,hand,stats})
  }
 }
 const v=(...p)=>new T.Vector3(...p)
 return u=>{
  for(const {a,elder,side,shoulder,elbow,hand,stats} of arms){
   if(!a.o.visible)continue
   const local=o=>a.b.worldToLocal(o.getWorldPosition(v()))
   const A=local(shoulder),B=local(elbow),C=local(hand)
   const radius=y=>elder?(y<-.15?.348:Math.min(.418,.395-.26*y)):Math.min(.19,.168+.106*y)
   function depth(){
    let worst=0
    for(let i=0;i<=10;i++){
     const {x,y,z}=v().lerpVectors(B,C,i/10)
     if(y<-.54||y>.255)continue
     const d=radius(y)+.037-Math.hypot(x,z/(elder?.81:.77))
     worst=Math.max(worst,d)
    }
    return worst
   }
   const k=record.ref,sign=side==='left'?-1:1
   const correct=elder||(['P23.02','P40.05','P41.05','P41.06','P41.07','P42.01'].includes(k)&&side==='right')||
       (['P34.07','P35.03','P48.02','P50.01'].includes(k)&&side==='left')
   if(correct){
    save(shoulder);save(elbow)
    const target=C.clone()
    if(!elder&&['P48.02','P50.01'].includes(k))target.set(.04,.11,.286)
    if(elder){
     const x=.335*sign
     shoulder.position.copy(shoulder.parent.worldToLocal(a.b.localToWorld(v(x,.207,k.startsWith('P57.')&&side==='right'?.102:.008))))
     if(Math.abs(target.x)>.25&&target.y<-.19)target.x=sign*.469
     if(k==='P22.05'&&side==='left')target.set(-.42,.254+.035*Math.sin(u*4),.46)
     if(k==='P20.01'&&side==='left')target.set(-.402,.3+.03*Math.sin(u*3),.409)
    }
    const pole=v(sign*(elder?1.32:1.04),-.85,['P48.02','P50.01'].includes(k)?1.1:.19).applyQuaternion(a.b.getWorldQuaternion(new T.Quaternion()))
    reach(a.o,side,a.b.localToWorld(target),pole.toArray())
    if(elder&&side==='left'&&['P20.01','P20.03','P21.04','P21.03','P21.05','P22.01','P22.03','P22.03-A','P22.05'].includes(k)){
     const flask=world.getObjectByName('Collyre')
     if(flask){
      save(flask)
      const grip=hand.getWorldPosition(v()).add(v(-.017,-.068,.022))
      flask.position.copy(flask.parent.worldToLocal(grip))
     }
    }
    A.copy(local(shoulder));B.copy(local(elbow));C.copy(local(hand))
   }
   const d=depth()
   if(d>.003)stats.bad++
   if(!stats.pose||d>stats.depth){
    stats.pose=[A,B,C].map(p=>p.toArray().map(n=>+n.toFixed(3)))
    stats.depth=d;stats.u=u
   }
  }
 }
}
