'use strict'

// All source rectangles below are in the original 1920 × 1080 Canva coordinates.
const $ = id => document.getElementById(id)
const stage = $('stage'), canvas = $('art'), ink = $('ink')
const g = canvas.getContext('2d'), brush = ink.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const pager = []
const clamp = x => Math.max(0, Math.min(1, x))
const mix = (x, y, f) => x + (y - x) * f
const ramp = (a, b, x) => clamp((x - a) / (b - a))
const smooth = (a, b, x) => {
  const t = ramp(a, b, x)
  return t * t * (3 - 2 * t)
}
const ease = t => 1 - (1 - clamp(t)) ** 3
const blendRect = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
const portrait = [129, 373, 520, 520], robot = [108, 0, 1156, 745]
const letters = [108, 271, 524, 743, 946, 1101, 1354, 1515, 1562, 1812]
const words = [108, 212, 332, 436, 515, 599, 622, 711, 839, 945, 1043, 1132, 1233]
const pointer = { x: 0, y: 0, fx: 0, fy: 0, live: false, down: false, time: -1 }
let w, h, s, dx, dy, pad, tall, pixel, travel, layout
let position = 0, aim = 0, page = -1, introStart, frame, lastTime, lastPaint
let ready = false, focus = 0, lastFocus = 0, hovering = false, dirty = true
let peek = false, magnify = 0, previousZoom = 0, navigation = 0
const chapters = Array.from($('chapters').children, el => el.textContent.split(' · '))
let highlighted = 0, chapterEntry = null
const projects=[
  {button:'open',start:2},
  {button:'open-momo',start:momoStart,preview:'momo-cover',crop:[894,270,896,716]},
  {button:'open-enamel',start:enamelStart,preview:'enamel-cover',crop:[81,56,1018,612]},
  {button:'open-cards',start:cardsStart,preview:'cards-overview',crop:[77,0,1790,826]},
  {button:'open-poetry',start:poetryStart,preview:'gallery-poetry',crop:[1170,138,750,936]},
  {button:'open-personal',start:personalStart,preview:'gallery-personal',crop:[1257,108,663,745]}
]
const ranges=projects.map((project,i)=>{
  const end=projects[i+1]?.start ?? names.length-1
  return String(project.start+1).padStart(2,'0')+' - '+end
})
// Download the next spread during the current one. The offline build fills the
// same map with embedded art so it also works directly from the file system.
const embedded = {}
const sheets = new Map()
const two = n => String(n).padStart(2,'0')
const stock = $('stock')
const paperBrush = stock.getContext('2d')
const stops = [], spans = []
let run = 0, stockKey = '', requested = '', footer = 0
const last = names.length-1
const board = n => boards[n-3]
const assets = n => {
  if(n<3)return []
  const {haze,mobileHaze,rows}=board(n)
  const ids=new Set(rows.flatMap(row=>row.parts.map(part=>part.src)))
  for(const row of rows) for(const part of row.parts) if(part.note) ids.add(part.note.src)
  if(haze) { ids.add('momo-paper'); ids.add(haze) }
  if(mobileHaze) ids.add(mobileHaze)
  return [...ids]
}
function loadSheet(id) {
  if (sheets.has(id)) return sheets.get(id).loaded
  const img = new Image()
  const folder=id.startsWith('gallery-')?'gallery':id.startsWith('cards-')?'cards':id.startsWith('enamel-')?'enamel':id.startsWith('momo-')?'momo':'hand'
  img.src = embedded[id] || folder+'/'+id+'.webp'
  const entry = {img,ok:false}
  sheets.set(id,entry)
  entry.loaded = img.decode().then(()=>{
    entry.ok = true
    dirty = true
    wake()
    return img
  }).catch(err=>{
    sheets.delete(id)
    throw err
  })
  return entry.loaded
}
const sheet = id => sheets.get(id)?.ok ? sheets.get(id).img : null
function prepare(n) {
  return Promise.all(['dyes',...assets(n)].map(loadSheet))
}
function preload(n) {
  if (n===1) {
    for (const project of projects) if(project.preview) loadSheet(project.preview).catch(()=>{})
  }
  if (n<2 || n===requested) return
  requested=n
  const wanted = new Set(['dyes'])
  for (let j=Math.max(3,n-1);j<=Math.min(last,n+1);j++) {
    for (const id of assets(j)) wanted.add(id)
    prepare(j).catch(()=>{requested=-1})
  }
  if (sheets.size>11) {
    for (const [id,entry] of sheets) if (!wanted.has(id) && entry.ok) sheets.delete(id)
  }
}
function compose() {
  stock.width=canvas.width
  stock.height=canvas.height
  paperBrush.setTransform(pixel,0,0,pixel,0,0)
  stockKey=''
  footer = Math.max(47, h*.084)
  stops.length=spans.length=0
  for (let j=0;j<names.length;j++) {
    stops[j] = j===0 ? 0 : stops[j-1]+spans[j-1]+1.28
    spans[j] = 0
    if (j<3 || !tall) continue
    const list = board(j).narrow || mobile[j+1] || board(j).rows
    const unit=w-2*pad
    let y = 0
    for (const row of list) {
      if (!row.portion) continue
      const [x0,y0,x1,y1]=row.rect
      const side = row.parts[0].motion==='side'
      const width=unit*row.portion
      const scale=width/(side ? y1-y0 : x1-x0)
      const height=(side ? x1-x0 : y1-y0)*scale
      if (y>0) y+=row.gap*unit
      row.mobile={x:pad+(row.align||0)*(unit-width),y,width,height,scale,side}
      y+=height
    }
    const margin=Math.min(w*.10,h*.048)
    // Fit near-full panels in one stop. Preserve larger panels as scrollable spreads.
    const ratio=(h-footer-2*margin)/y
    if(ratio<1 && ratio>(board(j).narrow ? .95 : .805)){
      y*=ratio
      for(const row of list) if(row.mobile) {
        const m=row.mobile
        m.y*=ratio
        m.scale*=ratio
        m.x=pad+(m.x-pad)*ratio+(1-ratio)*(w-2*pad)/2
        m.width*=ratio
        m.height*=ratio
      }
    }
    const free=h-footer-y
    const top=Math.max(margin,free/2)
    for (const row of list) if (row.mobile) row.mobile.y+=top
    spans[j]=Math.max(0,2*margin-free)/h
  }
  run=stops[last]+spans[last]
  document.body.style.height=Math.ceil(innerHeight+h*run)+'px'
}
function locate(p) {
  let n=0
  while (n<last && p>=stops[n+1]) n++
  const pan = Math.min(spans[n], Math.max(0,p-stops[n]))
  const u = n===last ? 0 : ramp(.14,1.14,p-stops[n]-spans[n])
  return {n,u,pan,current:u<.5?n:n+1}
}
function paintPaper(ctx,n,W,H) {
  const scale=Math.max(W/1920,H/1080)
  const width=1920*scale, height=1080*scale
  const box=[(W-width)/2,(H-height)/2,width,height]
  const scene=board(n)
  if (n===2 || scene.color) {
    ctx.drawImage($(n===2?'mint':scene.color),...box)
    return
  }
  if (scene.haze) {
    ctx.drawImage(sheet('momo-paper'),...box)
    // Keep the edge lights in frame on portrait displays.
    const mobilePaper=tall && W===w
    const light=mobilePaper?[0,0,W,H]:box
    if(scene.haze==='momo-edge') {
      // The reference cover has a second blue wash behind the cyan edge.
      ctx.save()
      ctx.translate(light[0],light[1])
      ctx.scale(light[2]/1920,light[3]/1080)
      const glow=ctx.createRadialGradient(-27,678,0,-27,678,790)
      for(let j=0;j<=16;j++) {
        const d=j/16
        const a=j===16 ? 0 : .543*Math.exp(-((d*2.09)**2.254))
        glow.addColorStop(d,'rgba(68,186,252,'+a+')')
      }
      ctx.fillStyle=glow
      ctx.fillRect(0,0,1920,1080)
      ctx.restore()
    }
    ctx.save()
    ctx.globalAlpha*=scene.density ?? 1
    ctx.drawImage(sheet(mobilePaper && scene.mobileHaze || scene.haze),...light)
    ctx.restore()
    return
  }
  ctx.fillStyle='#f4f4f4'
  ctx.fillRect(0,0,W,H)
  const dye=sheet('dyes')
  function stain() {
    if(!dye)return
    const ww=tall && W===w ? W*1.14 : width
    ctx.drawImage(dye,0,216*scene.dye,384,216,(W-ww)/2,box[1],ww,height)
  }
  if (n===6 || n===7) stain()
  ctx.save()
  ctx.globalAlpha*=scene.thin ? 55/97 : 1
  ctx.drawImage($('grain'),...box)
  ctx.restore()
  if (n!==6 && n!==7) stain()
}
function background({n,u}) {
  if (n<2 || (n===2 && !u)) {
    stock.style.opacity='0'
    return
  }
  stock.style.opacity='1'
  const blend=smooth(.13,.64,u)
  const key=n+'/'+blend
  if (stockKey===key) return
  stockKey=key
  paintPaper(paperBrush,n,w,h)
  if (blend>0) {
    paperBrush.globalAlpha=blend
    if (!board(n+1).color) {
      // Composite the paper and both pigments as a single sheet during a fade.
      const layer=background.paper || (background.paper=document.createElement('canvas'))
      if (layer.width!==stock.width || layer.height!==stock.height) {
        layer.width=stock.width; layer.height=stock.height
      }
      if (background.entry!==n+1 || background.size!==w+' '+h) {
        const c=layer.getContext('2d')
        c.setTransform(pixel,0,0,pixel,0,0)
        paintPaper(c,n+1,w,h)
        background.entry=n+1
        background.size=w+' '+h
      }
      paperBrush.drawImage(layer,0,0,w,h)
    } else paintPaper(paperBrush,n+1,w,h)
    paperBrush.globalAlpha=1
  }
}
function placement(row,rect,pan,part) {
  const [x,y,X,Y]=rect
  if (!tall) {
    const maxY = ['cards-states','cards-zones'].includes(part?.src) ? 1024 : part && ['targets','sensory','objects','soft'].includes(part.src) ? 1012 : 974
    const k=Math.min(s,(h-40)/maxY)
    const top=Math.min((h-1080*k)/2,h-Math.max(39,h*.079)-maxY*k)
    return [(w-1920*k)/2+x*k,top+y*k,(X-x)*k,(Y-y)*k]
  }
  const m=row.mobile
  if (part?.place) {
    const k=m.scale*(part.size || 1)
    return [m.x+part.place[0]*m.scale,m.y+part.place[1]*m.scale-pan*h,(X-x)*k,(Y-y)*k]
  }
  if (m.side) return [m.x,m.y-pan*h,m.width,m.height]
  return [m.x+(x-row.rect[0])*m.scale,m.y+(y-row.rect[1])*m.scale-pan*h,(X-x)*m.scale,(Y-y)*m.scale]
}
// Use the port coordinates measured on the 1920px plates. The paths are
// travelling masks, not replacement strokes. The edges and terminal dots
// come from the original artwork, including the detached lower wire.
const replayLinks=$('replay-links')
const connection={start:null, elapsed:0, duration:2230}
function route(d,start,end,source) {
  const curve=document.createElementNS('http://www.w3.org/2000/svg','path')
  curve.setAttribute('d',d)
  return {curve,mask:new Path2D(d),length:curve.getTotalLength(),start,end,source}
}
const routes=[
  route('M700 424.5 H868',80,535,nodes),
  route('M868 424.5 H909.5 C922.75 424.5 933.5 413.75 933.5 400.5 V338.5 C933.5 325.25 944.25 314.5 957.5 314.5 H1157.5',535,1430,nodes),
  route('M909.5 424.5 H934.5 C947.75 424.5 958.5 435.25 958.5 448.5 V517.5 C958.5 530.75 969.25 541.5 982.5 541.5 H1217',727,1670,nodes),
  route('M868 424.5 C881.25 424.5 892 435.25 892 448.5 V641.5 C892 654.75 902.75 665.5 916 665.5 H1013',864,1880,'cards-wire')
]
function tickConnections(now,{current,n,u,pan}) {
  const row=board(current)?.network
  if (!row) {
    connection.start=null
    connection.elapsed=0
    replayLinks.hidden=true
    return false
  }
  const still=reduced.matches
  const settled=current===n ? u<.05 : u>.95
  const [x,y,W,H]=placement(row,row.rect,current===n?pan:0)
  const top=Math.max(y,0),bottom=Math.min(y+H,tall?h-footer:h)
  replayLinks.hidden=still || !settled || bottom<=top
  if (!replayLinks.hidden) place(replayLinks,[x,top,W,bottom-top])
  // A fast scroll, index jump and reverse entry all get the full drawing time.
  if (still) connection.elapsed=connection.duration
  else if (settled && connection.start===null && bottom>top) connection.start=now
  if (!still && connection.start!==null)
    connection.elapsed=Math.min(connection.duration,Math.max(0,now-connection.start))
  return !still && connection.start!==null && connection.elapsed<connection.duration
}
function replayConnections(){
  if (replayLinks.hidden || !board(page)?.network) return
  connection.start=null
  connection.elapsed=0
  dirty=true
  wake()
}
function untether(part,src) {
  // The flattened reference already has lines running into the cards.
  // Borrow the adjacent, unmarked strip of each card and its soft shadow.
  if (!part.clean) {
    const [x,y,X,Y]=part.rect
    const [a,b,A,B]=part.port
    const tile=document.createElement('canvas')
    tile.width=X-x
    tile.height=Y-y
    const c=tile.getContext('2d')
    c.drawImage(src,-x,-y)
    c.clearRect(a-x,b-y,A-a,B-b)
    c.drawImage(src,a,b-4,A-a,1,a-x,b-y,A-a,B-b)
    part.clean=tile
  }
  return part.clean
}
function drawConnections(ctx,part,rect,ms) {
  const [x,y,X,Y]=part.rect
  if (!part.buffer) {
    part.buffer=document.createElement('canvas')
    part.buffer.width=X-x
    part.buffer.height=Y-y
  }
  const mask=part.buffer.getContext('2d')
  const [left,top,width,height]=rect
  const k=width/(X-x)
  ctx.save()
  ctx.translate(left,top)
  ctx.scale(k,height/(Y-y))
  ctx.translate(-x,-y)
  const tips=[]
  for(const id of [nodes,part.src]){
    mask.setTransform(1,0,0,1,-x,-y)
    mask.globalCompositeOperation='source-over'
    mask.clearRect(x,y,X-x,Y-y)
    mask.lineWidth=10
    mask.lineCap='round'
    for(const r of routes) {
      if(r.source!==id || ms<=r.start) continue
      const f=ramp(r.start,r.end,ms)
      // Ease at the source and at the receiving ports, never at an elbow.
      const t=r===routes[0] ? f*f*(2-f) : f+f*f*(1-f)
      mask.setLineDash([r.length*t, r.length+12])
      mask.stroke(r.mask)
      const pt=r.curve.getPointAtLength(r.length*t)
      if (f===1 && r!==routes[0]) {
        mask.beginPath()
        mask.arc(pt.x,pt.y,10,0,2*Math.PI)
        mask.fill()
      }
      if (ms<r.end+350 && (f<1 || r!==routes[0])) tips.push([pt,r])
    }
    mask.globalCompositeOperation='source-in'
    mask.drawImage(sheet(id),0,0)
    ctx.drawImage(part.buffer,x,y)
  }
  for(const [pt,r] of tips) {
    const f=ramp(r.end,r.end+350,ms)
    const radius=6.4+2*f
    ctx.save()
    ctx.globalAlpha*=1-f
    ctx.shadowColor='#38bdfa'
    ctx.shadowBlur=10
    ctx.beginPath()
    ctx.arc(pt.x,pt.y,radius,0,2*Math.PI)
    ctx.fillStyle='#32b6f6'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(pt.x,pt.y,10+20*ease(f),0,2*Math.PI)
    ctx.strokeStyle='rgba(48,176,240,.6)'
    ctx.lineWidth=2
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}

// The note layer belongs to a single artwork, not to an entire slide.
// Real buttons provide keyboard focus and touch targets for the same crops.
const hotspots=$('art-notes')
const annotations={page:-1,items:[],active:null}
function selectNote(target){
  if(annotations.active===target) return
  annotations.active=target
  for (const entry of annotations.items)
    entry.control.setAttribute('aria-pressed',String(entry.part===target))
  dirty=true
  wake()
}
function resetNotes(){
  if(annotations.page<0) return
  annotations.active=null
  annotations.items=[]
  annotations.page=-1
  hotspots.replaceChildren()
  dirty=true
}
function noteControl(row,part){
  const control=document.createElement('button')
  control.type='button'
  control.setAttribute('aria-label','View note · '+part.note.label)
  control.setAttribute('aria-pressed','false')
  const [x,y,X,Y]=part.rect
  if(part.note.hit){
    const points=part.note.hit.map(([a,b])=>100*(a-x)/(X-x)+'% '+100*(b-y)/(Y-y)+'%')
    control.style.clipPath='polygon('+points.join(',')+')'
  }
  control.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse' && !e.buttons)selectNote(part)
  })
  control.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse' && annotations.active===part)selectNote(null)
  })
  control.onfocus=()=>{if(control.matches(':focus-visible'))selectNote(part)}
  control.onblur=()=>{if(annotations.active===part)selectNote(null)}
  control.onclick=e=>{
    if(e.pointerType==='mouse' && e.detail>0)selectNote(part)
    else selectNote(annotations.active===part?null:part)
  }
  hotspots.append(control)
  return {row,part,control,opacity:0}
}
function updateNotes({n,u,pan,current},dt){
  if(u>0 && u<1 || current<personalStart || !board(current)?.notes){
    resetNotes()
    return false
  }
  if(annotations.page!==current){
    resetNotes()
    annotations.page=current
    const scene=board(current)
    for(const row of (tall && scene.narrow) || scene.rows)
      for(const part of row.parts)
        if(part.note) annotations.items.push(noteControl(row,part))
  }
  const bottom=tall?h-footer:h
  hotspots.style.height=bottom+'px'
  let animate=false
  for(const entry of annotations.items){
    const {part,row,control}=entry
    const rect=placement(row,part.rect,n===current?pan:0,part)
    const off=rect[1]+rect[3]<=0 || rect[1]>=bottom
    if(off && annotations.active===part)selectNote(null)
    control.hidden=off
    if(!off) place(control,rect)
    const goal=annotations.active===part?1:0
    if(entry.opacity!==goal){
      const step=dt/(goal?235:165)
      entry.opacity=reduced.matches?goal:clamp(entry.opacity+(goal?step:-step))
      animate ||= entry.opacity!==goal
      dirty=true
    }
  }
  return animate
}
function drawVariant(ctx,part,src,rect,opacity){
  if(opacity<1)drawSlice(ctx,part,src,rect)
  if(!opacity)return
  ctx.save()
  ctx.globalAlpha*=smooth(0,1,opacity)
  drawSlice(ctx,part,sheet(part.note.src),rect)
  ctx.restore()
}
// Use source coordinates in the zoom reader, where the port can pan freely.
let noteOnPlate=null
function changePlateNote(e,toggle=false){
  if(!detail.open || !board(page)?.notes)return
  const box=plate.getBoundingClientRect()
  const px=(e.clientX-box.left)*1920/box.width,py=(e.clientY-box.top)*1080/box.height
  const hit=annotations.items.find(({part})=>{
    const [x,y,X,Y]=part.rect
    if(px<x||px>X||py<y||py>Y)return false
    if(!part.note.hit)return true
    const poly=new Path2D()
    for(const [a,b] of part.note.hit)poly.lineTo(a,b)
    return plate.getContext('2d').isPointInPath(poly,px,py)
  })?.part || null
  const next=toggle && noteOnPlate===hit ? null : hit
  if(next===noteOnPlate)return
  noteOnPlate=next
  paintPlate(page)
}

