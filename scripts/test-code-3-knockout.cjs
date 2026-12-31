'use strict'

// Run the website locally, then run node scripts/test-code-3-knockout.cjs
// Optional positional arguments: full game URL, then suites such as desktop,
// ladder, rush, extra, phone, noStorage, smoke, cabinet or cabinetScore.
// KO_CABINET sets a District 39 preview origin serving /cabinet and /knockout.
// Point PLAYWRIGHT_MODULE and PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH at custom
// installations if Playwright or its Chromium browser are outside the project.
// KO_SINGLE_PROCESS=1 enables Chromium in constrained local CI environments.
// Tests use a fresh browser per suite. They only drive public controls. The
// long bouts advance animation timestamps while the real host keeps polling.

const assert = require('node:assert/strict')
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const filter = process.argv.slice(2)
const site = /^https?:/.test(filter[0]) ? filter.shift()
  : process.env.KO_SITE || 'http://127.0.0.1:3000/games/code-3-knockout/index.html'
const cabinet = process.env.KO_CABINET ? new URL(process.env.KO_CABINET).origin : null
let roster, calls
const key = 'mems.knockout.v1'
const buttonsUsed = new Set()
const buttonsSeen = new Set()

function virtualFrames() {
  if (window===window.top && !location.pathname.includes('code-3-knockout')) return
  let pending = [], clock = 0
  window.requestAnimationFrame = callback => pending.push(callback)
  window.step = (n = 1) => {
    while (n > 0) {
      const dt = Math.min(n, 8)
      n -= dt
      clock += dt * 1000 / 60
      const frame = pending
      pending = []
      for (const cb of frame) cb(clock)
    }
  }
}
function mediaTrace() {
  const marks = new Set(), calls = new WeakSet()
  window.trace={logos:0,decoded:0,started:0,failures:0,cues:[]}
  const copy = CanvasRenderingContext2D.prototype.drawImage
  CanvasRenderingContext2D.prototype.drawImage = function (img,...rest) {
    if (img instanceof HTMLImageElement && !marks.has(img) && img.src.startsWith('data:image/png')) {
      marks.add(img)
      window.trace.logos++
    }
    return copy.call(this,img,...rest)
  }
  const decode = BaseAudioContext.prototype.decodeAudioData
  BaseAudioContext.prototype.decodeAudioData = function (...args) {
    const result = decode.apply(this,args)
    result.then(buffer=>{calls.add(buffer);window.trace.decoded++},()=>{window.trace.failures++})
    return result
  }
  const start = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function (...args) {
    if (calls.has(this.buffer)) {
      window.trace.started++
      window.trace.cues.push(args[1])
      if (args[1]+args[2]>this.buffer.duration+.02) window.trace.failures++
    }
    return start.apply(this,args)
  }
  const play = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function (...args) {
    const result=play.apply(this,args)
    if (this.src.startsWith('data:audio')) result.then(()=>window.trace.started++,()=>{})
    return result
  }
}
function mockPad() {
  if (window !== window.top) return
  window.testPad = {connected:true, mapping:'standard', index:0, id:'QA control',
    axes:[0,0,0,0], buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[window.testPad]})
  window.padSet = (buttons, axes = [0,0,0,0]) => {
    window.testPad.axes = axes
    window.testPad.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i);b.value=+b.pressed})
  }
}
const step = (p, n = 1) => p.evaluate(n => window.step(n),n)
const save = (p, suffix = '') => p.evaluate(k => JSON.parse(localStorage.getItem(k)), key+suffix)
const pressed = (p,id) => p.locator('#'+id).getAttribute('aria-pressed')
const status = p => p.locator('#status').textContent()
const label = p => p.locator('#ring').getAttribute('aria-label')
const buttons = p => p.locator('#buttons button').evaluateAll(list=>list.map(b=>b.id))
const has = async (p,id) => (await p.locator('#'+id).count())===1
async function need(p,id) {
  const ids = await buttons(p)
  assert.ok(ids.includes(id), 'Expected '+id+', got '+JSON.stringify(ids)+' in '+await label(p))
}
async function measure(p, touch = false) {
  const result = await p.evaluate(touch => {
    const list = [...document.querySelectorAll('#buttons button:not(:disabled)')]
    if (touch && !document.querySelector('#pad').hidden) list.push(...document.querySelectorAll('#pad button'))
    const bad = [], names = []
    for (const el of list) {
      const {x,y,width:w,height:h} = el.getBoundingClientRect()
      const hit = document.elementFromPoint(x+w/2,y+h/2)?.closest('button')
      const id = el.id || el.dataset.move
      names.push(id)
      if (!el.ariaLabel || !w || !h || x < -1 || y < -1 || x+w > innerWidth+1 || y+h > innerHeight+1 || hit !== el)
        bad.push({id,x,y,w,h,occludedBy:hit?.id||hit?.dataset.move})
    }
    return {names,bad}
  },touch)
  result.names.forEach(id=>buttonsSeen.add(id))
  assert.deepEqual(result.bad,[],'Disabled, clipped or occluded target '+JSON.stringify(result.bad))
}
async function point(p,selector,id=1) {
  const rect = await p.locator(selector).boundingBox()
  assert.ok(rect,'No bounds for '+selector)
  return {id,x:rect.x+rect.width/2,y:rect.y+rect.height/2}
}
async function click(p,id) {
  await need(p,id)
  await measure(p)
  const {x,y} = await point(p,'#'+id)
  await p.mouse.click(x,y)
  buttonsUsed.add(id)
  if (id !== 'exit') await step(p,1)
}
async function tap(p,id) {
  await need(p,id)
  await measure(p,true)
  await p.tap('#'+id)
  buttonsUsed.add(id)
}
async function open(p) {
  await p.addInitScript(mediaTrace)
  await p.addInitScript(virtualFrames)
  await p.addInitScript(mockPad)
  await p.goto(site)
  await step(p,3)
  await need(p,'start')
}
async function mode(p,which,level) {
  await click(p,'modes')
  await click(p,which)
  await click(p,level)
  assert.equal(await pressed(p,which),'true')
  assert.equal(await pressed(p,level),'true')
  await click(p,'done')
  await need(p,'start')
}
async function pick(p, team, id) {
  await click(p,team)
  assert.equal(await pressed(p,team),'true')
  await click(p,'fighters')
  await click(p,'pick-'+id)
  if (await has(p,'done')) await click(p,'done')
  await need(p,'start')
}
async function leave(p) {
  await click(p,'pause')
  await click(p,'leave')
  await need(p,'start')
}

