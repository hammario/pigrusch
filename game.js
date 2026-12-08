{
'use strict';
/* ---------- Lagring med in-memory-fallback ---------- */
const MEM={};
const store={
  get(k,d){try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){}return k in MEM?MEM[k]:d},
  set(k,v){MEM[k]=String(v);try{localStorage.setItem(k,String(v))}catch(e){}}
};
const getHi=k=>parseInt(store.get('grisrusch_hi_'+k,'0'),10)||0;
const setHi=(k,v)=>store.set('grisrusch_hi_'+k,v);
const getMoney=()=>Math.max(0,parseInt(store.get('grisrusch_money','0'),10)||0);

/* ---------- Hjälpfunktioner ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const sm=t=>t*t*(3-2*t);
const hash=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const HX={};
const hex=h=>HX[h]||(HX[h]=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
const mixC=(a,b,t)=>{const A=hex(a),B=hex(b);return `rgb(${A[0]+(B[0]-A[0])*t|0},${A[1]+(B[1]-A[1])*t|0},${A[2]+(B[2]-A[2])*t|0})`};

/* ---------- Banor ---------- */
const LV={
  farm:{name:'Bondgården',desc:'Höbalar, trästaket, lergropar och kråkor',price:0,speed:1,
    sky:[['#5cc3f2','#c6edff'],['#f0795a','#ffc58c'],['#0a1838','#22406e'],['#7b8fd6','#ffcaa8']],
    far:['#93cf6c','#1f3d3c'],mid:['#62a944','#1a3529'],top:['#7cc444','#5a8f3c'],gnd:['#a8743c','#6a4c34'],mark:'#8a5c2c',
    pit:['#3a200e','#6e4421','#9a6a3c'],dust:'#dcc192',gtypes:['hay','fence'],bird:'crow'},
  forest:{name:'Skogen',desc:'Snabbare bana · Stubbar, stenblock och ugglor',price:500,speed:1.15,
    sky:[['#78c4c6','#d9f1d4'],['#cf6a5a','#f1b37c'],['#06171a','#1a3a37'],['#6c85b8','#f3caa1']],
    far:['#6f9e8a','#163032'],mid:['#3f7a4a','#12291f'],top:['#5aa63f','#467e3a'],gnd:['#76512f','#55432f'],mark:'#57391f',
    pit:['#2c180a','#5b3719','#84603a'],dust:'#cdb38a',gtypes:['stump','rock'],bird:'owl'},
  jungle:{name:'Regnskogen',desc:'Stenar, kort bambu och tropiska fåglar',price:400,speed:1.1,
    sky:[['#55c9b0','#d3f5b0'],['#ef9b65','#ffe09b'],['#102d40','#245445'],['#7ab7b0','#ffe0ac']],
    far:['#4c9973','#183e3c'],mid:['#26734d','#123a30'],top:['#48a85b','#2d744a'],gnd:['#6d5737','#3d4931'],mark:'#a5c96c',
    pit:['#183b2c','#315c38','#6d8750'],dust:'#b8cf82',gtypes:['rock','bamboo'],bird:'parrot'},
  city:{name:'Staden',desc:'Snabbare bana · Orange koner, röda bänkar och kråkor',price:1000,speed:1.3,
    sky:[['#86b6e6','#e3edf8'],['#a7507b','#f59b6e'],['#0c0e25','#282b55'],['#8e89c8','#ffd0b1']],
    far:['#a9b6c8','#23284a'],mid:['#7c8aa0','#1b2040'],top:['#c9c9d1','#a2a2b0'],gnd:['#5c5e66','#4a4c5e'],mark:'#ffd23f',
    pit:['#1f262e','#4d4a45','#8fa6bd'],dust:'#cfcfd6',gtypes:['cone','bench'],bird:'crow'},
  desert:{name:'Öknen',desc:'Sand, stenar och berg långt bort',price:1500,speed:1,
    sky:[['#64bde2','#f8dfae'],['#dc7558','#f4bd82'],['#201b3d','#553b59'],['#bd7891','#f8c99a']],
    far:['#e8b866','#493c48'],mid:['#d6974e','#70443d'],top:['#eab65f','#a96b48'],gnd:['#e3ad60','#8d5943'],mark:'#f6d488',
    pit:['#9b6036','#d39850','#f3d37e'],dust:'#e8bd7c',gtypes:['cactus','rock'],bird:'vulture'},
  antarctica:{name:'Antarktis',desc:'Bonusbana · Rekord över 5 000 på alla vanliga banor',bonus:true,speed:1.2,
    sky:[['#347ca8','#d8f6ff'],['#9b6bd1','#ffe0f0'],['#081a46','#183c74'],['#658bd0','#ffe3e8']],
    far:['#d3efff','#7898c9'],mid:['#b8e3f7','#718ec2'],top:['#f5fcff','#b9e8f7'],gnd:['#d6f4ff','#91c9e8'],mark:'#ffffff',
    pit:['#4b91bd','#83c9e8','#e6fbff'],dust:'#f4fdff',gtypes:['iceberg','seal'],bird:'skua'}
};
const REGULAR_LEVELS=['farm','forest','city','desert','jungle'];
const NIGHT=[0,.55,1,.5];

/* ---------- Canvas & skalning ---------- */
const stage=document.getElementById('stage');
const cv=document.getElementById('c'),c=cv.getContext('2d');
let W=800,H=320,GY=258,SC=1,STARS=[];
function makeStars(){STARS=[];for(let i=0;i<90;i++)STARS.push({x:Math.random()*W,y:Math.random()*(GY-70),r:Math.random()<.15?2.2:1.3,tw:rnd(1,3),p:rnd(0,6)})}
function resize(){
  const vw=window.innerWidth,vh=window.innerHeight;
  let sc=vh/320,w=vw/sc,h=320;
  if(w<460){sc=vw/460;w=460;h=Math.min(vh/sc,1100)}
  else if(w>1100){w=1100}
  W=Math.round(w);H=Math.round(h);GY=H-62;SC=sc;
  const dpr=Math.min(window.devicePixelRatio||1,2.5);
  cv.style.width=Math.round(W*SC)+'px';cv.style.height=Math.round(H*SC)+'px';
  cv.width=Math.round(W*SC*dpr);cv.height=Math.round(H*SC*dpr);
  c.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  makeStars();
}
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',()=>setTimeout(resize,120));

