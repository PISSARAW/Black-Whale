/* global qa */
const { chromium } = require('playwright'),
  fs = require('fs')
const cinema = !!process.env.CINEMA
const edit = cinema
  ? fs
      .readFileSync(__dirname + '/cinema.txt', 'utf8')
      .trim()
      .split('\n')
      .map((line) => {
        const [key, d, ...words] = line.split(' ')
        return { ref: 'P' + key, n: Math.round(Number(d) * 24), caption: words.join(' ') }
      })
  : []
const durations = Object.fromEntries(edit.map((a) => [a.ref, a.n]))
const dir =
  require('path').resolve(process.env.FILM_DIR || (cinema ? '/tmp/lukso2' : '/tmp/luksomovie')) +
  '/'
fs.mkdirSync(dir, { recursive: true })
async function capture(i) {
  const { rows, frames, showCase, setup } = window.qa
  const [ref, file] = rows[i],
    n = frames[i]
  // A single time base and one rig span adjacent parts of a continuous take.
  const take = window.cut
    ? [ref]
    : [
        ['P03.05', 'P04.01'],
        ['P61.03', 'P61.03-A', 'P62.01'],
      ].find((ids) => ids.includes(ref)) || [ref]
  const start = rows.findIndex((r) => r[0] === take[0])
  const offset = frames.slice(start, i).reduce((a, b) => a + b, 0)
  const length = frames.slice(start, start + take.length).reduce((a, b) => a + b, 0)
  showCase(start, true)
  const render = file ? setup(start, length) : null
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
    framerate: 24,
    latencyMode: 'realtime',
    avc: { format: 'annexb' },
  })
  const lines =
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
    let src = render ? render((offset + j) / (length - 1)) : c
    if (!file) {
      ctx.globalAlpha = 1
      ctx.fillStyle = '#08090c'
      ctx.fillRect(0, 0, 1280, 720)
      ctx.globalAlpha = Math.min(1, j / 12, (n - 1 - j) / 12)
      ctx.textAlign = 'center'
      if (ref === 'P63.04') {
        ctx.font = '20px Georgia'
        ctx.fillStyle = '#d5b688'
        ctx.fillText('MESSAGE RETROUVÉ SUR LE CORPS DU DOYEN', 640, 258)
      }
      ctx.font = '40px Georgia'
      ctx.fillStyle = '#f9f4e9'
      lines.forEach((s, k) => ctx.fillText(s, 640, 374 + (k - (lines.length - 1) / 2) * 57))
    }
    if (ref === 'P62.03' && u > 0.3) {
      ctx.globalAlpha = 1
      ctx.drawImage(src, 0, 0)
      ctx.fillStyle = 'rgba(8,9,12,' + Math.min(1, (u - 0.3) * 1.6) + ')'
      ctx.fillRect(0, 0, 1280, 720)
      src = c
    }
    if (window.cut && file) {
      const cap = window.cut[ref].caption
      ctx.globalAlpha = 1
      if (src !== c) ctx.drawImage(src, 0, 0)
      src = c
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
        'P57.07',
        'P63.03-A',
      ]
      const dark = Math.max(
        first.includes(ref) ? 1 - j / (ref === 'P03.05' ? 36 : 14) : 0,
        last.includes(ref) ? 1 - (n - 1 - j) / 19 : 0,
        0,
      )
      if (dark) {
        ctx.fillStyle = 'rgba(8,9,12,' + dark + ')'
        ctx.fillRect(0, 0, 1280, 720)
      }
      if (cap) {
        const place = cap.startsWith('@')
        const text = place ? [cap.slice(1)] : cap.split('|')
        ctx.globalAlpha = Math.max(
          0,
          Math.min(1, (j - 5) / (place ? 14 : 4), (n - 7 - j) / (place ? 15 : 5)),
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
          const y = 653 - (text.length - k - 1) * 46
          ctx.strokeText(line, place ? 80 : 640, y, 1120)
          ctx.fillText(line, place ? 80 : 640, y, 1120)
        })
        ctx.restore()
        ctx.globalAlpha = 1
      }
    }
    if (j === Math.floor(n / 2)) small.getContext('2d').drawImage(src, 0, 0, 224, 126)
    const f = new VideoFrame(src, { timestamp: Math.round((j * 1e6) / 24), duration: 41667 })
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
    const reader = new FileReader()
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
 },setup(i,length){
 const ref=rows[i][0],board=panels.get(ref)??additionsByRef.get(ref)[3].split(' ')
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

 cam.aspect=16/9
 return u=>{
 const stabilize=animate?.(u,true)
 cam.fov=move?move(u):current.fov;cam.position.copy(current.eye);cam.near=current.near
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
 if(typeof stabilize==='function')stabilize()
 for(const test of checks)test()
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
 cam.lookAt(current.at);cam.updateProjectionMatrix();r.render(flash?.scene??scene,cam)
 return r.domElement
 }
 }}
 `
        await route.fulfill({ response, body: s })
      })
    await p.goto(process.env.FILM_URL || 'http://127.0.0.1:3062/')
    await p.waitForFunction(() => window.qa)
    const list = await p.evaluate(() =>
      qa.rows.map(([ref, _file, , action], i) => ({ ref, n: qa.frames[i], action })),
    )
    if (cinema) {
      for (const row of edit)
        if (!list.find((r) => r.ref === row.ref && r.n === row.n)) throw Error(row.ref)
      await p.evaluate(
        (rows) => (window.cut = Object.fromEntries(rows.map((row) => [row.ref, row]))),
        edit,
      )
    }
    fs.writeFileSync(dir + 'list.json', JSON.stringify(cinema ? edit : list))
    console.log(
      list.length,
      list.reduce((a, b) => a + b.n, 0),
    )
    for (let i = Number(process.argv[2] || 0); i < Number(process.argv[3] || list.length); i++) {
      const { ref, n } = list[i],
        path = dir + ref
      if (cinema && !durations[ref]) continue
      if (process.env.ONLY && !process.env.ONLY.split(',').includes(ref)) continue
      if (!n || fs.existsSync(path + '.h264')) continue
      console.time(ref)
      const [data, jpg] = await p.evaluate(capture, i)
      fs.writeFileSync(path + '.jpg', Buffer.from(jpg, 'base64'))
      fs.writeFileSync(path + '.h264', Buffer.from(data, 'base64'))
      console.timeEnd(ref)
    }
  } finally {
    await b.close()
  }
})()
