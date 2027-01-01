const $=q=>document.querySelector(q), main=$('main'), canvas=$('canvas'), ctx=canvas.getContext('2d')
const nav=$('nav'), menu=$('#menu')
const sections=[...document.querySelectorAll('section')]
const labels=['Start','Projekty','Sprzeciw COVID','Portfolio','Dla firm','O mnie','Kontakt']
const themes=[
 ['090916','f7f6ff','bda6ff','110f20'],
 ['03171e','e6ffff','55efe1','02232a'],
 ['f4efe5','251b19','ad291c','ffffff'],
 ['1c0c19','fff1dc','ffab70','220f11'],
 ['dff2e7','092e26','00684e','ffffff'],
 ['f9dfbc','352020','983714','ffffff'],
 ['090916','f7f6ff','bda6ff','110f20']
].map(row=>row.map(hex=>hex.match(/../g).map(x=>parseInt(x,16))))
const preference=matchMedia('(prefers-reduced-motion: reduce)')
let motion=!preference.matches
let w,h,unit,portrait,current=0,pos=0,dirty=true
const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>x*x*(3-2*x)
const mix=(a,b,t)=>a+(b-a)*t
const rgb=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')+')'
function go(i){
 if(nav.classList.contains('open'))menu.focus({preventScroll:true})
 closeMenu()
 release()
 scrollTo({top:i*unit,behavior:motion?'smooth':'instant'})
}
labels.forEach((name,i)=>{
 for(const target of ['nav','.rail']){
  if(!i && target==='nav')continue
  const b=document.createElement('button')
  b.dataset.go=i
  b.setAttribute('aria-label',name)
  if(target==='nav') b.textContent=name
  $(target).append(b)
 }
})
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))
menu.onclick=()=>{
 const opened=nav.classList.toggle('open')
 menu.setAttribute('aria-expanded',opened)
 if(opened)$('nav button').focus({preventScroll:true})
}
$('#next').onclick=()=>go((current+1)%7)
$('#prev').onclick=()=>go(Math.max(0,current-1))
function toggle(){
 main.classList.toggle('moving',motion)
 $('#motion').setAttribute('aria-pressed',motion)
 $('#motion span').textContent=motion?'Ⅱ':'▶'
 dirty=true
}
$('#motion').onclick=()=>{motion=!motion;toggle()}
toggle()
preference.addEventListener('change',()=>{motion=!preference.matches;toggle()})
function closeMenu(){
 nav.classList.remove('open')
 menu.setAttribute('aria-expanded',false)
}
addEventListener('keydown',e=>{
 if(main.inert||$('dialog').open)return
 if(e.key==='Escape'&&nav.classList.contains('open')){
  closeMenu()
  menu.focus()
 }
 if(['PageUp','PageDown','Home','End'].includes(e.key)){
  e.preventDefault()
  const destination={Home:0,End:6,PageUp:current-1,PageDown:current+1}
  go(Math.max(0,Math.min(6,destination[e.key])))
 }
})
addEventListener('pointerdown',e=>{if(!e.target.closest('header'))closeMenu()})
function resize(){
 closeMenu()
 const progress=unit?scrollY/unit:null
 w=innerWidth;h=innerHeight;unit=h*1.12;portrait=w/h<=.9
 document.body.style.height=h+6*unit+'px'
 if(progress!==null)scrollTo({top:progress*unit,behavior:'instant'})
 const d=Math.min(1.75,devicePixelRatio,Math.sqrt(3600000/(w*h)))
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 dirty=true
}
resize()
addEventListener('resize',resize)
addEventListener('scroll',()=>dirty=true,{passive:true})
const photos=[...document.querySelectorAll('.gallery a')]
// Gallery images wait for the first scroll, so they do not delay the opening screen.
let waiting=[...document.querySelectorAll('.gallery img[data-src]')]
const rail=[...document.querySelectorAll('.rail button')]
const navLinks=[...nav.querySelectorAll('button')]
const day=[2,4,5]
function layout(dt){
 const target=clamp(scrollY/(6*unit))*6
 if(waiting.length&&target>.02){
  for(const img of waiting)img.src=img.dataset.src
  waiting=[]
 }
 pos=motion&&Math.abs(target-pos)>.001?mix(pos,target,1-Math.exp(-Math.max(1,dt)/53)):target
 current=Math.round(pos)
 const i=Math.floor(pos),j=Math.min(i+1,6)
 const t=motion?smooth(clamp((pos-i-.12)/.76)):current-i
 const p=i+t
 const pulse=Math.sin(Math.PI*t)
 const contrastShift=day.includes(i)!==day.includes(j)
 const blend=contrastShift?smooth(clamp((t-.23)/.54)):t
 ;['bg','fg','a','ink'].forEach((key,k)=>{
  const fraction=k===0?blend:contrastShift?Number(t>=.5):t
  main.style.setProperty('--'+key,rgb(themes[i][k],themes[j][k],fraction))
 })
 main.dataset.scene=current
 main.style.setProperty('--texture',1-pulse)
 $('#hint').style.opacity=motion&&current===0?1-pulse:0
 main.style.background='var(--bg)'
 main.style.color='var(--fg)'
 sections.forEach((el,k)=>{
  const delta=k-p,dist=Math.abs(delta)
  el.inert=k!==current
  el.classList.toggle('live',!el.inert)
  el.style.visibility=el.inert?'hidden':'visible'
  rail[k].style.setProperty('--fill',100*clamp(pos-k+1)+'%')
  if(el.inert)return
  const exit=smooth(clamp((dist-.055)/.445))
  el.style.opacity=1-exit
  const side=Math.sign(delta)
  const dx=[-18,12,-6,0,-13,7,-16][k]*exit
  const dy=[6,19,24,17,9,25,5][k]*exit*side
  el.style.transform='translate3d('+dx+'vw,'+dy+'vh,0) scale('+(1-.06*exit)+')'
  if(k===3)photos.forEach((card,n)=>{
   const tilt=portrait?0:(1-n)*(motion?8:0)
   card.style.transform='translateY('+(side*exit*(12+n*12))+'vh) rotateY('+tilt+'deg)'
  })
 })
 if($('output').dataset.scene!==String(current)){
  navLinks.forEach(b=>b.classList.toggle('active',+b.dataset.go===current))
  rail.forEach((el,k)=>el.setAttribute('aria-current',k===current?'step':'false'))
  $('output').dataset.scene=current
  $('output').textContent='0'+(current+1)+' / 07'
  $('#next').textContent=current===6?'Początek ↑':'Przewiń ↓'
  $('#prev').disabled=!current
 }
 dirty=pos!==target
 return {i,j,t}
}

