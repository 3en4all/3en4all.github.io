'use strict';
const $=s=>document.querySelector(s);
const tool=document.body.dataset.tool;
const work=$('#work');
function catalogue(){
  const field=$('input[type=search]');
  const cards=[...document.querySelectorAll('.card')];
  const buttons=[...document.querySelectorAll('[data-filter]')];
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ł','l');
  function filter(){
    const category=$('[aria-pressed=true]').dataset.filter;
    const words=norm(field.value.trim()).split(/\s+/);
    let count=0;
    for(const card of cards){
      const text=norm(card.textContent+' '+card.pathname+' '+(card.dataset.keywords||''));
      card.hidden=(category!=='Wszystkie'&&card.dataset.group!==category)||!words.every(w=>text.includes(w));
      if(!card.hidden) count++;
    }
    $('output').textContent=count+' '+(count===1?'narzędzie':count>=2&&count<=4?'narzędzia':'narzędzi');
    $('#none').hidden=count>0;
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
const statusText=msg=>$('#status').textContent=msg;
const errorText=msg=>$('#error').textContent=msg;
function clear(){errorText('');statusText('')}
function requireValue(test,msg){if(!test)throw new Error(msg)}
function action(fn){
  return async ()=>{
    clear();
    try{await fn()}catch(err){errorText(err.message||'Nie udało się przetworzyć danych.')}
  };
}
function copyButton(){
  $('#copy').onclick=action(async()=>{
    const out=$('#out');
    requireValue(out.value,'Najpierw utwórz wynik.');
    try{await navigator.clipboard.writeText(out.value);statusText('Skopiowano do schowka.')}
    catch{out.select();statusText('Zaznaczono wynik. Skopiuj go skrótem Ctrl+C.')}
  });
}
function save(blob,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function result(label='Wynik'){
  return '<label>'+label+'<textarea id="out" readonly spellcheck="false" rows="4"></textarea></label><div class="row"><button id="copy">Kopiuj wynik</button><button id="save">Pobierz plik</button></div>';
}
function outputActions(name,type){
  copyButton();
  $('#save').onclick=action(()=>{
    const text=$('#out').value;
    requireValue(text,'Najpierw utwórz wynik.');
    save(new Blob([type==='text/csv'?'\ufeff':'',text],{type:type+';charset=utf-8'}),name);
  });
}
const sampleButton='<button id="sample">Wstaw przykład</button>';
function qr(){
  work.innerHTML='<div class="two"><div class="stack"><label>Tekst lub adres URL<textarea id="source" placeholder="https://3en4all.com/" rows="5" spellcheck="false"></textarea></label><label>Korekcja błędów<select id="level"><option value="M">Średnia (M)</option><option value="L">Niska (L)</option><option value="Q">Podwyższona (Q)</option><option value="H">Wysoka (H)</option></select></label><div class="row"><button class="primary" id="make">Generuj kod QR</button>'+sampleButton+'</div></div><div class="stack"><canvas aria-label="Wygenerowany kod QR" hidden></canvas><button id="save" hidden>Pobierz PNG</button></div></div>';
  const c=$('canvas'),s=$('#source');
  function clearQR(){clear();c.hidden=$('#save').hidden=true}
  s.oninput=$('#level').onchange=clearQR;
  $('#make').onclick=action(()=>{
    clearQR();requireValue(s.value.trim(),'Wpisz tekst lub adres URL.');
    requireValue(s.value.length<=2953,'Za dużo danych. Skróć tekst.');
    qrcode.stringToBytes=text=>Array.from(new TextEncoder().encode(text));
    const code=qrcode(0,$('#level').value);
    code.addData(s.value,'Byte');
    try{code.make()}catch{throw Error('Kod nie mieści tylu danych. Skróć tekst lub zmniejsz korekcję błędów.')}
    const n=code.getModuleCount(),k=Math.ceil(900/(n+8));
    c.width=c.height=(n+8)*k;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#000';
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(code.isDark(i,j))ctx.fillRect((j+4)*k,(i+4)*k,k,k);
    c.hidden=$('#save').hidden=false;
    statusText('Kod gotowy · '+c.width+' × '+c.height+' px');
  });
  $('#sample').onclick=()=>{s.value='https://3en4all.com/';$('#make').click()};
  $('#save').onclick=()=>c.toBlob(blob=>blob?save(blob,'kod-qr.png'):errorText('Błąd zapisu PNG.'));
}
function generators(){
  const password=tool==='generator-hasel';
  const sets=['abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ','0123456789','!@#$%&*+-=?_:.'];
  const names=['Małe litery','Wielkie litery','Cyfry','Symbole'];
  work.innerHTML=password?'<label>Długość hasła <span id="length">20</span><input type="range" min="8" max="128" value="20"></label><div class="row">'+names.map(n=>'<label class="check"><input type="checkbox" checked>'+n+'</label>').join('')+'</div>':'<label>Liczba identyfikatorów<input type="number" value="5" min="1" max="100"></label>';
  work.insertAdjacentHTML('beforeend','<div class="row"><button class="primary" id="make">'+(password?'Generuj hasło':'Generuj UUID')+'</button></div>'+result(password?'Hasło':'Identyfikatory UUID'));
  if(password){$('#save').remove();copyButton()}
  else outputActions('uuid.txt','text/plain');
  function random(n){
    const value=new Uint32Array(1);
    const limit=2**32-2**32%n;
    do{crypto.getRandomValues(value)}while(value[0]>=limit);
    return value[0]%n;
  }
  const pick=s=>s[random(s.length)];
  $('#make').onclick=action(()=>{
    const n=$('input').valueAsNumber;
    $('#out').value='';
    if(!password){
      requireValue(Number.isInteger(n)&&n>=1&&n<=100,'Wpisz liczbę całkowitą od 1 do 100.');
      $('#out').value=Array.from({length:n},()=>crypto.randomUUID()).join('\n');
    }else{
      const selected=sets.filter((_,i)=>document.querySelectorAll('.check input')[i].checked);
      requireValue(selected.length,'Wybierz przynajmniej jedną grupę znaków.');
      const chars=selected.map(pick),pool=selected.join('');
      while(chars.length<n)chars.push(pick(pool));
      for(let i=n-1;i>0;i--){const j=random(i+1);[chars[i],chars[j]]=[chars[j],chars[i]]}
      $('#out').value=chars.join('');
    }
  });
  work.oninput=e=>{
    if(e.target.id==='out')return;
    clear();$('#out').value='';
    if(password)$('#length').textContent=$('input').value;
  };
  $('#make').click();
}
function countText(){
  work.innerHTML='<label>Twój tekst<textarea id="source" rows="8" placeholder="Wpisz lub wklej tekst…"></textarea></label><div class="metrics" aria-live="polite"></div><div class="row">'+sampleButton+'<button id="clear">Wyczyść</button></div>';
  const s=$('#source');
  const segmenter=new Intl.Segmenter('pl',{granularity:'grapheme'});
  function update(){
    const text=s.value;
    let chars=0,letters=0;
    for(const {segment} of segmenter.segment(text)){chars++;if(/\S/.test(segment))letters++}
    const counts=[text.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu)?.length||0,chars,letters,text?text.split('\n').length:0];
    $('.metrics').innerHTML=['Słowa','Znaki','Bez białych znaków','Wiersze'].map((l,i)=>'<div><b>'+counts[i]+'</b>'+l+'</div>').join('');
  }
  s.oninput=update;$('#sample').onclick=()=>{s.value='Nauka i technologia\nOdkrywaj kosmos!';update()};
  $('#clear').onclick=()=>{s.value='';update();s.focus()};update();
}
function formatJSON(text,indent){
  JSON.parse(text);
  let result='',depth=0,quoted=false,escaped=false,prev='';
  const line=()=>indent?'\n'+' '.repeat(indent*depth):'';
  for(const c of text){
    if(quoted){
      result+=c;
      if(escaped)escaped=false;
      else if(c==='\\')escaped=true;
      else if(c==='"')quoted=false;
      continue;
    }
    if(/\s/.test(c))continue;
    const close=c===']'||c==='}';
    if(close)depth--;
    const open=prev==='['||prev==='{';
    if((open&&!close)||(close&&!open)||prev===',')result+=line();
    if(c==='{'||c==='[')depth++;
    if(c==='"')quoted=true;
    result+=c===':'&&indent?': ':c;prev=c;
    requireValue(result.length<10_000_000,'Za duży wynik. Wybierz zapis zwarty.');
  }
  return result;
}
function csv(text,sep){
  const rows=JSON.parse(text);
  requireValue(Array.isArray(rows)&&rows.length&&rows.every(r=>r&&typeof r==='object'&&!Array.isArray(r)),'Wklej niepustą tablicę obiektów JSON.');
  const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  requireValue(keys.length&&keys.length*rows.length<=500000,'Brak kolumn lub za dużo komórek (maks. 500 000).');
  function cell(v){
    let s=v===null||v===undefined?'':typeof v==='object'?JSON.stringify(v):String(v);
    if(typeof v==='string'&&/^\s*[=+\-@\t\r\n]/.test(s))s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  }
  return [keys.map(cell).join(sep),...rows.map(row=>keys.map(k=>cell(Object.hasOwn(row,k)?row[k]:null)).join(sep))].join('\r\n');
}
function dataTool(){
  const convert=tool==='json-csv';
  const options=convert?'<option value=";">Średnik</option><option value=",">Przecinek</option>':'<option value="2">2 spacje</option><option value="4">4 spacje</option><option value="0">Zapis zwarty</option>';
  work.innerHTML='<label>Źródłowy JSON<textarea id="source" spellcheck="false" rows="5" placeholder="Wklej dane JSON…"></textarea></label><div class="row"><select aria-label="'+(convert?'Separator':'Wcięcia')+'">'+options+'</select><button class="primary" id="make">'+(convert?'Konwertuj na CSV':'Formatuj JSON')+'</button>'+sampleButton+'</div>'+result(convert?'CSV':'JSON');
  const source=$('#source'),out=$('#out');
  source.oninput=$('select').onchange=()=>{clear();out.value=''};
  $('#make').onclick=action(()=>{
    out.value='';
    requireValue(source.value.trim(),'Wklej dane JSON.');
    requireValue(source.value.length<=2000000,'Maksymalnie 2 miliony znaków.');
    const option=$('select').value;
    try{out.value=convert?csv(source.value,option):formatJSON(source.value,Number(option))}
    catch(e){if(e instanceof SyntaxError)throw Error('Niepoprawny JSON. '+e.message);throw e}
  });
  $('#sample').onclick=()=>{source.value='[{"miasto":"Łódź","liczba":12},{"miasto":"Gdańsk","liczba":7}]';$('#make').click()};
  outputActions(convert?'tabela.csv':'dane.json',convert?'text/csv':'application/json');
}
function compare(){
  work.innerHTML='<div class="two"><label>Wersja pierwotna<textarea rows="7"></textarea></label><label>Nowa wersja<textarea rows="7"></textarea></label></div><div class="row"><button id="make" class="primary">Porównaj</button>'+sampleButton+'</div><pre hidden></pre>';
  const [a,b]=document.querySelectorAll('textarea'),out=$('pre');
  work.oninput=()=>{clear();out.hidden=true};
  $('#sample').onclick=()=>{a.value='Ziemia\nMars\nJowisz';b.value='Ziemia\nWenus\nJowisz';$('#make').click()};
  $('#make').onclick=action(()=>{
    out.hidden=true;out.replaceChildren();
    requireValue(a.value||b.value,'Wpisz tekst do porównania.');
    const x=a.value?a.value.split('\n'):[],y=b.value?b.value.split('\n'):[];
    const m=x.length,n=y.length;
    requireValue(m<=2000&&n<=2000,'Porównaj do 2000 wierszy w każdej wersji.');
    const table=Array.from({length:m+1},()=>new Uint16Array(n+1));
    for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)
      table[i][j]=x[i]===y[j]?1+table[i+1][j+1]:Math.max(table[i+1][j],table[i][j+1]);
    let i=0,j=0,add=0,del=0;
    while(i<m||j<n){
      const line=document.createElement('span');
      if(i<m&&j<n&&x[i]===y[j]){line.textContent='  '+x[i++];j++}
      else if(i<m&&(j===n||table[i+1][j]>=table[i][j+1])){
        line.className='removed';line.textContent='− '+x[i++];del++;
      }else{line.className='highlight';line.textContent='+ '+y[j++];add++}
      out.append(line,'\n');
    }
    out.hidden=false;statusText(add+del?'Dodano: '+add+' · Usunięto: '+del:'Teksty są identyczne.');
  });
}
function photos(){
  const resize=tool==='zmiana-rozmiaru-zdjec',convert=tool==='webp-jpg';
  const accepted=convert?'image/webp':'image/jpeg,image/png,image/webp';
  const opts=resize?'<label>Szerokość w pikselach<input type="number" min="1" max="8192"></label><label>Format wyniku<select><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></label>':
    (convert?'':'<label>Format<select><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option></select></label>')+
    '<label>Jakość <span id="quality">80%</span><input type="range" min="1" max="100" value="80"></label>';
  work.innerHTML='<label>Wybierz obraz '+(convert?'WebP':'JPG, PNG lub WebP')+'<input type="file" accept="'+accepted+'"></label><div class="row">'+opts+'</div><div class="row"><button id="make" class="primary">'+(resize?'Zmień rozmiar':convert?'Konwertuj na JPG':'Kompresuj')+'</button>'+sampleButton+'</div><div class="two"><div><p id="before"></p><img class="result" alt="Oryginał" hidden></div><div><p id="after"></p><img class="result" alt="Wynik" hidden></div></div><div><button hidden id="save">Pobierz obraz</button></div>';
  const file=$('input[type=file]'),width=$('input[type=number]'),quality=$('input[type=range]');
  const [original,output]=document.querySelectorAll('img');
  let source=null,blob=null,version=0;
  const bytes=n=>n.toLocaleString('pl-PL')+' B';
  function release(img){
    if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src);
    img.removeAttribute('src');img.hidden=true;
  }
  function invalidate(){
    clear();version++;blob=null;release(output);$('#after').textContent='';$('#save').hidden=true;
    if(quality)$('#quality').textContent=quality.value+'%';
  }
  for(const el of document.querySelectorAll('select,input[type=range],input[type=number]'))el.oninput=invalidate;
  async function load(f){
    invalidate();source=null;release(original);$('#before').textContent='';
    if(!f)return;
    const id=version;
    requireValue(accepted.split(',').includes(f.type),'Nieobsługiwany format obrazu.');
    requireValue(f.size<=40*1024*1024,'Plik może mieć maksymalnie 40 MB.');
    original.src=URL.createObjectURL(f);
    try{await original.decode()}catch{if(id===version)throw Error('Nie można odczytać obrazu.');return}
    if(id!==version)return;
    const w=original.naturalWidth,h=original.naturalHeight;
    requireValue(w*h<=40000000,'Maksymalny rozmiar obrazu to 40 megapikseli.');
    if(width)width.value=Math.min(w,1200);
    original.hidden=false;source=f;
    $('#before').textContent='Oryginał · '+w+' × '+h+' · '+bytes(f.size);
  }
  file.onchange=action(()=>load(file.files[0]));
  $('#sample').onclick=action(async()=>{
    file.value='';
    const demo=new Image();demo.src='/nauka/orbit.webp';await demo.decode();
    const c=document.createElement('canvas');c.width=1280;c.height=560;
    c.getContext('2d').drawImage(demo,0,0,c.width,c.height);
    const example=await new Promise(resolve=>c.toBlob(resolve,'image/webp',.98));
    await load(example);
  });
  $('#make').onclick=action(async()=>{
    invalidate();const id=version;
    requireValue(source,'Najpierw wybierz obraz lub wstaw przykład.');
    const w=resize?width.valueAsNumber:original.naturalWidth;
    const h=Math.max(1,Math.round(original.naturalHeight*w/original.naturalWidth));
    requireValue(Number.isInteger(w)&&w>0&&w<=8192&&h<=8192&&w*h<=32000000,'Wymiary wyniku muszą mieścić się w zakresie 1–8192 px i do 32 megapikseli.');
    const type=convert?'image/jpeg':$('select').value;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d');
    if(type==='image/jpeg'){ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
    ctx.imageSmoothingQuality='high';ctx.drawImage(original,0,0,w,h);
    const data=await new Promise(resolve=>c.toBlob(resolve,type,quality?quality.value/100:undefined));
    if(version!==id)return;
    requireValue(data&&data.type===type,'Przeglądarka nie obsługuje tego formatu wyjściowego.');
    blob=data;output.src=URL.createObjectURL(blob);output.hidden=false;
    const delta=100*(blob.size/source.size-1);
    $('#after').textContent='Wynik · '+w+' × '+h+' · '+bytes(blob.size);
    $('#save').hidden=false;
    statusText('Zmiana wielkości pliku: '+(delta>0?'+':'')+delta.toFixed(1)+'%');
  });
  $('#save').onclick=()=>save(blob,'obraz.'+blob.type.split('/')[1].replace('jpeg','jpg'));
}
switch(tool){
  case '':catalogue();break;
  case 'generator-qr':qr();break;
  case 'generator-hasel':case 'generator-uuid':generators();break;
  case 'licznik-znakow':countText();break;
  case 'porownanie-tekstow':compare();break;
  case 'formatowanie-json':case 'json-csv':dataTool();break;
  case 'suma-kontrolna':case 'csv-json':case 'usuwanie-metadanych':break; // nowe.js
  default:photos();
}
