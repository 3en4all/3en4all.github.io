'use strict';
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
function catalogue(){
  const field=$('.search input'),buttons=all('[data-filter]'),cards=all('.card');
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ł','l');
  const tags=['prad pc energia kwh','prad kwh sprzet','prad nas homelab','download internet predkosc','upload internet predkosc','kamera dysk karta pamieci','kompresja mp4','limit mp4'];
  function filter(){
    const category=$('[aria-pressed=true]').dataset.filter;
    const words=norm(field.value.trim()).split(/\s+/);
    let count=0;
    cards.forEach((card,i)=>{
      const text=norm(card.innerText+' '+card.pathname+' '+tags[i]);
      card.hidden=(category!=='Wszystkie'&&card.dataset.group!==category)||!words.every(w=>text.includes(w));
      if(!card.hidden)count++;
    });
    $('output').textContent=count+' '+(count===1?'kalkulator':count>=2&&count<=4?'kalkulatory':'kalkulatorów');
    $('#none').hidden=!!count;
  }
  buttons.forEach(b=>b.onclick=()=>{
    buttons.forEach(i=>i.setAttribute('aria-pressed',String(i===b)));
    filter();
  });
  field.oninput=filter;
  $('#none button').onclick=()=>{field.value='';buttons[0].click();field.focus()};
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&document.activeElement!==field&&!e.ctrlKey&&!e.metaKey){e.preventDefault();field.focus()}
  });
  window.addEventListener('pageshow',filter);
}
const fmt=(n,d=3)=>n.toLocaleString('pl-PL',{maximumFractionDigits:d});
const unit=(n,u)=>n>0&&n<.001?'< 0,001 '+u:fmt(n)+' '+u;
const money=x=>x>0&&x<.005?'< 0,01 zł':x.toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2})+' zł';
const size=b=>b>=1e9?unit(b/1e9,'GB'):b>=1e6?unit(b/1e6,'MB'):unit(b/1000,'kB');
const factor={MB:1e6,GB:1e9,MiB:2**20,GiB:2**30,'Mb/s':1,'MB/s':8,'Gb/s':1000};
function duration(seconds){
  if(seconds<1)return '< 1 s';
  let n=Math.round(seconds);
  return [[86400,'d'],[3600,'godz.'],[60,'min'],[1,'s']].map(([scale,label])=>{
    const value=Math.floor(n/scale);n%=scale;
    return value?fmt(value)+' '+label:'';
  }).filter(Boolean).join(' ');
}
function energy(kwh,price){
  return [['Koszt za 30 dni',money(kwh*30*price)],['Energia na dobę',unit(kwh,'kWh')],['Koszt dzienny',money(kwh*price)],['Zużycie przez 30 dni',unit(kwh*30,'kWh')],['Koszt za 365 dni',money(kwh*365*price)]];
}
function transfer(bytes,rate,percent){
  const speed=rate*percent/100;
  return [['Czas transferu',duration(bytes*8/(speed*1e6))],['Rozmiar danych',size(bytes)],['Realna prędkość',unit(speed,'Mb/s')],['Megabajty na sekundę',unit(speed/8,'MB/s')],['Czas przy pełnej prędkości',duration(bytes*8/(rate*1e6))]];
}
function calculate(id,[a,b,c,d,e],units){
  switch(id){
    case 'koszt-komputera':return energy((a*b+c*(24-b))/1000,d);
    case 'zuzycie-pradu':{
      const kwh=a*b*c*d/1000;
      return [['Zużycie w wybranym okresie',unit(kwh,'kWh')],['Koszt za cały okres',money(kwh*e)],['Energia na dobę',unit(kwh/d,'kWh')],['Łączna moc',unit(a*c,'W')]];
    }
    case 'koszt-serwera':return [...energy((a+b*c)*24/1000,d),['Łączna moc',unit(a+b*c,'W')],['Koszt dysków za 30 dni',money(b*c*24*30*d/1000)]];
    case 'czas-pobierania':return transfer(a*factor[units[0]],b*factor[units[1]],c);
    case 'czas-wysylania':return transfer(a*b*factor[units[1]],c*factor[units[2]],d);
    case 'miejsce-na-nagrania-4k':{
      const bytes=a*60*b*1e6/8,total=bytes*c;
      return [['Miejsce z zapasem',size(total*(1+d/100))],['Jedna kamera',size(bytes)],['Wszystkie nagrania',size(total)],['Dodatkowy zapas',size(total*d/100)],['Pojemność w GiB',unit(total*(1+d/100)/2**30,'GiB')]];
    }
    case 'rozmiar-filmu':{
      const bytes=a*60*(b*1e6+c*1000)/8,original=d*factor[units[3]];
      return [['Szacowany rozmiar',size(bytes)],['Łączny bitrate',unit(b+c/1000,'Mb/s')],['Oryginał',size(original)],[bytes<=original?'Oszczędność':'Wzrost rozmiaru',size(Math.abs(original-bytes))],['Zmiana',fmt((bytes/original-1)*100,2)+'%']];
    }
    case 'bitrate-wideo':{
      const limit=a*factor[units[0]],seconds=b*60;
      const kbps=Math.floor(limit*(100-d)*8/(100*seconds*1000)-c);
      if(kbps<1)throw Error('Limit nie wystarcza na obraz i dźwięk. Zwiększ rozmiar pliku lub skróć film.');
      return [['Bitrate obrazu',unit(kbps,'kb/s')],['W megabitach',unit(kbps/1000,'Mb/s')],['Obraz i dźwięk',size((kbps+c)*1000*seconds/8)],['Rezerwa',size(limit*d/100)]];
    }
  }
}
// Dane przykładu w adresie: #d=50,300,90&u=GB,Mb/s
function packState(values,units){
  const u=units.filter(Boolean);
  return 'd='+values.join(',')+(u.length?'&u='+u.join(','):'');
}
function readState(hash){
  const p=new URLSearchParams(hash.slice(1)),d=p.get('d');
  return d?{values:d.split(','),units:(p.get('u')||'').split(',')}:null;
}
function calculator(){
  const fields=all('.field'),inputs=all('.field input'),result=$('#result');
  const share=document.createElement('button');share.id='share';share.textContent='Kopiuj link z danymi';
  $('#copy').after(share);
  function load(){
    const state=readState(location.hash);
    if(!state||state.values.length!==inputs.length)return;
    inputs.forEach((input,i)=>input.value=state.values[i]);
    all('.field select').forEach((select,i)=>{
      if([...select.options].some(o=>o.value===state.units[i]))select.value=state.units[i];
    });
  }
  function update(){
    result.replaceChildren();$('#feedback').textContent='';
    try{
      inputs.forEach(input=>{
        if(!input.validity.valid){
          const label=input.labels[0].textContent;
          throw Error(label+' — wpisz '+(input.step==='1'?'liczbę całkowitą':'wartość')+' od '+fmt(+input.min)+' do '+fmt(+input.max)+'.');
        }
      });
      const lines=calculate(document.body.dataset.calc,inputs.map(input=>input.valueAsNumber),fields.map(f=>f.querySelector('select')?.value));
      for(const [i,[label,value]] of lines.entries()){
        const row=document.createElement('div'),key=document.createElement(i?'span':'h2'),val=document.createElement(i?'b':'strong');
        if(i)row.className='line';
        key.textContent=label;val.textContent=value;row.append(key,val);result.append(row);
      }
      $('#copy').hidden=share.hidden=false;
    }catch(err){
      const p=document.createElement('p');p.className='warning';p.textContent=err.message;result.append(p);
      $('#copy').hidden=share.hidden=true;
    }
  }
  $('.calc').addEventListener('input',update);
  $('#reset').onclick=()=>{
    inputs.forEach(input=>input.value=input.defaultValue);
    all('select').forEach(el=>el.selectedIndex=0);update();
  };
  $('#copy').onclick=async()=>{
    try{
      const text=[$('h1').innerText,...[...result.children].map(r=>r.firstChild.textContent+': '+r.lastChild.textContent)].join('\n');
      await navigator.clipboard.writeText(text);$('#feedback').textContent='Skopiowano wynik.';
    }catch{
      const range=document.createRange();range.selectNodeContents(result);
      const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
      $('#feedback').textContent='Zaznaczono wynik. Skopiuj go ręcznie.';
    }
  };
  share.onclick=async()=>{
    const url=location.origin+location.pathname+'#'+packState(inputs.map(i=>i.value),all('.field select').map(s=>s.value));
    try{await navigator.clipboard.writeText(url);$('#feedback').textContent='Skopiowano link.';}
    catch{history.replaceState(null,'',url);$('#feedback').textContent='Skopiuj adres z paska przeglądarki.';}
  };
  load();update();window.addEventListener('pageshow',update);
  window.addEventListener('hashchange',()=>{load();update()});
}
if(typeof document!=='undefined') document.body.dataset.calc?calculator():catalogue();
if(typeof module!=='undefined')module.exports={calculate,duration,packState,readState};
