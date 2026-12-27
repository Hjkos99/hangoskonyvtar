/* Hangoskönyvtár – az alkalmazás. A szerver címe a config.js-ben van. */
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ICON_PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>';
const ICON_PAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4.2" height="15" rx="1"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1"/></svg>';
const ORN='<svg class="orn" viewBox="0 0 120 18" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 9h40M78 9h40"/><path d="M60 3c-6 0-9 6-14 6M60 15c-6 0-9-6-14-6M60 3c6 0 9 6 14 6M60 15c6 0 9-6 14-6"/><circle cx="60" cy="9" r="2.2" fill="currentColor"/></svg>';
const API=window.HK_API||'';
const GENRES=['Életrajz, memoár','Családregény','Fantasy, sci-fi','Gyerek- és ifjúsági','Humor','Kortárs regény','Krimi, thriller','Romantikus','Történelmi','Versek','Egyéb'];
const GENRE_RULES=[[/krimi|thriller|nyomoz|bunugy|horror/,'Krimi, thriller'],[/romant|szerelm/,'Romantikus'],[/tortenelm|vilaghaboru|histor/,'Történelmi'],[/eletrajz|memoar|igaz tortenet|naplo/,'Életrajz, memoár'],[/fantasy|sci fi|fantasztikus/,'Fantasy, sci-fi'],[/csalad/,'Családregény'],[/gyerek|ifjusagi|mese/,'Gyerek- és ifjúsági'],[/humor/,'Humor'],[/vers|kolt/,'Versek'],[/kortars|skandinav|regeny|novella/,'Kortárs regény']];
const PALETTES=[['#2f4b6e','#f1e3c3'],['#6d2e46','#f6e2d0'],['#3d5a3a','#f1e7c8'],['#8a4b22','#fbeedb'],['#24333f','#e7c873'],['#5a3e6b','#f2e6f0']];
const HEX=/^#[0-9a-f]{6}$/i,col=(v,d)=>HEX.test(v)?v:d;
const okImg=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);

/* Kézzel írt ajánlók és színek az első tíz könyvhöz: feltöltéskor cím alapján kerülnek melléjük. */
const CATALOG=[
 {title:'A karácsonyi csillag',genre:'Romantikus',c:'#1e2a5a',t:'#efcf7d',c2:'#2c3a78',bg:['#0e1533','#2c3a78','#f0c46a'],teaser:'Amy szíve egyszer már összetört, azóta inkább bele sem vág semmibe. Aztán egy hétéves kislány, aki halálosan komolyan veszi a párkeresést, elhatározza, hogy ezen az ünnepen valami megváltozik. Elég lehet egyetlen karácsony ahhoz, hogy valaki újra merjen remélni?'},
 {title:'Mi vagyunk a medvék',genre:'Kortárs regény',c:'#b8322b',t:'#f6f1ea',c2:'#a12a24',bg:['#7fa9c2','#dfecf3','#c0392b'],teaser:'Egy erdőbe zárt kisváros, ahol hosszú a tél, és a hoki maga a remény. Egy csapatnyi tizenéves, akikre mindenki mindent feltett. Aztán egyetlen éjszaka után az egész városnak el kell döntenie, kinek az oldalára áll.'},
 {title:'A lány hét névvel',genre:'Életrajz, memoár',c:'#1b1818',t:'#efe6dc',c2:'#9e2f2f',bg:['#0c0b0b','#3a2f2b','#b33a3a'],teaser:'Kamaszlányként csak egy kis kalandot akart a folyó túlpartján, és nem sejtette, hogy soha többé nem térhet haza. Hét nevet kellett viselnie, hogy életben maradjon. Egy nő igaz története arról, mibe kerül a szabadság.'},
 {title:'Az ellenálló',genre:'Történelmi',c:'#3f5b5d',t:'#eadbbd',c2:'#9a5b26',bg:['#1f3134','#5d7a78','#c9813f'],teaser:'Nappal fényűző vacsorák Marseille-ben, éjjel titkos küldetések. A Gestapo csak Fehér Egérként ismeri, és mindenáron el akarja kapni. Egy valóban élt asszony története, akit semmi sem tudott megállítani.'},
 {title:'A hívás',genre:'Krimi, thriller',c:'#161212',t:'#ff8a2a',c2:'#c2541a',bg:['#0a0808','#3b1d0c','#ff7a1a'],teaser:'Ötmillió ember hallgatja minden nap, és ő mindig kimondja, amit gondol. Aztán egy adás közben betelefonál egy férfi, aki Bernie-nek nevezi magát. Ettől a perctől minden kimondott szónak ára van.'},
 {title:'A lótuszcipő',genre:'Történelmi',c:'#5f7f63',t:'#f8ecee',c2:'#4f6e53',bg:['#2f4a37','#8fa98b','#e7a1b0'],teaser:'Kína, 1800-as évek. Egy gazdag lány és a szolgálója: egyikük úrnő, a másikuk rab. Egy botrány után azonban a sorsuk összefonódik, és kiderül, mennyit ér egy barátság, amikor már mindent elveszíthetnek.'},
 {title:'Hívják a bábát',genre:'Életrajz, memoár',c:'#a8242c',t:'#f7efe4',c2:'#8e1f26',bg:['#3b5b78','#b8c9d6','#c9343c'],teaser:'London kikötőnegyede az 1950-es években: poloskás bérházak, ködös utcák és egy huszonkét éves bába, akit a nap bármely órájában hívhatnak. Szívszorító és mulatságos igaz történetek arról, hogyan érkezik meg az élet a legnehezebb körülmények közé is.'},
 {title:'Bódító méz',genre:'Kortárs regény',c:'#efe2bd',t:'#2c5aa0',c2:'#2c5aa0',bg:['#e2ab35','#f7ecc9','#3b6fc0'],teaser:'Olivia mindent elölről kezdett: csendes kisváros, apja régi méhészete, új élet a fiával. A fiú első szerelme maga a boldogság, egészen addig, amíg egy nap meg nem csörren a telefon. Mennyire ismerheted azt, akit a legjobban szeretsz?'},
 {title:'Az öt kívánság',genre:'Családregény',c:'#c46a2c',t:'#fbf1e1',c2:'#a8561f',bg:['#7a3d15','#e2a35a','#f6d79a'],teaser:'Murray százéves, és már semmit sem vár az élettől. Jason tízéves, és nincs sok ideje hátra. Öt kívánság, egy versenyfutás az idővel, és egy barátság, amely mindkettőjüket megváltoztatja.'},
 {title:'Áradó fény',genre:'Történelmi',c:'#7e3a2c',t:'#f3d89a',c2:'#7e3a2c',bg:['#4f5b2a','#c9a35b','#f3d27a'],teaser:'Kentucky hegyei, az 1930-as évek. Alice a házasságba menekült, de csak egy újabb kalitkát talált. Aztán nyeregbe száll egy maroknyi bátor nővel, akik könyveket visznek oda, ahová senki más nem merészkedik.'}
];

