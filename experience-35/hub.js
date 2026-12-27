(() => {
'use strict'
const hub=$('#hub'), page=$('#hubpage'), flight=$('#flight')
const items=catalog.items, logs=catalog.logs.slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))
const byId=id=>items.find(p=>p.slug===id)
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l')
const num=n=>String(n).padStart(2,'0')
const names={mapa:'Konstelacja',karty:'Karty',dziennik:'Dziennik',projekty:'Projekty',start:'Start'}
const extended=Object.keys(chapters.names)
Object.assign(names,chapters.names)
const originalModes=hub.querySelector('.modes').innerHTML
const initial=()=>({q:'',cat:'',sort:'default',source:'',selected:'content-pipeline',view:'mapa',step:0,top:0,from:'mapa'})
let state={...initial(),...history.state}, route='', generation=0
history.scrollRestoration='manual'
const option=(v,label,active)=>'<option value="'+esc(v)+'" '+(active===v?'selected':'')+'>'+esc(label)+'</option>'
const address=p=>'#projekt/'+p.slug
const badge=p=>'<span class="badge">'+esc(p.status)+'</span>'
const date=s=>new Date(s).toLocaleDateString('pl-PL',{day:'2-digit',month:'short',year:'numeric',timeZone:'Europe/Warsaw'})
const link=(text,url)=>{
 if(!/^(https:\/\/|\/[^/]|#)/.test(url))return ''
 if(url.startsWith('/'))url='..'+url+(location.protocol==='file:'&&url.endsWith('/')?'index.html':'')
 return '<a class="action" href="'+esc(url)+'"'+(url.startsWith('#')?'':' target="_blank" rel="noopener noreferrer"')+'>'+esc(text)+' ↗</a>'
}
function save(){
 if(route==='home') state.homeY=scrollY/unit
 else state.top=hub.scrollTop
 history.replaceState(state,'')
}
function matching(){
 const words=norm(state.q.trim()).split(/\s+/)
 const list=items.filter(p=>(!state.cat||p.category===state.cat)&&words.every(word=>norm([p.name,p.title,p.category,p.short,p.status,...p.tags].join(' ')).includes(word)))
 if(state.sort!=='default')list.sort((a,b)=>(state.sort==='status'?a.status.localeCompare(b.status,'pl'):0)||a.name.localeCompare(b.name,'pl')*(state.sort==='za'?-1:1))
 return list
}
function filters(){
 const categories=[...new Set(items.map(p=>p.category))].sort((a,b)=>a.localeCompare(b,'pl'))
 return `<div class="intro"><h1>Projekty<span>.</span></h1><div id="amount" role="status"></div></div>
 <div class="filters"><label class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input type="search" aria-label="Szukaj projektu lub technologii" placeholder="Szukaj projektu lub technologii" value="${esc(state.q)}"></label>
 <select aria-label="Kategoria" id="category">${option('','Wszystkie kategorie',state.cat)+categories.map(c=>option(c,c,state.cat)).join('')}</select>
 <select aria-label="Sortowanie" id="order">${[['default','Polecane'],['az','Nazwa A–Z'],['za','Nazwa Z–A'],['status','Status']].map(([key,title])=>option(key,title,state.sort)).join('')}</select>
 <button id="clear" type="button">Wyczyść</button></div><div id="results"></div>`
}
function summary(p){
 return `<aside class="selection" style="--tone:${p.color}">
 <div class="meta">${esc(p.category)} ${badge(p)}</div>
 <h2>${esc(p.name)}</h2><p>${esc(p.short)}</p>
 <a class="action" href="${address(p)}">Zobacz projekt <span>↗</span></a></aside>`
}
function constellation(list){
 const current=list.find(p=>p.slug===state.selected)||list[0]
 state.selected=current.slug
 const slots=list.map((p,n)=>{
  const left=n%2===0
  const sideCount=left?Math.ceil(list.length/2):Math.floor(list.length/2)
  const fraction=(Math.floor(n/2)+.5)/sideCount
  const y=5+90*fraction
  const x=50+(left?-1:1)*(15+8*Math.sin(fraction*Math.PI))
  return {x,y,left,p}
 })
 const paths=slots.map(({x,y,left,p})=>`<path data-edge="${p.slug}" stroke="${p.color}" d="M50 50 Q${left?36:64} ${50+(y-50)*.29} ${compact.matches?(left?34:66):x} ${y}"/>`).join('')
 const buttons=slots.map(({x,y,left,p})=>`<button class="star ${left?'west':'east'}" aria-label="${esc(p.name)}" aria-pressed="${p===current}" data-id="${p.slug}" style="--tone:${p.color};--x:${x}%;--y:${y}%"><span>${esc(p.name).replace(/([a-z])([A-Z])/g,'$1<wbr>$2')}</span><i></i></button>`).join('')
 return `<div class="universe"><div class="sky"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${paths}</svg>
 <div class="sun"><img src="/experience-35/3en4all.svg" alt=""></div>${buttons}</div>
 <div id="spot" aria-live="polite">${summary(current)}</div></div>`
}
const compact=matchMedia('(max-width:760px)')
compact.addEventListener('change',()=>{if(route==='mapa')renderResults()})
function selectStar(b){
 if(!b)return
 const p=byId(b.dataset.id)
 if(state.selected!==p.slug){
  state.selected=p.slug
  $('#spot').innerHTML=summary(p)
  for(const node of page.querySelectorAll('.star'))node.setAttribute('aria-pressed',node===b)
  save()
 }
 for(const edge of page.querySelectorAll('[data-edge]'))edge.classList.toggle('lit',edge.dataset.edge===p.slug)
 hub.style.setProperty('--tone',p.color)
}
function renderResults(){
 const list=matching()
 $('#amount').textContent=num(list.length)+' / '+num(items.length)
 $('#clear').disabled=!(state.cat||state.q||state.sort!=='default')
 $('#results').innerHTML=!list.length?'<p class="empty">Brak wyników. Zmień zapytanie lub wyczyść filtry.</p>':
 route==='mapa'?constellation(list):
 '<div class="cards">'+list.map((p,n)=>`<a href="${address(p)}" class="tile" style="--tone:${p.color}"><div class="meta">${esc(p.category)} ${badge(p)}</div><h2>${esc(p.name)}</h2><p>${esc(p.short)}</p><div class="tilefoot">${esc(p.tags.slice(0,2).join(' · '))} <span>↗</span></div></a>`).join('')+'</div>'
 if(route==='mapa'&&list.length)selectStar($('.star[aria-pressed="true"]'))
}
function registry(){
 page.innerHTML=filters()
 renderResults()
 $('.search input').oninput=e=>{state.q=e.target.value;renderResults();save()}
 $('#category').onchange=e=>{state.cat=e.target.value;renderResults();save()}
 $('#order').onchange=e=>{state.sort=e.target.value;renderResults();save()}
 $('#clear').onclick=()=>{Object.assign(state,{q:'',cat:'',sort:'default'});registry();$('.search input').focus();save()}
}
function journal(){
 const ids=[...new Set(logs.map(l=>l.project))]
 const label=id=>byId(id)?.name||'Strona 3en4all'
 const shown=logs.filter(l=>!state.source||l.project===state.source)
 page.innerHTML=`<div class="intro"><h1>Dziennik<span>.</span></h1><div id="amount" role="status">${num(shown.length)} / ${logs.length}</div></div>
 ${!state.source?'<div class="brief">'+catalog.brief.map(b=>`<details><summary><span>${b.label} · ${date(b.date)}</span>${esc(b.title)}</summary><p>${esc(b.body)}</p></details>`).join('')+'</div>':''}
 <div class="logfilters"><select id="logproject" aria-label="Projekt w dzienniku">${option('','Wszystkie projekty',state.source)+ids.map(id=>option(id,label(id),state.source)).join('')}</select>
 <p>Stan na 27.12.2026</p></div>
 <div class="timeline">${shown.map(l=>{
  const p=byId(l.project)
  return `<article style="--tone:${p?.color||'#bcabff'}"><time datetime="${esc(l.date)}">${date(l.date)}</time><div>
  <a class="logname" href="${p?address(p):'#start'}">${esc(label(l.project))} ↗</a>
  <h2 title="${esc(l.original||l.title)}">${esc(l.title)}</h2>${l.body?'<p>'+esc(l.body)+'</p>':''}
  <div class="source">${esc(l.source)} ${l.url?link('Źródło',l.url):''}</div></div></article>`
 }).join('')}</div>`
 $('#logproject').onchange=e=>{state.source=e.target.value;journal();$('#logproject').focus({preventScroll:true});save()}
}
function panel(p,index){
 state.step=index
 for(const button of page.querySelectorAll('[data-step]'))button.setAttribute('aria-pressed',Number(button.dataset.step)===index)
 $('#description').textContent=p.steps[index][1]
}
function detail(p){
 hub.style.setProperty('--tone',p.color)
 const related=logs.filter(l=>l.project===p.slug)
 const filtered=matching()
 const list=filtered.includes(p)&&filtered.length>1?filtered:items
 const pos=list.indexOf(p),prev=list[(pos+list.length-1)%list.length],next=list[(pos+1)%list.length]
 const intro=`<a class="back" data-back href="#${state.from}">← ${names[state.from]}</a>
 <div class="feature"><div><div class="meta">${esc(p.category)} ${badge(p)}</div>
 <h1>${esc(p.name)}<span>.</span></h1><p>${esc(p.short)}</p></div>
 <div class="seal"><img src="/experience-35/3en4all.svg" alt=""></div></div>
 <div class="tools">${p.tags.map(tag=>'<span>'+esc(tag)+'</span>').join('')}</div>`
 page.innerHTML=`<div class="detail">${intro}
 ${p.steps?`<div class="steps">${p.steps.map(([title],i)=>`<button data-step="${i}" aria-controls="description">0${i+1} &nbsp; ${esc(title)}</button>`).join('')}</div>
 <p id="description" aria-live="polite"></p><h2>${esc(p.question)}</h2><p>${esc(p.answer)}</p>`:''}
 ${p.description?`<details ${p.steps?'':'open'}><summary>${esc(p.title||'Pełny opis projektu')}</summary><p>${esc(p.description)}</p></details>`:''}
 ${p.diagram?`<details><summary>Kod schematu</summary><pre>${esc(p.diagram)}</pre></details>`:''}
 <div class="resources">${(p.links||[]).map(([text,url])=>link(text,url)).join('')}
 ${related.length?`<a class="action" data-log="${p.slug}" href="#dziennik">Dziennik projektu · ${related.length} →</a>`:''}</div>
 <div class="siblings"><a href="${address(prev)}">← ${esc(prev.name)}</a><a href="${address(next)}">${esc(next.name)} →</a></div></div>`
 if(p.steps)panel(p,state.step||0)
}
page.addEventListener('focusin',e=>selectStar(e.target.closest('.star')))
let hoverTimer,hoverTarget
page.addEventListener('pointermove',e=>{
 const star=e.target.closest('.star')
 if(e.pointerType!=='mouse'||star===hoverTarget)return
 hoverTarget=star
 clearTimeout(hoverTimer)
 if(!star)return
 hoverTimer=setTimeout(()=>{if(star.isConnected&&star.matches(':hover'))selectStar(star)},260)
})
page.addEventListener('click',e=>{
 const button=e.target.closest('.star')
 if(button){
  clearTimeout(hoverTimer)
  selectStar(button)
  visit(address(byId(button.dataset.id)),button)
 }
 const step=e.target.closest('[data-step]')
 if(step){panel(byId(route.split('/')[1]),Number(step.dataset.step));save()}
})
// Each history entry owns its filters and its own scroll offset.
function render(next,reverse=false,animate=true){
 const departures=route==='mapa'?visiblePoints():[]
 const before=hub.hidden?$('.brand svg'):hub.querySelector('.sun img,.seal img,.stamp img')||hub.querySelector('.wordmark img')
 const origin=before?.getBoundingClientRect()
 const old=route
 route=next
 const chapter=extended.includes(next)
 hub.dataset.chapter=chapter?next:''
 hub.setAttribute('aria-label',chapter?names[next]:'Hub projektów')
 const modes=hub.querySelector('.modes')
 modes.innerHTML=chapter?'<a href="#mapa">Projekty</a>'+extended.map(key=>'<a href="#'+key+'">'+names[key]+'</a>').join(''):originalModes
 modes.setAttribute('aria-label',chapter?'Działy strony':'Widok Huba')
 const back=hub.querySelector('.return')
 back.href=chapter?'#sekcja-'+next:'#projekty'
 if($('dialog').open)$('dialog').close()
 $('dialog').replaceChildren()
 const home=next==='home'
 main.inert=!home
 hub.hidden=home
 document.body.classList.toggle('hub-open',!home)
 hub.style.setProperty('--tone','#69ebce')
 const p=byId(next.split('/')[1])
 document.title='3en4all · '+(p?.name||names[next]||'Strona główna')
 if(home){
  page.replaceChildren()
  dirty=true
  if(state.homeY!=null){
   pos=state.homeY
   scrollTo({top:unit*pos,behavior:'instant'})
  }
  if(old)requestAnimationFrame(()=>{
   if(main.inert)return
   const focus=sections[Math.round(state.homeY||0)]?.querySelector('a.cta')||$('.brand')
   focus.focus({preventScroll:true})
  })
 }else{
  release()
  closeMenu()
  for(const a of hub.querySelectorAll('.modes a')){
   if(a.hash==='#'+next)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
  }
  if(chapter)chapters.show(next,{page,hub,state,save,byId,esc,link,logs})
  else if(p)detail(p)
  else if(next==='dziennik')journal()
  else registry()
  hub.scrollTop=state.top||0
  hub.focus({preventScroll:true})
 }
 if(animate&&motion){
  const destination=home?main:page
  destination.animate([{opacity:.24,transform:'translateY('+ (reverse?-12:12)+'px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
  fly(old,next,origin,departures)
 }
}
function resolve(hash){
 const r=hash.slice(1)
 if(extended.includes(r)||['mapa','karty','dziennik'].includes(r)||(/^projekt\/[a-z0-9-]+$/.test(r)&&byId(r.slice(8))))return r
 return 'home'
}
function visit(hash,source){
 const next=resolve(hash)
 if(source.hasAttribute('data-back')&&state.parent===next){
  history.back()
  return
 }
 save()
 const old=route
 state={...state,top:0,step:0,parent:old}
 if(next==='home')state.homeY=homeSection(hash)
 if(next==='portfolio'&&(old==='home'||source.dataset.gallery))state.portfolio=source.dataset.gallery||'Wszystkie'
 if(next==='kontakt')state.topic=source.dataset.topic||''
 if(next==='dziennik')state.source=source.dataset.log||''
 if(next==='mapa'||next==='karty')state.view=next
 if(next.startsWith('projekt/')){
  state.from=old==='dziennik'?'dziennik':old==='home'?'projekty':old.startsWith('projekt/')?state.from:old
  state.selected=next.slice(8)
 }
 history.pushState(state,'',hash)
 render(next,next==='home'||source.hasAttribute('data-back'))
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
 e.preventDefault()
 visit(a.hash,a)
})
addEventListener('popstate',e=>{
 const next=resolve(location.hash)
 const reverse=state.parent===next
 state={...initial(),...e.state}
 if(!e.state&&next==='home')state.homeY=homeSection(location.hash)
 render(next,reverse)
})
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!hub.hidden&&!$('dialog').open){
  if(e.target.type==='search'&&e.target.value)return
  const exit=page.querySelector('[data-back]')||hub.querySelector('.return')
  exit.click()
 }
})
addEventListener('pagehide',save)
// Project the three logo pieces onto actual node positions, also on the return trip.
const samples=dust.flatMap(group=>group.filter((_,index)=>index%2===0))
function visiblePoints(){
 const result=[]
 for(const el of page.querySelectorAll('.star i,.tile,.timeline article')){
  const rect=el.getBoundingClientRect()
  const y=rect.top+rect.height/2
  if(y>55&&y<h)result.push({x:rect.left+rect.width/2,y,size:14})
 }
 return result
}
function fly(old,next,origin,departures){
 const token=++generation
 const d=Math.min(devicePixelRatio,1.5)
 flight.width=w*d;flight.height=h*d
 const pen=flight.getContext('2d')
 pen.scale(d,d)
 flight.hidden=false
 const scene={x:w*(portrait?.5:.738),y:h*(portrait?.256:.5),size:Math.min(w*(portrait?.61:.34),h*(portrait?.30:.49))*.87}
 const center=rect=>({x:rect.left+rect.width/2,y:rect.top+rect.height/2,size:rect.width})
 const target=hub.querySelector('.sun img,.seal img,.stamp img,.contactLogo svg')?.getBoundingClientRect()
 // Use the resting geometry while the stamp's entrance animation is running.
 const seal=hub.querySelector('.plate .stamp')
 if(seal&&target){
  const photo=seal.parentElement.getBoundingClientRect()
  target.width=seal.querySelector('img').offsetWidth
  target.height=target.width*752/886
  target.x=photo.right-photo.width*.05-seal.offsetWidth/2-target.width/2
  target.y=photo.bottom+photo.height*(w<=760?-.06:.06)-seal.offsetHeight/2-target.height/2
 }
 if(next==='sprzeciw'||old==='sprzeciw')scene.size=Math.min(w*(portrait?.61:.34),h*(portrait?.302:.49))*.82
 const start=old==='home'?scene:origin?center(origin):scene
 const end=next==='home'?scene:target?center(target):{x:w*.5,y:h*.35,size:70}
 const outgoing=old==='mapa'&&next!=='mapa'
 const points=outgoing?departures:next==='home'?[]:visiblePoints()
 const from=byId(old.split('/')[1])?.color||chapters.colors[old]||(next==='sprzeciw'?'#a1251d':'#69ebce')
 const to=byId(next.split('/')[1])?.color||chapters.colors[next]||'#a9edff'
 const epoch=performance.now()
 function paint(now){
  if(token!==generation)return
  const t=clamp((now-epoch)/620)
  pen.clearRect(0,0,w,h)
  if(t===1||!motion){flight.hidden=true;return}
  const blend=smooth(t)
  pen.globalAlpha=Math.min(1,Math.sin(t*Math.PI)*1.6)*.82
  pen.fillStyle=t<.5?from:to
  pen.beginPath()
  for(let n=0;n<samples.length;n++){
   const dot=samples[n]
   const point=points.length?points[n%points.length]:null
   const a=outgoing&&point?point:start
   const b=!outgoing&&point?point:end
   const size=mix(a.size,b.size,blend)/886
   const scatter=Math.sin(Math.PI*t)*dot.drift*.32
   const angle=-Math.PI/18*(next==='sprzeciw'?blend:old==='sprzeciw'?1-blend:0)
   const dx=(dot.x-481)*size,dy=(dot.y-497)*size
   const x=mix(a.x,b.x,blend)+dx*Math.cos(angle)-dy*Math.sin(angle)+scatter*Math.cos(dot.phase)
   const y=mix(a.y,b.y,blend)+dx*Math.sin(angle)+dy*Math.cos(angle)+scatter*Math.sin(dot.phase)
   pen.moveTo(x+1.15,y)
   pen.arc(x,y,1.15,0,Math.PI*2)
  }
  pen.fill()
  requestAnimationFrame(paint)
 }
 requestAnimationFrame(paint)
}
function homeSection(hash){
 if(hash==='#projekty')return 1
 const index=extended.indexOf(hash.replace('#sekcja-',''))
 return index<0?0:index+2
}
if(!history.state&&resolve(location.hash)==='home')state.homeY=homeSection(location.hash)
render(resolve(location.hash),false,false)

})()
