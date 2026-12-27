if(process.env.MUX)global.console=new (require('console').Console)(process.stderr,process.stderr)
const { chromium } = require('playwright'),
  fs = require('fs')
const cinema=true
const edit=fs.readFileSync(__dirname+(process.env.REPAIR?'/v3-continuite.txt':'/v3-cut.txt'),'utf8').trim().split('\n').filter(line=>line&&!line.startsWith('#')).map(line=>{
 const [key,base,d,...words]=line.split(' ')
 return {ref:key,base:'P'+base,n:Math.round(Number(d)*24),caption:words.join(' ')}
})
if(process.env.V32){
 if(!process.env.REPAIR||!process.env.FILM_DIR)throw Error('V32 requires REPAIR and a separate FILM_DIR')
 const shot=id=>edit.find(s=>s.ref===id)
 for(const id of ['P09.07','approach','turn','crack'])shot(id).base='P08.01'
 shot('answer').n-=72
 shot('crack').n-=24
 edit.splice(edit.indexOf(shot('crack')),0,{ref:'sortie',base:'P08.01',n:96,caption:''})
 shot('P28.03').base='P28.04'
 shot('P55.11').base='P28.04'
}
if(process.env.V34){
 const cut=JSON.parse(fs.readFileSync(process.env.V32_SOURCE+'/list.json'))
 if(cut.some((a,i)=>a.ref!==edit[i].ref))throw Error('Cut mismatch')
 for(const a of cut)if(['P34.06','P34.07','P35.02'].includes(a.ref))a.base='P35.03'
 for(const a of cut)if(a.v41&&a.ref==='P55.01')a.base='P54.04'
 let trip=0
 for(const a of cut)if(a.ref>='P41.05'&&a.ref<='P42.03'){
   a.base='P41.05';a.trip=trip;trip+=a.n
 }
 edit.splice(0,edit.length,...cut.map(a=>({...a,v34:true})))
}
const durations=Object.fromEntries(edit.map(a=>[a.base,a.n]))
const dir=require('path').resolve(process.env.FILM_DIR||(process.env.REPAIR?'/tmp/lqa/final':'/tmp/luksov3'))+'/'
fs.mkdirSync(dir, { recursive: true })
if(process.env.DUB){
 const caps=JSON.parse(fs.readFileSync(dir+'captions.json')), voices=JSON.parse(fs.readFileSync(dir+'tracks.json'))
 for(const row of edit){
  row.retake=!!(row.caption||caps[row.ref]||/^P63.0[1-4]$/.test(row.ref))
  row.caption=caps[row.ref]?.startsWith('@')?caps[row.ref]:''
  row.dialogue=voices[row.ref]
  row.en=true
 }
}
if(process.env.V5){
 const shots=JSON.parse(fs.readFileSync(dir+'scenes.json'))
 edit.splice(0,edit.length,...shots)
}
async function capture(i) {
  const { rows, frames, showCase, setup } = window.qa
  const record=window.building?{...window.timeline[i]}:window.timeline[i],ref=record.base,n=record.n,key=record.ref
  const start=rows.findIndex(row=>row[0]===ref),file=rows[start][1]
  showCase(start,true)
  const render=file?setup(start,n,record):null
  if(window.measure){
    if(!render)return []
    for(let j=0;j<n;j++)render(j/(n-1))
    return window.building?[]:window.stats
  }
  const c = document.createElement('canvas')
  c.width = 1280
  c.height = 720
  const ctx = c.getContext('2d')
  const small = document.createElement('canvas')
  small.width = 224
  small.height = 126
  const parts = []
  let error,
    count = 0
  const enc = new VideoEncoder({
    output(chunk) {
      const a = new Uint8Array(chunk.byteLength)
      chunk.copyTo(a)
      parts.push(a)
      count++
    },
    error: (e) => (error = e.message),
  })
  enc.configure({
    codec: 'avc1.420028',
    width: 1280,
    height: 720,
    bitrate: 6800000,
    framerate: record.fps || 24,
    latencyMode: 'realtime',
    avc: { format: 'annexb' },
  })
  const lines = record.en ? ({
    'P63.01':['Six weeks after Kurapika left,','a traveler found the Kurta village.'],
    'P63.02':['All 128 villagers had been killed.'],
    'P63.03':['The scarlet eyes of the Kurta','had been taken.'],
    'P63.04':['“We accept everything you leave us.','But take nothing from us.”'],
  }[ref]||[]) :
    {
      'P12.07': ['À le voir si satisfait, on croirait presque', 'qu’il a écrit ce livre lui-même.'],
      'P63.01': [
        'Six semaines après le départ de Kurapika,',
        'une voyageuse découvre le village des Kurta.',
      ],
      'P63.02': ['Les 128 habitants ont été massacrés.'],
      'P63.03': ['Les yeux écarlates des membres du clan', 'ont été dérobés.'],
      'P63.04': ['« Nous acceptons tout ce que vous nous laissez.', 'Mais ne nous prenez rien. »'],
    }[ref] || []
  for (let j = 0; j < n; j++) {
    const u = j / (n - 1)
    let src = render ? render(u) : c
    if (!file) {
      ctx.globalAlpha = 1
      ctx.fillStyle = '#08090c'
      ctx.fillRect(0, 0, 1280, 720)
      ctx.globalAlpha = Math.min(1, j / 12, (n - 1 - j) / 12)
      ctx.textAlign = 'center'
      if (ref === 'P63.04') {
        ctx.font = '20px Georgia'
        ctx.fillStyle = '#d5b688'
        ctx.fillText(record.en?'MESSAGE FOUND ON THE ELDER’S BODY':'MESSAGE RETROUVÉ SUR LE CORPS DU DOYEN', 640, 258)
      }
      ctx.font = '40px Georgia'
      ctx.fillStyle = '#f9f4e9'
      lines.forEach((s, k) => ctx.fillText(s, 640, 374 + (k - (lines.length - 1) / 2) * 57))
    }
    if (key === 'P62.03' && u > 0.3) {
      ctx.globalAlpha = 1
      ctx.drawImage(src, 0, 0)
      ctx.fillStyle = 'rgba(8,9,12,' + Math.min(1, (u - 0.3) * 1.6) + ')'
      ctx.fillRect(0, 0, 1280, 720)
      src = c
    }
    if (window.cut && file) {
      const all=record.caption.split(' ~ ')
      const index=Math.min(all.length-1,Math.floor(u*all.length))
      const cap=all[index]
      const local=j-index*n/all.length, duration=n/all.length
      ctx.globalAlpha = 1
      if (src !== c) ctx.drawImage(src, 0, 0)
      src = c
      if(record.rejet){
        const t=(record.start+j)/24
        const rise=(a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
        const fear=record.retour==="exil"?.67*rise(37,39.6)*(1-rise(42.4,44.1)):Math.max(rise(7.7,8.75)*(1-rise(10.47,12.9)),rise(26.55,27.88)*(1-rise(29.24,32.4)))
        if(fear>0){
          const frame=ctx.getImageData(0,0,c.width,c.height),p=frame.data
          for(let k=0;k<p.length;k+=4){
            const r=p[k],g=p[k+1],b=p[k+2],grey=.23*r+.65*g+.12*b
            const red=Math.max(0,Math.min(1,(r-1.42*g-21)/78))*Math.min(1,r/130)
            const f=fear*(1-red)
            p[k]=r+f*(.54*grey-r)+fear*red*47
            p[k+1]=g+f*(.64*grey-g)-fear*red*24
            p[k+2]=b+f*(.72*grey+5-b)-fear*red*19
          }
          ctx.putImageData(frame,0,0)
          const shade=ctx.createRadialGradient(640,350,112,640,350,730)
          shade.addColorStop(0,'rgba(3,5,12,0)');shade.addColorStop(1,'rgba(3,5,12,'+(.93*fear)+')')
          ctx.fillStyle=shade;ctx.fillRect(0,0,1280,720)
        }
      }
      const first = [
        'P03.05',
        'P05.01',
        'P09.02-B',
        'P11.01',
        'P17.01',
        'P26.06',
        'P27.05',
        'P27.07',
        'P30.01',
        'P54.07',
        'P55.08',
        'P55.07',
        'P56.03-A',
        'P58.01',
        'P63.03-A',
      ]
      const last = [
        'P11.02',
        'P10.05',
        'P15.02',
        'P26.02',
        'P28.04',
        'P53.06',
        'P55.11',
        record.retour==='elder'&&record.start>=65*24?'foret-58':'P57.07',
        'P63.03-A',
      ]
      let dark = Math.max(
        first.includes(window.v32?key:ref) ? 1 - j / (ref === 'P03.05' ? 36 : 14) : 0,
        last.includes(window.v32?key:ref) ? 1 - (n - 1 - j) / 19 : 0,
        0,
      )
      if (dark) {
        ctx.fillStyle = 'rgba(8,9,12,' + dark + ')'
        ctx.fillRect(0, 0, 1280, 720)
      }
      if (cap && (!record.en || cap.startsWith('@'))) {
        const place = cap.startsWith('@')
        const text = place ? [cap.slice(1)] : cap.split('|')
        ctx.globalAlpha = Math.max(
          0,
          Math.min(1, (local - Math.min(20,duration*.13)) / (place ? 14 : 4), (duration - Math.min(23,duration*.16) - local) / (place ? 15 : 5)),
        )
        const grad = ctx.createLinearGradient(0, 525, 0, 720)
        grad.addColorStop(0, 'rgba(0,0,0,0)')
        grad.addColorStop(1, 'rgba(0,0,0,.69)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 525, 1280, 195)
        ctx.textAlign = place ? 'left' : 'center'
        ctx.font = place ? 'italic 36px Georgia' : '500 36px Helvetica Neue, Arial'
        ctx.save()
        ctx.shadowBlur = 6
        ctx.shadowColor = '#080909'
        ctx.shadowOffsetY = 2
        ctx.fillStyle = '#fffaf1'
        ctx.strokeStyle = 'rgba(0,0,0,.68)'
        ctx.lineWidth = 3
        ctx.lineJoin = 'round'
        text.forEach((line, k) => {
          let y = 653 - (text.length - k - 1) * 46
          ctx.strokeText(line, place ? 80 : 640, y, 1120)
          ctx.fillText(line, place ? 80 : 640, y, 1120)
        })
        ctx.restore()
        ctx.globalAlpha = 1
      }
    }
    if (j === Math.floor(n / 2)) small.getContext('2d').drawImage(src, 0, 0, 224, 126)
    const f = new VideoFrame(src, { timestamp: Math.round((j * 1e6) / (record.fps || 24)), duration: Math.round(1e6/(record.fps || 24)) })
    enc.encode(f, { keyFrame: !j || j % 96 === 0 })
    f.close()
    if (enc.encodeQueueSize > 8)
      await new Promise((r) => enc.addEventListener('dequeue', r, { once: true }))
    if (error) throw Error(error)
  }
  await enc.flush()
  enc.close()
  if (count !== n) throw Error(ref + ' ' + count + '/' + n)
  const data = await new Promise((resolve) => {
    let reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.readAsDataURL(new Blob(parts))
  })
  return [data, small.toDataURL('image/jpeg', 0.91).split(',')[1]]
}
;(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-gpu', '--use-angle=metal'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } })
    if(edit[0].v4)await p.route('**/@vite/client*',r=>r.fulfill({contentType:'application/javascript',body:'export const createHotContext=()=>({accept(){},dispose(){}}),updateStyle=()=>{},removeStyle=()=>{}'}))
    await p.route('**/v3-direction.js*',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(__dirname+'/v3-direction.js','utf8')}))
    await p.route('**/controle-tour.js*',route=>route.fulfill({contentType:'application/javascript',body:fs.readFileSync(__dirname+'/controle-tour.js','utf8')}))
    p.on('pageerror', (e) => console.log(e.message))
    if (cinema)
      await p.route('**/panels.ts*', async (route) => {
        const response = await route.fetch()
        const body = (await response.text())
          .replace(/isolate\(root, \[focus\d*\], true\);/, '')
          .replace('const light = ref !== "P15.01"', 'return shot; const light = ref !== "P15.01"')
          .replace(
            'const black = actions.includes("black") || actions.includes("ink");',
            'const black = false;',
          )
          .replace('isolate(root, selected, true);','isolate(root, selected, false);')
          .replace('isolate(root, [k, p], true);\n    return frame(v(0, 1.14', 'isolate(root, [k, p], false);\n    return frame(v(0, 1.14')
          .replace('[p, jar], !spill);', '[p, jar], false);')
          .replace(
            'isolate(root, [leader, child, handset], true);',
            'isolate(root, [leader, child, handset], false);',
          )
        await route.fulfill({ response, body })
      })
    for (const name of ['main', 'montageTour'])
      await p.route('**/' + name + '.ts*', async (route) => {
        const response = await route.fetch()
        let s = await response.text()
        if (name === 'montageTour')
          s =
            'import {filmLength} from "/filmMotion.ts";\n' +
            s.replace(
              'const starts = [0]',
              'const cineTiming=' +
                JSON.stringify(durations) +
                ';frames.forEach((f,i)=>frames[i]=cineTiming[rows[i][0]]??filmLength(rows[i][0],f)); const starts = [0]',
            )
        else
          s =
            s
              .replace('function draw() {', 'function draw() {return;')
              .replace('function fit() {', 'function fit() {return;')
              .replace('2048, 2048', '1024, 1024') +
            `
 import {dubTour} from '/dub-tour.js'
 import {inspect} from '/controle-tour.js'
 import {inspectMounts} from '/controle-montures.js'
 import {director} from '/v3-direction.js'
 import {filmMotion} from '/filmMotion.ts'
 r.setPixelRatio(1);r.setSize(1280,720,false);
 window.qa={rows,frames,showCase:(index,clock)=>{
   const key=rows[index][0]
   if(window.cut&&key==='P15.04')panels.get(key)[1]='-32'
   if(window.cut&&['P55.06','P55.07'].includes(key)){
     panels.get(key)[1]=key==='P55.06'?'-25':'-13'
     panels.get(key)[3]='1.78'
   }
   showCase(index,clock)
 },setup(i,length,record){
 const ref=rows[i][0],board=panels.get(ref)??additionsByRef.get(ref)[3].split(' ')
 if(window.repair&&['P52.02','P52.04','P53.01'].includes(ref)&&scene.fog){scene.fog=new T.Fog(0xdacdb6,6,36)}
 window.dubbed=!!record.en
 const stage=director({T,world,cam,scene,sun,record,flash,current})
 const review=inspect(T,world,cam,record,window.repair,current);const mountsQA=window.mountQA?inspectMounts(T,world):null;window.stats=mountsQA?.rows??review.report
 // Extras inserted by director() are absent from the source pose cache.
 // Restore every local socket before applying the next frame, never the previous result.
 const rest=[]
 if(record.v41&&!flash)world.traverseVisible(actor=>{
   if(!actor.userData.role)return
   for(const name of ['torso','shoulder-left','shoulder-right','elbow-left','elbow-right','manga-face']){
     const part=actor.getObjectByName(name)
     const bone=name==='manga-face'?part?.parent:part
     if(bone)rest.push([bone,bone.position.clone(),bone.quaternion.clone()])
   }
 })
 const checks=[]
 world.traverseVisible(o=>{
   if(!o.userData.role||!o.getObjectByName('Cou Kurta')||flash)return
   const body=o.getObjectByName('torso'),head=o.getObjectByName('manga-face').parent
   const arms=['left','right'].map(side=>o.getObjectByName('shoulder-'+side))
   const local=(v)=>v.clone().sub(body.position).applyQuaternion(body.quaternion.clone().invert())
   const rest=arms.map(a=>local(a.position))
   const waist=body.position.clone().add(new T.Vector3(0,-.211,0).applyQuaternion(body.quaternion))
   checks.push(()=>{
    const gap=local(head.position).distanceTo(new T.Vector3(0,.404,0))
    const shift=body.position.clone().add(new T.Vector3(0,-.211,0).applyQuaternion(body.quaternion)).distanceTo(waist)
    if(!(Math.abs(gap-.148)<.0001&&shift<.0001&&arms.every((a,k)=>local(a.position).distanceTo(rest[k])<.0001)))throw Error('Articulation '+ref+' '+o.userData.role+' '+gap+' '+shift)
   })
 })
 
 const move=flash||ref==='P63.03-A'?null:filmMotion(world,ref,current,board,length/24)

 const dub=record.en&&!flash?dubTour(world,record):null
 cam.aspect=16/9
 return u=>{
 if(window.repair)review.reset()
 for(const [bone,p,q] of rest){bone.position.copy(p);bone.quaternion.copy(q)}
 const stabilize=stage.custom?null:animate?.(u,true)
 cam.fov=move&&!stage.custom?move(u):current.fov;cam.position.copy(current.eye);cam.near=current.near
 const progress=u*u*(3-2*u)
 if(ref==='P03.05'){
   const back=current.eye.clone().sub(current.at)
   cam.position.copy(current.at).addScaledVector(back,1.08-.34*progress)
   cam.position.x+=2.5*progress-2
   cam.fov=52-12*progress
 }
 if(ref==='P61.03'){
   const back=current.eye.clone().sub(current.at)
   cam.position.addScaledVector(back,2.4*progress)
   cam.position.x+=.43*progress
   current.at.y-=.34*progress
   const boy=world.children.find(o=>o.userData.role==='pairo')
   const wrist=boy?.getObjectByName('elbow-right')
   if(wrist)wrist.rotation.z+=.24*Math.sin(10*Math.PI*u)*Math.sin(Math.PI*u)
 }
 if(ref==='P01.03'){
   const boy=world.children.find(o=>o.userData.role==='kurapika')
   const elder=world.children.find(o=>o.userData.role==='lukso-elder')
   const ask=Math.exp(-(((u-.31)/.17)**2)),answer=Math.exp(-(((u-.74)/.13)**2))
   boy.getObjectByName('shoulder-right').rotation.x-=.55*ask
   boy.getObjectByName('elbow-right').rotation.x-=.76*ask
   boy.getObjectByName('torso').rotation.x+=.10*ask-.09*answer
   elder.getObjectByName('manga-face').parent.rotation.y+=.31*answer
   elder.getObjectByName('shoulder-left').rotation.x-=.68*answer
   elder.getObjectByName('elbow-left').rotation.x-=.82*answer
   cam.position.y+=.45*(1-progress)
   cam.position.z+=1.08*(progress-.5)
   cam.fov*=1.1-.21*progress
 }
 if(window.cut&&ref==='P26.01') cam.fov*=1.08
 if(window.cut&&ref==='P62.03') cam.fov=current.fov
 if(ref==='P07.02'){
   const boy=world.children.find(o=>o.userData.role==='kurapika')
   const follow=boy.position.clone().sub(current.at);follow.y=0
   current.at.addScaledVector(follow,.67);cam.position.addScaledVector(follow,.67)
 }
 stage.act?.(u)
 if(typeof stabilize==='function')stabilize()
 if(!['magasin','examen','grotte','aube','route','marche','retour','exil','foret','livre','memoire'].includes(record.retour))for(const test of checks)test()
 if(window.cut){
   if(ref==='P15.01')cam.near=cam.position.distanceTo(current.at)*.66
   if(ref==='P23.05'){cam.near=cam.position.distanceTo(current.at)*.55;current.at.y-=.065}
   if(ref==='P55.06'||ref==='P55.07'){
     const mirror=world.getObjectByName('Miroir de poche')
     if(mirror)mirror.visible=false
     world.traverseVisible(o=>{
       if(o.userData.role==='kurapika'){
         o.getObjectByName('manga-face').parent.rotation.y=-.12-.36*progress
         o.getObjectByName('shoulder-right').rotation.x=-.44
       }
     })
     current.at.y+=.155
     cam.fov*=.84
   }
 }
 stage.lens?.(u);dub?.(u)
 cam.lookAt(current.at);cam.updateProjectionMatrix();if(window.measure||window.repair)review.frame(u,window.measure);if(['magasin','examen','grotte','aube','route','marche','retour','exil','foret','livre','memoire'].includes(record.retour))for(const test of checks)test();if(window.measure){mountsQA?.frame();return}r.render(flash?.scene??scene,cam)
 return r.domElement
 }
 }}
 `
        await route.fulfill({ response, body: s })
      })
    await p.addInitScript(flag=>window.mountQA=flag,!!process.env.MOUNT_QA)
    await p.goto(process.env.FILM_URL || 'http://127.0.0.1:3062/')
    await p.waitForFunction(() => window.qa)
    const list = await p.evaluate(() =>
      qa.rows.map(([ref, file, , action], i) => ({ ref, n: qa.frames[i], action })),
    )
    for(const row of edit)if(!list.find(r=>r.ref===row.base))throw Error(row.base)
    await p.evaluate(flag=>window.v32=flag,!!process.env.V32)
    await p.evaluate(rows=>{window.cut=true;window.timeline=rows;window.luksoV4=!!rows[0].v4},edit)
    await p.evaluate(([m,f])=>{window.measure=m;window.repair=f},[!!process.env.MEASURE,!!process.env.REPAIR])
    if(process.env.MEASURE&&!process.argv[2])fs.writeFileSync(dir+'stats.jsonl','')
    fs.writeFileSync(dir+'list.json',JSON.stringify(edit))
    console.log(edit.length, edit.reduce((a,b)=>a+b.n,0))
    if(edit[0]?.continuity){
      await p.evaluate(()=>{window.building=true;window.measure=true})
      for(let j=0;j<edit.length;j++)await p.evaluate(capture,j)
      await p.evaluate(flag=>{window.building=false;window.measure=flag;window.solveMotion()},!!process.env.MEASURE)
    }
    const stream=process.env.MUX
    const emit=async data=>{if(!process.stdout.write(data))await require('events').once(process.stdout,'drain')}
    for(let i=Number(process.argv[2]||0);i<Number(process.argv[3]||edit.length);i++){
      const {ref,n}=edit[i],path=dir+ref
      if (process.env.ONLY && !process.env.ONLY.split(',').includes(ref)) continue
      if(process.env.MEASURE&&edit[i].retour==='grotte'&&[74,75].includes(i)){fs.appendFileSync(dir+'stats.jsonl',JSON.stringify([ref,[]])+'\n');continue}
      if(process.env.MEASURE){fs.appendFileSync(dir+'stats.jsonl',JSON.stringify([ref,await p.evaluate(capture,i)])+'\n');continue}
      if(stream&&!edit[i].retake){await emit(fs.readFileSync(process.env.V32_SOURCE+'/'+ref+'.h264'));continue}
      if (!n || (!stream&&fs.existsSync(path + '.h264'))) continue
      console.time(ref)
      const [data, jpg] = await p.evaluate(capture, i)
      fs.writeFileSync(path + '.jpg', Buffer.from(jpg, 'base64'))
      if(stream)await emit(Buffer.from(data,'base64'))
      else fs.writeFileSync(path + '.h264', Buffer.from(data, 'base64'))
      console.timeEnd(ref)
    }
  } finally {
    if(process.env.FINISH_RENDER)await Promise.race([b.close(),new Promise(resolve=>setTimeout(resolve,3000))]);else await b.close()
  }
})().then(()=>{if(process.env.FINISH_RENDER)process.exit(0)})