function drawSlice(ctx,piece,src,rect) {
  if(piece.port) return ctx.drawImage(untether(piece,src),...rect)
  if(piece.motion==='connect') return drawConnections(ctx,piece,rect,connection.duration)
  const [x0,y0,x1,y1]=piece.rect
  const [x,y,width,height]=rect
  if(piece.outline){
    ctx.beginPath()
    for(const [a,b] of piece.outline)
      ctx.lineTo(x+(a-x0)*width/(x1-x0),y+(b-y0)*height/(y1-y0))
    ctx.closePath()
    ctx.clip()
  }
  if(piece.inset) {
    // The yoga illustration shares its upper corners with two arrows.
    const [left,top,right]=piece.inset
    const k=width/(x1-x0), v=height/(y1-y0)
    ctx.beginPath()
    ctx.rect(x+left*k,y,width-(left+right)*k,top*v)
    ctx.rect(x,y+top*v,width,height-top*v)
    ctx.clip()
  }
  if (piece.fragments) {
    ctx.drawImage(cutMetal(piece,src),x,y,width,height)
  } else if (piece.tint) {
    // Momo's wordmark sits below the cyan wash on the design plate.
    // Tint only the letters so the wash itself can remain on the paper.
    if (!piece.tinted) {
      const tile=document.createElement('canvas')
      tile.width=x1-x0
      tile.height=y1-y0
      const layer=tile.getContext('2d')
      layer.drawImage(src,-x0,-y0)
      layer.globalCompositeOperation='source-atop'
      layer.drawImage(sheet(piece.tint),-x0,-y0)
      piece.tinted=tile
    }
    ctx.drawImage(piece.tinted,x,y,width,height)
  } else ctx.drawImage(src,x0,y0,x1-x0,y1-y0,x,y,width,height)
}
// Assemble disjoint regions once. Keeping the pixels on the same tile lets
// each piece turn around its own centre without the other pieces showing.
function cutMetal(part,src) {
  if (part.tile) return part.tile
  const [x0,y0,x1,y1]=part.rect
  const tile=document.createElement('canvas')
  tile.width=x1-x0
  tile.height=y1-y0
  const brush=tile.getContext('2d')
  for (const [x,y,X,Y] of part.fragments || [part.rect])
    brush.drawImage(src,x,y,X-x,Y-y,x-x0,y-y0,X-x,Y-y)
  part.tile=tile
  return tile
}
function polish(part,src,rect,t,canHover) {
  const [x,y,W,H]=rect
  const metal=cutMetal(part,src)
  const px=(pointer.x-x)/W, py=(pointer.y-y)/H
  const distance=Math.hypot(px-.5,py-.5)
  const over=canHover ? 1-smooth(.35,.61,distance) : 0
  const track=over ? px : mix(-.32,1.35,smooth(.12,.994,t))
  const amplitude=over || Math.sin(t*Math.PI)*.83
  g.save()
  g.translate(x+W/2,y+H/2-8*s*over)
  g.rotate((1-t)*part.angle+over*(px-.5)*.109)
  const scale=.78+.22*t+.036*over
  g.scale(scale,scale)
  if (amplitude<.002) g.drawImage(metal,-W/2,-H/2,W,H)
  else {
    // One moving reflection, confined to this object's existing alpha mask.
    const tile=polish.tile || (polish.tile=document.createElement('canvas'))
    if(tile.width<metal.width)tile.width=metal.width
    if(tile.height<metal.height)tile.height=metal.height
    const c=tile.getContext('2d')
    c.clearRect(0,0,tile.width,tile.height)
    c.drawImage(metal,0,0)
    c.save()
    c.globalCompositeOperation='source-atop'
    c.globalAlpha=amplitude*.51
    const x0=track*metal.width, y0=metal.height*(over?py:.5)
    const light=c.createLinearGradient(x0-.22*metal.width,y0-.067*metal.width,x0+.22*metal.width,y0+.067*metal.width)
    light.addColorStop(0,'rgba(255,248,211,0)')
    light.addColorStop(.38,'rgba(255,248,211,.42)')
    light.addColorStop(.5,'white')
    light.addColorStop(.58,'rgba(249,255,255,.58)')
    light.addColorStop(1,'rgba(230,255,255,0)')
    c.fillStyle=light
    c.fillRect(0,0,metal.width,metal.height)
    c.restore()
    g.drawImage(tile,0,0,metal.width,metal.height,-W/2,-H/2,W,H)
  }
  g.restore()
}
function renderPiece(piece,rect,t,exit,canHover=false) {
  if (t<=0) return
  const src=sheet(piece.src)
  if (!src) return
  const [x0,y0,x1,y1]=piece.rect
  const [x,y,width,height]=rect
  const name=piece.motion
  const k=tall?w/720:s
  const d=1-t
  const sign=exit?-1:1
  const shift = sign*d*k
  g.save()
  g.globalAlpha=t*(piece.opacity ?? 1)
  if (tall && name==='side') {
    g.translate(x,y+height+shift*42)
    g.rotate(-Math.PI/2)
    g.drawImage(src,x0,y0,x1-x0,y1-y0,0,0,height,width)
    g.restore()
    return
  }
  function clip(left,top,W,H) {
    g.beginPath()
    g.rect(left,top,W,H)
    g.clip()
  }
  if(name==='connect') {
    if(connection.elapsed>0) drawConnections(g,piece,rect,connection.elapsed)
    g.restore()
    return
  }
  if(name==='metal') {
    g.translate(shift*14,shift*92)
    polish(piece,src,rect,t,canHover)
    g.restore()
    return
  }
  if (name==='craft') {
    const dist=Math.hypot((pointer.x-x)/width-.5,(pointer.y-y)/height-.5)
    const over=canHover ? 1-smooth(.22,.56,dist) : 0
    g.translate(x+width/2,y+height/2+shift*83-over*13*s)
    g.rotate(sign*d*.075)
    const z=.84+.16*t+.055*over
    g.scale(z,z)
    g.translate(-x-width/2,-y-height/2)
  } else if (d>0) {
    if (name==='leaf') {
      const pivot=piece.angle<0?.15:.85
      g.translate(x+width*pivot,y+height*.74+shift*75)
      g.rotate(sign*d*piece.angle)
      g.scale(1-.16*d,1-.055*d)
      g.translate(-x-width*pivot,-y-height*.74)
    } else if (name==='print' || name==='sketch') {
      const visible=ease(t)
      const paper=name==='print'
      const z=paper ? 1+.12*d : 1
      if(paper) clip(x,y,width,height*visible)
      else clip(x,y+height*(1-visible),width,height*visible)
      g.translate(x+width*.5,y+height*.5)
      g.scale(z,z)
      g.translate(-x-width*.5,-y-height*.5)
    } else if (name==='number') {
      g.translate(x+width/2,y+height/2)
      g.scale(1+d*.65,1+d*.65)
      g.translate(-x-width/2,-y-height/2)
    } else if (['character','device','phone'].includes(name)) {
      const pivot=name==='phone' ? .86 : .61
      const z=1-(name==='character'?.29:.12)*d
      const tilt=name==='character' ? -.22 : name==='device'?.089:-.049
      g.translate(x+width*.5,y+height*pivot+shift*84)
      g.rotate(tilt*sign*d)
      g.scale(z,z)
      g.translate(-x-width*.5,-y-height*pivot)
    } else if (name==='assemble') {
      // The callouts and their leader lines share one plate. Expose the
      // assembly from the rear cover up without separating the labels.
      const rise=ease(t)
      clip(x,y+height*(1-rise),width,height*rise)
      g.translate(0,shift*97)
    } else if (name==='title' || name==='lift') {
      clip(x-2,y-2,width+4,height+4)
      g.translate(0,sign*d*Math.min(height,84*k))
    } else if (name==='rule' || name==='side') {
      clip(x,y,width,height*t)
    } else if (name==='trace' || name==='reveal') {
      clip(x,y,width*t,height)
      g.globalAlpha=Math.min(1,4*t)
    } else if (name==='screen' || name==='cell') {
      const z=1+(name==='cell' ? .15 : .07)*d
      const inset=height*d*(name==='cell'?.44:.5)
      clip(x,y+inset,width,height-2*inset)
      g.translate(x+width/2,y+height/2)
      g.scale(z,z)
      g.translate(-x-width/2,-y-height/2)
    } else if (name==='object') {
      const z=1-.18*d
      g.translate(x+width/2,y+height/2+shift*58)
      g.scale(z,z)
      g.translate(-x-width/2,-y-height/2)
    } else if (name==='left' || name==='right') {
      g.translate(shift*(name==='left'?-98:98),0)
    } else if (name==='text') {
      g.translate(0,shift*36)
    } else {
      g.translate(0,(name==='down'?-1:1)*shift*68)
    }
  }
  if (piece.note) {
    const entry=annotations.items.find(el=>el.part===piece)
    drawVariant(g,piece,src,rect,entry?.opacity||0)
  } else drawSlice(g,piece,src,rect)
  if (name==='device' && piece.src==='momo-cover' && d>0) {
    // Thermal paper develops from the slot down, using the original lettering.
    const u=width/(x1-x0),v=height/(y1-y0)
    const left=x+(1141-x0)*u, top=y+(752-y0)*v
    const edge=top+v*(188*smooth(.28,.99,t)-22)
    const wet=g.createLinearGradient(0,edge,0,edge+18*v)
    wet.addColorStop(0,'rgba(244,243,243,0)')
    wet.addColorStop(1,'#efeeee')
    g.fillStyle=wet
    g.fillRect(left,top,417*u,145*v)
  }
  if (name==='trace' && t>.1 && t<.999 && !exit) {
    g.fillStyle='rgba(3,154,228,.72)'
    g.fillRect(x+width*t-2,y,2,height)
  }
  g.restore()
}
function composeBoard(n,u,exit,pan,neighbor) {
  const current=board(n)
  const common = !tall && neighbor>=3 && neighbor<=last ?
    new Set(board(neighbor).rows.flatMap(r=>r.parts.map(p=>p.shared)).filter(Boolean)) : new Set()
  g.save()
  if (tall) {
    g.beginPath()
    g.rect(0,0,w,h-footer)
    g.clip()
  }
  const settled=exit ? u===0 : u===1
  const canHover=settled && pointer.live && !pointer.down && !tall && !reduced.matches
  for(const row of (tall && (current.narrow || mobile[n+1])) || current.rows) {
    if (tall && !row.portion) continue
    for (const p of row.parts) {
      const fixed = p.shared && common.has(p.shared)
      if (fixed && !exit) continue
      const rect=placement(row,p.rect,pan,p)
      if (rect[1]>h+100 || rect[1]+rect[3]<-100) continue
      let f=1
      if (!fixed) {
        const start = .206+p.cue
        const lag=.13*(1-Math.min(1,p.cue/.4))
        f=exit ? 1-smooth(.012+lag,.33+lag,u) : smooth(start,start+(p.motion==='title' ? .253 : .357),u)
      }
      // Transform the original artwork in place. No image survives a page turn.
      if(canHover && (p.motion==='phone' || row.hover==='avatar' && p.motion==='character')) {
        const [x,y,W,H]=rect
        const [rx,ry,rw,rh]=row.hover==='avatar'?placement(row,row.rect,pan):rect
        const d=Math.hypot((pointer.x-rx)/rw-.5, (pointer.y-ry)/rh-.5)
        const lift=1-smooth(.26,.57,d)
        if(lift) {
          g.save()
          g.translate(x+W*.5,y+H*.55-lift*7*s)
          g.rotate(lift*(row.hover==='avatar'?-.09:.045)*(2*(pointer.x-rx)/rw-1))
          g.scale(1+.068*lift,1+.068*lift)
          g.translate(-x-W*.5,-y-H*.55)
          renderPiece(p,rect,f,exit)
          g.restore()
          continue
        }
      }
      renderPiece(p,rect,f,exit,canHover)
    }
  }
  // Draw overlays only on the fully visible board, using that board's own artwork.
  if (canHover) {
    for (const row of current.rows) if (row.hover) drawHover(row,pan)
  }
  g.restore()
}
function drawHover(row,pan) {
  if (row.hover==='loupe') {
    const photo=row.parts[0],src=sheet(photo.src)
    const [x,y,W,H]=placement(row,photo.rect,pan,photo)
    const px=pointer.x,py=pointer.y
    const edge=Math.min(px-x,x+W-px,py-y,y+H-py)
    if(!src || edge<=0)return
    const radius=Math.min(W*.14,H*.221)*smooth(0,52*s,edge)
    if(radius<1)return
    const [left,top,right,bottom]=photo.rect
    const factor=1.96
    g.save()
    g.beginPath()
    g.rect(x,y,W,H)
    g.clip()
    g.beginPath()
    g.arc(px,py,radius,0,Math.PI*2)
    g.clip()
    g.drawImage(src,left,top,right-left,bottom-top,px-(px-x)*factor,py-(py-y)*factor,W*factor,H*factor)
    g.strokeStyle='rgba(255,255,255,.92)'
    g.lineWidth=Math.max(2,3*s)
    g.stroke()
    g.restore()
    return
  }
  if (row.hover==='time') {
    // Both curves use the same time axis.
    const [x,y,W,H]=placement(row,row.rect,pan)
    const px=pointer.x, py=pointer.y
    if (px>x+.075*W && px<x+.95*W && py>y && py<y+H) {
      for (const d of [.115,.635]) line(px,y+H*d,px,y+H*(d+.31),'#0856bf',1,.75)
    }
  }
  if (row.hover==='magnify') {
    for (const cell of row.parts) {
      const [x,y,W,H]=placement(row,cell.rect,pan,cell)
      if(pointer.x<x || pointer.y<y || pointer.x>x+W || pointer.y>y+H)continue
      const factor=1.48
      const [X,Y]=[x-(factor-1)*W/2,y-(factor-1)*H/2]
      g.save()
      g.fillStyle='white'
      g.shadowColor='rgba(16,54,93,.27)'
      g.shadowBlur=22*s
      g.fillRect(X-2,Y-2,W*factor+4,H*factor+4)
      g.restore()
      renderPiece(cell,[X,Y,W*factor,H*factor],1,false)
      break
    }
  }
  if (row.hover==='compare') {
    // Match the two shots that occupy the same column. Ignore labels and diagrams.
    const photos=row.parts.filter(part=>part.motion==='down' || part.motion==='up')
    const cells=photos.map(part=>placement(row,part.rect,pan,part))
    const hit=cells.find(([x,y,W,H])=>
      pointer.x>=x && pointer.x<x+W && pointer.y>=y && pointer.y<y+H)
    if (!hit) return
    for (const [x,y,W,H] of cells) {
      if (x===hit[0]) line(x+4,y+H+1,x+W-4,y+H+1,'#1179d6',2,.95)
    }
  }
}

