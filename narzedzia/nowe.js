'use strict';
// CSV wg RFC 4180: pola w cudzysłowie mogą zawierać separator i nowe wiersze.
function parseCsv(text,sep){
  const rows=[];
  let row=[],cell='',quoted=false;
  for(let i=text.charCodeAt(0)===0xfeff?1:0;i<text.length;i++){
    const c=text[i];
    if(quoted){
      if(c!=='"')cell+=c;
      else if(text[i+1]==='"'){cell+='"';i++}
      else quoted=false;
    }else if(c==='"'&&cell==='')quoted=true;
    else if(c===sep){row.push(cell);cell=''}
    else if(c==='\n'||c==='\r'){
      if(c==='\r'&&text[i+1]==='\n')i++;
      row.push(cell);rows.push(row);row=[];cell='';
    }else cell+=c;
  }
  if(quoted)throw Error('Brakuje zamykającego cudzysłowu.');
  if(cell!==''||row.length){row.push(cell);rows.push(row)}
  return rows.filter(r=>r.length>1||r[0]!=='');
}
function guessSeparator(text){
  const first=text.split(/\r?\n/,1)[0].replace(/"[^"]*"/g,'');
  return [';',',','\t'].map(s=>[s,first.split(s).length]).sort((a,b)=>b[1]-a[1])[0][0];
}
function csvToJson(text,sep,numbers){
  const rows=parseCsv(text,sep||guessSeparator(text));
  if(rows.length<2)throw Error('Potrzebny jest wiersz nagłówków i przynajmniej jeden wiersz danych.');
  const seen=new Map();
  const keys=rows[0].map((k,i)=>{
    let name=k.trim()||'kolumna'+(i+1);
    while(seen.has(name))name+='_'+(i+1);
    seen.set(name,true);return name;
  });
  return rows.slice(1).map((r,n)=>{
    if(r.length>keys.length)throw Error('Wiersz '+(n+2)+' ma więcej pól niż nagłówek. Sprawdź separator.');
    return Object.fromEntries(keys.map((k,i)=>{
      let v=r[i]??'';
      // Zera wiodące i długie numery zostają napisami.
      if(numbers){
        if(v==='true'||v==='false')v=v==='true';
        else if(/^-?(0|[1-9]\d*)(\.\d+)?$/.test(v)&&v.replace(/\D/g,'').length<=15)v=Number(v);
      }
      return [k,v];
    }));
  });
}