/* ---------- helyi gyorsítótár (IndexedDB) és beállítások ---------- */
const mem={texts:new Map(),covers:new Map()};let idb=null;
const openDB=()=>new Promise(res=>{try{const r=indexedDB.open('hangoskonyvtar-web',1);r.onupgradeneeded=()=>{['texts','covers'].forEach(n=>r.result.createObjectStore(n))};r.onsuccess=()=>{idb=r.result;res()};r.onerror=()=>res()}catch(e){res()}});
const put=(s,k,v)=>{mem[s].set(k,v);if(!idb)return Promise.resolve();return new Promise(r=>{try{const t=idb.transaction(s,'readwrite');t.objectStore(s).put(v,k);t.oncomplete=r;t.onerror=r}catch(e){r()}})};
const get=(s,k)=>{if(!idb)return Promise.resolve(mem[s].get(k));return new Promise(r=>{try{const q=idb.transaction(s).objectStore(s).get(k);q.onsuccess=()=>r(q.result??mem[s].get(k));q.onerror=()=>r(mem[s].get(k))}catch(e){r(mem[s].get(k))}})};
const del=(s,k)=>{mem[s].delete(k);if(!idb)return Promise.resolve();return new Promise(r=>{try{const t=idb.transaction(s,'readwrite');t.objectStore(s).delete(k);t.oncomplete=r;t.onerror=r}catch(e){r()}})};
const ls={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let settings=Object.assign({voice:null,rate:1,cps:{},view:'all',genre:null},ls.get('hk-settings',{}));
const saveSettings=()=>ls.set('hk-settings',settings);
let PIN=ls.get('hk-pin',null);
let localPos=ls.get('hk-pos',{});

/* ---------- szerver ---------- */
async function api(action,data){
  let r;
  try{r=await fetch(API,{method:'POST',body:JSON.stringify(Object.assign({action,pin:PIN},data||{})),redirect:'follow'})}
  catch(e){const err=new Error('offline');err.code='offline';throw err}
  let j;try{j=await r.json()}catch(e){const err=new Error('server');err.code='server';throw err}
  if(!j.ok){const err=new Error(j.detail||j.error);err.code=j.error;throw err}
  return j}

let books=[],cur=null,busy=false,narrow=false,lastSpineId=null,pendingRender=false;
let TTS={enabled:false,usage:{chars:{}},limits:{}},ONEDRIVE={configured:false,connected:false},cloudVoices=[];
const progress=new Map(),lastAt=new Map(),bookVoices=new Map(),doneAt=new Map();
function cleanBook(d){d=d||{};const bg=(Array.isArray(d.bg)?d.bg:[]).map(x=>col(x,'#222222'));while(bg.length<3)bg.push(['#1c1a17','#3a3a3a','#e0c080'][bg.length]);
  return{id:String(d.id||''),title:String(d.title||'Névtelen kötet').slice(0,200),author:String(d.author||'').slice(0,200),genre:String(d.genre||'Egyéb').slice(0,60),teaser:String(d.teaser||'').slice(0,700),chars:Math.max(0,+d.chars||0),
   c:col(d.c,'#2f4b6e'),t:col(d.t,'#f1e3c3'),c2:col(d.c2,col(d.c,'#2f4b6e')),bg:bg.slice(0,3),ratio:Math.min(1.8,Math.max(1.1,+d.ratio||1.45)),hasCover:!!d.hasCover,added:+d.added||0}}
const getPos=b=>progress.has(b.id)?progress.get(b.id):(localPos[b.id]||0);
const lastSent={};
function setPos(b,chars,force){if(!b)return;chars=Math.max(0,Math.round(chars));progress.set(b.id,chars);localPos[b.id]=chars;ls.set('hk-pos',localPos);lastAt.set(b.id,Date.now());
  const now=Date.now();if(force||!lastSent[b.id]||now-lastSent[b.id]>20000){lastSent[b.id]=now;const v=bookVoices.get(b.id);api('setPos',Object.assign({id:b.id,pos:chars},v?{voice:v}:{})).catch(()=>{})}}
async function loadPages(b){const k=b.id;const c=await get('texts',k);if(Array.isArray(c))return c;const j=await api('text',{id:b.id});if(!Array.isArray(j.pages))return null;const pages=j.pages.map(String);put('texts',k,pages);return pages}
async function loadCover(b){if(!b.hasCover)return null;const c=await get('covers',b.id);if(okImg(c))return c;try{const j=await api('cover',{id:b.id});if(okImg(j.img)){put('covers',b.id,j.img);return j.img}}catch(e){}return null}
function applyLibrary(j){
  books=(j.books||[]).map(cleanBook).filter(b=>b.id);
  Object.entries(j.progress||{}).forEach(([k,v])=>{if(!(player.playing&&cur&&cur.id===k))progress.set(k,+v||0)});
  Object.entries(j.lastAt||{}).forEach(([k,v])=>{if(+v>(lastAt.get(k)||0))lastAt.set(k,+v)});
  Object.entries(j.voices||{}).forEach(([k,v])=>{if(typeof v==='string'&&!(player.playing&&cur&&cur.id===k))bookVoices.set(k,v)});
  doneAt.clear();Object.entries(j.done||{}).forEach(([k,v])=>{if(+v)doneAt.set(k,+v)});
  if(!applyLibrary.done){applyLibrary.done=true;if(!ls.get('hk-settings',{}).view&&(lastAt.size||doneAt.size))settings.view='recent'}
  TTS=j.tts||TTS;ONEDRIVE=j.onedrive||ONEDRIVE;
  if(cur){const n=books.find(b=>b.id===cur.id);if(n){Object.assign(cur,n);books[books.indexOf(n)]=cur}}
  render()}

/* ---------- PIN ---------- */
function showPin(msg){$('#pin').hidden=false;$('#pinErr').textContent=msg||'';const i=$('#pinIn');i.value='';setTimeout(()=>i.focus(),50)}
$('#pinIn').addEventListener('input',e=>{const v=e.target.value.replace(/\D/g,'').slice(0,4);e.target.value=v;if(v.length===4){PIN=v;$('#pinErr').textContent='Egy pillanat…';start(true)}});
async function start(fromPin){
  try{const j=await api('library');if(fromPin)ls.set('hk-pin',PIN);$('#pin').hidden=true;applyLibrary(j);loadCloudVoices();setTimeout(importLoop,1500)}
  catch(e){
    if(e.code==='pin'){PIN=null;ls.set('hk-pin',null);showPin(fromPin?'Ez a kód nem jó. Próbáld újra!':'')}
    else if(e.code==='pin_locked'){showPin('Túl sok próbálkozás. Várj tíz percet, aztán próbáld újra.')}
    else{$('#pin').hidden=true;$('#shelves').innerHTML='<div class="case"><div class="empty">A könyvtárat most nem érem el. Ellenőrizd az internetkapcsolatot, és próbáld újra kicsit később.</div></div>';setTimeout(()=>start(false),30000)}
  }}

/* ---------- polc ---------- */
const byTitle=(a,b)=>a.title.localeCompare(b.title,'hu');
function surname(a){return String(a||'').split(/,| és | & /).map(x=>x.trim().split(' ').slice(-1)[0]).filter(Boolean).join(' · ')}
function dims(b){const h=196+hash(b.title)%42;const len=b.title.length;const fs=Math.min(19,Math.max(11,(h-86)/(len*.56)));const w=Math.round(Math.max(Math.min(64,Math.max(34,24+(b.chars||450000)/21000)),fs+20));return{h,w,fs:fs.toFixed(1)}}
function spineHTML(b){const d=dims(b),p=getPos(b);return `<div class="slot"><button type="button" class="spine" data-id="${esc(b.id)}" style="--c:${b.c};--t:${b.t};--w:${d.w}px;--h:${d.h}px;--fs:${d.fs}px" aria-label="${esc(b.title)}, ${esc(b.author)}"><span class="t">${esc(b.title)}</span><span class="a">${esc(surname(b.author))}</span>${p>0?'<i class="rib" title="Itt tartasz"></i>':''}${doneAt.has(b.id)?`<i class="sstar" title="Meghallgatva">${STAR}</i>`:''}</button></div>`}
function filtered(){const q=norm($('#q').value);return books.filter(b=>(!settings.genre||(settings.genre==='__done'?doneAt.has(b.id):b.genre===settings.genre))&&(!q||norm(b.title+' '+b.author+' '+b.genre).includes(q))).sort(byTitle)}
const STAR='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.5L12 17.3l-5.9 3.2 1.3-6.5-4.9-4.6 6.6-.8z"/></svg>';
const dayText=t=>new Date(t).toLocaleDateString('hu',{month:'short',day:'numeric'});
function setDone(b,on){if(!b)return;if(on)doneAt.set(b.id,Date.now());else doneAt.delete(b.id);api('setDone',{id:b.id,done:!!on}).catch(()=>{});if(cur===b)updateDoneUI()}
function updateDoneUI(){if(!cur)return;const d=doneAt.get(cur.id);
  document.querySelectorAll('.doneBtn').forEach(el=>{el.innerHTML=d?`<span class="doneTag">${STAR}Meghallgatva · ${esc(dayText(d))}</span> <span class="undo">Mégsem</span>`:'Megjelölöm meghallgatottként';el.classList.toggle('isDone',!!d);el.setAttribute('aria-pressed',String(!!d))});
  $('#restart').hidden=!d}
function pctOf(b){const p=getPos(b);return b.chars?Math.min(100,Math.round(p/b.chars*100)):0}
function whenText(t){const d=Date.now()-t,m=Math.round(d/60000);if(m<2)return'épp most';if(m<60)return m+' perce';const h=Math.round(m/60);if(h<24)return h+' órája';const n=Math.round(h/24);return n===1?'tegnap':n+' napja'}
function renderRecent(host){
  const list=books.filter(b=>lastAt.get(b.id)&&getPos(b)>0).sort((a,b)=>lastAt.get(b.id)-lastAt.get(a.id)).slice(0,12);
  const done=books.filter(b=>doneAt.get(b.id)).sort((a,b)=>doneAt.get(b.id)-doneAt.get(a.id));
  $('#count').textContent=books.length+' könyv a polcon';
  if(!list.length&&!done.length){host.innerHTML='<div class="case"><div class="empty">Itt fognak megjelenni a legutóbb hallgatott könyvek. Válassz egyet az „Egy polcon” vagy a „Műfajok szerint” nézetben!</div></div>';return}
  const year=new Date().getFullYear(),thisYear=done.filter(b=>new Date(doneAt.get(b.id)).getFullYear()===year).length;
  const doneHTML=done.length?`<h2 class="secT">Már meghallgattam</h2>${thisYear?`<p class="stat">Idén <b>${thisYear}</b> könyvet hallgattál meg.</p>`:''}<div class="doneGrid">${done.map(b=>`<button type="button" class="dcard" data-id="${esc(b.id)}" style="--c:${b.c};--t:${b.t}" aria-label="${esc(b.title)}, meghallgatva ${esc(dayText(doneAt.get(b.id)))}">
    <span class="rcov"><span class="rph"><span>${esc(b.title)}</span></span><img alt="" hidden><span class="dstar">${STAR}</span></span>
    <span class="dt">${esc(b.title)}</span><span class="dm">${esc(dayText(doneAt.get(b.id)))}</span></button>`).join('')}</div>`:'';
  host.innerHTML=(list.length?`<h2 class="secT">Most hallgatom</h2><div class="recent">`:'<div class="recent" hidden>')+`${list.map((b,i)=>`<button type="button" class="rcard${i===0?' first':''}" data-id="${esc(b.id)}" style="--c:${b.c};--t:${b.t}" aria-label="${esc(b.title)}, ${esc(b.author)}, ${pctOf(b)}%">
    <span class="rcov"><span class="rph"><span>${esc(b.title)}</span></span><img alt="" hidden></span>
    <span class="rinfo"><span class="rt">${esc(b.title)}</span><span class="ra">${esc(b.author)}</span>
    <span class="rbar"><i style="width:${pctOf(b)}%"></i></span><span class="rmeta">${pctOf(b)}% · ${esc(whenText(lastAt.get(b.id)))}</span></span></button>`).join('')}</div>`+doneHTML;
  host.querySelectorAll('.rcard,.dcard').forEach(el=>{const b=books.find(x=>x.id===el.dataset.id);if(b&&b.hasCover)loadCover(b).then(img=>{if(img&&el.isConnected){const im=el.querySelector('img');im.src=img;im.hidden=false;el.querySelector('.rph').hidden=true}})})}
function render(){
  if(!stage.hidden){pendingRender=true;return}pendingRender=false;
  const host=$('#shelves');
  document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===settings.view));
  if(settings.view==='recent'&&!norm($('#q').value)){renderRecent(host);renderChips();return}
  const list=filtered();
  $('#count').textContent=books.length+' könyv a polcon'+(list.length!==books.length?` · ${list.length} látszik`:'');
  if(!list.length){host.innerHTML=`<div class="case"><div class="empty">${books.length?'Ilyen könyvet nem találtam a polcon. Próbáld a cím vagy a szerző egy részével!':'Még üres a polc. Tedd fel az első könyvet a jobb oldalon, vagy várd meg, amíg a OneDrive-ról megérkeznek.'}</div></div>`}
  else{const groups=settings.view==='genre'?[...new Set(list.map(b=>b.genre))].sort((a,b)=>a.localeCompare(b,'hu')).map(g=>[g,list.filter(b=>b.genre===g)]):[[null,list]];
    host.innerHTML=groups.map(([g,arr])=>`<section class="case">${g?`<div class="plate">${esc(g)}</div>`:''}<div class="row">${arr.map(spineHTML).join('')}</div></section>`).join('')}
  renderChips()}