async function bindings(p) {
  await click(p,'controls')
  // Exercise every action. Keyboard assignments must persist after page reload.
  const keys = {lp:'j',rp:'k',ko:'l',left:'a',right:'d',up:'w',down:'s',pause:'i'}
  for (const [action,letter] of Object.entries(keys)) {
    await click(p,'map-'+action)
    await p.keyboard.press(letter)
    await step(p,1)
    assert.equal((await save(p,'.controls')).key[action],'Key'+letter.toUpperCase())
  }
  await click(p,'map-down')
  await click(p,'cancel')
  assert.equal((await save(p,'.controls')).key.down,'KeyS')
  await click(p,'map-lp')
  await p.keyboard.press('Escape')
  await need(p,'defaults')
  await click(p,'map-rp')
  await p.evaluate(()=>{padSet([3]);step();padSet([]);step()})
  assert.equal((await save(p,'.controls')).pad.rp,'B3')
  await click(p,'map-left')
  await p.evaluate(()=>{padSet([], [0,0,-1,0]);step();padSet([]);step()})
  assert.equal((await save(p,'.controls')).pad.left,'A2-')
  await click(p,'done')
  await p.reload()
  await step(p,3)
  await p.keyboard.press('j')
  await step(p,3)
  await need(p,'pause')
  await p.keyboard.press('i')
  await need(p,'resume')
  await click(p,'controls')
  await click(p,'defaults')
  assert.equal((await save(p,'.controls')).key.lp,'KeyZ')
  assert.equal((await save(p,'.controls')).pad.rp,'B0')
  await click(p,'done')
  await need(p,'resume')
  const before = (await save(p))?.muted
  await click(p,'mute')
  assert.notEqual((await save(p)).muted,before)
  await click(p,'mute')
  await click(p,'resume')
  await leave(p)
  console.log('PASS eight keyboard bindings, pad button and axis assignments, cancel, reset, reload, pause controls')
}