const ascii=(b,from,len)=>String.fromCharCode(...b.subarray(from,from+len));
function concat(parts){
  const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));
  let at=0;for(const p of parts){out.set(p,at);at+=p.length}
  return out;
}
// Orientacja i obecność GPS z bloku TIFF w segmencie Exif.
function readTiff(t){
  const info={orientation:1,gps:false};
  if(t.length<8)return info;
  const le=t[0]===0x49,view=new DataView(t.buffer,t.byteOffset,t.byteLength);
  const ifd=view.getUint32(4,le);
  if(ifd+2>t.length)return info;
  const count=view.getUint16(ifd,le);
  for(let i=0;i<count;i++){
    const at=ifd+2+i*12;
    if(at+12>t.length)break;
    const tag=view.getUint16(at,le);
    if(tag===0x0112)info.orientation=view.getUint16(at+8,le);
    if(tag===0x8825)info.gps=true;
  }
  return info;
}
function orientationSegment(value){
  return new Uint8Array([0xff,0xe1,0,34,0x45,0x78,0x69,0x66,0,0,0x4d,0x4d,0,42,0,0,0,8,0,1,0x01,0x12,0,3,0,0,0,1,0,value,0,0,0,0,0,0]);
}
function stripJpeg(b){
  const parts=[b.subarray(0,2)],removed=new Set();
  let i=2,orientation=1,gps=false,ended=false;
  while(i+1<b.length){
    if(b[i]!==0xff)throw Error('Uszkodzony plik JPG.');
    const m=b[i+1];
    if(m===0xff){i++;continue}
    if(m===0xd9){parts.push(b.subarray(i,i+2));i+=2;ended=true;break}
    if(m===0x01||(m>=0xd0&&m<=0xd7)){parts.push(b.subarray(i,i+2));i+=2;continue}
    const end=i+2+(b[i+2]<<8|b[i+3]);
    if(!(end>i+3&&end<=b.length))throw Error('Uszkodzony plik JPG.');
    const head=ascii(b,i+4,Math.min(12,end-i-4));
    let keep=true;
    if(m===0xe1){
      keep=false;
      if(head.startsWith('Exif\0')){
        const info=readTiff(b.subarray(i+10,end));
        orientation=info.orientation;gps=gps||info.gps;removed.add('EXIF');
      }else removed.add('XMP');
    }else if(m===0xfe){keep=false;removed.add('komentarz')}
    else if(m===0xe2&&!head.startsWith('ICC_PROFILE')){keep=false;removed.add('dodatkowy segment APP2')}
    else if(m>=0xe3&&m<=0xef&&m!==0xee){keep=false;removed.add(m===0xed?'IPTC':'segment APP'+(m-0xe0))}
    if(keep)parts.push(b.subarray(i,end));
    i=end;
    if(m===0xda){
      // Dane obrazu: szukamy następnego znacznika innego niż FF00 i restart.
      let j=i;
      while(j+1<b.length&&!(b[j]===0xff&&b[j+1]!==0&&b[j+1]!==0xff&&(b[j+1]<0xd0||b[j+1]>0xd7)))j++;
      if(j+1>=b.length)j=b.length;
      parts.push(b.subarray(i,j));i=j;
    }
  }
  if(ended&&i<b.length)removed.add('dane dopisane za obrazem');
  if(orientation>1&&orientation<=8){
    const after=parts[1]&&parts[1][1]===0xe0?2:1;
    parts.splice(after,0,orientationSegment(orientation));
  }
  return {bytes:concat(parts),removed:[...removed],gps,orientation};
}
function stripPng(b){
  const parts=[b.subarray(0,8)],removed=new Set(),drop={tEXt:'tekst',zTXt:'tekst',iTXt:'tekst i XMP',eXIf:'EXIF',tIME:'data modyfikacji'};
  const view=new DataView(b.buffer,b.byteOffset,b.byteLength);
  let i=8,gps=false,ended=false;
  while(i+12<=b.length){
    const size=view.getUint32(i),type=ascii(b,i+4,4),end=i+12+size;
    if(end>b.length)throw Error('Uszkodzony plik PNG.');
    if(drop[type]){
      removed.add(drop[type]);
      if(type==='eXIf')gps=readTiff(b.subarray(i+8,end-4)).gps;
    }else parts.push(b.subarray(i,end));
    i=end;
    if(type==='IEND'){ended=true;break}
  }
  if(!ended)throw Error('Uszkodzony plik PNG.');
  if(i<b.length)removed.add('dane dopisane za obrazem');
  return {bytes:concat(parts),removed:[...removed],gps,orientation:1};
}
function stripWebp(b){
  const view=new DataView(b.buffer,b.byteOffset,b.byteLength);
  const total=view.getUint32(4,true)+8,removed=new Set(),parts=[];
  if(total>b.length)throw Error('Uszkodzony plik WebP.');
  let i=12,gps=false;
  while(i+8<=total){
    const type=ascii(b,i,4),size=view.getUint32(i+4,true),end=i+8+size+(size&1);
    if(i+8+size>total)throw Error('Uszkodzony plik WebP.');
    if(type==='EXIF'){
      removed.add('EXIF');
      let t=b.subarray(i+8,i+8+size);
      if(ascii(t,0,4)==='Exif')t=t.subarray(6);
      gps=readTiff(t).gps;
    }else if(type==='XMP ')removed.add('XMP');
    else{
      const chunk=b.slice(i,Math.min(end,total));
      if(type==='VP8X')chunk[8]&=~0x0c;
      parts.push(chunk);
    }
    i=end;
  }
  if(total<b.length)removed.add('dane dopisane za obrazem');
  const body=concat(parts),head=b.slice(0,12);
  new DataView(head.buffer).setUint32(4,body.length+4,true);
  return {bytes:concat([head,body]),removed:[...removed],gps,orientation:1};
}
function stripImage(b){
  if(b[0]===0xff&&b[1]===0xd8)return {...stripJpeg(b),type:'image/jpeg',ext:'jpg'};
  if(ascii(b,1,3)==='PNG'&&b[0]===0x89)return {...stripPng(b),type:'image/png',ext:'png'};
  if(ascii(b,0,4)==='RIFF'&&ascii(b,8,4)==='WEBP')return {...stripWebp(b),type:'image/webp',ext:'webp'};
  throw Error('Obsługiwane są pliki JPG, PNG i WebP.');
}
const hex=buffer=>Array.from(new Uint8Array(buffer),v=>v.toString(16).padStart(2,'0')).join('');