function renderChips(){
  const gs=[...new Set(books.map(b=>b.genre))].sort((a,b)=>a.localeCompare(b,'hu'));
  if(settings.genre&&settings.genre!=='__done'&&!gs.includes(settings.genre))settings.genre=null;
  $('#chips').innerHTML=[`<button type="button" data-g="" aria-pressed="${!settings.genre}">Mind</button>`,...(doneAt.size?[`<button type="button" class="chipDone" data-g="__done" aria-pressed="${settings.genre==='__done'}">${STAR}Meghallgatott</button>`]:[]),...gs.map(g=>`<button type="button" data-g="${esc(g)}" aria-pressed="${settings.genre===g}">${esc(g)}</button>`)].join('');
}
$('#shelves').addEventListener('click',e=>{const s=e.target.closest('.spine,.rcard,.dcard');if(s)openBook(s.dataset.id,s)});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;settings.genre=b.dataset.g||null;if(settings.view==='recent'&&settings.genre)settings.view=settings.genre==='__done'?'all':'genre';saveSettings();render()});
document.querySelector('.seg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;settings.view=b.dataset.view;saveSettings();render()});
$('#q').addEventListener('input',render);

/* ---------- idő ---------- */
const fmt=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`:`${m}:${String(x).padStart(2,'0')}`};
const rate=()=>settings.rate||1;
const baseCps=()=>settings.cps[settings.voice]||14;
const cps=()=>baseCps()*rate();
function hoursText(chars){const h=chars/14/3600;return h<1?'kb. '+Math.max(1,Math.round(h*60))+' perc hallgatás':'kb. '+(Math.round(h*2)/2).toLocaleString('hu')+' óra hallgatás'}

/* ---------- könyv kinyitása ---------- */
const stage=$('#stage'),wrap=$('#wrap'),cover=$('#cover'),pageR=$('#pageR'),sceneBg=$('#sceneBg');
function sizeStage(ratio){const vw=innerWidth,vh=innerHeight;narrow=vw<780;let W,H;
  if(narrow){W=Math.min(vw-24,500);H=Math.min(vh-90,820)}
  else{ratio=ratio||1.45;W=Math.min(440,(vw-80)/2);H=W*ratio;const maxH=Math.min(660,vh-110);if(H>maxH){H=maxH;W=H/ratio}}
  stage.style.setProperty('--W',W+'px');stage.style.setProperty('--H',H+'px');stage.classList.toggle('narrow',narrow)}
addEventListener('resize',()=>{if(!stage.hidden&&cur)sizeStage(cur.ratio)});
async function fillBook(b){
  stage.style.setProperty('--c',b.c);stage.style.setProperty('--t',b.t);stage.style.setProperty('--c2',b.c2);stage.style.setProperty('--sw',dims(b).w+'px');
  $('#sfTitle').textContent=b.title;
  const left=`<div class="genreTag">${esc(b.genre)}</div><h2 class="bt" id="bTitle">${esc(b.title)}</h2><p class="ba">${esc(b.author)}</p>${ORN}<p class="teaser">${esc(b.teaser)}</p>`;
  const extra=`<button type="button" class="doneBtn"></button><div class="meta"><span>${esc(hoursText(b.chars||0))}</span><button type="button" class="linkBtn delBtn">Levétel a polcról</button></div>`;
  $('#back2').innerHTML=left+extra;
  /* telefonon a bal oldali lap nem látszik, ezért ott a jobb oldal tetejére kerül minden */
  $('#leftDup').innerHTML=left.replace('id="bTitle"','')+extra;
  const img=await loadCover(b);
  $('#front').innerHTML=img?`<img alt="" src="${img}">`:`<div class="ft">${esc(b.title)}</div><div class="fo"></div><div class="fa">${esc(b.author)}</div>`;
  $('#note').hidden=true;closeV();renderVoices();updateDoneUI();
  if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:b.title,artist:b.author,album:'Hangoskönyvtár',artwork:img?[{src:img,sizes:'512x512',type:'image/jpeg'}]:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]})}catch(e){}}
}
function spineRect(el){if(el&&el.isConnected){const r=el.getBoundingClientRect();if(r.width)return r}return{left:innerWidth/2-20,top:innerHeight-40,width:40,height:220}}
async function openBook(id,spineEl){
  if(busy)return;busy=true;const b=books.find(x=>x.id===id);if(!b){busy=false;return}
  cur=b;lastSpineId=id;sizeStage(b.ratio);await fillBook(b);loadText(b);
  [wrap,cover,sceneBg,pageR].forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
  $('#spineFace').style.opacity=1;pageR.style.opacity=0;stage.hidden=false;tick(true);
  const [c0,c1,c2]=b.bg;sceneBg.style.background=`radial-gradient(110% 80% at 50% 38%,${c2}66,transparent 62%),linear-gradient(155deg,${c0},${c1})`;
  document.body.classList.add('reading');document.body.style.overflow='hidden';
  const r=spineRect(spineEl),f=wrap.getBoundingClientRect();if(spineEl)spineEl.style.visibility='hidden';
  const end=narrow?-125:-180;
  if(reduced){sceneBg.style.opacity=1;pageR.style.opacity=1;cover.style.transform=`translateZ(2px) rotateY(${end}deg)`;if(narrow)cover.style.opacity=0}
  else{
    cover.style.transform='translateZ(2px)';cover.style.opacity='';
    sceneBg.animate([{opacity:0},{opacity:1}],{duration:1100,easing:'ease',fill:'forwards'});
    const dx=r.left+r.width/2-(f.left+f.width/2),dy=r.top+r.height/2-(f.top+f.height/2),s=r.height/f.height;
    await wrap.animate([{transform:`translate(${dx}px,${dy}px) scale(${s}) rotateY(80deg)`},{transform:`translate(${dx*.9}px,${dy-34}px) scale(${s*1.12}) rotateY(72deg)`,offset:.22},{transform:'translate(0,0) scale(1) rotateY(0deg)'}],{duration:900,easing:'cubic-bezier(.25,.7,.2,1)'}).finished;
    $('#spineFace').style.opacity=0;pageR.style.opacity=1;
    await cover.animate(narrow?[{transform:'translateZ(2px) rotateY(0deg)',opacity:1},{transform:`translateZ(2px) rotateY(${end}deg)`,opacity:0}]:[{transform:'translateZ(2px) rotateY(0deg)'},{transform:`translateZ(2px) rotateY(${end}deg)`}],{duration:1000,easing:'cubic-bezier(.45,.05,.2,1)',fill:'forwards'}).finished;
  }
  busy=false;$('#play').focus();
}
async function closeBook(){
  if(busy||stage.hidden)return;busy=true;pause();stopPreview();closeV();
  const sp=document.querySelector(`.spine[data-id="${CSS.escape(lastSpineId||'')}"]`);
  if(!reduced){
    const end=narrow?-125:-180;
    await cover.animate(narrow?[{transform:`translateZ(2px) rotateY(${end}deg)`,opacity:0},{transform:'translateZ(2px) rotateY(0deg)',opacity:1}]:[{transform:`translateZ(2px) rotateY(${end}deg)`},{transform:'translateZ(2px) rotateY(0deg)'}],{duration:750,easing:'ease-in-out',fill:'forwards'}).finished;
    pageR.style.opacity=0;$('#spineFace').style.opacity=1;
    sceneBg.animate([{opacity:1},{opacity:0}],{duration:800,easing:'ease',fill:'forwards'});
    const r=spineRect(sp),f=wrap.getBoundingClientRect();const dx=r.left+r.width/2-(f.left+f.width/2),dy=r.top+r.height/2-(f.top+f.height/2),s=r.height/f.height;
    await wrap.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(${s}) rotateY(80deg)`}],{duration:700,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished;
  }
  hideStage();busy=false;
  const again=document.querySelector(`.spine[data-id="${CSS.escape(lastSpineId||'')}"]`);if(again)again.focus();
}
function hideStage(){stage.hidden=true;[wrap,cover,sceneBg].forEach(el=>el.getAnimations().forEach(a=>a.cancel()));sceneBg.style.opacity=0;document.body.classList.remove('reading');document.body.style.overflow='';render()}
$('#close').addEventListener('click',closeBook);
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#modal').hidden){closeModal();return}if(!$('#vpop').hidden){closeV();$('#vbtn').focus();return}if(!stage.hidden)closeBook()});
stage.addEventListener('click',async e=>{
  if(e.target.closest('.doneBtn')){setDone(cur,!doneAt.has(cur.id));return}
  const d=e.target.closest('.delBtn');if(!d)return;
  if(!d.classList.contains('warn')){d.classList.add('warn');d.textContent='Biztosan leveszed? Kattints újra.';setTimeout(()=>{if(d.isConnected){d.classList.remove('warn');d.textContent='Levétel a polcról'}},5000);return}
  pause();const b=cur;books=books.filter(x=>x.id!==b.id);cur=null;hideStage();
  del('texts',b.id);del('covers',b.id);
  try{await api('deleteBook',{id:b.id})}catch(err){say('A levétel nem sikerült, próbáld újra.')}
});

