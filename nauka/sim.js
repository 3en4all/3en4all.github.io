const kind=document.body.dataset.sim;
const canvas=$('#model'), ctx=canvas.getContext('2d');
const tau=Math.PI*2;
let w,h,unit,time=0,paused=reduced,previous=0;
const fields={
  solar:[['Dni na sekundę','Days per second',1,365,30,''],['Nachylenie widoku','View tilt',0,80,48,'°']],
  hole:[['Masa w masach Słońca','Mass in solar masses',3,50,12,''],['Odległość od środka','Distance from centre',160,600,300,' km']],
  pulse:[['Obroty na sekundę','Rotations per second',1,100,10,' Hz'],['Spowolnienie','Slow motion',20,200,40,'×']]
}[kind];
const inputs=fields.map(([, ,min,max,value])=>{
  const label=document.createElement('label');
  label.innerHTML='<span></span><input type="range" min="'+min+'" max="'+max+'" value="'+value+'">';
  $('#sliders').append(label);
  return label.lastElementChild;
});
const values=()=>inputs.map(input=>Number(input.value));
const format=x=>x.toLocaleString(tr('pl-PL','en-US'),{maximumFractionDigits:2});
function update(){
  inputs.forEach((input,i)=>{
    const [pl,en,,,,suffix]=fields[i];
    input.previousElementSibling.textContent=tr(pl,en)+' · '+input.value+suffix;
  });
  const [a,b]=values();
  const radius=2.95325*a;
  $('output').textContent={
    solar:tr('Okres obiegu Ziemi','Earth orbital period')+'\n365,26 '+tr('dni','days')+' ≈ '+format(365.26/a)+' s '+tr('animacji','on screen'),
    hole:tr('Promień horyzontu','Horizon radius')+' · '+format(radius)+' km\n'+tr('Nad horyzontem','Above horizon')+' · '+format(b-radius)+' km',
    pulse:tr('Odstęp między impulsami','Pulse interval')+' · '+format(1000/a)+' ms\n'+tr('Na ekranie','On screen')+' · '+format(b/a)+' s'
  }[kind];
  $('#pause').textContent=paused?tr('Uruchom','Play'):tr('Pauza','Pause');
  $('#note').textContent={
    solar:tr('Osiem planet na kołowych orbitach. Okresy obiegu są przybliżone, odległości skompresowane, a rozmiary planet powiększone. Pozycje początkowe są umowne.','Eight planets in circular orbits. Approximate periods, compressed distances, enlarged planets and illustrative starting positions.'),
    hole:tr('Model nierotującej czarnej dziury. Jasny punkt to znacznik wybranej odległości. Odczyt pokazuje różnicę współrzędnych radialnych. Dysk jest ilustracją.','Non-rotating black hole. The bright marker shows the selected distance. The readout is a radial coordinate difference. The disk is illustrative.'),
    pulse:tr('Obserwator po prawej widzi jeden impuls na obrót, gdy wiązka przecina linię widzenia. Wykres pokazuje ostatnie 2 sekundy animacji.','The observer on the right sees one pulse per rotation as the beam crosses the line of sight. The graph shows the last 2 seconds of animation.')
  }[kind];
  draw();
}
function dot(x,y,r,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
}
function glow(x,y,r,c){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,c);g.addColorStop(1,'transparent');dot(x,y,r,g);
}
function ring(x,y,r,ratio,c){
  ctx.strokeStyle=c;ctx.beginPath();ctx.ellipse(x,y,r,r*ratio,0,0,tau);ctx.stroke();
}
function solar(speed,angle){
  const tilt=Math.cos(angle*tau/360);
  const periods=[87.97,224.7,365.26,686.98,4332.6,10759,30687,60190];
  const colors=['#b7ac99','#fac474','#58beff','#fe764d','#edac79','#f7d197','#8af1ec','#5085fc'];
  const names=tr('Merkury Wenus Ziemia Mars Jowisz Saturn Uran Neptun','Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune').split(' ');
  const scale=Math.min(w*.445,h*.43/tilt);
  periods.forEach((p,i)=>ring(0,0,scale*(i+1.6)/8.6,tilt,'#354860'));
  glow(0,0,unit*.15,'#ff912b');dot(0,0,unit*.031,'#ffe79d');
  periods.forEach((p,i)=>{
    const r=scale*(i+1.6)/8.6,theta=time*tau/p+i*2.35;
    const x=r*Math.cos(theta),y=r*tilt*Math.sin(theta);
    const size=unit*[.007,.011,.012,.009,.023,.02,.014,.013][i];
    dot(x,y,size,colors[i]);
    if(i===5)ring(x,y,size*1.7,.32,colors[i]);
    if(w>540||i===2||i===5){ctx.fillStyle='#e2efff';ctx.fillText(names[i],x,y-size-6)}
  });
}
function hole(mass,distance){
  const k=w*.43/600,r=mass*2.95325*k,d=distance*k;
  ctx.translate(-w*.16,0);
  glow(0,0,r*2.8,'#ff6b20');
  ctx.save();ctx.rotate(-.16);
  for(let i=0;i<38;i++)ring(0,0,r*(1.3+i*.049),.24,'rgba(255,154,79,'+(.35-i*.007)+')');
  for(let i=0;i<110;i++){
    const a=i*2.4+time/(1+i%8*.2),rad=r*(1.4+i%12*.14);
    dot(rad*Math.cos(a),rad*.24*Math.sin(a),1.4,'#ffe4b2');
  }
  ctx.restore();dot(0,0,r,'black');ring(0,0,r,1,'#ffcd85');
  ctx.fillStyle='#72fff1';ctx.fillRect(r,0,d-r,1);dot(d,0,5,'#72fff1');
  ctx.fillText(distance+' km',d,-14);
}
function pulse(hz,slow){
  ctx.translate(0,-h*.1);
  const signal=a=>Math.exp(35*(Math.cos(a)-1));
  const len=unit*.32;
  ctx.save();ctx.rotate(time*tau);
  for(let i=0;i<8;i++)for(const dir of [-1,1])ring(dir*i*len*.054,0,len*(.16+i*.053),.54,'#53409c');
  const beam=ctx.createLinearGradient(0,0,len,0);
  beam.addColorStop(0,'#e2ffff');beam.addColorStop(1,'#5b92ff44');
  ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,-len*.11);ctx.lineTo(len,len*.11);ctx.fill();ctx.restore();
  glow(0,0,len*.58,'#8095ff');dot(0,0,len*.15,'#d7faff');
  const power=signal(time*tau);
  glow(len,0,10+power*29,'#4de4ff');dot(len,0,5,'#fff');
  ctx.fillStyle='#c5d5fc';ctx.fillText(tr('Odbiornik','Receiver'),len,30);
  ctx.strokeStyle='#76efea';ctx.beginPath();
  for(let i=0;i<w*.84;i++){
    const phase=time-(2-i/(w*.42))*hz/slow;
    ctx.lineTo(i-w*.42,h*(.52-.12*signal(phase*tau)));
  }
  ctx.stroke();
}
function draw(){
  ctx.fillStyle='#030813';ctx.fillRect(0,0,w,h);
  for(let j=1;j<330;j++)dot(w*(j*.61803%1),h*(j*j*.1317%1),j%3*.42,'#7186a8');
  ctx.save();ctx.translate(w/2,h/2);ctx.textAlign='center';ctx.font='12px Segoe UI';
  ({solar,hole,pulse})[kind](...values());
  ctx.restore();
}
new ResizeObserver(()=>{
  const scale=Math.min(2,devicePixelRatio);
  w=canvas.clientWidth;h=canvas.clientHeight;unit=Math.min(w,h);
  canvas.width=w*scale;canvas.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);draw();
}).observe(canvas);
function animate(now){
  const dt=Math.min(.06,(now-previous)/1000);previous=now;
  if(!paused){
    const [a,b]=values();
    time+=dt*(kind==='solar'?a:kind==='pulse'?a/b:1);
    draw();
  }
  requestAnimationFrame(animate);
}
inputs.forEach(input=>input.oninput=update);
$('#pause').onclick=()=>{paused=!paused;update()};
$('#reset').onclick=()=>{inputs.forEach(input=>input.value=input.defaultValue);time=0;paused=reduced;update()};
window.addEventListener('scienceLanguage',update);
w=canvas.clientWidth;h=canvas.clientHeight;unit=Math.min(w,h);
update();requestAnimationFrame(animate);