/* ---------- Ljud (Web Audio) ---------- */
let AC=null,master=null,NB=null,muted=store.get('grisrusch_muted','0')==='1';
function initAudio(){
  if(!AC){
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    try{
      AC=new C();master=AC.createGain();master.gain.value=muted?0:.5;master.connect(AC.destination);
      const b=AC.createBuffer(1,1,22050),s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.start(0);
      NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }catch(e){AC=null;return}
  }
  if(AC.state==='suspended')AC.resume().catch(()=>{});
}
['pointerdown','touchend','keydown','click'].forEach(ev=>window.addEventListener(ev,initAudio,{capture:true,passive:true}));
function tone(type,f0,f1,dur,vol,delay,lp){
  if(!AC||muted)return;
  const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  let n=o;if(lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);n=f}
  n.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.03);
}
function noise(dur,vol,f0,f1,delay){
  if(!AC||muted||!NB)return;
  const t=AC.currentTime+(delay||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=NB;f.type='lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.03);
}
const grunt=d=>{tone('sawtooth',135,92,.11,.22,d,700);tone('sawtooth',120,70,.17,.22,(d||0)+.12,600)};
const SFX={
  jump(){tone('sine',230,560,.14,.22);tone('sawtooth',150,110,.06,.07,0,800)},
  pass(){tone('triangle',880,1320,.07,.12)},
  apple(){tone('square',660,0,.07,.09);tone('square',990,0,.11,.09,.07)},
  truffle(){[784,988,1318,1568].forEach((f,i)=>tone('triangle',f,0,.14,.16,i*.06));tone('sine',2093,0,.35,.07,.24)},
  splash(){noise(.5,.55,2600,180);tone('sine',190,55,.35,.3);grunt(.18)},
  crash(){noise(.16,.4,1400,250);tone('square',170,70,.18,.16)},
  over(){[440,370,311,233].forEach((f,i)=>tone('square',f,f*.97,.17,.09,.35+i*.16))}
};
const sndBtn=document.getElementById('sndBtn');
const ICON_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function paintSnd(){sndBtn.innerHTML=muted?ICON_OFF:ICON_ON;sndBtn.setAttribute('aria-label',muted?'Slå på ljud':'Stäng av ljud')}
sndBtn.addEventListener('click',()=>{muted=!muted;store.set('grisrusch_muted',muted?'1':'0');if(master)master.gain.value=muted?0:.5;paintSnd();sndBtn.blur()});
paintSnd();

/* ---------- Spelstate ---------- */
const GRAV=2600,JV=780,JCUT=300,MAXS=640,BASE=300;
const G={state:'menu',lvl:'farm',dist:0,speed:0,time:0,bonus:0,score:0,obs:[],items:[],parts:[],texts:[],toNext:0,endT:0,cause:'',overAt:0,anim:0,hi:0,pit:null};
const P={x:92,alt:0,vel:0,grounded:true,air:0,jb:0,duck:false,sink:0,t:0,dustT:0};
const jumpSrc=new Set(),duckSrc=new Set();

const $=id=>document.getElementById(id);
const hud=$('hud'),scoreEl=$('score'),hiEl=$('hi'),menuEl=$('menu'),pauseEl=$('pause'),overEl=$('over'),hintsEl=$('hints');
const moneyMenuEl=$('moneyMenu'),moneyHudEl=$('moneyHud'),shopMsgEl=$('shopMsg');
const PIGS={
  classic:{name:'Rosa gris',price:0,icon:'🐷'},
  muddy:{name:'Lerig gris',price:300,icon:'🐷'},
  boar:{name:'Vildsvin',price:500,icon:'🐖'},
  woolly:{name:'Ullsvin',price:1000,icon:'🐖'},
  brush:{name:'Penselsvin',price:1400,icon:'🐗'}
};
let money=getMoney();
let ownedPigs=new Set(store.get('grisrusch_owned_pigs','classic').split(',').filter(Boolean));
ownedPigs.add('classic');
let selectedPig=store.get('grisrusch_pig','classic');
if(!PIGS[selectedPig]||!ownedPigs.has(selectedPig))selectedPig='classic';
function updateMoneyUI(){moneyMenuEl.textContent=money;moneyHudEl.textContent=money}
function saveMoney(){store.set('grisrusch_money',money);updateMoneyUI()}
const bonusProgress=()=>REGULAR_LEVELS.filter(k=>getHi(k)>5000).length;
function ownsLevel(k){if(k==='farm')return true;if(k==='antarctica')return bonusProgress()===REGULAR_LEVELS.length;return store.get('grisrusch_level_'+k,'0')==='1'}
function buyLevel(k){const level=LV[k];if(!level||level.bonus||ownsLevel(k))return;if(money<level.price){shopMsgEl.textContent='Samla fler kronor för att låsa upp banan.';return}money-=level.price;store.set('grisrusch_level_'+k,'1');saveMoney();shopMsgEl.textContent=`${level.name} är upplåst!`;renderShop()}
function buyOrSelectPig(k){const pig=PIGS[k];if(!pig)return;if(ownedPigs.has(k)){selectedPig=k;store.set('grisrusch_pig',k);shopMsgEl.textContent=`${pig.name} är vald.`;renderShop();return}if(money<pig.price){shopMsgEl.textContent='Samla fler kronor för att köpa grisen.';return}money-=pig.price;ownedPigs.add(k);store.set('grisrusch_owned_pigs',[...ownedPigs].join(','));store.set('grisrusch_pig',k);selectedPig=k;saveMoney();shopMsgEl.textContent=`${pig.name} är köpt och vald!`;renderShop()}
updateMoneyUI();
const isTouch=(window.matchMedia&&matchMedia('(pointer: coarse)').matches)||('ontouchstart' in window);
if(isTouch)$('helpTxt').textContent='Håll höger halva för att hoppa (längre tryck = högre). Håll vänster halva eller svep nedåt för att ducka eller dyka.';

function renderShop(){
  $('levels').innerHTML=Object.keys(LV).map((k,i)=>{const L=LV[k],unlocked=ownsLevel(k);
    const action=unlocked?'Spela':L.bonus?`Låst · Rekord ${bonusProgress()}/${REGULAR_LEVELS.length}`:money>=L.price?`Köp för ${L.price} kr`:`Låst · ${L.price} kr`;
    return `<button class="lv${unlocked?'':' locked'}" data-k="${k}" aria-label="${L.name}: ${action}" style="--a:${L.sky[0][0]};--b:${L.sky[0][1]};--g:${L.top[0]};--d:${L.gnd[0]}"><span class="sw"></span><span class="meta"><span class="nm"><i>${i+1}</i>${L.name}</span><span class="ds">${L.desc}</span><span class="hs">Rekord <b>${getHi(k)}</b></span><span class="shop-action">${action}</span></span></button>`}).join('');
  $('levels').querySelectorAll('.lv').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.k;if(ownsLevel(k))startGame(k);else if(LV[k].bonus)shopMsgEl.textContent=`Rekord över 5 000 på varje vanlig bana låser upp Antarktis. ${bonusProgress()} av ${REGULAR_LEVELS.length} klara.`;else buyLevel(k)}));
  $('pigs').innerHTML=Object.entries(PIGS).map(([k,p])=>{const owned=ownedPigs.has(k),selected=selectedPig===k;const action=selected?'Vald':owned?'Välj':`Köp · ${p.price} kr`;
    return `<button class="pig-card${selected?' selected':''}" data-pig="${k}" aria-label="${p.name}: ${action}"><span class="pig-icon">${p.icon}</span><span class="pig-name">${p.name}</span><span class="pig-price">${action}</span></button>`}).join('');
  $('pigs').querySelectorAll('.pig-card').forEach(b=>b.addEventListener('click',()=>buyOrSelectPig(b.dataset.pig)));
}
function blurAll(){if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}
function showMenu(){
  G.state='menu';G.obs=[];G.items=[];G.texts=[];G.score=0;
  P.alt=0;P.vel=0;P.grounded=true;P.sink=0;
  jumpSrc.clear();duckSrc.clear();
  shopMsgEl.textContent='';updateMoneyUI();renderShop();menuEl.classList.remove('hidden');overEl.classList.add('hidden');pauseEl.classList.add('hidden');hud.classList.add('hidden');hintsEl.classList.remove('on');
}
let hintTimer=0;
function startGame(k){
  if(!ownsLevel(k))return;
  blurAll();initAudio();
  G.lvl=k;G.state='play';G.dist=0;G.speed=BASE;G.time=0;G.bonus=0;G.score=0;G.obs=[];G.items=[];G.parts=[];G.texts=[];G.toNext=W*.75;G.endT=0;G.pit=null;G.lastKind='';
  Object.assign(P,{alt:0,vel:0,grounded:true,air:0,jb:0,duck:false,sink:0});
  jumpSrc.clear();duckSrc.clear();
  G.hi=getHi(k);hiEl.textContent=G.hi;scoreEl.textContent='0';lastShown=-1;
  menuEl.classList.add('hidden');overEl.classList.add('hidden');pauseEl.classList.add('hidden');hud.classList.remove('hidden');
  if(isTouch){hintsEl.classList.add('on');clearTimeout(hintTimer);hintTimer=setTimeout(()=>hintsEl.classList.remove('on'),3800)}
}
function pause(){if(G.state!=='play')return;G.state='paused';jumpSrc.clear();duckSrc.clear();pauseEl.classList.remove('hidden')}
function resume(){if(G.state!=='paused')return;blurAll();G.state='play';pauseEl.classList.add('hidden');last=performance.now()}
$('pauseBtn').addEventListener('click',()=>{G.state==='play'?pause():resume();blurAll()});
$('resumeBtn').addEventListener('click',resume);
$('pMenuBtn').addEventListener('click',showMenu);
$('levelBtn').addEventListener('click',showMenu);
const againBtn=$('againBtn');
againBtn.addEventListener('click',()=>{if(performance.now()-G.overAt>=300)startGame(G.lvl)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

function gameOver(){
  G.state='over';
  const s=G.score,rec=s>G.hi;
  if(rec){G.hi=s;setHi(G.lvl,s)}
  $('overTitle').textContent=G.cause==='mud'?(G.lvl==='city'?'Fast i pölen!':G.lvl==='antarctica'?'Plums i isvaken!':'Fast i leran!'):'Krock!';
  $('ovScore').textContent=s;$('ovHi').textContent=G.hi;hiEl.textContent=G.hi;
  $('newRec').classList.toggle('hidden',!rec);
  overEl.classList.remove('hidden');blurAll();
  G.overAt=performance.now();againBtn.disabled=true;setTimeout(()=>{againBtn.disabled=false},300);
  jumpSrc.clear();duckSrc.clear();
  SFX.over();
}

/* ---------- Partiklar & texter ---------- */
const addP=o=>{if(G.parts.length<450)G.parts.push(o)};
function dust(x,y,k){const col=LV[G.lvl].dust;for(let i=0;i<k;i++)addP({t:'d',w:1,x:x+rnd(-5,5),y:y-rnd(0,3),vx:-rnd(10,70),vy:-rnd(10,45),g:40,l:0,m:rnd(.3,.55),s:rnd(2.5,5),c:col})}
function mud(x,y){const L=LV[G.lvl];for(let i=0;i<34;i++)addP({t:'m',w:1,x:x+rnd(-14,14),y:y-rnd(0,6),vx:rnd(-190,190),vy:-rnd(160,470),g:1200,l:0,m:rnd(.6,1.1),s:rnd(2,5),c:Math.random()<.5?L.pit[1]:L.pit[2]})}
function sparks(x,y,k,gold){for(let i=0;i<k;i++){const a=rnd(0,Math.PI*2),v=rnd(60,200);addP({t:'s',w:0,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:120,l:0,m:rnd(.35,.7),s:rnd(3,6),c:gold?(Math.random()<.5?'#ffd23f':'#fff6c2'):(Math.random()<.5?'#fff':'#ffe066'),r:rnd(0,3)})}}
function addText(x,y,s,col){G.texts.push({x,y,s,col,l:0})}

/* ---------- Spawning ---------- */
const GT={
  hay:()=>{const r=Math.random();return r<.4?[40,32]:r<.7?[68,32]:[40,56]},
  fence:()=>[rnd(30,62)|0,rnd(34,44)|0],
  stump:()=>[rnd(30,46)|0,rnd(24,44)|0],
  rock:()=>[rnd(38,64)|0,rnd(28,46)|0],
  cone:()=>Math.random()<.6?[26,36]:[54,36],
  bike:()=>[rnd(44,56)|0,rnd(34,40)|0],
  bench:()=>[rnd(44,56)|0,rnd(32,38)|0],
  cactus:()=>Math.random()<.6?[30,44]:[38,56],
  bamboo:()=>[rnd(30,40)|0,rnd(34,44)|0],
  iceberg:()=>[rnd(36,58)|0,rnd(32,54)|0],seal:()=>[rnd(42,58)|0,rnd(24,34)|0]
};
function spawn(){
  const L=LV[G.lvl],sp=G.speed,s=G.score,x=W+30,r=Math.random();
  let kind='ground';
  if(s>=180&&r<.26)kind='bird';else if(s>=30&&r<.5)kind='pit';
  if(kind==='pit'&&G.lastKind==='pit')kind='ground';
  let o;
  if(kind==='ground'){const type=L.gtypes[Math.random()<.5?0:1],d=GT[type]();o={kind,type,x,y:GY-d[1],w:d[0],h:d[1]}}
  else if(kind==='pit'){const w=70+(sp-BASE)*.25+rnd(-8,10);o={kind,x,y:GY,w,h:0,ph:rnd(0,6)}}
  else{const hi=Math.random()<.5;o={kind,x,y:hi?GY-54:GY-34,w:40,h:26,ph:rnd(0,6),hi}}
  G.obs.push(o);G.lastKind=kind;
  const gap=sp*.95+40+(kind==='pit'?25:0)+Math.random()*sp*.9;
  G.toNext=o.w+gap;
  const ix=x+o.w+gap*.5,q=Math.random();
  if(s>80&&q<.12){G.items.push({type:'truffle',x:ix,y:GY-104,ph:rnd(0,6)});G.toNext+=sp*.35}
  else if(q<.45)G.items.push({type:'apple',x:ix,y:Math.random()<.5?GY-18:GY-70,ph:rnd(0,6)});
}

/* ---------- Grisens fysik ---------- */
function doJump(){P.vel=JV;P.grounded=false;P.air=0;P.duck=false;SFX.jump();dust(P.x-6,GY,5)}
function jumpPress(id){jumpSrc.add(id);if(G.state!=='play')return;if(P.grounded)doJump();else P.jb=.14}
function jumpRelease(id){jumpSrc.delete(id)}
function duckPress(id){duckSrc.add(id);if(G.state==='play'&&!P.grounded)P.vel=Math.min(P.vel,-520)}
function duckRelease(id){duckSrc.delete(id)}
function checkPit(){
  const fx=P.x+6;
  for(const o of G.obs)if(o.kind==='pit'&&fx>o.x+10&&fx<o.x+o.w-10){stuck(o);return true}
  return false;
}
function stuck(o){
  G.state='stuck';G.cause='mud';G.endT=0;G.pit=o;P.duck=false;
  SFX.splash();mud(P.x+6,GY+8);addText(P.x+10,GY-70,'Grymt!','#fff');
}
function crash(){G.state='crash';G.cause='hit';G.endT=0;SFX.crash();dust(P.x+20,GY-P.alt-20,10)}
function updatePig(dt){
  P.t+=dt;
  const jh=jumpSrc.size>0,dh=duckSrc.size>0;
  if(P.jb>0)P.jb-=dt;
  if(P.grounded){
    P.duck=dh;
    P.dustT-=dt;if(P.dustT<=0){P.dustT=P.duck?.05:.075;dust(P.x-16,GY,1)}
    checkPit();
  }else{
    P.air+=dt;
    let g=GRAV;if(dh)g*=2.3;
    if(!jh&&P.air>.06&&P.vel>JCUT)P.vel=JCUT;
    P.vel-=g*dt;P.alt+=P.vel*dt;
    if(P.alt<=0){
      P.alt=0;P.vel=0;P.grounded=true;P.air=0;dust(P.x-4,GY,7);
      if(!checkPit()&&P.jb>0){P.jb=0;doJump()}
    }
  }
}
function pigBox(){
  const d=P.duck&&P.grounded,w=d?68:59,h=d?26:40,bx=d?P.x-26:P.x-23,by=GY-P.alt-h;
  return{x:bx+w*.09,y:by+h*.09,w:w*.82,h:h*.82};
}
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

/* ---------- Uppdatering ---------- */
function update(dt){
  G.time+=dt;G.speed=Math.min(MAXS,BASE+G.time*6)*LV[G.lvl].speed;
  const dx=G.speed*dt;G.dist+=dx;
  G.toNext-=dx;if(G.toNext<=0)spawn();
  for(const o of G.obs)o.x-=dx;
  for(const it of G.items)it.x-=dx;
  for(const p of G.parts)if(p.w)p.x-=dx;
  updatePig(dt);
  G.score=Math.floor(G.dist/40)+G.bonus;
  if(G.state!=='play')return;
  const hb=pigBox();
  for(const o of G.obs){
    if(o.kind!=='pit'){
      const ob={x:o.x+o.w*.09,y:o.y+o.h*.09,w:o.w*.82,h:o.h*.82};
      if(hit(hb,ob)){crash();return}
    }
    if(!o.passed&&o.x+o.w<P.x-16){o.passed=true;G.bonus+=10;addText(P.x+4,GY-P.alt-58,'+10','#ffffff');SFX.pass()}
  }
  G.obs=G.obs.filter(o=>o.x+o.w>-80);
  const vb={x:P.x-23,y:GY-P.alt-40,w:59,h:40};
  for(const it of G.items){
    if(it.got)continue;
    const cx=clamp(it.x,vb.x,vb.x+vb.w),cy=clamp(it.y,vb.y,vb.y+vb.h);
    if((cx-it.x)**2+(cy-it.y)**2<13*13){
      it.got=true;
      if(it.type==='apple'){G.bonus+=25;money+=2;saveMoney();addText(it.x,it.y-14,'+2 kr','#ffb3a8');sparks(it.x,it.y,9,false);SFX.apple()}
      else{G.bonus+=50;money+=10;saveMoney();addText(it.x,it.y-14,'+10 kr','#ffd23f');sparks(it.x,it.y,18,true);SFX.truffle()}
    }else if(it.type==='truffle'&&Math.random()<dt*7){
      addP({t:'s',w:1,x:it.x+rnd(-12,12),y:it.y+rnd(-12,10),vx:0,vy:-20,g:0,l:0,m:.5,s:rnd(2,3.5),c:'#fff6c2',r:0});
    }
  }
  G.items=G.items.filter(it=>!it.got&&it.x>-30);
}
function updateFx(dt){
  for(const p of G.parts){p.l+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
  G.parts=G.parts.filter(p=>p.l<p.m);
  for(const t of G.texts){t.l+=dt;t.y-=42*dt}
  G.texts=G.texts.filter(t=>t.l<.9);
}

/* ---------- Ritverktyg ---------- */
function circle(x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2)}
function ell(x,y,rx,ry,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2)}
function line(a,b,x,y){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()}
function rrp(x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function star4(x,y,r,rot){c.beginPath();for(let i=0;i<8;i++){const a=rot+i*Math.PI/4,rr=i%2?r*.35:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath()}
function fs(f,s,w){c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=w||2;c.stroke()}}

/* ---------- Bakgrund ---------- */
function cycle(){
  const L=LV[G.lvl],p=(G.score/400)%4,i=Math.floor(p),j=(i+1)%4,t=sm(clamp((p-i-.6)/.4,0,1));
  return{top:mixC(L.sky[i][0],L.sky[j][0],t),bot:mixC(L.sky[i][1],L.sky[j][1],t),n:NIGHT[i]+(NIGHT[j]-NIGHT[i])*t};
}
function hills(off,base,amp,freq,col){
  c.fillStyle=col;c.beginPath();c.moveTo(0,GY+2);
  for(let x=0;x<=W+20;x+=16){const X=x+off;c.lineTo(x,base-(Math.sin(X*freq)*amp+Math.sin(X*freq*2.3+1)*amp*.45))}
  c.lineTo(W+20,GY+2);c.closePath();c.fill();
}
function each(off,sp,fn){const a=Math.floor(off/sp)-1,b=Math.floor((off+W)/sp)+1;for(let i=a;i<=b;i++)fn(i*sp-off,i)}
function drawBg(cy){
  const L=LV[G.lvl],n=cy.n,day=1-n;
  const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,cy.top);g.addColorStop(1,cy.bot);c.fillStyle=g;c.fillRect(0,0,W,GY+2);
  if(n>.04){c.fillStyle='#fff';for(const s of STARS){c.globalAlpha=n*(.45+.55*Math.sin(G.anim*s.tw+s.p)**2);const x=((s.x-G.dist*.01)%W+W)%W;c.fillRect(x,s.y,s.r,s.r)}c.globalAlpha=1}
  const cx=W-Math.min(130,W*.18),cyy=Math.min(64,GY*.25);
  if(day>.04){c.globalAlpha=day;const sg=c.createRadialGradient(cx,cyy,10,cx,cyy,70);sg.addColorStop(0,'rgba(255,245,190,.7)');sg.addColorStop(1,'rgba(255,245,190,0)');c.fillStyle=sg;c.fillRect(cx-70,cyy-70,140,140);circle(cx,cyy,24);fs('#fff3b0');c.globalAlpha=1}
  if(n>.04){c.globalAlpha=n;const mg=c.createRadialGradient(cx,cyy,8,cx,cyy,60);mg.addColorStop(0,'rgba(230,235,255,.35)');mg.addColorStop(1,'rgba(230,235,255,0)');c.fillStyle=mg;c.fillRect(cx-60,cyy-60,120,120);circle(cx,cyy,19);fs('#f4f1de');c.fillStyle='#d8d2b6';circle(cx-6,cyy-4,4);c.fill();circle(cx+5,cyy+6,3);c.fill();circle(cx+7,cyy-7,2);c.fill();c.globalAlpha=1}
  // moln
  const cc=mixC('#ffffff','#5b6488',n);c.fillStyle=cc;c.globalAlpha=.88-.45*n;
  each(G.dist*.06+G.anim*7,240,(x,i)=>{const h=hash(i);if(h>.62)return;const y=24+h*Math.max(40,GY*.32),s=.7+hash(i+9)*.6;ell(x,y,26*s,10*s);c.fill();ell(x+18*s,y-7*s,18*s,12*s);c.fill();ell(x-16*s,y-3*s,15*s,9*s);c.fill()});
  c.globalAlpha=1;
  const far=mixC(L.far[0],L.far[1],n*.85),mid=mixC(L.mid[0],L.mid[1],n*.85);
  if(G.lvl==='farm'){
    hills(G.dist*.12,GY-62,16,.006,far);
    const off=G.dist*.32;
    each(off,210,(x,i)=>{const h=hash(i+3),y=GY-26;
      if(h<.32){c.fillStyle=mixC('#c4412f','#3a1f2a',n*.8);c.fillRect(x,y-34,46,36);c.beginPath();c.moveTo(x-4,y-34);c.lineTo(x+23,y-54);c.lineTo(x+50,y-34);c.closePath();c.fillStyle=mixC('#8f2b20','#2a1720',n*.8);c.fill();c.fillStyle=mixC('#f5e6c8','#6a6a7a',n*.7);c.fillRect(x+16,y-16,14,18);c.fillRect(x+18,y-30,10,8)}
      else if(h<.8){c.fillStyle=mixC('#7a5534','#2a2422',n*.8);c.fillRect(x+12,y-22,6,24);c.fillStyle=mixC('#4f9a3a','#163024',n*.85);circle(x+15,y-32,17);c.fill();circle(x+4,y-24,11);c.fill();circle(x+26,y-24,11);c.fill()}
      else{c.strokeStyle=mixC('#9b6f45','#30282a',n*.8);c.lineWidth=3;for(let k=0;k<4;k++)line(x+k*16,y+2,x+k*16,y-14);line(x-2,y-10,x+50,y-10)}
    });
    hills(G.dist*.32,GY-14,6,.013,mid);
  }else if(G.lvl==='forest'){
    c.fillStyle=far;c.beginPath();c.moveTo(0,GY);
    each(G.dist*.1,90,(x,i)=>{c.lineTo(x,GY-40-hash(i)*30);c.lineTo(x+45,GY-80-hash(i+7)*70)});
    c.lineTo(W+90,GY);c.closePath();c.fill();
    const pine=(x,hh,col,tc)=>{c.fillStyle=tc;c.fillRect(x-3,GY-12,6,14);c.fillStyle=col;for(let k=0;k<3;k++){const b=GY-8-k*hh*.28,w=(1-k*.25)*hh*.32;c.beginPath();c.moveTo(x-w,b);c.lineTo(x,b-hh*.45);c.lineTo(x+w,b);c.closePath();c.fill()}};
    each(G.dist*.22,34,(x,i)=>pine(x,50+hash(i)*50,mixC('#5b8f68','#12282a',n*.85),mixC('#5a4030','#1d1a1a',n*.8)));
    each(G.dist*.4,58,(x,i)=>pine(x+hash(i+2)*20,70+hash(i+5)*60,mid,mixC('#6b4a2b','#211c1a',n*.8)));
  }else if(G.lvl==='city'){
    const off=G.dist*.12;
    each(off,62,(x,i)=>{const bw=42+hash(i)*16,bh=Math.min(GY-30,60+hash(i+4)*120);c.fillStyle=far;c.fillRect(x,GY-bh,bw,bh);
      if(hash(i+8)<.3){c.fillRect(x+bw/2-1,GY-bh-14,2,14)}
      const a=.18+.75*n;c.fillStyle=n>.3?'#ffd86b':'#e9f2ff';
      for(let wy=GY-bh+8;wy<GY-10;wy+=12)for(let wx=x+6;wx<x+bw-8;wx+=10){if(hash(i*31+wy*.7+wx*.13)>(n>.3?.55:.35)){c.globalAlpha=a;c.fillRect(wx,wy,5,6)}}
      c.globalAlpha=1});
    each(G.dist*.34,150,(x,i)=>{const h=hash(i+11);
      if(h<.5){c.fillStyle=mid;c.fillRect(x,GY-58,4,58);c.fillRect(x-8,GY-60,20,4);
        if(n>.1){const lg=c.createRadialGradient(x+2,GY-54,2,x+2,GY-54,46);lg.addColorStop(0,`rgba(255,220,140,${.75*n})`);lg.addColorStop(1,'rgba(255,220,140,0)');c.fillStyle=lg;c.fillRect(x-46,GY-100,96,100)}
        c.fillStyle=n>.1?'#ffe9a8':mixC('#e8e8f0','#555',n);circle(x+2,GY-55,4);c.fill()}
      else{c.fillStyle=mixC('#5e9a52','#173022',n*.85);circle(x,GY-12,13);c.fill();circle(x+14,GY-10,10);c.fill()}
    });
  }else if(G.lvl==='jungle'){
    const deep=mixC('#14583d','#102a31',n*.72),leaf=mixC('#3da65c','#183b38',n*.75),light=mixC('#78c85c','#315044',n*.65);
    const trunk=mixC('#765237','#302f32',n*.7),rock=mixC('#71836a','#3b4b50',n*.65),rockLight=mixC('#9aaa7c','#687780',n*.65);
    const mountainFar=mixC('#5e9d72','#29463e',n*.68),mountainNear=mixC('#397e5c','#1d3b36',n*.7);
    each(G.dist*.018,205,(x,i)=>{const w=150+hash(i+790)*95,h=27+hash(i+791)*35,b=GY-16;c.fillStyle=mountainFar;c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x+w*.16,b-h*.72,x+w*.43,b-h);c.quadraticCurveTo(x+w*.73,b-h*.93,x+w,b);c.closePath();c.fill()});
    each(G.dist*.052,154,(x,i)=>{const w=125+hash(i+800)*80,h=20+hash(i+801)*27,b=GY-12;c.fillStyle=mountainNear;c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x+w*.2,b-h*.7,x+w*.48,b-h);c.quadraticCurveTo(x+w*.76,b-h*.88,x+w,b);c.closePath();c.fill()});
    hills(G.dist*.025,GY-22,18,.004,deep);
    hills(G.dist*.07,GY-14,8,.01,mountainNear);
    // Massive canopy trees in the far background
    each(G.dist*.045,148,(x,i)=>{
      const h=GY*(.42+hash(i+701)*.36),w=34+hash(i+702)*36,top=GY-h,cw=34+hash(i+703)*32,ch=17+hash(i+704)*15;
      c.fillStyle=deep;c.beginPath();c.moveTo(x-w/2,GY+2);c.lineTo(x-w*.35,top+42);c.lineTo(x-w*.8,top+65);c.lineTo(x-w*.55,top+20);c.lineTo(x-w*.95,top+34);c.lineTo(x-w*.42,top-5);c.lineTo(x,top-26);c.lineTo(x+w*.48,top+4);c.lineTo(x+w*.9,top+30);c.lineTo(x+w*.48,top+44);c.lineTo(x+w*.34,GY+2);c.closePath();c.fill();
      c.fillStyle=trunk;c.fillRect(x-w*.22,top+20,w*.44,h-18);
      c.strokeStyle=trunk;c.lineCap='round';c.lineWidth=7;c.beginPath();c.moveTo(x,top+h*.48);c.quadraticCurveTo(x-w*.4,top+h*.27,x-w*.82,top+h*.3);c.moveTo(x-w*.82,top+h*.3);c.lineTo(x-w*1.1,top+h*.19);c.moveTo(x,top+h*.39);c.quadraticCurveTo(x+w*.38,top+h*.2,x+w*.77,top+h*.25);c.lineTo(x+w,top+h*.13);c.stroke();
      c.fillStyle=leaf;for(let j=0;j<5;j++){const a=j*Math.PI*.4;c.beginPath();c.ellipse(x+Math.cos(a)*cw*.7,top+Math.sin(a)*ch*.7,cw,ch,a,0,Math.PI*2);c.fill()}
      c.fillStyle=light;circle(x,top-2,cw*.48+hash(i+705)*8);c.fill();
      for(let j=0;j<3;j++){const vx=x+(j-1)*cw*.75,vy=top+8,vlen=30+hash(i*9+j+760)*52;c.strokeStyle=leaf;c.lineWidth=2.3;c.beginPath();c.moveTo(vx,vy);c.bezierCurveTo(vx-5,vy+vlen*.35,vx+5,vy+vlen*.65,vx+(j-1)*7,vy+vlen);c.stroke();for(let q=1;q<=3;q++){const ly=vy+vlen*q/4,side=q%2?1:-1;c.fillStyle=q%2?light:leaf;c.beginPath();c.ellipse(vx+side*5,ly,6,2.4,side*.5,0,Math.PI*2);c.fill()}}
    });
    // Large rounded boulders among the trees
    each(G.dist*.16,188,(x,i)=>{
      const w=112+hash(i+720)*66,h=58+hash(i+721)*38,b=GY+5;
      c.fillStyle=rock;c.beginPath();c.moveTo(x,b);c.lineTo(x+w*.06,b-h*.35);c.lineTo(x+w*.2,b-h*.72);c.lineTo(x+w*.42,b-h);c.lineTo(x+w*.61,b-h*.82);c.lineTo(x+w*.8,b-h*.92);c.lineTo(x+w*.96,b-h*.48);c.lineTo(x+w,b);c.closePath();c.fill();
      c.fillStyle=rockLight;c.beginPath();c.moveTo(x+w*.2,b-h*.72);c.lineTo(x+w*.42,b-h);c.lineTo(x+w*.56,b-h*.77);c.lineTo(x+w*.48,b-h*.54);c.lineTo(x+w*.3,b-h*.48);c.closePath();c.fill();
      c.fillStyle=light;ell(x+w*.72,b-h*.36,w*.09,3,-.25);c.fill();ell(x+w*.17,b-h*.22,w*.07,2,.2);c.fill();
    });
    // A closer layer of broad leafy trees
    each(G.dist*.25,94,(x,i)=>{
      const h=76+hash(i+740)*142,w=15+hash(i+741)*24,top=GY-h,cw=24+hash(i+742)*22,ch=12+hash(i+743)*13;
      c.fillStyle=trunk;c.beginPath();c.moveTo(x-w/2,GY+2);c.lineTo(x-w*.26,top+14);c.lineTo(x+w*.22,top+14);c.lineTo(x+w/2,GY+2);c.closePath();c.fill();
      c.strokeStyle=trunk;c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,top+56);c.quadraticCurveTo(x-17,top+31,x-39,top+35);c.moveTo(x,top+48);c.quadraticCurveTo(x+17,top+27,x+37,top+30);c.stroke();
      c.fillStyle=mid;for(let j=0;j<4;j++){const a=j*Math.PI*.5;c.beginPath();c.ellipse(x+Math.cos(a)*cw*.65,top+Math.sin(a)*ch*.65,cw,ch,a,0,Math.PI*2);c.fill()}
      c.fillStyle=light;circle(x+8,top-4,9);c.fill();
      for(let j=0;j<2;j++){const vx=x+(j?19:-19),vy=top+4,vlen=24+hash(i*11+j+780)*34;c.strokeStyle=leaf;c.lineWidth=1.8;c.beginPath();c.moveTo(vx,vy);c.quadraticCurveTo(vx+7,vy+vlen*.55,vx-3,vy+vlen);c.stroke();c.fillStyle=light;c.beginPath();c.ellipse(vx+3,vy+vlen*.7,5,2,-.4,0,Math.PI*2);c.fill()}
    });
  }else if(G.lvl==='antarctica'){
    const distant=mixC('#b9e8ff','#304b83',n*.8),close=mixC('#e7f8ff','#536d9e',n*.75);
    hills(G.dist*.025,GY-44,32,.004,distant);
    each(G.dist*.13,190,(x,i)=>{
      const w=90+hash(i+501)*75,h=34+hash(i+502)*48;
      c.fillStyle=close;c.beginPath();c.moveTo(x,GY-22);c.lineTo(x+w*.12,GY-h*.65);c.lineTo(x+w*.27,GY-h);c.lineTo(x+w*.43,GY-h*.55);c.lineTo(x+w*.55,GY-h*.82);c.lineTo(x+w*.72,GY-h*.42);c.lineTo(x+w,GY-22);c.closePath();c.fill();
      c.fillStyle=mixC('#fff','#b7d5f6',n*.5);c.beginPath();c.moveTo(x+w*.27,GY-h);c.lineTo(x+w*.43,GY-h*.55);c.lineTo(x+w*.36,GY-h*.68);c.closePath();c.fill();
    });
    each(G.dist*.2,260,(x,i)=>{const y=GY-78-hash(i+630)*45;c.fillStyle=mixC('#fff','#a9c5ed',n*.5);c.beginPath();c.moveTo(x,y+24);c.lineTo(x+8,y);c.lineTo(x+18,y+18);c.lineTo(x+30,y+4);c.lineTo(x+44,y+25);c.closePath();c.fill()});
    if(n>.15){c.save();c.globalAlpha=n*.48;c.lineWidth=7;c.lineCap='round';for(let k=0;k<4;k++){c.strokeStyle=['#7bffda','#77caff','#b08bff','#9effd2'][k];c.beginPath();for(let x=0;x<=W;x+=16){const y=GY*.24+k*10+Math.sin(x*.012+G.anim*.7+k)*13+Math.sin(x*.025-G.anim*.35)*5;if(x===0)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke()}c.restore()}
  }else{
    const distant=mixC('#c99a65','#403746',n*.82),close=mixC('#b8794b','#443641',n*.82);
    const rock=mixC('#9c6945','#342f38',n*.82),lit=mixC('#d9ad72','#65505a',n*.72);
    const ridge=(off,step,base,height,col,seed)=>each(off,step,(x,i)=>{
      const w=step+26,h=height*(.64+hash(i+seed)*.48);
      const p1=base-h*(.48+hash(i+seed+1)*.2),p2=base-h*(.8+hash(i+seed+2)*.2),p3=base-h*(.5+hash(i+seed+3)*.23),p4=base-h*(.78+hash(i+seed+4)*.2);
      c.fillStyle=col;c.beginPath();c.moveTo(x,base);c.lineTo(x+w*.16,p1);c.lineTo(x+w*.32,p2);c.lineTo(x+w*.48,p3);c.lineTo(x+w*.68,p4);c.lineTo(x+w*.84,base-h*.38);c.lineTo(x+w,base);c.closePath();c.fill();
      c.fillStyle=lit;c.beginPath();c.moveTo(x+w*.32,p2);c.lineTo(x+w*.48,p3);c.lineTo(x+w*.52,base);c.closePath();c.fill();
    });
    ridge(G.dist*.025,210,GY+4,100,distant,410);
    ridge(G.dist*.07,145,GY+7,70,close,620);
    each(G.dist*.22,112,(x,i)=>{
      const w=18+hash(i+810)*25,h=13+hash(i+820)*19,b=GY+5;
      c.fillStyle=rock;c.beginPath();c.moveTo(x,b);c.lineTo(x+w*.12,b-h*.5);c.lineTo(x+w*.38,b-h);c.lineTo(x+w*.62,b-h*.68);c.lineTo(x+w*.82,b-h*.38);c.lineTo(x+w,b);c.closePath();c.fill();
      c.fillStyle=lit;c.beginPath();c.moveTo(x+w*.38,b-h);c.lineTo(x+w*.62,b-h*.68);c.lineTo(x+w*.55,b);c.closePath();c.fill();
    });
  }
}
function drawGroundAll(n){
  const L=LV[G.lvl];
  c.fillStyle=mixC(L.gnd[0],L.gnd[1],n*.6);c.fillRect(0,GY,W,H-GY);
  c.fillStyle=mixC(L.top[0],L.top[1],n*.6);c.fillRect(0,GY,W,7);
  c.fillStyle=`rgba(255,250,235,${.18+.4*n})`;c.fillRect(0,GY,W,1.6);
  if(G.lvl==='city'){c.fillStyle=L.mark;c.globalAlpha=.85;each(G.dist,60,x=>c.fillRect(x,GY+30,30,4));c.globalAlpha=1;c.fillStyle='rgba(0,0,0,.15)';each(G.dist,48,x=>c.fillRect(x,GY+7,2,9))}
  else if(G.lvl==='antarctica'){c.fillStyle='rgba(255,255,255,.7)';each(G.dist,34,(x,i)=>{c.fillRect(x+hash(i)*12,GY+13,12+hash(i+2)*12,2);c.fillRect(x+hash(i+3)*18,GY+39,8+hash(i+4)*8,2)});c.fillStyle='rgba(93,169,211,.35)';each(G.dist,72,(x,i)=>{if(hash(i+8)>.55){c.beginPath();c.ellipse(x+hash(i+9)*20,GY+23,4,2,0,0,Math.PI*2);c.fill()}})}
  else{c.fillStyle=L.mark;each(G.dist,26,(x,i)=>{const h=hash(i);c.fillRect(x+h*10,GY+12+h*34,3+h*4,2.5)});
    c.fillStyle=mixC(L.top[0],L.top[1],n*.6);each(G.dist,22,(x,i)=>{if(hash(i+5)<.5){c.beginPath();c.moveTo(x,GY);c.lineTo(x+3,GY-5);c.lineTo(x+6,GY);c.fill()}})}
}
function pitPath(o){const x=o.x,w=o.w;c.beginPath();c.moveTo(x,GY);c.quadraticCurveTo(x+3,GY+30,x+16,GY+36);c.lineTo(x+w-16,GY+36);c.quadraticCurveTo(x+w-3,GY+30,x+w,GY);c.closePath()}
function drawPit(o,n){
  const L=LV[G.lvl];
  c.save();pitPath(o);c.fillStyle=L.pit[0];c.fill();c.clip();
  c.fillStyle=L.pit[1];c.fillRect(o.x,GY+10,o.w,40);
  c.fillStyle=L.pit[2];c.globalAlpha=.7;ell(o.x+o.w*.35,GY+13,o.w*.18,2.2);c.fill();ell(o.x+o.w*.7,GY+16,o.w*.1,1.6);c.fill();c.globalAlpha=1;
  for(let k=0;k<3;k++){const ph=(G.anim*.8+k*.37+o.ph)%1;c.globalAlpha=1-ph;c.strokeStyle=L.pit[2];c.lineWidth=1.2;circle(o.x+o.w*(.25+k*.25),GY+14-ph*3,1.5+ph*2.5);c.stroke()}
  c.globalAlpha=1;c.restore();
  c.strokeStyle=`rgba(255,240,210,${.35+.5*n})`;c.lineWidth=2;
  c.beginPath();c.moveTo(o.x-3,GY+.5);c.quadraticCurveTo(o.x+3,GY+30,o.x+16,GY+36);c.lineTo(o.x+o.w-16,GY+36);c.quadraticCurveTo(o.x+o.w-3,GY+30,o.x+o.w+3,GY+.5);c.stroke();
}
function pitFront(o){const L=LV[G.lvl];c.save();pitPath(o);c.clip();c.fillStyle=L.pit[1];c.beginPath();c.moveTo(o.x,GY+40);for(let x=0;x<=o.w;x+=6)c.lineTo(o.x+x,GY+12+Math.sin(x*.3+G.anim*6)*1.6);c.lineTo(o.x+o.w,GY+40);c.closePath();c.fill();c.restore()}