/* ---------- hangok ---------- */
let webVoices=[];
function loadVoices(){try{webVoices=speechSynthesis.getVoices().filter(v=>/^hu/i.test(v.lang))}catch(e){webVoices=[]}if(!stage.hidden)renderVoices()}
try{speechSynthesis.onvoiceschanged=loadVoices;loadVoices()}catch(e){}
let voicesP=null;
function loadCloudVoices(){if(!TTS.enabled)return Promise.resolve();if(cloudVoices.length)return Promise.resolve();
  return voicesP||=api('voices').then(j=>{cloudVoices=(j.voices||[]).filter(v=>/^hu-HU-[A-Za-z0-9-]+$/.test(v.name));if(!stage.hidden)renderVoices()}).catch(()=>{}).finally(()=>{voicesP=null})}
const TIER_NAME={wavenet:'WaveNet',chirp:'Chirp 3 HD',neural2:'Neural2',standard:'Standard'};
const TIER_NOTE={wavenet:'természetes hang',chirp:'a legélethűbb hang',neural2:'természetes hang',standard:'egyszerűbb hang'};
const TIER_RANK={wavenet:0,chirp:1,neural2:2,standard:3};
const prettyWeb=v=>v.name.replace(/Microsoft\s*/i,'').replace(/\s*Online.*$/i,'').replace(/\s*-\s*Hungarian.*$/i,'').replace(/\(.*?\)/g,'').replace(/Noemi/,'Noémi').replace(/Tamas/,'Tamás').trim()||v.name;
function prettyCloud(v){const m=v.name.match(/Chirp3?-HD-(\w+)/i);const g=v.gender==='MALE'?'férfi':v.gender==='FEMALE'?'női':'';const base=m?m[1]:(TIER_NAME[v.tier]||'')+' '+v.name.split('-').pop();return base+(g?` (${g})`:'')}
function voiceList(){
  const C=cloudVoices.slice().sort((a,b)=>(TIER_RANK[a.tier]??9)-(TIER_RANK[b.tier]??9)||a.name.localeCompare(b.name)).map(v=>({id:'cloud:'+v.name,engine:'cloud',name:prettyCloud(v),voice:v.name,tier:v.tier,note:TIER_NOTE[v.tier]||'természetes hang'}));
  const W=webVoices.map(v=>({id:'web:'+v.name,engine:'web',v,name:prettyWeb(v),note:/natural|online|neural/i.test(v.name)?'természetes hang':/google/i.test(v.name)?'Google-hang':'a készülék saját hangja',rank:/natural|neural/i.test(v.name)?0:1})).sort((a,b)=>a.rank-b.rank);
  return C.concat(W)}
let cloudBlocked=false;
const wantedVoice=()=>(cur&&bookVoices.get(cur.id))||settings.voice;
function currentVoice(){const L=voiceList(),want=wantedVoice();let v=L.find(x=>x.id===want)||L.find(x=>x.engine==='cloud'&&x.tier==='wavenet')||L[0]||null;if(v&&v.engine==='cloud'&&cloudBlocked)v=L.find(x=>x.engine==='web')||null;return v}
function pct(t){const lim=(TTS.limits||{})[t]||0,u=((TTS.usage||{}).chars||{})[t]||0;return lim?Math.min(100,Math.round(u/lim*100)):0}
function renderVoices(){
  const L=voiceList(),c=currentVoice();
  $('#vcur').textContent=c?c.name:'Nincs elérhető hang';
  if(!L.length){$('#vpop').innerHTML='<p class="novoice">Most nem találtam felolvasóhangot. Ellenőrizd az internetkapcsolatot, vagy töltsd le a készülék magyar hangját (iPaden: Beállítások › Kisegítő lehetőségek › Felolvasott tartalom › Hangok › Magyar).</p>';return}
  const row=v=>`<div class="voice${c&&v.id===c.id?' on':''}"><button type="button" class="pick" data-v="${esc(v.id)}" aria-pressed="${!!(c&&v.id===c.id)}"><span class="dot"></span><span><span class="vname">${esc(v.name)}</span><span class="vnote">${esc(v.note)}</span></span></button><button type="button" class="taste" data-taste="${esc(v.id)}">${previewId===v.id?ICON_PAUSE+'Elég':ICON_PLAY+'Belehallgatok'}</button></div>`;
  const cl=L.filter(v=>v.engine==='cloud'),wb=L.filter(v=>v.engine==='web');let h='';
  if(cl.length){const tiers=[...new Set(cl.map(v=>v.tier))];h+=`<div class="vgroup">Természetes hangok</div>`+cl.map(row).join('')+`<div class="vusage">E havi ingyenes keretből elhasználva: ${tiers.map(t=>`${esc(TIER_NAME[t]||t)} ${pct(t)}%`).join(', ')}. Ha elfogy, a készülék hangja olvas tovább a hónap végéig.</div>`}
  if(wb.length)h+=`<div class="vgroup">A készülék hangjai</div>`+wb.map(row).join('');
  $('#vpop').innerHTML=h}