const info = [$('cover-info'), $('bio-info'), $('hand-info')]

function place(el, rect) {
  const [x, y, width, height] = rect
  Object.assign(el.style, { left: x+'px', top: y+'px', width: width+'px', height: height+'px' })
}
function measure() {
  resetNotes()
  const old = run ? locate(position) : null
  const previous = old ? (position-stops[old.n]) / (spans[old.n]+1.28) : 0
  w = stage.clientWidth
  h = stage.clientHeight
  pixel = Math.min(2.5, devicePixelRatio || 1, Math.sqrt(5000000 / (w*h)))
  canvas.width = Math.round(w*pixel)
  canvas.height = Math.round(h*pixel)
  g.setTransform(pixel, 0, 0, pixel, 0, 0)
  g.imageSmoothingQuality = 'high'
  ink.width = Math.ceil(w/3.5)
  ink.height = Math.ceil(h/3.5)
  brush.setTransform(ink.width/w, 0, 0, ink.height/h, 0, 0)
  s = Math.min(w/1920, h/1080)
  dx = (w-1920*s)/2
  dy = (h-1080*s)/2
  tall = w/h < 1.06
  pad = tall ? w*.055 : dx + 109*s
  stage.style.setProperty('--pad', pad+'px')
  stage.style.setProperty('--nav-y', Math.max(23, h*.05)+'px')
  const R = (x, y, width, height) => [dx+s*x, dy+s*y, s*width, s*height]
  // Move the entire transparent sheet. Cropping the bloom before moving it
  // would expose a hard, vertical edge on narrow screens.
  const sheet = Math.max(w/1920,h/1080)
  place($('bloom'), [(w-1920*sheet)/2, (h-1080*sheet)/2, 1920*sheet, 1080*sheet])
  const usable = w - 2*pad
  if (tall) {
    // Recompose for portrait screens, keeping the lettering from the supplied plates.
    const top = .057*h
    const size = Math.min(.38*w, h*.197)
    const type = Math.min((usable-size-.045*w)/520, .93*size/292)
    const indexTop = top + size + .062*h
    const indexHeight = .737*h - indexTop
    const row = indexHeight / 6
    const rowScale = Math.min(usable/1040, row/85)
    const roleStacked = h/w > 1.48
    const ph = Math.min(.85*w, h*(roleStacked ? .397 : .416))
    layout = {
      photo: [pad, top, size, size], hand: [0, 0, w, ph],
      name: [w-pad-520*type, top+size/2-125*type, type],
      index: [pad, indexTop, rowScale, row],
      heading: [pad, ph+.104*w, usable/1125],
      roleStacked, intro: .756*h, usable
    }
    const [, ny] = layout.name
    place($('school'),[w-pad-520*type, ny+74*type, 520*type, 40*type])
    place($('mail'),[w-pad-520*type, ny+114*type, 520*type, 40*type])
    projects.forEach(({button},i)=>place($(button),[pad,indexTop+row*(i-.12),usable,row*.91]))
  } else {
    layout = {
      photo: R(...portrait), hand: [dx+108*s, 0, 1156*s, dy+745*s],
      name: [dx+129*s, dy+109*s, s],
      index: [dx+700*s, dy+106*s, s, 116*s],
      heading: [dx+108*s, dy+833*s, s], usable
    }
    place($('school'), R(315, 189, 337, 35))
    place($('mail'), R(380, 224, 272, 36))
    projects.forEach(({button},i)=>place($(button),R(700,90+i*116,1060,105)))
  }
  compose()
  travel = Math.max(1, document.documentElement.scrollHeight-innerHeight)
  if (old) window.scrollTo(0,travel*(stops[old.n]+previous*(spans[old.n]+1.28))/run)
  aim = clamp(scrollY/travel)*run
  position = aim
  dirty = true
  wake()
}