const mark=[...document.querySelectorAll('.brand path')].map(path=>new Path2D(path.getAttribute('d')))
const scales=[1,.87,.82,1.14,.9,.82,.92]
const pointer={x:0,y:0,active:false,force:0,tx:0,ty:0}
$('#hint').textContent=matchMedia('(pointer:coarse)').matches?'Dotknij znaku':'Przesuń kursor po znaku'
function point(e){
 if(main.inert||!motion||$('dialog').open||e.target.closest('a,button,header,footer')){release();return}
 pointer.x=e.clientX
 pointer.y=e.clientY
 pointer.active=true
}
function release(){pointer.active=false}
addEventListener('pointermove',point,{passive:true})
addEventListener('pointerdown',point,{passive:true})
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()})
addEventListener('pointercancel',release)
document.documentElement.addEventListener('pointerleave',release)
addEventListener('blur',release)
let seed=314159
function random(){
 seed=seed*16807%2147483647
 return seed/2147483647
}
// Stable samples of the original SVG. Smaller screens use a fixed subset.
ctx.save()
ctx.resetTransform()
const mesh=new Path2D()
for(let y=120;y<880;y+=14)
 for(let x=40;x<940;x+=14)
  if(mark.some(path=>ctx.isPointInPath(path,x,y)))mesh.rect(x,y,4,4)