/* ---------- Hinder ---------- */
function drawObs(o){
  const{x,y,w,h}=o;
  switch(o.type){
    case 'hay':{const st=h>45?2:1,sh=h/st;for(let s=0;s<st;s++){const yy=y+s*sh;rrp(x,yy,w,sh,6);fs('#eac54b','#8c6a17',2);c.strokeStyle='rgba(150,112,25,.55)';c.lineWidth=1.2;for(let k=1;k<4;k++)line(x+5,yy+sh*k/4,x+w-5,yy+sh*k/4);c.fillStyle='#b5482c';c.fillRect(x+w*.27,yy,3,sh);c.fillRect(x+w*.68,yy,3,sh)}break}
    case 'fence':{const k=Math.max(2,Math.round(w/16)),step=(w-7)/(k-1);rrp(x,y+h*.25,w,6,2);fs('#b8814a','#5e3c1c',1.5);rrp(x,y+h*.6,w,6,2);fs('#b8814a','#5e3c1c',1.5);
      for(let i=0;i<k;i++){const px=x+i*step;c.beginPath();c.moveTo(px,y+h);c.lineTo(px,y+5);c.lineTo(px+3.5,y);c.lineTo(px+7,y+5);c.lineTo(px+7,y+h);c.closePath();fs('#c99459','#5e3c1c',1.5)}break}
    case 'stump':{rrp(x+2,y+5,w-4,h-5,3);fs('#8a5a32','#4a2c14',2);c.strokeStyle='rgba(60,34,14,.5)';c.lineWidth=1.5;for(let k=1;k<4;k++)line(x+w*k/4,y+12,x+w*k/4+2,y+h-4);
      c.fillStyle='#8a5a32';c.beginPath();c.moveTo(x-4,y+h);c.lineTo(x+4,y+h-10);c.lineTo(x+10,y+h);c.fill();c.beginPath();c.moveTo(x+w+4,y+h);c.lineTo(x+w-4,y+h-10);c.lineTo(x+w-10,y+h);c.fill();
      ell(x+w/2,y+5,w/2-2,5);fs('#e0b276','#4a2c14',2);c.strokeStyle='#b07d45';c.lineWidth=1;ell(x+w/2,y+5,w/4,2.4);c.stroke();break}
    case 'rock':{c.beginPath();c.moveTo(x,y+h);c.quadraticCurveTo(x-3,y+h*.3,x+w*.38,y);c.quadraticCurveTo(x+w*.82,y-2,x+w,y+h*.5);c.lineTo(x+w,y+h);c.closePath();fs('#949aa2','#454b52',2);
      c.beginPath();c.moveTo(x+w*.22,y+h*.35);c.quadraticCurveTo(x+w*.35,y+h*.1,x+w*.6,y+h*.12);c.quadraticCurveTo(x+w*.4,y+h*.25,x+w*.3,y+h*.45);c.closePath();c.fillStyle='#c3c8ce';c.fill();
      ell(x+w*.7,y+h*.2,w*.14,3.5,.3);c.fillStyle='#6fae4d';c.fill();break}
    case 'bike':{const rear=x+10,front=x+w-10,wheelY=y+h-8,r=8,crank=x+w*.5,crankY=wheelY-1,seatX=x+w*.34,seatY=y+8,barX=x+w*.77,barY=y+9;
      c.strokeStyle='#252932';c.lineWidth=2.5;circle(rear,wheelY,r);c.stroke();circle(front,wheelY,r);c.stroke();
      c.strokeStyle='#d83a4b';c.lineWidth=2.8;line(rear,wheelY,crank,crankY);c.stroke();line(crank,crankY,front,wheelY);c.stroke();line(rear,wheelY,seatX,seatY);c.stroke();line(seatX,seatY,crank,crankY);c.stroke();line(seatX,seatY,barX,barY);c.stroke();line(barX,barY,front,wheelY);c.stroke();
      c.strokeStyle='#33323a';c.lineWidth=2.5;line(seatX-5,seatY,seatX+5,seatY);c.stroke();line(barX-3,barY,barX+5,barY-2);c.stroke();line(crank-5,crankY+4,crank+5,crankY-4);c.stroke();
      c.fillStyle='#ffe066';circle(crank,crankY,2.2);c.fill();break}
    case 'cactus':{c.fillStyle='#26734b';rrp(x+w*.34,y+4,w*.32,h-4,9);c.fill();rrp(x+1,y+h*.38,w*.42,7,3);c.fill();c.fillRect(x+1,y+h*.25,7,h*.16);rrp(x+w*.58,y+h*.55,w*.4,7,3);c.fill();c.fillRect(x+w*.83,y+h*.39,7,h*.17);c.strokeStyle='#d9efaa';c.lineWidth=1;for(let k=0;k<5;k++){const yy=y+10+k*8;line(x+w*.4,yy,x+w*.31,yy+3);line(x+w*.6,yy+4,x+w*.69,yy+7)}break}
    case 'bamboo':{const stems=3,sw=Math.max(6,w*.2);for(let i=0;i<stems;i++){const bx=x+3+i*(w-8)/(stems-1),bh=h*(.68+((i*7)%3)*.1),by=y+h-bh;rrp(bx,by,sw,bh,3);fs(i===1?'#70b94a':'#4d9b43','#285f39',1.2);c.strokeStyle='rgba(213,239,130,.8)';c.lineWidth=1;for(let j=1;j<3;j++)line(bx+1,by+bh*j/3,bx+sw-1,by+bh*j/3);c.stroke();c.strokeStyle='#347b3b';c.lineWidth=2;line(bx+sw/2,by+2,bx+sw/2-5,by-5);c.stroke();c.fillStyle='#56a94b';c.beginPath();c.ellipse(bx+sw/2-8,by-5,7,2.5,-.4,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(bx+sw/2+5,by+5,6,2.2,.45,0,Math.PI*2);c.fill()}break}
    case 'iceberg':{c.beginPath();c.moveTo(x,y+h);c.lineTo(x+w*.12,y+h*.55);c.lineTo(x+w*.34,y+h*.12);c.lineTo(x+w*.48,y+h*.42);c.lineTo(x+w*.7,y);c.lineTo(x+w*.94,y+h*.48);c.lineTo(x+w,y+h);c.closePath();fs('#dff8ff','#78b8d5',2);c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.moveTo(x+w*.34,y+h*.12);c.lineTo(x+w*.48,y+h*.42);c.lineTo(x+w*.42,y+h*.38);c.closePath();c.fill();c.strokeStyle='rgba(83,165,204,.7)';c.lineWidth=1.5;line(x+w*.2,y+h*.72,x+w*.38,y+h*.83);line(x+w*.63,y+h*.62,x+w*.79,y+h*.55);break}
    case 'seal':{ell(x+w*.52,y+h*.69,w*.48,h*.3);fs('#637e91','#354b60',2);ell(x+w*.72,y+h*.37,w*.22,h*.2);fs('#829bab','#354b60',1.5);c.fillStyle='#1f2c3b';circle(x+w*.78,y+h*.34,1.5);c.fill();c.fillStyle='#8fd7ec';c.beginPath();c.ellipse(x+w*.2,y+h*.77,w*.25,h*.11,-.3,0,Math.PI*2);c.fill();c.strokeStyle='#d6f4ff';c.lineWidth=1;line(x+w*.76,y+h*.45,x+w*.88,y+h*.49);c.stroke();break}
    case 'cone':{const k=w>40?2:1,cw=w/k;for(let i=0;i<k;i++){const cx=x+cw*i+cw/2,b=y+h-5,l=cx-cw/2+3,r=cx+cw/2-3;rrp(cx-cw/2,b,cw,5,2);fs('#33343a');
      c.beginPath();c.moveTo(l,b);c.lineTo(cx-2,y);c.lineTo(cx+2,y);c.lineTo(r,b);c.closePath();fs('#ff7a1a','#9c3d00',2);
      c.fillStyle='#fff';for(const f of[.35,.65]){const t1=f,t2=f+.12,yy1=y+(b-y)*t1,yy2=y+(b-y)*t2,w1=(r-l)/2*t1,w2=(r-l)/2*t2;c.beginPath();c.moveTo(cx-w1,yy1);c.lineTo(cx+w1,yy1);c.lineTo(cx+w2,yy2);c.lineTo(cx-w2,yy2);c.closePath();c.fill()}}break}
    case 'bench':{const lx=x+11,rx=x+w-11,seat=y+h*.52;
      c.strokeStyle='#493038';c.lineWidth=4;line(lx,y+5,lx,seat+3);c.stroke();line(rx,y+5,rx,seat+3);c.stroke();
      line(x+13,seat+4,x+9,y+h);c.stroke();line(x+w-13,seat+4,x+w-9,y+h);c.stroke();
      rrp(x+10,y+5,w-20,6,2);fs('#d9414b','#76232c',1.5);rrp(x+10,y+13,w-20,6,2);fs('#c82e3d','#76232c',1.5);
      rrp(x+5,seat,w-10,7,2);fs('#cf3542','#76232c',1.7);c.strokeStyle='rgba(255,190,170,.55)';c.lineWidth=1;line(x+11,seat+2,x+w-11,seat+2);c.stroke();break}
  }
}
function drawBird(o){
  const t=G.anim*12+o.ph,f=Math.sin(t),type=LV[G.lvl].bird;
  c.save();c.translate(o.x+o.w/2,o.y+o.h/2+Math.sin(t*.4)*1.5);
  if(type==='owl'){
    c.save();c.translate(4,-2);c.rotate(-.5+f*.8);ell(10,0,14,5);fs('#6e4626','#3a2412',1.5);c.restore();
    ell(0,1,15,12);fs('#8b5e34','#3a2412',2);
    c.fillStyle='#8b5e34';c.beginPath();c.moveTo(-14,-7);c.lineTo(-12,-16);c.lineTo(-7,-9);c.fill();c.beginPath();c.moveTo(-1,-9);c.lineTo(2,-16);c.lineTo(4,-7);c.fill();
    ell(-6,0,10,8);fs('#efd7a8');
    c.fillStyle='#ffd23f';circle(-10,-1,3.8);c.fill();circle(-2,-1,3.8);c.fill();c.fillStyle='#1a1a1a';circle(-10.5,-1,1.8);c.fill();circle(-2.5,-1,1.8);c.fill();
    c.fillStyle='#e08a2a';c.beginPath();c.moveTo(-8,2);c.lineTo(-4,2);c.lineTo(-6,6);c.fill();
  }else{
    const col=type==='crow'?['#262833','#454859','#f2a33a','#9aa0b8']:type==='vulture'?['#58423d','#765444','#e69b45','#b59570']:type==='skua'?['#4d5867','#8d9cad','#f1a94d','#d5e5f0']:type==='parrot'?['#ed4545','#21a56b','#ffd53d','#1b6fc1']:['#9aa3b2','#6d7789','#f0a04a','#4a5262'];
    c.fillStyle=col[0];c.beginPath();c.moveTo(14,0);c.lineTo(25,-5);c.lineTo(25,5);c.closePath();c.fill();
    ell(2,2,16,8.5);fs(col[0],col[3],1.5);
    if(type==='pigeon'){ell(-9,1,4.5,6.5);c.fillStyle='#5f9c86';c.fill()}
    circle(-13,-1,7);fs(col[0],col[3],1.5);
    c.fillStyle=col[2];c.beginPath();c.moveTo(-19,-3);c.lineTo(-27,0);c.lineTo(-19,2);c.closePath();c.fill();
    c.fillStyle='#fff';circle(-15,-2.5,2);c.fill();c.fillStyle='#111';circle(-15.6,-2.5,1);c.fill();
    c.save();c.translate(3,-1);c.scale(1,f||.05);c.beginPath();c.moveTo(-9,0);c.lineTo(11,0);c.lineTo(4,-19);c.closePath();fs(col[1],col[3],1.2);c.restore();
  }
  c.restore();
}
function drawItem(it){
  const y=it.y+Math.sin(G.anim*4+it.ph)*3,x=it.x;
  if(it.type==='apple'){
    circle(x,y,9.5);fs('#e3342f','#7a1411',2);c.fillStyle='rgba(255,255,255,.75)';circle(x-3.2,y-3.2,2.6);c.fill();
    c.strokeStyle='#5b3a1a';c.lineWidth=2;line(x,y-8,x+1.5,y-13);ell(x+5,y-12,4.5,2.2,-.5);c.fillStyle='#4caf50';c.fill();
  }else{
    const g=c.createRadialGradient(x-3,y-4,1,x,y,12);g.addColorStop(0,'#fff6b8');g.addColorStop(.5,'#f2b632');g.addColorStop(1,'#b7791f');
    c.beginPath();for(let k=0;k<=12;k++){const a=k/12*Math.PI*2,r=10.5+Math.sin(k*2.7)*1.6;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.9)}c.closePath();fs(g,'#7a4e0e',1.6);
    c.fillStyle='rgba(122,78,14,.55)';circle(x+3,y+2,1.6);c.fill();circle(x-4,y+4,1.3);c.fill();circle(x+5,y-4,1.1);c.fill();
    c.globalAlpha=.5+.5*Math.sin(G.anim*6+it.ph);star4(x-4,y-5,5,G.anim);c.fillStyle='#fff';c.fill();c.globalAlpha=1;
  }
}

