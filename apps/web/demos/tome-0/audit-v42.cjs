// Evaluate all poses, including camera and actor corrections, before encoding.
const fs = require('fs'),
  p = __dirname
process.env.MEASURE = '1'
const js = fs.readFileSync(p + '/render-v3.cjs', 'utf8').replace(
  'if(window.measure)return;r.render',
  `if(window.measure){
 const birds=world.children.filter(o=>o.visible&&['bat','selle'].includes(o.userData.role))
 if(birds.length){
  let q=window.stats.find(a=>a.birdReport)
  if(!q){q={birdReport:true,n:0,counts:[],first:[],last:[],maxStep:0,minGap:999};window.stats.push(q)}
  q.n++
  if(!q.counts.includes(birds.length))q.counts.push(birds.length)
  const locations=birds.map(o=>o.getWorldPosition(new T.Vector3()))
  if(!q.first.length)q.first=locations
  if(q.last.length)locations.forEach((v,i)=>{if(q.last[i])q.maxStep=Math.max(q.maxStep,q.last[i].distanceTo(v))})
  q.last=locations
  if(birds.length>1)q.minGap=Math.min(q.minGap,locations[0].distanceTo(locations[1]))
 }
 return
};r.render`,
)
new Function('require', '__dirname', js)(require, p)
