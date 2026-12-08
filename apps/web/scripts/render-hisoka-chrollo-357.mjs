import { execFile, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { chromium } from 'playwright'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { createServer } from 'vite'

const web = fileURLToPath(new URL('../',import.meta.url))
const repo = path.resolve(web,'../..')
const master = path.join(repo,'output/hisoka-chrollo-master-120')
const destination = path.resolve(repo,process.env.HISOKA_357_OUTPUT ?? path.join(master,'reprise-357'))
const output = path.join(destination,'.controle')
const demo = 'demos/hisoka-chrollo-master/chapter357'
const args = process.argv.slice(2)
const stills = args.includes('--stills')
const edition = path.basename(destination).match(/-v[6789]$/)?.[0]
const run = promisify(execFile)
const direct = args.includes('--stream-master')
const width = Number(process.env.HISOKA_357_WIDTH ?? (stills ? 960 : 1920))
const selected = args.filter(arg => arg.startsWith('357.'))
const h264=['-c:v','libx264','-profile:v','baseline','-level','4.0','-preset','veryfast','-crf','18','-bf','0','-f','h264']

async function loadShots() {
  const picture = edition==='-v8' || edition==='-v9'
    ? path.join(output,`timeline${edition}.json`) : path.join(web,demo,`shots${edition ?? ''}.json`)
  const authored = JSON.parse(await readFile(picture,'utf8'))
  const originals = selected.length && edition==='-v9'
    ? JSON.parse(await readFile(path.join(web,demo,'shots-v7.json'),'utf8')) : []
  const originalLengths = new Map(originals.map(shot=>[shot.id,shot.frames]))
  const loadDialogue=name=>readFile(path.join(output,name),'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error
  })
  const data = await loadDialogue('dialogue-lips.json') ?? await loadDialogue('dialogue.json') ?? '[]'
  const cues = JSON.parse(data)
  let offset = 0
  for (const shot of authored) {
    const originalFrames = originalLengths.get(shot.id)
    if (shot.v8Frame !== undefined && originalFrames > shot.frames) shot.trimmedFrom = originalFrames
    const dialogueFor=shot.dialogueSource ?? shot.id
    shot.voiceMotion = cues.filter(cue=>cue.id.startsWith(dialogueFor+'-') && cue.mouthMotion).map(
      ({speaker,mouthMotion})=>({speaker,firstFrame:mouthMotion.firstFrame-offset,levels:mouthMotion.levels,
        shapes:mouthMotion.shapes}),
    )
    offset += shot.frames
  }
  return authored.filter(shot=>{
    if (!shot.camera && !shot.plate) return false
    if (selected.length) return selected.includes(shot.id)
    if (edition==='-v8') return shot.coverage
    if (edition==='-v9') return shot.v8Frame===undefined
    return true
  })
}

const shots = await loadShots()

async function fallback(page, shot, file) {
  const process = spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-c:v','mjpeg',
    '-framerate','24','-i','pipe:0','-vf','format=yuv420p','-an',...h264,file], {stdio:['pipe','ignore','inherit']})
  const done = once(process,'exit')
  for (let first = 0; first < shot.frames; first += 10) {
    const frames = await page.evaluate(({first,count})=>Array.from({length:count},
      (_,i)=>window.chapter357.jpeg(first+i)),{first,count:Math.min(10,shot.frames-first)})
    for(const data of frames) {
      if (!process.stdin.write(Buffer.from(data,'base64'))) await once(process.stdin,'drain')
    }
  }
  process.stdin.end()
  const [status] = await done
  if (status) throw new Error(`FFmpeg a interrompu le rendu de ${shot.id}`)
}

async function render(page, shot, {video,master}) {
  if (shot.plate) {
    await renderArchive(page,shot,{video,master})
    process.stdout.write(`${shot.id} · ${shot.frames} images d’archives\n`)
    return
  }
  await page.evaluate(plan=>window.chapter357.load(plan),shot)
  const cover = await page.evaluate(frame=>window.chapter357.jpeg(frame),Math.floor(shot.frames*.57))
  await writeFile(path.join(output,`${shot.id}.jpg`),Buffer.from(cover,'base64'))
  if (args.includes('--contacts')) {
    const contact = await page.evaluate(()=>window.chapter357.contacts())
    await writeFile(path.join(output,`${shot.id}-contacts.json`),JSON.stringify(contact))
    const invalid=contact.find(({bodyGap})=>!Number.isFinite(bodyGap) || bodyGap < -.003)
    if (invalid) {
      throw new Error(`Contact avec le décor invalide dans ${shot.id}, image ${invalid.frame} (${invalid.bodyGap} m)`)
    }
  }
  if (args.includes('--positions')) {
    const poses = []
    for (const t of [.05,.25,.57,.84,.96]) poses.push(await page.evaluate(
      frame=>window.chapter357.positions(frame),Math.floor(shot.frames*t)))
    await writeFile(path.join(output,`${shot.id}-positions.json`),JSON.stringify(poses))
  }
  if (!stills) {
    const file = path.join(output,`${shot.id}.h264`)
    if (video) {
      const stream = await page.evaluate(()=>window.chapter357.encode())
      const bytes = Buffer.from(stream,'base64')
      if (master) await master.feed(bytes)
      else await writeFile(file,bytes)
    } else {
      await fallback(page,shot,file)
      if (master) {
        await master.feed(await readFile(file))
        await unlink(file)
      }
    }
  }
  process.stdout.write(`${shot.id} · ${shot.frames} images\n`)
}