async function checkLifecycle(p) {
  await click(p,'start')
  await step(p,120)
  await click(p,'sound')
  await click(p,'sound')
  await p.evaluate(()=>{
    window.testPad.connected=false
    window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:window.testPad}))
    window.step()
  })
  await need(p,'resume')
  await p.evaluate(()=>{window.testPad.connected=true; window.step(4)})
  await need(p,'resume')
  await click(p,'resume')
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await need(p,'resume')
  await p.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await click(p,'resume')
  const life = active => p.evaluate(active=>window.dispatchEvent(new CustomEvent('district39lifecycle',{detail:{active}})),active)
  await life(false)
  await need(p,'resume')
  await p.keyboard.press('Enter')
  await step(p,6000)
  await life(true)
  await need(p,'resume')
  await p.keyboard.press('p')
  await need(p,'pause')
  await step(p,8)
  assert.match(await status(p),/ROUND|DODGE|DUCK/i)
  await p.keyboard.press('Escape')
  await need(p,'resume')
  await p.keyboard.press('Escape')
  await need(p,'pause')
  await leave(p)
  console.log('PASS blur, suspend, ignored input and time while inactive, deliberate resume, Escape, automatic pause on pad loss')
}

async function allFighters(p) {
  for(const team of ['police','fire']) {
    const rival = roster[team==='police'?'fire':'police'][0]
    for(const fighter of roster[team]) {
      await pick(p,team,fighter.id)
      await click(p,'start')
      await step(p,110)
      await need(p,'pause')
      const names = (await label(p)).toUpperCase()
      assert.ok(names.includes(fighter.name) && names.includes(rival.name), names+' wanted '+fighter.name+' vs '+rival.name)
      await leave(p)
    }
  }
  const trace=await p.evaluate(()=>window.trace)
  console.log('PASS all twelve player selections against the opposite ladder',trace)
  assert.equal(trace.failures,0)
  assert.ok(trace.logos>=13,'Expected 12 agency marks plus referee, got '+trace.logos)
  for(let i=0;i<12;i++)assert.ok(trace.cues.includes(calls['fighter'+i][0]),'Missing fighter voice '+i)
}
async function everyMode(p) {
  for (const style of ['ladder','exhibition','rush']) {
    for (const level of ['rookie','classic','pro']) {
      await mode(p,style,level)
      await click(p,'start')
      await step(p,125)
      await need(p,'pause')
      await leave(p)
    }
  }
  console.log('PASS all three match formats and three difficulty selectors')
}

async function recover(p) {
  await click(p,'start')
  await step(p,110)
  await p.keyboard.press('x')
  await step(p,34)
  await p.keyboard.down('ArrowUp')
  await p.keyboard.press('z')
  await step(p,24)
  await p.keyboard.up('ArrowUp')
  for(let n=0;n<2400;n+=60) {
    if (/count/i.test(await status(p))) break
    await step(p,60)
  }
  assert.match(await status(p),/count/i)
  for(let i=0;i<10;i++){
    await p.keyboard.press(i%2?'x':'z')
    await step(p,6)
  }
  await step(p,80)
  await need(p,'pause')
  assert.doesNotMatch(await status(p),/count/i)
  await step(p,3200)
  await need(p,'rematch')
  await click(p,'rematch')
  await step(p,95)
  await need(p,'pause')
  await leave(p)
  console.log('PASS body and head punches, down, mash, resume, KO, rematch')
}

