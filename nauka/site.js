const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let english = false;
// Browsers may block storage. The language then lasts until the page is left.
try { english = localStorage.getItem('techm8-language') === 'en'; } catch {}
const tr = (pl,en) => english ? en : pl;
function language(){
  document.documentElement.lang = tr('pl','en');
  document.querySelectorAll('[data-en]').forEach(el=>{
    el.dataset.pl ??= el.textContent;
    el.textContent = tr(el.dataset.pl,el.dataset.en);
  });
  $('#lang').textContent = tr('EN','PL');
  if ($('input[type=search]')) {
    const field = $('input[type=search]');
    field.placeholder = tr('Szukaj artykułów…','Search articles…');
    field.setAttribute('aria-label',field.placeholder);
  }
  window.dispatchEvent(new Event('scienceLanguage'));
}
$('#lang').onclick=()=>{
  english=!english;
  try { localStorage.setItem('techm8-language',tr('pl','en')); } catch {}
  language();
};
language();

if ($('#list')) {
  const field=$('input[type=search]');
  const rows=[...document.querySelectorAll('#list a')];
  const buttons=[...document.querySelectorAll('[data-cat]')];
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l');
  function filter(){
    const category=$('[data-cat][aria-pressed=true]').dataset.cat;
    const query=normalize(field.value.trim());
    for(const row of rows){
      row.hidden=(category!=='Wszystkie' && row.dataset.topic!==category) ||
        !normalize(row.textContent+' '+row.pathname).includes(query);
    }
    $('#empty').hidden=rows.some(row=>!row.hidden);
  }
  buttons.forEach(btn=>btn.onclick=()=>{
    buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===btn)));
    filter();
  });
  field.oninput=filter;
  window.addEventListener('scienceLanguage',filter);
  $('#random').onclick=()=>location.assign(rows[Math.floor(Math.random()*rows.length)].href);
  const c=$('#stars'), ctx=c.getContext('2d');
  const stars=Array.from({length:145},()=>[Math.random(),Math.random(),Math.random()*6.28]);
  function sparkle(time){
    if(c.width!==c.clientWidth || c.height!==c.clientHeight){
      c.width=c.clientWidth;c.height=c.clientHeight;
    }
    ctx.clearRect(0,0,c.width,c.height);
    ctx.fillStyle='#dafbff';
    for(const [x,y,a] of stars){
      ctx.globalAlpha=.45+.4*Math.sin(a+time*.001);
      ctx.fillRect(x*c.width,y*c.height,1.6,1.6);
    }
    if(!reduced) requestAnimationFrame(sparkle);
  }
  sparkle(0);
  // Keep the seven HTML links usable when the public catalogue is offline.
  async function loadNewArticles(){
    const response=await fetch(SUPABASE_URL+'/rest/v1/research?select=*&order=id.asc',{
      headers:{apikey:SUPABASE_ANON_KEY},signal:AbortSignal.timeout(6000)
    });
    if(!response.ok) return;
    const known=new Set(rows.map(a=>a.pathname));
    for(const entry of await response.json()){
      const url=new URL(entry.url,'https://3en4all.com/');
      if(url.origin!=='https://3en4all.com'||!/^\/research\/[\w-]+\.html$/.test(url.pathname)||known.has(url.pathname)||!entry.title) continue;
      const tags=String(entry.tags).toLowerCase();
      const cat=/kosmos|astro|planet|pulsar|wszech/.test(tags)?'Kosmos':/tech|robot|informat/.test(tags)?'Technologia':'Fizyka';
      const a=document.createElement('a');
      a.href=url.pathname;
      a.dataset.topic=cat;
      const label=document.createElement('i');
      label.append($( '[data-cat="'+cat+'"] span').cloneNode(true));
      const title=document.createElement('span');
      title.textContent=entry.title;
      title.dataset.en=entry.title_en||entry.title;
      const arrow=document.createElement('strong');
      arrow.textContent='↗';
      a.append(label,title,arrow);
      $('#list').prepend(a);
      rows.unshift(a);
      known.add(url.pathname);
    }
    language();
  }
  loadNewArticles().catch(()=>console.warn('Katalog lokalny / Offline catalogue'));

  const questions=[
    ['Która planeta najszybciej obiega Słońce?','Which planet orbits the Sun fastest?',['Mars','Merkury','Wenus'],['Mars','Mercury','Venus'],1,
    'Merkury potrzebuje na pełne okrążenie około 88 ziemskich dni.','Mercury completes an orbit in about 88 Earth days.'],
    ['Ile trwa obrót pulsara o częstotliwości 10 Hz?','How long is one rotation at 10 Hz?',['100 ms','10 ms','1 s'],null,0,
    'Dziesięć obrotów w sekundę oznacza 0,1 sekundy na obrót.','Ten turns per second means 0.1 seconds per turn.'],
    ['Jak zmieni się promień horyzontu nierotującej czarnej dziury po podwojeniu masy?','What happens to the horizon radius of a non-rotating black hole if its mass doubles?',['Zmaleje','Nie zmieni się','Podwoi się'],['It shrinks','It stays the same','It doubles'],2,
    'Promień Schwarzschilda jest wprost proporcjonalny do masy.','The Schwarzschild radius is proportional to mass.']
  ];
  const [pl,en,choices,translations,answer,why,whyEn]=questions[Math.floor(Date.now()/86400000)%questions.length];
  let selected=-1;
  function quiz(){
    $('#question').textContent=tr(pl,en);
    $('#choices').replaceChildren(...tr(choices,translations||choices).map((text,i)=>{
      const button=document.createElement('button');
      button.textContent=text;
      button.setAttribute('aria-pressed',String(i===selected));
      button.onclick=()=>{selected=i;quiz();$('#choices').children[i].focus({preventScroll:true})};
      return button;
    }));
    $('#answer').textContent=selected<0?'':(selected===answer?tr('Brawo! ','Correct! '):tr('Spróbuj ponownie. ','Try again. '))+tr(why,whyEn);
  }
  window.addEventListener('scienceLanguage',quiz);
  quiz();
}