function jpegFrames(bytes) {
  const end=Buffer.from([0xff,0xd9])
  const frames=[]
  let start=0
  for (let offset=bytes.indexOf(end);offset!==-1;offset=bytes.indexOf(end,start)) {
    frames.push(bytes.subarray(start,offset+2).toString('base64'))
    start=offset+2
  }
  return frames
}

async function archiveStills(page, task) {
  return page.evaluate(request=>window.chapter357.archiveStills(request),task)
}

async function encodePaintedArchive(page, take) {
  const {images,overlay,file}=take
  const encoder=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','24',
    '-i','pipe:0','-vf','format=yuv420p','-an',...h264,file],{stdio:['pipe','ignore','inherit']})
  const finished=once(encoder,'exit')
  try {
    for(let first=0;first<images.length;first+=10) {
      const painted=await archiveStills(page,{images:images.slice(first,first+10),first,overlay,span:images.length-1})
      for (const frame of painted)
        if (!encoder.stdin.write(Buffer.from(frame,'base64'))) await once(encoder.stdin,'drain')
    }
  } finally { encoder.stdin.end() }
  const [code]=await finished
  if (code) throw new Error(`Échec du compositing de ${file}`)
  const media=await readFile(file)
  await unlink(file)
  return media
}

async function renderArchive(page, shot, {video,master}) {
  const {chapter,inFrame,sourceFrames,overlay}=shot.plate
  const original=archiveFile(chapter)
  const duration=(frame)=> (frame/24).toFixed(8)
  const base=['-nostdin','-v','error','-xerror','-y']
  const image=`drawbox=x=0:y=ih*0.924:w=iw:h=ih*0.076:color=0x020203:t=fill,scale=${width}:-2`
  const pace=sourceFrames === undefined ? '' :
    `trim=end_frame=${sourceFrames},setpts=PTS*${shot.frames/sourceFrames},fps=24,tpad=stop=3:stop_mode=clone,`
  const thumb=path.join(output,`${shot.id}.jpg`)
  await run('ffmpeg',[...base,'-ss',duration(inFrame+Math.floor((sourceFrames??shot.frames)*.57)),'-i',original,'-frames:v','1',
    '-vf',image,'-q:v','2',thumb])
  if (overlay) {
    const images=[(await readFile(thumb)).toString('base64')]
    const [painted]=await archiveStills(page,{images,overlay,first:Math.floor(shot.frames*.57),span:shot.frames-1})
    await writeFile(thumb,Buffer.from(painted,'base64'))
  }
  if (stills) return
  const format=video || overlay ? ['-c:v','mjpeg','-q:v','2','-f','image2pipe'] : h264
  const {stdout}=await run('ffmpeg',[...base,'-ss',duration(inFrame),'-i',original,'-map','0:v:0','-an',
    '-frames:v',String(shot.frames),'-vf',`${pace}${image},format=yuv420p`,'-r','24',...format,'pipe:1'],
  {encoding:'buffer',maxBuffer:24*1024*1024})
  let encoded=stdout
  if (video || overlay) {
    const frames=jpegFrames(stdout)
    if (frames.length!==shot.frames) throw new Error(`Extrait incomplet : ${shot.id}`)
    encoded=video
      ? Buffer.from(await page.evaluate(task=>window.chapter357.encodeArchive(task),{images:frames,overlay}),'base64')
      : await encodePaintedArchive(page,{images:frames,overlay,file:path.join(output,`${shot.id}-fallback.h264`)})
  }
  if (master) await master.feed(encoded)
  else await writeFile(path.join(output,`${shot.id}.h264`),encoded)
}

function archiveFile(chapter) {
  return path.join(master,`reprise-${chapter}`,`Hisoka-Chrollo-Chapitre-${chapter}-Remonte-EN.mp4`)
}

async function loadTowerBackdrop(page) {
  const {stdout}=await run('ffmpeg',['-nostdin','-v','error','-xerror','-ss','1.291666667','-i',archiveFile(351),
    '-map','0:v:0','-frames:v','1','-vf','crop=1920:950:0:49','-q:v','2','-f','mjpeg','pipe:1'],{encoding:'buffer'})
  await page.evaluate(source=>window.chapter357.setTowerBackdrop(source),
    'data:image/jpeg;base64,'+stdout.toString('base64'))
}