async function play(p) {
  const summary=await p.evaluate(()=>{
    const key = (code,key=code) => {
      for(const type of ['keydown','keyup'])
        window.dispatchEvent(new KeyboardEvent(type,{code,key,cancelable:true}))
    }
    const status=document.getElementById('status')
    let wind=0,counter=-100,tells=0,counters=0,sawCount=false,f=0
    for(; f<9100 && document.querySelector('#pause');f+=4){
      window.step(4)
      const cue=status.textContent
      if (/DODGE|DUCK/i.test(cue)) {
        wind+=4
        if (wind===24) {
          key(/RIGHT/i.test(cue)?'ArrowRight':'ArrowLeft')
          tells++
        }
      } else wind=0
      if (/COUNTER/i.test(cue) && f-counter>44) {
        key('KeyZ','z')
        counter=f
        counters++
      }
      if (f===counter+32) key('KeyC','c')
      if (/count [0-9]/i.test(cue)) sawCount=true
    }
    window.step()
    return {f,tells,counters,sawCount,buttons:[...document.querySelectorAll('#buttons button')].map(el=>el.id)}
  })
  assert.ok(summary.f<9100 && summary.tells>0 && summary.counters>0, JSON.stringify(summary))
  return summary
}

async function checkBoard(p,rush) {
  const target=()=>p.locator('#score-mode').getAttribute('aria-label')
  const [before,after]=rush?['SEE BOXING','SEE MITT RUSH']:['SEE MITT RUSH','SEE BOXING']
  assert.equal(await target(),before)
  await click(p,'score-mode')
  assert.equal(await target(),after)
  await click(p,'score-mode')
  assert.equal(await target(),before)
}
async function initials(p) {
  await need(p,'enter')
  await click(p,'enter')
  for(let i=0;i<3;i++){
    await click(p,'letter-'+i+'-up')
    await click(p,'letter-'+i+'-down')
    for(let k=0;k<=i;k++)await click(p,'letter-'+i+'-up')
  }
  await click(p,'save')
  await need(p,'menu')
  await checkBoard(p,false)
  const row = (await save(p)).scores.find(s=>s.name==='BCD' && !s.rush)
  assert.ok(row && row.score>300,JSON.stringify(await save(p)))
  await click(p,'menu')
  await p.reload()
  await step(p,3)
  assert.ok((await save(p)).scores.find(s=>s.name==='BCD'&&s.score===row.score))
  await click(p,'scores')
  await click(p,'menu')
  console.log('PASS all six letter buttons, save, high scores and reload',row)
}
async function ladder(p) {
  await open(p)
  await click(p,'sound')
  for(const team of ['police','fire']) {
    await mode(p,'ladder','classic')
    await pick(p,team,3)
    await click(p,'start')
    const path=[]
    for(const f of roster[team==='police'?'fire':'police']) {
      await need(p,'pause')
      const ring=(await label(p)).toUpperCase()
      assert.ok(ring.includes(f.name),ring + ' expected '+f.name)
      const result=await play(p)
      path.push([f.name,result.counters])
      const stored=(await save(p)).paths[team+'-classic']
      assert.equal(stored.next,(f.id+1)%6)
      assert.ok(stored.stars[f.id]>=2)
      if (f.id<5)await click(p,'next')
      else if (team==='police')await initials(p)
      else{
        await click(p,'enter')
        await p.keyboard.type('ems')
        await p.keyboard.press('Enter')
        await step(p,1)
        assert.ok((await save(p)).scores.some(s=>s.name==='EMS'))
        await click(p,'menu')
      }
    }
    console.log('PASS six ladder wins as '+team+' against',path)
  }
}
async function rush(p) {
  await open(p)
  await click(p,'sound')
  await mode(p,'rush','pro')
  await click(p,'start')
  await step(p,245)
  assert.match(await status(p),/punch left low/i)
  await p.keyboard.press('x')
  await step(p,1)
  assert.match(await status(p),/try left/i)
  const result=await p.evaluate(()=>{
    const key=(type,code,key=code)=>window.dispatchEvent(new KeyboardEvent(type,{code,key,cancelable:true}))
    const tap=(code,name)=>{key('keydown',code,name);key('keyup',code,name)}
    let hits=0,boosts=0,frames=0
    const combos=new Set(), status=document.getElementById('status')
    while (frames<2480 && document.querySelector('#pause')) {
      window.step(5)
      frames+=5
      const cue=status.textContent
      if (!/punch (left|right)/i.test(cue))continue
      if (/bonus ready/i.test(cue)) {
        tap('KeyC','c')
        boosts++
      } else {
        const high=/high/i.test(cue)
        const left=/left/i.test(cue)
        if(high)key('keydown','ArrowUp')
        tap(left?'KeyZ':'KeyX',left?'z':'x')
        if(high)key('keyup','ArrowUp')
        combos.add((left?'left':'right')+(high?'High':'Low'))
        hits++
      }
    }
    window.step()
    return {hits,boosts,frames,combos:[...combos]}
  })
  assert.equal(result.combos.length,4)
  assert.ok(result.hits>=20 && result.boosts>=4, JSON.stringify(result))
  assert.ok(result.frames>=2380 && result.frames<=2405, JSON.stringify(result))
  await need(p,'rematch')
  await click(p,'enter')
  await p.keyboard.type('EMS')
  await p.keyboard.press('Enter')
  await step(p)
  await need(p,'menu')
  await click(p,'menu')
  await click(p,'scores')
  await checkBoard(p,true)
  await click(p,'menu')
  await mode(p,'exhibition','classic')
  await click(p,'start')
  await play(p)
  await click(p,'enter')
  await p.keyboard.type('BOX')
  await p.keyboard.press('Enter')
  await step(p)
  await checkBoard(p,false)
  await p.reload()
  await step(p,3)
  const recorded=(await save(p)).scores
  assert.equal(recorded.length,2)
  assert.ok(recorded.some(s=>s.name==='EMS' && s.rush))
  assert.ok(recorded.some(s=>s.name==='BOX' && !s.rush))
  console.log('PASS rush drill, wrong hand, four cues, KO boosts, timer and separate saved boards',result)
}
async function extra(p) {
  await open(p)
  await step(p,2080)
  await need(p,'start')
  await step(p,30)
  await click(p,'wake')
  await need(p,'start')
  await step(p,2120)
  await need(p,'wake')
  await p.keyboard.press('Enter')
  await need(p,'start')
  await step(p,2120)
  await need(p,'wake')
  await step(p,1028)
  await need(p,'start')
  assert.equal(await save(p),null)
  console.log('PASS 35s idle attract mode, touch wake, keyboard wake and automatic return without scores')
  await click(p,'sound')
  await click(p,'fire')
  await click(p,'modes')
  await click(p,'exhibition')
  await click(p,'prev')
  await click(p,'done')
  await click(p,'start')
  assert.ok((await label(p)).includes(roster.police[5].name))
  await leave(p)
  for(const team of ['fire','police']) {
    await click(p,team)
    for(let i=0;i<6;i++) {
      await click(p,'modes')
      await click(p,'opponent')
      await click(p,'done')
      await click(p,'start')
      const expected=roster[team==='police'?'fire':'police'][i].name
      assert.ok((await label(p)).includes(expected))
      await leave(p)
    }
  }
  console.log('PASS exhibition previous, next, wraparound, both corners and all opponents')
  await click(p,'start')
  await play(p)
  await need(p,'rematch')
  await click(p,'menu')
  const paths=(await save(p)).paths
  assert.equal(Object.values(paths).every(item=>item.next===0 && !item.stars.some(Boolean)),true)
  await mode(p,'ladder','pro')
  await click(p,'start')
  await play(p)
  await need(p,'next')
  await click(p,'menu')
  assert.equal((await save(p)).paths['police-pro'].next,1)
  await p.reload()
  await step(p,4)
  await mode(p,'ladder','pro')
  await click(p,'start')
  assert.ok((await label(p)).includes(roster.fire[1].name))
  await leave(p)
  await mode(p,'ladder','classic')
  await click(p,'start')
  assert.ok((await label(p)).includes(roster.fire[0].name))
  console.log('PASS exhibition leaves progress untouched, ladder progress survives reload and is separate per difficulty')
}
async function desktop(p) {
  await open(p)
  await click(p,'scores')
  await checkBoard(p,false)
  await click(p,'menu')
  await click(p,'sound')
  assert.equal((await save(p)).muted,true)
  await p.reload()
  await step(p,3)
  assert.match(await p.locator('#sound').getAttribute('aria-label'),/turn on|unmute|enable/i)
  await click(p,'sound')
  assert.equal((await save(p)).muted,false)
  await bindings(p)
  await checkLifecycle(p)
  await allFighters(p)
  await everyMode(p)
  await mode(p,'ladder','classic')
  await pick(p,'fire',0)
  await recover(p)
  await click(p,'exit')
  await p.waitForURL('**/games',{waitUntil:'commit',timeout:60000})
  const launch=p.locator('a[href*="/games/code-3-knockout/"]').first()
  await launch.waitFor({state:'attached',timeout:40000})
  console.log('PASS website return to arcade and game tile',p.url())
}
async function phone(p) {
  await p.addInitScript(mediaTrace)
  await p.goto(site)
  const resize=async(width,height)=>{
    await p.setViewportSize({width,height})
    await p.waitForTimeout(110)
    await measure(p,true)
  }
  await resize(320,568)
  await tap(p,'fire')
  await tap(p,'controls')
  await tap(p,'map-ko')
  await tap(p,'cancel')
  await tap(p,'done')
  await tap(p,'scores')
  await tap(p,'menu')
  await resize(390,844)
  await tap(p,'fighters')
  await tap(p,'pick-3')
  if(await has(p,'done')) await tap(p,'done')
  await tap(p,'modes')
  await tap(p,'rookie')
  await tap(p,'ladder')
  await tap(p,'done')
  await tap(p,'start')
  await p.waitForTimeout(1900)
  const cd=await p.context().newCDPSession(p)
  const send=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints})
  const ctl=id=>'[data-move="'+id+'"]'
  const multi=async id=>{
    const up=await point(p,ctl('up')),fist=await point(p,ctl(id),2)
    buttonsUsed.add('up');buttonsUsed.add(id)
    await send('touchStart',[up])
    await send('touchStart',[up,fist])
    await p.waitForSelector('#pad [data-move=up].on')
    await p.waitForSelector('#pad [data-move='+id+'].on')
    assert.equal(await p.locator('#pad .on').count(),2)
    await send('touchEnd',[])
    await p.waitForFunction(()=>!document.querySelector('#pad .on'))
  }
  await multi('lp')
  for(const id of ['left','right','down','down','ko','rp','lp']){
    await p.tap(ctl(id))
    buttonsUsed.add(id)
    if(id!=='down')await p.waitForTimeout(140)
  }
  await resize(844,390)
  await multi('rp')
  await tap(p,'pause')
  await tap(p,'resume')
  await resize(568,320)
  await resize(768,1024)
  await resize(1024,768)
  await resize(390,844)
  await tap(p,'pause')
  await tap(p,'leave')
  await need(p,'start')
  const trace=await p.evaluate(()=>window.trace)
  console.log('PASS phone and tablet rotation, touch layouts, two-finger head jabs, all seven touch controls',trace)
  assert.equal(trace.failures,0)
  assert.ok(trace.started>0,'No decoded audio started')
}