/* ---------- Grisen ---------- */
function makeWoolTexture(){
  const tex=document.createElement('canvas');tex.width=160;tex.height=128;
  const tc=tex.getContext('2d'),colors=['#c5b28d','#fff8e4','#d4c29c','#b9a37b','#f4e8ca'];
  let seed=73291;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  tc.lineCap='round';
  for(let i=0;i<7000;i++){
    const x=rand()*tex.width,y=rand()*tex.height,len=2.5+rand()*5.5;
    const a=(rand()-.5)*1.35,bend=(rand()-.5)*1.1,dx=Math.cos(a)*len,dy=Math.sin(a)*len;
    tc.strokeStyle=colors[(rand()*colors.length)|0];tc.globalAlpha=.48+rand()*.42;tc.lineWidth=.55+rand()*.65;
    tc.beginPath();tc.moveTo(x,y);tc.quadraticCurveTo(x+dx*.48-dy*bend*.22,y+dy*.48+dx*bend*.22,x+dx,y+dy);tc.stroke();
  }
  tc.globalAlpha=1;
  return tex;
}
const WOOL_TEXTURE=makeWoolTexture();
function drawPig(x,feet,pose){
  const t=P.t;
  if(pose!=='stuck'){const s=clamp(1-P.alt/160,.35,1);c.fillStyle='rgba(0,0,0,.18)';ell(x+6,GY+1,24*s,3.5*s);c.fill()}
  c.save();c.translate(x,feet);
  let rot=0,sx=1,sy=1,bob=0,earA=0;
  if(pose==='run'){bob=-Math.abs(Math.sin(t*13))*2.5;earA=Math.sin(t*13)*.15}
  else if(pose==='jump'){rot=clamp(-P.vel/2600,-.32,.32);earA=-.55}
  else if(pose==='duck'){sx=1.15;sy=.66;earA=.7}
  else if(pose==='stuck'){rot=Math.sin(G.anim*22)*.06;earA=.4}
  else if(pose==='crash'){rot=.12;earA=.5}
  c.translate(0,bob);c.rotate(rot);c.scale(sx,sy);
  c.lineJoin='round';c.lineCap='round';
  const palettes={
    classic:['#7a2f45','#f7a7b8','#ea8aa2','#f48fa8'],
    muddy:['#7a2f45','#f7a7b8','#ea8aa2','#f48fa8'],
    boar:['#3c281e','#a66d45','#805131','#c68c5c'],
    woolly:['#65513b','#eee1bb','#d3bf91','#e5ce9e'],
    brush:['#39231b','#914e32','#b96b43','#75402d']
  };
  const [O,B,S,N]=palettes[selectedPig]||palettes.classic,LX=[-15,-6,8,17];
  const legTips=[];
  for(let i=0;i<4;i++){
    let a=0,len=11;
    if(pose==='run'||pose==='duck')a=Math.sin(t*(pose==='duck'?20:16)+(i%2?Math.PI:0)+(i>1?.6:0))*.7;
    else if(pose==='jump'){a=i<2?.9:-.9;len=8}
    else a=Math.sin(G.anim*30+i)*.3;
    const lx=LX[i],ly=-12,ex=lx+Math.sin(a)*len,ey=ly+Math.cos(a)*len;
    legTips.push({x:ex,y:ey});
    c.strokeStyle=O;c.lineWidth=selectedPig==='woolly'?6.5:7.5;line(lx,ly,ex,ey);c.strokeStyle=S;c.lineWidth=5;line(lx,ly,ex,ey);
    if(selectedPig==='woolly'){
      c.lineCap='round';
      for(let j=0;j<7;j++){
        const q=(j+1)/8,px=lx+(ex-lx)*q,py=ly+(ey-ly)*q;
        const side=(hash(i*17+j*3)-.5)*4,dx=-(ey-ly)*.12,dy=(ex-lx)*.12;
        c.strokeStyle=j%3===0?'#fff8e4':'#c3ae86';c.lineWidth=.7;
        c.beginPath();c.moveTo(px+side,py);c.quadraticCurveTo(px+side+dx,py+dy,px+side+dx*1.5,py+dy*1.5);c.stroke();
      }
    }
    c.fillStyle='#5a2434';circle(ex,ey,2.6);c.fill();
  }
  c.strokeStyle=O;c.lineWidth=selectedPig==='woolly'?1.8:2.2;const tw=Math.sin(G.anim*10)*2;
  c.beginPath();c.moveTo(-22,-24);c.bezierCurveTo(-30,-30+tw,-35,-20,-28,-19);c.bezierCurveTo(-24,-18,-26,-25,-30,-24);c.stroke();
  if(selectedPig==='woolly'){
    c.strokeStyle='#c3ae86';c.lineWidth=.8;
    for(let i=0;i<7;i++){
      const u=i/6,tx=-23-u*8,ty=-24+Math.sin(u*Math.PI)*4;
      c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(tx-1,ty-1.5,tx-2,ty+.7);c.stroke();
    }
  }
  if(selectedPig==='brush'){
    c.fillStyle='#42291f';c.beginPath();c.moveTo(-20,-31);c.lineTo(-15,-43);c.lineTo(-11,-33);c.lineTo(-6,-47);c.lineTo(-1,-33);c.lineTo(5,-44);c.lineTo(9,-31);c.closePath();c.fill();
  }
  ell(0,-22,23,15);fs(B,O,selectedPig==='woolly'?1.5:2);
  if(selectedPig==='woolly'){
    c.save();c.beginPath();c.ellipse(0,-22,22.2,14.2,0,0,Math.PI*2);c.clip();
    c.drawImage(WOOL_TEXTURE,-40,-52,80,60);c.restore();
  }
  ell(2,-14,15,5);c.fillStyle=selectedPig==='woolly'?'rgba(181,151,108,.42)':'rgba(234,138,162,.55)';c.fill();
  ell(-8,-27,4,3);c.fillStyle=selectedPig==='woolly'?'rgba(181,151,108,.3)':'rgba(234,138,162,.6)';c.fill();
  c.beginPath();c.moveTo(12,-33);c.lineTo(12,-45);c.lineTo(19,-36);c.closePath();fs(S,O,selectedPig==='woolly'?1.25:1.6);
  if(selectedPig==='woolly'){c.save();c.beginPath();c.moveTo(12,-33);c.lineTo(12,-45);c.lineTo(19,-36);c.closePath();c.clip();c.drawImage(WOOL_TEXTURE,-40,-52,80,60);c.restore()}
  circle(19,-26,12.5);fs(B,O,selectedPig==='woolly'?1.5:2);
  if(selectedPig==='woolly'){c.save();c.beginPath();c.arc(19,-26,11.7,0,Math.PI*2);c.clip();c.drawImage(WOOL_TEXTURE,-40,-52,80,60);c.restore()}
  c.save();c.translate(21,-36);c.rotate(earA);c.beginPath();c.moveTo(-5,1);c.lineTo(0,-11);c.lineTo(6,1);c.closePath();fs(S,O,selectedPig==='woolly'?1.25:1.6);
  if(selectedPig==='woolly'){c.save();c.beginPath();c.moveTo(-5,1);c.lineTo(0,-11);c.lineTo(6,1);c.closePath();c.clip();c.drawImage(WOOL_TEXTURE,-40,-52,80,60);c.restore()}
  c.restore();
  ell(30.5,-23,6.5,5.5);fs(N,O,selectedPig==='woolly'?1.5:2);c.fillStyle=O;circle(28.6,-23,1.3);c.fill();circle(32.4,-23,1.3);c.fill();
  if(selectedPig==='muddy'){
    c.save();c.beginPath();c.ellipse(0,-22,22.5,14.5,0,0,Math.PI*2);c.clip();
    c.fillStyle='#86532f';c.beginPath();c.moveTo(-24,-8);c.lineTo(-23,-19);c.lineTo(-17,-21);c.lineTo(-11,-19);c.lineTo(-6,-23);c.lineTo(1,-20);c.lineTo(8,-22);c.lineTo(14,-19);c.lineTo(19,-21);c.lineTo(24,-17);c.lineTo(24,-7);c.closePath();c.fill();
    c.fillStyle='rgba(62,42,29,.48)';for(const [mx,my,mr] of [[-16,-17,2.2],[-8,-20,1.6],[0,-16,2.4],[9,-19,1.8],[17,-15,2.2],[-3,-11,1.5],[13,-11,1.4]]){circle(mx,my,mr);c.fill()}
    c.restore();
    c.lineCap='round';c.strokeStyle='#86532f';c.lineWidth=7;for(const tip of legTips){c.beginPath();c.moveTo(tip.x,tip.y);c.lineTo(tip.x+(tip.x<0?-1:1)*1.5,1);c.stroke()}
    c.strokeStyle='rgba(207,157,92,.65)';c.lineWidth=2;for(const tip of legTips){c.beginPath();c.moveTo(tip.x,tip.y+2);c.lineTo(tip.x+(tip.x<0?-1:1)*1.5,-2);c.stroke()}
  }
  c.fillStyle='rgba(255,110,140,.45)';circle(20,-19,3.2);c.fill();
  if(pose==='stuck'||pose==='crash'){c.strokeStyle='#2b1a20';c.lineWidth=1.8;line(19.5,-31.5,24.5,-26.5);line(24.5,-31.5,19.5,-26.5);ell(26,-15.5,2.6,2);c.fillStyle='#5a2434';c.fill()}
  else{c.fillStyle='#2b1a20';circle(22,-29,2.5);c.fill();c.fillStyle='#fff';circle(22.9,-29.9,.9);c.fill()}
  c.restore();
  if(pose==='crash'){for(let k=0;k<3;k++){const a=G.anim*5+k*2.09;star4(x+20+Math.cos(a)*15,feet-52+Math.sin(a)*4,5,a);c.fillStyle='#ffd23f';c.fill()}}
}