function part(id, source, target, alpha = 1) {
  if (alpha <= .001 || target[2] <= 0 || target[3] <= 0) return
  g.globalAlpha = clamp(alpha)
  g.drawImage($(id), ...source, ...target)
  g.globalAlpha = 1
}
function line(x, y, x2, y2, color, width, alpha=1) {
  g.strokeStyle = color
  g.lineWidth = Math.max(1/pixel, width)
  g.globalAlpha = clamp(alpha)
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(x2, y2)
  g.stroke()
  g.globalAlpha = 1
}
// Anchor a cropped photo inside a moving aperture. Never stretch the subject.
function photograph(id, source, rect, zoom, alpha) {
  if (alpha < .001) return
  const [x, y, width, height] = source
  const ratio = rect[2]/rect[3]
  const sw = Math.min(width, height*ratio)/zoom
  const sh = sw/ratio
  const fx = id==='hand' && magnify>0 ? clamp((pointer.x-rect[0])/rect[2]) : .5+.32*pointer.fx
  const fy = id==='hand' && magnify>0 ? clamp((pointer.y-rect[1])/rect[3]) : .5+.32*pointer.fy
  part(id, [x+(width-sw)*fx, y+(height-sh)*fy, sw, sh], rect, alpha)
}

function cover(a, intro) {
  if (a >= .555) return
  const u = tall ? (w-2*pad)/851 : s
  const base = h - Math.max(h*.102, 47)
  const meta = tall ? Math.min(w/990, h/1190) : s
  const labelY = (tall ? .063 : .076)*h
  const head = smooth(.012,.35,a)
  const opening = ease(intro*1.6)
  const y = labelY - head*.055*h + (1-opening)*12
  const fade = (1-head)*(.38+.62*opening)
  part('title', [109,80,206,25], [pad,y,206*meta,25*meta],fade)
  part('title', [1645,80,167,25], [w-pad-167*meta,y,167*meta,25*meta],fade)
  const genre = tall ? u*1.055 : u
  const label = smooth(.0,.143,a)
  const baseline = base - (tall ? 253*u : 0)
  part('title', [108,622,438,44], [pad,baseline-347*u-label*169*u,438*genre,44*genre], (1-label)*opening)
  for (let i=0; i<9; i++) {
    const second = tall && i>=4
    const left = letters[i], width = letters[i+1]-left
    const x = pad + (left-(second ? 946 : 109))*u
    const rise = ease((intro-.043*i)/.63)
    const peel = smooth(.038*i, .245+.038*i, a)
    if (peel >= 1) continue
    const y0 = (second ? base : baseline) - 270*u
    const dist = Math.hypot((x+width*u/2-pointer.x)/(u*210), (y0+116*u-pointer.y)/(u*150))
    const lift = pointer.live && !reduced.matches ? Math.exp(-dist*dist)*13*u : 0
    const ox = x + width*u/2, oy = y0 + 238*u
    g.save()
    g.beginPath()
    g.rect(x-1, second ? y0-16*u : y0-410*u, width*u+2, (second ? 261 : 655)*u)
    g.clip()
    g.translate(ox, oy - peel*(186+i*10)*u - lift + (1-rise)*242*u)
    g.scale(1-.17*peel, 1+.17*peel)
    part('title',[left,699,width,244],[-width*u/2,-238*u,width*u,244*u], (1-peel)*(.3+.7*rise))
    g.restore()
  }
  const length = ease(intro*1.14) * (1-smooth(.09,.47,a))
  line(pad,base,pad+(w-2*pad)*length,base,'#131622',.82*u,.61*length)
}