const vpop=$('#vpop'),vbtn=$('#vbtn');
function openV(){renderVoices();vpop.hidden=false;vbtn.setAttribute('aria-expanded','true')}
function closeV(){if(vpop.hidden)return;vpop.hidden=true;vbtn.setAttribute('aria-expanded','false');stopPreview()}
vbtn.addEventListener('click',()=>vpop.hidden?openV():closeV());
document.addEventListener('pointerdown',e=>{if(!vpop.hidden&&!e.target.closest('#vsel'))closeV()},true);
let previewId=null;const prevAudio=new Audio();
function stopPreview(){if(!previewId)return;previewId=null;try{speechSynthesis.cancel()}catch(e){}prevAudio.pause();if(!vpop.hidden)renderVoices()}
async function preview(id){
  if(previewId===id){stopPreview();return}
  pause();stopPreview();const v=voiceList().find(x=>x.id===id);if(!v)return;previewId=id;renderVoices();
  const done=()=>{if(previewId===id){previewId=null;if(!vpop.hidden)renderVoices()}};
  if(v.engine==='cloud'){
    unlock(prevAudio);
    try{const j=await api('tts',{id:'_minta',page:0,voice:v.voice,text:'Szia! Szívesen felolvasok neked. Kényelmesen ülsz? Akkor kezdhetjük is.'});
      if(previewId!==id)return;if(!j.audio){done();$('#note').textContent='Ezt a hangot most nem tudom megszólaltatni.';$('#note').hidden=false;return}
      prevAudio.src='data:audio/mpeg;base64,'+j.audio;prevAudio.playbackRate=rate();prevAudio.onended=done;await prevAudio.play()}catch(e){done()}}
  else{const u=new SpeechSynthesisUtterance(`Szia! Szívesen felolvasom neked ezt a könyvet: ${cur?cur.title:''}. Kényelmesen ülsz?`);u.voice=v.v;u.lang=v.v.lang;u.rate=rate();u.onend=done;u.onerror=done;speechSynthesis.cancel();setTimeout(()=>speechSynthesis.speak(u),60)}
}
vpop.addEventListener('click',e=>{const p=e.target.closest('.pick'),t=e.target.closest('.taste');
  if(p){const was=player.playing;pause();settings.voice=p.dataset.v;cloudBlocked=false;saveSettings();
    if(cur){bookVoices.set(cur.id,p.dataset.v);api('setVoice',{id:cur.id,voice:p.dataset.v}).catch(()=>{})}
    renderVoices();tick(true);if(was)play()}
  if(t)preview(t.dataset.taste)});

/* ---------- lejátszó ---------- */
const player={pages:null,cum:null,total:0,i:0,base:0,ch:0,playing:false,token:0,segStart:0,hasB:false,bAt:0,raf:0,keep:0,loading:false,engine:null};
const audio=new Audio();audio.preload='auto';
const SILENT='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAACgAABMsAOzs7Ozs7Ozs7UVFRUVFRUVFRUWdnZ2dnZ2dnZ2d9fX19fX19fX19kpKSkpKSkpKSkqioqKioqKioqKi+vr6+vr6+vr6+1NTU1NTU1NTU1Orq6urq6urq6ur/////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDBgAAAAAAAATL+A9CeQAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80DEpAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsSjAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
function unlock(a){if(a._unlocked)return;a._unlocked=true;try{a.src=SILENT;a.play().catch(()=>{})}catch(e){}}
const clip={key:null,url:null};const fetching=new Map();
async function loadText(b){Object.assign(player,{pages:null,cum:null,total:0,i:0,ch:0});clip.key=null;player.loading=true;tick(true);
  let pages=null;try{pages=await loadPages(b)}catch(e){}player.loading=false;if(cur!==b)return;
  if(!pages||!pages.length){$('#nowLine').textContent='A könyv lapjait most nem sikerült betölteni. Próbáld újra kicsit később.';return}
  const cum=[0];for(const s of pages)cum.push(cum[cum.length-1]+s.length);Object.assign(player,{pages,cum,total:cum[cum.length-1]});
  setChars(getPos(b));tick(true)}
function setChars(c){const p=player;c=Math.max(0,Math.min(p.total-1,c));let lo=0,hi=p.cum.length-2;while(lo<hi){const m=(lo+hi+1)>>1;if(p.cum[m]<=c)lo=m;else hi=m-1}p.i=lo;p.ch=c-p.cum[lo];p.base=p.ch}
function liveChars(){const p=player;if(!p.cum)return 0;let c=p.cum[p.i]+p.ch;
  if(p.playing){const len=p.pages[p.i].length;
    if(p.engine==='cloud'){if(audio.duration>0)c=p.cum[p.i]+Math.min(len,audio.currentTime/audio.duration*len)}
    else if(p.hasB)c+=Math.min(30,(performance.now()-p.bAt)/1000*cps());
    else c=p.cum[p.i]+Math.min(len,p.base+(performance.now()-p.segStart)/1000*cps())}
  return Math.min(c,p.cum[p.i+1])}