async function forwarded(p) {
  await p.addInitScript(mockPad)
  await p.goto(cabinet+'/cabinet')
  const slot=p.locator('[data-cartridge]').filter({hasText:'Code 3 Knockout'})
  await slot.waitFor()
  await slot.focus()
  const poll=()=>p.waitForTimeout(140)
  await poll()
  const press=async(...buttons)=>{
    await p.evaluate(buttons=>padSet(buttons),buttons)
    await poll()
    await p.evaluate(()=>padSet([]))
    await poll()
  }
  await press(0)
  const getGame=async()=>{
    const handle=await p.waitForSelector('#d39-arcade.arcade-full iframe[src$="code-3-knockout.html"]')
    const frame=await handle.contentFrame()
    await frame.waitForSelector('#start')
    await frame.waitForFunction(()=>navigator.getGamepads?.()[0]?.id==='District 39 controller')
    await poll()
    return frame
  }
  const f=await getGame()
  await need(f,'fighters')
  await press(15)
  assert.equal(await pressed(f,'fire'),'true')
  await press(14)
  assert.equal(await pressed(f,'police'),'true')
  await press(13)
  await press(0)
  await need(f,'pick-3')
  await press(13)
  await press(0)
  await press(0)
  await need(f,'start')
  await press(0)
  await need(f,'pause')
  assert.ok((await label(f)).includes(roster.police[3].name))
  await p.waitForTimeout(1700)
  await press(0)
  await press(12,2)
  await press(13)
  await press(14)
  await press(9)
  await need(f,'resume')
  await f.click('#controls')
  await f.click('#map-lp')
  await press(3)
  await f.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.pad.lp==='B3',key+'.controls')
  await f.click('#defaults')
  await f.click('#done')
  await press(9)
  await need(f,'pause')
  const life=active=>p.evaluate(active=>window.dispatchEvent(new CustomEvent('district39lifecycle',{detail:{active}})),active)
  await life(false)
  await f.waitForSelector('#resume')
  await press(9)
  await need(f,'resume')
  await life(true)
  await poll()
  await press(9)
  await need(f,'pause')
  await press(4,5)
  await slot.waitFor()
  assert.equal(await slot.evaluate(e=>e===document.activeElement),true)
  await p.keyboard.press('Enter')
  const again=await getGame()
  await again.click('#exit')
  await slot.waitFor()
  await slot.click()
  await getGame()
  await p.keyboard.press('Shift+Escape')
  await slot.waitFor()
  console.log('PASS real District 39 frame, host-only standard controller, remap, sleep/wake, two-bumper exit, re-entry, Shift+Escape')
}