function identity(a,b) {
  const [x,y,t] = layout.name
  const [px,py,size] = layout.photo
  const fields = [[105,76],[193,31],[226,31],[266,35],[302,26],[332,25]]
  fields.forEach(([sy,height],i) => {
    const enter = smooth(.286+i*.025,.554+i*.025,a)
    const leave = smooth(.02+i*.015,.24+i*.015,b)
    if (tall && i>0) {
      const field = [$('school').textContent,$('mail').textContent,'Tsinghua University','B.Eng.','2023–2027'][i-1]
      const fs = i===3 ? 36 : 32
      g.globalAlpha = enter*(1-leave)
      g.font = '500 '+(fs*t)+'px Arial, sans-serif'
      g.textAlign = 'right'
      g.fillStyle = i===3 ? '#ffffff' : '#123955'
      g.fillText(field,x+520*t,y+([107,146,197,237,276][i-1]+(1-enter)*52-leave*82)*t,518*t)
      g.globalAlpha = 1
      g.textAlign = 'left'
      return
    }
    const left = 129
    const scale = t
    const X = x+520*t-(649-left)*scale
    const Y = y+(sy-109)*t + (1-enter)*52*t - leave*82*t
    part('profile',[left,sy,649-left,height],[X,Y,(649-left)*scale,height*scale],enter*(1-leave))
  })
  const caption = smooth(.64,.91,a)*(1-smooth(.024,.25,b))
  const cs = tall ? size/350 : s
  part('profile',[311,905,342,33],[px+size-(tall ? 346 : 338)*cs,py+size+(tall ? 6 : 12)*cs+18*cs*(1-caption),342*cs,33*cs],caption)
  if (!tall) {
    const rule = smooth(.395,.755,a)*(1-smooth(.046,.286,b))
    line(dx+677*s,dy+109*s,dx+677*s,dy+(109+824*rule)*s,'white',1.45*s,rule*.9)
  }
}
function mobileStatement(t) {
  if (t<=0) return
  const width = w-2*pad, available = h*.928-layout.intro
  let size = Math.min(w*.034,h*.0188,22), lines
  do {
    lines = [[]]
    let used = 0
    for (const node of $('statement').childNodes) {
      const weight = node.nodeName === 'STRONG' ? 700 : 500
      const font = weight+' '+size+'px Arial, sans-serif'
      g.font = font
      for (const word of node.textContent.trim().split(/\s+/)) {
        const measured = g.measureText(word+' ').width
        if (measured+used > width) { lines.push([]); used = 0 }
        lines[lines.length-1].push([word,used,font])
        used += measured
      }
    }
    if (size*1.31*lines.length <= available || size <= 9) break
    size -= .35
  } while (true)
  g.fillStyle = '#fff'
  g.globalAlpha = t
  lines.forEach((row,i) => row.forEach(([word,x,font]) => {
    g.font = font
    g.fillText(word,pad+x,layout.intro+size*(1+i*1.31)+(1-t)*12)
  }))
  g.globalAlpha = 1
}
function index(a,b) {
  const [ix,iy,k,interval] = layout.index
  for (let i=0; i<6; i++) {
    const start = .365+i*.065
    const enter = smooth(start,start+.232,a)
    const out = smooth(.02+.019*(5-i),.252+.019*(5-i),b)
    const y = iy+i*interval+(1-enter)*.35*interval-out*.49*interval
    const sy = 106+i*116
    const dx = (1-enter)*99*k + out*119*k
    if (tall) {
      // Use the accessible index as the source for small mobile labels.
      const unit = Math.min(layout.usable/345, interval/49)
      const num = String(i+1).padStart(2,'0')
      const left = ix + dx + 27*unit + (i===highlighted ? focus*5*unit : 0)
      const room = layout.usable - (ranges[i]?94:79)*unit
      const size = 14.2*unit
      const desc = 11*unit
      g.font = '500 '+size+'px Arial, sans-serif'
      g.globalAlpha = enter*(1-out)
      g.fillStyle = '#fff'
      g.fillText(chapters[i][0],left,y+size,room)
      g.font = '500 '+(11.5*unit)+'px monospace'
      g.fillText(num,ix+dx*.42,y+size*.94)
      if(ranges[i]) g.fillText(ranges[i].replaceAll(' ',''),w-pad-49*unit+dx*.36,y+size*.94)
      g.font = '400 '+desc+'px Arial, sans-serif'
      g.fillStyle = '#123955'
      g.globalAlpha = smooth(start+.055,start+.25,a)*(1-out)
      g.fillText(chapters[i][1],left,y+size+desc*1.36,room+34*unit)
      g.globalAlpha = 1
      continue
    }
    if (i===highlighted && focus>0) {
      line(ix,y+(.666*interval),ix+989*k*focus,y+.666*interval,'white',.9*k,.83*focus*(1-out))
    }
    const offset = i===highlighted ? focus*13*k : 0
    const fade = enter*(1-out)
    part('profile',[700,sy,60,72],[ix+dx*.42,y,60*k,72*k],fade)
    const tx = ix+126*k
    const title = smooth(start+.025,start+.245,a)
    const sub = smooth(start+.068,start+.279,a)
    part('profile',[826,sy,748,41],[tx+dx+offset,y,748*k,41*k],title*(1-out))
    part('profile',[826,sy+41,748,31],[tx+dx*1.2+offset,y+41*k,748*k,31*k],sub*(1-out))
    if (ranges[i]) {
      g.save()
      g.globalAlpha=fade
      g.fillStyle='#fff'
      g.font=(24*k)+'px Arial, sans-serif'
      g.fillText(ranges[i],ix+918*k+dx*.36,y+26*k)
      g.restore()
    }
  }
  if (tall) {
    mobileStatement(smooth(.747,.996,a)*(1-smooth(0,.185,b)))
    return
  }
  for (let i=0; i<4; i++) {
    const f = smooth(.729+i*.03,.899+i*.03,a)*(1-smooth(i*.011,.21+i*.01,b))
    part('profile',[700,804+33*i,1057,33],[dx+700*s,dy+(804+33*i+43*(1-f))*s,1057*s,33*s],f)
  }
}