let lastBtn=null;
function setPlayBtn(){const st=player.playing?'p':'s';if(st===lastBtn)return;lastBtn=st;$('#play').innerHTML=player.playing?ICON_PAUSE:ICON_PLAY;$('#play').setAttribute('aria-label',player.playing?'Szünet':'Felolvasás indítása');if('mediaSession' in navigator)try{navigator.mediaSession.playbackState=player.playing?'playing':'paused'}catch(e){}}
function sentenceAt(text,pos){let s=0;const re=/[.!?…]["”»’)]*\s+/g;let m;while((m=re.exec(text))){const e=m.index+m[0].length;if(e>pos)return text.slice(s,e).trim();s=e}return text.slice(s).trim()}
let lastLine='',waiting=false;
function tick(force){setPlayBtn();if(!player.cum){if(force){$('#nowLine').textContent=player.loading?'A lapok betöltése…':'';['#tEl','#tTot'].forEach(s=>$(s).textContent='0:00');$('#tLeft').textContent='';$('#fill').style.width='0';$('#knob').style.left='0'}return}
  const c=liveChars(),tot=player.total/cps(),el=Math.min(c/cps(),tot),p=tot?el/tot*100:0;
  $('#fill').style.width=p+'%';$('#knob').style.left=p+'%';$('#tEl').textContent=fmt(el);$('#tTot').textContent=fmt(tot);$('#tLeft').textContent='hátra: '+fmt(tot-el);
  $('#bar').setAttribute('aria-valuenow',Math.round(p));$('#bar').setAttribute('aria-valuetext',fmt(el)+' / '+fmt(tot));
  const line=waiting?'A hang készül, egy pillanat…':sentenceAt(player.pages[player.i]||'',c-player.cum[player.i]).slice(0,320);if(line!==lastLine||force){lastLine=line;$('#nowLine').textContent=line}}
function loop(){tick();if(player.playing){player.raf=requestAnimationFrame(loop);const now=Date.now();if(cur&&now-(loop.t||0)>5000){loop.t=now;setPos(cur,liveChars())}}}
function calibrate(len,sec){if(sec<2||len<200)return;const v=settings.voice;if(!v)return;const m=len/sec/(player.engine==='cloud'?1:rate());if(m<4||m>40)return;const old=settings.cps[v]||14;settings.cps[v]=Math.round((old*.7+m*.3)*100)/100;saveSettings()}
function snapBack(text,off){if(off<=0)return 0;const re=/[.!?…]["”»’)]*\s+|\n/g;let m,b=0;while((m=re.exec(text))&&m.index+m[0].length<=off)b=m.index+m[0].length;return b}
function play(){
  if(!player.pages||player.playing)return;
  /* ha a könyv felhős hanggal szól, de a hanglista még nem érkezett meg, megvárjuk, hogy ne váltson másik hangra */
  if(String(wantedVoice()||'').startsWith('cloud:')&&!cloudVoices.length&&TTS.enabled&&!cloudBlocked){
    unlock(audio);$('#nowLine').textContent='A hang betöltése…';loadCloudVoices().then(()=>{renderVoices();if(!player.playing&&cloudVoices.length)play();else if(!cloudVoices.length)tick(true)});return}
  const v=currentVoice();if(!v){openV();return}
  stopPreview();if(!settings.voice){settings.voice=v.id;saveSettings()}
  if(cur&&!bookVoices.has(cur.id)&&!cloudBlocked){bookVoices.set(cur.id,v.id);api('setVoice',{id:cur.id,voice:v.id}).catch(()=>{})}
  if(player.cum[player.i]+player.ch>=player.total-5){player.i=0;player.ch=0}
  if(v.engine==='cloud')unlock(audio);
  player.playing=true;player.hasB=false;player.engine=v.engine;const my=++player.token;cancelAnimationFrame(player.raf);loop();
  v.engine==='cloud'?runCloud(my,v):runWeb(my,v)}
/* felhős (Google) hang: oldalanként MP3, a következő oldal mindig előre töltődik */
function fetchClip(v,idx){const key=v.voice+'|'+cur.id+'|'+idx;if(fetching.has(key))return fetching.get(key);
  const pr=api('tts',{id:cur.id,page:idx,voice:v.voice,text:player.pages[idx]}).then(j=>{if(j.usage)TTS.usage=j.usage;return j}).catch(e=>({fallback:true,reason:e.code||'offline'}));
  fetching.set(key,pr);setTimeout(()=>fetching.delete(key),10*60*1000);return pr}
async function runCloud(my,v){
  const P=player;
  const startPage=async(idx,frac)=>{
    if(my!==P.token)return;const key=v.voice+'|'+cur.id+'|'+idx;
    if(clip.key!==key){waiting=true;tick(true);const j=await fetchClip(v,idx);waiting=false;if(my!==P.token)return;
      if(!j.audio){fallbackToDevice(j.reason);return}
      if(clip.url)URL.revokeObjectURL(clip.url);clip.url=URL.createObjectURL(new Blob([Uint8Array.from(atob(j.audio),c=>c.charCodeAt(0))],{type:'audio/mpeg'}));clip.key=key;audio.src=clip.url;
      await new Promise(r=>{if(audio.readyState>=1)r();else{audio.onloadedmetadata=()=>r();audio.onerror=()=>r()}})}
    if(my!==P.token)return;P.i=idx;
    if(frac>0&&audio.duration>0)audio.currentTime=frac*audio.duration;else if(frac===0)audio.currentTime=0;
    audio.playbackRate=rate();
    try{await audio.play()}catch(e){if(my===P.token){pause();$('#nowLine').textContent='Nyomd meg újra a lejátszás gombot.'}return}
    if(idx+1<P.pages.length)fetchClip(v,idx+1);
  };
  audio.onended=()=>{if(my!==P.token||!clip.url||audio.src!==clip.url)return;if(audio.duration>0)calibrate(P.pages[P.i].length,audio.duration);
    if(P.i>=P.pages.length-1){finished();return}P.ch=0;setPos(cur,P.cum[P.i+1]);startPage(P.i+1,0)};
  const len=P.pages[P.i].length,frac=len?snapBack(P.pages[P.i],P.ch)/len:0;
  const key=v.voice+'|'+cur.id+'|'+P.i;
  if(clip.key===key&&audio.duration>0){audio.playbackRate=rate();const want=P.ch/len*audio.duration;if(Math.abs(audio.currentTime-want)>2)audio.currentTime=Math.max(0,want-0.3);try{await audio.play()}catch(e){pause()}if(P.i+1<P.pages.length)fetchClip(v,P.i+1)}
  else startPage(P.i,frac)}
function fallbackToDevice(reason){
  const P=player,c=liveChars();P.playing=false;P.token++;cancelAnimationFrame(P.raf);setChars(c);
  cloudBlocked=true;const msg=reason==='quota'?'E hónapra elfogyott a természetes hang ingyenes kerete, ezért a készülék hangja olvas tovább. A hónap elején visszavált.':'A természetes hang most nem érhető el, ezért a készülék hangja olvas tovább.';
  $('#note').textContent=msg;$('#note').hidden=false;renderVoices();
  if(voiceList().some(v=>v.engine==='web'))play();else{tick(true);$('#nowLine').textContent='Ezen a készüléken nincs magyar hang. Töltsd le a készülék beállításaiban, vagy próbáld újra később.'}}
/* a készülék saját hangja: oldalnyi részek, mindig egy előre sorba állítva */
function runWeb(my,v){
  const P=player,startI=P.i,startOff=snapBack(P.pages[startI],P.ch);P.ch=startOff;P.base=startOff;P.segStart=performance.now();
  let next=startI,errs=0;
  const mk=(idx,off)=>{const text=P.pages[idx].slice(off),u=new SpeechSynthesisUtterance(text);u.voice=v.v;u.lang=v.v.lang||'hu-HU';u.rate=rate();
    u.onstart=()=>{if(my!==P.token)return;P.i=idx;P.base=off;P.ch=off;P.segStart=performance.now();P.hasB=false};
    u.onboundary=e=>{if(my!==P.token||typeof e.charIndex!=='number')return;P.hasB=true;P.ch=off+e.charIndex;P.bAt=performance.now()};
    u.onend=()=>{if(my!==P.token)return;errs=0;calibrate(text.length,(performance.now()-P.segStart)/1000);
      if(idx>=P.pages.length-1){finished();return}P.i=idx+1;P.ch=0;P.base=0;P.hasB=false;P.segStart=performance.now();setPos(cur,P.cum[P.i]);enqueue()};
    u.onerror=e=>{if(my!==P.token||e.error==='interrupted'||e.error==='canceled')return;if(e.error==='not-allowed'||++errs>3){pause();$('#nowLine').textContent='A felolvasás megakadt. Nyomd meg újra a lejátszás gombot.';return}enqueue()};
    return u};
  const enqueue=()=>{while(my===P.token&&next<P.pages.length&&next<=P.i+1){speechSynthesis.speak(mk(next,next===startI?startOff:0));next++}};
  try{speechSynthesis.cancel()}catch(e){}
  setTimeout(()=>{if(my!==P.token)return;enqueue();
    clearInterval(P.keep);if(/google/i.test(v.v.name)&&!/android/i.test(navigator.userAgent))P.keep=setInterval(()=>{if(my!==P.token){clearInterval(P.keep);return}try{if(speechSynthesis.speaking){speechSynthesis.pause();speechSynthesis.resume()}}catch(e){}},10000)},90)}
function pause(){const P=player;if(!P.playing)return;const c=liveChars();P.playing=false;P.token++;clearInterval(P.keep);waiting=false;
  try{speechSynthesis.cancel()}catch(e){}audio.pause();cancelAnimationFrame(P.raf);setChars(c);if(cur)setPos(cur,c,true);tick(true)}
function finished(){const P=player;P.playing=false;P.token++;clearInterval(P.keep);cancelAnimationFrame(P.raf);audio.pause();P.i=0;P.ch=0;if(cur){setPos(cur,0,true);setDone(cur,true)}tick(true);$('#nowLine').textContent='Vége a könyvnek. Remélem, jó volt együtt olvasni. Felkerült a meghallgatott könyveid közé.'}
function seekChars(c){if(!player.cum)return;const was=player.playing;pause();setChars(c);if(cur)setPos(cur,liveChars(),true);tick(true);if(was)play()}
$('#play').addEventListener('click',()=>player.playing?pause():play());
$('#restart').addEventListener('click',()=>{if(!player.cum)return;pause();setChars(0);if(cur)setPos(cur,0,true);tick(true);play()});
$('#back').addEventListener('click',()=>seekChars(liveChars()-30*cps()));
$('#fwd').addEventListener('click',()=>seekChars(liveChars()+30*cps()));
if('mediaSession' in navigator){try{
  navigator.mediaSession.setActionHandler('play',()=>play());navigator.mediaSession.setActionHandler('pause',()=>pause());
  navigator.mediaSession.setActionHandler('seekbackward',()=>$('#back').click());navigator.mediaSession.setActionHandler('seekforward',()=>$('#fwd').click())}catch(e){}}
const bar=$('#bar');
const fracAt=e=>{const r=bar.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))};
function showTip(f){if(!player.cum)return;const t=$('#tip');t.style.left=f*100+'%';t.textContent=fmt(f*player.total/cps())}
bar.addEventListener('pointermove',e=>{showTip(fracAt(e));if(bar.classList.contains('drag')){const f=fracAt(e);$('#fill').style.width=f*100+'%';$('#knob').style.left=f*100+'%'}});
bar.addEventListener('pointerdown',e=>{if(!player.cum)return;bar.setPointerCapture(e.pointerId);bar.classList.add('drag');showTip(fracAt(e))});
bar.addEventListener('pointerup',e=>{if(!bar.classList.contains('drag'))return;bar.classList.remove('drag');seekChars(fracAt(e)*player.total)});
bar.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();$('#fwd').click()}if(e.key==='ArrowLeft'){e.preventDefault();$('#back').click()}});
const rateIn=$('#rate');
function showRate(){$('#rateOut').textContent=rate().toLocaleString('hu',{minimumFractionDigits:1,maximumFractionDigits:2})+'×'}
rateIn.value=rate();showRate();
rateIn.addEventListener('input',()=>{settings.rate=+rateIn.value;saveSettings();showRate();if(player.engine==='cloud')audio.playbackRate=rate();tick(true)});
rateIn.addEventListener('change',()=>{if(player.playing&&player.engine==='web'){pause();play()}});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(cur&&player.cum)setPos(cur,liveChars(),true)}
  else if(PIN&&!player.playing){api('library').then(j=>{applyLibrary(j);if(cur&&player.cum&&!player.playing){setChars(getPos(cur));tick(true)}}).catch(()=>{});importLoop()}});

