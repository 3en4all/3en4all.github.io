'use strict';
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
if($('.catalog')){
  const input=$('.search input'),buttons=all('[data-filter]'),cards=all('.card');
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ł','l');
  const texts=cards.map(a=>norm(a.textContent+' '+a.dataset.keywords+' '+a.pathname));
  function filter(){
    const category=$('[aria-pressed=true]').dataset.filter;
    const words=norm(input.value.trim()).split(/\s+/);
    let count=0;
    cards.forEach((card,i)=>{
      card.hidden=(category!=='Wszystkie'&&card.dataset.group!==category)||!words.every(w=>texts[i].includes(w));
      if(!card.hidden)count++;
    });
    $('output').textContent=count+' '+(count===1?'poradnik':count>=2&&count<=4?'poradniki':'poradników');
    $('#none').hidden=!!count;
  }
  buttons.forEach(b=>b.onclick=()=>{
    buttons.forEach(i=>i.setAttribute('aria-pressed',String(i===b)));
    filter();
  });
  input.oninput=filter;
  $('#none button').onclick=()=>{input.value='';buttons[0].click();input.focus()};
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&document.activeElement!==input&&!e.ctrlKey&&!e.metaKey){e.preventDefault();input.focus()}
  });
  window.addEventListener('pageshow',filter);
}else{
  const checks=all('aside input');
  function refresh(){
    const count=checks.filter(c=>c.checked).length;
    $('output').textContent=count+'/'+checks.length;
    $('progress').value=count;
  }
  $('#reset').onclick=()=>{checks.forEach(c=>c.checked=false);refresh()};
  $('aside').addEventListener('change',refresh);
  window.addEventListener('pageshow',refresh);
}