// One aperture connects the portrait to the hand. Its top edge leads the bottom
// edge, while the two photographs exchange at different rates inside the frame.
function sharedPhoto(a,b) {
  const develop = smooth(.292,.706,a)
  if (!develop) return
  const dest = layout.photo
  const [x,y,size] = dest
  const open = smooth(.122,.754,b)
  const top = smooth(.108,.68,b)
  const aperture = blendRect(dest,layout.hand,open)
  aperture[1] = mix(y,layout.hand[1],top)
  aperture[3] = mix(y+size,layout.hand[1]+layout.hand[3],open)-aperture[1]
  const project=projects[highlighted]
  const product=project.preview && b<.095 && sheet(project.preview)
  const swap=Math.max(highlighted===0 || product ? focus : 0,smooth(.172,.458,b))
  const reveal = size*(1-develop)*.5
  g.save()
  g.beginPath()
  g.rect(aperture[0]+reveal*.52,aperture[1]+reveal,aperture[2]-reveal*1.04,aperture[3]-reveal*2)
  g.clip()
  if (swap < 1) photograph('profile',portrait,aperture,1+.225*(1-develop)+.12*swap,develop)
  if (swap>0 && product) {
    g.save()
    g.globalAlpha=swap
    g.fillStyle='#eef1f4'
    g.fillRect(...aperture)
    const [, ,width,height]=project.crop
    const k=size/(Math.max(width,height)+50)
    g.drawImage(product,...project.crop,x+(size-width*k)*.5,y+(size-height*k)*.5,width*k,height*k)
    g.restore()
  } else if(swap>0) photograph('hand',robot,aperture,1+.18*(1-open)+.36*magnify,swap)
  // Blue on white paper turns into a cyan highlight on the photographic emulsion.
  if (drops.length) {
    g.globalCompositeOperation = 'screen'
    const t = performance.now()
    for (const d of drops) {
      const remaining = clamp(1-(t-d.time)/1010)
      if (!remaining) continue
      const r = d.r*(1.4-remaining*.5)
      g.globalAlpha = remaining*remaining*.096
      g.drawImage(stamps[d.color],d.x-r,d.y-r,2*r,2*r)
    }
  }
  g.restore()
}
function handTitle(b) {
  const [tx,ty,k] = layout.heading
  const n = smooth(.322,.732,b)
  const scale = tall ? w*.00057 : s
  const x = tall ? pad : dx+122*s
  const y = tall ? layout.hand[3]-.124*w : dy+517*s
  const from = [layout.index[0],layout.index[1],44*layout.index[2],38*layout.index[2]]
  const to = [x-7*scale,y-7*scale,322*scale,300*scale]
  part('project',[115,510,322,300],blendRect(from,to,n),n)
  for (let i=0; i<12; i++) {
    const q = smooth(.428+i*.022,.722+i*.022,b)
    if (!q) continue
    const l = words[i], width = words[i+1]-l
    const offset = (1-q)*12*(i-4)
    part('project',[l,833,width,122],[tx+(l-108+offset)*k,ty+(1-q)*102*k,width*k,122*k],q)
  }
  const rule = smooth(.617,.971,b)
  line(tx,ty+138*k,tx+(tall ? 1125 : 1016)*k*rule,ty+138*k,'white',k,.94*rule)
}
function handDetails(b) {
  const [hx,hy,hk] = layout.heading
  const top = hy+138*hk
  const stacked = layout.roleStacked
  const space = h*.921-top
  const u = tall ? Math.min(layout.usable/(stacked ? 589 : 820),space/(stacked ? 574 : 325)) : s
  const sub = tall ? Math.min(1.05*u,layout.usable/(stacked ? 490 : 820)) : s
  const roleX = tall ? pad : dx+1300*s
  const roleY = tall ? top+.108*space : dy+113*s
  const timeX = tall ? (stacked ? pad : pad+layout.usable*.56) : dx+1300*s
  const timeY = tall ? (stacked ? top+.643*space : roleY+3*u) : dy+558*s
  for (let i=0; i<6; i++) {
    const enter = smooth(.49+i*.035,.746+i*.035,b)
    part('project',[1300,113+48*i,397,34],[roleX+57*u*(1-enter),roleY+48*i*u,397*u,34*u],enter)
  }
  for (let i=0; i<4; i++) {
    const enter = smooth(.664+i*.035,.893+i*.035,b)
    const gap = i ? 62+48*(i-1) : 0
    part('project',[1300,558+gap,320,36],[timeX,timeY+gap*sub+(1-enter)*52*sub,320*sub,36*sub],enter)
  }
}