async function loadCoverageArchive(page,key,frame) {
  const {stdout}=await run('ffmpeg',['-nostdin','-v','error','-xerror','-ss',(frame/24).toFixed(9),'-i',archiveFile(key),
    '-map','0:v:0','-frames:v','1','-vf','drawbox=x=0:y=ih*0.924:w=iw:h=ih*0.076:color=0x020203:t=fill',
    '-q:v','2','-f','mjpeg','pipe:1'],{encoding:'buffer'})
  await page.evaluate(source=>window.chapter357.setCoverageArchive(source),
    {key:String(key),picture:'data:image/jpeg;base64,'+stdout.toString('base64')})
}

function masterOutput() {
  if (!['-v6','-v7'].includes(edition) || selected.length || stills) throw new Error('Le master en flux requiert une timeline complète')
  const film=path.join(output,`Hisoka-Chrollo-Chapitre-357${edition.toUpperCase()}-EN.mp4`)
  const mux=spawn('ffmpeg',['-nostdin','-v','error','-xerror','-y','-r','24','-f','h264','-i','pipe:0',
    '-i',path.join(output,'mix.m4a'),'-i',path.join(output,'captions-fr.srt'),'-i',path.join(output,'captions-en.srt'),
    '-map','0:v:0','-map','1:a:0','-map','2:s:0','-map','3:s:0',
    '-c:v','copy','-c:a','copy','-c:s','mov_text','-metadata:s:a:0','language=eng',
    '-metadata:s:s:0','language=fra','-metadata:s:s:1','language=eng','-disposition:s:0','0',
    '-disposition:s:1','0','-metadata',`title=Hisoka vs Chrollo — Chapitre 357 ${edition.slice(1).toUpperCase()}`,
    '-video_track_timescale','24000','-movflags','+faststart',film],{stdio:['pipe','ignore','inherit']})
  let failure
  mux.stdin.on('error',error=>{failure=error})
  const finished=once(mux,'exit')
  return {
    async feed(data) {
      if (failure) throw failure
      await new Promise((resolve,reject)=>mux.stdin.write(data,error=>error ? reject(error) : resolve()))
    },
    async close() {
      mux.stdin.end()
      const [code]=await finished
      if (code) throw new Error(`Échec du multiplexage ${edition.slice(1).toUpperCase()} (${code})`)
    },
  }
}

async function exportModels(page) {
  const models = path.join(destination,'modeles')
  await mkdir(models,{recursive:true})
  for (const role of ['machi','shalnark','kortopi']) {
    const data = await page.evaluate(name=>window.chapter357.exportTroupeModel(name),role)
    await writeFile(path.join(models,`${role}.glb`),Buffer.from(data,'base64'))
    process.stdout.write(`${role}.glb\n`)
  }
}

await mkdir(output,{recursive:true})
const alias = Object.fromEntries([
  ['$lib',path.join(web,'src/lib')],
  ['$film',path.join(master,'.film-source/apps/web/src/lib')],
  ['$filmTour',path.join(master,'.film-tour/apps/web/src/lib')],
])
const filmRoute = '\0chapter357-route'
const server = await createServer({
  configFile:false,root:web,publicDir:false,css:{postcss:{plugins:[]}},
  resolve:{alias,dedupe:['three']},logLevel:'error',
  plugins:[
    svelte({configFile:false,prebundleSvelteLibraries:false}),
    {
      name:'chapter357-route',
      resolveId(id) { if (id === '$app/stores') return filmRoute },
      load(id) {
        if (id === filmRoute) return `import { readable } from 'svelte/store'
          export const page = readable({url:new URL('/ship',location.origin)})`
      },
    },
  ],
  optimizeDeps:{noDiscovery:true,include:['three'],exclude:['svelte']},
  cacheDir:path.join(output,args.includes('--models') ? 'vite-models' : 'vite'),
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null,fs:{allow:[repo]}},
})
let browser
try {
  await server.listen()
  browser = await chromium.launch({
    executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless:true,args:['--use-angle=metal','--enable-unsafe-swiftshader','--disable-background-timer-throttling',
      '--disable-shader-disk-cache','--disk-cache-size=1048576','--media-cache-size=1048576'],
  })
  const page = await browser.newPage({viewport:{width,height:Math.round(width*9/16)}})
  page.setDefaultTimeout(120000)
  page.on('pageerror',error=>process.stderr.write(`${error.stack}\n`))
  const query = new URLSearchParams({w:String(width),br:process.env.HISOKA_357_BITRATE ?? '6500000'})
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/${demo}/?${query}`,{waitUntil:'commit'})
  await page.waitForFunction(()=>!!window.chapter357)
  if (shots.some(shot=>shot.backdropChapter===351)) await loadTowerBackdrop(page)
  if (shots.some(shot=>shot.coverage?.kind==='windshield')) await loadCoverageArchive(page,351,57)
  if (shots.some(shot=>shot.coverage?.kind==='newsMonitor')) await loadCoverageArchive(page,356,5086)
  if (args.includes('--models')) await exportModels(page)
  else {
    const video = !stills && await page.evaluate(()=>window.chapter357.supported())
    const master = direct ? masterOutput() : null
    try {
      for (const shot of shots) await render(page,shot,{video,master})
    } finally {
      await master?.close()
    }
  }
} finally {
  await browser?.close()
  await server.close()
}