/* ---------- Rendering ---------- */
let lastShown=-1;
function render(){
  const cy=cycle(),n=cy.n;
  c.clearRect(0,0,W,H);
  drawBg(cy);drawGroundAll(n);
  for(const o of G.obs)if(o.kind==='pit')drawPit(o,n);
  const glow=n>.15;
  if(glow){c.shadowColor=`rgba(255,246,220,${.75*n})`;c.shadowBlur=10*n}
  for(const it of G.items)drawItem(it);
  for(const o of G.obs){if(o.kind==='ground')drawObs(o);else if(o.kind==='bird')drawBird(o)}
  c.shadowBlur=0;c.shadowColor='transparent';
  let pose='run';
  if(G.state==='stuck'||(G.state==='over'&&G.cause==='mud'))pose='stuck';
  else if(G.state==='crash'||G.state==='over')pose='crash';
  else if(G.state!=='menu'){pose=!P.grounded?'jump':P.duck?'duck':'run'}
  const feet=pose==='stuck'?GY+8+P.sink:GY-P.alt;
  drawPig(P.x,feet,pose);
  if(pose==='stuck'&&G.pit)pitFront(G.pit);
  for(const p of G.parts){
    const a=1-p.l/p.m;c.globalAlpha=p.t==='m'?Math.min(1,a*1.6):a;c.fillStyle=p.c;
    if(p.t==='d'){circle(p.x,p.y,p.s*(1+p.l/p.m));c.globalAlpha=a*.7;c.fill()}
    else if(p.t==='m'){circle(p.x,p.y,p.s);c.fill()}
    else{star4(p.x,p.y,p.s*(1-.4*p.l/p.m),p.r+p.l*6);c.fill()}
  }
  c.globalAlpha=1;
  c.font='900 18px ui-rounded,"SF Pro Rounded","Segoe UI",system-ui,sans-serif';c.textAlign='center';c.lineJoin='round';
  for(const t of G.texts){c.globalAlpha=1-Math.max(0,(t.l-.5)/.4);c.lineWidth=4;c.strokeStyle='rgba(40,16,28,.85)';c.strokeText(t.s,t.x,t.y);c.fillStyle=t.col;c.fillText(t.s,t.x,t.y)}
  c.globalAlpha=1;
  if(G.state!=='menu'&&G.score!==lastShown){lastShown=G.score;scoreEl.textContent=G.score}
}