// A soft, low-resolution pigment buffer sits behind the original type.
// Dabs diffuse and dry independently of the cursor and the scrolling timeline.
const drops = [], stamps = []
function pigments() {
  for (const [red,green,blue] of [[11,137,255],[26,210,239],[27,93,255],[20,232,218]]) {
    const d = document.createElement('canvas')
    d.width = d.height = 144
    const c = d.getContext('2d')
    const gradient = c.createRadialGradient(72,72,0,72,72,72)
    for (const [r,opacity] of [[0,1],[.14,.91],[.32,.62],[.55,.25],[.8,.044],[1,0]]) {
      gradient.addColorStop(r,'rgba('+[red,green,blue,opacity].join(',')+')')
    }
    c.fillStyle = gradient
    c.fillRect(0,0,144,144)
    stamps.push(d)
  }
}
function deposit(x,y,time,strength,phase) {
  const size = Math.min(196, Math.max(70, Math.min(w,h)*.168))
  const r = size*(.91+.18*Math.cos(phase*1.3))*strength
  drops.push({x,y,time,r,angle:phase*.73,color:Math.sin(phase*1.32)>-.1 ? 0 : 1, strength})
  if (drops.length > 130) drops.shift()
}
function drawInk(now, a, b) {
  brush.clearRect(0,0,w,h)
  if (reduced.matches) return
  const scale = Math.max(w/1920,h/1080)
  if (a>0 && a<.82) {
    // Bleed from the same asymmetrical patch as the cover, with two shifted edges.
    const swell = smooth(0,.82,a)
    const density = Math.sin(swell*Math.PI)
    for (let i=0; i<2; ++i) {
      const r = scale*(1+swell*(i ? 2.8 : 4.9))
      brush.globalAlpha = density*(i ? .54 : .87)
      brush.drawImage($('bloom'),w*(i ? .6 : .42)-880*r,h*(i ? .44 : .57)-535*r,1920*r,1080*r)
    }
  }
  if (b>0 && b<.85) {
    const r = Math.max(w,h)*(.22+1.1*b)
    brush.globalAlpha = .34*Math.sin(b*Math.PI/.85)
    brush.drawImage(stamps[3],w*.25-r,h*.49-r,r*2,r*2)
  }
  if (pointer.down && now - pointer.time > 34) {
    deposit(pointer.x,pointer.y,now,1.3,now/180)
    pointer.time = now
  }
  while (drops.length && now-drops[0].time>1550) drops.shift()
  const tint = page>2 ? .54 : 1-.46*smooth(.16,.68,a)
  for (const d of drops) {
    const age = clamp((now-d.time)/1550)
    const r = d.r*(.72+age*1.15)
    const x = d.x+Math.cos(d.angle)*age*r*.28, y = d.y-age*r*.3
    const power = .173*tint*(1-age)**2.1*d.strength
    brush.globalAlpha = power
    brush.drawImage(stamps[d.color],x-r,y-r,2*r,2*r)
    brush.globalAlpha = power*.65
    brush.drawImage(stamps[d.color+2],x-r*(.45+.22*Math.sin(d.angle)),y-r*.61,r*1.2,r*1.32)
  }
  brush.globalAlpha = 1
}
function wash(a,b,intro,now) {
  const spread = smooth(0,.685,a)
  const dye = smooth(.11,.737,a)
  const mint = smooth(.073,.816,b)
  const unit = Math.max(w/1920,h/1080)
  const pulse = reduced.matches ? 0 : Math.sin(now*.00105)*.044
  const zoom = (tall ? .82 : 1)*(.66+.34*ease(intro)+pulse+2.42*spread)
  const X = tall ? unit*76 : 0
  const rx = pointer.fx*unit*199 + X, ry = pointer.fy*unit*131 - (tall ? h*.112 : 0)
  $('bloom').style.transform = 'translate3d('+rx+'px,'+ry+'px,0) scale('+zoom+','+(zoom-pulse*.88)+')'
  $('bloom').style.opacity = (1-dye)*(.54+.46*ease(intro))
  $('blue').style.opacity = dye
  $('mint').style.opacity = mint
  stage.style.color = dye>.57 ? '#11334e' : '#13151c'
}
const indexDialog=$('contents'), detail=$('detail'), port=$('zoom-port'), plate=$('plate')
let zoom=1, drag=null
function label(n) {
  if (n===page) return
  page=n
  pager.forEach((button,i)=>{
    if (i===n) button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  })
  info.forEach((el,i)=>{el.hidden=i!==n})
  document.querySelector('output').value=two(n+1)
  $('steps').setAttribute('aria-label','Open index. '+two(n+1)+' / '+names.length+' · '+names[n])
  $('back').disabled=n===0
  $('forward').disabled=n===last
  $('advance').classList.toggle('replay', n===last)
  $('advance').querySelector('span').textContent=n===last?'Replay':n?'Next':'Scroll'
  $('advance').setAttribute('aria-label',n===last?'Replay from cover':'Go to '+names[n+1])
  $('enlarge').hidden=n<3
  preload(n)
}
function paintPlate(n) {
  const c=plate.getContext('2d')
  paintPaper(c,n,1920,1080)
  if (n<momoStart) {
    for (const id of assets(n)) c.drawImage(sheet(id),0,0)
  } else for(const row of board(n).rows) for(const part of row.parts) {
    const [x,y,X,Y]=part.rect
    c.save()
    c.globalAlpha=part.opacity ?? 1
    drawVariant(c,part,sheet(part.src),[x,y,X-x,Y-y],part===noteOnPlate?1:0)
    c.restore()
  }
}
function inspect() {
  const n=page
  if (n<3) return
  cancelNavigation()
  release()
  noteOnPlate=annotations.active
  $('detail-title').textContent=names[n]
  detail.showModal()
  const c=plate.getContext('2d')
  c.clearRect(0,0,1920,1080)
  prepare(n).then(()=>{
    if (!detail.open || n!==page) return
    paintPlate(n)
    const fit=Math.min(port.clientWidth,port.clientHeight*16/9)
    zoom=Math.min(3,Math.max(1.45,1420/fit))
    resizeDetail(zoom,.5,.5)
    port.focus({preventScroll:true})
  })
}
function resizeDetail(level,cx,cy) {
  const nx=cx??(port.scrollLeft+port.clientWidth*.5)/port.scrollWidth
  const ny=cy??(port.scrollTop+port.clientHeight*.5)/port.scrollHeight
  const fit=Math.min(port.clientWidth,port.clientHeight*16/9)
  zoom=Math.max(1,Math.min(7,level))
  plate.style.width=Math.round(fit*zoom)+'px'
  port.scrollLeft=nx*port.scrollWidth-port.clientWidth*.5
  port.scrollTop=ny*port.scrollHeight-port.clientHeight*.5
  $('smaller').disabled=zoom<=1
  $('bigger').disabled=zoom>=7
}
function showIndex() {
  cancelNavigation()
  release()
  indexDialog.showModal()
  pager[page].focus({preventScroll:true})
  pager[page].scrollIntoView({block:'center'})
}
function controls() {
  names.forEach((title,i)=>{
    const button=document.createElement('button')
    const num=document.createElement('span')
    num.textContent=two(i+1)
    button.append(num,title)
    button.dataset.step=i
    button.addEventListener('click',()=>{indexDialog.close();gotoPage(i,true)})
    $('links').append(button)
    pager.push(button)
  })
  $('total').textContent=two(names.length)
  $('back').onclick=()=>gotoPage(page-1)
  $('forward').onclick=()=>gotoPage(page+1)
  $('advance').onclick=()=>{
    if (spans[page]>.06 && position<stops[page]+spans[page]-.05) {
      cancelNavigation()
      return scrollTo({top:Math.min(position+.81,stops[page]+spans[page])/run*travel,behavior:reduced.matches?'instant':'smooth'})
    }
    gotoPage((page+1)%names.length)
  }
  replayLinks.onclick=replayConnections
  stage.addEventListener('pointerdown',e=>{
    if(e.target===stage)selectNote(null)
  },{passive:true})
  plate.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse' && !e.buttons)changePlateNote(e)
  })
  plate.addEventListener('click',e=>{
    if(e.pointerType!=='mouse')changePlateNote(e,true)
  })
  $('steps').onclick=showIndex
  $('enlarge').onclick=inspect
  $('smaller').onclick=()=>resizeDetail(zoom/1.35)
  $('bigger').onclick=()=>resizeDetail(zoom*1.35)
  $('fit').onclick=()=>resizeDetail(1)
  for(const dialog of [detail,indexDialog]) {
    dialog.querySelector('.close').onclick=()=>dialog.close()
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
    dialog.addEventListener('close',()=>release())
  }
  port.addEventListener('dblclick',e=>{
    const rect=plate.getBoundingClientRect()
    resizeDetail(zoom>2?1:2.6,(e.clientX-rect.x)/rect.width,(e.clientY-rect.y)/rect.height)
  })
  port.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse')return
    drag=[e.clientX+port.scrollLeft,e.clientY+port.scrollTop]
    port.setPointerCapture(e.pointerId)
  })
  port.addEventListener('pointermove',e=>{
    if(!drag)return
    port.scrollLeft=drag[0]-e.clientX
    port.scrollTop=drag[1]-e.clientY
  })
  port.addEventListener('lostpointercapture',()=>{drag=null})
  addEventListener('resize',()=>{if(detail.open)resizeDetail(zoom)})
}