const dust=Array.from({length:16},()=>[])
for(let row=0;row<85;row++){
 const y=125+row*9
 for(let x=41+5*(row%2);x<924;x+=10){
  if(!mark.some(path=>ctx.isPointInPath(path,x,y)))continue
  const band=Math.floor(random()*16)
  const drift=3+random()*10+Math.pow(random(),2.2)*295
  dust[band].push({x,y,drift,phase:random()*Math.PI*2,radius:2.1+random()*1.8})
 }
}
const stars=Array.from({length:230},()=>[random(),random(),random()])
ctx.restore()
function particles(t,i,j,strength,clock,px,py,force,quality){
 const spread=Math.sin(Math.PI*t)
 const opacity=smooth(clamp(Math.min(t,1-t)*7.5))
 const palette=k=>k===2?themes[k][2]:themes[k][1]
 const turn=[.65,-.48,.76,-.55,.34,-.67,0][i]*Math.PI*t
 for(let b=0;b<dust.length;b++){
  const blend=smooth(clamp((t-.16-b*.022)/.35))
  const shade=k=>themes[k][2].map((c,m)=>mix(c,palette(k)[m],(b%5)*.23))
  ctx.fillStyle=rgb(shade(i),shade(j),blend)
  ctx.globalAlpha=strength*(.72+.018*b)
  ctx.beginPath()
  const group=dust[b],limit=Math.ceil(group.length*quality)
  for(let n=0;n<limit;n++){
   const dot=group[n]
   const dx=dot.x-px,dy=dot.y-py
   const distance=force?Math.sqrt(dx*dx+dy*dy):1000
   const local=force*smooth(clamp(1-distance/215))
   if(local<.015&&opacity===0)continue
   const a=dot.phase+clock*.29+turn
   const push=local*112/Math.max(1,distance)
   const drift=spread*dot.drift+local*(24+dot.drift*.27)
   const x=dot.x+Math.cos(a)*drift+.036*spread*(dot.x-481)+dx*push
   const y=dot.y+Math.sin(a)*drift+.036*spread*(dot.y-497)+dy*push
   const r=(dot.radius+1.6*(1-spread))*Math.sqrt(Math.max(local,opacity)/quality)
   ctx.moveTo(x+r,y)
   ctx.arc(x,y,r,0,Math.PI*2)
  }
  ctx.fill()
 }
}
let frame,clock=0,last=0
function draw(now){
 requestAnimationFrame(draw)
 if(main.inert||document.hidden||(!dirty&&(!motion||now-last<(pointer.active||pointer.force>.02?15:32))))return
 const dt=Math.min(50,now-last)
 if(motion)clock+=dt*.001
 last=now
 if(dirty)frame=layout(dt)
 const {i,j,t}=frame
 const pulse=Math.sin(Math.PI*t)
 const gallery=i===3?1-t:j===3?t:0
 const strength=1-.96*smooth(clamp((gallery-.59)/.41))
 const accent=rgb(themes[i][2],themes[j][2],t)
 const size=portrait?Math.min(w*.61,h*(h<610?.225:h<720?.26:.302)):Math.min(w*.34,h*.49)
 const width=size*mix(scales[i],scales[j],t)
 // The logo takes centre stage when outgoing and incoming titles cross.
 const center=Math.max(gallery,pulse**3)
 const cx=w*mix(portrait?.5:.738,.5,center)
 const cy=h*mix(portrait?.256:.5,.5,center)
 const near=motion&&pointer.active&&!$('dialog').open&&gallery<.65
 const ux=(pointer.x-cx)/width,uy=(pointer.y-cy)/width
 const approach=1-Math.exp(-dt/105)
 const active=near&&Math.abs(ux)<.65&&Math.abs(uy)<.59
 if(active){
  pointer.lastX=ux
  pointer.lastY=uy
 }
 if(!motion)pointer.force=pointer.tx=pointer.ty=0
 pointer.force=mix(pointer.force,active?1:0,active?approach:1-Math.exp(-dt/155))
 pointer.tx=mix(pointer.tx,active?ux:0,approach)
 pointer.ty=mix(pointer.ty,active?uy:0,approach)
 const {tx,ty,force}=pointer
 ctx.clearRect(0,0,w,h)
 const sky=(i===0?1-t:j===6?t:i===6?1:0)
 if(sky>0){
  ctx.fillStyle='#efeaff'
  for(const [x,y,z] of stars){
   ctx.globalAlpha=sky*(.14+.43*z)*(.8+.2*Math.sin(clock+x*70))
   ctx.fillRect(x*w+tx*z*12,y*h+ty*z*10,.55+z*1.18,.55+z*1.18)
  }
 }
 ctx.save()
 ctx.translate(cx,cy)
 ctx.scale(width/886,width/886)
 // Orthographic projection of a thin solid rotated about its two local axes.
 const yaw=tx*.42,pitch=-ty*.42
 const sinX=Math.sin(pitch),cosX=Math.cos(pitch)
 const sinY=Math.sin(yaw),cosY=Math.cos(yaw)
 ctx.transform(cosY,sinX*sinY,0,cosX,tx*20,ty*20)
 const glow=ctx.createRadialGradient(tx*235,ty*235,20,0,0,720)
 glow.addColorStop(0,accent)
 glow.addColorStop(1,'transparent')
 ctx.fillStyle=glow
 ctx.globalAlpha=strength*(.18+.1*pulse)
 ctx.fillRect(-720,-720,1440,1440)
 ctx.translate(-481,-497)
 const light=motion?clamp(.5+.25*Math.sin(clock*.85)+tx*.42+ty*.4):.4
 const surface=rgb(i===2?themes[i][2]:themes[i][1],j===2?themes[j][2]:themes[j][1],t)
 const metal=ctx.createLinearGradient(0,0,900+ty*325,930-tx*325)
 metal.addColorStop(0,surface)
 metal.addColorStop(light*.77,accent)
 metal.addColorStop(light*.77+.15,surface)
 metal.addColorStop(1,surface)
 const technical=i===1?1-t:j===1?t:0
 const solid=strength*(1-smooth(clamp(Math.min(t,1-t)*4.3)))
 const local=force>.008?force:0
 const px=481+((pointer.lastX||0)*886-tx*20)/cosY
 const py=497+((pointer.lastY||0)*886-ty*20-(px-481)*sinX*sinY)/cosX
 if(solid>0){
  if(local){
   ctx.fillStyle=accent
   for(let layer=5;layer>0;layer--){
    ctx.save()
    ctx.translate(-sinY*layer*13,sinX*cosY*layer*13)
    ctx.globalAlpha=solid*local*.18
    for(const path of mark)ctx.fill(path)
    ctx.restore()
   }
  }
  ctx.fillStyle=metal
  ctx.shadowColor=accent
  ctx.shadowBlur=width*(current===2?.007:.041)
  ctx.globalAlpha=solid*(1-technical*.72)
  for(const path of mark)ctx.fill(path)
  ctx.shadowBlur=0
  ctx.globalAlpha=solid
  ctx.strokeStyle=surface
  ctx.lineWidth=2.6
  for(const path of mark)ctx.stroke(path)
  if(technical>0){
   ctx.fillStyle=accent
   ctx.globalAlpha=technical*solid*.85
   ctx.fill(mesh)
  }
  if(local){
   ctx.save()
   const hole=ctx.createRadialGradient(px,py,25,px,py,190)
   hole.addColorStop(0,'black')
   hole.addColorStop(.4,'#000e')
   hole.addColorStop(1,'transparent')
   ctx.globalAlpha=local
   ctx.globalCompositeOperation='destination-out'
   ctx.fillStyle=hole
   ctx.fillRect(px-190,py-190,380,380)
   ctx.restore()
  }
 }
 if((t>0&&t<1)||local)particles(t,i,j,strength,clock,px,py,local,clamp(Math.max(.4,size/365)))
 ctx.restore()
}
requestAnimationFrame(draw)
