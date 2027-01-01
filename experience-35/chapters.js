const chapters=(()=>{
 const names={sprzeciw:'Sprzeciw',portfolio:'Portfolio','dla-firm':'Dla firm','o-mnie':'O mnie',kontakt:'Kontakt'}
 const colors={sprzeciw:'#a1251d',portfolio:'#ffb06e','dla-firm':'#00654c','o-mnie':'#8c361a',kontakt:'#c4afff'}
 const services=[
  ['ksef','KSeF na start','Zaczynam wystawiać faktury w KSeF','Zaloguj się i wystaw pierwszą fakturę z moją pomocą. Pracujemy zdalnie, przy Twoim komputerze.'],
  ['automatyzacja-excel','Automatyzacja Excela','Scalam arkusze i przygotowuję raporty','Połącz pliki i przygotuj powtarzalny raport bez ręcznego przepisywania wierszy.'],
  ['automatyzacja-n8n','Automatyzacja n8n','Przenoszę dane pomiędzy aplikacjami','Połącz formularze, pocztę i systemy firmowe w jeden przepływ zadań.'],
  ['baza-wiedzy-ai','Baza wiedzy AI','Szukam odpowiedzi w dokumentach','Przeszukuj instrukcje i procedury za pomocą pytań w języku naturalnym.'],
  ['import-produktow-xml-csv','Import produktów XML/CSV','Aktualizuję katalog produktów','Uporządkuj pliki od dostawców i dopasuj pola do katalogu sklepu.'],
  ['kalkulator-wyceny-online','Kalkulator wycen','Przygotowuję podobne wyceny','Przelicz parametry zamówienia na wstępną wycenę według zasad firmy.'],
  ['rezerwacje-online','Rezerwacje online','Ustalam terminy z klientami','Pokaż klientom wolne terminy i ułatw im wybór spotkania.'],
  ['rolki-z-podcastu','Rolki z podcastu','Wycinam fragmenty długich nagrań','Przygotuj krótkie pionowe fragmenty z napisami do publikacji w mediach społecznościowych.']
 ]
 const servicePath=slug=>slug==='ksef'?'/ksef.html':'/uslugi/'+slug+'/'
 const branches=[['biur-nieruchomosci','Biura nieruchomości'],['biur-rachunkowych','Biura rachunkowe'],['firm-remontowych','Firmy remontowe'],['firm-transportowych','Transport'],['sklepow-internetowych','Sklepy internetowe']]
 const gallery=[
  ['Nauka','Układ Słoneczny','../nauka/solar.webp','/nauka/uklad-sloneczny/','Porównaj ruch planet na orbitach wokół Słońca.'],
  ['Software','BlokerDanych','../assets/bloker-danych/3-wynik-bez-danych.png','bloker-danych'],
  ['Web','Wycena remontu','../assets/renovations/rooms.webp','/dla/firm-remontowych/','Strona branżowa dla wykonawców i ich klientów.'],
  ['AI','AI-Hub','neural','ai-hub'],
  ['Multimedia','ContentPipeline','film','content-pipeline'],
  ['Nauka','Czarna dziura','../nauka/hole.webp','/nauka/czarna-dziura/','Interaktywna wizualizacja otoczenia czarnej dziury.'],
  ['Archiwum','Nowa Gadka','archive','nowa-gadka'],
  ['Infrastruktura','Homelab','cluster','homelab'],
  ['Nauka','Zegar pulsara','../nauka/pulse.webp','/nauka/zegar-pulsara/','Zobacz, jak z obrotu pulsara powstaje rytm impulsów.'],
  ['AI','AiResearchEngine','research','ai-research-engine'],
  ['Software','GUIOperator','operator','gui-operator'],
  ['Software','BlokerDanych · wykrywanie','../assets/bloker-danych/1-wykryte-dane-ciemny.png','bloker-danych','Ciemny motyw. Przed ukryciem danych sprawdź zaznaczenia w dokumencie.'],
  ['Software','BlokerDanych · jasny motyw','../assets/bloker-danych/2-jasny-motyw.png','bloker-danych','Porównaj czytelność zaznaczeń na jasnym i ciemnym tle.'],
  ['Web','Wyjaśnić 2021–2022','/experience-35/sejm.jpg','support-poll','Inicjatywa społeczna z sondażem poparcia. Fot. Kalinka261015, CC BY-SA 3.0 PL.'],
  ['Multimedia','3EN Creator','creator','creator']
 ]
 const categories=['Wszystkie','Software','AI','Web','Multimedia','Nauka','Infrastruktura','Archiwum']
 document.querySelector('#directory').onclick=()=>open(document.querySelector('#links').innerHTML)
 function archive({page,save}){
  page.innerHTML=pollMaterial
  for(const button of page.querySelectorAll('[data-jump]'))button.onclick=()=>{
   const el=page.querySelector('#'+button.dataset.jump)
   el.tabIndex=-1
   el.focus({preventScroll:true})
   el.scrollIntoView({block:'start'})
   save()
  }
 }
 const emblem='<div class="contactLogo" aria-hidden="true">'+Array.from(document.querySelectorAll('.brand path'),p=>'<svg viewBox="38 121 886 752" fill="white">'+p.outerHTML+'</svg>').join('')+'</div>'
 const heading=(n,title,subtitle,art='')=>`<div class="chapterHead"><div><div class="eyebrow">${n} &nbsp; / &nbsp; 3en4all</div><h1>${title}</h1><p>${subtitle}</p></div>${art}</div>`
 const viewer=document.querySelector('#viewer')
 const close='<button type="button" class="dismiss" aria-label="Zamknij podgląd">×</button>'
 function open(content,wide=false){
  viewer.className=wide?'wide':''
  viewer.innerHTML=close+content
  viewer.querySelector('.dismiss').onclick=()=>viewer.close()
  if(!viewer.open)viewer.showModal()
  viewer.querySelector('.dismiss').focus()
 }
 viewer.addEventListener('close',()=>{viewer.replaceChildren();viewer.onkeydown=viewer.ontouchstart=viewer.ontouchend=null})
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
 // Editorial diagrams use the local Hub's workflow and technology fields.
 const specs={
  film:['#ffbd91','ContentPipeline','content-pipeline'],
  neural:['#b8a5ff','AI-Hub','ai-hub'],
  research:['#89dfff','AiResearchEngine','ai-research-engine'],
  operator:['#6fe1bf','GUIOperator','gui-operator'],
  archive:['#ffd69b','Nowa Gadka','nowa-gadka',['1927','1954','1973'],'ZMIANY ADMINISTRACYJNE'],
  cluster:['#80dfed','Homelab','homelab',['Proxmox','TrueNAS','Docker'],'ŚRODOWISKO'],
  creator:['#ff9fc6','3EN Creator','creator',['Wideo','TikTok','Szkic'],'PRZYGOTOWANIE FILMU']
 }
 function cover(kind){

  if(kind==='/experience-35/sejm.jpg'||kind.startsWith('../'))return '<img loading="lazy" decoding="async" src="'+kind+'" alt="">'
  const [ink,title,id,labels,caption]=specs[kind]
  const steps=labels||catalog.items.find(p=>p.slug===id).steps.map(([name])=>name)
  const grid=Array.from({length:13},(_,i)=>`<path d="M${i*50} 0v340 M0 ${i*50}h600"/>`).join('')
  const nodes=steps.map((label,i)=>`<g transform="translate(${110+190*i} 211)"><circle r="20" fill="#121726" stroke="${ink}"/><circle r="6" fill="${ink}"/><text y="61" fill="white" text-anchor="middle" font-size="21">${label}</text></g>`).join('')
  return `<svg role="img" aria-label="${title} — ${steps.join(', ')}" viewBox="0 0 600 340"><rect width="600" height="340" fill="#101321"/><g stroke="${ink}" opacity=".085">${grid}</g><g font-family="Segoe UI, sans-serif"><text x="36" y="58" font-size="15" letter-spacing="3" fill="${ink}">${caption||'ETAPY PRACY'}</text><text x="34" y="119" font-size="48" font-weight="600" fill="white">${title}</text><g transform="translate(504 44) scale(.065) translate(-38 -121)" fill="${ink}">${document.querySelector('.brand svg').innerHTML}</g><path stroke="${ink}" d="M110 211H490"/>${nodes}</g></svg>`
 }
 function portfolio({page,state,save,byId,link}){
  const filter=state.portfolio||categories[0]
  page.innerHTML=heading('03','Portfolio','Od pierwszego pytania do gotowego narzędzia. Zobacz, jak działają moje projekty i z jakich technologii korzystam.')+`
  <div class="chips">${categories.map(c=>`<button aria-pressed="${c===filter}">${c}</button>`).join('')}</div>
  <p class="count" role="status"></p><div class="works"></div>`
  const wrap=page.querySelector('.works')
  let list=[],index=0
  function display(category){
   list=gallery.filter(g=>category==='Wszystkie'||g[0]===category)
   page.querySelector(".count").textContent=category+" · "+list.length+" / "+gallery.length
   wrap.innerHTML=list.map(([cat,title,src],n)=>`<button class="work" data-index="${n}"><div>${cover(src)}</div><span>${cat}</span><strong>${title} ↗</strong></button>`).join('')
  }
  display(filter)
  for(const b of page.querySelectorAll('.chips button'))b.onclick=()=>{
   state.portfolio=b.textContent
   for(const c of page.querySelectorAll('.chips button'))c.setAttribute('aria-pressed',c===b)
   display(state.portfolio);save()
  }
  function preview(n){
   index=(n+list.length)%list.length
   const [cat,title,src,target,description]=list[index]
   const project=byId(target)
   const tech=cat==='Nauka'?'JavaScript · Canvas':cat==='Web'?'HTML · CSS':src==='creator'?'Desktop · TikTok':project.tags.slice(0,4).join(' · ')
   const format=target==='bloker-danych'?'Zrzut aplikacji':src==='film'?'Kadr z archiwum wideo':src==='archive'?'Oś czasu':specs[src]?'Schemat projektu':'Podgląd'
   open(`<article class="lightbox"><div class="lightArt">${cover(src)}</div><div class="caption"><div><small>${cat} · ${index+1} / ${list.length}</small><h2>${title}</h2><p>${description||project.short}</p><small class="tech">${format} · ${tech}</small></div>
   <div class="slideLinks">${link(project?'Projekt w Hubie':'Otwórz realizację',project?'#projekt/'+target:target)}
   ${list.length>1?'<button aria-label="Poprzednia realizacja">←</button><button aria-label="Następna realizacja">→</button>':''}</div></div></article>`,true)
   // Same tab: embedded browsers block new ones, and Back returns to the portfolio.
   viewer.querySelector('.slideLinks a').removeAttribute('target')
   viewer.scrollTop=0
   const buttons=viewer.querySelectorAll('.slideLinks button')
   buttons.forEach((b,i)=>b.onclick=()=>preview(index+(i?1:-1)))
   viewer.onkeydown=e=>{
    if(!viewer.classList.contains('wide'))return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();preview(index+(e.key==='ArrowRight'?1:-1))}
   }
  }
  let start
  viewer.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
  viewer.ontouchend=e=>{
   if(!start||!viewer.classList.contains('wide')||list.length<2)return
   const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY
   if(Math.abs(x)>60&&Math.abs(x)>2*Math.abs(y))preview(index+(x<0?1:-1))
   start=null
  }
  wrap.onclick=e=>{const b=e.target.closest('.work');if(b)preview(+b.dataset.index)}
  wrap.onpointermove=e=>{
   const b=e.target.closest('.work')
   if(!b||!motion||e.pointerType!=='mouse')return
   const r=b.getBoundingClientRect()
   b.style.setProperty('--shift',((e.clientY-r.top)/r.height-.5)*-8+'%')
  }
  wrap.onpointerout=e=>e.target.closest('.work')?.style.removeProperty('--shift')
 }
 function business({page,state,save,link}){
  page.innerHTML=heading('04','Dla firm','Wybierz zadanie, które powtarza się w Twojej firmie. Zobacz, co można uprościć.')+`
  <div class="finder"><div><h2>Co zajmuje Ci czas?</h2>
  <div class="problems">${services.map(([,title,problem],i)=>`<button data-problem="${i}">${problem} <span>→</span></button>`).join('')}</div></div>
  <div class="solution" aria-live="polite"></div></div>
  <h2>Usługi</h2><div class="serviceGrid">${services.map(([slug,title])=>link(title,servicePath(slug))).join('')}</div>
  <h2>Branże</h2><div class="serviceGrid">${branches.map(([slug,title])=>link(title,'/dla/'+slug+'/')).join('')}</div>`
  const choices=page.querySelectorAll('[data-problem]')
  const examples=[
   ['Kalkulator VAT netto i brutto','/kalkulatory/vat-netto-brutto/'],
   ['Konwerter JSON do CSV','/narzedzia/json-csv/'],
   ['Job Scout · praca z pocztą','#projekt/job-scout'],
   ['Przeszukiwanie dokumentów','#projekt/rag'],
   ['Porównywarka tekstów','/narzedzia/porownanie-tekstow/'],
   ['Kalkulator kosztów serwera','/kalkulatory/koszt-serwera/'],
   ['Oferta dla biur nieruchomości','/dla/biur-nieruchomosci/'],
   ['ContentPipeline · montaż','#projekt/content-pipeline']
  ]
  const prompts=['Czym zajmuje się firma i czy wystawiała już fakturę w KSeF?','Ile plików łączysz i jakie kolumny powinien zawierać raport?','Co rozpoczyna zadanie i w którym systemie ma pojawić się wynik?','Jakie dokumenty przeszukujesz i o co pytasz najczęściej?','Z jakiego formatu korzysta dostawca i jak często zmienia ceny?','Co wpływa na cenę i kiedy obowiązuje rabat?','Ile osób obsługuje kalendarz i jak długo trwa spotkanie?','Jak długi jest odcinek i ile klipów chcesz z niego uzyskać?']
  function choose(i){
   const [slug,title,,desc]=services[i]
   for(const b of choices)b.setAttribute('aria-pressed',+b.dataset.problem===i)
   page.querySelector('.solution').innerHTML=`<div class="eyebrow">Propozycja · 0${i+1} / 0${services.length}</div><h2>${title}</h2><p>${desc}</p><p><strong>Na początek</strong> · ${prompts[i]}</p>
   <div class="resources">${link('Zobacz usługę',servicePath(slug))}<a data-topic="${title}" href="#kontakt">Zapytaj o usługę →</a></div><div class="relatedWork"><small>Powiązane materiały</small>${link(...examples[i])}</div>`
  }
  choose(state.problem||0)
  for(const button of choices)button.onclick=()=>{
   state.problem=+button.dataset.problem
   choose(state.problem);save()
   if(matchMedia('(max-width:760px)').matches)page.querySelector('.solution').scrollIntoView({block:'nearest',behavior:motion?'smooth':'instant'})
  }
 }
 function about({page,logs,byId,esc}){
  const paths=[
   ['Aplikacje na Windows','bloker-danych','sysmon','phishing-inspector'],
   ['Modele lokalne i AI','ai-hub','ai-research-engine','rag'],
   ['Sieci i systemy','homelab','openwrt','ceph'],
   ['Produkcja treści','content-pipeline','creator'],
   ['Automatyzacja','gui-operator','job-scout','iac']
  ]
  const events=[...logs].reverse().filter(l=>l.source==='Dziennik 3en4all'&&l.project!=='site'||l.source.endsWith('e06f2a8')||l.source.endsWith('f2a7dc5'))
  page.innerHTML=heading('05','Tu <i>TechM8.</i>','Tworzę narzędzia na Windows i sprawdzam, co można zrobić z AI na własnym komputerze. W BlokerzeDanych pomagam ukrywać informacje w plikach PDF. W archiwum Nowej Gadki pokazuję, jak zmieniały się granice miejscowości.')+`
  <div class="bioGrid"><div><h2>Obszary pracy</h2>
  ${paths.map(([name,...ids],n)=>`<details ${n===0?'open':''}><summary>${name}</summary><div>${ids.map(id=>`<a href="#projekt/${id}">${esc(byId(id).name)} ↗</a>`).join('')}</div></details>`).join('')}
  <div class="passions"><h2>Poza kodem</h2><a href="#projekt/nowa-gadka">Nowa Gadka · historia miejsca ↗</a><a href="#portfolio" data-gallery="Nauka">Astronomia · symulacje ↗</a></div></div>
  <div><h2>Historia projektów</h2><ol class="chronicle">${events.map(l=>`<li><time>${new Date(l.date).toLocaleDateString('pl-PL',{year:'numeric',month:'long',day:'numeric',timeZone:'Europe/Warsaw'})}</time><a href="${l.project==='site'?'#dziennik':'#projekt/'+l.project}">${esc(l.title)} ↗</a></li>`).join('')}</ol></div></div>
  <div class="memory"><div><h2>Od elektroniki do własnego laboratorium</h2><p>W domowym laboratorium łączę Proxmox, TrueNAS i Dockera. To tu spotykają się moje projekty z obszaru sieci, przechowywania danych i lokalnej AI.</p><a href="#projekt/homelab">Poznaj Homelab ↗</a></div><div class="frame"><img class="photo" loading="lazy" src="../assets/hero/plytka.jpg" alt="Elektronika z oryginalnej strony 3en4all"></div></div>`
 }
 function contact({page,state,esc}){
  const options=['Współpraca','Inicjatywa społeczna','Pytanie o aplikację','Portfolio','Inna sprawa',...services.map(s=>s[1])]
  const topic=options.includes(state.topic)?state.topic:options[0]
  page.innerHTML=heading('06','Porozmawiajmy','Opisz, co chcesz stworzyć albo które zadanie zajmuje Ci za dużo czasu. Możesz skopiować adres i przygotować szkic wiadomości.',emblem)+`
  <div class="contactGrid"><div><div class="eyebrow">E-mail</div><a id="mail" href="mailto:kontakt@3en4all.com">kontakt@3en4all.com</a>
  <button class="action" id="copyMail">Kopiuj adres</button><div id="copyStatus" role="status"></div>
  <div class="profiles"><a href="https://github.com/3en4all" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
  <a href="https://www.youtube.com/channel/UCcNvOYChIgAp_27uBIA1iDA" target="_blank" rel="noopener noreferrer">YouTube PL ↗</a><a href="https://www.youtube.com/channel/UCOTvg7Vh9vxxj1EGTAKXRYw" target="_blank" rel="noopener noreferrer">YouTube EN ↗</a>
  <a href="https://www.tiktok.com/@3en4all24domen" target="_blank" rel="noopener noreferrer">TikTok ↗</a></div></div>
  <div class="compose"><div class="eyebrow">Szkic wiadomości</div>
  <label>Cel kontaktu<select id="purpose">${options.map(o=>`<option ${o===topic?'selected':''}>${esc(o)}</option>`).join('')}</select></label>
  <label>Temat<input id="subject" readonly></label>
  <label>Treść<textarea id="message" rows="3" maxlength="800" spellcheck="false" autocomplete="off" placeholder="Opisz swój pomysł"></textarea></label>
  <output id="remaining" for="message">0 / 800</output><p>Przycisk „Otwórz w poczcie” przenosi temat i treść do Twojego programu pocztowego. Ta strona nie wysyła szkicu.</p>
  <div class="composeActions"><a id="mailDraft" class="action">Otwórz w poczcie ↗</a><button id="previewMessage" class="action">Podgląd wiadomości ↗</button></div></div></div>`
  const select=page.querySelector('#purpose'),subject=page.querySelector('#subject'),body=page.querySelector('#message')
  const draft=()=>{page.querySelector('#mailDraft').href='mailto:kontakt@3en4all.com?subject='+encodeURIComponent(subject.value)+(body.value?'&body='+encodeURIComponent(body.value.replace(/\n/g,'\r\n')):'')}
  body.oninput=()=>{page.querySelector("#remaining").textContent=body.value.length+" / 800";draft()}
  select.onchange=()=>{state.topic=select.value;subject.value='3en4all · '+select.value;body.placeholder=services.some(s=>s[1]===select.value)?"Jak dziś wykonujesz to zadanie? Co chcesz usprawnić?":"Opisz swój pomysł bez danych osobowych";draft()}
  select.onchange()
  page.querySelector('#copyMail').onclick=async()=>{
   const address=page.querySelector('#mail'),feedback=page.querySelector('#copyStatus')
   try{await navigator.clipboard.writeText(address.textContent);feedback.textContent='Adres skopiowany.'}
   catch{
    const range=document.createRange()
    range.selectNodeContents(address)
    getSelection().removeAllRanges();getSelection().addRange(range)
    feedback.textContent='Adres zaznaczony. Wybierz Kopiuj lub naciśnij Ctrl+C.'
   }
  }
  page.querySelector('#previewMessage').onclick=()=>{
   open('<article><small>Podgląd · bez wysyłki</small><h2></h2><p>Do: kontakt@3en4all.com</p><pre></pre></article>')
   viewer.querySelector('h2').textContent=subject.value
   viewer.querySelector('pre').textContent=body.value||'Brak treści.'
  }
 }
 return {names,colors,show(name,context){
  context.hub.style.setProperty('--tone',colors[name])
  ;({sprzeciw:archive,portfolio,'dla-firm':business,'o-mnie':about,kontakt:contact})[name](context)
 }}
})()