/* ---------- Loop med delta-time ---------- */
let last=performance.now();
function frame(now){
  let dt=(now-last)/1000;last=now;if(dt>.1)dt=.1;if(dt<0)dt=0;
  if(G.state!=='paused'){
    G.anim+=dt;
    if(G.state==='play'){const steps=Math.max(1,Math.ceil(dt/(1/120))),h=dt/steps;for(let i=0;i<steps&&G.state==='play';i++)update(h)}
    else if(G.state==='menu'){G.dist+=150*dt;P.t+=dt*.8;P.dustT-=dt;if(P.dustT<=0){P.dustT=.09;dust(P.x-16,GY,1)}for(const p of G.parts)if(p.w)p.x-=150*dt}
    else if(G.state==='stuck'){G.endT+=dt;P.sink=Math.min(16,G.endT*45);if(G.endT>.6)gameOver()}
    else if(G.state==='crash'){G.endT+=dt;if(G.endT>.45)gameOver()}
    else if(G.state==='over'&&G.cause==='mud'){P.sink=16}
    updateFx(dt);
  }
  render();
  requestAnimationFrame(frame);
}

/* ---------- Tangentbord ---------- */
const JK=['Space','ArrowUp','KeyW'],DK=['ArrowDown','KeyS'];
window.addEventListener('keydown',e=>{
  const k=e.code;
  if(JK.includes(k)||DK.includes(k)||k==='Enter')e.preventDefault();
  if(G.state==='menu'){
    const digit=Number(k.slice(-1));
    if((k.startsWith('Digit')||k.startsWith('Numpad'))&&digit>=1&&digit<=Object.keys(LV).length){const level=Object.keys(LV)[digit-1];if(ownsLevel(level))startGame(level);return}
    if((k==='Space'||k==='Enter')&&!e.repeat){const a=document.activeElement;if(a&&a.classList&&a.classList.contains('lv'))startGame(a.dataset.k);else startGame(G.lvl)}
    return;
  }
  if(G.state==='over'){
    if((k==='Space'||k==='Enter')&&!e.repeat&&performance.now()-G.overAt>=300)startGame(G.lvl);
    else if(k==='Escape')showMenu();
    return;
  }
  if(G.state==='paused'){if(!e.repeat&&(k==='KeyP'||k==='Escape'||k==='Space'||k==='Enter'))resume();return}
  if(k==='KeyP'||k==='Escape'){if(!e.repeat)pause();return}
  if(e.repeat)return;
  if(JK.includes(k))jumpPress('k'+k);
  else if(DK.includes(k))duckPress('k'+k);
});
window.addEventListener('keyup',e=>{const k=e.code;if(JK.includes(k))jumpRelease('k'+k);else if(DK.includes(k))duckRelease('k'+k)});
window.addEventListener('blur',()=>{jumpSrc.clear();duckSrc.clear()});