/* ---------- fájlok: EPUB és PDF ---------- */
async function unzip(buf){
  const dv=new DataView(buf),u8=new Uint8Array(buf);let eo=-1;
  for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-70000);i--)if(dv.getUint32(i,true)===0x06054b50){eo=i;break}
  if(eo<0)throw new Error('zip');
  const n=dv.getUint16(eo+10,true);let p=dv.getUint32(eo+16,true);const files=new Map(),td=new TextDecoder();
  for(let k=0;k<n;k++){const method=dv.getUint16(p+10,true),size=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);files.set(td.decode(u8.subarray(p+46,p+46+nl)),{method,size,off});p+=46+nl+el+cl}
  const read=async name=>{let f=files.get(name);if(!f){try{f=files.get(decodeURIComponent(name))}catch(e){}}if(!f)return null;
    const s=f.off+30+dv.getUint16(f.off+26,true)+dv.getUint16(f.off+28,true),data=u8.subarray(s,s+f.size);if(f.method===0)return data;
    return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())};
  return{read,text:async n=>{const d=await read(n);return d?td.decode(d):null}}}
function resolvePath(base,href){const parts=(base+href.split('#')[0]).split('/'),out=[];for(const p of parts){if(p==='..')out.pop();else if(p&&p!=='.')out.push(p)}return out.join('/')}
function htmlToText(src){
  let doc=new DOMParser().parseFromString(src,'application/xhtml+xml');
  if(doc.getElementsByTagName('parsererror').length)doc=new DOMParser().parseFromString(src,'text/html');
  const body=doc.body||doc.getElementsByTagName('body')[0];if(!body)return'';
  body.querySelectorAll('script,style').forEach(e=>e.remove());
  body.querySelectorAll('p,div,h1,h2,h3,h4,h5,h6,li,br,blockquote,tr,section').forEach(e=>e.after(doc.createTextNode('\n')));
  return body.textContent.replace(/[ \t \r]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
const stripHtml=s=>{const d=new DOMParser().parseFromString('<div>'+String(s||'')+'</div>','text/html');return d.body.textContent.replace(/\s+/g,' ').trim()};
/* a könyv eleji és végi kiadói oldalak felismerése */
function isFront(t,title){
  const s=t.trim(),L=s.length,head=s.slice(0,260);
  if(L<30)return true;
  if(/C[ií]mke:|összesen/i.test(head)&&L<3000)return true;
  if(/^(tartalom|tartalomjegyz[eé]k)\b/i.test(s))return true;
  if(/^(borítószöveg|fülszöveg|a kiadó (megjegyzése|előszava))/i.test(s))return true;
  if(/^(köszönetnyilvánítás|köszönet)\b/i.test(s)||/tartozom köszönettel/i.test(head))return L<6000;
  if(L<4000&&/©|copyright|isbn|minden jog fenntartva|eredeti c[ií]m|ford[ií]totta|kiadás alapján|published by|felelős kiadó|nyomdai munkák/i.test(s))return true;
  const nt=norm(title);if(L<180&&nt&&norm(s).includes(nt))return true;
  if(L<2500&&/^„/.test(s)&&(s.match(/„/g)||[]).length>=2)return true;
  return false}
function trimParts(parts,title,bodyLen){
  const keep=parts.map(()=>true);
  for(let k=0;k<Math.min(parts.length,18);k++){if(isFront(parts[k],title)){keep[k]=false;continue}if(parts[k].length>bodyLen)break}
  for(let k=parts.length-1;k>=Math.max(0,parts.length-8);k--){const s=parts[k].trim();if(s.length<30||/^(tartalom|tartalomjegyz[eé]k)\b/i.test(s)||(s.length<4000&&/©|isbn|copyright|felelős kiadó/i.test(s))){keep[k]=false;continue}if(s.length>bodyLen)break}
  const out=parts.filter((p,k)=>keep[k]);return out.length?out:parts}
async function parseEpub(file){
  const z=await unzip(await file.arrayBuffer());const cont=await z.text('META-INF/container.xml');const m=/full-path="([^"]+)"/.exec(cont||'');if(!m)throw new Error('epub');
  const opfPath=m[1],base=opfPath.includes('/')?opfPath.slice(0,opfPath.lastIndexOf('/')+1):'';
  const opf=new DOMParser().parseFromString(await z.text(opfPath),'application/xml');
  const md=t=>[...opf.getElementsByTagNameNS('*',t)].map(e=>e.textContent.trim()).filter(Boolean);
  const items={};for(const it of opf.getElementsByTagNameNS('*','item'))items[it.getAttribute('id')]={href:it.getAttribute('href')||'',type:it.getAttribute('media-type')||'',props:it.getAttribute('properties')||''};
  let coverId=null;for(const mt of opf.getElementsByTagNameNS('*','meta'))if(mt.getAttribute('name')==='cover')coverId=mt.getAttribute('content');
  const iv=Object.values(items);const cov=iv.find(i=>i.props.includes('cover-image'))||items[coverId]||iv.find(i=>/image/.test(i.type)&&/cover|borito/i.test(i.href));
  let coverBlob=null;if(cov&&/image/.test(cov.type)){const d=await z.read(resolvePath(base,cov.href));if(d)coverBlob=new Blob([d],{type:cov.type})}
  const title=md('title')[0]||file.name.replace(/\.epub$/i,'');
  const parts=[];for(const ir of opf.getElementsByTagNameNS('*','itemref')){if(ir.getAttribute('linear')==='no')continue;const it=items[ir.getAttribute('idref')];if(!it||!/html/.test(it.type))continue;const src=await z.text(resolvePath(base,it.href));if(src)parts.push(htmlToText(src))}
  return{title,author:md('creator').join(', '),subjects:md('subject'),desc:stripHtml(md('description')[0]),coverBlob,text:trimParts(parts,title,2500).join('\n\n')}}
let pdfjsP=null;
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.append(s)});
const loadPdfJs=()=>pdfjsP||=loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js').then(()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';return window.pdfjsLib});
async function parsePdf(file){
  const lib=await loadPdfJs();const pdf=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  let info={};try{info=(await pdf.getMetadata()).info||{}}catch(e){}
  const pages=[];
  for(let p=1;p<=pdf.numPages;p++){const tc=await(await pdf.getPage(p)).getTextContent();const lines=[];let line='',y0=null;
    for(const it of tc.items){if(!('str' in it))continue;const y=Math.round(it.transform[5]);if(y0!==null&&Math.abs(y-y0)>2){lines.push(line.trim());line=''}line+=it.str;y0=y;if(it.hasEOL){lines.push(line.trim());line='';y0=null}}
    if(line.trim())lines.push(line.trim());pages.push(lines.filter(Boolean))}
  const key=s=>s.replace(/\d+/g,'#'),freq=new Map();pages.forEach(ls=>new Set([ls[0],ls[ls.length-1]].filter(Boolean).map(key)).forEach(k=>freq.set(k,(freq.get(k)||0)+1)));
  const rep=l=>pages.length>6&&(freq.get(key(l))||0)>pages.length*.3;
  const title=(info.Title||'').trim()||file.name.replace(/\.pdf$/i,'').replace(/[_]+/g,' ');
  const pageTexts=pages.map(ls=>ls.filter((l,i)=>!/^\W*\d{1,4}\W*$/.test(l)&&!((i===0||i===ls.length-1)&&rep(l))).join('\n'));
  const raw=trimParts(pageTexts,title,1200).join('\n');
  const text=raw.replace(/(\p{Ll})[-­]\n(\p{Ll})/gu,'$1$2').replace(/([^.!?…:"”»\n])\n(?=\S)/g,'$1 ');
  let coverBlob=null;try{const pg=await pdf.getPage(1),vp=pg.getViewport({scale:1}),v2=pg.getViewport({scale:640/vp.height}),cv=document.createElement('canvas');cv.width=v2.width;cv.height=v2.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:v2}).promise;coverBlob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.85))}catch(e){}
  return{title,author:(info.Author||'').trim(),subjects:[],desc:'',coverBlob,text}}