function draw(now) {
  frame = 0
  const dt = lastTime===undefined ? 16 : Math.min(100,now-lastTime)
  lastTime = now
  const still = reduced.matches
  const t = 1-Math.exp(-dt/91)
  if (still || Math.abs(aim-position)<.00015) position = aim
  else position = mix(position,aim,t)
  const state=locate(position)
  if (still) state.u=state.u>=.5?1:0
  const p=still && position<2.56 ? stops[state.current] : position
  const a = ramp(.012,1.085,p), b = ramp(1.47,2.50,p)
  const intro = still ? 1 : clamp((now-introStart)/1120)
  const q=position<2.56 ? (p<.635 ? 0 : p<1.987 ? 1 : 2) : state.current
  const {n,u,pan}=state
  label(q)
  if(spans[q]>.06){
    const more=position<stops[q]+spans[q]-.05
    $('advance').querySelector('span').textContent=more?'Scroll':q===last?'Replay':'Next'
    $('advance').classList.toggle('replay',!more && q===last)
    $('advance').setAttribute('aria-label',more?'Continue reading':q===last?'Replay from cover':'Go to '+names[q+1])
  }
  $('meter').firstElementChild.style.transform='scaleX('+((1+(last*position/run))/names.length)+')'
  const needed = [n,...(u>0?[n+1]:[])].filter(i=>i>2)
  const waiting = needed.some(i=>assets(i).some(id=>!sheet(id)))
  stage.classList.toggle('waiting',waiting)
  if (waiting) {
    replayLinks.hidden=true
    resetNotes()
    if (position!==aim) wake()
    return
  }
  const drawingLinks=tickConnections(now,state)
  const changingNotes=updateNotes(state,dt)
  const active = q===1 && a>.81 && b<.095
  $('bio-info').inert = !active
  $('bio-info').style.visibility = active ? 'visible' : 'hidden'
  if (b>.46 || (aim+0.02<position && b<.35 && !navigation)) peek = false
  if (highlighted===0 && hovering && focus>.04 && b>.025 && aim>position) peek = true
  const hoverTarget = !still && ((active && hovering) || peek) ? 1 : 0
  const [hx,hy,hw,hh] = layout.hand
  const pressing = pointer.down && q===2 && b>.96 && !still && pointer.x>=hx && pointer.x<=hx+hw && pointer.y>=hy && pointer.y<=hy+hh
  const zoomTarget = pressing ? 1 : 0
  magnify = Math.abs(magnify-zoomTarget)<.002 ? zoomTarget : mix(magnify,zoomTarget,1-Math.exp(-dt/142))
  focus = Math.abs(focus-hoverTarget)<.002 ? hoverTarget : mix(focus,hoverTarget,1-Math.exp(-dt/114))
  const fx = pointer.live && !still ? (pointer.x/w-.5)*2 : 0
  const fy = pointer.live && !still ? (pointer.y/h-.5)*2 : 0
  pointer.fx = mix(pointer.fx, fx, 1-Math.exp(-dt/205))
  pointer.fy = mix(pointer.fy, fy, 1-Math.exp(-dt/205))
  wash(a,b,intro,now)
  background(state)
  drawInk(now,a,b)
  if (dirty || drawingLinks || p!==lastPaint || intro<1 || focus!==lastFocus || (drops.length && a>.29) || magnify!==previousZoom) {
    g.clearRect(0,0,w,h)
    if (a<1) cover(a,intro)
    if (a>.29 && b<.37) {
      identity(a,b)
      index(a,b)
    }
    if (n<3 && a>.3) {
      const out=n===2 ? smooth(.005,.424,u) : 0
      if(out<1){
        g.save()
        g.translate(w*.5,h*.45)
        g.scale(1-.12*out,1-.12*out)
        g.translate(-w*.5,-h*(.45+.127*out))
        sharedPhoto(a,b)
        if (b>.31) {
          handTitle(b)
          handDetails(b)
        }
        g.restore()
        if(out) {
          g.save()
          g.globalCompositeOperation='destination-out'
          g.fillStyle='rgba(0,0,0,'+out+')'
          g.fillRect(0,0,w,h)
          g.restore()
        }
      }
    }
    if(chapterEntry && (n!==chapterEntry.n || u>0 || pan>.03 || still)) chapterEntry=null
    if(chapterEntry) {
      // Start only once the destination has decoded, even on a slow connection.
      chapterEntry.start ??= now
      const fraction=ramp(0,1040,now-chapterEntry.start)
      composeBoard(n,mix(.2,1,fraction),false,pan,-1)
      if(fraction===1) chapterEntry=null
    } else if (n>=3) composeBoard(n,u,true,pan,n+1)
    if (n>=2 && u>0 && n<last) composeBoard(n+1,u,false,0,n)
    dirty = intro<1 || !!chapterEntry || drawingLinks || changingNotes
    lastFocus = focus
    previousZoom = magnify
    lastPaint = p
  }
  if (position!==aim || (!still && (a<.78 || focus!==hoverTarget || magnify!==zoomTarget || pointer.down || drops.length || dirty))) wake()
}
function wake() {
  if (ready && !frame) frame = requestAnimationFrame(draw)
}
function movePointer(e) {
  if (reduced.matches || !e.isPrimary) return
  const now = performance.now()
  const x = e.clientX, y = e.clientY
  const last = pointer.live && now-pointer.time<115
  const count = last ? Math.min(15,Math.max(1,Math.ceil(Math.hypot(x-pointer.x,y-pointer.y)/13))) : 1
  const hit = !!e.target.closest('button,a')
  for (let i=1; i<=count && !hit; i++) {
    deposit(mix(pointer.x,x,i/count),mix(pointer.y,y,i/count),now,pointer.down ? 1.24 : 1, now/224+i/count*.08)
  }
  Object.assign(pointer,{x,y,time:now,live:true})
  const cursor = e.pointerType==='mouse' && !hit
  stage.classList.toggle('drawing',cursor)
  $('nib').hidden = !cursor
  $('nib').style.transform = 'translate3d('+(x-4)+'px,'+(y-4)+'px,0)'
  dirty = true
  wake()
}
function release(e) {
  pointer.down = false
  $('nib').classList.remove('down')
  if (!e || e.pointerType!=='mouse' || e.type==='pointerleave') {
    pointer.live = false
    $('nib').hidden = true
    stage.classList.remove('drawing')
  }
  dirty = true
  wake()
}
// Do not trap wheel or touch input. Only explicit page jumps use a timed scroll.
let settleTimer=0
// Let a paused scrub finish opening the next readable page. Continuous
// scrolling always owns the timeline, including long, reflowed mobile pages.
function onScroll(){
  const target=run*clamp(scrollY/travel)
  const direction=Math.sign(target-aim)
  aim=target
  wake()
  clearTimeout(settleTimer)
  if(navigation || reduced.matches || !direction || detail.open || indexDialog.open)return
  const p=locate(aim)
  if(p.n<2 || p.u<.018 || p.u>.984)return
  settleTimer=setTimeout(()=>{
    if(navigation || pointer.down || detail.open || indexDialog.open)return
    gotoPage(p.n+(direction>0?1:0))
  },560)
}
function cancelNavigation() {
  clearTimeout(settleTimer)
  cancelAnimationFrame(navigation)
  navigation = 0
  peek = false
}
function gotoPage(n,instant=false) {
  cancelNavigation()
  const next = Math.min(last,Math.max(0,n))
  chapterEntry=next>2 && page===1 && projects.some(p=>p.start===next) && !reduced.matches ? {n:next} : null
  peek = highlighted===0 && next===2 && page===1 && focus>.01
  hovering = false
  if (page===1 && next!==1 && $('bio-info').contains(document.activeElement)) $('steps').focus({preventScroll:true})
  const destination = travel*Math.min(run,stops[next]+(next>2 ? .002 : 0))/run
  const origin = scrollY
  const startTime = performance.now()
  const duration = Math.max(460, Math.min(1520, Math.abs(origin-destination)*1090*run/travel))
  if (next>2) prepare(next).catch(()=>{requested=-1})
  if (instant || Math.abs(next-page)>1 || reduced.matches) {
    position=aim=destination/travel*run
    window.scrollTo(0,destination)
    dirty=true
    wake()
    return
  }
  function jump(now) {
    const t = smooth(0, duration, now-startTime)
    window.scrollTo(0,mix(origin,destination,t))
    navigation = t<1 ? requestAnimationFrame(jump) : 0
  }
  navigation = requestAnimationFrame(jump)
}
function start() {
  controls()
  measure()
  pigments()
  introStart = position<.01 ? performance.now() : -2000
  ready = true
  wake()
  for (const name of ['wheel','touchstart']) addEventListener(name,cancelNavigation,{passive:true})
  stage.addEventListener('pointermove',movePointer,{passive:true})
  stage.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.target.closest('button,a') || reduced.matches) return
    pointer.down = true
    $('nib').classList.add('down')
    movePointer(e)
    for (let i=0;i<5;i++) deposit(pointer.x,pointer.y,performance.now(),1+i*.11,i*2.7)
  },{passive:true})
  for (const name of ['pointerup','pointercancel','pointerleave']) stage.addEventListener(name,release)
  addEventListener('blur',()=>release())
  addEventListener('scroll',onScroll,{passive:true})
  addEventListener('resize',measure)
  reduced.addEventListener('change',()=>{drops.length=0;release()})
  for (const [i,project] of projects.entries()) {
    const button=$(project.button)
    button.addEventListener('click',()=>gotoPage(project.start))
    for (const name of ['pointerenter','focus']) button.addEventListener(name,e=>{
      if (e.pointerType==='touch') return
      if (highlighted!==i) { focus=0; peek=false }
      highlighted=i
      if (project.preview) prepare(project.start).catch(()=>{})
      hovering=true
      dirty=true
      wake()
    })
    for (const name of ['pointerleave','blur']) button.addEventListener(name,()=>{
      if (highlighted===i) {hovering=false;wake()}
    })
  }
  addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
    if (detail.open || indexDialog.open) return
    if(e.key==='Escape' && annotations.active) return selectNote(null)
    if(e.key.toLowerCase()==='i') return showIndex()
    if(e.key.toLowerCase()==='r') return replayConnections()
    if(e.key.toLowerCase()==='z') return inspect()
    const current = page
    const moves = { ArrowRight:current+1,ArrowDown:current+1,PageDown:current+1,
      ArrowLeft:current-1,ArrowUp:current-1,PageUp:current-1, Home:0,End:last }
    if (e.key===' ' && !e.target.closest('button,a')) moves[' '] = current+(e.shiftKey?-1:1)
    if (Object.hasOwn(moves,e.key)) { e.preventDefault(); gotoPage(moves[e.key]) }
  })
}
Promise.all([loadSheet('dyes'),...[...document.images].map(img=>img.decode())]).then(start).catch(error=>{
  console.error(error)
  const p = document.createElement('p')
  p.textContent = 'The portfolio artwork could not load. Please reopen the complete file.'
  stage.append(p)
})