/* ---------- Touch & mus ---------- */
const PTR=new Map();
stage.addEventListener('pointerdown',e=>{
  if(e.target.closest&&e.target.closest('button,.panel'))return;
  if(G.state!=='play')return;
  e.preventDefault();
  const left=e.clientX<window.innerWidth/2,id='p'+e.pointerId;
  PTR.set(e.pointerId,{left,y:e.clientY,id,mode:left?'d':'j'});
  if(left)duckPress(id);else jumpPress(id);
  try{stage.setPointerCapture(e.pointerId)}catch(err){}
});
stage.addEventListener('pointermove',e=>{
  const p=PTR.get(e.pointerId);if(!p)return;
  if(p.mode==='j'&&e.clientY-p.y>36){jumpRelease(p.id);p.mode='d';duckPress(p.id)}
});
const endPtr=e=>{const p=PTR.get(e.pointerId);if(!p)return;jumpRelease(p.id);duckRelease(p.id);PTR.delete(e.pointerId)};
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>stage.addEventListener(ev,endPtr));
document.addEventListener('touchmove',e=>{if(!(e.target.closest&&e.target.closest('.panel')))e.preventDefault()},{passive:false});
document.addEventListener('touchstart',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
['gesturestart','dblclick','contextmenu'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault()));

resize();showMenu();requestAnimationFrame(t=>{last=t;frame(t)});
}