const parseFile=f=>(/\.pdf$/i.test(f.name)||f.type==='application/pdf')?parsePdf(f):parseEpub(f);
/* oldalnyi (1200–1800 karakteres) részekre bontás, bekezdéshatáron */
function paginate(text){
  const out=[];let buf='';const push=()=>{if(buf.trim())out.push(buf.trim());buf=''};
  for(let para of text.split(/\n+/)){para=para.replace(/\s+/g,' ').trim();if(!para)continue;
    if(para.length>1800){const sents=para.match(/[^.!?…]+(?:[.!?…]+["”»’)]*|$)/g)||[para];
      for(let s of sents){s=s.trim();if(!s)continue;while(s.length>1800){let cut=s.lastIndexOf(' ',1700);if(cut<200)cut=1700;if(buf)push();out.push(s.slice(0,cut).trim());s=s.slice(cut).trim()}
        if(buf.length+s.length>1800)push();buf+=(buf?' ':'')+s}
      push();continue}
    if(buf.length+para.length>1800)push();buf+=(buf?'\n':'')+para;if(buf.length>=1200)push()}
  push();return out}
async function coverInfo(blob,title){
  const hex=(R,G,B)=>'#'+[R,G,B].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
  if(blob){try{const bm=await createImageBitmap(blob);const ratio=bm.height/bm.width;
    const s=Math.min(1,640/bm.height),cv=document.createElement('canvas');cv.width=Math.round(bm.width*s);cv.height=Math.round(bm.height*s);const x=cv.getContext('2d');x.drawImage(bm,0,0,cv.width,cv.height);
    const url=cv.toDataURL('image/jpeg',.8);
    const sm=document.createElement('canvas');sm.width=sm.height=12;const y=sm.getContext('2d');y.drawImage(bm,0,0,12,12);const d=y.getImageData(0,0,12,12).data;let r=0,g=0,b=0,n=0;
    for(let i=0;i<d.length;i+=4){const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]);const w=1+(mx-mn)/40;r+=d[i]*w;g+=d[i+1]*w;b+=d[i+2]*w;n+=w}
    r/=n;g/=n;b/=n;const lum=(.299*r+.587*g+.114*b)/255;const k=lum>.62?.62/lum:1;r*=k;g*=k;b*=k;const c=hex(r,g,b);
    return{url,ratio,pal:{c,t:'#f8efdf',c2:c,bg:[hex(r*.35,g*.35,b*.35),c,hex(r+(255-r)*.6,g+(255-g)*.6,b+(255-b)*.6)]}}}catch(e){}}
  const [c,t]=PALETTES[hash(title)%PALETTES.length];return{url:null,ratio:1.45,pal:{c,t,c2:c,bg:['#1c1a17',c,t]}}}
function describe(r){
  const known=CATALOG.find(x=>norm(x.title)===norm(r.title));if(known)return{genre:known.genre,teaser:known.teaser,pal:{c:known.c,t:known.t,c2:known.c2,bg:known.bg}};
  let genre=null;const s=norm(r.subjects.join(' '));for(const [re,g] of GENRE_RULES)if(re.test(s)){genre=g;break}
  if(!genre){const d=norm(r.desc);for(const [re,g] of GENRE_RULES.slice(0,-1))if(re.test(d)){genre=g;break}}
  let teaser=r.desc?(r.desc.match(/[^.!?…]+[.!?…]+/g)||[r.desc]).reduce((a,x)=>a.length<180?a+x:a,'').trim().slice(0,340):'';
  if(!teaser)teaser=r.text.replace(/\s+/g,' ').slice(0,240).trim()+'…';
  return{genre:genre||'Egyéb',teaser,pal:null}}
const sameBook=(b,title)=>norm(b.title)===norm(title);
async function saveParsed(r,source){
  if(r.text.replace(/\s/g,'').length<500)throw new Error('scan');
  const pages=paginate(r.text),ci=await coverInfo(r.coverBlob,r.title),dsc=describe(r);
  const book=Object.assign({title:r.title.replace(/\s+/g,' ').trim(),author:r.author,genre:dsc.genre,teaser:dsc.teaser,ratio:Math.min(1.8,Math.max(1.1,ci.ratio)),source:source||null},dsc.pal||ci.pal);
  const j=await api('saveBook',{book,pages,cover:ci.url});
  if(j.duplicate)return{duplicate:books.find(b=>b.id===j.duplicate)||{id:j.duplicate,title:book.title}};
  const b=cleanBook(j.book);put('texts',b.id,pages);if(ci.url)put('covers',b.id,ci.url);books.push(b);render();return{book:b}}
const say=msg=>{const d=document.createElement('div');d.textContent=msg;const st=$('#status');st.prepend(d);while(st.children.length>4)st.lastChild.remove()};
async function addFiles(files){
  const dupes=[];
  for(const f of files){
    try{say(`„${f.name}” lapozgatása…`);const r=await parseFile(f);
      const have=books.find(x=>sameBook(x,r.title));if(have){dupes.push(have);$('#status').firstChild?.remove();continue}
      const res=await saveParsed(r);if(res.duplicate){dupes.push(res.duplicate);$('#status').firstChild?.remove();continue}
      say(`„${res.book.title}” felkerült a polcra.`)}
    catch(e){say(`„${f.name}”: ${e.message==='scan'?'ebben a fájlban nem találtam olvasható szöveget, lehet, hogy beszkennelt képekből áll.':e.code==='offline'?'most nincs internetkapcsolat, próbáld újra később.':'ezt a fájlt nem sikerült kinyitni.'}`)}}
  render();if(dupes.length)showDupes(dupes)}
/* OneDrive: az új könyvek letöltése és feldolgozása */
let importing=false;
async function importLoop(){
  if(importing||!PIN||!ONEDRIVE.connected)return;importing=true;const box=$('#import');
  try{let j=await api('odPending'),done=0;const total=j.total||0;
    while(j.items&&j.items.length){
      for(const it of j.items){
        box.hidden=false;$('#importText').textContent=`Új kötetek érkeznek a OneDrive-ról: ${Math.min(done+1,total)} / ${total}`;
        try{const f=await api('odFile',{itemId:it.id});
          if(!f.skip){const bytes=Uint8Array.from(atob(f.b64),c=>c.charCodeAt(0));const r=await parseFile(new File([bytes],it.name));
            const have=books.find(b=>sameBook(b,r.title));
            if(have)await api('odDone',{itemId:it.id,result:'duplicate',bookId:have.id});
            else{const res=await saveParsed(r,it.id);await api('odDone',{itemId:it.id,result:res.duplicate?'duplicate':'imported',bookId:(res.book||res.duplicate).id})}}}
        catch(e){await api('odDone',{itemId:it.id,result:'failed',error:String(e.message||e)}).catch(()=>{})}
        done++}
      j=await api('odPending')}}
  catch(e){}
  importing=false;box.hidden=true}
setInterval(importLoop,10*60*1000);
/* duplikátum-ablak */
let modalBook=null;
function showDupes(list){
  modalBook=list.length===1?list[0]:null;
  $('#mTitle').textContent=list.length===1?'Ez a kötet már a polcodon pihen':'Ezek a kötetek már a polcodon pihennek';
  $('#mBody').innerHTML=list.length===1
    ?`<p>„${esc(list[0].title)}” már ott áll a többi könyv között, lapjai épen és hiánytalanul várják, hogy újra kézbe vedd.</p><p>Egy jó könyvtárban minden történetnek megvan a maga helye, de ugyanannak a történetnek kettő nem jár.</p>`
    :`<ul>${list.map(b=>`<li>„${esc(b.title)}”</li>`).join('')}</ul><p>Mindegyikük ott áll már a polcon, lapjaik épen várják, hogy újra kézbe vedd. Ugyanannak a történetnek kettő nem jár.</p>`;
  $('#mOpen').hidden=!modalBook||!stage.hidden;$('#modal').hidden=false;$('#mOk').focus()}
function closeModal(){$('#modal').hidden=true}
$('#mOk').addEventListener('click',closeModal);
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
$('#mOpen').addEventListener('click',()=>{closeModal();if(!modalBook)return;const id=modalBook.id;$('#q').value='';settings.genre=null;render();openBook(id,document.querySelector(`.spine[data-id="${CSS.escape(id)}"]`))});
$('#file').addEventListener('change',e=>{const fs=[...e.target.files];e.target.value='';addFiles(fs)});
const drop=$('#drop');
addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('over')});
addEventListener('dragleave',e=>{if(!e.relatedTarget)drop.classList.remove('over')});
addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');const fs=[...(e.dataTransfer?.files||[])].filter(f=>/\.(epub|pdf)$/i.test(f.name));if(fs.length)addFiles(fs)});

/* ---------- indulás ---------- */
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
(async()=>{
  await openDB();
  if(!API||/IDE_JON/.test(API)){$('#pin').hidden=true;$('#shelves').innerHTML='<div class="case"><div class="empty">Még hiányzik a szerver címe. Írd be a config.js fájlba a webalkalmazás címét.</div></div>';return}
  if(!PIN)showPin();else start(false);
})();
}
