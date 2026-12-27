/* global qa */
if (process.env.MUX)
  global.console = new (require('console').Console)(process.stderr, process.stderr)
const { chromium } = require('playwright'),
  fs = require('fs')
const cinema = true
const edit = fs
  .readFileSync(__dirname + (process.env.REPAIR ? '/v3-continuite.txt' : '/v3-cut.txt'), 'utf8')
  .trim()
  .split('\n')
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => {
    const [key, base, d, ...words] = line.split(' ')
    return { ref: key, base: 'P' + base, n: Math.round(Number(d) * 24), caption: words.join(' ') }
  })
if (process.env.V32) {
  if (!process.env.REPAIR || !process.env.FILM_DIR)
    throw Error('V32 requires REPAIR and a separate FILM_DIR')
  const shot = (id) => edit.find((s) => s.ref === id)
  for (const id of ['P09.07', 'approach', 'turn', 'crack']) shot(id).base = 'P08.01'
  shot('answer').n -= 72
  shot('crack').n -= 24
  edit.splice(edit.indexOf(shot('crack')), 0, { ref: 'sortie', base: 'P08.01', n: 96, caption: '' })
  shot('P28.03').base = 'P28.04'
  shot('P55.11').base = 'P28.04'
}
if (process.env.V34) {
  const cut = JSON.parse(fs.readFileSync(process.env.V32_SOURCE + '/list.json'))
  if (cut.some((a, i) => a.ref !== edit[i].ref)) throw Error('Cut mismatch')
  for (const a of cut) if (['P34.06', 'P34.07', 'P35.02'].includes(a.ref)) a.base = 'P35.03'
  for (const a of cut) if (a.v41 && a.ref === 'P55.01') a.base = 'P54.04'
  let trip = 0
  for (const a of cut)
    if (a.ref >= 'P41.05' && a.ref <= 'P42.03') {
      a.base = 'P41.05'
      a.trip = trip
      trip += a.n
    }
  edit.splice(0, edit.length, ...cut.map((a) => ({ ...a, v34: true })))
}
const durations = Object.fromEntries(edit.map((a) => [a.base, a.n]))
const dir =
  require('path').resolve(
    process.env.FILM_DIR || (process.env.REPAIR ? '/tmp/lqa/final' : '/tmp/luksov3'),
  ) + '/'
