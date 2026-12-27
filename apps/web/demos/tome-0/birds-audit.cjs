const fs = require('fs'),
  p = __dirname
const js = fs
  .readFileSync(p + '/render-v3.cjs', 'utf8')
  .replace('for(let j=0;j<n;j++)render(j/(n-1))', 'for(const u of [0,.5,1])render(u)')
  .replace('return window.stats', 'return window.flock')
  .replace('window.stats=review.report', 'window.stats=review.report;window.flock=[]')
  .replace(
    'if(window.measure)return;r.render',
    `if(window.measure){
 const row=[]
 world.traverseVisible(o=>{if(['bat','selle','pairo','kurapika'].includes(o.userData.role)){
 const p=o.getWorldPosition(new T.Vector3()),head=o.getObjectByName('Tête')||o.getObjectByName('manga-face')||o
 row.push([o.userData.role,...p.toArray(),o.rotation.y,...head.getWorldPosition(new T.Vector3()).project(cam).toArray()].map(x=>typeof x==='number'?+x.toFixed(2):x))
 }})
 window.flock.push(row);return
 };r.render`,
  )
new Function('require', '__dirname', js)(require, p)