function checksum(){
  work.innerHTML='<label>Wybierz plik<input type="file"></label><label>Suma do porównania (opcjonalnie)<input type="text" id="expected" spellcheck="false" autocomplete="off" placeholder="64 znaki szesnastkowe"></label><div class="row">'+sampleButton+'</div>'+'<label>SHA-256<textarea id="out" readonly spellcheck="false" rows="2"></textarea></label><div class="row"><button id="copy">Kopiuj sumę</button></div>';
  const file=$('input[type=file]'),expected=$('#expected'),out=$('#out');
  let version=0,name='';
  function compare(){
    const want=expected.value.trim().split(/\s+/)[0].toLowerCase();
    errorText('');
    if(!out.value)return;
    if(!want)statusText(name+' · suma policzona.');
    else if(!/^[0-9a-f]{64}$/.test(want)){statusText('');errorText('Suma do porównania powinna mieć 64 znaki od 0–9 i a–f.')}
    else if(want===out.value)statusText(name+' · sumy są zgodne.');
    else{statusText('');errorText(name+' · sumy się różnią.')}
  }
  async function hash(blob,label){
    const id=++version;out.value='';
    requireValue(blob.size<=500*1024*1024,'Plik może mieć maksymalnie 500 MB.');
    requireValue(crypto.subtle,'Ta funkcja wymaga połączenia HTTPS.');
    statusText('Liczę sumę…');
    const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
    if(id!==version)return;
    out.value=hex(digest);name=label;compare();
  }
  file.onchange=action(()=>file.files[0]?hash(file.files[0],file.files[0].name):undefined);
  expected.oninput=()=>{statusText('');compare()};
  $('#sample').onclick=action(()=>{file.value='';return hash(new Blob(['3EN4ALL']),'Przykład: napis 3EN4ALL')});
  copyButton();
}
function csvJson(){
  work.innerHTML='<label>Plik CSV (opcjonalnie)<input type="file" accept=".csv,.tsv,.txt,text/csv"></label><div class="row"><select id="encoding" aria-label="Kodowanie pliku"><option value="utf-8">UTF-8</option><option value="windows-1250">Windows-1250</option></select></div><label>Dane CSV<textarea id="source" spellcheck="false" rows="6" placeholder="Wklej dane z nagłówkami w pierwszym wierszu…"></textarea></label><div class="row"><select id="sep" aria-label="Separator"><option value="">Separator: wykryj</option><option value=";">Średnik</option><option value=",">Przecinek</option><option value="&#9;">Tabulator</option></select><label class="check"><input type="checkbox" id="numbers">Zamień liczby i true/false</label></div><div class="row"><button class="primary" id="make">Konwertuj na JSON</button>'+sampleButton+'</div>'+result('JSON');
  const file=$('input[type=file]'),encoding=$('#encoding'),source=$('#source'),out=$('#out');
  const reset=()=>{clear();out.value=''};
  source.oninput=$('#sep').onchange=$('#numbers').onchange=reset;
  const read=action(async()=>{
    const f=file.files[0];if(!f)return;
    requireValue(f.size<=5*1024*1024,'Plik może mieć maksymalnie 5 MB.');
    source.value=new TextDecoder(encoding.value).decode(await f.arrayBuffer());
    out.value='';statusText('Wczytano '+f.name+'.');
  });
  file.onchange=encoding.onchange=read;
  $('#make').onclick=action(()=>{
    out.value='';
    requireValue(source.value.trim(),'Wklej dane CSV lub wybierz plik.');
    requireValue(source.value.length<=2000000,'Maksymalnie 2 miliony znaków.');
    const rows=csvToJson(source.value,$('#sep').value,$('#numbers').checked);
    out.value=JSON.stringify(rows,null,2);
    statusText('Rekordów: '+rows.length+'.');
  });
  $('#sample').onclick=()=>{source.value='miasto;liczba;kod\nŁódź;12;007\nGdańsk;7;010';$('#numbers').checked=true;$('#make').click()};
  outputActions('dane.json','application/json');
}
function metadata(){
  work.innerHTML='<label>Wybierz zdjęcie JPG, PNG lub WebP<input type="file" accept="image/jpeg,image/png,image/webp"></label><div class="row">'+sampleButton+'</div><p id="after"></p><img class="result" alt="Zdjęcie po usunięciu metadanych" hidden><div><button hidden id="save">Pobierz zdjęcie</button></div>';
  const file=$('input[type=file]'),img=$('img');
  let blob=null,name='',version=0;
  function reset(){
    clear();version++;blob=null;
    if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src);
    img.removeAttribute('src');img.hidden=$('#save').hidden=true;$('#after').textContent='';
  }
  async function load(source,label){
    reset();const id=version;
    requireValue(source.size<=40*1024*1024,'Plik może mieć maksymalnie 40 MB.');
    const result=stripImage(new Uint8Array(await source.arrayBuffer()));
    if(id!==version)return;
    blob=new Blob([result.bytes],{type:result.type});
    name=label.replace(/\.[^.]*$/,'')+'-bez-metadanych.'+result.ext;
    img.src=URL.createObjectURL(blob);img.hidden=$('#save').hidden=false;
    const bytes=n=>n.toLocaleString('pl-PL')+' B';
    $('#after').textContent=(result.removed.length?'Usunięto: '+result.removed.join(', ')+'.':'Nie znaleziono metadanych do usunięcia.')+
      (result.gps?' Plik zawierał dane o lokalizacji.':'')+
      (result.orientation>1?' Zachowano sam znacznik obrotu.':'')+
      ' Rozmiar: '+bytes(source.size)+' → '+bytes(blob.size)+'.';
    statusText('Gotowe. Obraz nie został ponownie skompresowany.');
  }
  file.onchange=action(()=>file.files[0]?load(file.files[0],file.files[0].name):reset());
  $('#sample').onclick=action(async()=>{
    file.value='';
    const c=document.createElement('canvas');c.width=640;c.height=360;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#14253d';ctx.fillRect(0,0,640,360);ctx.fillStyle='#5af0bb';ctx.font='48px sans-serif';ctx.fillText('3EN4ALL',220,195);
    const jpg=new Uint8Array(await (await new Promise(r=>c.toBlob(r,'image/jpeg',.9))).arrayBuffer());
    const note=new TextEncoder().encode('Przykładowy komentarz w pliku');
    const com=concat([new Uint8Array([0xff,0xfe,0,note.length+2]),note]);
    await load(new Blob([concat([jpg.subarray(0,2),com,jpg.subarray(2)])]),'przyklad.jpg');
  });
  $('#save').onclick=()=>blob&&save(blob,name);
}
if(typeof document!=='undefined'){
  ({'suma-kontrolna':checksum,'csv-json':csvJson,'usuwanie-metadanych':metadata})[document.body.dataset.tool]?.();
}
if(typeof module!=='undefined')module.exports={parseCsv,csvToJson,stripImage,guessSeparator};