fs.mkdirSync(dir, { recursive: true })
if (process.env.DUB) {
  const caps = JSON.parse(fs.readFileSync(dir + 'captions.json')),
    voices = JSON.parse(fs.readFileSync(dir + 'tracks.json'))
  for (const row of edit) {
    row.retake = !!(row.caption || caps[row.ref] || /^P63.0[1-4]$/.test(row.ref))
    row.caption = caps[row.ref]?.startsWith('@') ? caps[row.ref] : ''
    row.dialogue = voices[row.ref]
    row.en = true
  }
}
if (process.env.V5) {
  const shots = JSON.parse(fs.readFileSync(dir + 'scenes.json'))
  edit.splice(0, edit.length, ...shots)
}
const capture = require('./capture-frame.cjs')
;(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-gpu', '--use-angle=metal'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } })
    if (edit[0].v4)
      await p.route('**/@vite/client*', (r) =>
        r.fulfill({
          contentType: 'application/javascript',
          body: 'export const createHotContext=()=>({accept(){},dispose(){}}),updateStyle=()=>{},removeStyle=()=>{}',
        }),
      )
    await p.route('**/v3-direction.js*', (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: fs.readFileSync(__dirname + '/v3-direction.js', 'utf8'),
      }),
    )
    await p.route('**/controle-tour.js*', (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: fs.readFileSync(__dirname + '/controle-tour.js', 'utf8'),
      }),
    )
    p.on('pageerror', (e) => console.log(e.message))
    if (cinema)
      await p.route('**/panels*.ts*', async (route) => {
        const response = await route.fetch()
        const body = (await response.text())
          .replace(/isolate\(root, \[focus\d*\], true\);/, '')
          .replace('const light = ref !== "P15.01"', 'return shot; const light = ref !== "P15.01"')
          .replace(
            'const black = actions.includes("black") || actions.includes("ink");',
            'const black = false;',
          )
          .replace('isolate(root, selected, true);', 'isolate(root, selected, false);')
          .replace(
            'isolate(root, [k, p], true);\n    return frame(v(0, 1.14',
            'isolate(root, [k, p], false);\n    return frame(v(0, 1.14',
          )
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
    await p.addInitScript((flag) => (window.mountQA = flag), !!process.env.MOUNT_QA)
    await p.goto(process.env.FILM_URL || 'http://127.0.0.1:3062/')
    await p.waitForFunction(() => window.qa)
    const list = await p.evaluate(() =>
      qa.rows.map(([ref, _file, , action], i) => ({ ref, n: qa.frames[i], action })),
    )
    for (const row of edit) if (!list.find((r) => r.ref === row.base)) throw Error(row.base)
    await p.evaluate((flag) => (window.v32 = flag), !!process.env.V32)
    await p.evaluate((rows) => {
      window.cut = true
      window.timeline = rows
      window.luksoV4 = !!rows[0].v4
    }, edit)
    await p.evaluate(
      ([m, f]) => {
        window.measure = m
        window.repair = f
      },
      [!!process.env.MEASURE, !!process.env.REPAIR],
    )
    if (process.env.MEASURE && !process.argv[2]) fs.writeFileSync(dir + 'stats.jsonl', '')
    fs.writeFileSync(dir + 'list.json', JSON.stringify(edit))
    console.log(
      edit.length,
      edit.reduce((a, b) => a + b.n, 0),
    )
    if (edit[0]?.continuity) {
      await p.evaluate(() => {
        window.building = true
        window.measure = true
      })
      for (let j = 0; j < edit.length; j++) await p.evaluate(capture, j)
      await p.evaluate((flag) => {
        window.building = false
        window.measure = flag
        window.solveMotion()
      }, !!process.env.MEASURE)
    }
    const stream = process.env.MUX
    const emit = async (data) => {
      if (!process.stdout.write(data)) await require('events').once(process.stdout, 'drain')
    }
    for (let i = Number(process.argv[2] || 0); i < Number(process.argv[3] || edit.length); i++) {
      const { ref, n } = edit[i],
        path = dir + ref
      if (process.env.ONLY && !process.env.ONLY.split(',').includes(ref)) continue
      if (process.env.MEASURE && edit[i].retour === 'grotte' && [74, 75].includes(i)) {
        fs.appendFileSync(dir + 'stats.jsonl', JSON.stringify([ref, []]) + '\n')
        continue
      }
      if (process.env.MEASURE) {
        fs.appendFileSync(
          dir + 'stats.jsonl',
          JSON.stringify([ref, await p.evaluate(capture, i)]) + '\n',
        )
        continue
      }
      if (stream && !edit[i].retake) {
        await emit(fs.readFileSync(process.env.V32_SOURCE + '/' + ref + '.h264'))
        continue
      }
      if (!n || (!stream && fs.existsSync(path + '.h264'))) continue
      console.time(ref)
      const [data, jpg] = await p.evaluate(capture, i)
      fs.writeFileSync(path + '.jpg', Buffer.from(jpg, 'base64'))
      if (stream) await emit(Buffer.from(data, 'base64'))
      else fs.writeFileSync(path + '.h264', Buffer.from(data, 'base64'))
      console.timeEnd(ref)
    }
  } finally {
    if (process.env.FINISH_RENDER)
      await Promise.race([b.close(), new Promise((resolve) => setTimeout(resolve, 3000))])
    else await b.close()
  }
})().then(() => {
  if (process.env.FINISH_RENDER) process.exit(0)
})