async function cabinetScore(p) {
  // Leave the host and its controller polls in real time, fast-forward the
  // cartridge alone, and wait for each button edge on the actual frame bridge.
  await p.addInitScript(virtualFrames)
  await p.addInitScript(mockPad)
  await p.goto(cabinet+'/knockout')
  const handle=await p.waitForSelector('#d39-arcade.arcade-full iframe[src$="code-3-knockout.html"]')
  const game=await handle.contentFrame()
  await game.waitForFunction(()=>!!document.getElementById('start')&&navigator.getGamepads?.()[0]?.connected,undefined,{polling:25})
  await step(game,4)
  const btn=async n=>{
    for(const on of [true,false]){
      await p.evaluate(buttons=>padSet(buttons),on?[n]:[])
      await game.waitForFunction(([i,state])=>navigator.getGamepads?.()[0]?.buttons[i].pressed===state,[n,on],{polling:18})
      await step(game,2)
    }
  }
  await btn(0)
  await need(game,'pause')
  const out=await play(game)
  assert.ok(out.counters>=8)
  await need(game,'next')
  await btn(13)
  await btn(0)
  await need(game,'save')
  // From AAA enter BCZ with only the joystick, punches and KO.
  for (const id of [12,2,12,12,0,13,1]) await btn(id)
  await need(game,'menu')
  const data=await save(game)
  assert.equal(data.scores[0].name,'BCZ')
  assert.equal(data.paths['police-classic'].next,1)
  await p.keyboard.press('Shift+Escape')
  const slot=p.locator('[data-cartridge]').filter({hasText:'Code 3 Knockout'})
  await slot.waitFor()
  await slot.click()
  const reopened=await (await p.waitForSelector('#d39-arcade.arcade-full iframe')).contentFrame()
  await reopened.waitForFunction(()=>!!document.getElementById('start'),undefined,{polling:25})
  await step(reopened,2)
  await p.keyboard.press('Enter')
  await step(reopened,2)
  assert.ok((await label(reopened)).includes(roster.fire[1].name))
  assert.equal((await save(reopened)).scores[0].name,'BCZ')
  console.log('PASS actual cabinet bout, forwarded-pad BCZ initials, score and ladder progress on re-entry')
}
async function smoke(p) {
  await open(p)
  await click(p,'sound')
  await recover(p)
  await click(p,'start')
  const result=await play(p)
  console.log('PASS first bout',result)
  if(result.buttons.includes('enter'))await initials(p)
  else await need(p,'next')
}
async function noStorage(p) {
  await p.addInitScript(()=>{
    const denied=()=>{throw new DOMException('Private mode storage blocked', 'SecurityError')}
    Object.defineProperty(window,'localStorage',{get:denied})
  })
  await open(p)
  await click(p,'sound')
  await click(p,'controls')
  await click(p,'map-ko')
  await p.keyboard.press('j')
  await step(p)
  await click(p,'done')
  await click(p,'start')
  await step(p,160)
  await leave(p)
  await click(p,'scores')
  await click(p,'menu')
  console.log('PASS storage access denied, menu, session remap, fight and return')
}
const tests={desktop,ladder,rush,phone,cabinet:forwarded,cabinetScore,smoke,noStorage,extra}
;(async()=>{
  ;({roster}=await import('../components/games/code-3-knockout/roster.mjs'))
  ;({calls}=await import('../components/games/code-3-knockout/calls.mjs'))
  const suites=['desktop','ladder','rush','extra','phone','noStorage']
  if(cabinet) suites.push('cabinet','cabinetScore')
  for(const test of filter.length?filter:suites){
    assert.ok(Object.hasOwn(tests,test), 'Unknown suite '+test)
    if(test.startsWith('cabinet'))assert.ok(cabinet,'Set KO_CABINET to the District 39 preview origin')
    const browser=await chromium.launch({
      executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
      args:process.env.KO_SINGLE_PROCESS==='1' ? ['--single-process','--no-zygote','--in-process-gpu','--disable-gpu'] : []
    })
    const errors=[]
    try{
      const mobile=test==='phone'
      const p=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:720}})
      p.setDefaultTimeout(7000)
      p.on('pageerror',e=>errors.push(e.message))
      p.on('response',r=>{
        const u=new URL(r.url())
        if(u.pathname.includes('knockout')&&r.status()>=400)errors.push(r.status()+' '+u.pathname)
      })
      try{
        await tests[test](p)
        assert.deepEqual(errors,[])
      }catch(e){
        console.error('FAIL',test,errors,await label(p).catch(()=>''),await buttons(p).catch(()=>[]))
        throw e
      }
    } finally {await browser.close()}
  }
  const missed=[...buttonsSeen].filter(id=>!buttonsUsed.has(id))
  if(!filter.length)assert.deepEqual(missed,[],'Unexercised buttons '+missed.join(', '))
  if(buttonsSeen.size)console.log('Exercised',buttonsUsed.size,'distinct controls')
})().catch(err=>{console.error(err);process.exitCode=1})
