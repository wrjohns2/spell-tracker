{
const $=i=>document.getElementById(i),APP=document.body.dataset.app==='1',KEY=APP?'spell-tracker-app':'spell-tracker-1';
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Spell text carries a few plain tags. Everything is escaped, then only those come back.
const rich=t=>esc(t).replace(/&#60;(\/?(?:p|b|i|h4|table|tr|td|th))&#62;/g,'<$1>');
const cap=t=>t[0].toUpperCase()+t.slice(1),sg=n=>(n<0?'−':'+')+Math.abs(n);
const HADAR=null;
const cname=k=>isOwn(k)?k.nm||'My own class':k.id==='non-caster'?'Non-caster':cap(k.id);
// Moves everything kept under one class to another id.
function classId(c,a,b){if(a===b)return;const f=k=>k===a?b:k.startsWith(a+'|')?b+k.slice(a.length):k,m=o=>{if(o)for(const k of Object.keys(o)){const y=f(k);if(y!==k){o[y]=o[k];delete o[k]}}};
 for(const k of c.classes)if(k.id===a)k.id=b;m(c.prep);m(c.lim);m(c.freeUsed);m(c.tk?.hd);const V=c.sh?.val;if(V)for(const k of Object.keys(V))if(k.endsWith(':'+a)){V[k.slice(0,-a.length)+b]=V[k];delete V[k]}
 if(Array.isArray(c.hide))c.hide=c.hide.map(k=>k.startsWith('spell:')?'spell:'+f(k.slice(6)):k)}
const freeOwn=c=>['custom1','custom2','custom3'].find(x=>!c.classes.some(k=>k.id===x));
// The app once had an artificer and a monk subclass from playtest rules. Characters that used them keep them as their own.
function upgrade(c){if(!Array.isArray(c?.classes))return c;for(const k of c.classes){if(!k)continue;
  if(k.id==='artificer'){const id=freeOwn(c);if(!id)continue;Object.assign(k,{nm:'Artificer',src:'Artificer',hd:8,ty:'half',cl:'wizard',ca:'Intelligence',cn:k.lv>=14?4:k.lv>=10?3:2,ml:[...new Set([...(c.prep?.artificer||[]),...(k.alw||[])])],me:1});if(k.lv>=14)(c.mods??=[]).push({n:'Artificer',op:'add',v:2,to:['att'],on:1});classId(c,'artificer',id)}
  if(k.id==='monk'&&k.sub==='Warrior of the Mystic Arts')Object.assign(k,{sub:'',subn:k.sub,cast:1,cl:'sorcerer',ca:'Wisdom'})}return c}
const mk=(classes,prep,o)=>({classes,prep,used:Array(9).fill(0),pactUsed:0,arcUsed:{},con:null,...o});
// Fills in what older saved characters lack. Ability modifiers used to sit on each class.
// Magic items regain charges at dawn, not on a long rest, so the player adds them back. Done once for each character: a choice made later stays.
// Magic items recharge at dawn, except the few whose rules text never says so.
const dawnOr=n=>{const f=srdItem(n);return f?.ch&&!/dawn/.test(f.x)?'':'dawn'};
// How much a counter regains: a number, a roll, or all of it.
const regainOf=t=>/^all$/i.test(String(t||'').trim())?{lo:9999,hi:9999,all:1}:rollOfText(t);
function byHand(c){const t=c.tk,held=n=>c.sh.eq.some(e=>likeName(e.n,n));
 // Up to version 135 every figurine got the 24 charges that only one of the goats has.
 if(t.own.some(y=>y.max===24&&!y.f&&!y.sp?.length&&noCh(y.it||y.n)))t.own=t.own.filter(y=>!(y.max===24&&!y.f&&!y.sp?.length&&noCh(y.it||y.n)));if(t.dn===2||!ITEMS.length)return;const was=t.dn?'':'long';t.dn=2;
 for(const o of t.own)if(o.back===was&&(o.g||o.sp?.length||o.rc||itemsOf(c,o).length)){o.back=dawnOr(o.n);delete o.due}
 for(const g of c.gear)if(!g.will&&(held(g.k)||held(g.n))){if(g.back===was)g.back='dawn';for(const k in c.lim)if(k.startsWith('gear:'+g.k+'|')&&c.lim[k].back===was)c.lim[k].back='dawn'}}
function tidy(c){upgrade(c);c.freeUsed??={};c.gear??=[];for(const g of c.gear){g.k??=g.n;g.slots??=0;g.uses??=1}c.mods??=[];c.defs??=[];c.exb??={};c.hid??=[];c.moved??={};c.sh={...blankSheet(),...c.sh};c.feats??=[];c.species??={id:'Other species',lin:'',ab:'Charisma'};
 if(!c.abil){c.abil={Intelligence:0,Wisdom:0,Charisma:0};for(const k of c.classes)if(castAs(k).ab)c.abil[castAs(k).ab]=k.mod}
 for(const k of ABIL)c.abil[k]??=0;
 c.tk??={};const t=c.tk;t.max??=0;t.cur??=null;t.tmp??=0;t.ok??=0;t.bad??=0;t.hd??={};t.use??={};t.own??=[];t.items??=[];t.on??=[];t.mh??=[];t.insp??=0;t.rl??={};t.ovr??={};t.lvl??=totalLevel(c);c.con=Array.isArray(c.con)?c.con:c.con?[c.con]:[];t.notes??='';
 for(const o of t.own){if(o.n)o.n=o.n.replace(RESTTAIL,'');if(o.o)o.o=o.o.replace(RESTTAIL,'')}t.own=t.own.filter((o,i)=>o.me||!t.own.some((x,j)=>j<i&&x.n===o.n));
 c.hide??=[];c.lim??={};for(const k of['hid','hide'])c[k]=c[k].map(x=>x.startsWith('own:')?x.replace(RESTTAIL,''):x);for(const g of c.gear)g.back??='long';for(const k in t.ovr)if(t.ovr[k].hide){delete t.ovr[k];if(!c.hide.includes('use:'+k))c.hide.push('use:'+k)}
 robes(c);setGear(c);return c}
const samples=()=>[
 mk([{id:'cleric',lv:9,mod:4,sub:'Life Domain'}],{cleric:['Sacred Flame','Guidance','Light','Thaumaturgy','Guiding Bolt','Healing Word','Shield of Faith','Spiritual Weapon','Hold Person','Spirit Guardians','Dispel Magic','Banishment','Guardian of Faith','Flame Strike']},{used:[1,1,1,0,0,0,0,0,0],con:{n:'Spirit Guardians',lv:3},
  tk:{max:75,cur:52,hd:{cleric:2},use:{'Channel Divinity':1},own:[{n:'Wand charges',max:7,back:'long',used:3}],items:[{n:'Healing Potion',q:3},{n:'Holy Water',q:2}]}})].map(tidy);
let takeNew=null;let SP=[],SRDS=[],undo=null,checkNew=null,newer='';
const fresh=()=>({cur:0,chars:APP?[]:samples(),lib:APP?[]:[{...HADAR}],size:'a',look:'lcd',v:5});
let st=fresh();
let ext='',extS=null,next=null,busy=0,gone=0;
try{const s=JSON.parse(localStorage.getItem(KEY));if(APP&&s?.ext!==undefined){const k=window.KEPT;delete s.ext;s.lib=[];if(k){const b=JSON.parse(k.s);ext=k.id;extS=k.s;s.lib=b.lib||[];if(b.db)s.db=b.db}else gone=1}
 if(APP?Array.isArray(s?.chars):s?.chars?.length)st=s}catch{}
const hot=window.claude?.hot;if(hot?.data?.chars)st=hot.data;
// Added spells used to belong to one character. Now every character shares one library.
// A spell the player still has to describe: not in the SRD, and only what the PDF prints is known.
const noText=s=>!!s.own&&(isBlank(s)||!/[a-z0-9]/i.test(((s.x||'')+(s.up||'')).replace(/<[^>]*>/g,'')));
const isBlank=s=>!!s.blank||/^<p>The PDF does not include/.test(s.x);
if(!st.lib){st.lib=[];for(const c of st.chars)for(const s of c.own||[]){const i=st.lib.findIndex(o=>o.n===s.n);if(i<0)st.lib.push(s);else if(isBlank(st.lib[i])&&!isBlank(s))st.lib[i]=s}}
for(const c of st.chars){delete c.own;if(c.imp){const o=JSON.parse(c.imp);delete o.own;c.imp=JSON.stringify(o)}}
for(const s of st.lib||[])mend(s);
for(const c of st.chars)if(c.classes.some(k=>k.id==='artificer')){upgrade(c);const k=c.classes.find(k=>k.src==='Artificer');if(k)k.ml=[...new Set([...k.ml,...st.lib.filter(s=>s.c?.includes('artificer')).map(s=>s.n)])]}
for(const s of st.lib)if(s.c?.includes('artificer'))s.c=s.c.filter(x=>x!=='artificer');
st.chars.forEach(tidy);if(!(st.v>=5)){if(st.chars.length<5)st.chars.push(samples()[5]);st.chars.unshift(samples()[0]);st.cur=0}
hot?.snapshot?.(()=>st);
let unsaved=false;
// Everything goes into the simple storage while it is small. A large library goes to store.js, written again only when it changed.
const BIG=6e5;
const keepAll=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));ext='';extS=null;return true}catch{return false}};
const keepRest=()=>{const{lib,db,...r}=st;try{localStorage.setItem(KEY,JSON.stringify({ext,...r}));return true}catch{return false}};
const save=()=>{if(!window.KEEP){unsaved=!keepAll();return}
 const b=JSON.stringify({lib:st.lib,db:st.db||null});
 if(b.length<BIG&&!busy&&keepAll()){unsaved=false;return}
 if(ext&&b===extS&&!busy){unsaved=!keepRest();return}
 next=b;if(ext)keepRest();else if(!busy)keepAll();if(!busy)stash()};
async function stash(){const was=unsaved;busy=1;while(next!==null){const s=next,id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);next=null;
  try{await window.KEEP.put({id,s});ext=id;extS=s;unsaved=!keepRest()}catch{unsaved=!!ext||!keepAll();if(ext)keepRest()}}
 busy=0;navigator.storage?.persist?.().catch(()=>{});if(was!==unsaved&&!typing())all()}
// Mocked screens: width and height at 96 px per inch, two panes or one, scrolling (LCD) or pages (e-ink), space taken by the frame.
const DEV=APP?{m:{w:0,scroll:1,size:'app'}}:{i:{w:428,h:845,scroll:1,frame:24,size:'i'},p:{w:428,h:717,scroll:1,frame:42,size:'a'},w:{w:717,h:428,two:1,scroll:1,frame:80,size:'a'},s:{w:404,h:538,frame:40,size:'s'},l:{w:680,h:906,two:1,frame:40,size:'l'}};
/* The tablet layout. Used by app.js when the screen is wide enough, so the phone never sees it.
   Vitals stay in view on every tab, and whatever is tapped opens beside the list instead of over it. */
let wide='',flat=0;
// The screen decides whether this is a tablet, and the window how it is held. The keyboard makes the window shorter,
// so while someone is typing only a change of width counts, as when the tablet is turned.
let laid=null,laidW=0;
const typing=()=>/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''),fits=()=>{const w=innerWidth,key=typing()&&laid!==null,land=key?w>=Math.max(screen.width,screen.height)*.8:w>innerHeight;
 return Math.min(screen.width,screen.height)<500||w<560?'':land&&w>=840?'land':key||innerHeight>=560?'port':''};
function relayout(){if(laid!==null&&typing()&&innerWidth===laidW)return false;const was=laid;laid=fits();laidW=innerWidth;return laid!==was}
// A computer: a mouse or trackpad, and a screen of a computer's size. It gets a button for what is a swipe elsewhere, and can paste pictures.
const fine=matchMedia('(hover:hover) and (pointer:fine)'),mouse=()=>APP&&fine.matches&&screen.width>=1000,deskOf=()=>mouse()&&layoutOf()==='land'&&innerWidth>=1100,KEYV=/Mac|iP/.test(navigator.platform)?'⌘V':'Ctrl+V';
const byHow=(touch,m)=>mouse()?m:touch,clipBtn=()=>mouse()?'<button data-a="pclip">Paste a picture</button>':'',picNote=()=>mouse()?`<p><small>A copied screenshot also goes in with ${KEYV}, from any tab, or by dropping the file on the page.</small></p>`:'';
const layoutOf=()=>{if(laid===null)relayout();return laid};
// A phone on its side: tabs on the left, then hit points and slots where there is room (2), then the page as wide as it is upright.
const flatOf=()=>{if(!APP||layoutOf()||innerWidth<560||innerWidth<=innerHeight)return 0;const e=getComputedStyle(document.querySelector('.scr'));return innerWidth-parseFloat(e.paddingLeft)-parseFloat(e.paddingRight)>=720?2:1};
// The tab that an open editor or detail page belongs to.
const baseOf=v=>{let t=v.tab;for(let i=0;i<8;i++){const n={edit:v.ret,stat:v.from,hidden:v.from,meta:v.from,spv:v.spf,add:'choose',plist:'choose',paste:'choose',feat:'char',srd:v.srd?.trk?'track':'sheet',scroll:'track',res:'track',pal:'track',padd:v.pfrom||'track',scp:v.scf?.from}[t];if(!n)break;t=n}return t};
const TOPEN=new Set('pal padd pedit pnew res hidden stat cnew inew enew anew bnew bren fnew mnew dnew dedit kedit sedit redit eedit aedit fedit mhedit medit gedit srcedit meta srd scopen scp scedit srdt2 see menu featlist open add paste pasteFor edit gtog ftog5 cnd rlask'.split(' '));
const V=Object.fromEntries(Object.keys(DEV).map(id=>[id,{id,tab:'track',pg:{},lvl:{}}]));
if(!(st.v>=4)){st.size='a';st.look='lcd'}st.v=5;
const ch=()=>st.chars[st.cur];
const label=c=>c.classes.map(k=>cname(k)+' '+k.lv).join(' / ')+(c.species.nm?', '+c.species.nm:c.species.id==='Other species'?'':', '+c.species.id);
// A spell from the free rules can be given another name. Its own name stays the key, so rules, sheets and backups still know it.
function dn(s){return s.nm||s.n}
function nmOf(n){const s=typeof n==='string'&&spell(n);return s?dn(s):n}
const spell=n=>st.lib.find(s=>s.n===n)||SP.find(s=>s.n===n);
const casters=()=>ch().classes.filter(c=>castAs(c).prep);
const mod=c=>abMod(ch(),c.ab||castAs(c).ab);
const extras=()=>extraSources(ch()),sources=()=>[...casters(),...extras()],nameOf=c=>c.ex?c.name:cname(c);
const source=id=>sources().find(c=>c.id===id);
// The sheet's DC can be above the plain one because of an item, such as an Amulet of the Devout. Its bonus is for all of the
// player's spells, so spells from items and feats get it too, unless it is an item for one class only or the player says no.
const ONECLASS=/pact keeper|arcane grimoire|moon sickle|bloodwell vial|rhythm-maker|all-purpose tool/i;
function shared(k){const x=ch(),V=c=>x.sh.val[k+':'+c.id]||0,L=casters();return ab=>{const q=L.filter(c=>castAs(c).ab===ab),p=(q.length?q:L).map(V);return p.length&&p.every(n=>n===p[0])?p[0]:0}}
const onExtra=c=>ch().exb[c.id]??(ch().sh.xp?.[c.id]?1:ch().sh.eq.some(o=>ONECLASS.test(o.n))?0:1);
const sheetPlus=(c,k)=>c.ex?onExtra(c)?ch().sh.xp?.[c.id]?.[k]??shared(k)(c.ab):0:ch().sh.val[k+':'+c.id]||0;
const stat=c=>{const x=ch(),b=profBonus(x)+mod(c);return{dc:c.dc||stat5(x,'sdc',8+b+sheetPlus(c,'sdc')).v,atk:stat5(x,'satk',b+sheetPlus(c,'satk')).v}};
const can=(c,s)=>c.ex?!!groupFor(c,s):!s.l||s.l<=maxSpell(c)||arcana(c).includes(s.l);
const chosen=c=>(ch().prep[c.id]||[]).map(spell).filter(s=>s&&can(c,s));
function count(c,kind){ // kind: 'cant', 'prep' or an arcanum level
 const al=alwaysPrepared(c),a=chosen(c).filter(s=>!al.includes(s.n));
 if(c.ex){const g=c.groups[kind];return[a.filter(s=>groupFor(c,s)===g).length,g.n]}
 if(kind==='cant')return[a.filter(s=>!s.l).length,castAs(c).cant(c.lv)];
 if(kind==='prep')return[a.filter(s=>s.l&&!(c.id==='warlock'&&s.l>5)).length,castAs(c).prep[c.lv-1]];
 return[a.filter(s=>s.l===kind).length,1]}
// Bards, sorcerers and warlocks know their spells: always ready, and changed only on a level up.
const knows=c=>!c.ex&&/^(bard|sorcerer|warlock)$/.test(c.id),pickTab=()=>{const L=casters();return L.length&&L.every(knows)?'Known':'Prepare'};
// A wizard prepares from the spellbook. One made before there was a book starts with what is prepared.
const inBook=(c,s)=>c.id==='wizard'&&(c.book||[]).includes(s.n);
const srdOf=n=>SRDS.find(s=>s.n===n);
// A free-rules spell the player changed is kept with the added ones, under the same name, and hides the original.
const fixBooks=()=>{const E=new Set(st.lib.map(s=>s.n));SP=SRDS.filter(s=>!E.has(s.n));if(SP.length)for(const c of st.chars)for(const k of c.classes)if(k.id==='wizard'&&!k.book)k.book=(c.prep.wizard||[]).filter(n=>(spell(n)?.l??1)>0)};
const setBook=(k,n,on)=>{k.book=(k.book||[]).filter(x=>x!==n);k.bx=(k.bx||[]).filter(x=>x!==n);if(on)k.book.push(n);else k.bx.push(n)};
const bookRites=()=>casters().filter(c=>c.id==='wizard').flatMap(c=>(c.book||[]).map(spell).filter(s=>s&&s.rit&&can(c,s)&&!isHid(spKey(c,s))&&!alwaysPrepared(c).includes(s.n)&&!(ch().prep.wizard||[]).includes(s.n)).map(s=>({c,s}))).sort((a,b)=>a.s.l-b.s.l||dn(a.s).localeCompare(dn(b.s)));
const kind=(c,s)=>c.ex?c.groups.findIndex(g=>g.lv.includes(s.l)):!s.l?'cant':c.id==='warlock'&&s.l>5?s.l:'prep';
// What the player has hidden, by kind and name. Hiding only takes a row out of its list, so it can always come back.
const idOf=o=>o.o||o.n,isHid=(k,c=ch())=>c.hide.includes(k),spKey=(c,s)=>`spell:${c.id}|${s.n}`;
const ready=()=>readyAll().filter(r=>!isHid(spKey(r.c,r.s)));
// The item a spell source stands for, when it is in the gear list.
const srcItem=c=>{const l=t=>t.toLowerCase().replace(/[^a-z]/g,''),g=c.gear!==undefined&&ch().gear.find(g=>'gear:'+g.k===c.id);if(!g)return;return ch().sh.eq.find(o=>[g.k,g.n].some(n=>{const a=l(n),b=l(gearId(o));return a===b||a.length>5&&b.length>5&&(a.startsWith(b)||b.startsWith(a))}))};
const srcOff=c=>{const o=srcItem(c);return o?itemWhy(o):''};
function readyAll(){const o=[];for(const c of sources()){if(srcOff(c))continue;const al=alwaysPrepared(c);
 for(const s of[...al.map(spell).filter(Boolean),...chosen(c).filter(s=>!al.includes(s.n))])o.push({c,s,al:al.includes(s.n)})}
 return o.sort((a,b)=>a.s.l-b.s.l||dn(a.s).localeCompare(dn(b.s)))}
const lines=(s,k,m)=>(s.u||[]).map(e=>[e[0],effect(e,s.l,k,m),effect(e,s.l,s.l,m)]);
// A cantrip such as True Strike is an attack with a weapon, so it uses the weapon's own bonus.
const byWeapon=s=>!s.l&&/\bmake (?:a|one) (?:melee |ranged )?attack\b/i.test(s.x||'')&&!/spell attack/i.test(s.x);
const plainName=n=>String(n).toLowerCase().replace(/[^a-z0-9]/g,'');
// The cantrips that hurt: an attack or a save. What the sheet lists as an attack under the same name counts too, and fills in what the spell does not say yet.
function hitCantrips(){const c0=ch(),o=[];
 for(const{c,s}of ready()){if(s.l)continue;const a=c0.sh.atk.find(a=>plainName(a.n)===plainName(s.n)),sv=/\b([A-Z]{3}) save/.exec(s.a||''),at=/attack/i.test(s.a||''),w=byWeapon(s);if(!sv&&!at&&!w&&!a)continue;
  const d=stat(c),H=[w?'Weapon':at?badge(c0,'satk')+' '+sg(d.atk):'',sv?`DC\u00a0${d.dc}\u00a0${sv[1]}`:''].filter(Boolean),b=/^(\w+), (\d+d\d+) (\w+) each$/.exec(s.cu?.[0]||''),n=s.cu?.[1][cantripTier(c0)];
  o.push({c,s,hit:H.join(' / ')||esc((a?.hit||'').replace(/^([A-Z]{3}) (\d+)$/,'DC\u00a0$2\u00a0$1')),dmg:b?`${+n>1?n+' × ':''}${b[2]} ${upFirst(b[3])}`:n?n==='none'?'':`${n} ${short(s.cu[0]).replace(/^(Extra )?(.)/,(m,e,x)=>(e?'extra ':'')+x.toUpperCase())}`:a?.dmg||''})}
 return o}
const meta=(c,s)=>{if(byWeapon(s))return'Weapon attack';const d=stat(c);return(s.a||'').replace(/(Ranged|Melee|Spell) attack/,`$1 attack ${sg(d.atk)}`).replace(/save$/,`save, DC ${d.dc}`)};
const short=t=>t.replace(/,.*/,'');

/* views */
// A row that can be swiped away, and the way back to what was hidden.
const swp=(k,n,i)=>APP?` data-h="${esc(k)}" data-hn="${esc(n)}"${i===undefined?'':` data-del="${i}"`}`:'';
const KINDS={spell:'Spells',use:'Resources',own:'Resources',item:'Consumables',atk:'Attacks',eq:'Gear',feat:'Features',text:'Defenses'};
// Everything hidden that still exists, with where it lives.
function hiddenList(){const c=ch(),t=c.tk,s=c.sh,o=[];
 for(const k of c.hide){const i=k.indexOf(':'),K=k.slice(0,i),n=k.slice(i+1);
  if(K==='spell'){const r=readyAll().find(r=>spKey(r.c,r.s)===k);if(r)o.push({k,K,lim:freeCasts(c,r.c,r.s),n:dn(r.s),x:nameOf(r.c),del:!alwaysPrepared(r.c).includes(r.s.n)})}
  else if(K==='use'){const f=features(c).find(f=>f.n===n);if(f)o.push({k,K,n,x:'From your class or species'})}
  else if(K==='text'){if(s.text[n])o.push({k,K,n:s.text[n],x:'From your sheet'})}
  else{const y=({own:t.own,item:t.items,eq:s.eq,atk:s.atk,feat:s.feat}[K]||[]).find(y=>idOf(y)===n);if(y)o.push({k,K,n:y.n,x:'',del:1})}}
 return o}
const isHidAny=(...K)=>hiddenList().filter(o=>K.includes(o.K)||o.lim&&K.includes('lim')).length;
const hidBtn=(...K)=>{const n=isHidAny(...K);return n?`<div class="act" style="margin:6px 0"><button data-a="hidden">Hidden: ${n}</button></div>`:''};
function vHidden(v){const L=hiddenList();let last='';
 return`<h2>Hidden</h2><p>${L.length?'These are out of your lists. Show puts one back as it was.':'Nothing is hidden. '+byHow('Swipe a row a little to the left to hide it.','Use ⋯ on a row to hide it.')}</p>`+L.sort((a,b)=>Object.keys(KINDS).indexOf(a.K)-Object.keys(KINDS).indexOf(b.K)).map(o=>{const t=KINDS[o.K]!==last?`<h3>${last=KINDS[o.K]}</h3>`:'';return t+`<div class="slots"><span><b>${esc(o.n)}</b>${o.x?`<small>${esc(o.x)}</small>`:''}</span><button class="x" data-a="unhide" data-k="${esc(o.k)}" aria-label="Show ${esc(o.n)}">Show</button>${o.del?`<button class="x" data-a="hdel" data-k="${esc(o.k)}" aria-label="Delete ${esc(o.n)}">Delete</button>`:''}</div>`}).join('')}
const charges=n=>n===1?'1 charge':n?n+' charges':'no charge';
function rowInfo(c,s,k){
 let f='';if(s.cu)f=`<b>${esc(s.cu[1][cantripTier(ch())])}</b><small>${esc(short(s.cu[0]))}</small>`;
 else if(s.u&&k){const l=lines(s,k,mod(c))[0];f=l[1].length<13?`<b>${esc(l[1])}</b><small>${esc(short(l[0]))}</small>`:''}
 return f}
const tag=(k,t)=>`<i class="tg ${k}" role="img" aria-label="${t}" title="${t}">${k.toUpperCase()}</i>`,tags=s=>(s.con?' '+tag('c','Concentration'):'')+(s.rit?' '+tag('r','Ritual'):'');
function row(v,c,s,box,o,hk){
 const sel=(DEV[v.id].two||wide)&&v.sel?.n===s.n&&v.sel.c===c.id,k=o?.lv||s.l;
 const bits=[esc(short(s.t)),c.ex?esc(c.name):'',o&&o.lv>s.l?`<b style="display:inline;font-size:13.5px">cast at ${o.lv}</b>`:'',o?.src==='free'&&o.left?'<b style="display:inline;font-size:13.5px">no slot</b>':o?.src==='chg'?`<b style="display:inline;font-size:13.5px">${charges(o.cost)}</b>`:'',noText(s)?'<i class="nod">needs description</i>':''].filter(Boolean).join(', ');
 return `<div class="row"${hk?swp(hk,dn(s),c.ex&&!alwaysPrepared(c).includes(s.n)?0:undefined):''}>${box||''}<button class="nm" data-a="open" data-n="${esc(s.n)}" data-c="${esc(c.id)}" ${sel?'aria-pressed="true"':''}><span><b>${esc(dn(s))}${tags(s)}</b><small>${bits}</small></span><span class="fx">${rowInfo(c,s,k)}</span></button></div>`}
// Spell save DC and spell attack: one entry, or one per class or feature where they differ.
function dcs(){const R=readyAll(),o=[];
 for(const c of[...casters(),...extras().filter(e=>R.some(r=>r.c.id===e.id))]){const t=stat(c),ab=c.ab||castAs(c).ab,g=o.find(g=>g.ab===ab&&g.dc===t.dc&&g.atk===t.atk&&!!g.c.dc===!!c.dc);if(g)g.n.push(nameOf(c));else o.push({...t,ab,n:[nameOf(c)],c})}
 return o}
// One switch for each item or feat, only where the sheet has a bonus to pass on.
const exSwitch=k=>{const R=readyAll(),L=extras().filter(e=>R.some(r=>r.c.id===e.id)&&(shared('sdc')(e.ab)||shared('satk')(e.ab)));
 return L.length?`<div class="cap">Count your sheet’s item bonus for</div>${L.map(e=>`<div class="slots"><span><b>${esc(e.name)}</b></span><button class="x" data-a="exb" data-v="${esc(e.id)}" aria-pressed="${!!onExtra(e)}" aria-label="${esc(e.name)}, ${onExtra(e)?'on':'off'}">${onExtra(e)?'On':'Off'}</button></div>`).join('')}<p><small>Turn one off if your DM says the bonus does not reach it.</small></p>`:''};
const vDc=()=>{const o=dcs(),same=o.every(g=>g.dc===o[0].dc&&g.atk===o[0].atk),dot=k=>stat5(ch(),k,0).mods.length?' <i class="dot" title="Has a bonus">•</i>':'';
 if(!o.length)return'';const L=[['sdc','Spell save DC',g=>g.dc+dot('sdc')],['satk','Spell attack',g=>sg(g.atk)+dot('satk')+badge(ch(),'satk')]];
 return same?`<div class="tiles two">${L.map(([k,l,f])=>`<button class="tile" data-a="stat" data-v="${k}"><small>${l}</small><b>${f(o[0])}</b></button>`).join('')}</div>`:
  o.map(g=>`<div class="slots dcr"><span><b>${g.ab}</b><small>${esc(g.n.join(', '))}</small></span>${L.map(([k,l,f])=>`<button class="tile" data-a="stat" data-v="${k}" aria-label="${l}, ${g.ab}"><small>${k==='sdc'?'Save DC':'Attack'}</small><b>${f(g)}</b></button>`).join('')}</div>`).join('')};
function vSpells(v){
 const r=ready(),{L,rites,on}=spHits(v);let h='',last=-1;
 for(const c of casters()){const w=[];const[a,b]=count(c,'prep'),[x,y]=count(c,'cant');
  if(a>b)w.push(`${a} of ${b} spells ${knows(c)?'known':'prepared'}`);if(x>y)w.push(`${x} of ${y} cantrips`);
  if(w.length)h+=`<p class="con">${esc(cname(c))}: ${w.join(', ')}. Remove some on ${pickTab()}.</p>`}
 for(const{c,s}of L){if(s.l!==last){h+=`<h3 data-lh="${s.l}">${s.l?'Level '+s.l:'Cantrips'}</h3>`;last=s.l}
  h+=row(v,c,s,'',defaultOption(c,castOptions(ch(),c,s)),spKey(c,s))}
 if(rites.length)h+='<h3>Rituals from your spellbook</h3><p><small>Not prepared. Read from the book, each takes 10 minutes longer and no slot.</small></p>'+rites.map(({c,s})=>row(v,c,s,'',null,spKey(c,s))).join('');
 return((wide||flat===2)&&oneDc()?'':vDc())+extras().filter(c=>srcOff(c)&&chosen(c).length).map(c=>`<p><small>${esc(c.name)} is ${srcOff(c)}, so its spells are not listed.</small></p>`).join('')+hidBtn('spell')+(h||(r.length?`<p>None of your ready spells ${on}.</p>`:isHidAny('spell')?'<p>Every spell is hidden.</p>':`<p>No spells yet. Open ${pickTab()} to pick some.</p>`))+(APP&&h?'<p style="padding-top:8px"><small>'+byHow('Swipe a spell left to hide it. Spells from items also show Delete, and a long swipe deletes them.','Use ⋯ to hide a spell. Spells from items can also be deleted there.')+'</small></p>':'')}
const usedUp=b=>b===''?'Used up':`Used until ${b==='level'?'you level up':b==='dawn'?'the next dawn':'the next '+b+' rest'}`;
function vDetail(v){
 const c=v.sel&&source(v.sel.c),s=c&&spell(v.sel.n);
 if(!s)return'<p>Tap a spell to see what it does.</p>';
 const m=meta(c,s),opts=castOptions(ch(),c,s),isIn=readyAll().some(r=>r.s===s&&r.c.id===c.id);
 let h=`<h2>${esc(dn(s))}</h2><div>${s.l?`Level ${s.l} ${esc(s.s.toLowerCase())}`:esc(s.s)+' cantrip'}</div>${c.ex||sources().length>1?`<div class="src">From ${isIn&&c.ex&&!alwaysPrepared(c).includes(s.n)?`<button data-a="srcedit">${esc(nameOf(c))}<i aria-hidden="true">Edit</i></button>`:`<b>${esc(nameOf(c))}</b>`}</div>`:''}`;
 let fx='';
 if(s.cu)fx=`<div class="box"><div class="fxr"><span>${esc(s.cu[0])}</span><b>${esc(s.cu[1][cantripTier(ch())])}</b></div><small>At character level ${totalLevel(ch())}</small></div>`;
 else if(s.l){
  const key=c.id+s.n,def=defaultOption(c,opts),o=opts.find(x=>x.src+x.lv===v.lvl[key])||def;
  if(o){const w=x=>x.src==='pact'?'pact':x.src==='arc'?'arcanum':x.src==='free'?'no slot':'',lf=x=>x.src==='chg'?charges(x.cost):x.will?'at will':x.left+' left';
   const list=lines(s,o.lv,mod(c)).map(([a,now,base])=>`<div class="fxr"><span>${esc(a)}${now!==base?`<small>${esc(base)} at level ${s.l}</small>`:''}</span><b class="${now.length>14?'lg':''}">${esc(now)}</b></div>`).join('');
   const con=needsConc(s,o.lv),held=con?ch().con.filter(x=>x.n!==s.n):[],ends=held.length>=conMax()&&(held.find(x=>x.n===v.drop)||held[0]);
   fx=`<div class="box"><div class="seg" role="group" aria-label="Slot level">${opts.map(x=>`<button data-a="lvl" data-k="${esc(key)}" data-v="${x.src+x.lv}" aria-pressed="${x===o}">${x.lv}${w(x)?' '+w(x):''}<small>${lf(x)}</small></button>`).join('')}</div>${list||(s.up?'<div>See the higher-level text below.</div>':s.own?'<div>No upcast figures entered yet.</div>':`<div>Works the same at every slot level.</div>`)}
   ${isIn?`<div class="cast"><button class="go" data-a="cast" data-src="${o.src}" data-v="${o.lv}" ${o.left?'':'disabled'}>${o.left?(o.src==='chg'?`Cast for ${charges(o.cost)}`:o.src==='free'?c.gear&&!c.will?'Cast from the item':'Cast without a slot':`Cast at level ${o.lv}`):o.src==='chg'?'Not enough charges':o.src==='free'?usedUp(freeBack(ch(),freeKey(c,s))):`No ${w(o)||'level '+o.lv}${o.src==='arc'?' use':' slot'} left`}</button>${s.rit&&o.src!=='arc'&&!c.gear?`<button data-a="ritual">Ritual, no slot<small>10 min longer</small></button>`:''}${s.rit&&!c.gear&&hasFeat(ch(),'Ritual Caster')&&!ch().freeUsed.quick?`<button data-a="quick">Quick ritual<small>1 per long rest</small></button>`:''}</div>${!ends?'':held.length>1?`<div class="cap" style="margin-top:8px">You are concentrating on ${held.length}. Casting this ends:</div><div class="seg" style="margin:0">${held.map(x=>`<button data-a="cdrop" data-v="${esc(x.n)}" aria-pressed="${x===ends}">${esc(nmOf(x.n))}</button>`).join('')}</div>`:`<small>Casting ends your concentration on ${esc(nmOf(ends.n))}.</small>`}`:inBook(c,s)&&s.rit?`<small>Not prepared, but you can cast it from your spellbook as a ritual.</small><div class="cast"><button class="go" data-a="ritual">Ritual, no slot<small>10 min longer</small></button></div>${ends?`<small>Casting ends your concentration on ${esc(nmOf(ends.n))}.</small>`:''}`:`<small>${knows(c)?'You do not know this spell.':c.id==='wizard'&&!inBook(c,s)?'Not in your spellbook.':'Not prepared.'}</small>`}</div>`}}
 const facts=`<dl><dt>Time</dt><dd>${esc(s.t)}${s.rit?', or ritual':''}</dd><dt>Range</dt><dd>${esc(s.r)}${/attack/.test(s.a)&&/^\d{2,}/.test(s.r)&&hasFeat(ch(),'Spell Sniper')?', plus 60 feet':''}</dd><dt>Lasts</dt><dd>${esc(s.d)}</dd><dt>Needs</dt><dd>${esc(s.k)}</dd>${m?`<dt>Roll</dt><dd>${esc(m)}</dd>`:''}</dl>`;
 h+=fx+(isIn?vMeta(v,c,s):'')+facts+rich(s.x)+(s.up?`<h4>${s.l?'Using a higher-level slot':'Cantrip upgrade'}</h4>${rich(s.up)}`:'')+(vSummon(v,s,(opts.find(x=>x.src+x.lv===v.lvl[c.id+s.n])||defaultOption(c,opts))?.lv)||rich(s.x2||srdOf(s.n)?.x2||''))+spellNotes(c,s);
 if(isIn&&!alwaysPrepared(c).includes(s.n))h+=`<div class="act"><button data-a="unpick">${c.gear?`Remove from ${esc(c.name)}`:c.ex?'Remove from this character':s.l?knows(c)?'Remove from your known spells':'Stop preparing this spell':'Remove this cantrip'}</button></div>`;
 if(c.id==='wizard'&&s.l&&!alwaysPrepared(c).includes(s.n))h+=`<div class="act"><button data-a="book" data-n="${esc(s.n)}">${inBook(c,s)?'Take it out of the spellbook':'Put it in the spellbook'}</button></div>`;
 if(isIn&&!c.ex&&s.l&&!c.sub&&c.lv>=3){const w=(c.alw||[]).includes(s.n);if(w||!alwaysPrepared(c).includes(s.n))h+=`<div class="act"><button data-a="alwt">${w?'Stop always preparing it':`Always prepared, from ${esc(c.subn||'my subclass')}`}</button></div>`}
 if(isIn&&APP)h+=`<div class="act"><button data-a="${isHid(spKey(c,s))?'unhide':'hide'}" data-k="${esc(spKey(c,s))}" data-n="${esc(s.n)}">${isHid(spKey(c,s))?'Show on the Spells tab again':'Hide from the Spells tab'}</button></div>`;
 {const to=palFor(s.n);if(to&&isIn)h+=`<div class="act"><button data-a="padd" ${to} data-l="${ch().con.find(x=>x.n===s.n)?.lv||(opts.find(x=>x.src+x.lv===v.lvl[c.id+s.n])||defaultOption(c,opts))?.lv||s.l}">Add what it brings to Track</button></div>`}
 h+=bookP(s.bk);if(s.own)h+=`<div class="act">${isBlank(s)?`${APP?'<button class="go" data-a="shot">Add from a screenshot</button>'+clipBtn():''}<button${APP?'':' class="go"'} data-a="pasteFor">Paste its description</button>`:''}<button data-a="edit">Edit this spell</button>${srdOf(s.n)?'<button data-a="unedit">Go back to the free rules version</button>':'<button data-a="del">Delete for every character</button>'}</div>${srdOf(s.n)?`<p><small>You changed this spell. Your version is used everywhere.${s.nm?` Its name in the free rules is ${esc(s.n)}.`:''}</small></p>`:''}`;else h+='<div class="act"><button data-a="edit">Edit this spell</button></div>';
 return h}
// Casting time, in the four groups that matter at the table. A spell with two casting times is in both.
const TIMES=[['a','Action'],['b','Bonus'],['r','Reaction'],['l','Longer']],TNAME={a:'action',b:'bonus action',r:'reaction',l:'longer casting time'};
const timeOf=s=>{const t=String(s.t||'').trim().toLowerCase(),o=/^(1 |one )?bonus/.test(t)?'b':/^(1 |one )?reaction/.test(t)?'r':/^(1 |one )?(magic )?action/.test(t)?'a':'';return o+(o!=='b'&&o!=='r'&&/minute|hour/.test(t)?'l':'')};
// The filter for spells without text is offered, and counts, only while there are some.
const bareF=()=>[...ready(),...bookRites()].some(x=>noText(x.s)),bareP=v=>{const{c,lv,bk}=chooseState(v);return!!c&&lv.some(l=>choices(c,l,bk).some(noText))};
const ndBar=(k,on)=>`<div class="seg kb"><button data-a="tf" data-k="${k}" data-v="d" aria-pressed="${on}">Needs description</button></div>`;
// A spell that does more from a higher slot says so, in its own part or in its text. Cantrips grow with the character instead.
const canUp=s=>s.l>0&&(/[a-z0-9]/i.test((s.up||'').replace(/<[^>]*>/g,''))||/Using a Higher-Level Spell Slot|At Higher Levels/i.test(s.x||''));
const inTime=(s,f,k,rit,nd,up)=>(!up||canUp(s))&&(!nd||noText(s))&&(!f||[...f].some(x=>timeOf(s).includes(x)))&&(!k||!!s.con===(k==='y'))&&(!rit||!!s.rit);
// Concentration: tap one to use it, tap it again to see both kinds.
const conBar=(k,f,rit,up)=>`<div class="seg kb" role="group" aria-label="${rit===undefined?'Concentration':'Concentration, rituals and higher slots'}">${[['y','Concentration'],['n','No concentration']].map(([x,t])=>`<button data-a="tf" data-k="${k}" data-v="${x}" aria-pressed="${f===x}">${x==='y'?'<i class="tg c" aria-hidden="true">C</i> ':''}${t}</button>`).join('')}${rit===undefined?'':`<button data-a="tf" data-k="${k}r" data-v="r" aria-pressed="${rit==='r'}"><i class="tg r" aria-hidden="true">R</i> Ritual</button>`}${up===undefined?'':`<button data-a="tf" data-k="${k}u" data-v="u" aria-pressed="${!!up}">Upcastable</button>`}</div>`;
const hasWhat=(f,k,rit,nd,q,src,up)=>[q?.trim()?`matches “${esc(q.trim())}”`:'',src?.length?`comes from ${src.map(c=>esc(nameOf(c))).join(' or ')}`:'',f?`has ${[...f].map(x=>(x==='a'?'an ':'a ')+TNAME[x]).join(' or ')}`:'',k?(k==='y'?'needs concentration':'works without concentration'):'',rit?'is a ritual':'',up?'improves with a higher slot':'',nd?'needs a description':''].filter(Boolean).join(', ').replace(/, ([^,]*)$/,' and $1');
const timeBar=(k,f)=>`<div class="seg tb" role="group" aria-label="Casting time">${[['','Any'],...TIMES].map(([x,t])=>`<button data-a="tf" data-k="${k}" data-v="${x}" aria-pressed="${x?(f||'').includes(x):!f}">${t}</button>`).join('')}</div>`;
// A search by name. Every word has to be in it.
// Searching ignores accents, capitals and the kind of apostrophe.
const bareT=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘]/g,"'");
const wordsOf=q=>bareT(q).split(/[\s,]+/).filter(Boolean),named=(s,W)=>{const n=W.length?bareT(dn(s)+' '+s.n):'';return W.every(w=>n.includes(w))};
const spSrc=()=>{const m=new Map();for(const{c}of[...ready(),...bookRites()])m.set(c.id,c);return[...m.values()]},srcOn=v=>{const A=spSrc(),B=A.filter(c=>(v.fc||[]).includes(c.id));return A.length>1?B:[]};
// What Spells lists with the filters that are on, and those filters in words.
function spHits(v){const nd=!!v.kfd&&bareF(),W=wordsOf(v.qs),C=srcOn(v),ok=(x,f)=>inTime(x.s,f,v.kf,v.kfr,nd,v.kfu)&&named(x.s,W)&&(!C.length||C.some(c=>c.id===x.c.id));
 return{L:ready().filter(x=>ok(x,v.tf)),rites:!v.tf||v.tf.includes('l')?bookRites().filter(x=>ok(x,'')):[],on:hasWhat(v.tf,v.kf,v.kfr,nd,v.qs,C,v.kfu)}}
// A magic item or feature that holds its own spells has nothing to prepare. It is only listed while one of its spells is switched off, to switch it on again.
const fixedSrc=c=>String(c.id).startsWith('gear:'),choosers=()=>{const P=ch().prep,G=ch().gear;return sources().filter(c=>!c.ex||c.groups.length&&(!fixedSrc(c)||V.m.cc===c.id&&V.m.tab==='choose'||(G.find(g=>'gear:'+g.k===c.id)?.spells||[]).some(n=>!(P[c.id]||[]).includes(n))))};
function chooseState(v){const cs=choosers(),c=cs.find(k=>k.id===v.cc)||cs[0];if(!c)return{};
 const bk=c.id==='wizard'&&!!v.bk1,lv=c.ex?c.groups.flatMap(g=>g.lv):[...(castAs(c).cant(c.lv)&&!bk?[0]:[]),...Array.from({length:maxSpell(c)},(_,i)=>i+1),...arcana(c)];
 // Any number of levels can be shown. Until one is picked, that is the lowest spell level.
 if(fixedSrc(c))return{c,lv,ls:lv,bk,cl:0};const low=Math.min(...(lv.some(x=>x)?lv.filter(x=>x):lv)),had=(v.cls||[]).filter(l=>lv.includes(l)),ls=v.cls&&(had.length||!v.cls.length)?lv.filter(l=>had.includes(l)):[low];
 return{c,lv,ls,bk,cl:ls[0]??low}}
// On a phone, Spells and Prepare share one line with a search box and a Filters button. The filters are in a panel
// that comes up from the bottom, and each one that is on shows as a tag that can be tapped away.
const upFirst=t=>t[0].toUpperCase()+t.slice(1),slim=()=>APP&&!wide,sqBox=(k,v)=>`<label class="sq"><span class="vh">Search spells</span><input type="search" data-fq="${k}" value="${esc(v[k]||'')}" placeholder="Search spells" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">${CLR}</label>`;
const TF=[['a','Action'],['b','Bonus action'],['r','Reaction'],['l','Longer']],lvTxt=l=>l?'Level '+l:'Cantrips';
// Each choice: where it is kept, its value, its words, its mark, and if it is on.
function fltOf(v,tab){const P=tab==='choose',[T,K]=P?['tp','kp']:['tf','kf'],G=[];
 if(!P){const A=spSrc(),on=srcOn(v);if(A.length>1)G.push(['Class or source',A.map(c=>['fc',c.id,nameOf(c),'',on.includes(c)])])}
 G.push(['Casting time',TF.map(([x,t])=>[T,x,t,'',(v[T]||'').includes(x)])],['Concentration',[[K,'y','Concentration','c',v[K]==='y'],[K,'n','No concentration','',v[K]==='n']]]);
 const nd=P?bareP(v):bareF();G.push(['Other',[[K+'r','r','Ritual','r',v[K+'r']==='r'],[K+'u','u','Upcastable','',!!v[K+'u']],...(nd?[[K+'d','d','Needs description','',!!v[K+'d']]]:[])]]);return G}
const fltOn=(v,tab)=>fltOf(v,tab).flatMap(g=>g[1]).filter(o=>o[4]);
// The level buttons. On Prepare they pick what is listed; on Spells, and while searching, they go to that level.
function lvRow(v,tab){if(tab==='choose'){const{c,lv,ls,bk}=chooseState(v),nd=!!v.kpd&&bareP(v),W=wordsOf(v.qp),any=v.tp||v.kp||v.kpr||v.kpu||nd||W.length;if(lv.length<2)return'';
  return`<div class="lvr" data-lvr="1" role="group" aria-label="Spell level">${lv.map(l=>{const no=any&&(W.length||!ls.includes(l))&&!choices(c,l,bk).some(s=>inTime(s,v.tp,v.kp,v.kpr,nd,v.kpu)&&named(s,W));return W.length?`<button data-a="lj" data-v="${l}" ${no?'disabled class="fade"':''} aria-label="Go to ${l?'level '+l:'cantrips'}">${l||'C'}</button>`:`<button data-a="cl" data-v="${l}" aria-pressed="${ls.includes(l)}" ${no?'class="fade"':''} aria-label="${lvTxt(l)}">${l||'C'}</button>`}).join('')}</div>`}
 const A=new Set(ready().map(x=>x.s.l)),H=new Set(spHits(v).L.map(x=>x.s.l)),m=Math.max(...A);if(A.size<2)return'';
 return`<div class="lvr" data-lvr="1" role="group" aria-label="Go to a level">${Array.from({length:m+1},(_,l)=>l).filter(l=>l||A.has(0)).map(l=>`<button data-a="lj" data-v="${l}" ${H.has(l)?'':'disabled class="fade"'} aria-label="Go to ${l?'level '+l:'cantrips'}">${l||'C'}</button>`).join('')}</div>`}
function slimTop(v,tab){const on=fltOn(v,tab);return`<div class="fl1">${sqBox(tab==='choose'?'qp':'qs',v)}<button data-a="fopen" aria-haspopup="dialog" aria-pressed="${!!on.length}">Filters${on.length?' '+on.length:''}</button></div>${lvRow(v,tab)}${on.length?`<div class="ftg">${on.map(([k,x,t])=>`<button data-a="tf" data-k="${k}" data-v="${esc(x)}" aria-label="Remove the filter ${esc(t)}">${esc(t)} <i aria-hidden="true">×</i></button>`).join('')}${on.length>1?'<button class="cl" data-a="fclr">Clear</button>':''}</div>`:''}`}
// The panel. It stays open while filters are tapped, and its button counts what will be listed.
function fltHits(v,tab){if(tab!=='choose'){const h=spHits(v);return h.L.length+h.rites.length}return chHits(v).length}
function fltDraw(){const P=$('fpan'),v=V.m,tab=v.tab;if(!v.fo||!slim()||!/^(spells|choose)$/.test(tab)||v.open||!st.chars.length){v.fo=0;P.hidden=true;P.className='';P.innerHTML='';return}
 const cs=tab==='choose'?choosers():[],c0=cs.length>1&&chooseState(v).c,n=fltHits(v,tab),none=tab==='choose'&&!wordsOf(v.qp).length&&!chooseState(v).ls.length,G=[...(c0?[['Class or source',cs.map(c=>['cc',c.id,nameOf(c),'',c.id===c0.id])]]:[]),...fltOf(v,tab)],ae=P.contains(document.activeElement)&&JSON.stringify(document.activeElement.dataset),B=P.querySelector('.fpb'),y=B?.scrollTop||0;
 P.style.cssText=document.querySelector('main[data-dev=m]').style.cssText;P.className='scr';const was=!P.hidden;P.hidden=false;P.innerHTML=`<div class="fpx" data-fpx="1"></div><section class="fpb" role="dialog" aria-modal="true" aria-label="Filters"><h2>Filters</h2>${G.map(([h,L])=>`<h4>${h}</h4><div class="fop" role="group" aria-label="${h}">${L.map(([k,x,t,m,on])=>`<button data-a="tf" data-k="${k}" data-v="${esc(x)}" aria-pressed="${on}">${m?`<i class="tg ${m}" aria-hidden="true">${m.toUpperCase()}</i> `:''}${esc(t)}</button>`).join('')}</div>`).join('')}<div class="fft"><button data-a="fclr" ${fltOn(v,tab).length?'':'disabled'}>Clear all</button><button class="go" data-a="fshut">${none?'Done':`Show ${n} spell${n===1?'':'s'}`}</button></div></section>`;
 P.querySelector('.fpb').scrollTop=y;P.classList.toggle('still',was);if(ae)[...P.querySelectorAll('button')].find(b=>JSON.stringify(b.dataset)===ae)?.focus({preventScroll:true})}
const fltShut=()=>{if(!V.m.fo)return;V.m.fo=0;fltDraw();document.querySelector('[data-a=fopen]')?.focus({preventScroll:true})};
// Go to a level in the list.
function lvJump(b){const P=b.closest('.pane'),F=P.querySelector('.flow'),h=F.querySelector(`[data-lh="${b.dataset.v}"]`);if(h)F.scrollTop+=h.getBoundingClientRect().top-F.getBoundingClientRect().top}
// Typing in the search box changes only the list and the level buttons, so the keyboard stays.
function spType(t){const el=t.closest('[data-dev]'),v=V[el.dataset.dev],tab=t.dataset.fq==='qp'?'choose':'spells';v[t.dataset.fq]=t.value;const B=el.querySelector('[data-spl]'),F=B.closest('.flow');B.innerHTML=tab==='choose'?vChoose(v):vSpells(v);F.scrollTop=0;
 const r=el.querySelector('[data-lvr]');if(r){const h=lvRow(v,tab);if(h)r.outerHTML=h}}
const cntRow=(c,k,un)=>{const[a,b]=count(c,k),cant=c.ex?c.groups[k].lv.every(l=>!l):k==='cant';return[`<span><b>${a} of ${b}</b> ${c.ex?(cant?'cantrips':'spells')+' chosen':cant?'cantrips':k==='prep'?knows(c)?'spells known':'spells prepared':`level ${k} arcanum chosen`}</span>`,`<button data-a="clear" data-k="${k}" aria-label="Unselect all ${cant?'cantrips':'spells'}" ${a?'':'disabled'}>Unselect all${un?cant?' cantrips':/^\d+$/.test(k)&&!c.ex?` level ${k}`:' spells':''}</button>`]};
const srcPick=(v,c,bk)=>choosers().length>1?`<label>${knows(c)?'Spells known by':bk?'Spellbook of':'Preparing for'}<select data-a="src" aria-label="Preparing for">${choosers().map(x=>`<option value="${esc(x.id)}" ${x.id===c.id?'selected':''}>${esc(nameOf(x))}</option>`).join('')}</select></label>`:'';
const bookSeg=(c,bk)=>c.id==='wizard'?`<div class="seg kb">${[['','Prepare'],['1','Spellbook']].map(([x,l])=>`<button data-a="bkm" data-v="${x}" aria-pressed="${bk===!!x}">${l}</button>`).join('')}</div>`:'';
const kindsOf=(v)=>{const{c,ls,lv}=chooseState(v);return[...new Set((wordsOf(v.qp).length?lv:ls).map(l=>kind(c,{l})))]};
// Phone: what stands above the list on Prepare and scrolls with it, and the Unselect all buttons at its end.
function slimHead(v){const{c,lv,ls,bk}=chooseState(v);if(!c)return'';const K=bk?[]:kindsOf(v),s=srcPick(v,c,bk),all=lv.length>1&&!wordsOf(v.qp).length?`<span class="lan" role="group" aria-label="Levels"><small>Levels</small><button data-a="cls" data-v="all" aria-pressed="${ls.length===lv.length}">All</button><button data-a="cls" data-v="" aria-pressed="${!ls.length}">None</button></span>`:'',L=K.map(k=>cntRow(c,k)[0]),put=s&&!bk?1:0;
 return bookSeg(c,bk)+(put?s:'')+(bk?s+bookCount(c).replace(/<\/div>$/,all+'</div>'):(L.length?L:['<span></span>']).map((x,i)=>`<div class="cnt1">${x}${i?'':all}</div>`).join(''))}
const slimEnd=v=>{const{c,bk}=chooseState(v);return!c||bk?'':`<div class="act unl">${kindsOf(v).map(k=>cntRow(c,k,1)[1]).join('')}</div>`};
const spTop=v=>{const A=spSrc(),on=srcOn(v);return sqBox('qs',v)+(A.length>1?`<div class="seg kb srcs" role="group" aria-label="Class or source">${[['','All'],...A.map(c=>[c.id,nameOf(c)])].map(([x,t])=>`<button data-a="tf" data-k="fc" data-v="${esc(x)}" aria-pressed="${x?on.some(c=>c.id===x):!on.length}">${esc(t)}</button>`).join('')}</div>`:'')+timeBar('tf',v.tf)+conBar('kf',v.kf,v.kfr||'',v.kfu||'')+(bareF()?ndBar('kfd',!!v.kfd):'')};
function vChooseTop(v){const{c,lv,ls,bk}=chooseState(v),nb=bareP(v),nd=nb&&!!v.kpd;if(!c)return'<p>Add a spellcasting class on the Character tab.</p>';
 const kinds=kindsOf(v),W=wordsOf(v.qp);
 return(APP?sqBox('qp',v):'')+srcPick(v,c,bk)+bookSeg(c,bk)+
 `<div class="seg lvs" data-lvs="1">${lv.map(l=>`<button data-a="cl" data-v="${l}" aria-pressed="${ls.includes(l)}" ${(v.tp||v.kp||v.kpr||v.kpu||nd)&&!ls.includes(l)&&!choices(c,l,bk).some(s=>inTime(s,v.tp,v.kp,v.kpr,nd,v.kpu))?'class="fade"':''} aria-label="${lvTxt(l)}">${l||'C'}</button>`).join('')}<span><button data-a="cls" data-v="all" aria-pressed="${ls.length===lv.length}">All</button><button data-a="cls" data-v="" aria-pressed="${!ls.length}">None</button></span></div>${timeBar('tp',v.tp)}${conBar('kp',v.kp,v.kpr||'',v.kpu||'')}${nb?ndBar('kpd',nd):''}
 ${bk?bookCount(c):''}${bk?'':kinds.map(k=>`<div class="cnt1">${cntRow(c,k).join('')}</div>`).join('')}`}
// Everything a source can prepare at one level.
const bookCount=c=>{const n=(c.book||[]).length,m=4+2*c.lv;return`<div class="cnt1"><span><b>${n}</b> ${n===1?'spell':'spells'} in the book<small style="display:block">${n<m?`Level ${c.lv} gives you ${m}, so you can add ${m-n} more.`:`Level ${c.lv} gives you ${m}. Copied spells come on top.`}</small></span></div>`};
function choices(c,l,bk){const al=alwaysPrepared(c),L=l?listsFor(c):[listId(c)];return[...st.lib,...SP].filter(s=>s.l===l&&((c.ex?!!groupFor(c,s):s.c.some(x=>L.includes(x))||ownList(c,s))||al.includes(s.n))&&(bk||!l||c.id!=='wizard'||al.includes(s.n)||inBook(c,s)))}
// With nothing to list, Prepare shows how many are picked at each level, and how many more there is room for.
function prepSum(c){const lv=chooseState({cc:c.id}).lv,al=alwaysPrepared(c),A=al.map(spell).filter(Boolean),P=chosen(c).filter(s=>!al.includes(s.n)),K=[...new Set(lv.map(l=>kind(c,{l})))],w=knows(c)?'known':c.ex?'chosen':'prepared';
 const open=n=>n>0?`<b class="att">${n} open</b>`:n<0?`<b class="bad">${-n} too many</b>`:'<span>none open</span>',more=l=>[A.filter(s=>s.l===l).length,c.id==='wizard'&&l?(c.book||[]).filter(n=>spell(n)?.l===l).length:0],extra=l=>{const[a,b]=more(l);return[a?`${a} always ready`:'',b?`${b} in the book`:''].filter(Boolean).join(', ')};
 return`<section class="psum" aria-label="How many are ${w}"><h2>${esc(nameOf(c))}</h2>${K.map(k=>{const[a,b]=count(c,k),L=lv.filter(l=>kind(c,{l})===k),one=L.length===1,x=one?extra(L[0]):'';return`<div class="ph"><span>${one?L[0]?`Level ${L[0]}${c.id==='warlock'&&!c.ex&&L[0]>5?' arcanum':''}`:'Cantrips':'Spells'}<small>${a} of ${b} ${w}${x?', '+x:''}</small></span>${open(b-a)}</div>${one?'':L.map(l=>{const n=P.filter(s=>s.l===l).length,x=extra(l);return`<div class="pr${n?'':' no'}"><span>${l?'Level '+l:'Cantrips'}${x?`<small>${x}</small>`:''}</span><b>${n}</b></div>`}).join('')}`}).join('')}</section>`}
// What Prepare lists: the picked levels, or every level while searching.
function chHits(v){const{c,ls,lv,bk}=chooseState(v),nd=!!v.kpd&&bareP(v),W=wordsOf(v.qp);return c?(W.length?lv:ls).flatMap(l=>choices(c,l,bk).filter(s=>inTime(s,v.tp,v.kp,v.kpr,nd,v.kpu)&&named(s,W)).sort((x,y)=>dn(x).localeCompare(dn(y)))):[]}
function vChoose(v){const S=slim(),c=chooseState(v).c;return(APP&&c?.id==='druid'&&!wordsOf(v.qp).length?wsCard(ch()):'')+(S?slimHead(v):'')+chList(v)+(S?slimEnd(v):'')}
function chList(v){const{c,lv,bk}=chooseState(v),nd=!!v.kpd&&bareP(v),q=wordsOf(v.qp).length,ls=q?lv:chooseState(v).ls,any=v.tp||v.kp||v.kpr||v.kpu||nd||q,what=hasWhat(v.tp,v.kp,v.kpr,nd,v.qp,null,v.kpu);if(!c)return'';if(!ls.length)return'<p>Pick one or more levels above to see spells.</p>'+prepSum(c);
 const al=alwaysPrepared(c),pick=ch().prep[c.id]||[];
 const all=chHits(v),full=new Map(ls.map(l=>{const[a,b]=count(c,kind(c,{l}));return[l,a>=b]}));let last=-1;
 return all.map(s=>{const h=ls.length>1&&s.l!==last?`<h3 data-lh="${s.l}">${lvTxt(s.l)}</h3>`:'';last=s.l;const A=al.includes(s.n),B=inBook(c,s),on=A||(bk?B:pick.includes(s.n));
  return h+row(v,c,s,`<button class="bx" role="checkbox" aria-checked="${on}" aria-label="${bk?'In the book:':knows(c)?'Know':'Prepare'} ${esc(dn(s))}" data-a="${bk?'book':'pick'}" data-n="${esc(s.n)}" data-c="${esc(c.id)}" ${A||(!bk&&!on&&full.get(s.l))?'disabled':''}><i>${on?'✓':''}</i></button>`,A?{lv:0}:null).replace('</small></span>',`${A?', always ready':bk&&pick.includes(s.n)?', prepared':''}${on&&isHid(spKey(c,s))?', hidden':''}</small></span>`)}).join('')+(!any&&!all.length&&c.id==='wizard'&&!bk?`<p>Your spellbook has no spells at ${ls.length>1?'these levels':'this level'}. Tap Spellbook above to add some.</p>${prepSum(c)}`:'')+(knows(c)&&all.length?'<p><small>Your known spells are always ready to cast, with nothing to prepare. By the rules you can swap one each time you gain a level in this class.</small></p>':'')+(any&&!all.length?`<p>${!q&&lv.some(l=>choices(c,l,bk).some(s=>inTime(s,v.tp,v.kp,v.kpr,nd,v.kpu)))?`No spell at ${ls.length>1?'these levels':'this level'} ${what}. The levels that do are not faded.`:`No spell for ${esc(nameOf(c))} ${what}.`}</p>${prepSum(c)}`:'')+
 (APP?'<p><small>A spell is missing? Tap Home at the top, then look in the Database.</small></p>':`<div class="act"><button data-a="paste">Paste a spell</button><button data-a="add">Type in a spell</button></div>`)}
const ORD=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th'];
const ownHp=c=>c.tk.max||guessHp(c,c.sh.at||c.abil.Constitution?c.abil.Constitution:2),mhSum=c=>c.tk.mh.reduce((t,o)=>t+(o.off?0:o.v),0),maxHp=x=>{const c=ownSelf(x);return Math.max(1,mhSum(c)+stat5(c,'hp',ownHp(c)+(abMod(c,'Constitution')-(c.abil.Constitution||0))*totalLevel(c)).v)},curHp=c=>Math.min(maxHp(c),c.tk.cur??maxHp(c));
// Change what moves the maximum. Current HP goes up with a raise, and is only cut when it no longer fits.
function moveMax(c,f,add=0){const n=curHp(c);f(c.tk);const m=maxHp(c),x=Math.max(n?1:0,Math.min(m,n+add));c.tk.cur=x>=m?null:x;if(x)c.tk.ok=c.tk.bad=0}
const up0=o=>o.off?0:Math.max(0,o.v);
// Spells that raise it. The same spell twice does not add up: the stronger one stays.
const HPFX={Aid:k=>({v:5*Math.max(1,k-1)}),"Heroes' Feast":()=>({v:0,roll:'2d10',stay:1})};
function hpSpell(n,k){n=n.replace(/’/g,"'");if(!Object.hasOwn(HPFX,n))return false;const c=ch(),o={n,sp:1,...HPFX[n](k)},was=c.tk.mh.find(x=>x.n===n&&x.sp);
 if(was&&!was.off&&was.v>o.v&&!o.roll){undo.t+=` The stronger ${nmOf(n)}, ${sg(was.v)}, stays.`;return true}
 if(was)moveMax(c,t=>{t.mh=t.mh.filter(x=>x!==was)});moveMax(c,t=>t.mh.push(o),o.v);undo.t+=o.roll?` Roll ${o.roll} and tap the result under your HP on Track.`:` Your max HP is now ${maxHp(c)}.`;return true}
const mhRow=(o,i)=>{const R=o.roll&&rollOfText(o.roll);return`<div class="slots mh"${APP?` data-h="mh" data-hn="${esc(o.sp?nmOf(o.n):o.n)}" data-l="mhend" data-li="${i}" data-ll="End"`:''}><button class="nmb" data-a="mhedit" data-i="${i}" aria-label="Edit ${esc(o.sp?nmOf(o.n):o.n)}"><b>${esc(o.sp?nmOf(o.n):o.n)}</b><small>${o.v?(o.off?'':sg(o.v)+' max HP')||'Cast on someone else':R?'Not rolled yet':''}${o.stay?', stays after a long rest':''}</small></button>${o.sp&&!R?`<button class="x fx" data-a="mhoff" data-i="${i}" aria-pressed="${!o.off}" aria-label="${esc(o.sp?nmOf(o.n):o.n)}, ${o.off?'on someone else':'on me'}">${o.off?'Not on me':'On me'}</button>`:''}<button class="x" data-a="mhend" data-i="${i}" aria-label="End ${esc(o.sp?nmOf(o.n):o.n)}">End</button></div>${R?`<div class="due"><small>Roll ${esc(o.roll)} for the HP it gives, and tap the result.</small><div>${Array.from({length:R.hi-R.lo+1},(_,n)=>`<button data-a="mhroll" data-i="${i}" data-v="${R.lo+n}" aria-label="Rolled ${R.lo+n}">${R.lo+n}</button>`).join('')}</div></div>`:''}`};
// One tracked thing: up to five boxes, or a count with minus and plus.
const boxes=(n,u,attr,name)=>Array.from({length:n},(_,i)=>`<button ${attr} data-m="${n}" data-i="${i}" aria-pressed="${i<n-u}" aria-label="${esc(name)} ${i+1}, ${i<n-u?'ready':'spent'}">${i<n-u?'':'✕'}</button>`).join('');
function use(name,sub,max,used,kind,key,ed,hk){
 const u=Math.min(max,used||0),k=`data-t="${kind}" data-k="${esc(key)}"`,inner=`<b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}`;
 return `<div class="slots"${hk?swp(hk,name,kind==='own'?key:undefined):''}>${ed?`<button class="nmb" data-a="res" ${k} aria-label="About ${esc(name)}">${inner}</button>`:`<span>${inner}</span>`}${max>5?`<div class="cnt"><button data-a="tstep" ${k} data-m="${max}" data-d="1" aria-label="Spend one ${esc(name)}" ${u<max?'':'disabled'}>Spend</button><b>${max-u}<small>of ${max}</small></b><button data-a="tstep" ${k} data-m="${max}" data-d="-1" aria-label="Restore one ${esc(name)}" ${u?'':'disabled'}>Restore</button></div>`:`<div>${boxes(max,u,`data-a="tuse" ${k}`,name)}</div>`}</div>`}
const ownMax=chargesOf;
// Under a counter with shared charges: what it regains at dawn, and each spell with a button for every number of charges it can take.
const chargeSrc=o=>o.g?extras().find(e=>e.id==='gear:'+o.g):null;
// What a counter regained: a button for each result of its roll. Results that fill it share the last button.
const vDawn=(c,o,i,name)=>{const u=Math.min(o.used||0,ownMax(c,o)),R=regainOf(o.rc),lo=Math.max(1,R?.lo??1),hi=R?.hi??u,B=(n,t)=>`<button data-a="dawn" data-k="${i}" data-v="${n}" aria-label="${esc(o.n)}: regain ${n}${t?' or more':''}">${n}${t?'+':''}</button>`;
 if(!u)return'';if(!name&&(!R||R.all||lo>=u||!R.dice))return o.back&&o.back!=='dawn'?'':`<div class="act"><button data-a="dawn" data-k="${i}" data-v="${R&&!R.all?Math.min(u,lo):u}">${R&&lo<u&&!R.all?`Add ${lo} back`:u>1?`Add all ${u} back`:'Add it back'}</button></div>`;
 return`<div class="due">${name?`<b>${esc(o.n)}</b>, ${chargesLeft(c,o)} of ${ownMax(c,o)} left<br>`:''}<small>${R?`Roll ${esc(o.rc)} for the charges it regains, and tap the result.`:'Tap how many it regains.'}</small><div>${Array.from({length:Math.max(0,Math.min(hi,u-1)-lo+1)},(_,n)=>B(lo+n)).join('')}${hi>=u?B(u,hi>u):''}${name?`<button data-a="nodue" data-k="${i}" aria-label="Skip ${esc(o.n)}">Skip</button>`:''}</div></div>`};
// The rolls a rest or a dawn is waiting for, right under its button.
const vDue=()=>{const c=ch();return c.tk.own.map((o,i)=>o.due&&!isHid('own:'+idOf(o))&&!offTrack(c,o)?vDawn(c,o,i,1):'').join('')};
function vCharges(c,o,i){const left=chargesLeft(c,o),e=chargeSrc(o),off=e?srcOff(e):'';
 return(o.sp?.length?`<div class="chg">${off?`<small class="bad">Its spells need it: ${off}.</small>`:''}${o.sp.map((x,j)=>{const s=spell(x[0]);return`<div><${e&&s&&!off?`button class="nmb" data-a="see" data-n="${esc(s.n)}" data-c="${esc(e.id)}"`:'span'}><b>${esc(nmOf(x[0]))}</b></${e&&s&&!off?'button':'span'}><span class="cb">${Array.from({length:x[2]-x[1]+1},(_,n)=>{const k=x[1]+n,l=s?.l?chargeLv(x,s,k):0;return`<button data-a="chg" data-k="${i}" data-i="${j}" data-v="${k}" aria-label="${esc(nmOf(x[0]))}${l?`, level ${l}`:''}, ${charges(k)}" ${left<k||off?'disabled':''}>${k}</button>`}).join('')}</span></div>`}).join('')}<small>Each number is the charges it spends.</small></div>`:'')}
// Sorcery points: Metamagic, and swapping points and slots. The option texts are from SRD 5.2.
const META=[["Careful Spell", 1, "<p>When you cast a spell that forces other creatures to make a saving throw, you can protect some of those creatures from the spell's full force. To do so, spend 1 Sorcery Point and choose a number of those creatures up to your Charisma modifier (minimum of one creature). A chosen creature automatically succeeds on its saving throw against the spell, and it takes no damage if it would normally take half damage on a successful save.</p>"], ["Distant Spell", 1, "<p>When you cast a spell that has a range of at least 5 feet, you can spend 1 Sorcery Point to double the spell's range. Or when you cast a spell that has a range of Touch, you can spend 1 Sorcery Point to make the spell's range 30 feet.</p>"], ["Empowered Spell", 1, "<p>When you roll damage for a spell, you can spend 1 Sorcery Point to reroll a number of the damage dice up to your Charisma modifier (minimum of one), and you must use the new rolls.</p><p>You can use Empowered Spell even if you've already used a different Metamagic option during the casting of the spell.</p>"], ["Extended Spell", 1, "<p>When you cast a spell that has a duration of 1 minute or longer, you can spend 1 Sorcery Point to double its duration to a maximum duration of 24 hours.</p><p>If the affected spell requires Concentration, you have Advantage on any saving throw you make to maintain that Concentration.</p>"], ["Heightened Spell", 2, "<p>When you cast a spell that forces a creature to make a saving throw, you can spend 2 Sorcery Points to give one target of the spell Disadvantage on saves against the spell.</p>"], ["Quickened Spell", 2, "<p>When you cast a spell that has a casting time of an action, you can spend 2 Sorcery Points to change the casting time to a Bonus Action for this casting. You can't modify a spell in this way if you've already cast a level 1+ spell on the current turn, nor can you cast a level 1+ spell on this turn after modifying a spell in this way.</p>"], ["Seeking Spell", 1, "<p>If you make an attack roll for a spell and miss, you can spend 1 Sorcery Point to reroll the d20, and you must use the new roll.</p><p>You can use Seeking Spell even if you've already used a different Metamagic option during the casting of the spell.</p>"], ["Subtle Spell", 1, "<p>When you cast a spell, you can spend 1 Sorcery Point to cast it without any Verbal, Somatic, or Material components, except Material components that are consumed by the spell or that have a cost specified in the spell.</p>"], ["Transmuted Spell", 1, "<p>When you cast a spell that deals a type of damage from the following list, you can spend 1 Sorcery Point to change that damage type to one of the other listed types: Acid, Cold, Fire, Lightning, Poison, Thunder.</p>"], ["Twinned Spell", 1, "<p>When you cast a spell, such as <i>Charm Person</i>, that can be cast with a higher-level spell slot to target an additional creature, you can spend 1 Sorcery Point to increase the spell's effective level by 1.</p>"]];
const SPT='Sorcery Points',SLOTCOST=[2,3,5,6,7],ptsT=n=>n===1?'1 sorcery point':n+' sorcery points';
const sorc=(c=ch())=>c.classes.find(k=>k.id==='sorcerer'&&k.lv>1),mmMax=k=>k.lv>=17?6:k.lv>=10?4:2;
const spMax=c=>feats5(c).find(f=>f.key===SPT)?.max||0,spUsed=c=>Math.min(spMax(c),c.tk.use[SPT]||0),spLeft=c=>spMax(c)-spUsed(c);
const mmOf=c=>metaL().filter(m=>(sorc(c)?.mm||[]).includes(m[0])),mmOn=(v,n)=>v.mm?.n===n?[...v.mm.L]:[],mmCost=L=>metaL().reduce((a,m)=>a+(L.includes(m[0])?m[1]:0),0);
// Which options can do something for a spell. A spell without its text gets them all.
const MMFIT={Careful:s=>/save/.test(s.a),Heightened:s=>/save/.test(s.a),Seeking:s=>/attack/i.test(s.a),Distant:s=>!/^self/i.test(s.r),Empowered:s=>/\d+d\d+[^.]{0,40}damage/i.test(untag(s.x)),Extended:s=>/minute|hour|day/i.test(s.d),Quickened:s=>timeOf(s).includes('a'),Transmuted:s=>/\b(acid|cold|fire|lightning|poison|thunder)\b[^.]{0,30} damage/i.test(untag(s.x)),Twinned:s=>/additional (creature|target)/i.test(untag(s.up)),Subtle:()=>true};
const mmFor=s=>mmOf(ch()).filter(m=>isBlank(s)||(MMFIT[m[0].split(' ')[0]]||(()=>1))(s));
function vMeta(v,c,s){if(c.gear||!sorc())return'';const L=mmFor(s),on=mmOn(v,s.n),left=spLeft(ch()),sum=mmCost(on);if(!L.length)return'';
 return`<div class="box"><div class="cap" style="margin-top:0">Metamagic, ${ptsT(left)} left</div><div class="seg mmb">${L.map(([n,k])=>`<button data-a="mmt" data-n="${n}" aria-pressed="${on.includes(n)}" ${!on.includes(n)&&k>left?'disabled':''}>${n.replace(' Spell','')}<small>${k}</small></button>`).join('')}</div>${on.map(n=>META.find(m=>m[0]===n)).map(m=>`<div class="srd"><b>${m[0]}</b>${m[2]}</div>`).join('')}${sum>left?`<p class="con">That takes ${sum} points, and you have ${left}.</p>`:on.length?s.l?`<small>Casting above also spends ${ptsT(sum)}.</small>`:`<div class="act"><button class="go" data-a="sp" data-n="${esc(dn(s))} with ${on.join(' and ')}" data-v="${sum}">Cast and spend ${ptsT(sum)}</button></div>`:''}</div>`}
// Under the points on Track.
function vPoints(c){const k=sorc(c);if(!k)return'';const left=spLeft(c),R=mmOf(c).map(m=>[m[0],m[1],'sp']),u=n=>{const f=feats5(c).find(f=>f.key===n);return f?f.max-(c.tk.use[n]||0):0};
 if(k.lv>=7&&u('Innate Sorcery')<=0)R.push(['Innate Sorcery',2,'sp']);
 return`<div class="chg">${R.map(([n,p])=>`<div><button class="nmb" data-a="meta"><b>${n}</b></button><span class="cb"><button data-a="sp" data-n="${n}" data-v="${p}" aria-label="${n}, ${ptsT(p)}" ${left<p?'disabled':''}>${p}</button></span></div>`).join('')}${k.lv>=5&&u('Sorcerous Restoration')>0&&spUsed(c)?`<div><span><b>Sorcerous Restoration</b><small style="display:block">After a short rest</small></span><span class="cb"><button data-a="sprest">+${Math.min(spUsed(c),Math.floor(k.lv/2))}</button></span></div>`:''}${R.length?'<small>Each number is the points it spends.</small>':''}<div class="act" style="display:block"><button data-a="meta">${mmOf(c).length?'Metamagic and spell slots':'Choose Metamagic'}</button></div></div>`}
function vMetaPage(){const c=ch(),k=sorc(),left=spLeft(c),used=spUsed(c),sl=spellSlots(c),p=pact(c),n=mmOf(c).length,max=mmMax(k),S=sl.map((n,i)=>[i+1,Math.max(0,n-c.used[i]),i+1]).filter(x=>sl[x[0]-1]);if(p.n)S.push([p.lv,Math.max(0,p.n-c.pactUsed),'p']);
 return`<h2>Sorcery points</h2><p><b>${left} of ${spMax(c)}</b> left</p><h3>Turn a slot into points</h3>${used?S.map(([l,q,d])=>`<div class="slots"><span><b>${d==='p'?'Pact level':'Level'} ${l}</b><small>${q} left</small></span><button class="x" data-a="toPts" data-v="${d}" ${q?'':'disabled'} aria-label="Level ${l} slot into ${ptsT(Math.min(l,used))}">+${ptsT(Math.min(l,used)).replace('sorcery ','')}</button></div>`).join(''):'<p>Your points are full.</p>'}
 <h3>Make a slot from points</h3>${SLOTCOST.map((q,i)=>k.lv>=[2,3,5,7,9][i]?`<div class="slots"><span><b>Level ${i+1}</b><small>${Math.max(0,sl[i]-c.used[i])} left</small></span><button class="x" data-a="toSlot" data-v="${i+1}" ${left<q?'disabled':''} aria-label="Make a level ${i+1} slot for ${ptsT(q)}">${q} points</button></div>`:'').join('')}<p><small>A bonus action. Slots you make are gone after a long rest.</small></p>
 <h3>Metamagic <small class="${n>max?'bad':'att'}">${n} of ${max} chosen</small></h3>${metaL().map(m=>{const on=(k.mm||[]).includes(m[0]);return`<div class="row mmr"><button class="bx" role="checkbox" aria-checked="${on}" aria-label="${m[0]}" data-a="mmk" data-n="${m[0]}" ${!on&&n>=max?'disabled':''}><i>${on?'✓':''}</i></button><div class="srd"><p><b>${m[0]}</b>, ${ptsT(m[1])}</p>${m[2]}</div></div>`}).join('')}`}
const HERO={n:'Hero Points',q:'5 + level/2',back:'level'};
const head=(t,a,l)=>`<h3 class="hd"><span>${t}</span><button data-a="${a}">${l}</button></h3>`;
const head2=(t,B)=>`<h3 class="hd"><span>${t}</span><span class="hb">${B.map(([a,l])=>`<button data-a="${a}">${l}</button>`).join('')}</span></h3>`;
// Class features with the player's own changes on top.
const feats5=c=>features(c).map(f=>({...f,key:f.n,...c.tk.ovr?.[f.n]}));
const backOf=o=>o.rc&&o.back==='dawn'?`regains ${o.rc} at dawn`:back(o.back)+(o.one&&o.back==='long'?', one on a short rest':'')+(o.rc&&o.back==='long'?', '+o.rc:'');
const back=b=>b==='all'||b==='short'?'short rest':b===1?'one per short rest':b==='level'?'level up':b==='dawn'?'dawn':b===''?'rests don’t refill it':'long rest';
// Takes back the last digit typed.
const bkspBtn=(a,n)=>`<button class="bksp" data-a="${a}" aria-label="Delete the last digit" ${n?'':'disabled'}><svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-8-8zM13 7l6 6M19 7l-6 6"/></svg></button>`;
// Green above half, yellow above a quarter, red from there on. The colors mean something, so they do not follow the ones picked on Home.
const hpBar=(n,m)=>{const q=m?n/m*100:0;return`<div class="bar1" data-hp="${q>50?'g':q>25?'y':'r'}" aria-hidden="true"><i style="width:${q}%"></i></div>`};
// At 0 hit points: three boxes for each kind of death save, and what the rules say about them.
function vDeath(t){const ok=t.ok||0,bad=t.bad||0,row=(k,l,a,n,s)=>`<div class="dsr"><b>${l}</b><div>${[0,1,2].map(i=>`<button class="ds ${k}" data-a="ds" data-k="${k}" data-i="${i}" aria-pressed="${i<n}" aria-label="${a} ${i+1}, ${i<n?'marked':'empty'}">${i<n?s:''}</button>`).join('')}</div></div>`;
 return`<section class="dsb" aria-label="Death saving throws"><b class="dst">Death saving throws</b>${row('ok','Successes','Death save passed',ok,'✓')}${row('bad','Failures','Death save failed',bad,'✕')}<p>${bad>2?'<b class="bad">Three failures. The character is dead.</b>':ok>2?'<b class="att">Stable.</b> No more saves, unless you take damage.':'<small>Roll a d20 at the start of your turn. 10 or more is a success. A 1 counts as two failures.</small>'}</p>${bad>2||ok>2?'':'<div class="act"><button data-a="ds20">Rolled a 20: back to 1 HP</button></div>'}</section>`}
// Words beside the hit points: Bloodied at half or less, and a maximum that is not the usual one.
const hpTags=(n,m,d)=>{const L=[n<=m/2?['hb','Bloodied']:0,d<0?['hl','Max HP reduced']:d>0?['hm','Max HP increased']:0].filter(Boolean);return L.length?`<span class="hpt">${L.map(([k,t])=>`<i class="tg ${k}">${t}</i>`).join('')}</span>`:''};
function vHealth(v){
 const c=ch(),t=c.tk,m=maxHp(c),n=curHp(c),p=v.pad,names={hurt:'Damage',heal:'Heal',temp:'Temporary',max:'Max HP'},base=m-mhSum(c);
 let h=`<div class="hp"><div class="big"><b>${n}</b><span>of ${m}${t.max?'':' (estimate)'}${mhSum(c)?`<br><small>normally ${base}</small>`:''}${t.tmp?`<br><b class="tmp">+${t.tmp} temporary</b>`:''}${hpTags(n,m,mhSum(c))}</span></div>${hpBar(n,m)}`;
 if(p)h+=`<div class="pad"><output aria-live="polite">${names[p.k]} <b>${p.n||'0'}</b></output><div class="keys">${[1,2,3,4,5,6,7,8,9,0].map(x=>`<button data-a="key" data-v="${x}">${x}</button>`).join('')}</div>${p.k==='max'?'<p><small>Raise also adds to your current HP, as Aid does. Lower takes it off the maximum only.</small></p>':''}<div class="tri3 pk${p.k==='max'?' q4':''}"><button data-a="padx">Cancel</button>${bkspBtn('padb',p.n)}${(p.k==='max'?[['-1','Lower'],['1','Raise']]:[['',names[p.k]]]).map(([d,l])=>p.k==='temp'&&!+p.n&&t.tmp?`<button class="go" data-a="padok" data-d="">Remove ${t.tmp}</button>`:`<button class="go" data-a="padok" data-d="${d}" ${+p.n?'':'disabled'}>${l} ${p.n||''}</button>`).join('')}</div></div>`;
 else h+=`<div class="tri3 q4"><button data-a="pad" data-v="hurt">Damage</button><button data-a="pad" data-v="heal">Heal</button><button data-a="pad" data-v="temp">Temp HP</button><button data-a="pad" data-v="max">Max HP</button></div>`;
 h+=t.mh.map(mhRow).join('');
 if(!n)h+=vDeath(t);
 return h+'</div>'}
function vSlots(){
 const c=ch(),sl=spellSlots(c),p=pact(c);let h='';const g=[];
 if(p.n)g.push([`Pact ${p.lv}`,boxes(p.n,Math.min(c.pactUsed,p.n),'data-a="tog" data-t="p"','Pact slot')]);
 sl.forEach((n,i)=>{if(n)g.push([ORD[i],boxes(n,Math.min(c.used[i],n),`data-a="tog" data-t="${i}"`,`Level ${i+1} slot`)])});
 const w=c.classes.find(k=>k.id==='warlock');if(w)for(const l of arcana(w))g.push([`Arc. ${l}`,`<button data-a="arc" data-v="${l}" aria-pressed="${!c.arcUsed[l]}" aria-label="Level ${l} arcanum, ${c.arcUsed[l]?'spent':'ready'}">${c.arcUsed[l]?'✕':''}</button>`]);
 if(g.length)h+=`<h3>Spell slots</h3><div class="sg">${g.map(([a,b])=>`<div><span>${a}</span><div>${b}</div></div>`).join('')}</div>`;
 return h}
// What a counter does: the feature on the sheet with its name, the one that mentions it, or the item it belongs to.
const ALIAS={'Focus Points':"Monk's Focus",'Sorcery Points':'Font of Magic'},ltr=t=>String(t||'').toLowerCase().replace(/[^a-z]/g,'');
function descOf(c,t,o){const n=o.n.replace(/, (cleric|paladin)$/,''),a=ltr(n),b=ltr(ALIAS[n]),F=c.sh.feat.map((f,i)=>({f,i,n:ltr(f.n)})).filter(x=>x.f.x.trim()),long=L=>L.sort((x,y)=>y.f.x.length-x.f.x.length)[0];
 const hit=long(F.filter(x=>x.n===a||b&&x.n===b))||a.length>5&&long(F.filter(x=>x.n.startsWith(a)))||t==='own'&&a.length>7&&F.filter(x=>ltr(x.f.x).includes(a)).sort((x,y)=>x.f.x.length-y.f.x.length)[0];
 return hit?{n:hit.f.n,x:hit.f.x,i:hit.i}:null}
// What a resource can be spent on: the effects its own free-rules text describes, and every feature of the sheet that is named after it ("Channel Divinity: …") or says you spend it.
function spendOn(c,t,o){const n=o.n.replace(/, (cleric|paladin)$/,''),only=/, (cleric|paladin)$/.exec(o.n)?.[1];if(n.length<4)return Object.assign([],{more:[]});
 const R=new Map,put=(k,x,i)=>{k=k.trim();const a=ltr(k),y=R.get(a);if(!a||a===ltr(n))return;if(!y||x.length>y.x.length&&i!==undefined)R.set(a,{n:k,x,i})},
  q=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/s$/,'s?').replace(/\bDice$/,'(?:Dice|Die)').replace(/^Focus (?=Points)/,'(?:Focus|[Kk]i) ').replace(/^(\(\?:Focus\|\[Kk\]i\) )Points/,'$1[Pp]oints'),says=new RegExp(`(?<!\\b(?:when|whenever|after|once) you |without )\\b(?:(?:expend|spend)(?:ing)?\\b[^.\\n]{0,45}\\b${q}\\b|(?:use|using) (?:your|this class's|(?:a|one) use of your) ${q} to\\b)`,'i');
 if(t==='use')for(const k of c.classes)if(!only||k.id===only)for(const f of CL[k.id]?.f||[])if(f[0]<=k.lv&&(f[1]===n||f[1]===ALIAS[n])){let cur=null;const P=[];
  for(const p of f[2].split('\n\n')){const m=/^([A-Z][A-Za-z'’ -]{2,40})\. (?=\S)/.exec(p);if(m)P.push(cur=[m[1],p.slice(m[0].length)]);else if(cur)cur[1]+='\n\n'+p}
  for(const[a,x]of P)if(n==='Channel Divinity'||says.test(x))put(a,x)}
 c.sh.feat.forEach((f,i)=>{if(isHid('feat:'+idOf(f)))return;if(only&&new RegExp(only==='cleric'?'paladin':'cleric','i').test(f.g||''))return;const x=String(f.x||'').replace(/’/g,"'"),m=f.n.toLowerCase().startsWith(n.toLowerCase()+':')?f.n.slice(n.length+1):'';if(m)put(m,f.x||'',i);else if(ltr(f.n)!==ltr(n)&&ltr(f.n)!==ltr(ALIAS[n])&&says.test(x))put(f.n,f.x,i)});
 // A sheet may list one thing twice, as "Some Form" and "Assume Some Form".
 const L=[...R].filter(([a])=>![...R.keys()].some(b=>b!==a&&a.endsWith(b))).map(([,x])=>{
  // Other features that change this effect ("Whenever you use …") go with it, and so do the dice at this level and the save DC.
  // The DC has no item bonus: these are not spells.
  const w=x.n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,"['’]"),with1=new RegExp(`\\b(?:when|whenever|against|each time)\\b[^.\\n]{0,60}\\b${w}\\b`,'i'),seen=new Set,
   add=x.n.length<5?[]:c.sh.feat.filter(f=>{const a=ltr(f.n);return!isHid('feat:'+idOf(f))&&a!==ltr(x.n)&&a!==ltr(n)&&!R.has(a)&&f.x&&with1.test(f.x)&&!seen.has(a)&&seen.add(a)}),T=x.x+add.map(f=>f.x).join(' '),me=[];
  if(n==='Channel Divinity'){const k=c.classes.find(k=>only?k.id===only:/^(?:cleric|paladin)$/.test(k.id)),st1=/\blevels (\d+ \(\d+d\d+\)[^.]*)/.exec(x.x),g=k&&st1&&[...st1[1].matchAll(/(\d+) \((\d+d\d+)\)/g)].filter(m=>+m[1]<=k.lv).pop(),d0=/\bRoll (\d+d\d+) and add your (\w+) modifier/.exec(x.x);
   if(d0)me.push(`${g?g[2]:d0[1]} ${sg(abMod(c,d0[2]))}`);if(k&&/sav(?:e|ing throw)\b/i.test(T))me.push('save DC '+(8+profBonus(c)+abMod(c,castAs(k).ab)));}
  return{...x,add,me:me.length?'At your level: '+me.join(', '):''}});
 // Everything else that names it changes how it works, such as what happens while a Rage lasts.
 const had=new Set([...R.keys(),...[...R.keys()].map(k=>ltr(n)+k),...L.flatMap(x=>x.add.map(f=>ltr(f.n))),ltr(n),ltr(ALIAS[n])]),names=n==='Rage'?/\bRage\b|\byour rage\b|\braging\b/:new RegExp(`\\b${q}\\b`);
 L.more=c.sh.feat.filter(f=>{const a=ltr(f.n);return f.x&&!isHid('feat:'+idOf(f))&&!had.has(a)&&!(only&&new RegExp(only==='cleric'?'paladin':'cleric','i').test(f.g||''))&&names.test(f.x)&&had.add(a)});
 return L}
// Features that change a spell: they name it, or speak of cantrips, healing spells or its school. Being told that you have the spell does not count.
// A sheet can hold several under one name, each with a line such as "• Name • BOOK": they are looked at one by one.
const piecesOf=f=>{const P=String(f.x||'').split(/^\s*• ([^•\n]{3,60}?) •[^\n]*\n/m);if(P.length<3)return[f];const o=P[0].trim()?[{...f,x:P[0].trim()}]:[];for(let i=1;i<P.length;i+=2)o.push({n:P[i].trim(),g:f.g,x:P[i+1].trim()});return o};
const featsOn=c=>{const H=new Set;return c.sh.feat.filter(f=>!isHid('feat:'+idOf(f))).flatMap(piecesOf).filter(f=>{const k=ltr(f.n);return f.x&&!H.has(k)&&H.add(k)})},reX=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,"['’]"),
 parts=x=>String(x).split(/\n+|(?<=[.!?])\s+/).filter(t=>!/ \| |\brecommended\b|\bas (?:with|if by) the\b|^Level \d+:/.test(t));
function spellBy(k,s){const c=ch(),N=s.n,R=reX(N),one=!/[ '’-]/.test(N),name=new RegExp(one?`\\b(?:cast(?:s|ing)?|by your)(?: the)? ${R}\\b|\\b${R} (?:spell|cantrip)\\b`:`\\b${R}\\b`),long=SP.filter(o=>o.n.length>N.length&&o.n.includes(N)).map(o=>reX(o.n)),cut=long.length?new RegExp(long.join('|'),'g'):null,
  has=/\b(?:always have|you (?:also )?(?:learn|know)|gain)\b/i,cls=Object.keys(CLASSES).filter(x=>x!==(k.id||'').replace(/^.*:/,'')&&CLASSES[x]),other=cls.length?new RegExp(`\\b(?:${cls.join('|')}) (?:cantrip|spell)`,'i'):null,hurts=!s.l&&/save|attack/i.test(s.a||''),heals=/(?<!can't |can’t |cannot )\b(?:regains?|restores?)\b[^.]*Hit Points/i.test(String(s.x||'').replace(/<[^>]*>/g,'')),school=s.s&&new RegExp(`\\b${reX(s.s)} (?:spell|cantrip)`,'i');
 return featsOn(c).filter(f=>{if(ltr(f.n)===ltr(N)||/^(?:Spellcasting|Pact Magic)$/.test(f.n))return false;const P=parts(cut?f.x.replace(cut,'…'):f.x);
  return P.some((t,i)=>N!==s.s&&name.test(t)&&(!has.test(t)||/\bwhen(?:ever)? you cast (?:it|this|the spell)\b|\bits (?:range|damage|duration)\b/i.test(t+' '+(P[i+1]||'')))
   ||!(other&&other.test(t))&&(hurts&&/\bcantrips?\b/i.test(t)&&/\b(?:damage|range|hit|attack rolls?)\b/i.test(t)&&!/\b(?:learn|know (?:one|two|three)|replace|extra cantrip)\b/i.test(t)&&(!/\battack rolls?\b|\byou hit\b/i.test(t)||/attack/i.test(s.a))
   ||heals&&/\bspells?\b/i.test(t)&&/\brestor\w+ (?:additional )?Hit Points|\bregains? additional Hit Points/i.test(t)
   ||school&&school.test(t)&&/\b(?:damage|when(?:ever)? you cast|you can cast (?:one|an?|any))\b/i.test(t)))})}
const spellNotes=(k,s)=>{const L=spellBy(k,s);return L.length?`<h4>What else affects it</h4>${L.map(f=>fold(f.n,f.x)).join('')}`:''};
// Features for attacks with weapons and bare hands. One that builds on another, such as on Sneak Attack, stands with it.
const ATKF=/\b(?:Sneak Attack|Attack action|Unarmed Strikes?|weapon attacks?|(?:with|using) (?:a|an|the|your|that|this) (?:\w+ )?weapons?|Critical Hit)\b|\bwhen(?:ever)? you hit\b|\b(?:attack|damage) rolls? (?:you make|with|using)\b|\byou make an attack roll\b|\bfirst attack roll\b/;
function atkFeats(c){const F=featsOn(c),A=F.filter(f=>parts(f.x).some(t=>ATKF.test(t)&&!/\b(?:hits? you|you(?:'re| are) hit|against you|cantrip|proficien)\b/i.test(t)&&(!/\bspells?\b/i.test(t)||/\b(?:weapons?|Attack action|Unarmed)\b/.test(t)))),in1=new Map;
 for(const f of F)if(!A.includes(f)&&A.some(g=>/ /.test(g.n)&&!/^Extra Attack$/.test(g.n)&&parts(f.x).some(t=>/\b(?:attack|damage|weapon|hit)/i.test(t)&&new RegExp(`\\b${reX(g.n)}\\b`).test(t))))A.push(f);
 for(const f of A){const on=A.filter(g=>g!==f&&g.n.length>3&&!in1.get(g)&&new RegExp(`\\b${reX(g.n)}\\b`).test(f.x)&&!new RegExp(`\\b${reX(f.n)}\\b`).test(g.x))[0];if(on)in1.set(f,on)}
 const root=f=>{for(let n=0;in1.has(f)&&n<9;n++)f=in1.get(f);return f},rg=c.classes.find(k=>k.id==='rogue');
 return A.filter(f=>!in1.has(f)).map(f=>({f,add:A.filter(g=>g!==f&&root(g)===f),me:rg&&f.n==='Sneak Attack'?`At your level: ${Math.ceil(rg.lv/2)}d6`:''}))}
const atkNotes=c=>{const L=atkFeats(c);return L.length?`<h3>Features for attacks</h3>${L.map(({f,add,me})=>fold(f.n,f.x,[me,add.map(g=>g.n).join(', ')].filter(Boolean).join('. ')).replace(/<\/details>$/,()=>add.map(g=>`<h4>${esc(g.n)}</h4>${preT(g.x)}`).join('')+'</details>')).join('')}`:''};
// Recorded results. Settings the player made win over what the feature's text says. v: the results, s: which of them are spent.
const rlKey=(t,o)=>t==='own'?'own:'+idOf(o):'use:'+o.key,usedOf=(c,t,o)=>(t==='own'?o.used:c.tk.use[o.key])||0,maxOf=(c,t,o)=>t==='own'?ownMax(c,o):o.max;
function rlOf(c,t,o){const e=c.tk.rl[rlKey(t,o)];if(e?.off)return null;const R=e&&(e.d||e.c)?e:detectRoll(descOf(c,t,o)?.x);
 return R?{d:R.d,c:R.c,one:R.one,v:e?.v||[],s:e?.v?e.s||[]:R.one?[]:Array(Math.min(99,usedOf(c,t,o))).fill(1)}:null}
const rlFind=(c,k)=>k.startsWith('own:')?['own',c.tk.own.find(o=>rlKey('own',o)===k)]:['use',feats5(c).find(f=>rlKey('use',f)===k)];
function rlEdit(c,k,go){const[t,o]=rlFind(c,k);if(!o)return;const R=rlOf(c,t,o);if(!R)return;const e={...c.tk.rl[k],v:[...R.v],s:[...R.s]};go(e,o,R);c.tk.rl[k]=e;if(!R.one){const n=e.s.slice(0,maxOf(c,t,o)).filter(Boolean).length;if(t==='own')o.used=n;else c.tk.use[o.key]=n}}
// Results are lost on the rest that brings the uses back. Returns whose have to be rolled again.
function rlClear(c,when){const L=[];for(const[t,o]of[...c.tk.own.map(o=>['own',o]),...feats5(c).map(f=>['use',f])]){const b=o.back,on=when==='level'?b==='level':when==='short'?b==='short'||b==='all':when==='dawn'?b==='dawn':b!==''&&b!=='level'&&b!=='dawn';if(!on)continue;const R=rlOf(c,t,o),k=rlKey(t,o);if(!R)continue;if(c.tk.rl[k]){c.tk.rl[k].v=[];c.tk.rl[k].s=[]}if(!isHid(k)&&!(t==='own'&&offTrack(c,o)))L.push(o.n)}return L}
const rlSay=L=>L.length?` Record a new result for ${L.join(' and ')}.`:'';
const rlPick=(v,k,i,R)=>v.rk===k+'|'+i?`<div class="due"><small>${R.c?`Tap the one you got.${/^weal$/i.test(R.c[0])?' Even is Weal, odd is Woe.':''}`:`Roll a d${R.d}, and tap the number.`}</small><div>${(R.c||Array.from({length:R.d},(_,n)=>n+1)).map(x=>`<button data-a="rlset" data-k="${esc(k)}" data-i="${i}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}${R.v[i]!=null?`<button data-a="rlset" data-k="${esc(k)}" data-i="${i}" data-v="">Clear</button>`:''}</div></div>`:'';
const rlRes=(k,i,R,n)=>`<button class="rl" data-a="rlask" data-k="${esc(k)}" data-i="${i}" aria-label="${esc(n)}, ${R.v[i]!=null?`${esc(R.v[i])}, change it`:'not rolled yet, record it'}">${R.v[i]!=null?esc(R.v[i]):'??'}</button>`;
// One row on Track. The boxes hold the recorded results when each use has its own.
function useRow(v,c,t,o,sub,i){const n=maxOf(c,t,o),id=t==='own'?i:o.key,k=rlKey(t,o),R=rlOf(c,t,o),on=v.tab==='res'?[]:spendOn(c,t,o),hk=(t==='own'?'own:'+idOf(o):'use:'+o.key),row=use(o.n,sub=on.length&&on.length<6?`${sub}. ${on.map(x=>x.n).join(', ')}`:sub,n,usedOf(c,t,o),t,id,v.tab==='res'?0:1,v.tab==='res'?'':hk);
 if(!R)return row;
 if(R.one)return row+`<div class="chg"><div><span>${R.v[0]!=null?'Result':'Roll for it, then tap ??'}</span><span class="cb">${rlRes(k,0,R,o.n)}</span></div></div>`+rlPick(v,k,0,R);
 const N=Math.min(20,n),need=Array.from({length:N},(_,i)=>!R.s[i]&&R.v[i]==null).filter(Boolean).length,B=Array.from({length:N},(_,i)=>R.s[i]?`<button data-a="rluse" data-k="${esc(k)}" data-i="${i}" aria-pressed="false" aria-label="${esc(o.n)}${R.v[i]!=null?`, ${esc(R.v[i])}`:''}, spent">✕</button>`:R.v[i]==null?rlRes(k,i,R,o.n):`<button class="rl" data-a="rluse" data-k="${esc(k)}" data-i="${i}" aria-pressed="true" aria-label="${esc(o.n)}, use ${esc(R.v[i])}">${esc(R.v[i])}</button>`).join('');
 return use(o.n,sub+(need?', needs a roll':''),0,0,t,id,v.tab==='res'?0:1,v.tab==='res'?'':hk).replace('<div></div>',`<div class="rls">${B}</div>`)+Array.from({length:N},(_,i)=>rlPick(v,k,i,R)).join('')}
// Text with a part for each choice, as parts: [choice or '', text]. A sheet prints only the omen chosen last, so the other one is written from it.
function omens(x,C){
 const at=new RegExp('^\\W*('+C.map(t=>t.replace(/[^\w ]/g,'.')).join('|')+')\\b(?=\\W*(?:\\(|[.:•]|$))','i'),P=[];let cur=null;
 for(const L of String(x).split('\n')){const m=at.exec(L);if(m){P.push(cur=[C.find(t=>t.toLowerCase()===m[1].toLowerCase())||m[1],L.replace(/^[\s•|*]+|[\s•|*]+$/g,'')]);continue}
  if(cur&&!L.trim()){cur=null;P.push(['','']);continue}if(!cur&&P.at(-1)?.[0]!=='')P.push(['',''] );(cur||P.at(-1))[1]+=(cur||P.at(-1)[1]?'\n':'')+L}
 const has=P.filter(p=>p[0]),w=has[0];
 if(has.length===1&&/^we?oe?a?l?$/i.test(w[0])&&C.some(t=>/^weal$/i.test(t))&&C.some(t=>/^woe$/i.test(t))){const woe=/^woe$/i.test(w[0]),to=C.find(t=>(woe?/^weal$/i:/^woe$/i).test(t)),y=woe?w[1].replace(/subtract (the [a-z ]+?|it) from/i,'add $1 to'):w[1].replace(/\badd (the [a-z ]+?|it) to/i,'subtract $1 from');
  if(y!==w[1]){P.splice(P.indexOf(w)+(woe?0:1),0,[to,y.replace(new RegExp(w[0],'gi'),to).replace(/\((even|odd)\)/gi,(_,e)=>/odd/i.test(e)?'(Even)':'(Odd)')]);for(const p of P)if(!p[0])p[1]=p[1].replace(/( - )(weal|woe)(?=:)/gi,'')}}
 return P.filter(p=>p[0]||p[1].trim()).map(([k,t])=>[k,t.trim()])}
// Both choices show. The recorded one stands out.
const textOf=(x,R)=>{const P=R?.c?omens(x,R.c):[];return P.some(p=>p[0])?P.map(([k,t])=>{if(!k)return`${preT(t,' style="padding-top:8px"')}`;const on=R.v?.[0]===k,[h,...b]=t.split('\n');return`<div class="om" data-om="${esc(k)}" ${on?'data-on="1"':R.v?.[0]!=null&&R.one?'data-off="1"':''}><b>${esc(b.length?h:k)}${on?'<i>Recorded</i>':''}</b>${preT(b.length?b.join('\n'):h)}</div>`}).join(''):`${preT(x,' style="padding-top:8px"')}`};
const featRoll=(c,f)=>{const R=detectRoll(f.x);if(!R?.c)return null;const o=c.tk.own.find(o=>descOf(c,'own',o)?.x===f.x);return o&&rlOf(c,'own',o)||R};
const resOf=(c,q)=>q?.t==='own'?c.tk.own[q.k]:q?.t==='use'?feats5(c).find(f=>f.key===q.k):q?.t==='item'?c.tk.items[q.k]:q?.t==='free'?readyAll().find(r=>freeKey(r.c,r.s)===q.k):null;
// The page behind a name on Track: what it does, then its settings.
function vRes(v){const c=ch(),{t,k}=v.rs,o=resOf(c,v.rs),at=`data-t="${t}" data-k="${esc(k)}"`,ed=l=>`<div class="act"><button data-a="redit" ${at}>${l}</button></div>`;
 if(t==='free'){const s=o.s,key=freeKey(o.c,s);return`<h2>${esc(dn(s))}</h2>${use('Uses',`${nameOf(o.c)}, ${back(freeBack(c,key))}`,freeCasts(c,o.c,s),c.freeUsed[key],'free',key,0)}<div class="srd" style="padding-top:8px">${rich(s.x)}${rich(s.up||'')}</div><div class="act"><button class="go" data-a="see" data-n="${esc(s.n)}" data-c="${esc(o.c.id)}">Open the spell to cast it</button></div>${ed('Edit its uses')}${o.c.id.startsWith('gear:')?`<div class="act"><button data-a="scp" data-t="free" data-i="${esc(key)}">Change to another spell</button></div>`:''}`}
 if(t==='item')return`<h2>${esc(o.n)}</h2><p>You have ${o.q}.</p>${o.x?`${preT(o.x)}`:freeText(o.n)||'<p>There is no text for this yet. Add it with Edit.</p>'}${APP?bringBtn(o):''}${ed('Edit this item')}`;
 const D=descOf(c,t,o),it=t==='own'&&(o.it?itemBy(c,o.it):c.sh.eq.find(e=>likeName(e.n,o.n))),R=rlOf(c,t,o),K=rlKey(t,o),free=!D&&(it?.x?`${preT(it.x)}`:freeText(it?it.n:o.n));
 return`<h2>${esc(o.n)}</h2>${useRow(v,c,t,o,backOf(o),k).replace(`<b>${esc(o.n)}</b>`,'<b>Uses</b>')}${t==='own'&&!rlOf(c,t,o)?vDawn(c,o,k):''}
 ${R&&!R.one?R.v.slice(0,maxOf(c,t,o)).map((x,i)=>x==null?'':`<div class="act"><button data-a="rlask" data-k="${esc(K)}" data-i="${i}">Change the ${esc(x)}</button></div>`).join(''):''}
 ${D?`${ltr(D.n)===ltr(o.n)?'':`<h3>${esc(D.n)}</h3>`}${textOf(D.x,R)}`:free||'<p style="padding-top:8px">Your sheet has no text for this.</p>'}
 ${(L=>(L.length?`<h3>What it can be spent on</h3>${L.map(x=>fold(x.n,x.x,x.me).replace(/<\/details>$/,()=>x.add.map(f=>`<h4>${esc(f.n)}</h4>${preT(f.x)}`).join('')+'</details>')).join('')}`:'')+(L.more.length?`<h3>What else affects it</h3>${L.more.map(f=>fold(f.n,f.x)).join('')}`:''))(spendOn(c,t,o))}
 ${ed('Edit this resource')}${D?`<div class="act"><button data-a="fedit" data-i="${D.i}">Edit the description</button></div>`:free?'':`<div class="act"><button data-a="fnew" data-n="${esc(o.n)}">Write a description</button></div>`}`}
const rlSegs=d=>'<div class="cap">Records what you roll</div>'+segs('rl',[['','No'],['d','A number'],['c','A choice']],d)+(d.rl==='d'?'<div class="cap">Die</div>'+segs('rd',[4,6,8,10,12,20].map(x=>[x,'d'+x]),d):'')+(d.rl==='c'?field(d,'rn','Choices, with commas between them','placeholder="Weal, Woe"'):'')+(d.rl?'<div class="cap">Results</div>'+segs('ro',[['0','One for each use'],['1','One for all uses']],d)+'<p><small>They show as ?? until you record them, and are cleared when the uses come back.</small></p>':'');
const rlDraft=(c,t,o)=>{const R=o&&rlOf(c,t,o);return{rl:R?R.c?'c':'d':'',rd:R?.d||20,rn:(R?.c||[]).join(', '),ro:R?.one?'1':'0'}};
function rlSave(c,t,o,d){const k=rlKey(t,o),e=c.tk.rl[k],R=rlOf(c,t,o);if(!d.rl){if(R)c.tk.rl[k]={off:1};return}
 const C=d.rl==='c'?[...new Set(String(d.rn||'').split(',').map(x=>x.trim().slice(0,30)).filter(Boolean))].slice(0,20):null,n={...(C?{c:C}:{d:+d.rd}),...(d.ro==='1'?{one:1}:{})},same=R&&JSON.stringify([R.d,R.c,!!R.one])===JSON.stringify([n.d,n.c,!!n.one]);if(same&&!(e&&(e.d||e.c)))return;c.tk.rl[k]={...n,...(same?{v:e.v||[],s:e.s||[]}:{})}}
function vUses(v){
 const c=ch(),t=c.tk;let h='';
 const fr=ready().map(({c:k,s})=>({k,s,n:freeCasts(c,k,s)})).filter(x=>x.n),F=feats5(c).filter(f=>!isHid('use:'+f.key));
 const own=t.own.map((o,i)=>isHid('own:'+idOf(o))||offTrack(c,o)?'':useRow(v,c,'own',o,backOf(o),i)+vCharges(c,o,i)).join('');
 const lim=fr.map(({k,s,n})=>use(dn(s),`${nameOf(k)}, ${back(freeBack(c,freeKey(k,s)))}`,n,c.freeUsed[freeKey(k,s)],'free',freeKey(k,s),1,spKey(k,s))).join('')+(hasFeat(c,'Ritual Caster')?use('Quick ritual','Ritual Caster, long rest',1,c.freeUsed.quick,'free','quick'):'');
 h+=head('Resources','cnew','Add')+(F.map(f=>useRow(v,c,'use',f,back(f.back))+(f.key===SPT?vPoints(c):f.key===wsKey?wsRow(v,c):'')).join('')+own+lim||'<p>None yet.</p>')+hidBtn('use','own','lim');
 h+='<h3>Hit dice</h3>'+hitDice(c).map(d=>use(`d${d.die}`,cname(c.classes.find(k=>k.id===d.id)),d.n,t.hd[d.id],'hd',d.id)).join('');
 return h}
// Consumables are grouped by kind: potions, scrolls, ammunition and things to throw, then the rest. By name within a group.
const useKind=o=>{const n=o.n||'',m=itemRec(n)?.m||'',is=(a,b)=>a.test(n)||b.test(m);return isScroll(o)||is(/\bscroll\b/i,/scroll/i)?1:/^oil\b(?! of)/i.test(n)?3:is(/potion|elixir|philter|\boil of\b/i,/^(?:potion|oil)\b/i)?0:is(/ammunition|\barrows?\b|\bbolts?\b|\bbullets?\b|\bneedles?\b|\bdarts?\b|javelin/i,/ammunition/i)?2:3},
 consOf=c=>[...c.tk.items.map((o,i)=>[o,i,'item']),...c.sh.eq.map((o,i)=>[o,i,'eq']).filter(([o])=>o.sc&&!o.gt)].map(r=>[...r,useKind(r[0])]).sort((a,b)=>a[3]-b[3]||a[0].n.localeCompare(b[0].n,'en',{numeric:true,sensitivity:'base'}));
function vThings(v){
 const c=ch(),t=c.tk;let h='';
 if(t.on.length)h+='<h3>Active now</h3>'+t.on.map((o,i)=>`<div class="slots"><span><b>${esc(nmOf(o.n))}</b><small>${esc(o.d)}</small></span><button class="x" data-a="off" data-i="${i}">End</button></div>`).join('');
 const cons=consOf(c).filter(([o,,K])=>!isHid(K+':'+idOf(o)));
 h+=head2('Consumables',[['srdt2',APP?'Add from database':'Add from SRD'],['inew','Add my own']])+(cons.map(([o,i,K,g],j)=>{const s=o.sc&&spell(o.sc),sc=isScroll(o);return`<div class="slots${j&&cons[j-1][3]!==g?' brk':''}"${swp(K+':'+idOf(o),o.n,i)} data-co="${g}"${APP?` data-r="togear" data-rl="Move to gear" data-ri="${K}:${i}"`:''}><button class="nmb" ${sc?`data-a="scopen" data-t="${K}" data-i="${i}"`:`data-a="res" data-t="item" data-k="${i}" aria-label="About ${esc(o.n)}"`}><b>${esc(o.n)}</b>${s?`<small>${esc(scBits(o,s))}</small>`:sc?'<small>No spell chosen yet</small>':''}</button><div class="cnt">${s?`<button data-a="sccast" data-row="1" data-t="${K}" data-i="${i}" aria-label="Cast ${esc(dn(s))} from the scroll" ${o.q?'':'disabled'}>Cast</button>`:`<button data-a="qty" data-t="${K}" data-i="${i}" data-d="-1" aria-label="Use one ${esc(o.n)}" ${o.q?'':'disabled'}>Use</button>`}<b>${o.q}</b><button data-a="qty" data-t="${K}" data-i="${i}" data-d="1" aria-label="Add one ${esc(o.n)}">Add</button></div></div>`}).join('')||'<p>None yet.</p>')+hidBtn('item');
 return h+`<div class="slots"><span><b>Heroic Inspiration</b></span><div><button data-a="insp" aria-pressed="${!!t.insp}" aria-label="Heroic Inspiration"></button></div></div>
 <label style="margin-top:10px">Notes<textarea rows="3" data-note="1">${esc(t.notes)}</textarea></label><p><small>Tap a name to read what it does or change it.${APP?byHow(' Swipe a row '+LEFT,' Use ⋯ on a row to hide or delete it, or to move a consumable to Gear.')+byHow(' Swipe a consumable right to move it to Gear.',''):''}</small></p>`}
const vRest=()=>'<div class="act half rests"><button data-a="short">Short rest</button><button data-a="long">Long rest</button><button data-a="daybreak">Dawn</button></div>'+vDue();
// The rules text of every condition. Each opens on its own, and nothing is tracked.
// Rules to look up, from the SRD. Each group starts folded, and so does everything in it.
// Phones do not show a clear button of their own on a search box, so each has this one. It shows once something is typed.
const CLR='<button type="button" class="clr" data-clr="1" aria-label="Clear the search"><i aria-hidden="true">×</i></button>';
const REFS=[['a','Actions',RULES.ACTIONS,''],['b','Combat basics',RULES.COMBAT,''],['z','Dropping to 0 HP',RULES.ZERO,''],['c','Conditions',COND,''],['p','Weapon properties',RULES.PROPS,''],['m','Weapon masteries',MASTERY,'You can use these only with a feature that unlocks them, such as Weapon Mastery.'],['v','Moving and seeing',RULES.MOVE,'']];
// Search: rules whose name fits come first, then ones that mention every word. "grapple" also finds Grappling and Grappled.
const refFind=q=>{const W=q.toLowerCase().split(/[^a-z0-9+]+/).filter(Boolean),stem=w=>w.length>4?w.replace(/(ing|ies|es|ed|e|s)$/,''):w,A=[],B=[];if(!W.length)return[];
 for(const[k,t,L]of REFS)L.forEach((o,i)=>{const n=o[0].toLowerCase(),x=n+' '+o[1].replace(/<[^>]+>/g,' ').toLowerCase();if(W.every(w=>n.split(/[^a-z0-9]+/).some(m=>m.startsWith(stem(w)))))A.push([k,o,i,t]);else if(W.every(w=>x.includes(stem(w))))B.push([k,o,i,t])});return[...A,...B]};
const refList=(v,one)=>{const q=(v.rq||'').trim();if(q){const L=refFind(q);return`<p role="status"><small>${L.length?L.length===1?'1 rule':L.length+' rules':'No rule here mentions that. Try a shorter word.'}</small></p>`+L.map(([k,o,i,t])=>one(k,o,i,t)).join('')}
 return REFS.map(([k,t,L,p])=>{const on=(v.rf||'').includes(k);return`<div class="rfg"><button class="rfb" data-a="rfold" data-k="${k}" aria-expanded="${on}"><b>${t}</b><span>${L.length} <i aria-hidden="true">${on?'−':'+'}</i></span></button>${on?(p?`<p><small>${p}</small></p>`:'')+L.map((o,i)=>one(k,o,i)).join(''):''}</div>`}).join('')};
const refRow=(k,[n,x],i,t)=>`<details class="cd"><summary><span>${n}${t?`<small>${t}</small>`:''}</span></summary>${x}</details>`,refBtn=v=>(k,[n],i,t)=>`<div class="ft"><button data-a="cnd" data-i="${k+i}" aria-pressed="${v.ci===k+i}"><b>${n}</b>${t?`<small>${t}</small>`:''}</button></div>`;
const vRefs=(v,one)=>`<label class="sq rfq"><span class="vh">Find a rule</span><input type="search" data-rq="1" value="${esc(v.rq||'')}" placeholder="Find a rule" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">${CLR}</label><div data-refs>${refList(v,one)}</div>`;
const vCond=v=>vRefs(v,refRow);
const segs=(k,o,d,f='cset',C='')=>`<div class="seg ${C}" style="margin-bottom:10px">${o.map(([x,t])=>`<button data-a="${f}" data-k="${k}" data-v="${x}" aria-pressed="${String(d[k])===String(x)}">${t}</button>`).join('')}</div>`;
const oops1=v=>v.err?`<p class="con" role="alert">${esc(v.err)}</p>`:'';
const field=(d,k,l,x='')=>`<label>${l}<input data-f="${k}" ${x} value="${esc(d[k]??'')}"></label>`;
const ends=del=>`${del?`<div class="act"><button data-a="edel">${del}</button></div>`:''}`;
// One editor for everything that is a name with a few values.
const BACKSEG=[['short','Short rest'],['long','Long rest'],['dawn','Dawn'],['level','Level up'],['','By hand']];
const chips=(l,L,to)=>`<div class="cap">${l}</div><div class="seg pickn" style="margin-bottom:10px">${L.map(k=>`<button data-a="mto" data-v="${esc(k)}" aria-pressed="${to.includes(k)}">${esc(statName(k))}</button>`).join('')}</div>`;
const YN=[['0','No'],['1','Yes']],ACT=[['','None'],['light','Light armor'],['medium','Medium armor'],['heavy','Heavy armor'],['shield','Shield'],['base','Clothing'],['plus','Other bonus']];
// Did this item come with the imported sheet?
const fromPdf=o=>{const c=ch();try{return!!c.imp&&JSON.parse(c.imp).sh.eq.some(x=>gearId(x)===gearId(o))}catch{return false}};
// Equipped and AC. A definition that the sheet's AC already counts leaves the total alone; anything else moves it.
function putGear(c,d,w,n){const E=c.sh.eq,o=w&&E.includes(w)?w:d.k!==undefined&&d.kind==='eq'?E[d.k]:E[E.length-1];if(!o)return;
 const ra=d.ra===''?undefined:+d.ra,ac=d.act?{t:d.act,v:+d.acv}:undefined,same=(o.ac?.t||'')===d.act&&(!d.act||o.ac.v===ac.v);
 if(ra===undefined)delete o.ra;else o.ra=ra;if(d.w==='1')wear(c,o);else o.w=0;
 if(!same){const a=gearAc(c).v;o.ak=1;if(ac)o.ac=ac;else delete o.ac;if(o.w)wear(c,o);if(d.inc==='1'&&c.sh.acg!==undefined)c.sh.acg+=gearAc(c).v-a}}
// A new item of the player's own goes into the database too, as Homebrew, so every character can pick it.
const KDS=['Wondrous Item','Weapon','Armor','Potion','Ring','Rod','Staff','Wand','Scroll','Adventuring gear'],dbKeep=d=>{const sel=(k,l,L)=>`<label>${l}<select data-f="${k}">${opts([['',L]],d[k]||'')}</select></label>`;return'<div class="cap">Keep it in the database too, as Homebrew</div>'+segs('db',[['1','Yes'],['0','No']],d)+(d.db==='1'?`<div class="half">${sel('kd','Kind',[['','Not set'],...KDS.map(k=>[k,k])])}${sel('rar','Rarity',[['','Not magic'],...RARS.map(k=>[k,k])])}</div><p><small>Then any character can add it with “Add from database”.</small></p>`:'')};
function toDbItem(d){const n=String(d.n||'').trim().slice(0,60),x=String(d.x||'').trim();if(!n)return'';const o=dbm().item.find(o=>sameN(o.n)===sameN(n));if(o){if(o.x||!x)return'';o.x=x;return' Its text is in the database now.'}if(!x&&srdItem(n)||ITEMS.some(o=>sameN(o.n)===sameN(n)))return'';
 const m=[d.kd||(d.act?'Armor':d.to==='item'||!d.rar?'Adventuring gear':'Wondrous Item'),d.rar].filter(Boolean).join(', ')+(d.to==='eq'&&d.ra==='1'?' (Requires Attunement)':'');dbm().item.push(cleanDb({item:[{n,m,x,hb:1,...(d.to==='eq'&&d.act?{ac:{t:d.act,v:+d.acv}}:{})}]}).item[0]);return' It is in the database too.'}
const itemSegs=d=>'<div class="cap">Equipped</div>'+segs('w',[['0','Carried'],['1','Equipped']],d)+'<div class="cap">Requires attunement</div>'+segs('ra',YN,d)+(d.ra==='1'?'<div class="cap">Attuned</div>'+segs('at',YN,d):'')+
 '<div class="cap">Armor class</div>'+segs('act',ACT,d,'cset','pickn')+(d.act?field(d,'acv',/shield|plus/.test(d.act)?'Adds this much AC, with any magic bonus':d.act==='base'?'AC while you wear no armor':'AC of this armor, with any magic bonus','inputmode="numeric"')+
 (d.act==='base'?'<p><small>For clothing that sets your AC when you wear no armor, such as 15 for a Robe of the Archmagi. Your Dexterity is added for you.</small></p>':/light|medium/.test(d.act)?`<p><small>Your Dexterity is added for you${d.act==='medium'?', up to 2':''}.</small></p>`:'')+(ch().imp&&ch().sh.val.ac!==undefined?`<div class="cap">Already part of the AC ${ch().sh.val.ac} on your sheet</div>`+segs('inc',YN,d):''):'');
const onlyWhile=d=>d.it?`<div class="cap">Counts only while ${esc(itemBy(ch(),d.it)?.n||d.it)} is equipped${itemBy(ch(),d.it)?.ra===1?' and attuned':''}</div>`+segs('itk',YN,d):'';
const fillOf=(n,f)=>({n,q:f.ch.max,back:/dawn/.test(f.x)?'dawn':'',rc:f.ch.rc||(/regains? all expended charges daily/.test(f.x)?'all':''),sp:chargeText(f.ch.sp),dc:f.ch.dc||0});
const chargeFill=d=>{const L=d.k===undefined?ch().sh.eq.filter(canTrack).map(o=>o.n):!d.sp&&itemCh({n:d.n||''})?.ch?[d.n]:[];return L.length?`<div class="act">${[...new Set(L)].slice(0,6).map(n=>`<button data-a="cfill" data-n="${esc(n)}">Fill in ${esc(n)} for me</button>`).join('')}</div>`:''};
function vEdit(v){const d=v.draft,K=d.kind,N='inputmode="numeric"';
 const h=t=>`<h2>${t}</h2>${oops1(v)}`;
 if(K==='own'||K==='use'||K==='lim')return h(d.k===undefined?'Add a resource':'Edit this resource')+(K==='lim'?`<p><b>${esc(d.n)}</b>, from ${esc(d.from)}. These are uses without a spell slot.</p>`:K==='use'?`<p>${esc(d.k)}, from your class or species.</p>`:field(d,'n','Name'))+field(d,'q','Number of uses',K==='use'?N:'autocapitalize="off" autocomplete="off"')+(K!=='use'?'<p><small>A number, or a sum such as 5 + level/2 or charisma. Level is your total level, an ability is its modifier, and it rounds down.</small></p>'+(K==='own'&&(d.k===undefined||/hero point/i.test(d.n))?`<div class="act"><button data-a="hero">${d.k===undefined?'Fill in Hero Points for me':'Use 5 + half your level, back on a level up'}</button></div>`:''):'')+(K==='own'?chargeFill(d):'')+'<div class="cap">Comes back on</div>'+segs('back',K==='use'?[['1','One per short rest'],['all','Short rest'],['0','Long rest']]:BACKSEG,d)+(K==='own'?(d.back==='long'||d.back==='dawn'?field(d,'rc','How much comes back',`placeholder="${d.back==='long'?'All of it':'Ask me'}" autocapitalize="off" autocomplete="off"`)+`<p><small>Write a number, a roll such as 1d6 + 4, or all. ${d.back==='long'?'Empty means all.':'Left empty, the app asks how many when more than one is spent.'}</small></p>`:'')+`<label>Spells that share it, one per line<textarea data-f="sp" rows="${Math.max(3,Math.min(12,String(d.sp||'').split('\n').length+1))}" placeholder="Cure Wounds 1-4">${esc(d.sp||'')}</textarea></label><p><small>For a staff or wand. Write the charges after the name. With 1-4, each extra charge casts it one level higher.</small></p>`:'')+(K==='lim'?'':rlSegs(d))+ends(K==='lim'?'Hide this spell and its uses':K==='use'?'Hide this resource':d.k!==undefined&&'Delete this resource')+((K==='use'?ch().tk.ovr:K==='lim'?ch().lim:{})?.[d.k]?`<div class="act"><button data-a="eclear">Go back to ${K==='lim'?'the usual number':'the rules'}</button></div>`:'');
 if(K==='item'||K==='eq'){const W=d.k!==undefined&&(K==='item'?ch().tk.items:ch().sh.eq)[d.k],free=!String(d.x||'').trim()&&freeText(W?.sc&&W.sl!==undefined?scName(W.sl):d.n||''),mine=(APP?`<div class="act"><button data-a="ishot">Read its text from screenshots</button>${clipBtn()}</div>${picNote()}`:'')+`<label>What it does<textarea data-f="x" rows="${Math.min(16,Math.max(5,Math.ceil((d.x||'').length/42)))}">${esc(d.x||'')}</textarea></label>`;
  return h(d.k===undefined?K==='item'?'Add a consumable':'Add an item':'Edit this item')+field(d,'n','Name')+field(d,'q','How many you have',N)+(free||'')+'<div class="cap">Keep it on</div>'+segs('to',[['item','Track, as a consumable'],['eq','Gear']],d)+(d.to==='eq'?itemSegs(d):'')+(free?`<details class="cd"><summary>Write my own text instead</summary>${mine}</details>`:mine)+(APP&&d.k===undefined?dbKeep(d):'')+ends(d.k!==undefined&&'Delete this item')}
 if(K==='bag')return h(d.k===undefined?'Add a container':'Rename this container')+field(d,'n','Name')+(d.k===undefined?'<p><small>Such as Saddlebag, Bag of Holding or Party loot. Containers only sort your gear. Nothing on your sheet changes.</small></p>':'');
 if(K==='mh')return h('Edit this change to max HP')+field(d,'n','What it is from')+segs('up',[['1','Raises it'],['0','Lowers it']],d)+field(d,'q','By how much',N)+'<div class="cap">On a long rest</div>'+segs('stay',[['0','It ends'],['1','It stays']],d)+'<p><small>A lowered maximum returns on a long rest, unless a curse or poison says it does not.</small></p>';
 if(K==='atk')return h(d.k===undefined?'Add an attack':'Edit this attack')+(d.k===undefined&&ch().sh.eq.some(gearAtk)?`<label class="pk">From your gear<select data-dbf="atk"><option value="">Choose a weapon…</option>${ch().sh.eq.map((o,i)=>gearAtk(o)?`<option value="${i}">${esc(o.n)}</option>`:'').join('')}</select></label>`:'')+field(d,'n','Name')+`<div class="half">${field(d,'hit','To hit or DC','placeholder="+5"')}${field(d,'dmg','Damage','placeholder="1d8+3 slashing"')}</div>`+field(d,'x','Notes')+'<p><small>Leave out bonuses you have added to the Bonuses list. They are worked in for you.</small></p>'+ends(d.k!==undefined&&'Delete this attack');
 if(K==='feat')return h(d.k===undefined?'Add a feature':'Edit this feature')+(APP&&d.k===undefined?`<label class="pk">From the database<select data-dbf="feat"><option value="">Choose a feat or option…</option>${opts(mineG(ftList()),d.dbf||'')}</select></label>`:'')+field(d,'n','Name')+(APP?`<div class="act"><button data-a="ishot">Read its text from screenshots</button>${clipBtn()}</div>${picNote()}`:'')+`<label>What it does<textarea data-f="x" rows="8">${esc(d.x)}</textarea></label>`+(APP?faForm(d):'')+ends(d.k!==undefined&&'Delete this feature');
 if(K==='mod')return h(d.k===undefined?'Add a bonus':'Edit this bonus')+field(d,'n','What it is from','placeholder="Boon from the DM"')+segs('op',[['add','Add or subtract'],['set','Set to exactly'],['adv','Advantage'],['dis','Disadvantage']],d,'cset','two')+
  (/adv|dis/.test(d.op)?'':d.op==='add'?`<div class="step"><span>Amount</span><div><button data-a="vstep" data-d="-1" aria-label="Less">−</button><b>${sg(+d.q||0)}</b><button data-a="vstep" data-d="1" aria-label="More">+</button></div></div>`+field(d,'dd','Dice, if you roll for it','placeholder="1d8" autocapitalize="off" autocomplete="off"')+'<p><small>It is shown next to the number, and you roll it yourself. For a penalty, write -1d4.</small></p>':field(d,'q','Exact number',N))+
  (/adv|dis/.test(d.op)?chips('Applies to',Object.keys(ROLLS),d.to)+chips('One save',ABIL.map(x=>'save:'+x),d.to)+chips('One skill',Object.keys(SKILL).map(x=>'skill:'+x),d.to)+'<p><small>For something narrower, such as saves against poison, use Defenses.</small></p>':chips('Applies to',[...new Set([...Object.keys(TARGETS),...d.to.filter(k=>!ROLLS[k]&&!k.startsWith('abil:'))])],d.to)+chips('Ability scores',ABIL.map(a=>'abil:'+a),d.to)+'<p><small>This changes the score, such as 18, and its modifier follows.</small></p>')+(d.op==='add'&&ch().imp?'<div class="cap">Already part of the numbers on your sheet</div>'+segs('inc',[['0','No, add it'],['1','Yes, it is in them']],d):'')+onlyWhile(d)+'<div class="cap">After a long rest</div>'+segs('lr',[['0','Stays on'],['1','Switches off']],d)+ends(d.k!==undefined&&'Delete this bonus');
  if(K==='def')return h(d.k===undefined?'Add a defense':'Edit this defense')+segs('t',Object.entries(DEFS).map(([k,x])=>[k,x[1]]),d,'cset','two')+(/adv|dis/.test(d.t)?'':chips('Damage',HARM,d.to))+chips('Conditions and effects',STATE,d.to)+field(d,'q','Anything else','placeholder="Spells, being knocked prone"')+field(d,'n','What it is from','placeholder="Dwarven Resilience"')+onlyWhile(d)+ends(d.k!==undefined&&'Delete this defense');
  if(K==='scan')return vScan(d,h);
  if(K==='pal')return vPedit(v,h);
  if(K==='sub')return h('Edit this subclass')+(APP?'<div class="act"><button data-a="subshot">Read it from pictures of its page</button>'+clipBtn()+'</div><p><small>A screenshot or photo from the book. It finds the features, their uses and the spells, and shows them to you before anything is saved.</small></p>':'')+field(d,'n','Name','placeholder="Forge Domain"')+(canCast(d)?'<div class="cap">This subclass casts spells</div>'+segs('cast',[['','No'],['1','Yes, one-third casting']],d)+(d.cast?'<div class="cap">Picks spells from the list of</div>'+segs('cl',OWNERS.map(k=>[k,cap(k)]),d,'cset','own9')+'<div class="cap">Casts with</div>'+segs('ca',INT_WIS_CHA.map(x=>[x,x]),d)+'<p><small>It gets cantrips, spells and slots like an Eldritch Knight, from level 3.</small></p>':''):'')+(CLASSES[d.id].prep||d.cast||d.own?`<label>Spells it always prepares, one per line<textarea data-f="x" rows="8">${esc(d.x)}</textarea></label><p><small>These are always ready and do not count toward your prepared spells. List only the ones you have at your level.</small></p>`:'')+'<p><small>Its features go on the Features tab, and anything with limited uses goes on Track.</small></p>'+ends(false);
  if(K==='cls'){const std=OWNPREP[d.ty]?.[d.lv-1],num=(l,k,v)=>`<div class="step"><span>${l}</span><div><button data-a="kstep" data-k="${k}" data-d="-1" aria-label="${l}, less">−</button><b>${v}</b><button data-a="kstep" data-k="${k}" data-d="1" aria-label="${l}, more">+</button></div></div>`;
   return h(d.n?'Edit this class':'Set up your own class')+field(d,'n','Name','maxlength="40" placeholder="Blood Hunter"')+'<div class="cap">Hit die</div>'+segs('hd',[6,8,10,12].map(x=>[x,'d'+x]),d)+'<div class="cap">Casts spells</div>'+segs('ty',[['','No'],['full','Fully, like a cleric'],['half','Half, like a paladin'],['third','A third, from level 3']],d,'cset','two')+(d.ty?'<div class="cap">Picks spells from the list of</div>'+segs('cl',[...OWNERS.map(k=>[k,cap(k)]),['','None']],d,'cset','own9')+'<div class="cap">Casts with</div>'+segs('ca',INT_WIS_CHA.map(x=>[x,x]),d)+num('Cantrips','cn',d.cn)+(std?num(`Spells prepared at level ${d.lv}`,'pd',Math.max(1,std+d.pd))+'<p><small>This starts at the usual number for that kind of caster, and moves with your level.</small></p>':'')+`<label>Other spells on its list, one per line<textarea data-f="ml" rows="6">${esc(d.ml)}</textarea></label><p><small>For spells the list above does not have. You still choose which ones to prepare.</small></p>`:'')+'<p><small>Its features go on the Features tab, and anything with limited uses goes on Track.</small></p>'+ends(false)}
  if(K==='src')return h(d.move?'Move this spell':'Edit this item’s spells')+(d.move?`<p>${esc(d.move)} is under “${esc(d.was)}”.</p>${ch().gear.filter(g=>'gear:'+g.k!==d.id).length?'<div class="cap">Move it to</div>'+segs('dest',[...ch().gear.filter(g=>'gear:'+g.k!==d.id).map(g=>[esc(g.k),esc(g.n)]),['','A new source']],d):''}`:'')+
  (d.dest?'':field(d,'n',d.move?'Name of the new source':'Name','placeholder="Dragon-Touched Focus"')+'<div class="cap">Uses of each spell, without a slot</div>'+segs('uses',[[0,'None'],[1,1],[2,2],[3,3],['w','At will']],d)+'<p><small>To give one spell a different number, tap it on Track.</small></p><div class="cap">Comes back on</div>'+segs('back',BACKSEG,d)+'<div class="cap">Can also use your own slots</div>'+segs('slots',[[0,'No, only this'],[1,'Yes']],d)+'<div class="cap">Casts with</div>'+segs('ab',INT_WIS_CHA.map(x=>[x,x]),d))+ends(!d.move&&'Delete this item and its spells');
 return''}
/* companions: pets and summons. The text of a stat block is read in pals.js */
// Every spell that brings a creature with a stat block of its own: the four kinds in the free rules, and the player's own spells.
const allPals=()=>[...PALS,...st.lib.filter(s=>s.sb&&!PALS.some(o=>o.s===s.n)).flatMap(s=>{const r=sbRead(s.sb);if(!r)return[];const F=sbForms(s.sb,s.x);return[{n:r.n,s:s.n,l:Math.max(1,s.l),con:s.con,own:1,t:r.m.split(',')[0],...(F.length?{vl:'Form',v:F}:{}),b:a=>sbAt(s.sb,F,{...a,...palMe()})}]})],palsOfSpell=n=>allPals().find(o=>o.s===n)||(L=>{const o=L.length===1&&monPal(L[0],n);return o&&!(o.flat&&palNamed(n).length)?o:undefined})(monsOf(n));
// Creatures in the database. One belongs to a spell (s), or to a class (cl), whose level and numbers it then uses.
const monsOf=n=>{const s=spell(n),N=[n,s?.nm].filter(Boolean);return dbm().mon.filter(o=>o.s?.some(x=>N.some(y=>sameN(x)===sameN(y))))};
const clsOf=(w,c=ch())=>c.classes.find(k=>sameN(cname(k))===sameN(w)),palMe=(w,c=ch())=>({lv:w&&clsOf(w,c)?.lv||totalLevel(c),pb:profBonus(c),ab:abilNow(c)});
const monPal=(o,sn='')=>{const r=sbRead(o.x);if(!r)return null;const s=sn?spell(sn):null,F=sbForms(o.x,s?.x||'');return{n:o.n,sn:r.n,s:sn,cl:o.cl||'',ss:o.s||[],l:Math.max(1,s?.l||0),con:s?.con||0,own:1,mon:o,flat:!sbSpell(o.x),t:r.m.split(',')[0],...(F.length?{vl:'Form',v:F}:{}),b:a=>{const p=sbAt(o.x,F,{...a,...palMe(o.cl)});return p.n===o.n?p:{...p,nm:p.n}}}};
const monPals=()=>{const T=new Set(allPals().map(o=>o.n));return dbm().mon.filter(o=>!T.has(o.n)).map(o=>monPal(o,o.s?.length===1&&spell(o.s[0])?spell(o.s[0]).n:'')).filter(Boolean)},palNow=()=>[...allPals(),...monPals()];
// Creatures of the free rules that a spell's own text names, or whose kind it names.
const palNamed=n=>{const t=' '+String(spell(n)?.x||'').replace(/<[^>]*>/g,' ').replace(/[^A-Za-z-]+/g,' ').toLowerCase()+' ',K=['demon','devil'].filter(k=>t.includes(` ${k} `)||t.includes(` ${k}s `));const fam=t.includes(' find familiar ')&&/familiar/i.test(n);return BEASTS.filter(b=>fam&&/Beast/.test(b[1])&&crOf(b[7])==='0'||t.includes(` ${b[0].toLowerCase()} `)||K.some(k=>b[1].toLowerCase().includes(k)))};
// Spells that leave the choice of creature to the player open the page to pick one.
const pickOf=n=>PICKS[n]?1:palsOfSpell(n)?0:monsOf(n).length?1:0;
// The numbers of a class's companion follow the character. Once they were changed by hand, they stay.
function palGrow(c){let y=0;for(const p of palsOf(c)){if(!p.by)continue;const o=dbm().mon.find(o=>o.n===p.by.n),P=o&&monPal(o);if(!P)continue;const r=P.b({...palCaster('',o.cl),q:1,va:p.by.va});if(r.ac===p.ac&&r.hp===p.hp&&r.x===p.x)continue;for(const m of p.M)m.h=m.h===p.hp?r.hp:Math.min(m.h,r.hp);p.ac=r.ac;p.hp=r.hp;p.x=r.x;y=1}return y}
// The stat block on a spell's own page, at the chosen level and with the caster's numbers.
const vSummon=(v,s,lv)=>{const o=palsOfSpell(s.n);if(!o)return'';const va=o.v?.includes(v.sf?.[s.n])?v.sf[s.n]:o.v?.[0],r=o.b({...palCaster(s.n),q:Math.max(o.l,lv||0),va});
 return`<h3>${esc(r.nm||o.n)}</h3>${r.m?`<p><i>${esc(r.m)}</i></p>`:''}${o.v?`<div class="cap">${o.vl}</div><div class="seg" style="margin-bottom:8px">${o.v.map(x=>`<button data-a="sform" data-n="${esc(s.n)}" data-v="${esc(x)}" aria-pressed="${x===va}">${esc(x)}</button>`).join('')}</div>`:''}${palBlock(r)}${o.flat?'':`<p><small>With your numbers, at level ${Math.max(o.l,lv||0)}.</small></p>`}`};
// Casting one puts it on Track. Only a choice of form is asked; a kind with a count or a long list opens the page to add one.
let summon=null;
// ---- Wild Shape: the forms a druid knows (c.ws.k, names) and the one they are in now (c.ws.on) ----
const wsLv=c=>c?.classes.find(k=>k.id==='druid')?.lv||0,wsKey='Wild Shape',crNum=t=>{const[a,b]=String(t).split('/');return b?a/b:+a},SMALLN=['zero','one','two','three','four','five','six'];
// How many, how strong and whether they may fly, from the class table. A circle that changes this says so in its own text, which is read here.
function wsRule(c){const l=wsLv(c);if(l<2)return null;const r={l,n:l>=8?8:l>=4?6:4,cr:l>=8?1:l>=4?.5:.25,fly:l>=8,thp:l,ac:null,cs:'',cn:''};
 for(const f of c.sh.feat){const x=String(f.x||'');if(f.n===wsKey||!/wild shape|beast(?:'|’)s AC|circle forms/i.test(x+f.n))continue;let m;
  if(m=/challenge rating[^.]{0,60}equals? your druid level divided by (\d+)|challenge rating as high as your druid level divided by (\d+)/i.exec(x)){const v=Math.floor(l/(m[1]||m[2]));if(v>r.cr)r.cr=v}if(m=/challenge rating as high as (\d+)/i.exec(x))r.cr=Math.max(r.cr,+m[1]);
  if(m=/your AC equals (\d+) plus your (\w+) modifier/i.exec(x))r.ac=[+m[1],m[2],f.n];if(m=/temporary hit points equal to (\w+) times your druid level/i.exec(x))r.thp=l*(SMALLN.indexOf(m[1].toLowerCase())>0?SMALLN.indexOf(m[1].toLowerCase()):+m[1]||1);
  if(m=/add your (\w+) modifier to your constitution saving throws/i.exec(x)){r.cs=m[1];r.cn=f.n}}
 return r}
const wsAll=()=>{const T=new Set(),L=[];for(const o of dbm().mon)if(!o.cl){const r=sbRead(o.x);if(r&&/\bBeast\b/.test(r.m)&&!/swarm/i.test(r.m+o.n)&&crOf(r.x)&&sbSpell(o.x)===false){T.add(o.n.toLowerCase());L.push({...r,n:o.n,bk:bookOf(o.bk)})}}
 for(const b of BEASTS)if(/\bBeast\b/.test(b[1])&&!/swarm/i.test(b[1]+b[0])&&!T.has(b[0].toLowerCase()))L.push(palRow(b));return L.sort((a,b)=>by(a.n,b.n))};
const wsOk=(R,r)=>crNum(crOf(r.x))<=R.cr&&(R.fly||!/\bfly\b/i.test(r.sp||'')),wsMy=c=>c.ws?.k||[],wsAc=(c,R,r)=>{const a=parseInt(r.ac)||10,b=R.ac?R.ac[0]+(ownSelf(c).abil[R.ac[1]]!==undefined?abMod(ownSelf(c),R.ac[1]):0):0;return Math.max(a,b)};
const wsLeft=c=>{const f=feats5(c).find(f=>f.key===wsKey);return f?Math.max(0,f.max-(c.tk.use[wsKey]||0)):0},wsSub=(c,R,r)=>`CR ${crOf(r.x)}, AC ${wsAc(c,R,r)}, ${r.sp}`,crTxt=n=>({.125:'1/8',.25:'1/4',.5:'1/2'}[n]||String(n));
// Prepare: what is chosen, and the way to the list.
function wsCard(c){const R=wsRule(c);if(!R)return'';const K=wsMy(c),n=K.length;return`<div class="box wsc"><h3>Wild Shape forms <small class="${n>R.n?'bad':'att'}">${n} of ${R.n} chosen</small></h3>${n?`<p>${K.map(esc).join(', ')}</p>`:''}<div class="act">${btn(n?'Change forms':'Choose forms',()=>wsGo(),n<R.n?'go':'')}</div></div>`}
const wsGo=()=>{V.m.dq='';V.m.wcr='';V.m.wn='';go('wsp',{dk:null,de:null,top:1})};
function pgWs(v){const c=ch(),R=wsRule(c);if(!R)return{t:'Wild Shape forms',back:1,h:'<p>Wild Shape starts at Druid level 2.</p>'};
 const K=wsMy(c),all=wsAll(),ok=all.filter(r=>wsOk(R,r)),crs=[...new Set(ok.map(r=>crOf(r.x)))].sort((a,b)=>crNum(a)-crNum(b)),W=String(v.dq||'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),hit=n=>{const N=n.toLowerCase().split(/[^a-z0-9]+/);return W.every(w=>N.some(x=>x.startsWith(w)))};if(v.wcr&&v.wcr!=='*'&&!crs.includes(v.wcr))v.wcr='';
 const has=n=>K.includes(n),gone=K.filter(n=>!ok.some(r=>r.n===n)).map(n=>all.find(r=>r.n===n)||{n,x:''}),L=(v.wcr==='*'?[...ok.filter(r=>has(r.n)),...gone]:[...gone,...ok.filter(r=>!v.wcr||crOf(r.x)===v.wcr)]).filter(r=>hit(r.n)),
  put=n=>()=>{const w=c.ws??={k:[]};w.k=has(n)?K.filter(x=>x!==n):[...K,n]};
 return{t:'Wild Shape forms',back:1,x:`${K.length} of ${R.n}`,top:`<label class="sq"><span class="vh">Search the forms</span><input type="search" data-q="1" value="${esc(v.dq||'')}" placeholder="Search the forms" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">${CLR}</label>${seg([['','All'],['*','Chosen'],...crs.map(x=>[x,'CR '+x])],v.wcr||'',x=>{v.wcr=x},'chips')}`,
  h:`<p>At Druid level ${R.l} you know ${R.n} beasts of up to CR ${crTxt(R.cr)}${R.fly?'':' that cannot fly'}. After a long rest you can swap one.</p><p role="status"><b class="${K.length>R.n?'bad':''}">${K.length} of ${R.n} chosen${K.length?':':''}</b> ${K.map(esc).join(', ')}</p>${BEASTS.length?'':'<p>Loading the creatures…</p>'}
  ${L.map(r=>{const on=has(r.n),op=v.wn===r.n,no=gone.includes(r);return`<div class="row"><button class="bx" role="checkbox" aria-checked="${on}" aria-label="${esc(r.n)}" data-bi="${REG.push(put(r.n))-1}" ${!on&&K.length>=R.n?'disabled':''}><i>${on?'✓':''}</i></button>${btn(`<b>${esc(r.n)}</b><small>${r.x?esc(wsSub(c,R,r)):'Not in the database any more'}${no&&r.x?'. Not allowed at this level':''}${/^(Rat|Riding Horse|Spider|Wolf)$/.test(r.n)?' Suggested by the rules.':''}</small>`,()=>{v.wn=op?'':r.n},'nmb wsn',`aria-expanded="${op}"`)}</div>${op&&r.x?`<div class="eqx srdx"><p><i>${esc(r.m)}</i>${r.bk?`<br><small>${esc(r.bk)}</small>`:''}</p>${palBlock(r)}</div>`:''}`}).join('')||(BEASTS.length?'<p>No form matches.</p>':'')}<p><small>${all.length>ok.length?`The database has ${plur(all.length-ok.length,'more beast')} that your level does not allow. `:''}Import can add beasts from your books.</small></p>`,
  foot:`<div class="act">${btn('Done',pop,'go')}</div>`}}
// Track: under the uses, the forms to change into. While in one, its card comes first.
function wsRow(v,c){const R=wsRule(c);if(!R)return'';const K=wsMy(c),left=wsLeft(c),on=shapeOf(c);
 if(!K.length)return`<div class="act wsa">${btn('Choose your forms',()=>wsGo())}</div>`;
 const all=v.wk?wsAll():[];return`<div class="act wsa"><button data-a="wsk" aria-expanded="${!!v.wk}">${v.wk?'Close':on?'Change to another shape':'Change shape'}</button></div>${v.wk?`<div class="wsl">${K.map(n=>{const r=all.find(r=>r.n===n),op=v.wn===n;return r?`<div class="slots"><button class="nmb" data-a="wso" data-n="${esc(n)}" aria-expanded="${op}"><b>${esc(n)}</b><small>${esc(wsSub(c,R,r))}</small></button><button class="go fx" data-a="wsgo" data-n="${esc(n)}" aria-label="Become ${esc(n)}" ${left?'':'disabled'}>Become</button></div>${op?`<div class="eqx srdx">${palBlock({...r,ac:wsAc(c,R,r)})}</div>`:''}`:''}).join('')}<p><small>${left?`Spends one use and gives you ${R.thp} temporary HP.`:'You have no uses left.'}</small></p></div>`:''}`}
const wsActs=o=>shapeR(o).S.filter(s=>/action/i.test(s.t)).flatMap(s=>s.E.map(e=>`<p>${e.n?`<b>${esc(e.n)}.</b> `:''}${e.P.map(palText).join(' ')}</p>`)).join('');
function wsNow(v,c=ch()){const o=shapeOf(c),l=wsLv(c);if(!o)return'';const h=Math.max(1,Math.floor(l/2)),gear=c.mods.some(m=>m.it&&m.on)||c.sh.eq.some(e=>e.w&&saveItem(e.n));
 return`<div class="box wsc"><div class="slots"><button class="nmb" data-a="wsx" aria-expanded="${!!v.wx}"><b>${esc(o.n)}</b><small>Wild Shape, up to ${h} ${h===1?'hour':'hours'}</small></button><button class="go fx" data-a="wsend">Change back</button></div>${v.wx?palBlock({...o,ac:statOf(c,'ac')}).replace(/<p><b>HP<\/b>[^]*?<\/p>/,''):`<p><b>AC ${statOf(c,'ac')}</b>, ${esc(o.sp)}</p><div class="pb">${wsActs(o)}</div>`}
 <p><small>Your HP, Intelligence, Wisdom and Charisma stay yours.${l>=18?'':' You cannot cast spells, but concentration keeps going.'}</small></p>${gear?`<div class="act"><button data-a="wsgear" aria-pressed="${!!o.g}">${o.g?'Gear still counts in this shape':'Gear does not count in this shape'}</button></div>`:''}</div>`}
function wsEnd(c){const o=shapeOf(c);if(!o)return'';delete c.ws.on;return` You are no longer a ${o.n}.`}
const wsPass={wsk(v){v.wk=!v.wk;v.wn=''},wso(v,d){v.wn=v.wn===d.n?'':d.n},wsx(v){v.wx=!v.wx}};
const wsAct={wsgo(v,d){const c=ch(),R=wsRule(c),r=wsAll().find(r=>r.n===d.n);if(!r||!wsLeft(c))return;mark(`You are a ${r.n} now.`);c.tk.use[wsKey]=(c.tk.use[wsKey]||0)+1;c.ws.on={n:r.n,m:r.m||'',ac:wsAc(c,R,r),sp:r.sp||'',ini:r.ini||'',hp:r.hp,x:r.x,...(R.cs&&c.abil[R.cs]!==undefined?{cs:R.cs,cn:R.cn}:{})};v.wk=false;v.wn='';v.wx=false;undo.t+=giveTemp(R.thp)},
 wsend(v){mark('');undo.t=wsEnd(ch()).trim();v.wx=false},wsgear(){const o=shapeOf(ch());undo=null;if(o.g)delete o.g;else o.g=1}};
// ---- creatures that a magic item brings, read from its text ----
// L: their names, t: how long they stay, w: when it can be used again. Only creatures that are in the free rules or the database.
// Creatures of the older free rules that the newer ones list under another name.
const OLDN=[['Giant Poisonous Snake','Giant Venomous Snake'],['Poisonous Snake','Venomous Snake'],['Quipper','Piranha'],['Veteran','Warrior Veteran']];
const brMemo=new Map();let brN=null,brR=null;
function bringsIn(n,x){const t=plainX(String(x||'').replace(/<\/h\d>/g,'\n')),all=t.split('\n').map(l=>l.trim()).filter(Boolean),mons=dbm().mon.filter(o=>!o.s?.length&&!o.cl).map(o=>o.n),key=BEASTS.length+'|'+mons.join();
 if(brN!==key){brN=key;const have=[...BEASTS.map(b=>b[0]),...mons],was=OLDN.filter(([a,b])=>!have.includes(a)&&have.includes(b)),N=[...new Set([...have,...was.map(x=>x[0])])].sort((a,b)=>b.length-a.length);brR=N.length?new RegExp('\\b('+N.map(reX).join('|')+')s?\\b','gi'):null;brR&&(brR.of=new Map([...N.map(x=>[x.toLowerCase().replace(/’/g,"'"),x]),...was.map(([a,b])=>[a.toLowerCase(),b])]))}
 const R={L:[],t:'',w:''};if(!brR||/\billusor|\billusion of/i.test(t))return R;const put=s=>{for(const m of s.matchAll(brR)){const c=brR.of.get(m[1].toLowerCase());if(c&&!R.L.includes(c))R.L.push(c)}};
 // One kind out of several: only its own paragraphs or rows, such as the one that starts with "Onyx Dog".
 const W=new Set(wordKey(n).split(' ')),head=l=>wordKey(l.split(/[.:|(]/)[0]).split(' ').filter(Boolean),own=all.filter(l=>{const h=head(l);return h.length&&h.length<5&&h.length<W.size&&h.every(w=>W.has(w))&&/[.:|(]/.test(l)}),P=own.length?all.filter((l,i)=>{for(let j=i;j>=0;j--){if(own.includes(all[j]))return true;if(/^[^.|]{3,60}\((?:common|uncommon|rare|very rare|legendary|artifact)\)|\|/i.test(all[j]))return false}return false}):all,rows=P.filter(l=>l.includes('|')),text=P.filter(l=>!l.includes('|')).join('\n');
 for(const s of text.split(/(?<=[.!?])\s+|\n/)){if(/\byou(?:r body)? (?:can |magically )*(?:become|transform|polymorph|turn)\b|\b(?:as if|disguise|attacks? you|hostile to you|looks? like|eyes?|cursed?)\b/i.test(s)&&!/as if you had cast/i.test(s))continue;let m;
  if(m=/\b(?:summon(?:s|ing)?|conjures?|becom(?:e|es|ing)|(?:transform|turn)(?:s|ing|ed)?(?: it| itself| from an? \w+)? into|releases?|to create (?=an? \w+ golem))\b(.*)/i.exec(s))put(m[1]);
  if(m=/^(.*?)\b(?:is summoned|appears? in an unoccupied|takes? its place)\b/i.exec(s))put(m[1]);if(m=/\ballowing (?:the|an?) (.*?) to emerge\b/i.exec(s))put(m[1]);if(/\bstat(?: block|istics)\b/i.test(s)&&/\b(?:uses?|has|have)\b/i.test(s)&&!/\bhead\b/i.test(s))put(s)}
 if(rows.length&&(own.length||/\b(?:becomes?|transforms? into|turns? into|summons?)\b[^.]*\bcreature\b|\bcreature\b[^.]*\bappears\b/i.test(t)))for(const l of rows)put(l.split('|').slice(1).join(' | '));
 if(R.L.length){const q=text||t;R.t=/\bfor up to (\d+ (?:hours?|minutes?|days?))/i.exec(q)?.[1]||/\b(?:after|for) (\d+ (?:hours?|minutes?|days?))/i.exec(q)?.[1]||'';R.w=/can't be (?:used|summoned) again (?:until|for) ([^.,]*?(?:days?|hours?|dawn|rest))\b/i.exec(q)?.[1]||''}return R}
function itemBrings(o){const r=itemRec(o.n),f=itemText(o.n),key=[o.n,o.x,r?.x,BEASTS.length,dbm().mon.length].join('|');if(brMemo.has(key))return brMemo.get(key);if(brMemo.size>600)brMemo.clear();let R={L:[],t:'',w:''};for(const x of[o.x,r?.x,f?.x])if(x&&!R.L.length)R=bringsIn(o.n,x);if(R.L.length>12)R={...R,L:[]};brMemo.set(key,R);return R}
const gearBy=(n,c=ch())=>[...c.sh.eq,...c.tk.items].find(o=>idOf(o)===n||o.n===n)||{n},aN=n=>(/^[AEIOU]/i.test(n)?'an ':'a ')+n,
 bringSay=(o,R=itemBrings(o))=>[R.L.length>3?`One of ${R.L.length} creatures`:R.L.join(', '),R.L.length<4&&R.t&&'up to '+R.t,R.L.length<4&&R.w&&`again after ${R.w.replace(/ have passed$/,'')}`.replace('after the next','at the next')].filter(Boolean).join(', '),
 bringOut=(c,o)=>palsOf(c).some(p=>p.it===idOf(o)),
 // The counter on Track that stands for using the item: one use, and nothing else to spend it on.
 oneUse=(c,o)=>c.tk.own.find(y=>!y.sp?.length&&ownMax(c,y)===1&&itemsOf(c,y).includes(o)&&!offTrack(c,y)&&!isHid('own:'+idOf(y))),
 bringBtn=o=>{const c=ch(),R=itemBrings(o),y=oneUse(c,o),n=`data-n="${esc(idOf(o))}"`,b=(t,x='')=>`<button data-a="bring" style="margin-bottom:6px" ${n} ${x}>${t}</button>`;if(!APP||!R.L.length)return'';
  return bringOut(c,o)?'':o.us?`<button data-a="bused" style="margin-bottom:6px" ${n}>It works again</button>`:y&&y.used?'':R.L.length<4?R.L.map(x=>b(`Use it to summon ${esc(aN(x))}`,`data-v="${esc(x)}"`)).join(''):b('Use it to summon a creature')};
// What using an item brings. One creature goes on Track at once, several open the list to pick from. The change belongs to the use, so Undo takes back both.
function useBrings(v,o,n){const c=ch(),L=itemBrings(o).L;if(!APP||!L.length||bringOut(c,o))return;
 const r=(n||L.length===1)&&palPick({n:n||L[0]});if(r){palNew(c,{...r,k:r.k||'',it:idOf(o)},1);undo.t+=` ${r.n} is on Track.`;v.tab='track';v.sel=null;v.open=false;return}
 palPass.padd(v,{sp:idOf(o)});v.pal.it=idOf(o);v.pfrom='track'}
// On Track: the things carried that can bring a creature, while none of theirs is out.
function vBring(c){if(!APP)return'';const L=c.sh.eq.filter(o=>!isHid('eq:'+idOf(o))&&(!o.ra||o.at)&&itemBrings(o).L.length&&(o.us||!bringOut(c,o))&&!oneUse(c,o));return L.length?`<h3>Summons from your gear</h3>${L.map(o=>`<div class="slots"><span><b>${esc(o.n)}</b><small>${esc(bringSay(o))}</small></span>${itemBrings(o).w||o.us?`<div>${boxes(1,o.us?1:0,`data-a="${o.us?'bused':'bring'}" data-n="${esc(idOf(o))}"`,o.n)}</div>`:`<button class="x" data-a="bring" data-n="${esc(idOf(o))}" aria-label="Use ${esc(o.n)}">Use</button>`}</div>`).join('')}`:''}
const PICKS={'Animate Objects':1,'Find Familiar':1,'Animate Dead':1,'Create Undead':1};
const lasts=n=>{const s=spell(n);return!!s?.d&&!/^inst|dispelled/i.test(s.d)};
function palSummon(n,l,va){const c=ch(),o=palsOfSpell(n),r=o.b({...palCaster(n),q:Math.max(o.l,l),va}),nm=r.nm||o.n,was=palsOf(c).filter(p=>p.s===n||p.n===nm||p.k===nm),own=was.find(p=>p.k===nm)?.n;for(const p of was)palGo(c,p.id);
 if(!undo)mark('');palNew(c,{hd:'',...r,n:own||nm,k:own?nm:r.k||'',s:o.con||lasts(n)?n:''},1);undo.t=`${undo.t} ${own||nm}${va&&!r.nm?` (${va})`:''} is on Track.`.trim()}
function palAsk(){if(!summon||!$('report').hidden||yes)return;const{n,l}=summon,o=palsOfSpell(n);if(pickOf(n)||o?.v){const pick=pickOf(n),nm=o?.n||'';$('report').innerHTML=`<div role="alertdialog" aria-label="${esc(n)}"><h2>${pick?esc(n):'Which '+esc(nm)+'?'}</h2><p>${pick?'Add what it brings to Track?':'It goes on Track, with its own hit points.'}</p>${pick?'<button class="sgo" data-sum="">Pick it</button>':o.v.map(x=>`<button class="sgo" data-sum="${esc(x)}">${esc(x)}</button>`).join('')}<button id="rep-x">Don’t add it</button></div>`;$('report').hidden=false;$('report').querySelector('[data-sum]').focus({preventScroll:true});return}
 summon=null}
function palChosen(va){const{n,l}=summon,v=V.m||Object.values(V)[0];summon=null;$('report').hidden=true;if(pickOf(n)){const o=PALS.find(o=>o.s===n);palPass.padd(v,o?{n:o.n,l}:PICKS[n]?{t:n==='Find Familiar'?'Beast':'Undead'}:{sp:n})}else palSummon(n,l,va);all()}
// Whose numbers a summon uses: the class that has the spell, else the only or first one that casts.
function palCaster(n,w){const r=w&&casters().find(x=>sameN(cname(x))===sameN(w))||readyAll().find(r=>r.s.n===n)?.c||casters()[0]||extras()[0];return r?{...stat(r),m:mod(r)}:{atk:profBonus(ch()),dc:8+profBonus(ch()),m:0}}
const palsOf=c=>c.pals||[],palBy=(id,c=ch())=>palsOf(c).find(p=>p.id===+id),palRow=b=>({n:b[0],m:b[1],ac:b[2],ini:b[3],hp:b[4],hd:b[5],sp:b[6],x:b[7]}),crOf=x=>(/^CR (\S+)/m.exec(x)||[])[1]||'';
const palUp=p=>p.M.filter(o=>o.h>0).length,palBoth=p=>p.M.length>1;
// Words that have a rule on the Reference tab open it.
const PWORD=/\b(Blinded|Charmed|Deafened|Exhaustion|Frightened|Grappled|Incapacitated|Invisible|Paralyzed|Petrified|Poisoned|Prone|Restrained|Stunned|Unconscious|Difficult Terrain|Opportunity Attacks?|Blindsight|Darkvision|Tremorsense|Truesight|(?:Dash|Disengage|Dodge|Hide|Search|Help|Influence|Study)(?= action))\b/g;
const palRule=n=>{for(const g of REFS){const o=g[2].find(o=>o[0]===n||o[0]===n+'s');if(o)return o}};
const palText=t=>esc(t).replace(PWORD,w=>`<button class="rw" data-a="prule" data-n="${w}">${w}</button>`).replace(/\b((?:Melee or Ranged|Melee|Ranged) Attack Roll:|Hit:|Miss:|Hit or Miss:|(?:First |Second |Third )?Failure(?: or Success)?:|Success:|Trigger:|Response(?:&#8212;[^:.]{1,60})?:|(?:Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) Saving Throw:)/g,'<i>$1</i>');
// The stat block itself, laid out like a printed one.
function palBlock(p){const R=palRead(p.x),A=['STR','DEX','CON','INT','WIS','CHA'].filter(a=>R.ab[a]);
 return`<div class="pb"><p><b>AC</b> ${p.ac}</p><p><b>HP</b> ${p.hp}${p.hd?` (${esc(p.hd)})`:''}</p>${p.sp?`<p><b>Speed</b> ${esc(p.sp)}</p>`:''}${p.ini?`<p><b>Initiative</b> ${esc(p.ini)}</p>`:''}
 ${A.length?`<div class="pab">${A.map(a=>{const[s,m,v]=R.ab[a];return`<div><small>${a}</small><b>${s}</b><span>${sg(m)}<small> save ${sg(v)}</small></span></div>`}).join('')}</div>`:''}
 ${R.rows.map(([k,t])=>`<p><b>${esc(k)}</b> ${k==='Skills'||k==='CR'||k==='Languages'?esc(t):palText(t)}</p>`).join('')}
 ${R.S.map(s=>`${s.t?`<h3>${esc(s.t)}</h3>`:''}${s.E.map(e=>`<p>${e.n?`<b>${esc(e.n)}.</b> `:''}${e.P.map(palText).join('</p><p>')}</p>`).join('')}`).join('')}</div>`}
// Track: one card for each kind of creature. Several of the same kind share it, each with its own hit points.
function palPad(v,p){const q=v.pp,w=q.k==='heal'?'Heal':'Damage',n=q.n||'0';return`<div class="pad"><output aria-live="polite">${w}${palBoth(p)?` to number ${q.m+1}`:''} <b>${n}</b></output><div class="keys">${[1,2,3,4,5,6,7,8,9,0].map(x=>`<button data-a="pkey" data-v="${x}">${x}</button>`).join('')}</div><div class="tri3 pk${palBoth(p)?' q4':''}"><button data-a="ppx">Cancel</button>${bkspBtn('ppb',q.n)}${palBoth(p)?`<button data-a="ppok" data-all="1" ${+q.n?'':'disabled'}>To all</button>`:''}<button class="go" data-a="ppok" ${+q.n?'':'disabled'}>${w} ${q.n||''}</button></div></div>`}
function palBody(v,p){const many=palBoth(p),U=palUses(p.x);
 return p.M.map((o,i)=>{const at=`data-p="${p.id}" data-m="${i}"`,w=many?` number ${i+1}`:'',on=v.pp&&v.pp.p===p.id&&v.pp.m===i,cs=v.pc===p.id+'|'+i;
  return`<div class="pm${o.h?'':' out'}"><div class="pl">${many?`<b>${i+1}</b>`:''}${hpBar(o.h,p.hp)}<b>${o.h}<small> of ${p.hp}</small></b></div>
  ${on?palPad(v,p):`<div class="tri3 q3">${o.h?`<button data-a="ppad" ${at} data-k="hurt" aria-label="Damage${w}">Damage</button>`:`<button data-a="pgone" ${at} aria-label="Remove${w}">Remove</button>`}<button data-a="ppad" ${at} data-k="heal" aria-label="Heal${w}">Heal</button><button data-a="pconds" ${at} aria-expanded="${cs}" aria-label="Conditions${w}">Conditions</button></div>`}
  ${cs?`<div class="seg pickn pcs" role="group" aria-label="Conditions">${COND.map(([n])=>`<button data-a="pcond" ${at} data-n="${n}" aria-pressed="${o.c.includes(n)}">${n}</button>`).join('')}</div>`:''}
  ${o.c.length&&!cs?`<p class="pcl">${o.c.map(n=>`<button class="rw" data-a="prule" data-n="${n}">${n}</button>`).join(', ')}</p>`:''}
  ${U.map((u,k)=>`<div class="slots pu"><span>${esc(u.n)}<small>${u.s}</small></span><div>${boxes(u.q,Math.min(u.q,o.u[u.n]||0),`data-a="puse" ${at} data-k="${k}"`,u.n+w)}</div></div>`).join('')}</div>`}).join('')}
const palLine=p=>[p.k&&p.k!==p.n?p.k:p.m.split(',')[0],'AC '+p.ac,palBoth(p)?`${palUp(p)} of ${p.M.length} standing`:p.s?`with ${p.s}`:''].filter(Boolean).join(', ');
const vPals=(v,c=ch())=>(palsOf(c).length?head('Companions','padd','Add')+palsOf(c).map(p=>`<div class="pal"><div class="slots" ${APP?`data-h="pal" data-hn="${esc(p.n)}" data-l="${p.s?'pbye':'pdel'}" data-li="${p.id}" data-ll="${p.s?'Dismiss':'Remove'}"`:''}><button class="nmb" data-a="pal" data-i="${p.id}"><b>${esc(p.n)}</b><small>${esc(palLine(p))}</small></button></div>${palBody(v,p)}</div>`).join(''):'')+vBring(c);
const palAdd=c=>palsOf(c).length?'':'<div class="act"><button data-a="padd">Add a companion</button></div><p><small>A pet, a familiar, a mount or something you summon.</small></p>';
// Its own page. On a tablet the card stays in view beside it, so it is not repeated.
function vPal(v){const p=palBy(v.pi);return`<h2>${esc(p.n)}</h2><p>${p.k&&p.k!==p.n?esc(p.k)+'. ':''}${esc(p.m)}</p>${p.s?`<p><small>Leaves when ${spell(p.s)?.con===0?'':'your concentration on '}${esc(nmOf(p.s))} ends.</small></p>`:''}${p.it?`<p><small>${esc([`From ${gearBy(p.it).n}`,...(R=>[R.t&&'up to '+R.t,R.w&&`the item works again after ${R.w.replace(/ have passed$/,'')}`.replace('after the next','at the next')])(itemBrings(gearBy(p.it)))].filter(Boolean).join(', '))}.</small></p>`:''}${wide?'':`<div class="pal">${palBody(v,p)}</div>`}${palBlock(p)}<div class="act"><button data-a="pedit" data-i="${p.id}">Edit this companion</button><button data-a="${p.s?'pbye':'pdel'}" data-i="${p.id}">${p.s?'Dismiss':'Remove'}</button></div>`}
// Adding one: from the free rules, from pictures, or typed in.
const PKIND=[['','All'],['sp',''],['cls','From your class'],['spell','From a spell'],['Beast','Beasts'],['Undead','Undead'],['Construct','Constructs'],['Celestial','Celestials'],['Fey','Fey'],['Fiend','Fiends'],['Elemental','Elementals'],['Dragon','Dragons'],['x','Others']];
const palFind=(s,t,sp)=>{const W=s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),ok=n=>{const N=n.toLowerCase().split(/[^a-z0-9]+/);return W.every(w=>N.some(x=>x.startsWith(w)))},ty=m=>t==='x'?!/Beast|Undead|Construct|Celestial|Fey|Fiend|Elemental|Dragon/.test(m):m.includes(t);
 
 const mine=o=>!!o.cl&&!!clsOf(o.cl),br=t==='sp'&&!spell(sp)?new Set(itemBrings(gearBy(sp)).L):null,named=br||(t==='sp'?new Set(palNamed(sp).map(b=>b[0])):null),S=br||(t==='sp'?new Set(monsOf(sp).map(o=>o.n)):null),sub=o=>o.cl?`${o.cl} companion, ${o.t}`:o.s?`${nmOf(o.s)}, level ${o.l}${o.l<9?'+':''} spell`:(r=>`${[o.t,crOf(r.x)&&'CR '+crOf(r.x),'AC '+r.ac,r.hp+' HP'].filter(Boolean).join(', ')}`)(o.b({...palCaster(''),q:1,va:o.v?.[0]}));
 return[...palNow().filter(o=>ok([o.n,o.s,o.cl,...(o.ss||[])].join(' '))&&(S?S.has(o.n):t==='cls'?mine(o):!t||(t==='spell'?o.s||o.ss?.length:ty(o.t)))).sort((a,b)=>mine(b)-mine(a)).map(o=>({n:o.n,l:o,sub:sub(o)})),...(t==='spell'||t==='cls'?[]:BEASTS.filter(b=>ok(b[0])&&(named?named.has(b[0]):!t||ty(b[1].split(',')[0]))).map(b=>({n:b[0],b,sub:`${b[1].split(',')[0]}, CR ${crOf(b[7])}, AC ${b[2]}, ${b[4]} HP`})))]};
function palPick(q){if(!q.n)return null;const o=palNow().find(o=>o.n===q.n);if(!o){const b=BEASTS.find(b=>b[0]===q.n);return b?palRow(b):null}
 const l=Math.max(o.l,Math.min(9,q.l||0)),va=o.v?.includes(q.va)?q.va:o.v?.[0],r=o.b({...palCaster(o.s,o.cl),q:l,va});return{hd:'',...r,n:r.nm||o.n,sp:r.sp,o,q:l,va}}
const palTie=q=>q.s!==undefined?q.s:q.sp&&ch().con.some(x=>x.n===q.sp)?q.sp:palNow().find(o=>o.n===q.n&&o.con)?.s||'';
function palOpen(v){const q=v.pal,r=palPick(q),o=r.o,L=[...new Set([...(o?.con?[o.s]:[]),...ch().con.map(x=>x.n)])],step=(l,k,n,a)=>`<div class="step"><span>${l}</span><div><button data-a="pstep" data-k="${k}" data-d="-1" aria-label="${a}, less">−</button><b>${n}</b><button data-a="pstep" data-k="${k}" data-d="1" aria-label="${a}, more">+</button></div></div>`,seg=(l,k,O,at)=>`<div class="cap">${l}</div><div class="seg" style="margin-bottom:8px">${O.map(([x,t])=>`<button data-a="pset" data-k="${k}" data-v="${esc(x)}" aria-pressed="${at===x}">${esc(t)}</button>`).join('')}</div>`;
 return`<div class="eqx srdx"><label>Its name<input data-pf="nm" maxlength="60" value="${esc(q.nm||'')}" placeholder="${esc(r.n)}" autocomplete="off"></label>${o&&!o.flat?step('Spell level','l',r.q,'Spell level'):''}${o?.v?seg(o.vl,'va',o.v.map(x=>[x,x]),r.va):''}${step('How many','q',q.q||1,'How many')}${L.length?seg('It stays until','s',[['','I remove it'],...L.map(n=>[n,nmOf(n)+' ends'])],palTie(q)):''}${palBlock(r)}</div>`}
function palList(v){const q=v.pal,L=palFind(q.f,q.t,q.sp);return`<p class="srdn" role="status"><small>${BEASTS.length?L.length===1?'1 creature':L.length+' creatures':'Loading the creatures…'}</small></p>`+L.map(o=>{const on=q.n===o.n;return`<div class="slots"><button class="nmb" data-a="ppick" data-n="${esc(o.n)}" aria-pressed="${on}"><b>${esc(o.n)}</b><small>${esc(o.sub)}</small></button><span aria-hidden="true" class="tick">${on?'✓':''}</span></div>${on?palOpen(v):''}`}).join('')+(L.length||!BEASTS.length?'':'<p>Nothing matches. Try fewer letters or another kind. A creature that is not in the free rules can come from a screenshot, or be typed in.</p>')}
const vPadd=v=>`${v.pal.n?'':`<div class="act half"><button data-a="pnew">Type one in</button>${APP?'<button data-a="pshot">From screenshots</button>':''}</div>${mouse()?`<div class="act">${clipBtn()}</div>`:''}`}<div data-padl="1">${palList(v)}</div>`,
 palTop=v=>`<label class="sq"><span class="vh">Name of the creature</span><input type="search" data-pq="1" value="${esc(v.pal.f)}" placeholder="Name of the creature" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">${CLR}</label><div class="seg srdk" role="group" aria-label="Kind of creature">${PKIND.filter(([k])=>k==='sp'?v.pal.sp:k==='cls'?dbm().mon.some(o=>o.cl&&clsOf(o.cl)):1).map(([k,t])=>`<button data-a="pkind" data-v="${k}" aria-pressed="${v.pal.t===k}">${t||esc(nmOf(v.pal.sp))}</button>`).join('')}</div>`,
 palFoot=v=>{const r=palPick(v.pal);return`<div class="act half"><button data-a="back">Cancel</button><button class="go" data-a="pput" ${r?'':'disabled'}>${r?`Add ${v.pal.q>1?v.pal.q+' × ':''}${esc(v.pal.nm||r.n)}`:'Add'}</button></div>`};
const vPedit=(v,h)=>{const d=v.draft,N='inputmode="numeric"';return h(d.k===undefined?'Add a companion':'Edit this companion')+(APP?`<div class="act"><button data-a="pshot">Read it from screenshots</button>${clipBtn()}</div>${picNote()}`:'')+field(d,'n','Name')+`<div class="half">${field(d,'hp','Hit points when full',N)}${field(d,'ac','AC',N)}</div>`+field(d,'m','Size and kind','placeholder="Large Beast"')+`<div class="half">${field(d,'sp','Speed','placeholder="30 ft."')}${field(d,'ini','Initiative','placeholder="+2 (12)"')}</div>${field(d,'q','How many',N)}<label>The rest of its stat block<textarea data-f="x" rows="${Math.min(22,Math.max(9,Math.ceil(String(d.x).length/42)))}" placeholder="STR 16 +3 +3&#10;Senses Darkvision 60 ft.&#10;Actions&#10;Bite. Melee Attack Roll: +5…">${esc(d.x)}</textarea></label><p><small>Only a name and hit points are needed. Put each ability score, heading and action on its own line. An action whose name ends in (Recharge 5–6) or (3/Day) gets boxes to tick on Track.</small></p>`};
const palNew=(c,o,q)=>{const p={id:Math.max(0,...palsOf(c).map(p=>p.id))+1,n:o.n,k:o.k||'',m:o.m||'',ac:o.ac,hp:o.hp,hd:o.hd||'',sp:o.sp||'',ini:o.ini||'',x:o.x||'',M:Array.from({length:q},()=>({h:o.hp,c:[],u:{}}))};if(o.s){p.s=o.s;if(c.con.some(x=>x.n===o.s))p.w=1}if(o.by)p.by=o.by;if(o.it)p.it=o.it;(c.pals??=[]).push(p);return p};
const palGo=(c,id)=>{const i=palsOf(c).findIndex(p=>p.id===+id);if(i>=0)c.pals.splice(i,1);if(c.pals&&!c.pals.length)delete c.pals};
const palEdit=p=>({kind:'pal',k:p.id,n:p.n,m:p.m,ac:String(p.ac),hp:String(p.hp),sp:p.sp,ini:p.ini,q:String(p.M.length),x:p.x});
const palFor=n=>{const o=palsOfSpell(n);return!PICKS[n]&&pickOf(n)?`data-sp="${esc(n)}"`:o?`data-n="${esc(o.n)}"`:{'Find Familiar':'data-t="Beast"','Animate Dead':'data-t="Undead"','Create Undead':'data-t="Undead"'}[n]||''};
const palPass={
 async pclip(v){let fin=false;const me=++clipN,R=$('report'),on=()=>me===clipN,t0=setTimeout(async()=>{let p='';try{p=(await navigator.permissions.query({name:'clipboard-read'})).state}catch{}if(!on()||!R.hidden||fin)return;
   // The question is the browser's. Once it has been allowed, a slow clipboard only says that it is being read.
   R.innerHTML=(p==='granted'?'<h2>Getting the picture…</h2>':`<h2>Waiting for your browser</h2><p>It is asking whether this app may see the clipboard. Look near the top of the window. If you choose “Allow on every visit”, it will not ask again.</p><p>${KEYV} works without that.</p>`)+'<button id="rep-x" data-clip="1">Cancel</button>';R.hidden=false},350),end=()=>{fin=true;clearTimeout(t0);if(!on())return false;if(R.querySelector('[data-clip]'))R.hidden=true;return true};try{const F=[];for(const o of await navigator.clipboard.read()){const t=o.types.find(t=>t.startsWith('image/'));if(t)F.push(await o.getType(t))}if(!end())return;if(F.length)addPics(F);else say('There is no picture on the clipboard','<p>Copy a screenshot first. On Windows, Win+Shift+S takes one and copies it.</p>')}catch{if(end())say(`Press ${KEYV} instead`,'<p>The browser did not let the app look at the clipboard. The keys work without that permission.</p>')}},
 pal(v,d){v.pi=+d.i;v.pg['pal'+d.i]=0;v.tab='pal'},
 padd(v,d){v.pfrom=v.tab==='spells'||v.tab==='choose'?v.tab:'track';v.pal={f:'',t:'',q:1,...(d?.sp?{t:'sp',sp:d.sp}:d?.n?{n:d.n,f:d.n,l:+d.l||0}:d?.t?{t:d.t}:{})};v.pg.padd=0;v.tab='padd'},
 sform(v,d){(v.sf??={})[d.n]=d.v},
 prule(v,d){const o=palRule(d.n);if(o)say(o[0],o[1])},
 pkind(v,d){v.pal.t=d.v;v.pal.n=null;v.pg.padd=0},ppick(v,d){const q=v.pal;v.pal={f:q.f,t:q.t,q:1,...(q.sp?{sp:q.sp}:{}),...(q.it?{it:q.it}:{}),n:q.n===d.n?null:d.n}},pset(v,d){v.pal[d.k]=d.v},
 pstep(v,d){const q=v.pal,o=palNow().find(o=>o.n===q.n),n=+d.d;if(d.k==='q')q.q=Math.max(1,Math.min(30,(q.q||1)+n));else q.l=Math.max(o.l,Math.min(9,Math.max(o.l,q.l||0)+n))},
 pnew(v){const f=v.pal?.f||'';edit(v,{kind:'pal',n:f.replace(/^./,x=>x.toUpperCase()),m:'',ac:'',hp:'',sp:'',ini:'',q:'1',x:''});v.ret='track'},
 pedit(v,d){edit(v,palEdit(palBy(d.i)))},pshot(v){if(v.tab!=='edit')palPass.pnew(v);v.shotFor='pal';$('shot').click()},
 ppad(v,d){v.pp={p:+d.p,m:+d.m,k:d.k,n:''};v.pc=null},pkey(v,d){v.pp.n=String(+(v.pp.n+d.v)).slice(0,3)},ppx(v){v.pp=null},ppb(v){v.pp.n=v.pp.n.slice(0,-1)},
 pconds(v,d){const k=d.p+'|'+d.m;v.pc=v.pc===k?null:k;v.pp=null}};
const palAct={
 // Puts the creature of an item on Track, or opens the list when there are several.
 bring(v,d){const c=ch(),o=gearBy(d.n),y=oneUse(c,o);mark(`${o.n} used.`);if(c.tk.items.includes(o))o.q=Math.max(0,o.q-1);else if(y)y.used=1;else if(itemBrings(o).w)o.us=1;useBrings(v,o,d.v)},
 bused(v,d){const o=gearBy(d.n);undo=null;delete o.us},
 pput(v){const c=ch(),q=v.pal,r=palPick(q);if(!r)return;const n=(q.nm||'').trim()||r.n,k=Math.max(1,q.q||1);mark(`${n} added${k>1?`, ${k} of them`:''}.`);palNew(c,{...r,n,k:q.nm&&n!==r.n?r.n:r.k||'',s:palTie(q),...(q.it?{it:q.it}:{}),...(r.o?.mon&&!r.o.s&&sbMine(r.o.mon.x)?{by:{n:r.o.n,...(r.va?{va:r.va}:{})}}:{})},k);v.tab='track'},
 ppok(v,d){const p=palBy(v.pp.p),n=+v.pp.n,k=v.pp.k,L=d.all?p.M:[p.M[v.pp.m]],i=v.pp.m;v.pp=null;const T=k==='heal'?L:L.filter(o=>o.h>0||!d.all);mark('');for(const o of T)o.h=k==='heal'?Math.min(p.hp,o.h+n):Math.max(0,o.h-n);
  const who=d.all?`Every ${p.n}`:p.n+(palBoth(p)?` ${i+1}`:'');undo.t=k==='heal'?`${who} healed ${n}.`:`${who} took ${n}.`;const out=T.filter(o=>!o.h).length;if(k!=='heal'&&out)undo.t+=palBoth(p)?` ${out===1?'One is':out+' are'} at 0.`:' That is 0 hit points.'},
 pcond(v,d){const o=palBy(d.p).M[d.m],i=o.c.indexOf(d.n);undo=null;i<0?o.c.push(d.n):o.c.splice(i,1)},
 puse(v,d){const p=palBy(d.p),o=p.M[d.m],u=palUses(p.x)[d.k],n=Math.min(u.q,o.u[u.n]||0);undo=null;o.u[u.n]=+d.i<u.q-n?n+1:n-1;if(!o.u[u.n])delete o.u[u.n]},
 pgone(v,d){const c=ch(),p=palBy(d.p);if(palBoth(p)){mark(`One ${p.n} removed.`);p.M.splice(d.m,1);v.pp=v.pc=null}else act[p.s?'pbye':'pdel'](v,{i:p.id})},
 pbye(v,d){const p=palBy(d.i);mark(`${p.n} dismissed.`);palGo(ch(),d.i);if(v.tab==='pal')v.tab='track';v.pp=v.pc=null},
 pdel(v,d){const p=palBy(d.i);mark(`${p.n} removed.`);palGo(ch(),d.i);if(v.tab==='pal')v.tab='track';v.pp=v.pc=null}};
function palSave(v){const c=ch(),d=v.draft,bad=x=>{v.err=x;v.pg.edit=0},num=(t,a,b)=>/^\s*\d+\s*$/.test(t)&&+t>=a&&+t<=b,n=String(d.n||'').trim().slice(0,60);undo=null;
 if(!n)return bad('Give it a name.');if(!num(d.hp,1,9999))return bad('Write its hit points as digits.');if(String(d.ac).trim()&&!num(d.ac,1,99))return bad('Write its AC as digits.');if(!num(d.q,1,30))return bad('Write how many as digits, from 1 to 30.');
 const o={n,m:d.m.trim().slice(0,120),ac:+d.ac||10,hp:+d.hp,sp:d.sp.trim().slice(0,200),ini:d.ini.trim().slice(0,40),x:String(d.x||'').trim().slice(0,30000)},q=+d.q,p=d.k!==undefined&&palBy(d.k);
 if(!p){mark(`${n} added.`);palNew(c,o,q);v.tab='track';return}
 mark(`${n} saved.`);for(const x of p.M)x.h=x.h===p.hp?o.hp:Math.min(x.h,o.hp);if(o.hp!==p.hp)p.hd='';if(n!==p.n&&!p.k&&BEASTS.some(b=>b[0]===p.n))p.k=p.n;if(o.hp!==p.hp||o.ac!==p.ac||o.x!==p.x)delete p.by;Object.assign(p,o);if(p.k===p.n)p.k='';
 while(p.M.length<q)p.M.push({h:p.hp,c:[],u:{}});if(p.M.length>q){const drop=p.M.length-q,dead=p.M.filter(x=>!x.h).slice(0,drop);p.M=p.M.filter(x=>!dead.includes(x)).slice(0,q)}v.pp=v.pc=null;v.tab=v.ret}
// A long rest fills living companions up. Either rest brings back what recharges.
function palRest(c,when){const L=[];for(const p of palsOf(c)){const U=palUses(p.x);for(const o of p.M){for(const u of U)if(when==='long'||u.b==='short')delete o.u[u.n];if(when==='long'&&o.h&&o.h<p.hp){o.h=p.hp;if(!L.includes(p.n))L.push(p.n)}}}return L.length?` ${L.join(' and ')} ${L.length>1?'are':'is'} healed too.`:''}
// When concentration on the spell that brought a companion ends, the app offers to take it off.
function palWatch(){const c=ch();if(!c)return;const G=[];for(const p of palsOf(c))if(p.s){if(c.con.some(x=>x.n===p.s)||c.tk.on.some(x=>x.n===p.s))p.w=1;else if(p.w)G.push(p)}
 if(!G.length||!$('report').hidden||yes)return;const s=G[0].s,L=G.filter(p=>p.s===s),N=L.map(p=>p.n).join(' and ');for(const p of L){delete p.s;delete p.w}
 ask(spell(s)?.con?`Concentration on ${nmOf(s)} ended`:`${nmOf(s)} ended`,`${N} came with that spell. Keep ${N===L[0].n&&!palBoth(L[0])?'it':'them'} if the spell is still going.`,()=>{const v=V.m||Object.values(V)[0];mark(`${N} dismissed.`);for(const p of L)palGo(c,p.id);if(v.tab==='pal'&&!palBy(v.pi))v.tab='track';all()},`Remove ${N}`);$('rep-x').textContent='Keep'}
/* the Sheet tab */
const SUBS=[['stats','Stats'],['atk','Attacks'],['skills','Skills'],['cond','Reference'],['bonus','Bonuses'],['gear','Gear'],['feat','Features'],['about','About']];
// The app's two rows: what is used in play, then the rest of the sheet. A name in SUBS is a page of the sheet.
const NAV=[['Play',[['track','Track'],['spells','Spells'],['choose','Prepare'],['atk','Attacks'],['skills','Skills'],['cond','Reference']]],['Character sheet',[['stats','Stats'],['bonus','Bonuses'],['gear','Gear'],['feat','Features'],['about','About'],['char','Character']]]];
const vSheetTop=v=>`<div class="seg">${SUBS.map(([k,t])=>`<button data-a="sub" data-v="${k}" aria-pressed="${(v.sub||'stats')===k}">${t}</button>`).join('')}</div>`;
const LEFT='left a little for Hide and Delete, or all the way to delete it.';
const hint=(t,on)=>APP&&on?`<p style="padding-top:8px"><small>${t}</small></p>`:'';
const itemAdds=(n,it='')=>`<div class="act" style="margin:6px 0 0"><button data-a="mnew" data-n="${esc(n)}" data-it="${esc(it)}">Add a bonus or advantage from it</button><button data-a="dnew" data-n="${esc(n)}" data-it="${esc(it)}">Add a resistance or immunity from it</button></div>`;
const gives=o=>{const c=ch(),L=[...c.mods.filter(m=>m.it===gearId(o)).map(modText),...c.defs.filter(m=>m.it===gearId(o)).map(m=>DEFS[m.k][0]+' '+m.to.join(', '))],x=itemWhy(o);
 return L.length?`<p><b>Gives:</b> ${esc(L.join('; '))}.${x?` <span class="bad">Not counted, because it is ${x}.</span>`:''}</p>`:''};
// Items of the database, the player's own and the free rules together, as the page to add one wants them.
const ITK=[[/^(?:armor|shield)\b/i,'armor'],[/^(?:weapon|ammunition|firearm)/i,'weapon'],[/^wondrous/i,'wondrous'],[/^(?:potion|oil)\b/i,'potion'],[/^ring\b/i,'ring'],[/^rod\b/i,'rod'],[/scroll/i,'scroll'],[/^staff/i,'staff'],[/^wand\b/i,'wand']],ARMB=['Padded Armor','Leather Armor','Studded Leather Armor','Hide Armor','Chain Shirt','Scale Mail','Breastplate','Half Plate Armor','Ring Mail','Chain Mail','Splint Armor','Plate Armor'];
const ownItem=o=>{const t=(ITK.find(([r])=>r.test(o.m||''))||[0,/wondrous|ring|common|rare|legendary|artifact/i.test(o.m||'')?'wondrous':'gear'])[1],a=o.ac||armorOf(o.n)||t==='armor'&&armorOf((/\(([^()]*)\)/.exec(o.m)||[])[1]||'')||(!/^(?:armor|potion|scroll|ammo)$/.test(t)&&acText(o.x)?{t:'plus',v:acText(o.x)}:null),plus=!o.ac&&!/\+\s?\d/.test(o.n)&&+(/\+([123]) bonus to (?:AC|Armor Class)/i.exec(o.x||'')||[])[1]||0;return{...o,own:1,t,...(t==='armor'&&!a?{b:ARMB}:{}),pk:q=>{const b=t==='armor'&&!a?ARMB.includes(q.b)?q.b:ARMB[0]:'',A=b?armorOf(b):a;return{n:b?`${o.n} (${b})`:o.n,x:o.x||'',ac:A?{t:A.t,v:A.v+(o.ac?0:t==='armor'?plus:0)}:null,ra:/requires attunement/i.test(o.m)?1:0,to:/^(?:potion|scroll)$/.test(t)||/^ammunition/i.test(o.m)?'item':'eq'}}}};
const allItems=()=>{const own=APP?dbm().item:[],T=new Set(own.map(o=>o.n));return[...own.map(ownItem),...ITEMS.filter(o=>!T.has(o.n))]},itemNamed=n=>allItems().find(o=>o.n===n),pickIt=(o,q)=>o.pk?o.pk(q):pickedItem(o,q);
const RARS=['Common','Uncommon','Rare','Very Rare','Legendary','Artifact'],raresOf=o=>{const has=(t,i)=>RARS.filter(r=>new RegExp(r==='Rare'?'(?<!very )\\brare\\b':`\\b${r}\\b`,i?'i':'').test(t)),L=has(o.m||'',1);return L.length||!/varies/i.test(o.m||'')||o.t==='gear'?L:has(String(o.x||''))};
function itemsFor(q){const W=q.s.toLowerCase().replace(/[’‘]/g,"'").split(/[\s,]+/).filter(Boolean),K=o=>o.t==='ammo'?'weapon':o.t;return allItems().filter(o=>(!q.t.length||q.t.includes(K(o)))&&(!q.r||(q.r==='-'?!raresOf(o).length&&!/varies|magic/i.test(o.m||''):raresOf(o).includes(q.r)))&&(!q.bk||(q.bk==='srd'?!o.own:q.bk==='-'?o.own&&!bookOf(o.bk):bookOf(o.bk)===q.bk))&&W.every(w=>[o.n,...(o.v||[])].some(n=>n.toLowerCase().replace(/[’‘]/g,"'").includes(w)))).sort((a,b)=>a.n.localeCompare(b.n))}
// The database entry for an item, also when a sheet puts the words of its name in another order: "Bell (Loud)" for "Loud Bell".
const wordKey=n=>bareT(n).replace(/[^a-z0-9+ ]+/g,' ').split(' ').filter(w=>w&&!/^(?:of|the|and|a)$/.test(w)).sort().join(' ');let recOf=null,recL=null,recN=0;
const itemRec=n=>{if(!APP)return;const L=dbm().item;if(recL!==L||recN!==L.length){recL=L;recN=L.length;recOf=new Map;for(const o of L)if(o.x){const k=wordKey(o.n);recOf.set(k,recOf.has(k)?0:o)}}const e=L.find(o=>sameN(o.n)===sameN(n));return e?.x?e:recOf.get(wordKey(n))||e};
// What an item adds to AC by its own text, the database or the free rules. What the sheet's AC already counted only explains it; otherwise it moves the AC.
function learnAc(c){const s=c.sh;if(!ITEMS.length)return;let imp;
 // The sheet's item, or the one from the database that took its place under a name with the same words.
 const onSheet=o=>{if(imp===undefined)try{imp=JSON.parse(c.imp).sh}catch{imp=null}return imp?.eq.find(x=>gearId(x)===gearId(o))||imp?.eq.find(x=>!armorOf(x.n)&&wordKey(x.n)===wordKey(o.n)&&!s.eq.some(y=>y!==o&&gearId(y)===gearId(x)))},gap=()=>s.val.ac-s.acg;
 for(const o of s.eq)if(o.ac?.t==='plus'&&!o.ak&&s.acg!==undefined&&s.val.ac!==undefined&&!itemWhy(o)){const p=onSheet(o);if(p&&p.at&&gearId(p)!==gearId(o)&&gap()>=o.ac.v){s.acg+=o.ac.v;o.ak=1}}
 for(const o of s.eq){if(o.ac||o.ak||/^(?:potion|spell scroll|scroll|oil)\b/i.test(o.n)||c.mods.some(m=>m.to.includes('ac')&&(m.it===gearId(o)||likeName(m.n,o.n))))continue;
  const r=itemRec(o.n),f=r?null:srdItem(o.n),q=r&&ownItem(r),own=acText(o.x),a=own?{t:'plus',v:own}:q?q.b||/^(?:potion|scroll|ammo)$/.test(q.t)?null:q.pk({}).ac:f&&f.t!=='armor'&&!/^Weapon/.test(f.m)&&(!f.v||f.v.some(v=>bareT(o.n).includes(bareT(v).replace(/^.*\((.*)\).*$/,'$1'))))?(v=>v?{t:'plus',v}:null)(acText(itemText(o.n)?.x)):null;if(!a)continue;
  const was=gearAc(c,c.abil).v;o.ac={...a};o.ak=1;if(o.ra===undefined&&/requires? attunement/i.test((r||f)?.m||''))o.ra=1;const d=gearAc(c,c.abil).v-was;if(!d||s.acg===undefined||s.val.ac===undefined)continue;
  const p=onSheet(o);if(p&&(p.at||o.ra!==1)&&gap()>=d)s.acg+=d}}
const dbText=n=>{const r=itemRec(n),o=r?.x?r:null;return o?`<div class="srd"><p><b>${esc(o.n)}</b>${o.m?`<br><i>${esc(o.m)}</i>`:''}</p>${preT(o.x)}<p><small>From your database${bookOf(o.bk)?', '+esc(bookT(bookOf(o.bk))):''}. Text you write here takes its place.</small></p></div>`:''};
const freeText=n=>{const mine=dbText(n);if(mine)return mine;const f=itemText(n);return f?`<div class="srd"><p><b>${esc(f.n)}</b><br><i>${f.m}</i></p>${f.x}<p><small>From the free rules, SRD 5.2. Your own text takes its place.</small></p></div>`:''};
const likeName=(a,b)=>{const l=t=>plainName(t).replace(/[^a-z]/g,'');a=l(a);b=l(b);return a===b||a.length>5&&b.length>5&&(a.startsWith(b)||b.startsWith(a))};
// Add an item from the database: filters and a name on top, the list below, and the chosen one opened in place.
const srdTop=v=>`<label class="sq"><span class="vh">Name of the item</span><input type="search" data-sq="1" value="${esc(v.srd.s)}" placeholder="Name of the item" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">${CLR}</label><div class="seg srdk" role="group" aria-label="Kind of item"><button data-a="srdt" data-v="" aria-pressed="${!v.srd.t.length}">All</button>${KIND.map(([k,t])=>`<button data-a="srdt" data-v="${k}" aria-pressed="${v.srd.t.includes(k)}">${t}</button>`).join('')}</div>${srdSel(v)}`;
const srdSel=v=>{const q=v.srd,own=APP?dbm().item:[],B=[...new Set(own.map(o=>bookOf(o.bk)).filter(Boolean))].sort(byBook),sel=(k,l,L)=>`<select data-sv="${k}" aria-label="${l}">${opts([['',L]],q[k]||'')}</select>`;return`<div class="half flt" style="margin:0 0 6px">${sel('r','Rarity',[['','Any rarity'],...RARS.map(r=>[r,r]),['-','Not magic']])}${own.length?sel('bk','Book',[['','Every book'],['srd','Free rules'],...B.map(b=>[b,bookT(b)]),...(own.some(o=>!bookOf(o.bk))?[['-',HOME]]:[])]):''}</div>`};
const pickSeg=(l,k,L,q)=>L.length>4?`<label>${l}<select data-sv="${k}">${L.map(([x,t])=>`<option value="${esc(x)}" ${q===x?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`:`<div class="cap">${l}</div><div class="seg" style="margin-bottom:8px">${L.map(([x,t])=>`<button data-a="srdv" data-k="${k}" data-v="${esc(x)}" aria-pressed="${q===x}">${esc(t)}</button>`).join('')}</div>`;
function srdOpen(o,q){const r=pickIt(o,q),same=L=>L.map(x=>[x,x]),to=q.to||r.to;
 return`<div class="eqx srdx">${o.v?pickSeg('Which one','v',same(o.v),o.v.includes(q.v)?q.v:o.v[0]):''}${o.p?pickSeg('Bonus','p',[['1','+1'],['2','+2'],['3','+3']],q.p||'1'):''}${o.b?.length>1?pickSeg(o.t==='armor'?'Which armor':/Ammunition/.test(o.m)?'Which ammunition':'Which weapon','b',same(o.b),o.b.includes(q.b)?q.b:o.b[0]):''}
 ${pickSeg('Keep it on','to',[['item','Track, as a consumable'],['eq','Gear']],to)}${to==='eq'?pickSeg('Right now it is','w',[['0','Carried'],['1','Equipped'],...(r.ra?[['2','Equipped and attuned']]:[])],q.w||'0'):''}
 <div class="srd">${r.ac?`<p><b>${isArmor(r)||r.ac.t==='base'?'AC '+r.ac.v:sg(r.ac.v)+' AC'}</b></p>`:''}${o.own?(bkOf({own:1,o})?`<p><small>${esc(o.bk)}</small></p>`:'')+(o.x?preT(o.x):'<p>It has no text yet. Add it in the Database.</p>'):o.x}</div></div>`}
function srdList(v){const q=v.srd,L=itemsFor(q),max=Math.max(q.max||80,L.findIndex(o=>o.n===q.n)+1);return`<p class="srdn" role="status"><small>${L.length===1?'1 item':L.length+' items'}</small></p>`+L.slice(0,max).map(o=>{const on=q.n===o.n;return`<div class="slots"><button class="nmb" data-a="srdp" data-n="${esc(o.n)}" aria-pressed="${on}"><b>${esc(o.n)}</b><small>${o.own?esc([o.m||'Item',bookT(bookOf(o.bk))||HOME].join(' · ')):o.m}</small></button><span aria-hidden="true" class="tick">${on?'✓':''}</span></div>${on?srdOpen(o,q):''}`}).join('')+(L.length>max?`<button class="more" data-a="srdmore">Show ${Math.min(200,L.length-max)} more</button>`:'')+(L.length?'':'<p>Nothing matches. Try fewer letters, or fewer filters. An item that is not in the database goes in with “Add my own”.</p>')}
const srdFoot=v=>{const o=v.srd.n&&itemNamed(v.srd.n);return`<div class="act half"><button data-a="back">Cancel</button><button class="go" data-a="srdadd" ${o?'':'disabled'}>${o?'Add '+esc(pickIt(o,v.srd).n):'Add'}</button></div>`};
// A spell scroll holds one spell (sc) at one level (sl). It can sit in Gear or with the consumables; Track lists it either way.
const SCROLLDC=[[13,5],[13,5],[13,5],[15,7],[15,7],[17,9],[17,9],[18,10],[18,10],[19,11]];
const isScroll=o=>!!o&&(!!o.sc||srdItem(o.n)?.n==='Spell Scroll'),scList=(K,c=ch())=>K==='free'?freeList(c):K==='item'?c.tk.items:c.sh.eq;
// A spell that an item or a boon gives, by source and name, so that another spell can take its place.
const freeList=c=>Object.fromEntries(c.gear.flatMap(g=>g.spells.map(n=>['gear:'+g.k+'|'+n,{n,q:1,sl:spell(n)?.l??null}])));
const nameLv=n=>{const m=/level (\d)|(\d)(?:st|nd|rd|th)?[- ]level/i.exec(n);return/cantrip/i.test(n)?0:m?+(m[1]||m[2]):null};
const scLv=(o,s)=>Math.max(s.l,o.sl??nameLv(o.n)??s.l),scName=l=>`Spell Scroll (${l?'Level '+l:'Cantrip'})`;
// Whose spell it is: the class that has it on its list and casts the highest level, if any does.
function reader1(s,l){const top=c=>Math.max(0,maxSpell(c),...arcana(c)),L=casters().filter(c=>listsFor(c).some(x=>s.c.includes(x))||ownList(c,s)||alwaysPrepared(c).includes(s.n)).sort((a,b)=>top(b)-top(a)||mod(b)-mod(a)),c=L[0];return{c,off:!c&&s.c.length>0,over:!!c&&l>top(c)}}
const scFacts=(s,l)=>{const[dc,at]=SCROLLDC[l],roll=(s.a||'').replace(/(Ranged|Melee|Spell) attack/,`$1 attack ${sg(at)}`).replace(/save$/,`save, DC ${dc}`);
 return`<dl><dt>Time</dt><dd>${esc(s.t)}</dd><dt>Range</dt><dd>${esc(s.r)}</dd><dt>Lasts</dt><dd>${esc(s.d)}${needsConc(s,l)&&!/concentration/i.test(s.d)?', concentration':''}</dd>${roll?`<dt>Roll</dt><dd>${esc(roll)}</dd>`:''}</dl>`};
const scLines=(s,l)=>{const r=reader1(s,l).c;return s.cu?`<div class="fxr"><span>${esc(s.cu[0])}</span><b>${esc(s.cu[1][cantripTier(ch())])}</b></div>`:lines(s,l,r?mod(r):0).map(([a,now])=>`<div class="fxr"><span>${esc(a)}</span><b class="${now.length>14?'lg':''}">${esc(now)}</b></div>`).join('')};
const scBits=(o,s)=>{const l=scLv(o,s),[dc,at]=SCROLLDC[l];return[short(s.t),needsConc(s,l)?'concentration':'',short(s.r),/attack/.test(s.a)?sg(at)+' to hit':'',/save/.test(s.a)?'DC '+dc:''].filter(Boolean).join(', ')};
const scEnds=(s,l)=>{const held=needsConc(s,l)?ch().con.filter(x=>x.n!==s.n):[];return held.length>=conMax()?held:[]};
function scrollBox(v,o,K,i){const s=o.sc&&spell(o.sc),at=`data-t="${K}" data-i="${i}"`;
 if(!s)return`${o.sc?`<p>${esc(o.sc)} is not in the app any more.</p>`:''}<button class="go" style="margin-bottom:6px" data-a="scp" ${at}>Choose its spell</button>`;
 const l=scLv(o,s),r=reader1(s,l),held=scEnds(s,l),end=held.find(x=>x.n===v.drop)||held[0],fx=scLines(s,l),a=r.c&&(r.c.ab||castAs(r.c).ab);
 return`<div class="srd"><p><b>${esc(dn(s))}</b><br>${s.l?`Level ${s.l} ${esc(s.s.toLowerCase())}`:esc(s.s)+' cantrip'}${l>s.l?`, cast at level ${l}`:''}</p></div>
 <div class="box">${fx}${r.off?`<p>${esc(dn(s))} is not on your class’s spell list. By the rules you cannot read this scroll.</p>`:r.over?`<p>This is above the level you can cast. First make ${a==='Intelligence'?'an':'a'} ${a} check, ${sg(mod(r.c))} against DC ${10+l}. If it fails, the scroll is spent.</p>`:''}<div class="cast"><button class="go" data-a="sccast" ${at} ${o.q?'':'disabled'}>${o.q?`Cast from the scroll${o.q>1?` (${o.q} left)`:''}`:'Used up'}</button>${r.over&&o.q?`<button data-a="scfail" ${at}>Check failed</button>`:''}</div>${held.length>1?`<div class="cap" style="margin-top:8px">You are concentrating on ${held.length}. Casting this ends:</div><div class="seg" style="margin:0">${held.map(x=>`<button data-a="cdrop" data-v="${esc(x.n)}" aria-pressed="${x===end}">${esc(nmOf(x.n))}</button>`).join('')}</div>`:end?`<small>Casting ends your concentration on ${esc(nmOf(end.n))}.</small>`:''}</div>
 ${scFacts(s,l)}${isBlank(s)?`<p>There is no text for this spell yet. Tap “Change its spell” to add it from a screenshot.</p>`:rich(s.x)+(l>s.l&&s.up?`<h4>Using a higher-level slot</h4>${rich(s.up)}`:'')+(vSummon(v,s,l)||rich(s.x2||srdOf(s.n)?.x2||''))}
 <button data-a="scp" style="margin:6px 0" ${at}>Change its spell</button>${freeText(scName(l)).replace('<div class="srd">','<details class="cd"><summary>Rules for spell scrolls</summary><div class="srd">').replace(/<p><small>From[\s\S]*$/,'</div></details>')}`}
function vScroll(v){const{K,i}=v.scr,o=scList(K)[i],s=o.sc&&spell(o.sc);
 return`<h2>${esc(o.n)}</h2>${scrollBox(v,o,K,i)}${o.x?`${preT(o.x)}`:s?'':freeText(o.n)}<div class="act"><button data-a="scedit" data-t="${K}" data-i="${i}">Edit this item</button></div>`}
// Choosing the spell: level, name, or a new spell from pictures or text.
const scTop=v=>`<label class="sq"><span class="vh">Name of the spell</span><input type="search" data-cq="1" value="${esc(v.scq.s)}" placeholder="Name of the spell" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">${CLR}</label><div class="seg lvs">${Array.from({length:10},(_,l)=>`<button data-a="scl" data-v="${l}" aria-pressed="${v.scq.l===l}" aria-label="${l?'Level '+l:'Cantrips'}">${l||'C'}</button>`).join('')}<span><button data-a="scl" data-v="" aria-pressed="${v.scq.l===null}">All</button></span></div>${conBar('ks',v.ks)}`;
function scRows(v){const q=v.scq,l=bareT,FR=v.scf.K==='free',W=l(q.s).split(/[\s,]+/).filter(Boolean),hit=[...st.lib,...SP].filter(s=>W.every(w=>l(dn(s)+' '+s.n).includes(w))&&!(FR&&v.scf.i.endsWith('|'+s.n))),L=hit.filter(s=>(q.l===null||s.l===q.l)&&inTime(s,'',v.ks)).sort((a,b)=>a.l-b.l||dn(a).localeCompare(dn(b))),o=scList(v.scf.K)[v.scf.i],lv=FR?null:o.sl??nameLv(o.n);
 return`<p class="srdn" role="status"><small>${L.length===1?'1 spell':L.length+' spells'}</small></p>`+L.map(s=>{const on=q.n===s.n,k=Math.max(s.l,lv??s.l);return`<div class="slots"><button class="nmb" data-a="scs" data-n="${esc(s.n)}" aria-pressed="${on}"><b>${esc(dn(s))}${tags(s)}</b><small>${q.l===null?(s.l?'Level '+s.l:'Cantrip')+', ':''}${esc(short(s.t))}${!FR&&reader1(s,k).off?', not on your list':''}</small></button><span aria-hidden="true" class="tick">${on?'✓':''}</span></div>${on?`<div class="eqx srdx">${o.q>1?`<div class="cap">You have ${o.q} of these</div><div class="seg" style="margin-bottom:8px">${[['','One holds this spell'],['1',`All ${o.q} do`]].map(([x,t])=>`<button data-a="sca" data-v="${x}" aria-pressed="${q.all===x}">${t}</button>`).join('')}</div>`:''}${lv!==null&&s.l>lv?`<p>This is a level ${s.l} spell, so the scroll becomes level ${s.l}.</p>`:k>s.l?`<p>The scroll is level ${k}, so it casts this at level ${k}.</p>`:''}${scLines(s,k)}${scFacts(s,k)}${rich(s.x)}</div>`:''}`}).join('')+(L.length?'':`<p>${hit.length?`Nothing at this level${v.ks?' that '+hasWhat('',v.ks):''}. Tap All to look at every level${v.ks?', or turn off the concentration filter':''}.`:'Not in the app yet. Add it with one of the buttons below.'}</p>`)+`<div class="cap">Not in the list?</div>${APP?`<div class="act"><button data-a="shot">Add it from a screenshot</button>${clipBtn()}</div>`:''}<div class="act half"><button data-a="paste">Paste its text</button><button data-a="add">Type it in</button></div>`}
const scFoot=v=>`<div class="act half"><button data-a="back">Cancel</button><button class="go" data-a="scset" ${v.scq.n?'':'disabled'}>${v.scq.n?'Use '+esc(nmOf(v.scq.n)):'Use this spell'}</button></div>`;
const openScp=(v,K,i,from)=>{const o=scList(K)[i],l=o.sl??nameLv(o.n);v.scf={K,i,from};v.scq={s:'',l,n:null,all:''};v.pg.scp=0;v.open=false;v.ks='';v.tab='scp'};
// Another spell for a source: its uses, settings and place stay, and the change is remembered for the next import.
function swapFree(v,i,s){const c=ch(),at=i.lastIndexOf('|'),id=i.slice(0,at),m=i.slice(at+1),n=s.n,g=c.gear.find(g=>'gear:'+g.k===id),to=L=>[...new Set(L.map(x=>x===m?n:x))];if(m===n)return;
 mark(`${nmOf(m)} is now ${dn(s)}.`);const k=id+'|'+n;g.spells=to(g.spells);c.prep[id]=to(c.prep[id]||[]);for(const o of c.tk.own)if(o.g===g.k)for(const e of o.sp||[])if(e[0]===m)e[0]=n;rekey(c,x=>x===i?k:x);
 const W=c.swp??={},was=Object.keys(W).find(x=>W[x]===m&&x.startsWith(id+'|'))||i;if(was===k)delete W[was];else W[was]=n;
 // An entry without text that came with the sheet has no use any more.
 const b=st.lib.find(x=>x.n===m);if(b&&noText(b)&&!st.chars.some(c=>namesIn(c).has(m)))st.lib=st.lib.filter(x=>x!==b);
 v.rs={t:'free',k};v.pg.res=0}
// The spell goes on the scroll and into its name. One out of several becomes a row of its own.
function giveScroll(v,n){const c=ch(),{K,i,from}=v.scf,L=scList(K),all=v.scq.all,s=spell(n);let o=L[i];v.scf=null;v.tab=from;if(!o||!s)return;
 if(K==='free')return swapFree(v,i,s);
 const lv=Math.max(s.l,o.sl??nameLv(o.n)??s.l),nm=srdItem(o.n)?.n==='Spell Scroll'?`Spell Scroll: ${dn(s)}${lv>s.l?` (Level ${lv})`:''}`:o.n,one=o.q>1&&!all,id=idOf(o);let onPdf=false;try{const P=JSON.parse(c.imp);onPdf=[...P.sh.eq,...P.tk.items].some(x=>idOf(x)===id)}catch{}
 mark(`${dn(s)} is on the scroll.`);
 const twin=L.find(y=>y!==o&&y.sc===s.n&&scLv(y,s)===lv);
 if(twin&&(one||!onPdf)){twin.q+=one?1:o.q;twin.me=1;if(one){o.q--;o.me=1}else L.splice(i,1);o=twin;undo.t=`You now have ${o.q} scrolls of ${dn(s)}.`}
 else if(one){o.q--;o.me=1;const y={...o,n:nm,q:1,me:1,sc:s.n,sl:lv,of:o.of||id};delete y.o;L.splice(i+1,0,y);undo.t=`${dn(s)} is on one scroll. ${o.q} left as ${o.q>1?'they were':'it was'}.`;o=y}
 else{if(nm!==o.n){o.of??=id;if(onPdf)o.o=id;else delete o.o;c.hide=c.hide.map(k=>k===K+':'+id?K+':'+(o.o||nm):k);o.n=nm}Object.assign(o,{sc:s.n,sl:lv,me:1})}
 const j=L.indexOf(o);v.pg.scroll=0;if(from==='sheet'&&K==='eq'){v.sub='gear';v.ft='eq'+j}else{v.scr={K,i:j};v.tab='scroll'}}
const canTrack=o=>{const f=itemCh(o);return!!f?.ch&&!ch().tk.own.some(y=>likeName(y.n,o.n)&&(y.sp?.length||!f.ch.sp))};
// Tapping an item opens its text, or the editor when it has none yet.
// What can go to the consumables: only what is used up, by its name, its kind in the database, or because it was listed there before (cu).
const isCons=o=>!!(o.cu||o.sc||isUsedUp(o.n)||isUsedUp(o.o)||isScroll(o)||/^(?:potion|oil|ammunition|explosive|food)|scroll|any ammunition/i.test(itemRec(o.n)?.m||'')),canUse=(c,o)=>isCons(o)&&!o.w&&!o.at&&!o.ac&&!needsAt(o)&&!chargesWith(c,o).length;
// Containers only sort the list. An item keeps its container (b) while it is equipped, so it goes back there. 0 is the Backpack.
const bagsOf=(c=ch())=>c.bags?.length?c.bags:[{k:0,n:'Backpack'}],bagOf=(o,c=ch())=>bagsOf(c).find(b=>b.k===(o.b||0))||bagsOf(c)[0],
 cleanBags=L=>{const S=new Set([0]),R=[];for(const b of(Array.isArray(L)?L:[]).slice(0,60)){if(typeof b?.n!=='string'||!b.n.trim()||!Number.isInteger(b.k)||b.k<0||b.k&&S.has(b.k)||!b.k&&R.some(x=>!x.k))continue;S.add(b.k);R.push({k:b.k,n:b.n.trim().slice(0,60),...(b.f?{f:1}:{})})}return[R.find(b=>!b.k)||{k:0,n:'Backpack'},...R.filter(b=>b.k)]},
 ownBags=c=>c.bags??=[{k:0,n:'Backpack'}],stow=(o,k)=>{if(k)o.b=k;else delete o.b};
const vBags=(v,E)=>{const row=w=>E.map((o,i)=>[o,i]).filter(([o])=>!isHid('eq:'+idOf(o))&&w(o)).sort(([x],[y])=>!!y.at-!!x.at).map(([o,i])=>gearRow(v,o,i)),on=row(o=>o.w);
 return`<p class="dragn">Drop it on one of these. Let go below them to leave it where it was.</p><section data-bag="w"${on.length?'':' class="none"'}><h4 class="bagt">Equipped</h4>${on.join('')}</section>`+bagsOf().map(b=>{const R=row(o=>!o.w&&bagOf(o).k===b.k);
  return`<section data-bag="${b.k}"><div class="slots bagt"${APP?` data-h="bag:${b.k}" data-hn="${esc(b.n)}" data-li="${b.k}" ${b.k?'data-l="bdel" data-ll="Delete" data-l2="bren" data-ll2="Rename"':'data-l="bren" data-ll="Rename"'}`:''}><button class="nmb" data-a="bfold" data-i="${b.k}" aria-expanded="${!b.f}"><b>${esc(b.n)}</b></button><b class="qty">${R.length||'Empty'}<span aria-hidden="true"> ${R.length?b.f?'+':'−':''}</span></b></div>${b.f?'':R.join('')}</section>`}).join('')+'<div class="act" style="margin:8px 0"><button data-a="bnew">Add a container</button></div>'+(APP?'<section data-bag="t" class="none"><h4 class="bagt">Consumables, on Track</h4></section>':'')};
const bagPick=(o,i)=>bagsOf().length>1||APP&&canUse(ch(),o)?`<label>${o.w?'Goes back to':'Kept in'}<select data-bagof="${i}">${bagsOf().map(b=>`<option value="${b.k}" ${b.k===bagOf(o).k?'selected':''}>${esc(b.n)}</option>`).join('')}${APP&&canUse(ch(),o)?'<option value="t">Consumables, on Track</option>':''}</select></label>`:'';
const gearRow=(v,o,i)=>{if(isHid('eq:'+idOf(o)))return'';const on=v.ft==='eq'+i;
 return`<div class="slots"${swp('eq:'+idOf(o),o.n,i)}${APP?` data-r="equip" data-ri="${i}" data-rl="${o.w?'Put away':'Equip'}"${o.ra===0?'':` data-r2="attune" data-rl2="${o.at?'Unattune':'Attune'}"`}${canUse(ch(),o)?' data-ct="1"':''}`:''}><button class="nmb" data-a="gtog" data-i="${i}" ${wide?`aria-pressed="${v.gi===i}"`:`aria-expanded="${on}"`}><b>${esc(o.n)}</b>${o.at?'<small class="att">● Attuned</small>':o.ra===1?'<small class="bad">Needs attunement</small>':''}</button><b class="qty">${o.ac?`<small>${isArmor(o)||o.ac.t==='base'?'AC '+o.ac.v:sg(o.ac.v)+' AC'}</small>`:''}${o.q>1?'×'+o.q:o.sc&&!o.q?'<small>Used up</small>':''}${wide?'':`<span aria-hidden="true"> ${on?'−':'+'}</span>`}</b></div>${on?gearBody(v,o,i):''}`};
const gearBody=(v,o,i)=>`<div class="eqx"><div class="half"><button data-a="equip" data-i="${i}">${o.w?'Put away':'Equip'}</button><button data-a="attune" data-i="${i}">${o.at?'Unattune':'Attune'}</button></div>${bagPick(o,i)}${gives(o)}${isScroll(o)?scrollBox(v,o,'eq',i):''}${preT(o.x||(o.sc||freeText(o.n)?'':'No text yet. Edit the item to type it in or read it from a screenshot.'))}${o.x||o.sc?'':freeText(o.n)}${canTrack(o)?`<button data-a="ctrack" style="margin-bottom:6px" data-i="${i}">Track its charges</button>`:''}${APP&&gearAtk(o)&&!ch().sh.atk.some(a=>sameN(a.n)===sameN(o.n))?`<button data-a="gatk" style="margin-bottom:6px" data-i="${i}">Add it to Attacks</button>`:''}${bringBtn(o)}<button data-a="eedit" data-i="${i}">Edit this item</button>${itemAdds(o.n,gearId(o))}</div>`;
const dice=(c,k)=>diceOf(c,k).map(d=>` <i class="die">${d}</i>`).join(''),badge=(c,k)=>{const r=rollOf(c,k);return dice(c,k)+(r?` <i class="${r>0?'adv':'dis'}" role="img" aria-label="${r>0?'advantage':'disadvantage'}">${r>0?'A':'D'}</i>`:'')};
const inText=k=>{const n=statName(k);return TARGETS[k]&&k!=='ac'||ROLLS[k]?n[0].toLowerCase()+n.slice(1):n};
const amtOf=m=>m.d?(m.v?sg(m.v)+' ':'')+dieSay(m.d):sg(m.v);
const modText=m=>m.op==='adv'||m.op==='dis'?`${m.op==='adv'?'Advantage':'Disadvantage'} on ${m.to.map(inText).join(', ')}`:`${m.op==='set'?'Sets ':m.op==='min'?'At least '+m.v+' ':amtOf(m)+' to '}${m.to.map(inText).join(', ')}${m.op==='set'?' to '+m.v:''}`;
// Active spells that change your numbers, with a switch for when the target is someone else.
const fxRows=c=>fxOf(c).map(x=>{const L=SPELLFX[x.n](c).map(([op,v,k,d])=>modText({op,v,d,to:[k]}));return`<div class="slots"><span><b>${esc(nmOf(x.n))}</b><small>${esc(L.join(', ')||'No change with what you wear')}, while it lasts</small></span><button class="x fx" data-a="fx" data-n="${esc(x.n)}" aria-pressed="${!x.off}" aria-label="${esc(nmOf(x.n))}, ${x.off?'on someone else':'on me'}">${x.off?'Not on me':'On me'}</button></div>`}).join('');
// What the sheet itself says about defenses comes first, then the player's own list.
const SHOWN=['Defenses','Save notes'];
const vDefs=(c,s)=>head('Defenses','dnew','Add')+(SHOWN.map(k=>s.text[k]&&!isHid('text:'+k)?`<div class="slots"${swp('text:'+k,k+' from your sheet')}><span><b class="pre">${esc(s.text[k])}</b><small>From your sheet</small></span></div>`:'').join('')+
 c.defs.map((o,i)=>`<div class="slots" ${APP?`data-h="def" data-hn="${esc(o.to.join(', '))}" data-l="ddel" data-li="${i}" data-ll="Delete"`:''}><button class="nmb" data-a="dedit" data-i="${i}"><b>${o.k==='adv'?'<i class="adv" role="img" aria-label="advantage">A</i> ':o.k==='dis'?'<i class="dis" role="img" aria-label="disadvantage">D</i> ':''}<span class="${/vul|dis/.test(o.k)?'bad':'att'}">${DEFS[o.k][0]}</span> ${esc(o.to.join(', '))}</b>${o.n?`<small>${esc(o.n)}</small>`:''}${o.on&&why(c,o)?`<small class="bad">Not counted: ${why(c,o)}</small>`:''}</button><button class="x" data-a="don" data-i="${i}" aria-pressed="${!!o.on}" aria-label="${esc(o.to.join(', '))}, ${o.on?'on':'off'}">${o.on?'On':'Off'}</button></div>`).join('')||'<p>Resistances, immunities, and saves you have advantage on.</p>')+hidBtn('text');
function vSheet(v){const c=ch(),s=c.sh,S=v.sub||'stats',val=k=>statOf(c,k),mk1=k=>{const t=stat5(c,k);return t.mods.length?' <i class="dot" title="Has a bonus">•</i>':''};
 const big=(k,l,f=x=>x)=>`<button class="tile" data-a="stat" data-v="${k}"><small>${l}</small><b>${f(val(k))}${mk1(k)}${k.startsWith('pass:')?'':badge(c,k)}</b></button>`,pm={0:'',.5:[' half','½P','half proficient'],1:[' full','P','proficient'],2:[' ex','E','expertise']},pl=k=>{const x=pm[s.prof[k]||0];return x?` <i class="pf${x[0]}" role="img" aria-label="${x[2]}">${x[1]}</i>`:''};
 if(S==='stats')return`<div class="tiles"${wide||flat===2?' hidden':''}>${big('ac','AC')}${big('init','Initiative',sg)}${big('speed','Speed')}<button class="tile" data-a="stat" data-v="pb"><small>Proficiency</small><b>${sg(val('pb'))}</b></button></div>
  ${vDc()&&!((wide||flat===2)&&oneDc())?`<div style="padding-top:6px">${vDc()}</div>`:''}
  ${wide?'':vDefs(c,s)}
  <h3>Abilities and saves</h3><div class="abs">${ABIL.map(a=>`<div class="ab"><button data-a="stat" data-v="abil:${a}" aria-label="${a}"><small>${a.slice(0,3).toUpperCase()}${s.score[a]||stat5(c,'abil:'+a,0).mods.length?' '+scoreOf(c,a):''}</small><b>${sg(abMod(c,a))}${stat5(c,'abil:'+a,0).mods.length?' <i class="dot" title="Has a bonus">•</i>':''}</b></button><button data-a="stat" data-v="save:${a}" aria-label="${a} save"><small>Save${pl('save:'+a)}</small><b>${sg(val('save:'+a))}${mk1('save:'+a)}${badge(c,'save:'+a)}</b></button></div>`).join('')}</div>${wide?vDefs(c,s):''}
  ${Object.entries(s.text).filter(([k])=>!SHOWN.includes(k)).map(([k,x])=>`<h4>${esc(k)}</h4>${preT(x)}`).join('')}`;
 if(S==='skills')return`<h3>Skills</h3><div class="sk">${Object.keys(SKILL).map(n=>`<button data-a="stat" data-v="skill:${n}"><span>${n} <span class="nw"><i class="ab3">(${SKILL[n].slice(0,3).toUpperCase()})</i>${pl('skill:'+n)}</span></span><b>${mk1('skill:'+n)}${badge(c,'skill:'+n)} ${sg(val('skill:'+n))}</b></button>`).join('')}</div>
  <h3>Passive senses</h3><div class="tiles three">${['Perception','Insight','Investigation'].map(n=>big('pass:'+n,n)).join('')}</div>`;
 if(S==='bonus')return`${head('Bonuses','mnew','Add')}${fxRows(c)}${c.mods.map((m,i)=>`<div class="slots" ${APP?`data-h="mod" data-hn="${esc(m.n)}" data-l="mdel" data-li="${i}" data-ll="Delete"`:''}><button class="nmb" data-a="medit" data-i="${i}" aria-label="Edit ${esc(m.n)}"><b>${esc(m.n)}</b><small>${esc(modText(m))}</small>${m.on&&why(c,m)?`<small class="bad">Not counted: ${why(c,m)}</small>`:''}</button><button class="x" data-a="mon" data-i="${i}" aria-pressed="${!!m.on}" aria-label="${esc(m.n)}, ${m.on?'on':'off'}">${m.on?'On':'Off'}</button></div>`).join('')||'<p>Add anything the sheet does not know about, such as a boon from your DM or disadvantage from armor.</p>'}${hint(byHow('Swipe a bonus left to delete it.','Use ⋯ to delete a bonus.'),c.mods.length)}`;
 if(S==='cond')return vCond(v);
 if(S==='atk'){const F=shapeOf(c)?`<h3>As a ${esc(shapeOf(c).n)}</h3><div class="pb">${wsActs(shapeOf(c))}</div>`:'',K=hitCantrips(),twice=a=>!a.me&&K.some(k=>plainName(k.s.n)===plainName(a.n)),W=s.atk.map((a,i)=>[a,i]).filter(([a])=>!isHid('atk:'+idOf(a))&&!twice(a)),dc=vDc();
  return F+head('Weapon attacks','anew','Add')+(W.map(([a,i])=>{const n=attackNow(c,a);return`<div class="slots"${swp('atk:'+idOf(a),a.n,i)}><button class="nmb" data-a="aedit" data-i="${i}" aria-label="Edit ${esc(a.n)}"><b>${esc(a.n)}</b><small>${esc(a.x)}</small></button><span class="hit"><b>${badge(c,'hit')} ${esc(n.hit)}</b><small>${esc(n.dmg)}</small></span></div>`}).join('')||'<p>None yet.</p>')+hidBtn('atk')+hint(byHow('Swipe an attack '+LEFT,'Use ⋯ to hide or delete an attack.'),W.length)
   +(K.length?'<h3>Offensive cantrips</h3>'+K.map(k=>`<div class="slots"><button class="nmb" data-a="spv" data-n="${esc(k.s.n)}" data-c="${esc(k.c.id)}" aria-label="Read ${esc(dn(k.s))}"><b>${esc(dn(k.s))}${tags(k.s)}</b><small>${esc([short(k.s.t),k.s.r,k.c.ex?k.c.name:''].filter(Boolean).join(', '))}</small></button><span class="hit dc"><b>${k.hit}</b><small>${esc(k.dmg)}</small></span></div>`).join(''):'')
   +(dc?`<h3>Spells</h3><div style="padding-top:6px">${dc}</div>`:'')+atkNotes(c)}
 if(S==='gear')return`<h3>Money</h3><div class="coins">${COINS.map(k=>`<label>${k}<input data-coin="${k}" inputmode="numeric" value="${s.coin[k]||0}"></label>`).join('')}</div>${head2(`Gear <small class="${s.eq.filter(o=>o.at).length>attMax(c)?'bad':'att'}">${s.eq.filter(o=>o.at).length} of ${attMax(c)} attuned</small>`,[['srd',APP?'Add from database':'Add from SRD'],['enew','Add my own']])}${vBags(v,s.eq)}${hidBtn('eq')}<p style="padding-top:8px"><small>Potions, scrolls and ammunition are on Track. ${APP?byHow('Swipe an item right a little to see both Equip and Attune, or all the way to equip it or put it away. Swipe '+LEFT+' Hold an item to drag it to another container or to the consumables on Track.',' Use ⋯ on an item to equip, attune, hide or delete it. Drag an item to put it in another container or with the consumables on Track.')+' Items give their bonuses only while equipped, and attuned if they need it.':''}</small></p>`;
 if(S==='feat'){let g=null;return head('Features','fnew','Add')+(s.feat.map((f,i)=>{if(isHid('feat:'+idOf(f)))return'';const t=f.g!==g?`<h4>${esc(g=f.g)}</h4>`:'';return t+`<div class="ft"${swp('feat:'+idOf(f),f.n,i)}><button data-a="ftog5" data-i="${i}" ${wide?`aria-pressed="${v.fi===i}"`:`aria-expanded="${v.ft===i}"`}><b>${esc(f.n)}</b>${wide?'':`<span aria-hidden="true">${v.ft===i?'−':'+'}</span>`}</button>${v.ft===i?`<div>${faLine(c,f)}${f.x?textOf(f.x,featRoll(c,f)):'<p>The sheet has no text for this.</p>'}<button data-a="fedit" data-i="${i}">Edit this feature</button></div>`:''}</div>`}).join('')||'<p>None yet.</p>')+hidBtn('feat')+hint(byHow('Swipe a feature '+LEFT,'Use ⋯ to hide or delete a feature.'),s.feat.length)}
 return Object.entries(ABOUT).map(([k,l])=>`<label>${l}${/traits|ideals|bonds|flaws|appear|allies|back(story)|notes/.test(k)?`<textarea data-about="${k}" rows="${Math.min(12,Math.max(2,Math.ceil((s.about[k]||'').length/42)))}">${esc(s.about[k]||'')}</textarea>`:`<input data-about="${k}" value="${esc(s.about[k]||'')}">`}</label>`).join('')}
// One number: where it comes from and every way to change it.
const rollNote=(c,k)=>{const on=allMods(c).filter(m=>live(c,m)&&hits(m,k)),A=on.some(m=>m.op==='adv'),D=on.some(m=>m.op==='dis');
 return A&&D?'<p>You have both advantage and disadvantage, so they cancel out.</p>':k.startsWith('pass:')&&(A||D)?`<p>${A?'Advantage adds 5 to':'Disadvantage takes 5 from'} a passive score. If your sheet has not counted that, add it as a bonus.</p>`:''};
function vStat(v){const c=ch(),k=v.key,s=c.sh,line=(a,b)=>`<div class="fxr"><span>${a}</span><b class="lg">${b}</b></div>`,st=(l,x,a,dis)=>`<div class="step"><span>${l}</span><div><button data-a="${a}" data-d="-1" aria-label="${l}, less">−</button><b>${x}</b><button data-a="${a}" data-d="1" aria-label="${l}, more">+</button></div></div>`;
 if(k==='pb')return`<h2>Proficiency bonus</h2><p>${sg(profBonus(c))}, from your total level of ${totalLevel(c)}. Change your level on the Character tab.</p>`;
 const F=shapeOf(c),act=`<div class="act"><button class="go" data-a="mnew" data-v="${esc(k)}">Add a bonus or set a number</button>${rollKeys().includes(k)?`<button data-a="mnew" data-v="${esc(k)}" data-op="adv">Add advantage or disadvantage</button>`:''}</div>`,
  modLines=()=>allMods(c).filter(m=>hits(m,k)).map(m=>line(esc(m.n)+(why(c,m)?` (${why(c,m)})`:''),m.op==='adv'?'<i class="adv">A</i> Advantage':m.op==='dis'?'<i class="dis">D</i> Disadvantage':m.op==='set'?'set to '+m.v:m.op==='min'?'at least '+m.v:amtOf(m))).join('');
 if(F){const a=abilOf(k)||k.replace(/^abil:/,''),x=shapeNum(c,k),t=stat5(c,k),H=h=>`<h2>${esc(statName(k))}</h2><p>You are a ${esc(F.n)} now.${h}</p>`;if(k==='ac'||k==='speed')return H(' Your own number comes back when you change back.')+`<div class="box">${line(esc(F.n),t.base)}${modLines()}<div class="fxr tot"><span>Total</span><b>${t.v}</b></div></div>${act}`;
  if(k.startsWith('abil:')&&BAB[a])return H(' This score is the beast’s.')+`<div class="box">${line('Score',scoreOf(c,a))}${line('Modifier',sg(abMod(c,a)))}</div>`;if(x!==undefined&&x===t.v&&x>t.base+t.mods.filter(m=>m.op==='add').reduce((s,m)=>s+m.v,0))return H(` Its ${/^pass:/.test(k)?x:sg(x)} is better than yours, so it counts.`)+act}
 if(k.startsWith('abil:')){const a=k.slice(5),t=stat5(c,k,baseScore(c,a));return`<h2>${a}</h2><div class="box">${line('Base score',t.base)}${modLines()}<div class="fxr tot"><span>Score</span><b>${scoreOf(c,a)}</b></div>${line('Modifier',sg(abMod(c,a)))}</div>${st('Base score',baseScore(c,a),'ascore')}<p>${INT_WIS_CHA.includes(a)?'Saves, skills and spells':a==='Constitution'?'Saves and maximum HP':a==='Dexterity'?'Saves, skills, initiative and AC':'Saves and skills'} follow it.${/^(Str|Dex)/.test(a)?' The attacks on your list do not, so change those by hand.':''}</p>${act}`}
 if(k==='sdc'||k==='satk')return`<h2>${k==='sdc'?'Spell save DC':'Spell attack'}</h2>${dcs().map(g=>{const x=sheetPlus(g.c,k);if(k==='sdc'&&g.c.dc)return`<div class="box"><b>${esc(g.n.join(', '))}</b><div class="fxr tot"><span>Set by the item</span><b>${g.dc}</b></div></div>`;return`<div class="box"><b>${esc(g.n.join(', '))}</b>${k==='sdc'?line('Base','8'):''}${line('Proficiency bonus',sg(profBonus(c)))}${line(g.ab,sg(abMod(c,g.ab)))}${x?line('Item bonus, from your sheet',sg(x)):''}${modLines()}<div class="fxr tot"><span>Total</span><b>${k==='sdc'?g.dc:sg(g.atk)+badge(c,k)}</b></div></div>`}).join('')}${rollNote(c,k)}${exSwitch(k)}${act}`;
 if(k==='ac'){const t=stat5(c,'ac'),g=gearAc(c),V=s.val.ac,rest=t.base-g.v,imp=c.imp&&V!==undefined;
  return`<h2>AC</h2><div class="box">${g.L.map(([n,x],i)=>line(esc(n),i?sg(x):x)).join('')}${modLines()}${rest?line(imp?'Not explained yet, from your sheet':'Set by hand',sg(rest)):''}<div class="fxr tot"><span>Total</span><b>${t.v}</b></div></div>
  ${fxRows(c)}${imp?`<p><small>Your sheet says ${V}.${rest?` It does not say where ${sg(rest)} of that comes from. When you know, add it as a bonus and pick “Yes, it is in them”, and the total stays the same.`:''}</small></p>`:''}
  ${imp&&gearAc(c,c.abil).v!==s.acg?`<div class="act"><button data-a="acm">What I wear now is what my sheet’s ${V} counts</button></div>`:''}
  ${st('Adjust by hand',sg(rest),'base')}<div class="act"><button class="go" data-a="mnew" data-v="ac">Add a bonus or set a number</button><button data-a="tab" data-v="sheet" data-s="gear">Change armor or shield in Gear</button></div>`}
 const t=stat5(c,k),f=/^(ac|speed|hp|pass)/.test(k)?x=>x:sg,p=s.prof[profKey(k)]||0,pr=/^(save|skill|pass):/.test(k);
 if(pr||k==='init'){const P=partsOf(c,k),V=s.val[k],imp=c.imp&&V!==undefined,rest=t.base-P.v,add=JSON.parse(c.imp||'{}').sh?.val?.[k]===V;
  return`<h2>${esc(statName(k))}</h2><div class="box">${P.L.map(([n,x,g])=>line(esc(n),g?sg(x):x)).join('')}${modLines()}${rest?line(imp&&add?'Not explained yet, from your sheet':'Set by hand',sg(rest)):''}<div class="fxr tot"><span>Total</span><b>${f(t.v)}${k.startsWith('pass:')?'':badge(c,k)}</b></div></div>${rollNote(c,k)}
  ${imp&&add?`<p><small>Your sheet says ${f(V)}.${rest>0?` It does not say where ${sg(rest)} of that comes from. When you know, add it as a bonus and pick “Yes, it is in them”, and the total stays the same.`:rest<0?` That is ${-rest} less than these parts add up to, so one of them may not be counted on your sheet.`:''}</small></p>`:''}
  ${pr?'<div class="cap">Proficiency</div>'+segs('p',k.startsWith('save')?[[0,'No'],[1,'Yes']]:[[0,'None'],[.5,'Half'],[1,'Proficient'],[2,'Expert']],{p},'prof'):''}${st('Adjust by hand',sg(rest),'base')}${act}`}
 return`<h2>${esc(statName(k))}</h2><div class="box">${line(s.val[k]!==undefined?'From your sheet':'Worked out',f(t.base))}${modLines()}<div class="fxr tot"><span>Total</span><b>${f(t.v)}${k.startsWith('pass:')?'':badge(c,k)}</b></div></div>${rollNote(c,k)}
 ${/^(ac|speed)$/.test(k)?st('Adjust by hand',t.base,'base'):''}
 ${act}`}
const charStep=(name,val,k,i,num)=>`<div class="step"><span>${name}</span><div><button data-a="${k}" data-i="${i}" data-d="-1" aria-label="${name}, ${num?'less':'previous'}">${num?'−':'‹'}</button><b>${esc(val)}</b><button data-a="${k}" data-i="${i}" data-d="1" aria-label="${name}, ${num?'more':'next'}">${num?'+':'›'}</button></div></div>`;
// Feats and items that bring spells, below the levels of every character.
function charMore(c){const step=charStep;
 const feats=()=>`<div class="cls long"><b>Feats and features</b>${c.feats.map((f,i)=>{const F=featDef(f);return `<div class="slots"${APP?` data-h="feat" data-hn="${esc(f.id)}" data-l="frm" data-li="${i}" data-ll="Delete"`:''}><span><b>${esc(f.id)}</b>${F.need(c)?F.note?`<small>${F.note}</small>`:'':`<small class="con">Needs ${F.req}</small>`}</span>${APP?'':`<button class="x" data-a="frm" data-i="${i}">Delete</button>`}</div>${F.ab||F.none?'':step('Casts with',f.ab,'fab',i)}`}).join('')||'<p>None yet.</p>'}<div class="act"><button data-a="featlist">Add a feat or feature</button></div></div>`;
 return feats()+(c.gear.length?`<div class="cls long"><b>Items and other spell sources</b>${c.gear.map((g,i)=>`<div class="slots"${APP?` data-h="gear" data-hn="${esc(g.n)}" data-l="grm" data-li="${i}" data-ll="Delete"`:''}><button class="nmb" data-a="gedit" data-i="${i}"><b>${esc(g.n)}</b><small>${(c.prep['gear:'+g.k]||[]).length} of ${g.spells.length} spells kept</small></button>${APP?'':`<button class="x" data-a="grm" data-i="${i}">Delete</button>`}</div>`).join('')}</div>`:'')+(APP&&(c.feats.length||c.gear.length)?`<p style="padding-top:8px"><small>${byHow(`Swipe a feat${c.gear.length?' or an item':''} left to delete it.`,'Use ⋯ to delete one.')}</small></p>`:'')}
function vCharHand(){const c=ch(),t=totalLevel(c),step=charStep;
 const species=()=>{const S=SPECIES[c.species.id];return `<div class="cls">${step('Species',c.species.id,'spc',0)}<label>What you call it<input data-spn="1" maxlength="40" value="${esc(c.species.nm||'')}" placeholder="${c.species.id==='Other species'?'Warforged':esc(c.species.id)}"></label>${S.lins?step(c.species.id==='Tiefling'?'Legacy':'Lineage',c.species.lin,'lin',0):''}${S.pick?step('Casts with',c.species.ab,'sab',0):''}${APP?handPick('species',0):''}</div>`};
 const hp=()=>`<div class="cls">${step(c.tk.max?'Maximum HP':'Maximum HP (estimate)',ownHp(c),'maxhp',0,1)}<div class="half"><button data-a="maxhp" data-d="-10">10 fewer</button><button data-a="maxhp" data-d="10">10 more</button></div></div>`;
 return(APP?`<label>Name<input data-name="1" maxlength="40" value="${esc(c.name||'')}"></label>`:'')+c.classes.map((k,i)=>{const K={...CLASSES[k.id],prep:castAs(k).prep},subs=Object.keys(K.subs);
  return `<div class="cls">${step('Class',cname(k),'cid',i)}${step('Level',k.lv,'clv',i,1)}${isOwn(k)?`<div class="act" style="margin:4px 0"><button data-a="kedit" data-i="${i}">${k.nm?`Edit ${esc(k.nm)}`:'Set up this class'}</button></div>`:''}${k.lv>=3&&k.id!=='non-caster'?(subs.length?step('Subclass',k.sub||k.subn||'Other','csub',i):k.subn?`<div class="slots"><span>Subclass</span><b>${esc(k.subn)}</b></div>`:'')+(k.sub?'':`<div class="act" style="margin:4px 0"><button data-a="sedit" data-i="${i}">${k.subn?`Edit ${esc(k.subn)}`:'Name this subclass and its spells'}</button></div>`):''}${APP?handPick('sub',i,k)+(isOwn(k)?handPick('class',i,k):''):''}${K.prep?`<small>${count(k,'prep')[1]} spells up to level ${maxSpell(k)}</small>`:''}${c.classes.length>1?`<div class="act"><button data-a="rm" data-i="${i}">Delete this class</button></div>`:''}</div>`}).join('')+
 hp()+species()+charMore(c)+
 `<p style="padding-top:8px"><b>Character level ${t}</b>${t>=20?', the maximum':''}</p><p><small>Ability scores are on the Stats tab. Tap one to change it.</small></p><div class="act"><button data-a="addc" ${t>=20||c.classes.length>=10?'disabled':''}>Add another class</button>${APP?c.imp?'<button data-a="reset">Go back to the last import</button>':'':'<button data-a="reset">Reset this character</button>'}</div>`}
const handPick=(k,i,w)=>{const L=k==='species'?spcList().filter(o=>o.own):k==='class'?classList().filter(o=>o.own):w.lv>=3?subList(w.key||w.id).filter(o=>o.own&&o.n!==w.subn):[];return L.length?pick(k==='species'?'Or from your database':k==='class'?'Fill in from your database':'Subclass from your database',ownG(L),'',x=>{const o=L.find(o=>o.n===x);if(o)takeEnt(k,o,i)},{calm:1}):''};
function vFeats(){const c=ch(),own=APP?ftList().filter(f=>f.own&&!Object.hasOwn(FEATS,f.n)&&!c.feats.some(x=>x.id===f.n)&&giveOf(f)):[];return `<h2>Add a feat or feature</h2>${own.length?pick('From your database',ownG(own),'',x=>{const f=own.find(f=>f.n===x);if(!f)return;V.m.tab='char';edit(V.m,{kind:'feat',dbf:f.n,n:f.n,x:plainX(f.x)})},{calm:1}):''}<p>Only the ones that change your spells are listed. Others can be added under Features.</p><div class="act long">`+Object.entries(FEATS).map(([id,F])=>{const got=c.feats.some(f=>f.id===id),ok=F.need(c);return `<button data-a="fadd" data-v="${esc(id)}" ${got||!ok?'disabled':''}>${esc(id)}${got?'<br><small>Added</small>':F.req?`<br><small>Needs ${F.req}</small>`:''}</button>`}).join('')+'</div>'}
const FIELDS={n:'Name',t:'Casting time',r:'Range',d:'Duration',a:'Attack or save',k:'Components',bk:'Book'};
const OWNERS=Object.keys(CLASSES).filter(k=>CLASSES[k].prep);
// All spells of a class, copied from a web page: the ones that are not here yet can be added without their text.
const listKinds=()=>[...OWNERS,...otherNames()],blankText='<p>This spell still needs its description.</p>';
function findMissing(v){const o=v.pl,own=!Object.hasOwn(CLASSES,o.cls),has=s=>own?(s.oc||[]).includes(o.cls):s.c.includes(o.cls);o.F=[];o.free=[];o.have=0;o.tag=[];
 for(const q of o.L){const s=findSpell(q.n,st.lib.filter(s=>!srdOf(s.n))),f=!s&&findSpell(q.n,SRDS);if(s){if(has(s))o.have++;else o.tag.push(s.n)}else if(f)o.free.push(f.n);else o.F.push(q)}
 o.F.sort((a,b)=>a.l-b.l||a.n.localeCompare(b.n));o.off=[]}
function vList(v){const o=v.pl,nm=upFirst(o.cls);
 if(!o.F)return`<h2>Add a class’s spell list</h2><p>This finds the spells you do not have yet.</p><ol><li>Pick the class.</li><li>Open <a href="https://www.dndbeyond.com/spells/class/${OWNERS.includes(o.cls)||o.cls==='artificer'?o.cls:''}" target="_blank" rel="noopener">its spell list on D&amp;D Beyond</a>, which has them all on one page.</li><li>Select the whole page (Ctrl+A on a computer), copy it and paste it below.</li></ol>${v.err?`<p class="con" role="alert">${esc(v.err)}</p>`:''}
 <div class="own"><small>Class</small><div class="seg">${listKinds().map(k=>`<button data-a="plcls" data-v="${esc(k)}" aria-pressed="${o.cls===k}">${esc(upper(k))}</button>`).join('')}</div></div>
 <label>The copied page<textarea id="${v.id}-raw" data-f="raw" rows="5">${esc(v.draft.raw)}</textarea></label>`;
 let last=-1;const on=o.F.length-o.off.length,S=(n,t)=>`${n} ${n===1?t:t+'s'}`;
 return`<h2>${esc(upper(o.cls))}: ${S(o.F.length,'spell')} missing</h2><p>${S(o.L.length,'spell')} read. You already have ${o.have+o.tag.length}, and ${o.free.length} more ${o.free.length===1?'is':'are'} in the free rules.${o.tag.length?` ${S(o.tag.length,'spell')} you have will also be marked ${esc(upper(o.cls))}: ${esc(o.tag.join(', '))}.`:''}</p>${o.F.length?`<p>What is ticked is added with the tag “needs description”. The page also lists books you may not own, so untick what you cannot open.</p><div class="seg"><button data-a="plall" data-v="1" aria-pressed="${on===o.F.length}">All</button><button data-a="plall" data-v="" aria-pressed="${!on}">None</button></div>`:''}${o.F.map(q=>{const h=q.l!==last?`<h3>${q.l?'Level '+q.l:'Cantrips'}</h3>`:'';last=q.l;const y=!o.off.includes(q.n);return`${h}<div class="row"><button class="bx" role="checkbox" aria-checked="${y}" aria-label="Add ${esc(q.n)}" data-a="pltick" data-v="${esc(q.n)}"><i>${y?'✓':''}</i></button><button class="nm" data-a="pltick" data-v="${esc(q.n)}" tabindex="-1"><span><b>${esc(q.n)}${tags(q)}</b><small>${esc([q.s,q.t].filter(Boolean).join(', '))}</small></span></button></div>`}).join('')}`}
const listFoot=v=>{const o=v.pl,n=o.F?o.F.length-o.off.length:0;return`<div class="act half"><button data-a="${o.F?'plback':'back'}">${o.F?'Back':'Cancel'}</button>${!o.F?'<button class="go" data-a="plread">Find what is missing</button>':`<button class="go" data-a="pladd" ${n||o.tag.length?'':'disabled'}>${n?`Add ${n} spell${n===1?'':'s'}`:o.tag.length?'Mark them':'Nothing to add'}</button>`}</div>`};
function vPaste(v){return `<h2>Paste ${v.pfor?esc(v.pfor):'a spell'}</h2><p>Copy one spell from a book you own, from its name to the end of the description, and paste it here.</p>${v.err?`<p class="con" role="alert">${esc(v.err)}</p>`:''}
 <label>Spell text<textarea id="${v.id}-raw" data-f="raw" rows="4">${esc(v.draft.raw)}</textarea></label><small>It stays in this browser, for your own use.</small>`}
const DONE='<div class="act"><button data-a="back">Done</button></div>';
const addFoot=v=>{const n=v.queue?.length;return`<div class="act half"><button data-a="${n?'skip':'back'}">${n?'Skip this one':'Cancel'}</button><button class="go" data-a="saveSpell">${n?'Save, then next':'Save'}</button></div>${n?`<div class="act" style="margin-top:8px"><button data-a="saveAll">Save all ${n+1} without checking</button></div>`:''}`};
function vAdd(v){const d=v.draft,f=(k,ph)=>`<label>${FIELDS[k]}<input id="${v.id}-${k}" data-f="${k}" value="${esc(d[k])}" placeholder="${ph||''}"></label>`,cant=+d.l===0;
 const opt=(k,o)=>o.map(([x,y])=>`<option value="${x}" ${String(d[k])===String(x)?'selected':''}>${y}</option>`).join(''),yn=[[0,'No'],[1,'Yes']];
 const er=i=>`<div class="tri"><label>Effect<input id="${v.id}-fl${i}" data-f="fl${i}" value="${esc(d['fl'+i])}" placeholder="${i?'':'Fire'}"></label><label>${cant?'Dice':'Amount'}<input id="${v.id}-fb${i}" data-f="fb${i}" value="${esc(d['fb'+i])}" placeholder="${i?'':cant?'1d10':'3d6'}"></label><label>${cant?'At 5, 11, 17':'Per slot level'}<input id="${v.id}-fi${i}" data-f="fi${i}" value="${esc(d['fi'+i])}" placeholder="${i?'':cant?'2d10, 3d10, 4d10':'1d6'}"></label></div>`;
 return `<h2>${v.queue?.length?`Check this, then save (${v.queue.length} more to go)`:v.read?'Check this, then save':d.old?'Edit this spell':'Type in a spell'}</h2>${v.err?`<p class="con" role="alert">${esc(v.err)}</p>`:''}${v.read?.length?`<div class="box">${v.read.map(x=>`<div>${esc(x)}</div>`).join('')}</div>`:''}${v.read&&last?.k==='spell'&&last.F.length<12?moreHint():''}${d.old&&srdOf(d.old)?f('n')+`<p><small>From the free rules${d.n.trim()===d.old?'':`, where its name is ${esc(d.old)}`}. Your version is used for every character, and you can go back to the original.${/ \| /.test(d.x+d.up)?' In tables, | stands between the columns.':''}</small></p>`:f('n')}
 <div class="half"><label>Level<select id="${v.id}-l" data-f="l">${opt('l',Array.from({length:10},(_,i)=>[i,i||'Cantrip']))}</select></label>${f('a','DEX save')}</div>
 <div class="own"><small>Who can use it</small><div class="seg">${OWNERS.map(k=>`<button data-a="dc" data-v="${k}" aria-pressed="${d.c.includes(k)}">${cap(k)}</button>`).join('')}${[...new Set([...otherNames(),...(d.oc||[])])].map(k=>`<button data-a="doc" data-v="${esc(k)}" aria-pressed="${!!d.oc?.includes(k)}">${esc(upper(k))}</button>`).join('')}</div></div>
 <div class="half">${f('t')}${f('r')}</div>${f('k')}${f('d')}
 <div class="half"><label>Concentration<select id="${v.id}-con" data-f="con">${opt('con',yn)}</select></label><label>Ritual<select id="${v.id}-rit" data-f="rit">${opt('rit',yn)}</select></label></div>
 ${(cant?[0]:[0,1,2]).map(er).join('')}
 <label>What it does<textarea id="${v.id}-x" data-f="x" rows="5">${esc(d.x)}</textarea></label>
 <label>${cant?'Cantrip upgrade':'Using a higher-level slot'}<textarea id="${v.id}-up" data-f="up" rows="3">${esc(d.up)}</textarea></label>${PALS.some(o=>o.s===d.old)?'':`<label>Stat block, if it summons something<textarea id="${v.id}-sb" data-f="sb" rows="${d.sb?12:2}" placeholder="Its name&#10;Large Dragon, Neutral&#10;AC 14 + the spell’s level&#10;HP 50 + 10 for each spell level above 5">${esc(d.sb||'')}</textarea></label><p><small>Casting the spell then adds the creature to Track. Write (Fey Only) after what belongs to one form, and the app asks which form it is.</small></p>`}${f('bk','Player’s Handbook, p. 12')}`}
// The book an entry is from, as "Title" or "Title, p. 12". A copied page ends with it.
function bookOf(b){return String(b||'').replace(/,? pp?\. ?\d[\d–-]*$/,'').trim()}
function bkOf(e){return(e.s||e.o||e).bk||''}
function bookIn(raw){for(const l of String(raw||'').split('\n').reverse()){const m=/^\W*(?:source:?\s*)?([A-Z][^.;]{2,70}?),? (?:pg|pp?|page)\.? ?(\d{1,3})\W*$/i.exec(l.trim());if(m)return m[1].trim()+', p. '+m[2]}return''}
const bookP=b=>b?`<p class="src">From ${esc(b.replace(bookOf(b),bookT(bookOf(b))))}</p>`:'';
const untag=t=>String(t||'').replace(/<\/t[dh]><t[dh]>/g,' | ').replace(/<\/(p|h4|tr)>/g,'\n').replace(/<[^>]*>/g,'').trim();
function cells(x,k){return`<tr>${x.split(/ ?\| ?/).map(y=>`<${k}>${y}</${k}>`).join('')}</tr>`}
function isRow(x){return/\S \| /.test(x||'')}
// Two or more lines with " | " in them are a table, with its headings in the first.
function paras(t){const L=String(t||'').split(/\n+/).map(p=>p.trim().replace(/[<>]/g,'')).filter(Boolean);let o='';for(let i=0;i<L.length;i++){let j=i;while(isRow(L[j]))j++;if(j-i>1){o+='<table>'+L.slice(i,j).map((x,n)=>cells(x,n?'td':'th')).join('')+'</table>';i=j-1}else o+=`<p>${L[i]}</p>`}return o};
// Plain text of a feature or an item, with its tables drawn as tables.
function preT(t,a=""){t=String(t||'');const P=s=>s.trim()||!t?`<p class="pre"${a}>${esc(s)}</p>`:'';let o='',at=0;for(const m of t.matchAll(/(?:^[^\n]*\S \| [^\n]*(?:\n+|$(?![^]))){2,}/gm)){o+=P(t.slice(at,m.index).replace(/\n+$/,''))+'<table>'+m[0].split(/\n+/).filter(Boolean).map((x,n)=>cells(esc(x),n?'td':'th')).join('')+'</table>';at=m.index+m[0].length}return o+(at?P(t.slice(at)):P(t))}
// Classes that are not in the free rules, by name: the artificer, and every class the player has made.
const otherNames=()=>[...new Set(['artificer',...st.chars.flatMap(c=>c.classes).filter(ownCasts).map(k=>String(k.nm||'').trim().toLowerCase()),...(st.db?.class||[]).filter(o=>OWNPREP[o.ty]).map(o=>o.n.trim().toLowerCase())])].filter(x=>x&&!Object.hasOwn(CLASSES,x)),otherIn=t=>otherNames().filter(x=>new RegExp('(^|[^a-z])'+x.replace(/[^a-z0-9 ]/g,'.')+'($|[^a-z])','i').test(t||''));
const toDraft=s=>{const d={old:s.n,n:dn(s),l:s.l,c:[...s.c],oc:[...(s.oc||[])],t:s.t,r:s.r,d:s.d,k:s.k,con:s.con,rit:s.rit||0,a:s.a,x:isBlank(s)?'':untag(s.x),up:untag(s.up),sb:s.sb||'',bk:s.bk||''};
 const R=s.cu?[[s.cu[0],s.cu[1][0],s.cu[1].slice(1).join(', ')]]:(s.u||[]).filter(e=>typeof e[1]!=='object').map(e=>[e[0],e[1]+e.slice(3).map(x=>x==='m'?' + mod':' + '+parseInt(x)).join(''),e[2]||'']);
 return rowsIn(d,R)};
// Edited text keeps the bold words, headings and tables of every line that was not changed. " | " parts the cells of a table.
function reText(t,was){if(was&&t.trim()===untag(was))return was;const O=[...String(was||'').matchAll(/<(p|h4|tr)>(.*?)<\/\1>/gs)].map(m=>({g:m[1],h:m[0],t:untag(m[0])})),L=t.split(/\n+/).map(x=>x.trim().replace(/[<>]/g,'')).filter(Boolean);
 if(!O.some(o=>o.g!=='p'||/<[bi]>/.test(o.h)))return paras(t);
 let out='',tab=0;L.forEach((x,i)=>{const o=O.find(o=>o.t===x),at=O.length===L.length?O[i].g:'',row=o?o.g==='tr':/ \| /.test(x);if(tab&&(!row||o&&/<th>/.test(o.h))){out+='</table>';tab=0}if(row&&!tab)out+='<table>';
  if(o)out+=o.h;else if(row){const k=tab?'td':'th';out+=`<tr>${x.split(/ ?\| ?/).map(y=>`<${k}>${y}</${k}>`).join('')}</tr>`}else if(at==='h4')out+=`<h4>${x}</h4>`;
  else{const b=O.map(o=>/^<p>((?:<[bi]>)+[^<]+(?:<\/[bi]>)+)/.exec(o.h)?.[1]).find(b=>b&&x.startsWith(untag(b)));out+=`<p>${b?b+x.slice(untag(b).length):x}</p>`}tab=row});
 return out+(tab?'</table>':'')}
const rowsIn=(d,R)=>{for(let i=0;i<3;i++){const e=R[i]||[];d['fl'+i]=e[0]||'';d['fb'+i]=String(e[1]??'');d['fi'+i]=String(e[2]||'')}return d};
// "2d8 + mod" becomes the dice plus its extras; plain numbers work too.
function amount(t){t=String(t||'').trim();if(!t)return['',[]];if(/^\d+$/.test(t))return[+t,[]];
 const m=/^(\d*d\d+)((?:\s*\+\s*(?:\d+|mod))*)$/i.exec(t);return m&&[m[1].toLowerCase(),(m[2].match(/\d+|mod/gi)||[]).map(x=>/mod/i.test(x)?'m':'+'+x)]}

/* characters menu, backup (the installed app only) */
const blankChar=()=>tidy({...mk([{id:'wizard',lv:1,sub:''}],{},{}),name:'New character',abil:{Intelligence:3,Wisdom:0,Charisma:0}});
const xpOf=v=>v.xp==='rest'?'rest':st.chars[v.xp]?+v.xp:st.cur;
// The player's two colors: a for filled buttons and boxes, b for the background. The rest follows from them.
// Colors that mean something (advantage, proficiency, saves, damage) never change, so the background stays dark enough for them.
const COLS={a:[['#e8b04a','Gold'],['#e58f5c','Copper'],['#f08a9b','Rose'],['#b79af0','Violet'],['#6fb1f2','Blue'],['#4fc4b5','Teal'],['#8cc56a','Green'],['#c9c6cf','Silver']],b:[['#17141d','Midnight'],['#000000','Black'],['#232528','Charcoal'],['#12264d','Navy'],['#112e20','Forest'],['#45141f','Wine'],['#33184c','Plum'],['#332211','Brown']]};
const isCol=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x),cleanCol=o=>{const r={};for(const k in COLS)if(isCol(o?.[k])&&o[k].toLowerCase()!==COLS[k][0][0])r[k]=o[k].toLowerCase();return r};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(h,to,f)=>{const t=rgb(to);return'#'+rgb(h).map((n,i)=>Math.round(n+(t[i]-n)*f).toString(16).padStart(2,'0')).join('')},
 lum=h=>rgb(h).reduce((t,n,i)=>{n/=255;return t+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)},0),ratio=(x,y)=>{const[a,b]=[lum(x),lum(y)].sort((m,n)=>n-m);return(a+.05)/(b+.05)};
const toned=(h,to,ok)=>{let c=h;for(let i=1;i<=50&&!ok(c);i++)c=mix(h,to,i/50);return c};
const colOf=k=>st.col?.[k]||COLS[k][0][0];
function paint(){if(!APP)return;const el=document.querySelector('[data-dev=m]'),own=cleanCol(st.col),P=(k,v)=>v?el.style.setProperty(k,v):el.style.removeProperty(k),b=toned(colOf('b'),'#000000',c=>lum(c)<=.045),a=toned(colOf('a'),'#ffffff',c=>ratio(c,b)>=4.5&&ratio(c,mix(b,'#ffffff',.08))>=4.5);
 P('--bg',own.b&&b);P('--soft',own.b&&mix(b,'#ffffff',.08));P('--line',own.b&&mix(b,'#ffffff',.33));P('--sel',(own.a||own.b)&&a);P('--selt',(own.a||own.b)&&(own.b&&ratio(b,a)>=4.5?b:'#17141d'));
 document.documentElement.style.background=own.b?b:'';document.querySelector('meta[name=theme-color]')?.setAttribute('content',b);
 for(const x of el.querySelectorAll('[data-a=col]'))x.setAttribute('aria-pressed',x.dataset.v===colOf(x.dataset.k));
 for(const x of el.querySelectorAll('[data-col]')){const k=x.dataset.col,c=colOf(k);x.value=c;x.parentNode.classList.toggle('on',!COLS[k].some(o=>o[0]===c))}}
const setCol=(k,v)=>{st.col=cleanCol({...st.col,[k]:v});save();paint()};
const vCols=()=>`<h3>Colors</h3>${[['a','Buttons and boxes'],['b','Background']].map(([k,t])=>`<div class="cap" style="margin:8px 0 6px">${t}</div><div class="sws" role="group" aria-label="${t}">${COLS[k].map(([c,n])=>`<button data-a="col" data-k="${k}" data-v="${c}" style="background:${c}" aria-label="${n}" aria-pressed="${c===colOf(k)}"></button>`).join('')}<label class="btn cus${COLS[k].some(o=>o[0]===colOf(k))?'':' on'}">Custom<input type="color" data-col="${k}" value="${colOf(k)}" aria-label="Custom color, ${t.toLowerCase()}"></label></div>`).join('')}<p style="padding-top:6px"><small>A custom color is made lighter or darker if text would be hard to read.</small></p>`;
// A tree: release notes, then versions, then the changes in one.
function vNotes(v){const on=!!v.rn,o=v.rv||[],L=v.rna?NOTES:NOTES.slice(0,10),sign=x=>`<i aria-hidden="true">${x?'−':'+'}</i>`,day=t=>new Date(t*1000).toLocaleString([],{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
 return`<div class="rfg rnl"><button class="rfb" data-a="rnotes" aria-expanded="${on}"><b>Release notes</b><span>${NOTES.length} ${sign(on)}</span></button>${on?L.map(([n,t,h,C])=>{const x=o.includes(n);return`<div class="rnv"><button data-a="rnote" data-k="${n}" aria-expanded="${x}"><span><b>${n}. ${esc(h)}</b><small>${day(t)}${n===NOTES[0][0]?', the version you have':''}</small></span>${sign(x)}</button>${x?`<ul>${C.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}</div>`}).join('')+(L.length<NOTES.length?`<div class="act"><button data-a="rnall">Show ${NOTES.length-L.length} older versions</button></div>`:''):''}</div>`}
const vBackup=v=>`<p>Everything is kept only on this device. Save a backup now and then, or to move to another device.</p>
 ${st.saved?`<p>Last backup: ${esc(new Date(st.saved).toLocaleDateString())}</p>`:''}<div class="act half"><button data-a="bsave" ${st.chars.length?'':'disabled'}>Save a backup</button><label class="btn" for="bak">Restore a backup</label></div>
 ${st.chars.length?`<h3>One character, or everything else</h3><p style="padding-top:6px">Move or share one character. Its file brings along the spells and database entries you added that it uses. Importing never touches your other characters.</p>
 <label>What to export<select data-xp="1">${st.chars.map((c,i)=>`<option value="${i}" ${String(xpOf(v))===String(i)?'selected':''}>${esc(c.name||label(c))}</option>`).join('')}<option value="rest" ${xpOf(v)==='rest'?'selected':''}>Everything else: ${st.lib.length} added or changed spell${st.lib.length===1?'':'s'}, the database and settings</option></select></label>`:'<h3>From another device</h3>'}
 <div class="act ${st.chars.length?'half':''}">${st.chars.length?'<button data-a="xport">Export</button>':''}<label class="btn" for="one">Import ${st.chars.length?'a file':'one character or added spells'}</label></div>`;
const vSettings=v=>`${vCols()}
 <h3>This app</h3><div class="slots"><span><b>Concentration spells at once</b><small>The 2024 rules allow 1. Set it to your table's rule.</small></span><div>${[1,2,3].map(n=>`<button data-a="cmax" data-v="${n}" aria-pressed="${n===conMax()}" aria-label="${n} at once">${n}</button>`).join('')}</div></div><div class="slots"><span><b>Keep the screen on</b><small>While the app is open. Uses more battery.</small></span><div><button data-a="awake" aria-pressed="${!!st.awake}" aria-label="Keep the screen on">${st.awake?'On':'Off'}</button></div></div>
 <div class="act">${takeNew?'<button class="go" data-a="upgo">Update to the new version</button>':'<button data-a="checkup">Check for a new version</button>'}</div>${newer?`<p role="status">${newer}</p>`:''}${vNotes(v)}
 <p style="padding-top:8px"><small>5e Sheet, version ${NOTES[0][0]} (${esc(document.body.dataset.v||'preview')}). This work includes material from the System Reference Document 5.2 (“SRD 5.2”) by Wizards of the Coast LLC, available at <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noopener">dndbeyond.com/srd</a>. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noopener">creativecommons.org/licenses/by/4.0/legalcode</a>. Spell text has been reformatted and the upcast figures were worked out from it. Pictures are read with <a href="https://github.com/naptha/tesseract.js" target="_blank" rel="noopener">Tesseract</a> (Apache License 2.0).</small></p>`;
// A backup is a file, so everything in it is checked before it is used.
const mine5=o=>({...(o?.bl?{bl:1}:{}),...(o?.one?{one:1}:{}),...(typeof o?.sc==='string'&&o.sc?{sc:o.sc.slice(0,200)}:{}),...(Number.isInteger(o?.sl)&&o.sl>=0&&o.sl<10?{sl:o.sl}:{}),...(typeof o?.of==='string'?{of:o.of.slice(0,200)}:{}),...(o?.me?{me:1}:{}),...(o?.gt?{gt:1}:{}),...(o?.cu?{cu:1}:{}),...(o?.us?{us:1}:{}),...(typeof o?.o==='string'?{o:o.o.slice(0,200)}:{})});
function cleanSheet(x){
 const s=blankSheet();if(!x||typeof x!=='object')return s;const T=(v,n=300)=>typeof v==='string'?v.slice(0,n):'',N=v=>Number.isFinite(+v)?Math.max(-9999,Math.min(1e7,+v)):0,L=v=>(Array.isArray(v)?v:[]).slice(0,400),nums=o=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).slice(0,80).map(([k,v])=>[k,N(v)]));
 for(const k of['score','prof','val','coin'])s[k]=nums(x[k]);if(Number.isFinite(x.acg))s.acg=N(x.acg);if(Array.isArray(x.svg))s.svg=L(x.svg).filter(n=>typeof n==='string').map(n=>T(n));if(x.at&&typeof x.at==='object')s.at={abil:nums(x.at.abil),prof:nums(x.at.prof),pb:N(x.at.pb)};
 s.atk=L(x.atk).map(o=>({...mine5(o),n:T(o?.n),hit:T(o?.hit),dmg:T(o?.dmg),x:T(o?.x,2000)}));s.eq=L(x.eq).map(o=>({...mine5(o),n:T(o?.n),q:N(o?.q),at:o?.at?1:0,...(Number.isInteger(o?.b)&&o.b>0?{b:o.b}:{}),...(o?.w===undefined?{}:{w:o.w?1:0}),...(o?.ak?{ak:1}:{}),...(o?.ra===undefined||o?.ra===null?{}:{ra:o.ra?1:0}),...(/^(light|medium|heavy|shield|base|plus)$/.test(o?.ac?.t)?{ac:{t:o.ac.t,v:Math.max(-99,Math.min(99,Math.round(N(o.ac.v))))}}:{}),...(o?.x?{x:T(o.x,30000)}:{})}));s.feat=L(x.feat).map(o=>({...mine5(o),n:T(o?.n),g:T(o?.g),x:T(o?.x,30000),...(Number.isInteger(o?.ft)?{ft:o.ft}:{}),...(o?.fa?.A?{fa:{A:cleanFa(o.fa.A),...(Number.isInteger(o.fa.u?.i)?{u:{i:o.fa.u.i,p:L(o.fa.u.p).filter(e=>Array.isArray(e)&&/^(save|skill):/.test(e[0])).map(e=>[T(e[0]),N(e[1],0,2),N(e[2],0,2)]),t:L(o.fa.u.t).filter(Array.isArray).map(e=>[T(e[0],20),T(e[1],200)])}}:{})}}:{})}));
 if(x.xp&&typeof x.xp==='object'){s.xp={};for(const[k,o]of Object.entries(x.xp).slice(0,60))s.xp[k]={sdc:N(o?.sdc),satk:N(o?.satk)}}
 for(const k in ABOUT)if(typeof x.about?.[k]==='string')s.about[k]=x.about[k].slice(0,20000);for(const[k,v]of Object.entries(x.text&&typeof x.text==='object'?x.text:{}).slice(0,20))s.text[k]=T(v,5000);return s}
const ab0=v=>INT_WIS_CHA.includes(v)?v:'Intelligence';
const BACKS=['short','long','dawn','level',''];
function cleanChar(x){if(x&&typeof x==='object')upgrade(x);
 const N=(v,a,b,z=0)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.max(a,Math.min(b,Math.trunc(+v))):z,T=(v,n=200)=>typeof v==='string'?v.slice(0,n):'',L=v=>Array.isArray(v)?v.slice(0,300):[];
 const nums=(o,b)=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).slice(0,300).map(([k,v])=>[k,N(v,0,b)]));
 const classes=L(x?.classes).filter(c=>Object.hasOwn(CLASSES,c?.id)).map(c=>({id:c.id,lv:N(c.lv,1,20,1),...(typeof c.key==='string'?{key:T(c.key,64)}:{}),sub:Object.hasOwn(CLASSES[c.id].subs,c.sub)?c.sub:'',...(c.subn?{subn:T(c.subn,60)}:{}),...(Array.isArray(c.alw)?{alw:L(c.alw).filter(n=>typeof n==='string')}:{}),...(!isOwn(c)&&Array.isArray(c.ml)&&c.ml.length?{ml:c.ml.slice(0,800).filter(n=>typeof n==='string').map(n=>T(n))}:{}),...(L(c.later).length?{later:L(c.later).map(e=>({lv:N(e?.lv,1,20,20),...(typeof e?.s==='string'?{s:T(e.s,200)}:{n:T(e?.n,200),x:T(e?.x,20000),q:T(e?.q,60),b:BACKS.includes(e?.b)?e.b:'long'})}))}:{}),...(c.cast&&canCast(c)?{cast:1,cl:Object.hasOwn(CLASSES,c.cl)&&CLASSES[c.cl].prep?c.cl:'wizard',ca:ab0(c.ca)}:{}),...(isOwn(c)?{nm:T(c.nm,40),hd:[6,8,10,12].includes(c.hd)?c.hd:8,ty:Object.hasOwn(OWNPREP,c.ty)?c.ty:'',cl:OWNERS.includes(c.cl)?c.cl:'',ca:ab0(c.ca),cn:N(c.cn,0,10),pd:N(c.pd,-15,15),ml:L(c.ml).filter(n=>typeof n==='string'),...(c.src?{src:T(c.src,60)}:{}),...(c.me?{me:1}:{})}:{}),...(c.id==='wizard'?Object.fromEntries(['book','bx'].filter(k=>Array.isArray(c[k])).map(k=>[k,c[k].slice(0,600).filter(n=>typeof n==='string')])):{}),...(c.id==='sorcerer'&&Array.isArray(c.mm)?{mm:[...new Set(c.mm.filter(n=>typeof n==='string').map(n=>n.slice(0,60)))].slice(0,20)}:{})}));if(!classes.length)return null;
 const s=x.species||{},sid=Object.hasOwn(SPECIES,s.id)?s.id:'Other species',lins=Object.keys(SPECIES[sid].lins||{}),ab=v=>INT_WIS_CHA.includes(v)?v:'Charisma',t=x.tk||{};
 const c={classes,...(Array.isArray(x.bags)?{bags:cleanBags(x.bags)}:{}),...(Array.isArray(x.pals)&&x.pals.length?{pals:cleanPals(x.pals)}:{}),...(x.ws&&typeof x.ws==='object'?{ws:{k:[...new Set(L(x.ws.k).filter(n=>typeof n==='string'&&n).map(n=>T(n)))].slice(0,40),...(x.ws.on&&typeof x.ws.on.n==='string'&&typeof x.ws.on.x==='string'?{on:{n:T(x.ws.on.n),m:T(x.ws.on.m),ac:N(x.ws.on.ac,1,40,10),sp:T(x.ws.on.sp),ini:T(x.ws.on.ini),hp:N(x.ws.on.hp,1,9999,1),x:T(x.ws.on.x,20000),...(ABIL.includes(x.ws.on.cs)?{cs:x.ws.on.cs,cn:T(x.ws.on.cn)}:{}),...(x.ws.on.g?{g:1}:{})}}:{})}}:{}),abil:Object.fromEntries(ABIL.map(k=>[k,N(x.abil?.[k],-5,10)])),prep:Object.fromEntries(Object.entries(x.prep&&typeof x.prep==='object'?x.prep:{}).slice(0,40).map(([k,v])=>[k,L(v).filter(n=>typeof n==='string')])),
  used:Array.from({length:9},(_,i)=>N(x.used?.[i],0,9)),...(Array.isArray(x.xs)?{xs:Array.from({length:9},(_,i)=>N(x.xs[i],0,9))}:{}),pactUsed:N(x.pactUsed,0,9),arcUsed:nums(x.arcUsed,1),freeUsed:nums(x.freeUsed,99),con:L(Array.isArray(x.con)?x.con:x.con?[x.con]:[]).filter(o=>typeof o?.n==='string').slice(0,3).map(o=>({n:T(o.n),lv:N(o.lv,0,9),...(o.off?{off:1}:{})})),
  gear:L(x.gear).filter(g=>typeof g?.n==='string'&&g.n).map(g=>({k:T(g.k)||T(g.n),n:T(g.n),ab:ab(g.ab),slots:g.slots?1:0,uses:N(g.uses??1,0,9),back:BACKS.includes(g.back)?g.back:'long',...(g.will?{will:1}:{}),...(g.me?{me:1}:{}),...(g.au?{au:1}:{}),...(g.dc?{dc:N(g.dc,1,40,10)}:{}),spells:L(g.spells).filter(n=>typeof n==='string')})),
  exb:nums(x.exb),
  defs:L(x.defs).filter(o=>Object.hasOwn(DEFS,o?.k)).map(o=>({k:o.k,n:T(o.n),to:L(o.to).filter(t=>typeof t==='string'&&t).map(t=>T(t,120)),on:o.on?1:0,...(typeof o.it==='string'?{it:T(o.it,200)}:{}),...(o.bl?{bl:1}:{}),...(Number.isInteger(o.ft)?{ft:o.ft}:{})})),
  mods:L(x.mods).map(m=>({n:T(m?.n),op:['set','adv','dis'].includes(m?.op)?m.op:'add',v:N(m?.v,-999,999),...(readDie(m?.d)?{d:readDie(m.d)}:{}),...(m?.lr?{lr:1}:{}),to:L(m?.to).filter(k=>typeof k==='string'&&(Object.hasOwn(TARGETS,k)||Object.hasOwn(ROLLS,k)||/^(save|skill|pass|abil):[A-Z][a-z A-Z]+$/.test(k))),on:m?.on?1:0,...(m?.bl?{bl:1}:{}),...(typeof m?.it==='string'?{it:T(m.it,200)}:{}),...(m?.inc?{inc:1}:{}),...(Number.isInteger(m?.ft)?{ft:m.ft}:{})})),hid:L(x.hid).filter(h=>typeof h==='string'),hide:L(x.hide).filter(h=>typeof h==='string'),lim:Object.fromEntries(Object.entries(x.lim&&typeof x.lim==='object'?x.lim:{}).slice(0,300).map(([k,o])=>[k,{max:N(o?.max,1,9999,1),...(o?.f?{f:T(o.f,60)}:{}),back:BACKS.includes(o?.back)?o.back:'long',...(o?.sh?{sh:1}:{})}])),...(x.swp&&typeof x.swp==='object'?{swp:Object.fromEntries(Object.entries(x.swp).slice(0,300).filter(([k,v])=>k.startsWith('gear:')&&k.includes('|')&&typeof v==='string'&&v).map(([k,v])=>[k,T(v)]))}:{}),moved:Object.fromEntries(Object.entries(x.moved&&typeof x.moved==='object'?x.moved:{}).slice(0,300).map(([k,v])=>[k,T(v)])),sh:cleanSheet(x.sh),
  feats:L(x.feats).filter(f=>f?.own?typeof f.id==='string'&&f.id&&!Object.hasOwn(FEATS,f.id):Object.hasOwn(FEATS,f?.id)).map(f=>({id:T(f.id,60),ab:ab(f.ab),...(f.bl?{bl:1}:{}),...(f.q?{q:1}:{}),...(f.own?{own:1,any:f.any?1:0,...(f.will?{will:1}:{}),fx:L(f.fx).filter(e=>Array.isArray(e)&&typeof e[0]==='string').map(e=>[T(e[0]),N(e[1],1,20,1),N(e[2],0,9)])}:{})})),species:{id:sid,lin:lins.includes(s.lin)?s.lin:lins[0]||'',ab:ab(s.ab),...(typeof s.nm==='string'&&s.nm?{nm:T(s.nm,40)}:{})},name:T(x.name,40),
  tk:{max:N(t.max,0,999),cur:t.cur===null||t.cur===undefined?null:N(t.cur,0,999),tmp:N(t.tmp,0,999),ok:N(t.ok,0,3),bad:N(t.bad,0,3),hd:nums(t.hd,20),use:nums(t.use,999),insp:N(t.insp,0,1),...(t.lvl?{lvl:N(t.lvl,1,20,1)}:{}),notes:T(t.notes,20000),rl:Object.fromEntries(Object.entries(t.rl&&typeof t.rl==='object'?t.rl:{}).slice(0,100).map(([k,e])=>[T(k),e?.off?{off:1}:{...([4,6,8,10,12,20].includes(e?.d)?{d:e.d}:Array.isArray(e?.c)?{c:L(e.c).filter(x=>typeof x==='string').map(x=>T(x,30)).slice(0,20)}:{}),...(e?.one?{one:1}:{}),...(Array.isArray(e?.v)?{v:L(e.v).slice(0,20).map(x=>typeof x==='number'?N(x,1,20,1):typeof x==='string'?T(x,30):null),s:L(e.s).slice(0,20).map(x=>x?1:0)}:{})}])),
   ovr:Object.fromEntries(Object.entries(t.ovr&&typeof t.ovr==='object'?t.ovr:{}).slice(0,100).map(([k,o])=>[k,o?.hide?{hide:1}:{max:N(o?.max,1,999,1),back:o?.back==='all'?'all':N(o?.back,0,1)}])),...(t.dn?{dn:t.dn===2?2:1}:{}),own:L(t.own).map(o=>({...mine5(o),n:T(o?.n),max:N(o?.max,1,9999,1),...(o?.f?{f:T(o.f,60)}:{}),back:BACKS.includes(o?.back)?o.back:'',...(o?.rc&&regainOf(T(o.rc,20))?{rc:T(o.rc,20)}:{}),...(Array.isArray(o?.sp)?{sp:L(o.sp).filter(e=>Array.isArray(e)&&typeof e[0]==='string').map(e=>{const a=N(e[1],0,99),l=N(e[3],0,9);return[T(e[0]),a,N(e[2],a,Math.min(99,a+8),a),...(l?[l]:[])]})}:{}),...(typeof o?.g==='string'?{g:T(o.g)}:{}),...(typeof o?.it==='string'?{it:T(o.it)}:{}),...(o?.due?{due:1}:{}),used:N(o?.used,0,9999)})),items:L(t.items).map(o=>({...mine5(o),n:T(o?.n),q:N(o?.q,0,9999),...(o?.x?{x:T(o.x,30000)}:{})})),mh:L(t.mh).filter(o=>typeof o?.n==='string').slice(0,30).map(o=>({n:T(o.n),v:N(o.v,-999,999),...(o.off?{off:1}:{}),...(o.stay?{stay:1}:{}),...(o.sp?{sp:1}:{}),...(o.roll&&rollOfText(T(o.roll,20))?{roll:T(o.roll,20)}:{})})),on:L(t.on).map(o=>({n:T(o?.n),d:T(o?.d),...(o?.off?{off:1}:{})}))}};
 if(typeof x.imp==='string'&&x.imp.length<1e6)c.imp=x.imp;const b=cleanPlan(x.b);if(b)c.b=b;return tidy(c)}
// Puts right what the picture reader once got wrong in spells that are already saved: the ritual symbol, a lone V, a stray letter in a roll, the material at the end of the text, tags and the class list of a web page, and a save that was only a bonus to saves.
// Once, for spells saved before the reader knew better: how many targets there are, and figures it used to leave out.
function refig(s){if(srdOf(s.n)||isBlank(s))return;
 // A cantrip whose growth was left in the description: it gets its figures for levels 5, 11 and 17.
 if(!s.l){const P=String(s.x||'').match(/<p>[^]*?<\/p>/g)||[],g=!s.up&&P.length>1&&P.join('')===s.x&&GROWS.test(P.at(-1).replace(/<[^>]*>/g,''))?P.pop():s.up,F=s.cu?.[1],T=x=>String(x||'').replace(/<\/p>/g,' ').replace(/<[^>]*>/g,'').trim();if(!g||F&&F.some(x=>x!==F[0]))return;
  if(!s.up){s.up=g;s.x=P.join('')}const r=cantripRows(T(s.x),T(g))[0],L=r?.[2]?.split(', ');if(L?.length===3)s.cu=[F&&s.cu[0]||r[0],[r[1],...L]];return}
 if(s.cu)return;for(const r of s.u||[])if(r[0]==='Hit Points'&&s.x?.includes(r[1]+' Temporary Hit Points'))r[0]='Temporary Hit Points';
 if(!s.up&&(s.u||!/\d Temporary Hit Points/.test(s.x)))return;const T=x=>String(x||'').replace(/<\/p>/g,' ').replace(/<[^>]*>/g,'').trim(),U=s.u||[],one=U.length===1&&U[0][0]==='Targets'&&U[0][1]===1;if(U.length&&!one)return;const R=upcastRows(T(s.x),T(s.up),s.l).filter(r=>r[1]!=='');if(!R.length||one&&R[0][0]!=='Targets')return;
 const L=R.map(r=>{const b=amount(r[1]),u=amount(r[2]);return b&&u&&!u[1].length&&b[0]!==''?[r[0],b[0],u[0]||0,...b[1]]:null});if(L.every(Boolean))s.u=L}
// A table by the numbers of a die that was read as one run of text: "d4 Color 1 Red 2 Blue 3 Green 4 Gray".
function unrun(t){t=t.replace(/^d[sS] /,'d8 ');const m=/^(\d?d(\d+)) ([A-Z][^|]{1,60}?) 1 (?=\S)/.exec(t);if(!m||+m[2]>20)return'';const R=[m[1]+' | '+m[3]];let at=m[0].length,a=1;while(a<=+m[2]){const r=new RegExp(' '+(a+1)+'(?:[-–](\\d+))? (?=\\S)','g');r.lastIndex=at;const q=a<+m[2]&&r.exec(t);if(!q&&a<+m[2])return'';R.push(a+' | '+t.slice(at,q?q.index:undefined).trim());if(!q)break;if(q[1])return'';at=q.index+q[0].length;a++}return R.every(x=>x.length<160)?R.join('\n'):''}
function mend(s){if(!s||typeof s.x!=='string')return s;let m;
 s.x=s.x.replace(/<p>(\d?d(?:\d+|[sS]) [A-Z][^<]*)<\/p>/g,(p,t)=>{const r=unrun(t);return r?paras(r):p});
 if(m=/^((?:bonus )?action|reaction|\d+ (?:minute|hour)s?)(?: [A-Z]| ?[@®©])$/i.exec(s.t||'')){s.t=m[1];s.rit=1}
 else if(s.rit&&(m=/^(\d+) (Minute|Hour)$/.exec(s.t||''))&&+m[1]>1){s.t+='s';s.rit=0}
 if(/^\\\S{0,3}$/.test(s.k||''))s.k='V';
 for(const k of['x','up'])if(typeof s[k]==='string')s[k]=s[k].replace(/\b(\d+d\d+)é/g,'$1');
 if((m=/\s*\*\s?-\s?\(([^()<]{3,200})\)\s*<\/p>$/.exec(s.x))&&/M$/.test(s.k||'')){s.k+=` (${m[1]})`;s.x=s.x.slice(0,m.index)+'</p>'}
 if((m=/<p>([a-z]+(?: [a-z]+){2,9})<\/p>$/.exec(s.x))&&/\b(abjuration|conjuration|divination|enchantment|evocation|illusion|necromancy|transmutation)\b/.test(m[1])&&/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|cantrip)\b/.test(m[1])&&m.index)s.x=s.x.slice(0,m.index);
 if((m=/<p>\W*Available(?: For:?)? ((?:artificer|bard|cleric|druid|monk|paladin|ranger|sorcerer|warlock|wizard)\b[^<]*)<\/p>$/i.exec(s.x))&&m.index){const w=m[1].toLowerCase();if(/\bartificer\b/.test(w))s.oc=[...new Set([...(s.oc||[]),'artificer'])];s.x=s.x.slice(0,m.index);s.c=[...new Set([...(s.c||[]),...Object.keys(CLASSES).filter(k=>CLASSES[k].prep&&!isOwn({id:k})&&new RegExp('\\b'+k+'\\b').test(w))])]}
 for(const k of['x','up'])if(s[k]){const P=s[k].match(/<p>[^]*?<\/p>/g)||[];if(P.join('')===s[k]){const T=P.map(p=>p.slice(3,-4)),Q=k==='up'||T.length>3?unquote(T):T;if(Q.length<T.length)s[k]=P.slice(0,Q.length).join('')}s[k]=footed(s[k])}
 if(/^Reaction$/i.test(s.t||'')&&(m=/<p>\s*\*\s?-\s?(which you take [^<]+?)\.?\s*<\/p>/.exec(s.x))){s.t+=', '+m[1];s.x=s.x.replace(m[0],'')}
 if(s.sb)s.sb=s.sb.replace(/\bspells level\b/g,"spell's level");
 if(/^(STR|DEX|CON|INT|WIS|CHA) save$/.test(s.a||'')&&/Advantage on [^.]*saving throws/i.test(s.x)&&!/saving throw\b/i.test(s.x))s.a='';
 return s}
function cleanSpell(s){
 if(!s||typeof s.n!=='string'||!s.n)return null;const T=v=>typeof v==='string'?v.slice(0,30000):'',A=v=>typeof v==='number'?v:T(v),l=Math.max(0,Math.min(9,Math.trunc(+s.l)||0));
 const o={n:s.n.slice(0,200),...(typeof s.nm==='string'&&s.nm.trim()&&s.nm.trim()!==s.n?{nm:s.nm.trim().slice(0,200)}:{}),own:1,l,s:T(s.s)||'Your own',c:(Array.isArray(s.c)?s.c:[]).filter(x=>Object.hasOwn(CLASSES,x)),con:s.con?1:0,rit:s.rit?1:0};for(const k of['t','r','d','k','a','x','up'])o[k]=T(s[k]);if(T(s.bk).trim())o.bk=s.bk.trim().slice(0,90);if(s.blank)o.blank=1;if(typeof s.sb==='string'&&s.sb.trim())o.sb=s.sb.slice(0,20000);const oc=(Array.isArray(s.oc)?s.oc:[]).filter(x=>typeof x==='string'&&x).slice(0,20).map(x=>x.slice(0,40).toLowerCase());if(oc.length)o.oc=oc;
 if(Array.isArray(s.u))o.u=s.u.filter(Array.isArray).slice(0,12).map(e=>[T(e[0]),e[1]&&typeof e[1]==='object'?Object.fromEntries(Object.entries(e[1]).map(([k,v])=>[+k||0,T(String(v))])):A(e[1]),...e.slice(2,8).map(A)]);
 if(Array.isArray(s.cu)&&Array.isArray(s.cu[1])&&s.cu[1].length===4)o.cu=[T(s.cu[0]),s.cu[1].map(T)];return mend(o)}
function readBackup(text){
 let j;try{j=JSON.parse(text)}catch{}
 if(j?.app!=='spell-tracker'||!Array.isArray(j.chars))throw oops('This is not a 5e Sheet backup.');
 const chars=j.chars.slice(0,60).map(cleanChar).filter(Boolean);if(!chars.length)throw oops('This backup has no characters in it.');
 return{chars,lib:(Array.isArray(j.lib)?j.lib:[]).slice(0,2000).map(cleanSpell).filter(Boolean),cur:Math.max(0,Math.min(chars.length-1,Math.trunc(+j.cur)||0)),...(j.col?{col:cleanCol(j.col)}:{}),...(j.db?{db:cleanDb(j.db)}:{})}}
const dayName=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
// Hands a file to the share sheet on a phone or tablet. On a computer, or where sharing is refused, it is downloaded. False when the player closed the share sheet.
async function giveFile(o,name){const file=new File([JSON.stringify(o)],name,{type:'application/json'});
 if(!mouse())try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return'share'}}catch(x){if(x?.name==='AbortError')return false}
 try{const u=URL.createObjectURL(file),l=document.createElement('a');l.href=u;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return'down'}
 catch{say('The file was not saved','<p>This device refused the file. Nothing was lost.</p>');return false}}
const whereTo=w=>w==='down'?'<p>It is in your Downloads folder, unless your browser asked where to put it.</p>':'';
async function saveBackup(){const day=new Date(),name=`5e-sheet-${dayName(day)}.json`;let w;
 if(w=await giveFile({app:'spell-tracker',v:st.v,saved:day.toISOString(),cur:st.cur,chars:st.chars,lib:st.lib,...(st.db?{db:st.db}:{}),col:cleanCol(st.col)},name)){st.saved=day.toISOString();say('Backup made',`<p>${esc(name)}</p>${whereTo(w)||'<p>Check that it is where you chose to keep it.</p>'}`)}
 all()}
// One character's file: the character, and every added spell it names or its classes can use. An older app refuses it, so it can never replace everything there.
function namesIn(c){const S=new Set(),walk=x=>{if(typeof x==='string')S.add(x);else if(x&&typeof x==='object')for(const k in x){S.add(k.split('|').pop());walk(x[k])}};walk({...c,imp:0,swp:0});return S}
function libFor(c){const S=namesIn(c);const ids=c.classes.flatMap(k=>[k.id,k.cl]);return st.lib.filter(s=>S.has(s.n)||s.c.some(x=>ids.includes(x))||c.classes.some(k=>ownList(k,s)))}
async function exportPart(v){const day=new Date(),x=xpOf(v),c=st.chars[x],o={app:'spell-tracker',v:st.v,saved:day.toISOString()};
 const lib=c?libFor(c):st.lib,db=c?dbFor(c):dbm(),nd=Object.values(db).reduce((t,L)=>t+L.length,0),name=`5e-sheet-${c?(c.name||label(c)).normalize('NFKD').replace(/[^\w ]/g,'').trim().replace(/\s+/g,'-').slice(0,40)||'character':'database'}-${dayName(day)}.json`;let w;
 if(w=await giveFile(c?{...o,kind:'character',char:c,lib,...(nd?{db}:{})}:{...o,kind:'rest',lib,...(nd?{db}:{}),conMax:conMax()},name))say(c?`${c.name||label(c)} exported`:'Everything else exported',`<p>${esc(name)}</p><p>${c?`The character, with ${lib.length} added spell${lib.length===1?'':'s'}${nd?` and ${nd} other database entr${nd===1?'y':'ies'}`:''}.`:`${lib.length} added spell${lib.length===1?'':'s'}, ${nd} other database entr${nd===1?'y':'ies'}, and how many concentration spells you allow. No characters.`} On the other device, open Home, then Backup and sharing, and tap Import.</p>${whereTo(w)}`)}
// The file's spells join the ones here. One that only needed its text gets it. Where both have different text, the one here stays unless the player says otherwise.
function noBk(o){const{bk,...r}=o;return JSON.stringify(r)}
function joinLib(L){const R={add:0,fill:0,book:0,diff:[]};for(const s of L){const i=st.lib.findIndex(x=>x.n===s.n),o=st.lib[i];if(!o){const b=srdOf(s.n);if(!b){st.lib.push(s);R.add++}else if(!noText(s)&&JSON.stringify(cleanSpell(b))!==JSON.stringify(s))R.diff.push(s)}else if(noText(s)||noBk(cleanSpell(o))===noBk(s)){if(s.bk&&!o.bk){o.bk=s.bk;R.book++}else if(s.bk&&o.bk!==s.bk&&!noText(s))R.diff.push(s)}else if(noText(o)){st.lib[i]=!s.bk&&o.bk?{...s,bk:o.bk}:s;R.fill++}else R.diff.push(s)}return R}
// Spells whose text differs are settled one by one, or all that are left at once. Until then the one here stays.
let pend=null;
const bkSaid=n=>n?`${n} ${n>1?'entries':'entry'} here got the name of ${n>1?'their':'its'} book.`:'';
const libSaid=R=>`<p>${[bkSaid(R.book),R.add?`${R.add} added spell${R.add===1?'':'s'} came with it.`:'',R.fill?`${R.fill} spell${R.fill>1?'s':''} here had no description and got the incoming one.`:'',R.took?`${R.took} spell${R.took>1?'s':''} changed to the incoming version.`:'',R.kept?`${R.kept} spell${R.kept>1?'s':''} kept as ${R.kept>1?'they were':'it was'}.`:''].filter(Boolean).join(' ')||(R.src?'Done.':'No new spells in it.')}</p>`;
const SPF=[['bk','Book'],['nm','Name'],['l','Level'],['s','School'],['c','Classes'],['oc','Other classes'],['t','Casting time'],['r','Range'],['k','Components'],['d','Duration'],['con','Concentration'],['rit','Ritual'],['a','Attack or save'],['cu','Amounts'],['u','Amounts by slot level'],['sb','Stat block']];
function sayDone(){const p=pend;pend=null;say(p.h,libSaid(p.R)+p.end)}
function sayDiff(){const p=pend,n=p.R.diff.length;if(p.i>=n)return sayDone();const a=p.R.diff[p.i],o=cleanSpell(spell(a.n)),left=n-p.i,J=x=>JSON.stringify(x??''),F=SPF.filter(([k])=>J(o[k])!==J(a[k]));
 const show=(k,v,q)=>k==='nm'?dn(q):k==='con'||k==='rit'?v?'Yes':'No':k==='l'?v||'Cantrip':k==='oc'?(v||[]).map(upper).join(', ')||'None':k==='c'?v.map(x=>CLASSES[x].nm||cap1(x)).join(', ')||'None':k==='u'||k==='cu'?(k==='cu'?(v?[v]:[]):v||[]).map(e=>e.map(y=>y&&typeof y==='object'?Object.values(y).join(', '):y).join(' ')).join('; ')||'None':v||'None';
 const side=(t,q)=>`<section aria-label="${t}"><h3>${t}</h3>${F.map(([k,l])=>`<p><b>${l}:</b> ${esc(show(k,q[k],q))}</p>`).join('')}${J([o.x,o.up])!==J([a.x,a.up])?rich(q.x)+(q.up?`<p><b>Using a higher-level slot</b></p>${rich(q.up)}`:''):'<p>The description is the same.</p>'}</section>`;
 $('report').innerHTML=`<div role="alertdialog" aria-label="Spells that differ"><h2>${n===1?'1 spell is different':`${n} spells are different`}</h2><p>${n>1?`${p.i+1} of ${n}: `:''}<b>${esc(nmOf(a.n))}</b>. Which one do you want to keep?</p><div class="dif" tabindex="0">${side('Current',o)}${side('Incoming',a)}</div><div class="difb"><button data-dif="cur">Current</button><button data-dif="in">Incoming</button>${left>1?`<button data-dif="cur" data-all="1">Current for all${p.i?' left':''}</button><button data-dif="in" data-all="1">Incoming for all${p.i?' left':''}</button>`:''}</div></div>`;$('report').hidden=false;$('report').scrollTop=0}
function settle(w,every){const p=pend;do{const a=p.R.diff[p.i++],i=st.lib.findIndex(x=>x.n===a.n);if(w==='in'){if(i>=0)st.lib[i]=st.lib[i].sb&&!a.sb?{...a,sb:st.lib[i].sb}:a;else st.lib.push(a);p.R.took=(p.R.took||0)+1}else p.R.kept=(p.R.kept||0)+1}while(every&&p.i<p.R.diff.length);sayDiff();all()}
// A clean slate: what was added before goes, except what a character would lose. Call the answer once the new entries are in: it puts those back that the new ones do not have, and says what happened.
const addedN=()=>st.lib.length+Object.values(dbm()).reduce((n,L)=>n+L.filter(h=>!h.fr).length,0);
function wipe(){const n=addedN(),SB=new Map(st.lib.filter(s=>s.sb).map(s=>[s.n.toLowerCase(),s.sb])),U=st.chars.map(namesIn),L=st.lib.filter(s=>!srdOf(s.n)&&U.some(S=>S.has(s.n)||S.has(dn(s)))),D={};
 for(const k in dbm())D[k]=k==='item'?[]:entries(k).filter(e=>e.own&&st.chars.some(c=>usesEnt(c,k,e))).map(e=>dbm()[k].find(x=>x.n===e.n&&(k!=='sub'||x.cls===e.o.cls))).filter(Boolean);
 st.lib=[];st.db=blankDb();
 // Data files name a summon's stat block but do not hold it, so one added by hand stays with its spell.
 return()=>{const K=[];for(const s of st.lib)if(!s.sb&&SB.has(s.n.toLowerCase()))s.sb=SB.get(s.n.toLowerCase());for(const s of L)if(!findSpell(s.n,st.lib)){st.lib.push(s);K.push(dn(s))}for(const k in D)for(const o of D[k])if(!dbm()[k].some(x=>sameN(x.n)===sameN(o.n)&&(k!=='sub'||x.cls===o.cls))){dbm()[k].push(o);K.push(o.n)}
  return`<p>${ents(n)} from before ${n>1?'were':'was'} cleared out first${K.length?`, except ${K.length} that your characters use and the new file does not have: ${esc(K.slice(0,12).join(', '))}${K.length>12?' and more':''}`:''}. Undo brings everything back, until you change something else.</p>`}}
// What a plan would be on a clean slate, without changing anything.
const asClean=(y,f)=>{if(!y)return f();const a=st.lib,b=st.db;st.lib=[];st.db=blankDb();try{return f()}finally{st.lib=a;st.db=b}};
const askClean=go=>ask('Start with a clean slate?',`This clears out ${ents(addedN())} added before, and then imports the file. What your characters use stays. Undo brings everything back, until you change something else.`,go,'Clear and import');
const sayLib=(h,R,end)=>{pend={h,R,end,i:0};sayDiff()};
function importPart(j,clean){const L=(Array.isArray(j.lib)?j.lib:[]).slice(0,2000).map(cleanSpell).filter(Boolean),was=()=>{mark('Import finished.');undo.cur=st.cur;undo.was=JSON.stringify({chars:st.chars,lib:st.lib,db:st.db||null,conMax:conMax()})};
 if(j.kind==='rest'){was();const back=clean&&addedN()?wipe():null,R=joinLib(L);if(back){st.lib.push(...R.diff);R.add+=R.diff.length;R.diff=[]}const dbT=(j.db?joinDb(j.db):'')+(back?back():'');for(const c of st.chars)if(c.b)apply(c);const m=[1,2,3].includes(j.conMax)?j.conMax:conMax(),ch1=m!==conMax();st.conMax=m;V.m.tab='menu';sayLib('Everything else imported',R,dbT+(ch1?`<p>Concentration spells at once is now ${m}.</p>`:'')+'<p>Your characters were not changed.</p>');all();return}
 const c=j.char&&typeof j.char==='object'&&Array.isArray(j.char.classes)?cleanChar(j.char):null;if(!c)throw oops('This file has no character in it.');
 const nm=x=>x.name.trim().toLowerCase(),i=c.name?st.chars.findIndex(x=>nm(x)===nm(c)):-1,info=x=>`${label(x)}, ${curHp(x)} of ${maxHp(x)} HP`;
 const put=at=>{was();const R=joinLib(L),dbT=j.db?joinDb(j.db):'';if(at<0){let n=2,b=c.name;while(b&&st.chars.some(x=>nm(x)===nm(c)))c.name=`${b.slice(0,34)} (${n++})`;st.chars.push(c);st.cur=st.chars.length-1}else{st.chars[at]=c;st.cur=at}fresh1();sayLib(`${c.name||label(c)} ${at<0?'imported':'replaced'}`,R,dbT+(st.chars.length>1?'<p>Your other characters were not changed.</p>':''));all()};
 if(i<0)return put(-1);
 const d=new Date(j.saved);ask(`${c.name} is already here`,`Here: ${info(st.chars[i])}. In the file: ${info(c)}${isNaN(d)?'':`, exported ${d.toLocaleString([], {dateStyle:'medium',timeStyle:'short'})}`}.`,()=>put(i),'Replace the one here');
 $('rep-y').insertAdjacentHTML('afterend','<button id="rep-b">Keep both</button>');both=()=>put(-1)}
let both=null;
// ---- data files with the contents of books ----
const KINDT={spell:['spell','spells'],feat:['feat','feats'],opt:['class option','class options'],bg:['background','backgrounds'],species:['species','species'],item:['item','items'],class:['class','classes'],sub:['subclass','subclasses']},isOpt=e=>e.k==='feat'&&OPTK.includes(e.d?.k),kindsT=L=>Object.keys(KINDT).map(k=>[L.filter(e=>(isOpt(e)?'opt':e.k)===k).length,k]).filter(x=>x[0]).map(([n,k])=>`${n} ${KINDT[k][n===1?0:1]}`).join(', ');
function openSrc(J,clean){const v=V.m,all=[...st.lib,...SP],R=SRCF.read(J,{skills:Object.keys(SKILL),gear:ENTRY.gear,spell:n=>findSpell(n,all)?.n||n,cls:n=>Object.hasOwn(CL,n.toLowerCase())?n.toLowerCase():'own:'+n});
 if(!R.E.length&&!R.look&&!R.bgs.length)throw oops(R.ua?'This file only has playtest material, which the app leaves out.':R.other.length?`This file has ${R.other.map(x=>x[0]).join(' and ')}. The app has no place for those.`:'Nothing in this file can be used.');
 if(!R.E.length&&R.bgs.length){const b=bgFill(R,1);return say(b?'Background text added':'Nothing to change',b?`<p>${plur(b,'background')} here got ${b>1?'their':'its'} text.</p>`:'<p>The backgrounds here have their text already, or are not in this file.</p>')}
 if(!R.E.length){const n=tagLook(R);return say(n||'Nothing to change',n?'<p>Every spell here now shows who can use it, as far as the file says.</p>':'<p>This file says which classes can use which spells. The spells you added already have theirs, or are not in it.</p>')}
 const B=[...new Map(R.E.map(e=>[e.code,{c:e.code,t:e.t,old:e.old}])).values()].sort((a,b)=>a.old-b.old||by(a.t,b.t)),now=B.filter(b=>!b.old);v.sf2={R,B,on:(now.length?now:B).map(b=>b.c),rep:0,cs:clean?1:0};$('report').hidden=true;v.hist??=[];if(v.tab!=='srcp')go('srcp',{top:1})}
// The text of a background can be in a file of its own. It goes to the background of the same book.
const bgSame=(h,n,t)=>sameN(h.n)===sameN(n)&&(!h.bk||h.bk===t||h.bk.startsWith(t+','));
function bgFill(R,alone){const J=dbm().bg.map(h=>{const e=R.E.find(e=>e.k==='bg'&&bgSame(h,e.n,e.t))?.d.x,f=R.bgs.find(f=>bgSame(h,f.n,f.t))?.x,o=h.x||'';const x=e&&(!o||e.length>o.length&&e.includes(o))?e:f&&!o.includes(f.slice(0,200))?(o?f+'\n\n'+o:f):'';return x?[h,x.slice(0,30000)]:0}).filter(Boolean);for(const n in BG){const f=!bgFr(n)&&R.bgs.find(f=>f.n===n&&f.t==="Player's Handbook (2024)");if(f)J.push([{n,...clone(BG[n]),fr:1,bk:f.t},f.x.slice(0,30000)])}if(J.length&&alone)mark(`Text added to ${plur(J.length,'background')}.`);for(const[h,x]of J){h.x=x;if(h.fr&&!dbm().bg.includes(h))dbm().bg.push(h)}return J.length}
// A file that only says which classes use which spells fills that in for spells that are already here.
function tagLook(R){let n=0;undo=null;const M=new Map();for(const[k,L]of R.lookup){const s=k.slice(k.indexOf('|')+1);M.set(s,[...(M.get(s)||[]),...L])}mark('');for(const s of st.lib){const L=M.get(s.n.toLowerCase())||M.get(dn(s).toLowerCase());if(L&&addWho(s,L))n++}const q=classMl(R);if(q)for(const c of st.chars)if(c.b)apply(c);const t=[n?`Classes added to ${plur(n,'spell')}`:'',q?`${n?'s':'S'}pell list filled for ${q} added ${q>1?'classes':'class'}`:''].filter(Boolean).join(', ');if(t)undo.t=t+'.';else undo=null;return t}
// Classes the app does not know are only kept on a spell that has no other, so lists stay short. K: the added classes, those coming along included.
function addWho(s,L,K=new Set(otherNames())){const W=[...new Set(L.map(x=>x.toLowerCase()))],c=W.filter(x=>OWNERS.includes(x)&&!s.c.includes(x));let o=W.filter(x=>!Object.hasOwn(CLASSES,x));const k=o.filter(x=>K.has(x));if(k.length||c.length||s.c.length||s.oc?.length)o=k;o=o.filter(x=>!(s.oc||[]).includes(x));if(c.length)s.c=[...s.c,...c];if(o.length)s.oc=[...(s.oc||[]),...o];return c.length+o.length}
// Spells of the free rules cannot be changed, so an added class keeps the names of those it can use.
function classMl(R){let n=0;const M=new Map(R.E.filter(e=>e.k==='spell'&&e.free).map(e=>[e.n.toLowerCase(),e.free]));for(const k of st.db?.class||[]){if(!OWNPREP[k.ty])continue;const w=k.n.trim().toLowerCase(),H=new Set((k.ml||[]).map(sameN)),A=[];for(const[q,L]of R.lookup){if(!L.some(x=>x.toLowerCase()===w))continue;const m=q.slice(q.indexOf('|')+1),s=findSpell(M.get(m)||m,SRDS);if(s&&!H.has(sameN(s.n))){H.add(sameN(s.n));A.push(s.n)}}if(A.length){k.ml=[...(k.ml||[]),...A].sort(by).slice(0,400);n++}}return n}
function srcSpell(e,K){const d=e.d,T=x=>x.replace(/\n+/g,' '),s={n:e.n,own:1,l:d.l,s:d.s,c:[],t:d.t,r:d.r,d:d.d,k:d.k,con:d.con,rit:d.rit,a:d.a,x:paras(d.x),up:paras(d.up),bk:srcBk(e)};addWho(s,d.who,K);
 const Q=d.l?upcastRows(T(d.x),T(d.up),d.l):cantripRows(T(d.x),T(d.up));if(!d.l){const r=Q[0],g=String(r?.[2]||'').split(', ');if(r?.[1])s.cu=[r[0]||'Effect',[String(r[1]),...(g.length===3?g:Array(3).fill(String(r[1])))]]}
 else{const U=Q.map(r=>{const b=amount(r[1]),u=amount(r[2]);return b&&u&&!u[1].length&&b[0]!==''&&!(typeof b[0]==='number'&&typeof u[0]==='string'&&u[0]||typeof b[0]==='string'&&typeof u[0]==='number')?[r[0]||'Effect',b[0],u[0]||0,...b[1]]:null}).filter(Boolean);if(U.length)s.u=U.slice(0,3)}return cleanSpell(s)}
const srcBk=e=>(e.t+(e.pg?', p. '+e.pg:'')).slice(0,90);
// What the chosen books would bring: new ones, blank ones here that get their text, and ones that are here already.
function srcPlan(o){const P={add:[],fill:[],have:[],free:0,rep:0},seen=new Set(),low=s=>s.toLowerCase(),key=e=>e.k+'|'+low(e.n)+(e.k==='sub'?'|'+e.d.cls:''),H={};for(const k of Object.keys(KINDT))if(k!=='opt')H[k]=new Map(entries(k).map(e=>[sameN(e.n),e]));
 const fs=new Map(SRDS.map(s=>[sameN(s.n),s]));const mineB=e=>e.k==='bg'&&dbm().bg.find(h=>bgSame(h,e.n,e.t)),// Gear a character has, with a text in none of the ticked books.
  HELD=new Set(st.chars.flatMap(c=>[...c.sh.eq,...c.tk.items]).filter(o=>!o.x&&!itemRec(o.n)?.x&&!srdItem(o.n)).map(o=>wordKey(o.n))),bare=e=>{if(e.k==='item')return!!e.d.x&&!e.pl&&HELD.has(wordKey(e.n));if(e.k==='bg'){const h=mineB(e);return!!h&&!h.x&&!!e.d.x}const s=e.k==='spell'&&findSpell(e.n,st.lib);return!!s&&noText(s)};for(const e of o.R.E.filter(e=>o.on.includes(e.code)||bare(e)).sort((a,b)=>!!mineB(b)-!!mineB(a)||a.old-b.old||a.rep-b.rep)){if(e.rep&&!o.rep&&!bare(e)){P.rep++;continue}if(e.pl&&!o.pl)continue;const q=key(e);if(seen.has(q))continue;seen.add(q);
  if(e.k==='spell'){const own=findSpell(e.n,st.lib);if(!own&&(e.free&&fs.has(sameN(e.free))||findSpell(e.n,SRDS))){P.free++;continue}if(own)(srdOf(own.n)&&!noText(own)?P.free++:noText(own)?P.fill.push([e,own]):P.have.push([e,own]));else P.add.push(e);continue}
  const h=H[e.k].get(sameN(e.n));if(!h&&!(e.k==='feat'&&/^magic initiate$/i.test(e.n)))P.add.push(e);else if(!h?.own)P.free++;else((e.k==='bg'?h.nd&&e.d.x&&mineB(e):h.nd)?P.fill:P.have).push([e,h])}return P}
function srcAdd(v){const o=v.sf2,cs=o.cs&&addedN()>0,P=asClean(cs,()=>srcPlan(o)),K=new Set([...otherNames(),...P.add.filter(e=>e.k==='class').map(e=>e.n.toLowerCase())]),D=blankDb(),L={add:0,fill:0,book:0,took:0,src:1,diff:[]},let0=x=>String(x||'').replace(/<[^>]*>/g,'').toLowerCase().replace(/\bgm\b/g,'dm').replace(/[^a-z0-9]/g,'');
 const S=P.add.filter(e=>e.k==='spell').map(e=>srcSpell(e,K)).filter(Boolean),F=P.fill.filter(([e])=>e.k==='spell').map(([e,s])=>[s,srcSpell(e,K)]),W=P.have.filter(([e])=>e.k==='spell').map(([e,s])=>[s,srcSpell(e,K)]);
 for(const e of[...P.add,...P.fill.map(x=>x[0]),...P.have.map(x=>x[0])])if(e.k!=='spell')D[e.k].push({...e.d,n:e.n,bk:srcBk(e)});
 if((cs?0:st.lib.length)+S.length>2000||Object.keys(D).some(k=>(cs?0:dbm()[k].length)+D[k].length>DBMAX))return say('That is too many',`<p>The app holds up to 2000 spells and ${DBMAX} of every other kind. Untick some books.</p>`);
 mark('Entries imported.');const back=cs?wipe():null;st.lib.push(...S);L.add=S.length;const who=(s,q)=>({...q,n:s.n,...(s.nm?{nm:s.nm}:{}),c:[...new Set([...s.c,...q.c])],...(s.oc||q.oc?{oc:[...new Set([...(s.oc||[]),...(q.oc||[])])]}:{}),...(s.sb?{sb:s.sb}:{})});
 for(const[s,q]of F){st.lib[st.lib.indexOf(s)]=who(s,q);L.fill++}
 for(const[s,q]of W){if(let0(s.x+s.up)===let0(q.x+q.up)){if(!s.bk){s.bk=q.bk;L.book++}addWho(s,[...q.c,...(q.oc||[])],K)}else L.diff.push(cleanSpell(who(s,q)))}
 const nb=cs?0:bgFill(o.R),T=(nb?`<p>${plur(nb,'background')} here got ${nb>1?'their':'its'} text.</p>`:'')+joinDb(D)+(back?back():'');if(cs)bgFill(o.R);
 // A spell here that still has no text gets it from any of the files, also from a book that was not ticked or an older version.
 st.lib.forEach((s,i)=>{if(!noText(s))return;const e=o.R.E.filter(e=>e.k==='spell'&&sameN(e.n)===sameN(s.n)).sort((a,b)=>a.old-b.old)[0],q=e&&srcSpell(e,K);if(q&&!noText(q)){st.lib[i]=who(s,q);L.fill++}});classMl(o.R);for(const c of st.chars)if(c.b)apply(c);const bare=S.filter(noCls).length;Object.assign(v,{sf2:null,tab:'db',dk:'',de:null,dq:'',dflt:'',dbk:'',hist:[{tab:'menu'}],top:1});
 sayLib('Import finished',L,T+(bare?`<p><b>${plur(bare,'spell')} ${bare>1?'have':'has'} no class yet</b>, because these files do not say who can use them. They show in the Database, but not on Prepare.</p>${o.R.look?'<p>To see them, open Spells in the Database and choose “No class yet” in the class menu. You can give them a class there.</p>':`<p>Two ways to add the classes:</p><ul><li>Import the file “sources.json” from the same place as the spell files.</li><li>In Database, tap “Spells of a class” and paste that class’s page from D&amp;D Beyond.</li></ul>`}`:''))}
const cleanAdd=v=>askClean(()=>{srcAdd(v);all()});
function pgSrc(v){const o=v.sf2;if(!o)return{t:'Import',back:1,h:'<p>Choose the file again.</p>'};const was=addedN(),P=asClean(o.cs&&was,()=>srcPlan(o)),R=o.R,n=P.add.length+P.fill.length,S=R.E.filter(e=>e.k==='spell').length,box=(y,l,f)=>btn(`<i>${y?'✓':''}</i>`,f,'bx',`role="checkbox" aria-checked="${y}" aria-label="${esc(l)}"`),all=(L,y)=>{const C=L.map(b=>b.c);o.on=o.on.filter(c=>!C.includes(c));if(y)o.on.push(...C)};
 const rowB=b=>{const y=o.on.includes(b.c),f=()=>all([b],!y);return`<div class="row">${box(y,b.t,f)}${btn(`<span><b>${esc(b.t)}</b><small>${esc(kindsT(R.E.filter(e=>e.code===b.c&&(o.rep||!e.rep)&&(o.pl||!e.pl)))||'Only what is left out below')}</small></span>`,f,'nm','tabindex="-1"')}</div>`},grp=(t,L)=>L.length?`<h3>${t}</h3>${L.length>2?`<div class="act half">${btn('All',()=>all(L,1))}${btn('None',()=>all(L,0))}</div>`:''}${L.map(rowB).join('')}`:'';
 const reps=R.E.filter(e=>e.rep).length,pls=R.E.filter(e=>e.pl).length,bareI=R.E.filter(e=>e.k==='item'&&!e.d.x).length,opt=(k,l,s)=>`<div class="row">${box(!!o[k],l,()=>{o[k]=o[k]?0:1})}${btn(`<span><b>${l}</b><small>${s}</small></span>`,()=>{o[k]=o[k]?0:1},'nm','tabindex="-1"')}</div>`,miss=[R.other.length?`Left out, because the app has no place for them: ${R.other.map(([t,n])=>`${t} (${n})`).join(', ')}.`:'',R.ua?`${plur(R.ua,'playtest entry').replace('entrys','entries')} left out.`:'',bareI?`${ents(bareI)} ${bareI>1?'have':'has'} no text in these files. Items that share a text keep it in the file “items-base.json”, which can be added here or later.`:'',R.copies?`${R.copies} ${R.copies>1?'entries build':'entry builds'} on one from another file. Choose both files together to bring ${R.copies>1?'them':'it'} in.`:'',R.lost.length?`Could not be read: ${esc(R.lost.slice(0,8).join(', '))}${R.lost.length>8?' and more':''}.`:''].filter(Boolean);
 return{t:'Import',back:1,h:`<h2>Choose the books</h2><p>${n?`<b>${esc(kindsT(P.add)||'Nothing')}</b> new${P.fill.length?`, and ${ents(P.fill.length)} here without text ${P.fill.length>1?'get theirs':'gets its text'}`:''}.`:'Nothing new in the books that are ticked.'} ${P.have.length?`${ents(P.have.length)} ${P.have.length>1?'are':'is'} here already. `:''}${P.free?`${ents(P.free)} ${P.free>1?'are':'is'} in the free rules.`:''}</p>${S&&!R.E.some(e=>e.k==='spell'&&e.d.who.length)?'<p>These files do not say which classes can use the spells. Add the file “sources.json” from the same place, here or later.</p>':''}${was?`<h3>What is here already</h3><div class="row">${box(!!o.cs,'Clean slate',()=>{o.cs=o.cs?0:1})}${btn(`<span><b>Clean slate</b><small>Clears out ${ents(was)} added before. What your characters use stays.</small></span>`,()=>{o.cs=o.cs?0:1},'nm','tabindex="-1"')}</div>`:''}${grp('Books for the 2024 rules',o.B.filter(b=>!b.old))}${grp('Books for the 2014 rules',o.B.filter(b=>b.old))}${reps||pls?`<h3>Left out unless ticked</h3>${reps?opt('rep','Older versions',`${ents(reps)} ${reps>1?'have':'has'} a newer version in the 2024 rules`):''}${pls?opt('pl','Ordinary gear and treasure',`${ents(pls)} without magic, such as ropes, gems and ships`):''}`:''}${miss.map(x=>`<p><small>${x}</small></p>`).join('')}`,
  foot:`<div class="act half">${btn('Cancel',()=>{pop();v.sf2=null})}${btn(n?`Import ${n}`:P.have.length?'Check those here':'Nothing to import',()=>o.cs&&was?cleanAdd(v):srcAdd(v),'go',n||P.have.length?'':'disabled')}</div>`}}
// The files that were chosen with Import: one of the app's own, or any number of data files.
async function readFiles(F,clean){const J=[];for(const f of F)J.push(await readPart(f,1));if(J.every(SRCF.is)){openSrc(J,clean);return all()}if(J.length>1||SRCF.is(J[0]))throw oops('Choose one 5e Sheet file, or only data files.');if(!J[0].kind)throw oops('This is a full backup. Use “Restore a backup” for it.');if(clean&&J[0].kind!=='rest')throw oops('This file holds one character. A clean slate needs a file with everything else, or data files.');if(clean&&addedN())return askClean(()=>importPart(J[0],1));importPart(J[0])}
async function readPart(f,src){if(f.size>2e7)throw oops('This file is too large.');let j;try{j=JSON.parse(await f.text())}catch{}
 if(src&&SRCF.is(j))return j;if(j?.app!=='spell-tracker')throw oops('This is not a 5e Sheet file, or a data file the app can read.');return j}
const say=(h,html)=>{$('report').innerHTML=`<h2>${esc(h)}</h2>${html}<button id="rep-x">Close</button>`;$('report').hidden=false};
let lock=null;
async function awake(){try{if(st.awake&&document.visibilityState==='visible')lock=await navigator.wakeLock.request('screen');else{await lock?.release();lock=null}}catch{if(st.awake){st.awake=0;say('The screen cannot be kept on','<p>This device does not allow it. You can raise Auto-Lock in Settings, under Display &amp; Brightness.</p>');all()}}}

/* drawing */
// The list starts at its top again when what it shows is picked anew, and keeps its place otherwise.
const spKeyOf=(v,ch)=>{const q=ch?chooseState(v):0;return ch?'ch:'+q.c?.id+(q.ls||[]).join('')+(v.tp||'')+(v.kp||'')+(v.kpr||'')+(v.kpu||'')+(v.kpd||'')+(v.bk1||''):'sp'+(v.tf||'')+(v.kf||'')+(v.kfr||'')+(v.kfu||'')+(v.kfd||'')+(v.fc||[]).join()};
const pane=(k,html,top='',foot='')=>flat&&top?pane(k,`<div class="fix">${top}</div>${html}`,'',foot):`<div class="pane" data-p="${esc(k)}">${top?`<div class="fix">${top}</div>`:''}<div class="flow">${html}</div><div class="pg"></div>${foot?`<div class="foot">${foot}</div>`:''}</div>`;
function drawApp(id){fixBooks();paint();
 const v=V[id],el=document.querySelector(`[data-dev=${id}]`);
 flat=flatOf();el.classList.toggle('flat',!!flat);
 if(!st.chars.length){if(!APP){v.tab='menu';el.innerHTML='<div class="main"><div class="pane"><div class="flow"><p>Import the character sheet PDF you export from D&amp;D Beyond.</p></div></div></div>';return}}
 const c=ch(),big=DEV[id].two;wide=APP?layoutOf():'';el.classList.toggle('tab',!!wide);el.classList.toggle('land',wide==='land');
 if(v.tab==='spv'&&!(v.sel&&spell(v.sel.n)))v.tab=v.spf;if(v.tab==='pal'&&!palBy(v.pi)||v.tab==='padd'&&!v.pal)v.tab='track';if(v.tab==='edit'&&v.ret==='pal'&&!palBy(v.pi))v.ret='track';if(v.tab==='res'&&!resOf(c,v.rs))v.tab='track';if(v.tab==='scroll'&&!scList(v.scr.K)[v.scr.i])v.tab='track';if(v.tab==='meta'&&!sorc(c))v.tab='track';if(v.tab==='scp'&&!scList(v.scf?.K)?.[v.scf?.i])v.tab='track';
 const f=document.activeElement,fk=el.contains(f)?JSON.stringify(f.dataset):0;
 if(big&&!v.sel){const r=ready().find(r=>r.s.own)||ready().find(r=>r.s.u);if(r)v.sel={n:r.s.n,c:r.c.id}}
 const p=pact(c),sl=spellSlots(c),left=sl.reduce((t,n,i)=>t+Math.max(0,n-c.used[i]),0);
 const sum=[v.tab==='sheet'||APP?`AC ${statOf(c,'ac')}`:'',v.tab==='track'?'':`HP ${curHp(c)}`,p.n?`Pact ${Math.max(0,p.n-c.pactUsed)}/${p.n}`:'',sl[0]?`Slots ${left}/${sl.reduce((a,b)=>a+b)}`:''].filter(Boolean).join(', ');
 let m='';
 if(v.tab==='add')m=pane('add',vAdd(v),'',addFoot(v));
 else if(v.tab==='plist')m=pane('plist'+(v.pl.F?2:''),vList(v),'',listFoot(v));
 else if(v.tab==='paste')m=pane('paste',vPaste(v),'','<div class="act half"><button data-a="back">Cancel</button><button class="go" data-a="read">Read the spell</button></div>');
 else if(v.tab==='feat')m=pane('feat',vFeats(),'',DONE);
 else if(v.tab==='hidden')m=pane('hidden',vHidden(v),'',DONE);
 else if(v.tab==='srd')m=pane('srd',`<div data-srd="1">${srdList(v)}</div>`,srdTop(v),srdFoot(v));
 else if(v.tab==='pal')m=pane('pal'+v.pi,vPal(v),'',DONE);
 else if(v.tab==='padd')m=pane('padd',vPadd(v),palTop(v),palFoot(v));
 else if(v.tab==='spv')m=pane('spv'+v.sel.n,vDetail(v),'',DONE);
 else if(v.tab==='meta')m=pane('meta',vMetaPage(),'',DONE);
 else if(v.tab==='scp')m=pane('scp',`<div data-scl="1">${scRows(v)}</div>`,scTop(v),scFoot(v));
 else if(v.tab==='scroll')m=pane('scroll',vScroll(v),'',DONE);
 else if(v.tab==='res')m=pane('res'+v.rs.t+v.rs.k,vRes(v),'',DONE);
 else if(v.tab==='edit')m=pane('edit',vEdit(v),'','<div class="act half"><button data-a="back">Cancel</button><button class="go" data-a="esave">Save</button></div>');
 else if(v.tab==='stat')m=pane('stat:'+v.key,vStat(v),'',DONE);
 else if(wide)m='';
 else if(v.tab==='sheet')m=pane('sh:'+(v.sub||'stats'),vSheet(v),APP?'':vSheetTop(v));
 else if(v.tab==='track')m=big?pane('tr1',wsNow(v,c)+vHealth(v)+vSlots()+vRest())+pane('tr2',vPals(v)+vUses(v)+vThings(v)+palAdd(c)):pane('track',wsNow(v,c)+(flat===2?'':vHealth(v)+vSlots())+vPals(v)+vUses(v)+vRest()+vThings(v)+palAdd(c));
 else if(v.tab==='char')m=pane('char',vChar())+(big?pane('chs',vHealth(v)+vSlots()):'');
 else{const d=()=>pane('d:'+(v.sel?.n||''),vDetail(v));
  const c0=v.tab==='choose',wrap=h=>`<div data-spl="1">${h}</div>`,list=()=>c0?pane(spKeyOf(v,c0),wrap(vChoose(v)),APP&&choosers().length?slimTop(v,'choose'):vChooseTop(v)):pane(spKeyOf(v,c0),wrap(vSpells(v)),ready().length?APP?slimTop(v,'spells'):timeBar('tf',v.tf)+conBar('kf',v.kf,v.kfr||'',v.kfu||'')+(bareF()?ndBar('kfd',!!v.kfd):''):'');
  m=big?list()+d():v.open?d():list()}
 if(wide){drawWide(v,el,c,m);if(fk)[...el.querySelectorAll('button,input,select,textarea')].find(b=>JSON.stringify(b.dataset)===fk)?.focus({preventScroll:true});return}
 const at={edit:v.ret==='pal'?'track':v.ret==='spv'?v.spf:v.ret,spv:v.spf,pal:'track',padd:v.pfrom||'track',stat:v.from,hidden:v.from,add:'choose',plist:'choose',paste:'choose',feat:'char',srd:v.srd?.trk?'track':'sheet',meta:v.from,scroll:'track',res:'track',scp:v.scf?.from==='sheet'?'sheet':'track'}[v.tab]||v.tab;
 const isBack=!big&&v.open&&/spells|choose/.test(v.tab),top=`<div class="top">${!big&&v.open&&/spells|choose/.test(v.tab)?`<button data-a="back">‹ Back</button>`:APP?HOMEB:''}${whoIs(c,sum)}</div>`,msgs=(unsaved?'<div class="msg con" role="alert">Changes are not being saved. Storage on this device is full or blocked.</div>':'')+
 (undo?`<div class="msg" role="status"><span>${esc(undo.t)}</span>${undo.keep?`<button data-a="keep">Rolled ${undo.keep}: keep slot</button>`:''}<button data-a="undo">Undo</button></div>`:'')+(c.con.length?`<div class="msg cons"><span>Concentrating${conMax()>1?` ${c.con.length} of ${conMax()}`:''}</span><div>${c.con.map((x,i)=>`<button data-a="drop" data-i="${i}" aria-label="End concentration on ${esc(nmOf(x.n))}"><b>${esc(nmOf(x.n))}</b> <span aria-hidden="true">End</span></button>`).join('')}</div></div>`:''),
  body=`<div class="main ${big&&/spells|choose/.test(v.tab)?'two':''}">${m}</div>`,navs=`${(APP?NAV.map(([l,L])=>[l,L.map(([k,t])=>[k,k==='choose'?pickTab():t])]):[['Tabs',[['track','Track'],['sheet','Sheet'],['spells','Spells'],['choose','Prepare'],['char','Character']]]]).map(([l,L])=>`<nav aria-label="${l}">${L.map(([k,t])=>{const sub=APP&&SUBS.some(x=>x[0]===k);return`<button data-a="tab" data-v="${sub?'sheet':k}"${sub?` data-s="${k}"`:''} ${sub?at==='sheet'&&(v.sub||'stats')===k?'aria-current="page"':'':at===k?'aria-current="page"':''}>${t}</button>`}).join('')}</nav>`).join('')}`;
 el.innerHTML=!flat?top+msgs+body+navs:`<div class="navs">${navs}</div>${flat===2?`<div class="tab land vw"><section class="vit" aria-label="Vitals"><div class="top">${HOMEB}${whoIs(c)}</div>${pane('w:vit',vVital(c,v))}</section></div>`:''}<div class="work">${flat===2&&!isBack?'':top}${msgs}${body}</div>`;
 el.querySelectorAll('.pane').forEach(P=>page(v,P,0));
 if(fk)[...el.querySelectorAll('button,input,select,textarea')].find(b=>JSON.stringify(b.dataset)===fk)?.focus({preventScroll:true})}
/* Home, Settings, Backup, the character builder, level up and the database (the installed app only) */
// A character made here keeps its levels as a list (c.b.lv), and the sheet is worked out from it each time.
const AB3=a=>a.slice(0,3).toUpperCase(),clone=o=>JSON.parse(JSON.stringify(o)),by=(a,b)=>a.localeCompare(b),
 // The Player's Handbook comes before the other books, the newer one first.
 // Then the books for the 2024 rules, and the ones for the 2014 rules after them.
 bookAt=t=>(SRCF.old(t)?2:0)+(/^Player.s Handbook/i.test(t)?0:1),bookT=t=>SRCF.old(t)?String(t).replace(/ ?\(2014\)/,'')+' (Legacy 2014)':t,byBook=(a,b)=>bookAt(a)-bookAt(b)||by(a,b);
const plur=(n,t)=>`${n} ${t}${n===1?'':'s'}`;
const DBK=[['spell','Spells','spell'],['class','Classes','class'],['sub','Subclasses','subclass'],['species','Species','species'],['bg','Backgrounds','background'],['feat','Feats and options','feat'],['item','Magic items','magic item'],['mon','Creatures','creature']];
const DBMAX=3000;
const blankDb=()=>Object.fromEntries(DBK.slice(1).map(([k])=>[k,[]])),dbm=()=>{const d=st.db??=blankDb();d.mon??=[];return d};
// ---- what the database holds, free rules first and then the player's own ----
const classList=()=>[...Object.keys(CL).map(k=>({key:k,n:cap(k),own:0,...CL[k]})),...dbm().class.map(o=>({key:'own:'+o.n,own:1,eq:{},...o}))];
const isMine=k=>String(k).startsWith('own:'),cinfo=k=>classList().find(o=>o.key===k)||{key:k,n:k==='non-caster'?'Non-caster':String(k).replace('own:',''),own:isMine(k)?1:0,f:[],save:[],sk:[],skn:0,hd:8,pri:'',wp:'',ar:'',eq:{}};
const subList=k=>[...(CL[k]?[{n:CL[k].sub.n,cls:k,f:CL[k].sub.f,own:0}]:[]),...dbm().sub.filter(s=>s.cls===k).map(s=>({...s,own:1}))];
const spcList=()=>[...Object.entries(SPX).map(([n,o])=>({n,...o,own:0})),...dbm().species.map(o=>({...o,own:1}))],spc=n=>spcList().find(o=>o.n===n);
// The free rules give a background no description. One that was imported for it is kept apart, marked fr, and only its text is used.
const bgFr=n=>dbm().bg.find(h=>h.fr&&h.n===n),bgList=()=>[...Object.entries(BG).map(([n,o])=>({n,...o,own:0,...(bgFr(n)?{x:bgFr(n).x}:{})})),...dbm().bg.filter(h=>!h.fr).map(o=>({...o,own:1}))],bgo=n=>bgList().find(o=>o.n===n);
const ftList=()=>[...FT.flatMap(f=>f.n==='Magic Initiate'?['Cleric','Druid','Wizard'].map(l=>({...f,n:`Magic Initiate (${l})`})):[f]),...INV.map(o=>({...o,k:'Eldritch Invocation',own:0})),...META.map(m=>({n:m[0],k:'Metamagic',req:'',x:m[2].replace(/<\/p>\s*<p>/g,'\n\n').replace(/<[^>]*>/g,''),own:0})),...dbm().feat.map(o=>({...o,own:1}))],fto=n=>ftList().find(o=>o.n===n);
const incOf=f=>f.inc?.length&&f.inc||(f.own&&f.n!=='Ability Score Improvement'?incIn(f.x):null)||(f.n==='Grappler'?['Strength','Dexterity']:f.k==='Epic Boon'?f.n==='Boon of Irresistible Offense'?['Strength','Dexterity']:f.n==='Boon of Spell Recall'?['Intelligence','Wisdom','Charisma']:ABIL:null);
const entries=k=>k==='spell'?[...st.lib.map(s=>({n:s.n,...(s.nm?{nm:s.nm}:{}),own:1,s,nd:noText(s),sub:spSub(s)})),...SP.map(s=>({n:s.n,own:0,s,sub:spSub(s)}))]
 :k==='class'?classList().map(o=>({n:o.n,own:o.own,o,sub:`d${o.hd}, ${o.pri||'no primary ability yet'}`,nd:o.own&&!o.f.length}))
 :k==='sub'?classList().flatMap(c=>subList(c.key).map(o=>({n:o.n,own:o.own,o,grp:c.n,sub:c.n,nd:o.own&&(!o.f.length||o.f.some(f=>!f[2]))})))
 :k==='species'?spcList().map(o=>({n:o.n,own:o.own,o,sub:`${o.size.split(' ')[0]}, ${o.speed} feet`,nd:o.own&&(!o.f.length||o.f.some(f=>!f[1]))}))
 :k==='bg'?bgList().map(o=>({n:o.n,own:o.own,o,sub:o.feat||'no feat yet',nd:o.own&&!o.x}))
 :k==='feat'?ftList().map(o=>({n:o.n,own:o.own||0,o,grp:o.k,sub:o.req||o.k,nd:o.own&&!o.x}))
 :k==='mon'?[...BEASTS.map(b=>({n:b[0],own:0,o:{n:b[0],b},sub:`${b[1].split(',')[0]}, CR ${crOf(b[7])}`})),...dbm().mon.map(o=>{const r=sbRead(o.x);return{n:o.n,own:1,o,sub:[r?.m.split(',')[0],monFor(o)].filter(Boolean).join(', ')||'Creature',nd:!r}})]
 :[...ITEMS.map(o=>({n:o.n,own:0,o,sub:o.m})),...dbm().item.map(o=>({n:o.n,own:1,o,sub:o.m||'Magic item',nd:!o.x&&!o.hb}))];
const monFor=o=>[o.cl&&`for a ${o.cl}`,o.s?.length&&`for ${o.s.join(', ')}`].filter(Boolean).join(', '),monText=r=>[r.n,r.m,`AC ${r.ac??''}`,`HP ${r.hp??''}${r.hd?` (${r.hd})`:''}`,r.sp&&'Speed '+r.sp,r.ini&&'Initiative '+r.ini,r.x].filter(Boolean).join('\n');
const spSub=s=>`${s.l?'Level '+s.l:'Cantrip'}, ${[...s.c,...(s.oc||[])].map(cap).join(', ')||'no class yet'}`;

// ---- the plan: what was picked at each level ----
const blankPlan=()=>({name:'',sp:'',lin:'',sab:'Wisdom',bg:'',bp:{},how:'arr',base:{},sk:[],ssk:'',sft:'',ssf:[],eqc:'A',eqb:'A',lang:'Common',lv:[{c:'',hp:'avg',ch:{}}]});
const clvAt=(b,i)=>b.lv.slice(0,i+1).filter(l=>l.c===b.lv[i].c).length;
const subAt=(b,c)=>b.lv.find(l=>l.c===c&&l.ch.sub)?.ch.sub||'';
const subLv=k=>cinfo(k).sl||3;
// Features a level brings, with the placeholders taken out and the subclass's own put in.
const gains=(b,i)=>{const k=b.lv[i].c;if(!k)return[];const n=clvAt(b,i),I=cinfo(k),s=subList(k).find(s=>s.n===subAt(b,k));
 return[...I.f.filter(f=>f[0]===n&&!/ Subclass$|^Ability Score Improvement$|^Epic Boon$/.test(f[1])).map(f=>({n:f[1],x:f[2],g:I.n})),...(s&&n>=subLv(k)?s.f.filter(f=>Math.max(f[0],subLv(k))===n).map(f=>({n:f[1],x:f[2],g:s.n})):[])]};
const APPSUB={'Draconic Sorcery':'Draconic','Fiend Patron':'Fiend'};
const scores=(b,upto=99)=>{const o={};for(const a of ABIL)o[a]=(+b.base[a]||10)+(b.bp[a]||0)+(b.xs?.[a]||0);
 b.lv.slice(0,upto).forEach(l=>{const c=l.ch;if(!c.feat)return;if(c.feat==='Ability Score Improvement'){for(const a of c.asi||[])if(a)o[a]=Math.min(20,o[a]+1)}else{const f=fto(c.feat),a=f&&incOf(f)&&(c.inc||incNow(f));if(a)o[a]=Math.min(f.k==='Epic Boon'?30:20,o[a]+1)}});for(const[f,A]of faOrig(b)){const a=incNow(f,A);if(a)o[a]=Math.min(20,o[a]+1)}return o};
// Feats with their answers: the ones from background and species, and the ones of the levels.
const faOrig=b=>[...new Set([bgFt(b),b.sft])].filter(Boolean).map(n=>[fto(n),b.fa?.[n]]).filter(e=>e[0]&&e[0].n!=='Skilled'),faLv=b=>b.lv.filter(l=>!l.pdf&&l.ch.feat&&l.ch.feat!=='Ability Score Improvement'&&l.ch.feat!=='Skilled').map(l=>[fto(l.ch.feat),{...l.ch.fa,...(l.ch.inc?{in:[l.ch.inc]}:{})}]).filter(e=>e[0]),faAll=b=>[...faOrig(b),...faLv(b)];
const mm=n=>fromScore(n);
const hpMax=b=>{const con=mm(scores(b).Constitution);return b.lv.reduce((t,l,i)=>{const d=cinfo(l.c).hd;return t+Math.max(1,(i?l.hp==='avg'?d/2+1:+l.hp||0:d)+con)+(b.sp==='Dwarf'?1:0)+(subAt(b,l.c)==='Draconic Sorcery'&&clvAt(b,i)>=3?(clvAt(b,i)===3?3:1):0)},b.hx||0)};
const planSkills=(b,own=1)=>new Set([...(own?faAll(b).flatMap(([f,A])=>asksIn(f).some(q=>q.id==='sk')?(A?.sk||[]).filter(s=>s!==ATOOL):[]):[]),...(bgo(b.bg)?.sk||[]),...b.sk,...(b.ssk?[b.ssk]:[]),...(b.sft==='Skilled'?b.ssf||[]:[]),...(bgFt(b)==='Skilled'?b.bsf||[]:[]),...spcAsk(spc(b.sp)).has,...(b.sks||[]),...[...new Set(b.lv.map(l=>l.c))].flatMap(k=>subSkills(ownGains(b,k),k).has),...b.lv.flatMap(l=>[...(l.ch.psk||[]),...(l.ch.feat==='Skilled'?l.ch.skf||[]:[])])].filter(Boolean));
// Every pick of one kind on the whole list of levels, such as the invocations.
const had=(b,k)=>b.lv.flatMap(l=>l.ch[k]||[]).filter(Boolean);
const INVN=[1,3,3,3,5,5,6,6,7,7,7,8,8,8,9,9,9,10,10,10],MAST={barbarian:{1:2,4:1,10:1},fighter:{1:3,4:1,10:1,16:1},paladin:{1:2},ranger:{1:2},rogue:{1:2}};
// Feats and options that let you choose spells, such as Magic Initiate. While a plan is open the choice waits in b.fp;
// apply() then puts it where the Prepare tab keeps it, and from there on it is read from the character.
const asksOf=id=>id&&Object.hasOwn(FEATS,id)&&id!=='Other feat or trait'&&FEATS[id].groups?FEATS[id]:!Object.hasOwn(FEATS,id)&&ownAsks(id),ownAsks=id=>{const f=id&&dbm().feat.find(o=>o.n===id);if(!f)return null;const k=f.n+'|'+f.x+'|'+st.lib.length;if(!spMemo.has(k)){if(spMemo.size>400)spMemo.clear();const g=giveOf(f);spMemo.set(k,g?.any?{groups:spellAsks(f),ab:g.ab||(sameAb(f)?1:0)}:null)}const r=spMemo.get(k);return r?.groups.length?r:null},spMemo=new Map();
const ownerOf=b=>st.chars.find(c=>c.b===b)||(V.m.nc?null:st.chars[st.cur]);
const grpN=(g,b)=>g.n==='pb'?2+Math.floor((b.lv.length-1)/4):g.n;
function fpOf(b,id){if(b.fp?.[id])return b.fp[id];const c=ownerOf(b),f=c?.feats?.find(f=>f.id===id),F=asksOf(id),left=f?[...(c.prep['feat:'+id]||[])].map(spell).filter(Boolean):[];
 return{ab:f&&!f.q?f.ab:'',sp:F.groups.map(g=>left.filter(s=>F.groups.find(x=>x.lv.includes(s.l)&&x.ok(s))===g).map(s=>s.n))}}
// A feat that was deleted from the sheet by hand asks for nothing.
const fpGone=(b,id)=>{const c=ownerOf(b);return!!c&&!b.fp?.[id]&&(b.pf||[]).includes(id)&&!c.feats.some(f=>f.id===id)};
const fpLeft=(b,id)=>{const F=asksOf(id);if(!F||fpGone(b,id))return[];const o=fpOf(b,id),q=F.groups.some((g,i)=>(o.sp[i]||[]).filter(Boolean).length<grpN(g,b));return[...(q?['spells']:[]),...(F.ab||o.ab?[]:['ability'])]};
const lvAsks=l=>[l.ch.feat,l.ch.fs,l.ch.div==='Thaumaturge'?'Divine Order: Thaumaturge':'',l.ch.pri==='Magician'?'Primal Order: Magician':'',(l.ch.inv||[]).includes('Pact of the Tome')?'Pact of the Tome':''].filter((id,i,A)=>asksOf(id)&&A.indexOf(id)===i);
// The choices a level asks for. ok says when one is settled.
function picks(b,i){const l=b.lv[i],k=l.c,c=l.ch,o=[];if(!k||l.pdf)return o;const n=clvAt(b,i),I=cinfo(k),F=I.f.filter(f=>f[0]===n).map(f=>f[1]),add=(id,t,ok,now)=>o.push({id,t,ok:!!ok,now});
 if(n===subLv(k))add('sub','Subclass',c.sub,c.sub);
 if(c.sub==='Circle of the Land')add('land','Land type',c.land,c.land);
 if(F.some(f=>/^(Ability Score Improvement|Epic Boon)$/.test(f))){const f=c.feat&&fto(c.feat),inc=f&&incOf(f);add('feat',F.includes('Epic Boon')?'Epic boon':'Feat or ability scores',c.feat&&(c.feat==='Ability Score Improvement'?c.asi?.[0]&&c.asi?.[1]:!inc||inc.length===1||c.inc),c.feat==='Ability Score Improvement'?'Ability scores '+Object.entries((c.asi||[]).reduce((t,a)=>(a&&(t[a]=(t[a]||0)+1),t),{})).map(([a,n])=>`+${n} ${AB3(a)}`).join(', '):c.feat&&c.feat+(c.inc?`, +1 ${AB3(c.inc)}`:''))}
 if(F.includes('Divine Order'))add('div','Divine Order',c.div,c.div);if(F.includes('Primal Order'))add('pri','Primal Order',c.pri,c.pri);
 if(F.some(f=>/^Fighting Style/.test(f))||gains(b,i).some(g=>g.n==='Additional Fighting Style'))add('fs','Fighting Style',c.fs,c.fs);
 const many=(id,t,q)=>add(id,t,Array.from({length:q},(_,j)=>c[id]?.[j]).every(Boolean),(c[id]||[]).filter(Boolean).join(', ')),G=gains(b,i).map(g=>g.n);
 if(c.feat&&c.feat!=='Skilled'&&c.feat!=='Ability Score Improvement'){const f=fto(c.feat);for(const q of asksIn(f))if(q.id!=='in')add('fa:'+q.id,up1(askName(q))+' for '+f.n,askDone(f,q,c.fa),ansOf(q,c.fa).join(', '))}
 if(c.feat==='Skilled')many('skf','Three skills from Skilled',3);
 if(G.includes('Primal Knowledge'))many('psk','Primal Knowledge, one skill',1);if(G.includes('Bonus Proficiencies')&&c.sub==='College of Lore')many('psk','Bonus Proficiencies, three skills',3);{const a=askAt(b,i);if(a.n)many('psk',`${plur(a.n,'skill')} from ${subAt(b,k)}`,a.n)}
 if(F.some(f=>/^(Scholar|Deft Explorer)$/.test(f)))add('ex1','Expertise, one skill',c.ex?.[0],c.ex?.[0]);
 if(k==='warlock'){const q=INVN[n-1]-(INVN[n-2]||0);if(q)many('inv',`Eldritch Invocations, ${q}`,q)}
 if(MAST[k]?.[n])many('wm',`Weapon Mastery, ${plur(MAST[k][n],'weapon')}`,MAST[k][n]);
 if(F.some(f=>/^Expertise/.test(f)))add('ex','Expertise, two skills',c.ex?.[0]&&c.ex?.[1],(c.ex||[]).filter(Boolean).join(', '));
 if(F.some(f=>/^Metamagic/.test(f)))add('mm','Metamagic, two options',c.mm?.[0]&&c.mm?.[1],(c.mm||[]).filter(Boolean).join(', '));
 for(const[x,q]of Object.entries(optAsk(b,i)))many(x,`${OPTS[x][1]}, ${q}`,q);
 for(const id of lvAsks(l))if(!fpGone(b,id))add('fp:'+id,(asksOf(id).ab?'Spells from ':'Spells and ability from ')+id.replace(/^.*: /,''),!fpLeft(b,id).length,fpOf(b,id).sp.flat().filter(Boolean).join(', '));
 return o}
const openOf=b=>b.lv.flatMap((l,i)=>picks(b,i).filter(p=>!p.ok).map(p=>({...p,i})));
const clsSay=b=>{const m=new Map();for(const l of b.lv)if(l.c)m.set(l.c,(m.get(l.c)||0)+1);return[...m].map(([k,n])=>cinfo(k).n+' '+n).join(' / ')};
// Multiclass rule: 13 in the primary ability of the new class and of the ones you have.
const needs13=k=>{const p=cinfo(k).pri||'';return p.includes(' or ')?[p.split(' or ')]:p.split(' and ').filter(Boolean).map(a=>[a])};
const short13=(b,k)=>{const s=scores(b);return[...new Set([k,...b.lv.map(l=>l.c)])].filter(Boolean).flatMap(x=>needs13(x).filter(g=>!g.some(a=>s[a]>=13)).map(g=>g.map(AB3).join(' or ')+' 13'))};

// How many uses a feature of an added class or subclass has at this level of the class: dice in a pool, a table, or a number of times.
function usesNow(x,lv){const t=String(x||'').replace(/[*_]/g,'').replace(/’/g,"'"),W={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10},N=w=>W[String(w).toLowerCase()]??(+w||0);
 const R=/regains?[^.]{0,20}\ball\b[^.]*?\b(short or (?:a )?long|short|long) rest/i.exec(t)||/regains?[^.]{0,40}\b(?:expended|spent)\b[^.]*?\b(short or (?:a )?long|short|long) rest/i.exec(t),back=()=>R&&/^short/i.test(R[1])?'short':'long';let m;
 const rows=[...t.matchAll(/^(\d+)(?:st|nd|rd|th)?\s*\|\s*(?:d\d+\s*\|\s*(\d+)|(\d+)\s*\|\s*d\d+|(\d+)d\d+)\s*$/gim)].map(r=>[+r[1],+(r[2]||r[3]||r[4])]);
 const die=/\b(Superiority|Psionic Energy|[A-Z]\w+) Di(?:c|)e\b/.exec(t),nm=die&&/Superiority|Psionic Energy/.test(die[1])?die[1]+' Dice':'';
 if(R&&/\bdi(?:c|)e\b/i.test(t)){let q=0;
  if(rows.length)for(const[l,n]of rows)if(l<=lv)q=n;
  if(!q&&(m=/\b(?:number of (?:dice|d\d+s?)[^.]{0,30}?equal(?:s| to)|pool of d\d+s?[^.]{0,20}equal to)\s+(?:(\d+|one) (?:plus|\+) )?(half |twice |two times )?your \w+ level/i.exec(t)))q=(m[1]?N(m[1]):0)+(/half/i.test(m[2]||'')?Math.floor(lv/2):m[2]?2*lv:lv);
  if(!q&&(m=/\b(?:pool of|have|has) (\w+) (?:d\d+s?\b|[A-Z][\w ]{2,20} Dic?e\b)/.exec(t))&&(q=N(m[1])))for(const a of t.matchAll(/\b(?:levels? )?(\d+)(?:st|nd|rd|th)?(?: level)? \((\w+) dice/gi))if(+a[1]<=lv)q=Math.max(q,N(a[2]));
  if(q)return{n:nm,q:String(q),back:back(),...(back()==='long'&&/regain one\b[^.]*\bshort rest/i.test(t)?{one:1}:{})}}
 if(m=/\brolls? (one|two|three|four) d20s? and record\b/i.exec(t))return{n:'',q:String(N(m[1])),back:'long'};
 if(m=/equal to twice your (\w+) modifier/i.exec(t))return{n:'',q:`${m[1].toLowerCase()} * 2`,back:back()};
 const S=t.split(/(?<=[.!?])\s+|\n+/).filter(s=>!/\bonce (?:per|on each of your|each) turn/i.test(s)),again=S.filter(s=>/\b(?:short|long) rest/i.test(s)).join(' ');
 const u=/\brest/i.test(again)?SHOT.usesIn(S.join(' ').replace(/\btwice (?=your|the|its|as)/gi,'double ')):null;if(u)return{n:'',...u};m=/\bregain the ability to (?:do so|cast)\b[^.]*?\b(short or (?:a )?long|short|long) rest/i.exec(t);return m?{n:'',q:'1',back:/^short/i.test(m[1])?'short':'long'}:null}
// What the features of an added subclass bring besides text. S is the entry, L its features so far, k the class.
const sents=t=>String(t||'').replace(/[*_]/g,'').replace(/’/g,"'").split(/(?<=[.;!?])\s+|\n+/).filter(s=>s&&!/\|/.test(s)),subOwn=(b,k)=>dbm().sub.find(s=>s.cls===k&&s.n===subAt(b,k));
function subSpells(L){const T=L.filter(f=>!/^Spellcasting$/i.test(f.n)),R={fx:[],any:0,ab:''};
 for(const f of T){const S=sents(f.x).filter(s=>/\b(?:casts?|learn|know|gain|have|prepared)\b/i.test(s)&&!/\bcursed by\b|\bdispel(?:s|led)?\b(?! magic)|\b(?:after|when(?:ever)?|if) you cast\b|under the effect|\bthe effects? of\b|\bon an? \d/i.test(s)).map(s=>s.replace(/^while [^,.]*,\s*/i,'')),g=givesOf(S.join(' '),allNames(),()=>1),u=usesNow(f.x,1);if(g.ab&&!R.ab)R.ab=g.ab;for(const e of g.fx)if(!R.fx.some(x=>x[0]===e[0]))R.fx.push([e[0],1,u?.q==='1'?1:0]);
  if(S.some(s=>!/^if you already/i.test(s)&&/\b(?:learn|know|gain)\b[^.]*\bcantrips?\b[^.]*\bchoice\b|\bability to cast a cantrip\b/i.test(s)))R.any=1}
 return R}
// Skills, saving throws and training that come with it: has, n to choose out of L, ex when they are Expertise too.
function subSkills(L,k){const R={has:[],n:0,L:[],ex:0,sv:[]},all=Object.keys(SKILL),W={two:2,three:3,four:4};
 for(const s of L.flatMap(f=>sents(f.x))){if(/^if you already|with which you have|^(?:a|the) creature|^when(?:ever)? you (?:make|attack|cast)|in its possession/i.test(s))continue;let m;
  if(m=/\bproficiency in (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throws/i.exec(s)){if(!R.sv.includes(m[1]))R.sv.push(m[1]);continue}
  if(/\bhave expertise in (?:those|these|both)\b/i.test(s)){R.ex=1;continue}if(!/\b(?:gain|have|learn)\b[^.]*proficien/i.test(s)||!/\bskills?\b/i.test(s))continue;
  const N=all.filter(a=>new RegExp('\\b'+a+'\\b').test(s)),cs=/available to/i.test(s)?cinfo(k).sk||[]:[];
  if(/\bif you (?:already )?have it\b/i.test(s)&&N.length)R.has.push(...N.filter(a=>!R.has.includes(a)));
  else if(/your choice/i.test(s)){const q=/\b(two|three|four)\b[^.]*\bskills?\b/i.exec(s);R.n+=q?W[q[1].toLowerCase()]:1;R.L=[...new Set([...R.L,...N,...cs])]}else R.has.push(...N.filter(a=>!R.has.includes(a)))}
 return R}
const trainS=L=>L.flatMap(f=>sents(f.x)).filter(s=>/\b(?:gains?|have)\b[^.]*proficiency with\b/i.test(s)&&!/^if you already|with which you have|^when(?:ever)? you (?:attack|hit)/i.test(s));
const trains=(L,w)=>trainS(L).some(s=>{const t=s.toLowerCase(),z=new RegExp('\\b'+w.k+'\\b[^,.;]*\\bweapons?\\b','i').exec(s);if(new RegExp('\\b'+w.n.toLowerCase()+'s?\\b').test(t))return true;if(!z)return false;const q=/weapons? that (have|don't have|lack) the ([^.]*?) propert/i.exec(s),has=q&&q[2].split(/,|\bor\b|\band\b/).some(p=>p.trim()&&w.p.includes(p.trim()));return!(/\branged\b/i.test(z[0])&&!w.r||/\bmelee\b/i.test(z[0])&&w.r)&&(!q||(q[1]==='have')===!!has)});
// The same for the lines on the sheet: armor, weapons and tools.
function trainT(L){const R={Armor:[],Weapons:[],Tools:[]},put=(k,t)=>{if(t&&!R[k].includes(t))R[k].push(t)};
 for(const s of trainS(L))for(let p of (/proficiency with (.*?)(?:, and you (?!have)[^.]*)?[.;]?$/i.exec(s)?.[1]||'').replace(/^(?:your choice of )/i,'').split(/,\s*(?:and\s+)?|\s+and\s+(?:the\s+)?/i)){p=p.replace(/^(?:the|all)\s+/i,'').replace(/\s+if you don't.*$/i,'').trim();if(/^(?:them|these|it|you)\b|proficiency/i.test(p))continue;const P=p.charAt(0).toUpperCase()+p.slice(1);
  if(/\b(?:light|medium|heavy)\b.*armor|\bshields?\b/i.test(p))put('Armor',P);else if(/weapon/i.test(p))put('Weapons',P);else if(/tools|supplies|kit|gaming set|instrument|utensils/i.test(p))put('Tools',P)}
 return R}
// The features of an added subclass that a plan has, and those of an added class.
const ownGains=(b,k,to=b.lv.length-1)=>{const S=subOwn(b,k);return S?b.lv.slice(0,to+1).flatMap((l,i)=>l.c===k&&!l.pdf?gains(b,i).filter(g=>g.g===S.n).map(g=>({...g,i})):[]):[]};
function askAt(b,i){const k=b.lv[i].c;return subSkills(ownGains(b,k,i).filter(g=>g.i===i),k)}
// Lists of options that a class, subclass or feat picks from: where a level keeps them, their kind, the name of the list on the sheet, and how the text calls them.
const OPTS={mv:['Maneuver','Maneuvers','maneuvers?'],ars:['Arcane Shot','Arcane Shots','Arcane Shot options?'],rn:['Rune','Runes','runes?'],ed:['Elemental Discipline','Elemental Disciplines','(?:elemental )?disciplines?'],inf:['Infusion','Infusions','(?:artificer )?infusions?'],fme:['Metamagic','Metamagic','Metamagic options?'],fei:['Eldritch Invocation','Eldritch Invocations','Eldritch Invocation(?: option)?s?'],ffs:['Fighting Style','Fighting Style','Fighting Style options?']},OPTK=[...new Set([...Object.values(OPTS).map(o=>o[0]),'Renown'])].filter(k=>k!=='Fighting Style');
const FTK=['Origin','General','Fighting Style','Epic Boon',...OPTK],optLv=o=>o.lv||+(/\blevel (\d+)\+/i.exec(o.req||'')?.[1]||0),optL=(k,n=20)=>ftList().filter(f=>f.k===k&&optLv(f)<=n),metaL=()=>[...META,...(st.db?.feat||[]).filter(f=>f.k==='Metamagic').map(f=>[f.n,+(/\bspend (\d) sorcery point/i.exec(f.x)?.[1]||1),paras(f.x||'')])];
// How many of each list these features have given at a level, read from their text.
function optN(L,lv){const R={},W={a:1,an:1,one:1,two:2,three:3,four:4,five:5};for(const f of L)for(const[k,[,,w]]of Object.entries(OPTS)){const t=String(f.x||'').replace(/[*_]/g,'');if(!new RegExp('\\b'+w+'\\b','i').test(t))continue;let n=0;
  for(const s of sents(t)){let m;if(m=new RegExp('\\blearn (an|one|two|three) additional\\b[^.]*?\\b'+w+'\\b[^.]*?\\blevels? ([\\d, and]+)','i').exec(s))n+=W[m[1].toLowerCase()]*(m[2].match(/\d+/g)||[]).filter(x=>+x<=lv).length;else if(m=new RegExp('\\b(?:learn|know) (one|two|three|four|five) (?:[a-z]+ )?'+w+'\\b[^.]*\\byour choice','i').exec(s))n+=W[m[1].toLowerCase()]}
  const T=[...t.matchAll(/^(\d+)(?:st|nd|rd|th)?\s*\|\s*(\d+)\s*$/gim)];if(T.length&&n&&new RegExp('\\bnumber of '+w+'|'+w+' known','i').test(t)){n=0;for(const r of T)if(+r[1]<=lv)n=+r[2]}
  if(n)R[k]=(R[k]||0)+n}return R}
// What one level asks for: what its class has now, less what it had a level before, and what a feat picked there brings. Only lists that hold something here.
function optAsk(b,i){const l=b.lv[i],k=l.c,R={};if(!k||l.pdf)return R;const n=clvAt(b,i),L=ownGains(b,k,i);if(L.length){const A=optN(L,n),B=optN(L.filter(g=>g.i<i),n-1);for(const x in A)R[x]=Math.max(0,A[x]-(B[x]||0))}for(const f of[l.ch.feat,l.ch.fs])if(f){const o=fto(f);if(o?.own)for(const[x,q]of Object.entries(optN([o],1)))R[x]=(R[x]||0)+q}
 for(const x in R)if(!R[x]||!optL(OPTS[x][0]).length)delete R[x];return R}
// Counters on Track for uses that added classes, subclasses, species and feats name in their text. Hidden, renamed or changed ones stay the player's.
function blCounts(c,G,lvOf,rest){const b=c.b,O=c.tk.own,mine=O.filter(o=>!o.bl||o.me),was=new Map(O.filter(o=>o.bl&&!o.me).map(o=>[o.n,o])),N=[],put=(n,u)=>{if(!u||N.some(o=>o.n===n)||mine.some(o=>sameN(o.o||o.n)===sameN(n))||c.hid.includes('own:'+n))return;const m=usesOf(u.q,c);if(!m&&m!==0)return;N.push({n,max:Math.max(1,m),f:/^\d+$/.test(u.q)?'':u.q,back:u.back,...(u.one?{one:1}:{}),used:Math.min(Math.max(1,m),was.get(n)?.used||0),bl:1})};
 for(const g of G){let u=usesNow(g.x,lvOf(g));if(!u)continue;const up=G.find(h=>h!==g&&new RegExp('\\broll (two|three|four|five) d20s? for your '+g.n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' feature','i').test(h.x));if(up)u={...u,q:String({two:2,three:3,four:4,five:5}[/\broll (\w+) d20/i.exec(up.x)[1].toLowerCase()])};if(u.q==='1'&&rest.has(g.n))continue;put((u.n||g.n).slice(0,60),u)}
 return[...mine,...N]}
// What the plan put on the sheet last time goes, what it puts there now comes, and anything else on the list is the player's own.
const swapIn=(L,was,now)=>{const W=new Set(was||[]);return[...new Set([...(L||[]).filter(x=>!W.has(x)||now.includes(x)),...now.filter(x=>!W.has(x)||(L||[]).includes(x))])]};
const alwOf=(t,lv)=>String(t||'').split('\n').flatMap(t=>{const m=/^\s*(\d+)\s*:\s*(.*)$/.exec(t);return m&&lv>=+m[1]?m[2].split(',').map(x=>x.trim()).filter(Boolean):[]});
const wpnOf=n=>{const t=String(n).toLowerCase();return WPN.filter(w=>new RegExp('\\b'+w.n.toLowerCase()+'s?\\b').test(t)).sort((a,b)=>b.n.length-a.n.length)[0]};
// Weapons a class is trained with, read from its own words: all of a kind, or only those with a property.
const skilled=(b,w)=>[...new Set(b.lv.map(l=>l.c))].some(k=>{if(trains(ownGains(b,k),w))return true;const t=cinfo(k).wp||'',q=/Martial weapons that have the (.*?) propert/.exec(t);return t.toLowerCase().includes(w.n.toLowerCase())||new RegExp(w.k).test(t)&&(w.k==='Simple'||!q||q[1].split(' or ').some(p=>w.p.includes(p)))});
function weaponRow(c,n){const b=c.b||{lv:c.classes.map(k=>({c:k.key||k.id,ch:{}}))},w=WPN.find(w=>w.n===n);if(!w)return;const s=c.abil.Strength||0,d=c.abil.Dexterity||0,monk=b.lv.some(l=>l.c==='monk')&&!w.r&&(w.k==='Simple'||/Light/.test(w.p)),m=w.r?d:/Finesse/.test(w.p)||monk?Math.max(s,d):s,h=m+(skilled(b,w)?profBonus(c):0)+(w.r&&b.lv.some(l=>l.ch.fs==='Archery')?2:0),[q,t]=w.d.split(' ');
 return{n:w.n,hit:sg(h),dmg:`${/d/.test(q)?q+(m?sg(m):''):Math.max(0,+q+m)} ${t}`,x:[w.p,had(b,'wm').includes(w.n)?'Mastery: '+w.m:''].filter(Boolean).join('. '),bl:1}}
const TOOLS={rogue:'Thieves’ Tools',druid:'Herbalism Kit',bard:'Three musical instruments',monk:'One artisan’s tool or musical instrument'},monkStep=n=>n<2?0:n<6?10:n<10?15:n<14?20:n<18?25:30;
// Writes the plan onto the sheet. Spent slots, notes, gear and prepared spells stay, and so does what the player changed or deleted by hand.
function apply(c){const b=c.b,old=ownHp(c),sc=scores(b),L=new Map(),hid=k=>c.hid.includes(k);b.lv.forEach((l,i)=>{if(!l.c)return;const o=L.get(l.c)||{k:l.c,n:0,mm:[]};o.n++;if(l.ch.land)o.land=l.ch.land;o.mm.push(...(l.ch.mm||[]).filter(Boolean));L.set(l.c,o)});
 const pa0=clone(b.pa||{}),was=new Map(c.classes.map(k=>[k.key||k.id,k])),free=['custom1','custom2','custom3'].filter(x=>!c.classes.some(k=>k.id===x&&L.has(k.key||k.id)));
 c.classes=[...L.values()].map(o=>{const I=cinfo(o.k),s=subAt(b,o.k),app=CLASSES[o.k]?.subs||{},a=o.land?'Land, '+o.land:Object.hasOwn(app,APPSUB[s]||s)?APPSUB[s]||s:'',S=dbm().sub.find(x=>x.cls===o.k&&x.n===s),w=was.get(o.k)||{},id=I.own?w.id||free.shift():o.k;if(!id)return null;
  const same=(w.subn||w.sub||'')===(a||s),k={...w,id,key:o.k,lv:o.n,sub:a};delete k.subn;if(!same)for(const x of['later','cast','cl','ca'])if(!I.own)delete k[x];if(s&&!a)k.subn=s;
  const A=alwOf(S?.alw,o.n);k.alw=swapIn(k.alw,b.pa?.[o.k],A);if(!k.alw.length)delete k.alw;(b.pa??={})[o.k]=A;if(S?.cast&&canCast({id}))Object.assign(k,{cast:1,cl:S.cl||'wizard',ca:S.ca||'Intelligence'});
  if(o.k==='sorcerer'){k.mm=swapIn(k.mm,b.pm,o.mm);b.pm=o.mm}
  const D=dbm().class.find(x=>'own:'+x.n===o.k);if(I.own)Object.assign(k,{nm:I.n,me:1},D?{hd:D.hd,ty:D.ty==='none'?'':D.ty||'',cl:D.cl||'',ca:D.ca||'Intelligence',cn:D.cn??2,pd:D.pd||0,ml:[...new Set([...(k.ml||[]),...(D.ml||[])])]}:{hd:k.hd||8,ty:k.ty||'',cl:k.cl||'',ca:k.ca||'Intelligence'});return k}).filter(Boolean);
 for(const k of c.classes)c.prep[k.id]??=[];
 for(const a of ABIL){c.sh.score[a]=sc[a];c.abil[a]=mm(sc[a])}
 for(const k of b.px||[])delete c.sh.prof[k];const P=c.sh.prof,px=new Set(),put=(k,v)=>{if(!P[k])px.add(k);P[k]=Math.max(P[k]||0,v)};
 if(!b.lv[0].pdf)for(const a of cinfo(b.lv[0].c).save)put('save:'+a,1);for(const s of planSkills(b))put('skill:'+s,1);for(const s of had(b,'ex'))put('skill:'+s,2);{const base=planSkills(b,0);for(const[f,A]of faAll(b))for(const[k,v]of faFx(f,A,k=>base.has(k.slice(6))).prof)put(k,v)}for(const k of L.keys()){const g=ownGains(b,k),q=subSkills(g,k);for(const a of q.sv)put('save:'+a,1);if(q.ex)b.lv.forEach((l,i)=>{if(l.c===k&&askAt(b,i).ex)for(const s of(l.ch.psk||[]).filter(Boolean))put('skill:'+s,2)})}b.px=[...px];for(const[k,v]of Object.entries(b.po||{}))if(v)P[k]=v;else delete P[k];
 const S=spc(b.sp);if(b.sp){const nm=b.psp===b.sp?c.species.nm:'';c.species=SPECIES[b.sp]?{id:b.sp,lin:b.lin||Object.keys(SPECIES[b.sp].lins||{})[0]||'',ab:b.sab,...(nm?{nm}:{})}:{id:'Other species',lin:'',ab:'Charisma',nm:nm||b.sp};if(b.lin==='High Elf'&&!c.prep.species?.length)c.prep.species=['Prestidigitation'];
  const V=c.sh.val,n=(S?.speed||30)+(b.lin==='Wood Elf'?5:0);if(n!==b.pspd){V.speed=(V.speed??30)+n-(b.pspd??V.speed??30);b.pspd=n}if(b.psp!==b.sp)delete b.psf;if(S&&b.psp!==b.sp)c.sh.about.size=S.size.split(' ')[0];b.psp=b.sp}
 if(b.bg&&b.pbg!==b.bg)c.sh.about.background=b.pbg=b.bg;
 cutTx(c,b.pfx);const first=cinfo(b.lv[0].c),T=b.lv[0].pdf?{}:{Armor:first.ar==='None'?'':first.ar,Weapons:first.wp,Tools:b.tool??([bgo(b.bg)?.tool,TOOLS[b.lv[0].c]].filter(Boolean).join(', ')),Languages:b.lang};for(const k of L.keys())for(const[t,A]of Object.entries(trainT(ownGains(b,k)))){const now=String(T[t]||'');T[t]=[now,...A.filter(a=>!now.toLowerCase().split(/,\s*(?:and\s+)?|\s+and\s+/).includes(a.toLowerCase()))].filter(Boolean).join(', ')}for(const[k,x]of Object.entries(T))if((c.sh.text[k]||'')===(b.pt?.[k]||'')){if(x)c.sh.text[k]=x;else delete c.sh.text[k];(b.pt??={})[k]=x||''}
 const faF=faAll(b).map(([f,A])=>({f,A,x:faFx(f,A,()=>0)}));b.pfx=addTx(c,faF.flatMap(e=>e.x.text));if(!b.pfx.length)delete b.pfx;c.defs=[...c.defs.filter(d=>!d.bl),...faF.filter(e=>e.x.res.length).map(e=>({k:'res',n:e.f.n,to:e.x.res,on:c.defs.find(d=>d.bl&&d.n===e.f.n)?.on??1,it:'',bl:1}))];
 const all=[...(bgFt(b)?[[bgFt(b)]]:[]),...(b.sft?[[b.sft]]:[]),...b.lv.flatMap(l=>[l.ch.feat,l.ch.fs].filter(Boolean).map(f=>[f]))].filter(f=>f[0]!=='Ability Score Improvement').concat(faF.flatMap(e=>e.x.op).map(n=>[n])),G=b.lv.flatMap((l,i)=>l.pdf?[]:gains(b,i).map(g=>({...g,c:l.c})));
 // Spells in the features of added subclasses: always prepared for a class that casts, an own source for one that does not.
 const SP1=new Map(),SN=new Set();for(const k of c.classes){const q=k.key||k.id,E=subOwn(b,q);if(!E)continue;const s=subSpells(G.filter(g=>g.c===q&&g.g===E.n)),cast=!!castAs(k).prep,names=s.fx.map(e=>e[0]);if(cast){const A=[...new Set([...(b.pa?.[q]||[]),...names])];k.alw=swapIn(was.get(q)?.alw,pa0[q],A);if(!k.alw.length)delete k.alw;(b.pa??={})[q]=A}else for(const n of alwOf(E.alw,k.lv))if(!names.some(x=>sameN(x)===sameN(n)))s.fx.push([findSpell(n,[...st.lib,...SP])?.n||n,1,0]);
  if(!cast)for(const e of s.fx)if(e[2])for(const g of G)if(g.g===E.n&&g.x.toLowerCase().includes(e[0].toLowerCase()))SN.add(g.n);const fx=cast?[]:s.fx;if(fx.length||s.any)SP1.set(E.n,{fx,any:s.any,...(cast?{}:{will:1}),ab:s.ab||(cast?castAs(k).ab||k.ca||'':q==='monk'?'Wisdom':''),xl:[]})}
 // Feats and features that bring spells. One that was deleted by hand does not come back.
 {const keep=new Map(c.feats.map(f=>[f.id,f])),W=[...all.map(f=>[f[0],/Wizard/.test(f[0])?'Intelligence':'Wisdom']),...b.lv.flatMap(l=>[...(l.ch.div==='Thaumaturge'?[['Divine Order: Thaumaturge','Wisdom']]:[]),...(l.ch.pri==='Magician'?[['Primal Order: Magician','Wisdom']]:[]),...((l.ch.inv||[]).includes('Pact of the Tome')?[['Pact of the Tome','Charisma']]:[])])].filter(([id],i,A)=>Object.hasOwn(FEATS,id)&&A.findIndex(x=>x[0]===id)===i),XL=[];
  for(const e of[...(S?.own&&!b.psf?[S]:[]),...all.map(f=>fto(f[0])).filter(f=>f?.own&&!Object.hasOwn(FEATS,f.n))]){if(W.some(w=>w[0]===e.n))continue;const g=giveOf(e);if(!g)continue;XL.push(...g.xl);if(g.fx.length||g.any)W.push([e.n,0,e,g])}
  for(const[L,ks,a]of[['Eldritch Invocations',['inv','fei'],'Charisma'],['Elemental Disciplines',['ed'],'Wisdom']]){const s=subSpells([...new Set(ks.flatMap(x=>had(b,x)))].filter(n=>n!=='Pact of the Tome').map(fto).filter(Boolean));if(s.fx.length)SP1.set(L,{fx:s.fx,any:0,ab:a,xl:[],will:1})}
  for(const[n,g]of SP1)if(!W.some(w=>w[0]===n)&&!Object.hasOwn(FEATS,n))W.push([n,0,{n},g]);
  c.feats=[...c.feats.filter(f=>!f.bl),...W.filter(([id])=>keep.get(id)?.bl||!keep.has(id)&&!(b.pf||[]).includes(id)).map(([id,ab,e,g])=>e?{...giveFeat(e,g,c,keep.get(id)),bl:1}:({...keep.get(id),id,ab:keep.get(id)?.ab||ab,...(keep.has(id)||FEATS[id].ab||!FEATS[id].groups?{}:{q:1}),bl:1}))];b.pf=W.map(w=>w[0]);
  for(const[id,o]of Object.entries(b.fp||{})){const f=c.feats.find(f=>f.id===id);if(!f)continue;if(o.ab){f.ab=o.ab;delete f.q}c.prep['feat:'+id]=[...new Set(o.sp.flat().filter(Boolean))]}delete b.fp;for(const e of faF){const a=incNow(e.f,e.A),f=sameAb(e.f)&&INT_WIS_CHA.includes(a)&&c.feats.find(x=>x.id===e.f.n);if(f){f.ab=a;delete f.q}}
  for(const k of c.classes){const q=k.key||k.id,X=castAs(k).prep?[...new Set([...exlOf(dbm().sub.find(x=>x.cls===k.key&&x.n===subAt(b,k.key))),...XL])]:[];k.ml=swapIn(k.ml,b.pml?.[q],X);if(!k.ml.length)delete k.ml;if(X.length||b.pml?.[q])(b.pml??={})[q]=X}}
 {const M=[],has=n=>G.some(g=>g.n===n),lv=(k,p)=>b.lv.filter(l=>l.c===k&&(!p||l.pdf)).length,um=monkStep(lv('monk'))-monkStep(lv('monk',1));if(all.some(f=>f[0]==='Alert'))M.push(['Alert',profBonus(c),'init']);if(all.some(f=>f[0]==='Defense'))M.push(['Defense',1,'ac']);if(has('Fast Movement'))M.push(['Fast Movement',10,'speed']);if(has('Roving'))M.push(['Roving',10,'speed']);if(um>0)M.push(['Unarmored Movement',um,'speed']);
  const was=new Map(c.mods.filter(m=>m.bl).map(m=>[m.n,m]));c.mods=[...c.mods.filter(m=>!m.bl),...M.filter(([n])=>was.has(n)||!(b.pn||[]).includes(n)).map(([n,v,k])=>({n,op:'add',v,to:[k],on:was.get(n)?.on??1,it:'',bl:1}))];b.pn=M.map(m=>m[0])}
 // Armor class without armor: the class's or subclass's own way, used by gearAc in sheet.js.
 b.ud=G.flatMap(g=>g.n==='Unarmored Defense'?[['Unarmored Defense',g.c==='monk'?'Wisdom':'Constitution',g.c==='monk'?1:0]]:g.n==='Draconic Resilience'?[['Draconic Resilience','Charisma',0]]:[]);
 const same=(x,y)=>(x.o||x.n).toLowerCase()===y.toLowerCase(),mineF=c.sh.feat.filter(f=>!f.bl||f.me),F=[],fadd=(g,n,x)=>{if(hid('feat:'+n)||mineF.some(f=>same(f,n)))return;const o=F.findIndex(f=>f.g===g&&f.n===n);if(o>=0)F[o].x=x||F[o].x;else F.push({g,n,x:x||'',bl:1})};
 for(const k of L.keys()){for(const g of G)if(g.c===k&&!/^(Spellcasting|Pact Magic|Eldritch Invocations|Weapon Mastery)$/.test(g.n))fadd(g.g,g.n,g.x)
  if(k==='warlock')for(const n of new Set(had(b,'inv'))){const q=had(b,'inv').filter(x=>x===n).length;fadd('Eldritch Invocations',n+(q>1?` (${q} times)`:''),fto(n)?.x)}}
 for(const x in OPTS)for(const n of new Set(had(b,x)))fadd(OPTS[x][1],n,fto(n)?.x);
 if(had(b,'wm').length)fadd('Weapon Mastery','Weapon Mastery',had(b,'wm').map(n=>`${n}: ${WPN.find(w=>w.n===n)?.m||''}`).join('\n'));
 if(S&&!b.psf)for(const[n,x]of S.f)if(!/^(Forest|Rock) Gnome$/.test(n)||n===b.lin)fadd(S.n,n,x);
 for(const[n]of all){const f=fto(n);if(f)fadd('Feats',f.n,f.x)}
 for(const e of faF){const o=F.find(o=>o.g==='Feats'&&o.n===e.f.n);if(o&&asksIn(e.f).length)o.fa={A:clone(e.A)}}
 c.sh.feat=[...F,...mineF];
 if(b.wpn){const mineA=c.sh.atk.filter(a=>!a.bl||a.me);c.sh.atk=[...b.wpn.filter(n=>!hid('atk:'+n)&&!mineA.some(a=>same(a,n))).map(n=>weaponRow(c,n)).filter(Boolean),...mineA]}
 {const H=[...G.filter(g=>subOwn(b,g.c)?.n===g.g||isMine(g.c)&&cinfo(g.c).own&&cinfo(g.c).n===g.g),...(S?.own&&!b.psf?S.f.map(([n,x])=>({n,x,g:S.n})):[]),...all.map(f=>fto(f[0])).filter(f=>f?.own).map(f=>({n:f.n,x:f.x,g:'Feats'})),...[...new Set(['inv',...Object.keys(OPTS)].flatMap(x=>had(b,x)))].map(fto).filter(Boolean).map(f=>({n:f.n,x:f.x,g:'Options'}))];
  for(const h of H)if(!h.c&&givesOf(h.x,allNames(),()=>1).fx.some(e=>e[2]))SN.add(h.n);c.tk.own=blCounts(c,H,g=>g.c?b.lv.filter(l=>l.c===g.c).length:b.lv.length,SN)}
 const cur=c.tk.cur;c.tk.max=Math.max(1,hpMax(b));if(cur!=null)c.tk.cur=Math.max(0,Math.min(maxHp(c),cur+Math.max(0,c.tk.max-old)));return tidy(c)}
// The attack of a weapon in the gear: the plain weapon it is made from, with its bonus to attack and damage. Empty for anything else.
function gearAtk(o){const c=ch();if(!o)return null;const r=dbm().item.find(i=>sameN(i.n)===sameN(o.n)),q=srdItem(o.n),m=String(r?.m||q?.m||''),x=String(o.x||r?.x||q?.x||'');if(m&&!/weapon|staff/i.test(m)||/^(?:Armor|Ammunition)/.test(m)||armorOf(o.n))return null;
 const w=wpnOf(o.n)||wpnOf(m);if(!w)return null;const a=weaponRow(c,w.n),B=/\+(\d)\b/.exec(o.n)||/\+(\d) bonus to (?:the )?attack/i.exec(x),p=B?+B[1]:0,num=z=>parseInt(String(z||0).replace('−','-'))||0,h=num(a.hit)+p,d=a.dmg.replace(/^(\S*?d\d+)([+−-]\d+)?/,(y,k,z)=>{const t=num(z)+p;return k+(t?sg(t):'')});return{n:o.n,hit:sg(h),dmg:d,x:a.x}}
const gearFrom=(c,t)=>{if(!t)return;for(let q of t.replace(/\.$/,'').split(/,\s*(?![^(]*\))/)){q=q.replace(/^and /,'').trim();const g=/^(\d+) GP$/.exec(q);if(g){c.sh.coin.GP=(+c.sh.coin.GP||0)+ +g[1];continue}const m=/^(\d+) (.*)$/.exec(q),n=m?m[2].replace(/s$/,''):q;if(!n)continue;const L=/^(Arrow|Bolt)$/.test(n)?c.tk.items:c.sh.eq,e=L.find(x=>x.n===n);if(e)e.q+=m?+m[1]:1;else L.push(L===c.tk.items?{n,q:+m?.[1]||1,me:1}:{n,q:m?+m[1]:1,w:armorOf(n)||wpnOf(n)?1:0,at:0,me:1})}};
function fromPlan(b){const c=blankChar();c.b=b;c.name=b.name.trim()||'New character';c.classes=[];c.prep={};c.abil={};gearFrom(c,cinfo(b.lv[0].c).eq?.[b.eqc]);gearFrom(c,bgo(b.bg)?.eq?.[b.eqb]);for(const o of c.sh.eq)if(armorOf(o.n))o.ac=armorOf(o.n);b.wpn=[...new Set(c.sh.eq.map(o=>wpnOf(o.n)?.n).filter(Boolean))];apply(c);c.tk.cur=null;c.tk.lvl=b.lv.length;return tidy(c)}
// A character from a PDF, or made before there was a list of levels: its levels so far count as given, and every number stays as it is.
function toPlan(c){const b=blankPlan(),db=dbm(),sub={Draconic:'Draconic Sorcery',Fiend:'Fiend Patron'};b.name=c.name||'';b.sp=!c.species.nm&&SPX[c.species.id]?c.species.id:'';b.lin=c.species.lin||'';b.sab=c.species.ab||'Wisdom';b.how='own';delete b.lang;
 if(!c.tk.max)c.tk.max=ownHp(c);for(const a of ABIL)b.base[a]=baseScore(c,a);b.lv=[];
 for(const k of c.classes){k.key=k.id;if(isOwn(k)){const o=k.nm||'My own class';let n=o,i=2;while(Object.hasOwn(CL,n.toLowerCase())||c.classes.some(x=>x!==k&&x.key==='own:'+n))n=`${o} ${i++}`;k.key='own:'+n;k.nm=n;if(!db.class.some(x=>x.n===n))db.class.push({n,hd:k.hd||8,pri:'',save:[],sk:[],skn:2,wp:'',ar:'',ty:k.ty||'none',cl:k.cl||'',ca:k.ca||'Intelligence',cn:k.cn||0,pd:k.pd||0,ml:[...(k.ml||[])],sl:3,f:[],eq:{}})}
  const land=/^Land, (.*)$/.exec(k.sub||''),s=land?'Circle of the Land':sub[k.sub]||k.sub||k.subn||'',ch={...(s?{sub:s}:{}),...(land?{land:land[1]}:{})};
  if(s&&!k.sub&&!subList(k.key).some(x=>x.n===s))db.sub.push({n:s,cls:k.key,f:[],alw:'',...(k.cast?{cast:1,cl:k.cl,ca:k.ca}:{})});
  for(let i=0;i<k.lv;i++)b.lv.push({c:k.key,pdf:1,hp:'avg',ch:i===Math.min(2,k.lv-1)?ch:{}})}
 b.psp=b.sp;b.pspd=b.sp?(spc(b.sp).speed||30)+(b.lin==='Wood Elf'?5:0):undefined;if(b.pspd===undefined)delete b.pspd;b.hx=c.tk.max-hpMax(b);c.b=b;
 // The traits of the species are on the sheet already, under whatever heading it has for them.
 b.psf=1;return apply(c)}

// ---- spells that the text of an added feat or species gives ----
// names: every spell known here. fx: [spell, character level it starts at, uses a day without a slot (0 for none)], any: there is something to choose, ab: the ability it names.
function givesOf(text,names,lvOf){if(!names.length)return{fx:[],any:0,ab:'',xl:[]};const R={fx:[],any:0,ab:'',xl:[]},t=String(text||'').replace(/[*_]/g,'').replace(/’/g,"'"),seen=new Set(),low=new Map(names.map(n=>[n.toLowerCase().replace(/’/g,"'"),n])),q=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),
  N='(?:'+[...low.keys()].sort((a,b)=>b.length-a.length).map(q).join('|')+')',B="(?<![\\w'])",name=new RegExp(B+'('+N+")(?![\\w'])",'gi'),J='(?:\\s*\\([^)]*\\))?',
  after=new RegExp('^'+J+'(?:(?:,|\\s+and|\\s+or|/)+\\s+(?:the\\s+)?'+N+J+')*(?:\\s+(?:spells?|cantrips?)\\b)','i'),before=/\b(?:cast|know|learn)\s+(?:either\s+)?(?:the\s+)?$/i;

 let add=0;const A=/\b(Intelligence|Wisdom|Charisma|Constitution) is your spellcasting ability\b/.exec(t);if(A&&!/,\s*(?:or|and)\s+$/.test(t.slice(0,A.index)))R.ab=A[1];
 for(const p of t.split(/\n+/)){if(/\|/.test(p)){if(add)for(const m of p.matchAll(name)){const n=low.get(m[1].toLowerCase());if(!R.xl.includes(n))R.xl.push(n)}continue}
  for(const s of p.split(/(?<=[.;:!?])\s+/)){
   const learn=/\b(?:you (?:can |also |always )*(?:learn|know|gain|have|choose|select|cast)|choose|select|pick|learn)\b/i.test(s),cho=learn&&(/\b(?:cantrips?|spells?)(?: each)? of your choice|of your choice(?: from)? .{0,60}\b(?:spell list|spells?|cantrips?)|\b(?:one|two|three|another|a) (?:(?:different|additional|of the following) )*(?:(?:level \d|\d\w\w[- ]level|[A-Z]\w+) )*(?:spells?|cantrips?) (?:from|of|that)|\bone of the following (?:spells|cantrips)|shown (?:on|in) the .{0,50}table/i.test(s))&&!/instead|replace|whenever|\bwhen you cast\b|if you already|spell scroll|scribe/i.test(s);
   if(cho&&/cantrip|spell/i.test(s)||/\b(?:spells?|cantrips?)\b.*\btable\b/i.test(s)&&/\b(?:learn|cast|prepared|ability to)\b/i.test(s)&&!/added to/i.test(s))R.any=1;
   if(/added to (?:that feature's|the \w+|your) spell list/i.test(s))add=1;
   if(/^(?:once you (?:cast|use|have)|when(?:ever)? you (?:cast|finish|use)|if you (?:already|have|cast)|casting|after (?:you )?cast|until|the spell|this|while|creatures?)\b/i.test(s)||/can't (?:cast|use|do)|already know|damage you deal|saving throws? made|one of the following|following (?:spells|cantrips)|\bor\b[^.]{0,60}cantrips? \(your choice/i.test(s)&&!/^you know\b/i.test(s))continue;
   const L=/\b(?:reach|reached|starting(?: at)?|beginning at|once you are|at)\s+(?:character\s+)?(?:(\d+)(?:st|nd|rd|th)\s+level|levels?\s+(\d+)(?:(?:,|\s+and)+\s+(\d+))?)(?!\s+(?:spell|slot))/i.exec(s),two=L?.[3],lv=L?+(L[1]||L[2]):1;let k=0;name.lastIndex=0;
   if(/^(?:one|two|you know one)\b.*of your choice:/i.test(s))continue;
   for(let m;(m=name.exec(s));){const a=s.slice(m.index+m[0].length),b=s.slice(0,m.index);if(!after.test(a)&&!before.test(b)||/\b(?:lets? you know|the effects? of|such as|like|as if|affected by|from)\s+(?:the\s+)?$/i.test(b)||/\bworks?\b.*$/i.test(b))continue;
    const n=low.get(m[1].toLowerCase().replace(/’/g,"'"));k++;if(seen.has(n))continue;seen.add(n);R.fx.push([n,two&&k>1?+two:lv,lvOf(n)?1:0])}}}
 return R}
// What a species lets you choose besides spells: has (skills that come with it), n skills out of L, and ft when there is a feat.
function spcAsk(S){const R={has:[],n:0,L:[],ft:0};if(!S?.own)return R;const all=Object.keys(SKILL),W={two:2,three:3,four:4};
 for(const s of new Set(S.f.map(f=>f[1]).join('\n').split(/(?<=[.])\s+|\n/))){if(/\|/.test(s)||/^whenever|\bfinish a long rest\b/i.test(s))continue;if(/\b(?:one|an?|a) (?:origin )?feat of your choice/i.test(s))R.ft=1;
  if(!/proficien/i.test(s)||!/\bskills?\b/i.test(s))continue;const N=all.filter(k=>new RegExp('\\b'+k+'\\b').test(s));
  if(/of your choice|\bor\b/i.test(s)&&!(N.length&&!/of your choice|\bor [A-Z]/.test(s))){const q=/\b(two|three|four)\b/i.exec(s);R.n=Math.max(R.n,q?W[q[1].toLowerCase()]:1);R.L=N.length>1?N:[]}else R.has.push(...N.filter(k=>!R.has.includes(k)))}
 return R}

// ---- what a feat asks for, read from its text ----
// Each choice: id, how many, what it is called, and what there is to choose from. Without a list it is typed in.
const DMGS=HARM.filter(h=>!/^(Bludgeoning|Piercing|Slashing)$/.test(h)),NUMW={a:1,an:1,one:1,two:2,three:3,four:4,five:5},ATOOL='A tool instead',askMemo=new Map(),
 plainX=x=>String(x||'').replace(/<\/(?:p|li)>|<br>/g,'\n').replace(/<[^>]*>/g,'').replace(/[*_]/g,'').replace(/’/g,"'"),incIn=x=>{const m=/\bincrease (your |one |an |the chosen )([^.]*?)scores?\b[^.]*?\bby 1\b/i.exec(plainX(x));if(!m)return null;const L=ABIL.filter(a=>m[2].includes(a));return L.length?L:ABIL},
 fsents=x=>plainX(x).split(/(?<=[.!?])\s+|\n+/).map(s=>s.replace(/^[-•]\s*/,'').trim()).filter(Boolean);
function asksIn(f){if(!f)return[];const key=f.n+'|'+(f.k||'')+'|'+(f.inc||'')+'|'+(f.x||'');if(askMemo.has(key))return askMemo.get(key);if(askMemo.size>800)askMemo.clear();
 const t=plainX(f.x),R=[],put=(id,n,o)=>{const e=R.find(q=>q.id===id);if(e)e.n+=n;else R.push({id,n,...o})},N=w=>NUMW[String(w||'').toLowerCase()]||1;
 if(f.n==='Ability Score Improvement'){put('as',2,{t:'+1 to',L:ABIL});askMemo.set(key,R);return R}
 const inc=incOf(f);if(inc)put('in',1,{t:'+1 to',L:inc});let m;
 if(/saving throw proficiency with the chosen|proficiency in saving throws using the chosen/i.test(t)&&inc)R[0].sv=1;
 for(const s of fsents(f.x)){if(/^(?:whenever|each time|if|you can (?:take|select) this feat|the skill you choose|this)\b|\bwhen you (?:finish|cast|hit|reach)\b|\bas an? (?:magic|bonus) action/i.test(s))continue;
  if(m=/\b(one|two|three)? ?(?:of the )?following skills?:? (.*)/i.exec(s))put('sk',N(m[1]),{t:'Skill',L:Object.keys(SKILL).filter(k=>m[2].includes(k)),...(/already have proficiency[^.]*Expertise/i.test(t)?{up:1}:{})});
  else if(m=/\bcombination of (\w+) skills or tools\b/i.exec(s))put('sk',N(m[1]),{t:'Skill',L:[...Object.keys(SKILL),ATOOL]});
  else if(m=/\b(\w+) skills? (?:proficienc(?:y|ies) )?of your choice/i.exec(s))put('sk',N(m[1]),{t:'Skill',L:Object.keys(SKILL)});
  if(/^(?:in addition, |also, )?choose (?:one|a) skill\b/i.test(s)&&/proficien|expertise/i.test(s)&&/expertise|proficiency bonus is doubled/i.test(t))put('ex',1,{t:'Expertise in'});
  const D=DMGS.filter(h=>new RegExp('\\b'+h+'\\b','i').test(s));
  if(D.length>2&&(/following damage types/i.test(s)||/this feat/i.test(s))&&/choose|choice/i.test(s))put('dm',/\btwo of the following/i.test(s)?2:1,{t:'Damage type',L:D,...(/resistance to (?:one|two)\b/i.test(s)||/resistance to (?:the|that)\b/i.test(t)?{res:1}:{})});
  if(m=/\b(\w+) (?:additional |other |extra )?languages? of your choice/i.exec(s))put('lg',N(m[1]),{t:'Language'});
  if(!/skills or tools/i.test(s)&&(m=/\b(one|two|three|four|an?) (?:different )?(?:types? of )?(artisan's tools|musical instruments?|gaming sets?|tools?)\b(?: proficienc(?:y|ies))? of your choice/i.exec(s)))put('tl',N(m[1]),{t:/music/i.test(m[2])?'Instrument':'Tool'});
  if(/\bmastery propert[^.]*\bof your choice/i.test(s))put('wm',1,{t:'Weapon to master',L:WPN.map(w=>w.n)});
  if(m=/\bproficiency with (\w+) weapons of your choice/i.exec(s))put('wp',N(m[1]),{t:'Weapon',L:WPN.map(w=>w.n)});
  if(m=/\b(one|two|three|an?) (fighting style|metamagic|eldritch invocation|maneuver)s?\b(?: (?:options?|feats?))? of your choice/i.exec(s))put('op',N(m[1]),{t:{f:'Fighting Style',m:'Metamagic',e:'Eldritch Invocation'}[m[2][0].toLowerCase()],k:1});
  if(/maneuver/i.test(m?.[2]||''))R.at(-1).t='Maneuver'}
 askMemo.set(key,R);return R}
// The spells a feat of your own lets you choose, as groups of level, list and school. Empty when the text only points at a table.
function spellAsks(f){const S=fsents(f.x),t=plainX(f.x),G=[],cl=s=>OWNERS.filter(c=>new RegExp('\\b'+c+'\\b','i').test(s)),sc=s=>['Abjuration','Conjuration','Divination','Enchantment','Evocation','Illusion','Necromancy','Transmutation'].filter(x=>new RegExp('\\b'+x+'\\b','i').test(s)),add=(lv,n,s,rit)=>G.push({lv,n,cl:cl(s).length?cl(s):/\b(?:that|same)\b[^.]*\blist\b/i.test(s)?G.at(-1)?.cl||[]:[],sc:sc(s),rit:rit||/ritual tag/i.test(s)});
 for(const s of S){if(/\|/.test(s)||/^(?:whenever|if|once|when you (?:finish|cast))\b|expended|unexpended/i.test(s))continue;let m;const cho=/of your choice|\bchoose\b/i.test(s);
  if(G.length&&/\bspells?\b[^.]*\bmust be from\b/i.test(s)){const g=G.at(-1);if(sc(s).length)g.sc=sc(s);if(cl(s).length)g.cl=cl(s);continue}
  if(G.length&&/\bmust have the ritual tag/i.test(s)){G.at(-1).rit=true;continue}
  if(!cho||/based on the|as specified|from your class/i.test(s))continue;
  if(m=/\ba number of level (\d) spells equal to your Proficiency Bonus/i.exec(s)){add([+m[1]],'pb',s);continue}
  if(m=/\b(one|two|three|an?) (?:different )?(?:[A-Z]?\w+,? (?:or )?){0,3}?cantrips?\b/i.exec(s))add([0],NUMW[m[1].toLowerCase()],s);
  for(const q of s.matchAll(/\b(one|two|three|an?) (?:level (\d)( or lower)?|(\d)(?:st|nd|rd|th)-level)(?: [a-z]+(?:,? or [a-z]+)?)?(?= spells?\b| and\b)/gi))add(q[3]?Array.from({length:+q[2]},(_,i)=>i+1):[+(q[2]||q[4])],NUMW[q[1].toLowerCase()],s)}
 return G.map(g=>({lv:g.lv,n:g.n,cl:g.cl,sc:g.sc,ok:s=>(!g.cl.length||g.cl.some(c=>s.c.includes(c)))&&(!g.sc.length||g.sc.includes(s.s))&&(!g.rit||!!s.rit)}))}
// What is still open in the answers A. An ability that has no alternative counts as chosen.
const incNow=(f,A)=>{const q=asksIn(f).find(q=>q.id==='in');return q?q.L.length===1?q.L[0]:A?.in?.[0]||'':''},
 ansOf=(q,A)=>{const L=(A?.[q.id]||[]).filter(Boolean);return q.L||q.k||q.id==='ex'?L:String(L[0]||'').split(',').map(x=>x.trim()).filter(Boolean)},
 askDone=(f,q,A)=>q.id==='in'?!!incNow(f,A):ansOf(q,A).length>=q.n,
 askName=q=>({as:'two times +1',in:'an ability score',sk:plur(q.n,'skill'),ex:'expertise',dm:q.n>1?q.n+' damage types':'a damage type',lg:plur(q.n,'language'),tl:q.t==='Tool'?plur(q.n,'tool'):plur(q.n,'instrument'),wm:'a weapon',wp:q.n+' weapons',op:q.n>1?`${q.n} × ${q.t}`:q.t})[q.id],
 askLeft=(f,A)=>asksIn(f).filter(q=>!askDone(f,q,A)).map(askName),
 faSay=(f,A)=>asksIn(f).map(q=>{const L=ansOf(q,A);return q.id==='in'?(a=>a?`+1 ${a}${q.sv?' and its saving throws':''}`:'')(incNow(f,A)):!L.length?'':q.id==='as'?L.map(a=>'+1 '+a).join(', '):q.id==='ex'?'expertise in '+L.join(', '):(q.res?'resistance to ':'')+L.join(', ')}).filter(Boolean).join('; ');
// The boxes for them. X: the scores now, the skills one is good at, and the ones with expertise.
function askRow(f,A,done,X,skip=[]){let cur=A||{};const put=o=>done(cur={...cur,...o});const Q=asksIn(f).filter(q=>!skip.includes(q.id)&&!(q.id==='in'&&q.L.length===1)),set=(q,j,x)=>{const L=Array.from({length:q.n},(_,i)=>cur[q.id]?.[i]||'');L[j]=x;put({[q.id]:L})},one=asksIn(f).find(q=>q.id==='in'&&q.L.length===1&&!skip.includes('in')),max=f.k==='Epic Boon'?30:20;
 const box=q=>{const now=A?.[q.id]||[];if(!q.L&&!q.k&&q.id!=='ex')return inp(q.n>1?`${q.n} ${q.t.toLowerCase()}s, with commas between`:q.t,now[0]||'',x=>put({[q.id]:[x]}),'maxlength="200" autocomplete="off"');
  const mine=x=>now.includes(x);return`<div class="${q.n>1?'half':''}">${Array.from({length:q.n},(_,j)=>{const v=now[j]||'',G=q.k?mineG(optL(q.t),o=>[o.n,o.n,mine(o.n)&&o.n!==v]):[['',q.id==='ex'?[...new Set([...X.has,...(A?.sk||[])])].filter(s=>s&&s!==ATOOL&&(!X.exp.has(s)||s===v)).map(s=>[s,s]):q.L.map(s=>q.id==='in'||q.id==='as'?[s,`${s} ${X.sc[s]}`,s!==v&&X.sc[s]+(q.id==='as'&&now[1-j]===s?1:0)>=max]:[s,s,s!==v&&s!==ATOOL&&(mine(s)||q.id==='sk'&&!q.up&&X.has.has(s))])]];return pick(q.t,G,v,x=>set(q,j,x))}).join('')}</div>`};
 return Q.length||one?`<div class="fpk" role="group" aria-label="Choices of ${esc(f.n)}"><div class="cap">Choose for ${esc(f.n)}</div>${one?`<p class="say">It adds 1 to your ${esc(one.L[0])}.</p>`:''}${Q.map(box).join('')}${Q.some(q=>q.id==='as')?'<p class="say">Pick the same one twice for +2.</p>':''}${Q.filter(q=>q.k).map(q=>peek((A?.op||[]).filter(Boolean).map(n=>fold(n,fto(n)?.x)).join(''))).join('')}</div>`:''}
// What the answers change: proficiencies (1, or 2 for expertise), entries for the training lists, resistances and features.
function faFx(f,A,has){const R={prof:[],text:[],res:[],op:[],inc:[]},a=incNow(f,A);if(a)R.inc.push(a);for(const q of asksIn(f)){const L=ansOf(q,A);if(q.id==='as')R.inc.push(...L);if(q.sv&&a)R.prof.push(['save:'+a,1]);if(q.id==='sk')for(const s of L)if(s!==ATOOL)R.prof.push(['skill:'+s,q.up&&has('skill:'+s)?2:1]);if(q.id==='ex')for(const s of L)R.prof.push(['skill:'+s,2]);if(q.res)R.res.push(...L);if(q.id==='lg')R.text.push(...L.map(x=>['Languages',x]));if(q.id==='tl')R.text.push(...L.map(x=>['Tools',x]));if(q.id==='wp')R.text.push(...L.map(x=>['Weapons',x]));if(q.id==='op')R.op.push(...L)}return R}
const addTx=(c,L)=>L.filter(([k,x])=>{const now=String(c.sh.text[k]||''),L=now.split(/,\s*/).map(y=>y.toLowerCase());if(L.includes(x.toLowerCase()))return false;c.sh.text[k]=now?now+', '+x:x;return true}),cutTx=(c,L)=>{for(const[k,x]of L||[]){const P=String(c.sh.text[k]||'').split(/,\s*/),i=P.findIndex(y=>y.toLowerCase()===x.toLowerCase());if(i>=0)P.splice(i,1);if(P.length&&P[0])c.sh.text[k]=P.join(', ');else delete c.sh.text[k]}};
// On a character without a list of levels the answers stand with the feature (fa), together with what they changed (u), so that they can be taken back.
function faUndo(c,f){const u=f?.fa?.u;if(!u)return;c.mods=c.mods.filter(m=>m.ft!==u.i);c.defs=c.defs.filter(m=>m.ft!==u.i);const P=c.sh.prof;for(const[k,was,v]of[...u.p].reverse())if((P[k]||0)===v){if(was)P[k]=was;else delete P[k]}cutTx(c,u.t);c.sh.feat=c.sh.feat.filter(o=>o===f||o.ft!==u.i);delete f.fa.u}
function faDo(c,f,A){const F=fto(f.n);faUndo(c,f);if(!F||!asksIn(F).length){delete f.fa;return}const P=c.sh.prof,X=faFx(F,A,k=>P[k]),i=1+Math.max(0,...c.sh.feat.map(o=>o.fa?.u?.i||0)),u={i,p:[],t:[]};
 for(const a of ABIL){const n=X.inc.filter(x=>x===a).length;if(n)c.mods.push({n:f.n,op:'add',v:n,to:['abil:'+a],on:1,it:'',ft:i})}
 for(const[k,v]of X.prof){const was=P[k]||0;if(v>was){P[k]=v;u.p.push([k,was,v])}}u.t=addTx(c,X.text);if(X.res.length)c.defs.push({k:'res',n:f.n,to:X.res,on:1,it:'',ft:i});
 for(const n of X.op)if(!c.sh.feat.some(o=>sameN(o.n)===sameN(n)))c.sh.feat.push({n,g:f.n,x:fto(n)?.x||'',me:1,ft:i});f.fa={A,u}}
// A feature that came with the PDF has its choices in the sheet's numbers already.
let pdfMemo=[null,null];const pdfFeat=(c,f)=>{if(!c.imp)return false;if(pdfMemo[0]!==c.imp){let S=new Set();try{S=new Set(JSON.parse(c.imp).sh.feat.map(o=>sameN(o.n)))}catch{}pdfMemo=[c.imp,S]}return pdfMemo[1].has(sameN(f.o||f.n))},
 asksFor=(c,f)=>f&&f.me&&!f.bl&&!f.ft&&!pdfFeat(c,f)?fto(f.n):null,
 faLeft=(c,f)=>{const F=asksFor(c,f);return F?[...askLeft(F,f.fa?.A),...fpLeft(faPlan(c),F.n)]:[]},faPlan=c=>({fp:{},pf:[],lv:Array.from({length:totalLevel(c)},()=>({c:'',ch:{}}))}),
 faLine=(c,f)=>{const F=fto(f.n),s=F&&f.fa?faSay(F,f.fa.A):'',L=f.bl?[]:faLeft(c,f);return(s?`<p class="say"><b>Chosen:</b> ${esc(s)}</p>`:'')+(L.length?`<p class="say con"><b>Still to choose:</b> ${esc(L.join(', '))}</p>`:'')};
// The choices in the form for a feature on the sheet.
function faForm(d){const c=ch(),f=c.sh.feat[d.k],F=d.k===undefined?d.dbf===d.n.trim()&&fto(d.dbf):asksFor(c,f);if(!F)return'';const b=d.b??=faPlan(c),P=c.sh.prof,mine=new Set((f?.fa?.u?.p||[]).map(x=>x[0]+x[2])),A=d.fa??=clone(f?.fa?.A||{}),on=n=>Object.keys(SKILL).filter(s=>(P['skill:'+s]||0)>=n&&!mine.has('skill:'+s+P['skill:'+s])),back=f?.fa?.u?c.mods.filter(m=>m.ft===f.fa.u.i):[];
 const X={sc:Object.fromEntries(ABIL.map(a=>[a,scoreOf(c,a)-back.filter(m=>m.to.includes('abil:'+a)).reduce((t,m)=>t+m.v,0)])),has:new Set(on(1)),exp:new Set(on(2))};
 return askRow(F,A,n=>{d.fa=n},X)+featPick(b,F.n,()=>{})}
function faSave(c,d,f){const F=d.k===undefined?d.dbf===f.n&&fto(f.n):asksFor(c,f);if(!F)return;const own=Object.hasOwn(FEATS,F.n);
 if(own&&!c.feats.some(x=>x.id===F.n)&&d.k===undefined){c.feats.push({id:F.n,ab:best(c),...(FEATS[F.n].ab||!FEATS[F.n].groups?{}:{q:1})});if(undo&&FEATS[F.n].groups)undo.t+=' Its spells are on Prepare.'}
 for(const[id,o]of Object.entries(d.b?.fp||{})){const e=c.feats.find(e=>e.id===id);if(!e)continue;if(o.ab){e.ab=o.ab;delete e.q}c.prep['feat:'+id]=[...new Set(o.sp.flat().filter(Boolean))]}
 const a=incNow(F,d.fa),e=c.feats.find(e=>e.id===F.n);if(a&&e&&sameAb(F)&&INT_WIS_CHA.includes(a)){e.ab=a;delete e.q}faDo(c,f,d.fa||{})}
// A deleted feature takes its choices and its spells with it.
function faGone(c,f){const F=asksFor(c,f);faUndo(c,f);if(F&&c.feats.some(x=>x.id===F.n&&!x.bl)){c.feats=c.feats.filter(x=>x.id!==F.n);delete c.prep['feat:'+F.n]}}
const sameAb=f=>/ability increased by this feat/i.test(f?.x||'');

// The spells an added feat or species gives, ready to go on a character. Nothing when it gives none.
const allNames=()=>[...new Set([...st.lib,...SP].map(s=>s.n))],giveOf=e=>{const g=givesOf(e.f?e.f.filter(f=>f[0]!=='Infernal Legacy'||!e.f.some(x=>/^Legacy of /.test(x[0]))).map(f=>f[1]).join('\n'):e.x,allNames(),n=>spell(n)?.l);return g.fx.length||g.any||g.xl.length?g:null};
const giveFeat=(e,g,c,was)=>({id:e.n,own:1,ab:was?.ab||(INT_WIS_CHA.includes(g.ab)?g.ab:best(c)),...(was?was.q?{q:1}:{}:INT_WIS_CHA.includes(g.ab)?{}:{q:1}),fx:g.fx,any:g.any,...(g.will?{will:1}:{})});
// Uses that the text of a picked entry names, for a character without a list of levels.
function takeUses(c,L,lv){for(const g of L){const u=usesNow(g.x,lv);if(!u||givesOf(g.x,allNames(),()=>1).fx.length&&u.q==='1')continue;const n=(u.n||g.n).slice(0,60),m=usesOf(u.q,c);if(m===null||c.tk.own.some(o=>sameN(o.n)===sameN(n)))continue;c.tk.own.push({n,max:Math.max(1,m),f:/^\d+$/.test(u.q)?'':u.q,back:u.back,...(u.one?{one:1}:{}),used:0})}}
// Puts one entry of the database on a character without a list of levels.
function takeEnt(k,o,i){const c=ch(),F=(n,g,x)=>{if(!n||c.sh.feat.some(f=>sameN(f.n)===sameN(n)))return;c.sh.feat.push({n,g,x:x||'',me:1})},g=(k==='feat'||k==='species')&&o.own&&!Object.hasOwn(FEATS,o.n)?giveOf(o):null;
 if(k==='feat'){F(o.n,Object.values(OPTS).find(x=>x[0]===o.k)?.[1]||'Feats',o.x);if(o.own)takeUses(c,[o],totalLevel(c))}if(k==='species'){mark(`${o.n} is the species now.`);c.species={id:'Other species',lin:'',ab:'Charisma',nm:o.n.slice(0,40)};for(const[n,x]of o.f){F(n,o.n,x);if(o.own)takeUses(c,[{n,x}],totalLevel(c))}}
 if(k==='sub'){const w=c.classes[i],A=alwOf(o.alw,w.lv);mark(`${o.n} is the subclass now.`);w.sub='';w.subn=o.n;w.alw=A;if(o.cast&&canCast(w))Object.assign(w,{cast:1,cl:o.cl||'wizard',ca:o.ca||'Intelligence'});else for(const x of['cast','cl','ca'])if(!isOwn(w))delete w[x];if(o.exl)w.ml=[...new Set([...(w.ml||[]),...exlOf(o)])];const B=o.f.filter(f=>f[0]<=w.lv).map(f=>({n:f[1],x:f[2]}));for(const f of B)F(f.n,o.n,f.x);const s=subSpells(B);if(castAs(w).prep)w.alw=[...new Set([...(w.alw||[]),...s.fx.map(e=>e[0])])];else for(const n of A)s.fx.push([n,1,0]);const fx=castAs(w).prep?[]:s.fx;if((fx.length||s.any)&&!c.feats.some(f=>f.id===o.n))c.feats.push(giveFeat({n:o.n},{fx,any:s.any,ab:s.ab},c));takeUses(c,B,w.lv)}
 if(k==='class'){const w=c.classes[i];mark(`${o.n} filled in from the database.`);Object.assign(w,{nm:o.n,me:1,hd:o.hd,ty:o.ty==='none'?'':o.ty||'',cl:o.cl||'',ca:o.ca||'Intelligence',cn:o.cn??2,pd:o.pd||0,ml:[...new Set([...(w.ml||[]),...(o.ml||[])])]});for(const[l,n,x]of o.f)if(l<=w.lv&&!/^Ability Score Improvement$| Subclass$/.test(n)){F(n,o.n,x);takeUses(c,[{n,x}],w.lv)}}
 if(g){if(g.fx.length||g.any)if(!c.feats.some(f=>f.id===o.n))c.feats.push(giveFeat(o,g,c));for(const w of c.classes)if(g.xl.length&&castAs(w).prep)w.ml=[...new Set([...(w.ml||[]),...g.xl])]}}
// Spells a subclass adds to the list its class picks from.
const exlOf=S=>String(S?.exl||'').split(/[,\n]/).map(x=>x.trim()).filter(Boolean).flatMap(x=>{const m=/^all (\w+) spells$/i.exec(x);return m?[...st.lib,...SP].filter(s=>s.c.includes(m[1].toLowerCase())).map(s=>s.n):[findSpell(x,[...st.lib,...SP])?.n||x]});
// A background of an older book names no abilities, and often no feat: then both are the player's choice.
const bgAb=B=>B?.ab?.length>=3?B.ab:ABIL,bgFt=b=>{const B=bgo(b.bg);return!B?'':B.feat&&fto(B.feat)?B.feat:b.bft||''},bgFree=b=>{const B=bgo(b.bg);return!!B&&!(B.feat&&fto(B.feat))};

// ---- little pieces of page ----
let REG=[];const on=f=>REG.push(f)-1;
const opts=(G,v)=>G.map(([g,L])=>{const o=L.map(x=>{const[a,t,off]=Array.isArray(x)?x:[x,x];return`<option value="${esc(a)}" ${a===v?'selected':''} ${off?'disabled':''}>${esc(t)}</option>`}).join('');return g?`<optgroup label="${esc(g)}">${o}</optgroup>`:o}).join('');
// A dropdown: what is in the database, and at the end a way to add what is not.
const NEW='\u0001new',pick=(l,G,v,f,o={})=>`<label class="pk">${l}<select data-bi="${on(x=>{if(x===NEW)return openForm(o.kind,null,o.seed,n=>f(n));f(x)})}" ${o.off?'disabled':''} ${!v&&!o.calm?'data-todo="1"':''}>${o.none===0?'':`<option value="" ${v?'':'selected'}>${esc(o.none||'Choose…')}</option>`}${opts(G,v)}${o.kind?`<option value="${NEW}">Add ${o.kind==='sub'?'a subclass':o.kind==='species'?'a species':`a ${DBK.find(d=>d[0]===o.kind)[2]}`} that is not listed…</option>`:''}</select></label>`;
const btn=(t,f,c='',x='')=>`<button class="${c}" data-bi="${on(f)}" ${x}>${t}</button>`;
const inp=(l,v,f,x='')=>`<label>${l}<input data-bt="${on(f)}" value="${esc(v??'')}" ${x}></label>`,area=(l,v,f,r=4,x='')=>`<label>${l}<textarea data-bt="${on(f)}" rows="${r}" ${x}>${esc(v??'')}</textarea></label>`;
const seg=(L,v,f,c='')=>`<div class="seg ${c}">${L.map(([k,t])=>btn(t,()=>f(k),'',`aria-pressed="${k===v}"`)).join('')}</div>`;
const num=(l,a,z,v,f)=>`<label>${l}<select data-bi="${on(x=>f(+x))}">${opts([['',Array.from({length:z-a+1},(_,i)=>[String(a+i),a<0?sg(a+i):String(a+i)])]],String(v))}</select></label>`;
const fold=(n,x,s='',o=0)=>`<details class="cd" ${o?'open':''}><summary><span>${esc(n)}${s?`<small>${esc(s)}</small>`:''}</span></summary>${x?`${preT(x)}`:'<p>No description yet. Add it in the database.</p>'}</details>`;
// The text of what is picked stands open under its list. What comes along with a pick is folded, one tap away.
const peek=h=>h?`<div class="peek">${h}</div>`:'',featF=(n,s,o=1)=>{const f=n&&fto(n);return n?fold(n,f?.x,s||(f?.req?'Needs '+f.req:''),o):''};
const masters=L=>(L||[]).filter((n,i,A)=>n&&A.indexOf(n)===i).map(n=>{const w=WPN.find(w=>w.n===n),m=w&&MASTERY.find(x=>x[0]===w.m);return m?`<details class="cd"><summary><span>${esc(m[0])}<small>${esc(n)}, ${esc(w.d)}${w.p?', '+esc(w.p):''}</small></span></summary>${m[1]}</details>`:''}).join('');
// The choices that come with such a feat: its spells and, when it is yours to say, the ability it casts with.
function featPick(b,id,ch){const F=asksOf(id);if(!F&&id&&!Object.hasOwn(FEATS,id)){const f=dbm().feat.find(o=>o.n===id);return f&&giveOf(f)?.any?'<p class="say">Its text points to a table of spells. Pick them on Prepare once the feat is added.</p>':''}if(!F||fpGone(b,id))return'';const o=fpOf(b,id),all=[...st.lib,...SP],set=f=>{const n=clone(o);f(n);(b.fp??={})[id]=n;ch()},got=o.sp.flat().filter(Boolean),
  P=F.groups.flatMap((g,gi)=>{const L=all.filter((s,i)=>g.lv.includes(s.l)&&g.ok(s)&&all.findIndex(x=>x.n===s.n)===i).sort((a,b)=>by(dn(a),dn(b))),rit=L.length&&L.every(s=>s.rit),nm=g.lv[0]?`Level ${g.lv[0]} ${rit?'ritual':'spell'}`:'Cantrip';
   return Array.from({length:grpN(g,b)},(_,j)=>{const now=o.sp[gi]?.[j]||'';return pick(nm,[['',L.map(s=>[s.n,dn(s),s.n!==now&&got.includes(s.n)])]],now,x=>set(n=>{const A=Array.from({length:grpN(g,b)},(_,i)=>n.sp[gi]?.[i]||'');A[j]=x;n.sp[gi]=A}))})});
 if(!F.ab)P.push(pick('Casts with',[['',INT_WIS_CHA]],o.ab,x=>set(n=>{n.ab=x})));
 return`<div class="fpk" role="group" aria-label="Choices from ${esc(id)}"><div class="cap">Choose for ${esc(id.replace(/^.*: /,''))}</div><div class="half">${P.join('')}</div>${peek(got.map(spell).filter(Boolean).map(s=>`<details class="cd"><summary><span>${esc(dn(s))}<small>${esc([s.l?'Level '+s.l:'Cantrip',s.t,s.r].filter(Boolean).join(', '))}</small></span></summary>${rich(s.x||'')||'<p>No description yet.</p>'}</details>`).join(''))}</div>`}
// Everything a class or subclass brings, by level.
const allF=(t,F)=>F.length?`<details class="cd all"><summary><span>${esc(t)}<small>${esc(plur(F.length,'feature'))}, by level</small></span></summary>${F.map(f=>fold(f[1],f[2],'Level '+f[0])).join('')}</details>`:'';
// One of the options that a feature's text describes, such as "Protector. Trained for battle…".
const roleF=(k,g,n)=>{const x=cinfo(k).f.find(f=>f[1]===g)?.[2].split('\n\n').find(x=>x.startsWith(n+'. '));return x?fold(n,x.slice(n.length+2),g,1):''};
// In a dropdown: the free rules, then what was added under the book it is from, and what has no book last.
const HOME='Homebrew',ownG=(L,nm=o=>o.n)=>{const M=new Map();for(const o of L.filter(o=>o.own).sort((a,b)=>by(a.n,b.n))){const k=bookOf(o.bk)||HOME;M.set(k,[...(M.get(k)||[]),nm(o)])}return[...M].sort((a,b)=>(a[0]===HOME)-(b[0]===HOME)||byBook(a[0],b[0])).map(([k,L])=>[bookT(k),L])},mineG=(L,nm=o=>o.n)=>[['Free rules',L.filter(o=>!o.own).map(nm)],...ownG(L,nm)].filter(g=>g[1].length);
const go=(t,o={})=>{const v=V.m;v.hist??=[];if(o.push!==0)v.hist.push({tab:v.tab,sub:v.sub,dk:v.dk,de:v.de,df:v.df});Object.assign(v,o,{tab:t})};
const pop=()=>{const v=V.m,h=v.hist?.pop();Object.assign(v,h||{tab:'menu'})},home=v=>{v.nc=v.lb=v.fm=null;v.hist=[];v.tab='menu'};
const up1=t=>t.replace(/^./,x=>x.toUpperCase()),ents=n=>n===1?'1 entry':n+' entries';
const open1=k=>`<button class="lk" data-bi="${on(k.f)}"><span><b>${k.t}</b><small>${k.s}</small></span>${k.n?`<em>${k.n}</em>`:''}<i aria-hidden="true">›</i></button>`;

// ---- Home ----
const allNd=()=>DBK.reduce((t,[k])=>t+entries(k).filter(e=>e.own&&e.nd).length,0),mineN=()=>DBK.reduce((t,[k])=>t+entries(k).filter(e=>e.own).length,0);
function pgHome(v){const has=st.chars.length,rows=st.chars.map((c,i)=>{const n=c.b?openOf(c.b).length:0;return`<div class="row" data-h="char" data-hn="${esc(c.name||label(c))}" data-l="cdel" data-li="${i}" data-ll="Delete"><button class="nm" data-a="who" data-i="${i}" ${i===st.cur?'aria-pressed="true"':''}><span><b>${esc(c.name||label(c))}</b><small>${esc(label(c))}, ${curHp(c)} of ${maxHp(c)} HP${n?`, ${plur(n,'choice')} open`:''}</small></span></button></div>`}).join('');
 return{t:has?'Home':'5e Sheet',x:has?'<button data-a="tab" data-v="track">Close</button>':'',h:`<h2>${has?'Characters':'Welcome'}</h2>${rows||'<p>Make a character here, or bring one from D&amp;D Beyond.</p>'}
 <div class="act">${btn('New character',()=>{v.nc=blankPlan();v.ns=0;v.hist=[];go('new',{top:1})},'go')}<label class="btn" for="pdf">Import a D&amp;D Beyond PDF</label>${has?'':'<button data-a="demo">Try a sample cleric</button>'}</div>${has?`<p><small>${byHow('Swipe a character left to delete it.','Use ⋯ to delete a character.')}${st.chars.some(c=>c.imp)?' Importing a newer PDF of the same character updates it, and your current HP, spent uses and notes stay.':''}</small></p>`:''}
 ${takeNew?'<div class="act"><button class="go" data-a="upgo">Update to the new version</button></div>':''}<div class="lks">${open1({t:'Database',s:'Spells, classes, subclasses, species, backgrounds, feats and items',n:mineN()?`${mineN()} added`:'',f:()=>{v.hist=[];go('db',{dk:'',de:null,dq:'',dflt:'',top:1})}})}${open1({t:'Backup and sharing',s:st.saved?'Last backup '+new Date(st.saved).toLocaleDateString():'No backup yet',f:()=>go('bku',{top:1})})}${open1({t:'Settings',s:'Colors, concentration, screen, version',f:()=>go('set',{top:1})})}</div>`}}
const pgBku=v=>({t:'Backup and sharing',back:1,h:vBackup(v)}),pgSet=v=>({t:'Settings',back:1,h:vSettings(v)});

// ---- the parts a character is made of, used by both the new character steps and the Character tab ----
const skills3=(b,L,f,n,t,from)=>{const have=planSkills(b);return`<div class="${n>1?'half':''}">${Array.from({length:n},(_,j)=>pick(t,[['',(from?.length?from:Object.keys(SKILL)).map(s=>[s,s,have.has(s)&&s!==L?.[j]])]],L?.[j]||'',x=>{const A=Array.from({length:n},(_,i)=>L?.[i]||'');A[j]=x;f(A)})).join('')}</div>`};
const faCtx=(b,f,A)=>{const mine=new Set(A?.sk||[]);return{sc:scores(b),has:new Set([...planSkills(b)].filter(s=>!mine.has(s))),exp:new Set(had(b,'ex'))}},faOne=(b,n,ch)=>{const f=n&&n!=='Skilled'&&fto(n);return f?askRow(f,b.fa?.[n]||{},x=>{(b.fa??={})[n]=x;ch()},faCtx(b,f,b.fa?.[n])):''};
function pOrigin(b,ch){const S=spc(b.sp),B=bgo(b.bg),lin=SPECIES[b.sp]?.lins,Q=spcAsk(S),BF=bgFt(b),set=(k,f)=>x=>{b[k]=x;f?.();ch()};
 return`${pick('Species',mineG(spcList()),b.sp,set('sp',()=>{b.lin='';b.ssk='';b.sft='';delete b.sks}),{kind:'species'})}
 ${lin?`<div class="half">${pick(b.sp==='Tiefling'?'Legacy':'Lineage',[['',Object.keys(lin)]],b.lin,set('lin'))}${pick('Casts with',[['',INT_WIS_CHA]],b.sab,set('sab'),{none:0})}</div>`:''}
 ${/^(Elf|Human)$/.test(b.sp)?`<div class="${b.sp==='Human'?'half':''}">${pick('Skill from species',[['',(b.sp==='Elf'?['Insight','Perception','Survival']:Object.keys(SKILL)).map(s=>[s,s,planSkills(b).has(s)&&s!==b.ssk])]],b.ssk,set('ssk'))}${b.sp==='Human'?pick('Origin feat',mineG(ftList().filter(f=>f.k==='Origin')),b.sft,set('sft'),{kind:'feat',seed:{k:'Origin'}}):''}</div>${b.sft==='Skilled'?skills3(b,b.ssf,x=>{b.ssf=x;ch()},3,'Skill from Skilled'):''}${b.sp==='Human'?peek(featF(b.sft,'Your origin feat'))+faOne(b,b.sft,ch)+featPick(b,b.sft,ch):''}`:''}
 ${Q.n?skills3(b,b.sks,x=>{b.sks=x;ch()},Q.n,'Skill from species',Q.L):''}${Q.ft?pick('Feat from species',mineG(ftList().filter(f=>/Origin|General/.test(f.k))),b.sft,set('sft'),{kind:'feat',seed:{k:'Origin'}})+(b.sft==='Skilled'?skills3(b,b.ssf,x=>{b.ssf=x;ch()},3,'Skill from Skilled'):'')+peek(featF(b.sft,'From your species'))+faOne(b,b.sft,ch)+featPick(b,b.sft,ch):''}
 ${S?`<div class="peek">${S.f.filter(f=>!/^(Forest|Rock) Gnome$/.test(f[0])||!b.lin||f[0]===b.lin).map(f=>fold(f[0],f[1])).join('')}</div>`:''}
 ${pick('Background',mineG(bgList()),b.bg,set('bg',()=>{b.bp={};delete b.bft;delete b.bsf;const n=bgo(b.bg)?.sk||[];b.sk=b.sk.filter(s=>!n.includes(s))}),{kind:'bg'})}
 ${B?`<p class="say">Gives <b>${esc(bgFree(b)?'an origin feat of your choice':B.feat)}</b>, ${esc(B.sk.join(' and ')||'no fixed skills')}${B.tool?', '+esc(B.tool.replace('Choose one kind of ','one ')):''}, and +3 to share between ${B.ab.length>=3?B.ab.map(AB3).join(', '):'any abilities'}.${bgFree(b)||B.ab.length<3?' The 2024 rules leave that to you for a background from an older book.':''}</p>${B.x?peek(fold('About '+b.bg,B.x)):''}${bgFree(b)?pick('Origin feat',mineG(ftList().filter(f=>f.k==='Origin')),b.bft||'',set('bft'),{kind:'feat',seed:{k:'Origin'}}):''}${peek(featF(BF,'Feat from '+b.bg,bgFree(b)?1:0))}${BF==='Skilled'?skills3(b,b.bsf,x=>{b.bsf=x;ch()},3,'Skill from Skilled'):''}${BF===b.sft&&BF?'':faOne(b,BF,ch)+featPick(b,BF,ch)}`:''}
 ${b.lv[0].pdf?'':inp('Languages',b.lang??'',x=>{b.lang=x;ch()},'maxlength="200" autocomplete="off"')+inp('Tools',b.tool??[B?.tool,TOOLS[b.lv[0].c]].filter(Boolean).join(', '),x=>{b.tool=x;ch()},'maxlength="200" autocomplete="off"')}`}
function pSkills(b,ch){const I=cinfo(b.lv[0].c);if(!b.lv[0].c||!I.skn)return'';const bgs=new Set([...planSkills(b)].filter(s=>!b.sk.includes(s))),L=I.sk.length?I.sk:Object.keys(SKILL);
 return`<h3>Skills <small class="${b.sk.length===I.skn?'att':'bad'}">${b.sk.length} of ${I.skn} chosen</small></h3><div class="seg chips">${L.map(s=>{const g=bgs.has(s),o=b.sk.includes(s);return btn(s+(g?'<small>already yours</small>':''),()=>{b.sk=o?b.sk.filter(x=>x!==s):[...b.sk,s];ch()},'',`aria-pressed="${o}" ${g||!o&&b.sk.length>=I.skn?'disabled':''}`)}).join('')}</div>`}
const COST={8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9},ARR=[15,14,13,12,10,8];
function pScores(b,ch){const B=bgo(b.bg),BA=bgAb(B),I=cinfo(b.lv[0].c),sum=ABIL.reduce((t,a)=>t+(COST[b.base[a]]||0),0),two=Object.keys(b.bp).find(a=>b.bp[a]===2)||'',one=Object.keys(b.bp).find(a=>b.bp[a]===1&&two)||'',three=!two&&(b.bp3===1||Object.keys(b.bp).length===3),P3=Object.keys(b.bp),tot=scores(b,0);
 const how=k=>{b.how=k;if(k==='arr'&&ABIL.map(a=>b.base[a]).sort((x,y)=>y-x).join()!==ARR.join())b.base={};if(k==='buy')for(const a of ABIL)b.base[a]=Math.min(15,Math.max(8,b.base[a]||8));ch()};
 const cell=a=>{const v=b.base[a];if(b.how==='arr')return`<select aria-label="${a}" data-bi="${on(x=>{const n=+x,o=ABIL.find(k=>b.base[k]===n);if(o&&n){if(v)b.base[o]=v;else delete b.base[o]}if(n)b.base[a]=n;else delete b.base[a];ch()})}" ${v?'':'data-todo="1"'}><option value="">–</option>${ARR.map(n=>`<option ${n===v?'selected':''}>${n}</option>`).join('')}</select>`;
  if(b.how==='buy')return`<div class="mini">${btn('−',()=>{b.base[a]--;ch()},'',`aria-label="${a}, less" ${v<=8?'disabled':''}`)}<b>${v}</b>${btn('+',()=>{b.base[a]++;ch()},'',`aria-label="${a}, more" ${v>=15||sum+COST[v+1]-COST[v]>27?'disabled':''}`)}</div>`;
  return`<input aria-label="${a}" inputmode="numeric" maxlength="2" data-bt="${on(x=>{const n=parseInt(x);if(n>=1&&n<=30)b.base[a]=n;else delete b.base[a];ch()})}" data-re="1" value="${v||''}">`};
 return`${seg([['arr','Standard array'],['buy','Point buy'],['own','Type or roll']],b.how,how,'three')}
 <div class="barr"><p class="say">${b.how==='arr'?'Use 15, 14, 13, 12, 10 and 8. Picking one that is taken swaps the two.':b.how==='buy'?`<b>${27-sum} of 27</b> points left.`:'Enter what you rolled or what your DM gave you.'}</p>${b.how!=='own'&&b.lv[0].c&&!I.own?btn(`Suggest for ${esc(I.n.toLowerCase())}`,()=>{ABIL.forEach((a,i)=>b.base[a]=I.arr[i]);ch()},'sml'):''}</div>
 <div class="abt" role="table">${ABIL.map(a=>{const k=(I.pri||'').includes(a);return`<div role="row"><span>${a}${k?'<small>Main ability</small>':''}</span>${cell(a)}<i>${b.bp[a]?'+'+b.bp[a]:''}</i><b data-live="1">${b.base[a]||b.how!=='arr'?tot[a]:'–'}</b><em data-live="1">${b.base[a]||b.how!=='arr'?sg(mm(tot[a])):''}</em></div>`}).join('')}</div>
 ${B?`<h3>From ${esc(b.bg)}</h3><div class="sp6"></div>${seg([['2','+2 and +1'],['3','+1 to all three']],three?'3':'2',k=>{b.bp=k==='3'&&BA.length===3?Object.fromEntries(BA.map(a=>[a,1])):{};if(k==='3'&&BA.length>3)b.bp3=1;else delete b.bp3;ch()},'two')}${three?BA.length>3?`<div class="half">${[0,1,2].map(j=>pick('+1 to',[['',BA.map(a=>[a,a,P3.includes(a)&&P3[j]!==a])]],P3[j]||'',x=>{const A=[...P3];if(x)A[j]=x;else A.splice(j,1);b.bp=Object.fromEntries(A.filter(Boolean).slice(0,3).map(a=>[a,1]));ch()})).join('')}</div>`:'':`<div class="half">${pick('+2 to',[['',BA]],two,x=>{b.bp={...(x?{[x]:2}:{}),...(one&&one!==x?{[one]:1}:{})};ch()})}${pick('+1 to',[['',BA.map(a=>[a,a,a===two||!two])]],one,x=>{b.bp={[two]:2,...(x?{[x]:1}:{})};ch()})}</div>`}`:'<p class="say">A background adds +3 in all. Choose one under Origin.</p>'}`}
// One level: its class, hit points, what it brings and what it asks.
function pLevel(b,i,ch,o={}){const l=b.lv[i],k=l.c,c=l.ch,I=cinfo(k),n=k?clvAt(b,i):0,have=[...new Set(b.lv.filter((x,j)=>j!==i).map(x=>x.c).filter(Boolean))],P=picks(b,i),want=id=>P.some(p=>p.id===id),s=i&&k&&!have.includes(k)?short13(b,k):[],
  sk=[...planSkills(b)],two=(key,L,t)=>`<div class="half">${[0,1].map(j=>pick(j?'Second':t,[['',L.map(x=>[x,x,c[key]?.[1-j]===x])]],c[key]?.[j]||'',x=>{c[key]=[...(c[key]||['',''])];c[key][j]=x;ch()})).join('')}</div>`,
  some=(key,L,t,q,o={})=>`<div class="${q>1?'half':''}">${Array.from({length:q},(_,j)=>pick(t,L(j),c[key]?.[j]||'',x=>{const A=Array.from({length:q},(_,i)=>c[key]?.[i]||'');A[j]=x;c[key]=A;ch()},o)).join('')}</div>`,
  invs=had(b,'inv'),masts=had(b,'wm'),
  S=subList(k).find(x=>x.n===c.sub);
 const cg=i&&have.length?[['Your classes',[...new Set([...have])].map(cinfo).map(c=>[c.key,`${c.n} ${b.lv.filter((x,j)=>x.c===c.key&&j<=i&&j!==i).length+1}`])],...mineG(classList().filter(c=>!have.includes(c.key)),c=>[c.key,c.n,c.own&&have.filter(isMine).length>=3]).map(([g,L])=>['Start another class: '+g,L])]:mineG(classList(),o=>[o.key,o.n]);
 const f=c.feat&&fto(c.feat),boon=P.find(p=>p.id==='feat')?.t==='Epic boon',fl=ftList().filter(f=>boon?/Epic|General/.test(f.k):/General|Origin/.test(f.k)),base=scores(b,i);
 return`${pick('Class',cg,k,x=>{l.c=x;l.ch={};delete l.pdf;if(!i){b.sk=[];b.eqc='A';delete b.tool}ch()},{kind:'class',none:i?0:undefined})}
 ${s.length?`<p class="warn">The rules ask for ${esc(s.join(', '))} to do this. You can still pick it if your table allows it.</p>`:''}
 ${l.pdf?'<p class="say">This level came with the sheet. What was picked then is already in your numbers.</p>':''}${k&&!i?`<p class="say">${i?'':`Hit die d${I.hd}. Main ability ${esc(I.pri||'not set')}. Saves ${esc(I.save.join(' and ')||'not set')}.`}</p>`:''}
 ${i&&k&&!l.pdf?`<h3>Hit points</h3><div class="sp6"></div><div class="hpb">${seg([['avg',`Average, ${I.hd/2+1}`],['r','Rolled']],l.hp==='avg'?'avg':'r',x=>{l.hp=x==='avg'?'avg':l.hp==='avg'?'':l.hp;ch()},'two')}${l.hp==='avg'?'':`<input aria-label="What you rolled on the d${I.hd}" inputmode="numeric" placeholder="d${I.hd}" data-re="1" data-bt="${on(x=>{const n=parseInt(x);l.hp=n>=1&&n<=I.hd?n:''})}" value="${l.hp}">`}<span>${sg(mm(scores(b).Constitution))} CON</span></div>`:''}
 ${P.length?`<h3>Choices <small class="${P.every(p=>p.ok)?'att':'bad'}">${P.filter(p=>p.ok).length} of ${P.length} made</small></h3><div class="sp6"></div>`:''}
 ${want('sub')?pick('Subclass',mineG(subList(k)),c.sub,x=>{c.sub=x;delete c.land;ch()},{kind:'sub',seed:{cls:k}})+(S?peek(S.f.length?allF(`All of ${S.n}`,S.f):fold(S.n,'')):''):''}
 ${want('land')?pick('Land type',[['',['arid','polar','temperate','tropical'].map(x=>[x,cap(x)])]],c.land,x=>{c.land=x;ch()}):''}
 ${want('feat')?pick(boon?'Epic boon':'Feat',[...(boon?['Epic Boon','General']:['General','Origin']).map(g=>[g,fl.filter(f=>f.k===g&&!f.own).map(f=>[f.n,f.n])]),...ownG(fl)],c.feat,x=>{c.feat=x;delete c.asi;delete c.inc;delete c.fa;ch()},{kind:'feat',seed:{k:boon?'Epic Boon':'General'}}):''}
 ${want('feat')&&c.feat==='Ability Score Improvement'?`<div class="half">${[0,1].map(j=>pick('+1 to',[['',ABIL.map(a=>[a,`${a} ${base[a]}`,base[a]+(c.asi?.[1-j]===a?1:0)>=20])]],c.asi?.[j]||'',x=>{c.asi=[...(c.asi||['',''])];c.asi[j]=x;ch()})).join('')}</div><p class="say">Pick the same one twice for +2.</p>`:''}
 ${want('skf')?skills3(b,c.skf,x=>{c.skf=x;ch()},3,'Skill from Skilled'):''}
 ${f&&c.feat!=='Ability Score Improvement'?(incOf(f)?.length>1?pick('+1 to',[['',incOf(f).map(a=>[a,`${a} ${base[a]}`])]],c.inc||'',x=>{c.inc=x;ch()}):'')+(c.feat==='Skilled'?'':askRow(f,c.fa||{},n=>{c.fa=n;ch()},faCtx(b,f,c.fa),incOf(f)?.length>1?['in']:[]))+peek(featF(c.feat))+featPick(b,c.feat,ch):''}
 ${want('div')?pick('Divine Order',[['',['Protector','Thaumaturge']]],c.div,x=>{c.div=x;ch()})+peek(roleF(k,'Divine Order',c.div))+(c.div==='Thaumaturge'?featPick(b,'Divine Order: Thaumaturge',ch):''):''}${want('pri')?pick('Primal Order',[['',['Magician','Warden']]],c.pri,x=>{c.pri=x;ch()})+peek(roleF(k,'Primal Order',c.pri))+(c.pri==='Magician'?featPick(b,'Primal Order: Magician',ch):''):''}
 ${want('fs')?pick('Fighting Style',mineG(ftList().filter(f=>f.k==='Fighting Style')),c.fs,x=>{c.fs=x;ch()},{kind:'feat',seed:{k:'Fighting Style'}})+peek(featF(c.fs,'Fighting Style'))+featPick(b,c.fs,ch):''}
 ${want('ex')?two('ex',sk,'Expertise in'):''}${want('mm')?(metaL().length>META.length?some('mm',j=>mineG(optL('Metamagic'),o=>[o.n,o.n,had(b,'mm').includes(o.n)&&o.n!==c.mm?.[j]]),'Metamagic',2):two('mm',META.map(m=>m[0]),'Metamagic'))+peek((c.mm||[]).map(n=>metaL().find(m=>m[0]===n)).filter(Boolean).map(m=>`<details class="cd"><summary><span>${esc(m[0])}<small>${ptsT(m[1])}</small></span></summary>${m[2]}</details>`).join('')):''}
 ${want('ex1')?pick('Expertise in',[['',sk.filter(s=>k!=='wizard'||/^(Arcana|History|Investigation|Medicine|Nature|Religion)$/.test(s)).map(x=>[x,x])]],c.ex?.[0]||'',x=>{c.ex=[x];ch()}):''}
 ${want('psk')?(a=>(q=>some('psk',j=>[['',(a.n?a.L.length?a.L:Object.keys(SKILL):q>1?Object.keys(SKILL):cinfo('barbarian').sk).map(s=>[s,s,planSkills(b).has(s)&&s!==c.psk?.[j]])]],'Skill',q))(a.n||(c.sub==='College of Lore'?3:1)))(askAt(b,i)):''}
 ${want('inv')?some('inv',j=>mineG(optL('Eldritch Invocation',n),x=>[x.n,x.n,!x.rep&&!/\brepeatable\b|more than once/i.test(x.own?x.x:'')&&invs.includes(x.n)&&x.n!==c.inv?.[j]]),'Invocation',INVN[n-1]-(INVN[n-2]||0),{kind:'feat',seed:{k:'Eldritch Invocation',req:''}})+peek((c.inv||[]).filter((x,j,A)=>x&&A.indexOf(x)===j).map(x=>optL('Eldritch Invocation').find(y=>y.n===x)).filter(Boolean).map(x=>fold(x.n,(x.req?'Needs: '+x.req+'.\n\n':'')+x.x)).join(''))+((c.inv||[]).includes('Pact of the Tome')?featPick(b,'Pact of the Tome',ch):''):''}
 ${Object.entries(optAsk(b,i)).map(([x,q])=>some(x,j=>mineG(optL(OPTS[x][0],n),o=>[o.n,o.n,had(b,x).includes(o.n)&&o.n!==c[x]?.[j]]),OPTS[x][0],q,{kind:'feat',seed:{k:OPTS[x][0],req:''}})+peek((c[x]||[]).map(y=>fto(y)).filter(Boolean).map(o=>fold(o.n,(o.req?'Needs: '+o.req+'.\n\n':'')+o.x)).join(''))).join('')}
 ${want('wm')?some('wm',j=>['Simple','Martial'].map(g=>[g,WPN.filter(w=>w.k===g&&skilled(b,w)&&!(k==='barbarian'&&w.r)).map(w=>[w.n,`${w.n}, ${w.m}`,masts.includes(w.n)&&w.n!==c.wm?.[j]])]).filter(g=>g[1].length),'Weapon',MAST[k][n])+peek(masters(c.wm)):''}
 ${i||!o.sk||b.lv[0].pdf?'':pSkills(b,ch)}
 ${k?`<h3>${esc(I.n)} ${n} gives you</h3><div class="peek">${gains(b,i).map(g=>fold(g.n,g.x,g.g===I.n?'':g.g)).join('')||'<p class="say">No new features'+(/full|half|pact/.test(castAs({id:k,lv:n})?.type||'')?', but more spells':'')+'.</p>'}${n===1?allF(`Later ${I.n} levels`,I.f.filter(f=>f[0]>1)):''}</div>${spellSay(b,i)}`:''}`}
const castOf=(b,k,n)=>{const I=cinfo(k);return I.own?{id:'custom1',lv:n,ty:I.ty,cn:I.cn??2,pd:I.pd||0,ca:I.ca}:{id:k,lv:n,sub:subAt(b,k)}};
function spellSay(b,i){const k=b.lv[i].c,n=clvAt(b,i),A=castOf(b,k,n);const q=A.lv&&CLASSES[A.id]?castAs(A):0;if(!q||!q.prep)return'';const B=n>1?castAs({...A,lv:n-1}):null,c=q.cant(n)-(B?.prep?B.cant(n-1):0),p=q.prep[n-1]-(B?.prep?B.prep[n-2]:0),m=maxSpell(A),M=n>1?'more ':'',t=[c>0?plur(c,M+'cantrip'):'',p>0?plur(p,M+'spell'):''].filter(Boolean);
 return`<p class="say"><b>Spells:</b> ${t.length?`${t.join(' and ')}, `:''}up to level ${m}. Pick them on the ${/bard|sorcerer|warlock/.test(k)?'Known':'Prepare'} tab.</p>`}

// ---- New character ----
const STEPS=['Origin','Class','Scores','Review'];
function missing(b,s){return s===0?[!b.name.trim()&&'a name',!b.sp&&'a species',!b.bg&&'a background',SPECIES[b.sp]?.lins&&!b.lin&&'a lineage',b.sp==='Human'&&!b.sft&&'an origin feat',spcAsk(spc(b.sp)).ft&&!b.sft&&'a feat from your species',(b.sks||[]).filter(Boolean).length<spcAsk(spc(b.sp)).n&&'a species skill',bgFree(b)&&!b.bft&&'an origin feat from your background',bgFt(b)==='Skilled'&&(b.bsf||[]).filter(Boolean).length<3&&'skills from Skilled',b.sft==='Skilled'&&(b.ssf||[]).filter(Boolean).length<3&&'skills from Skilled',/^(Elf|Human)$/.test(b.sp)&&!b.ssk&&'a species skill',...faOrig(b).flatMap(([f,A])=>askLeft(f,A).map(t=>`${t} for ${f.n}`)),...[...new Set([bgFt(b),b.sft])].filter(Boolean).flatMap(id=>{const L=fpLeft(b,id);return L.length?[`${L.join(' and ')} for ${id}`]:[]})].filter(Boolean):s===1?[!b.lv[0].c&&'a class',b.lv[0].c&&b.sk.length<cinfo(b.lv[0].c).skn&&'skills',...openOf(b).map(p=>`${p.t.toLowerCase()}${b.lv.length>1?` (level ${p.i+1})`:''}`)].filter(Boolean):s===2?[b.how==='arr'&&ABIL.some(a=>!b.base[a])&&'some scores',b.bg&&Object.values(b.bp).reduce((a,x)=>a+x,0)<3&&'the background’s +3'].filter(Boolean):[]}
function pgNew(v){const b=v.nc,s=v.ns,ch=()=>{},to=n=>()=>{v.ns=n;v.top=1};let h='';
 if(s===0)h=`${inp('Name',b.name,x=>b.name=x,'maxlength="40" placeholder="Who are you playing?" autocomplete="off"')}${pOrigin(b,ch)}`;
 if(s===1){h=pLevel(b,0,ch,{sk:1});if(b.lv[0].c)h+=`<h3>Starting level</h3><div class="sp6"></div><label>Begin at<select data-bi="${on(x=>{const n=+x;while(b.lv.length>n)b.lv.pop();while(b.lv.length<n)b.lv.push({c:b.lv[0].c,hp:'avg',ch:{}})})}">${Array.from({length:20},(_,i)=>`<option value="${i+1}" ${b.lv.length===i+1?'selected':''}>Level ${i+1}</option>`).join('')}</select></label>${b.lv.length>1?`<p class="say">Levels 2 to ${b.lv.length} start as ${esc(cinfo(b.lv[0].c).n)} with average hit points. Tap one to change its class or make its choices, now or later.</p>${timeline(b,i=>{v.lb=clone(b);v.li=i;v.lnew=0;go('lvl')},1)}`:''}`}
 if(s===2)h=pScores(b,ch);
 if(s===3){const I=cinfo(b.lv[0].c),B=bgo(b.bg),sc=scores(b),M=[0,1,2].flatMap(i=>missing(b,i).map(t=>{const q=/\(level (\d+)\)$/.exec(t),j=q?+q[1]-1:0;return[i,t,j]})),eq=(t,E,k)=>Object.keys(E||{}).length?pick(t,[['',Object.entries(E).map(([x,y])=>[x,y])]],b[k],x=>{b[k]=x},{none:'Nothing',calm:1})+(b[k]&&E[b[k]]?`<p class="say">${esc(E[b[k]])}</p>`:''):'';
  h=`<h2>${esc(b.name.trim()||'No name yet')}</h2><p>${esc([b.lin&&b.sp!=='Tiefling'?b.lin:b.lin?b.lin+' '+b.sp:b.sp,b.bg,clsSay(b)].filter(Boolean).join(', ')||'Nothing chosen yet.')}</p>
  <div class="tiles three"><div class="tile"><small>Max HP</small><b>${b.lv[0].c?hpMax(b):'–'}</b></div><div class="tile"><small>Proficiency</small><b>${sg(2+Math.floor((b.lv.length-1)/4))}</b></div><div class="tile"><small>Speed</small><b>${spc(b.sp)?.speed||30}</b></div></div><div class="six">${ABIL.map(a=>`<div><small>${AB3(a)}</small><b>${sc[a]}</b><i>${sg(mm(sc[a]))}</i></div>`).join('')}</div>
  ${M.length?`<h3>Still open</h3>${M.map(([i,t,j])=>open1({t:upFirst(t),s:STEPS[i],f:j?()=>{v.lb=clone(b);v.li=j;v.lnew=0;go('lvl',{top:1})}:to(i)})).join('')}<p class="say">You can create the character now and fill these in later on the Character tab.</p>`:''}
  <h3>Starting gear</h3><div class="sp6"></div>${eq('From your class',I.eq,'eqc')}${eq('From your background',B?.eq,'eqb')}`}
 const m=missing(b,s),no=s===3&&!b.lv[0].c;
 return{t:'New character',x:'',top:`<div class="steps">${STEPS.map((t,i)=>btn(`${t}${i<3&&i!==s&&!missing(b,i).length?' <i aria-label="done">✓</i>':''}`,to(i),'',i===s?'aria-current="page"':'')).join('')}</div>`,h,
  foot:`<div class="act half">${s?btn('Back',to(s-1)):btn('Cancel',()=>{const go=()=>{home(v);all()};b.name||b.sp||b.bg||b.lv[0].c?ask('Leave without this character?','What you chose so far is not kept.',go,'Leave'):go()})}${s<3?btn(`Next: ${STEPS[s+1].toLowerCase()}`,to(s+1),'go'):btn('Create character',()=>{if(!b.name.trim())b.name='New character';const c=fromPlan(b);st.chars.push(c);st.cur=st.chars.length-1;v.nc=null;v.hist=[];v.sec='';fresh1();v.tab='char';v.top=1},'go',no?'disabled':'')}</div>${s<3&&m.length?`<p class="left">Left here: ${esc(m.slice(0,3).join(', '))}${m.length>3?` and ${m.length-3} more`:''}</p>`:''}`}}

// ---- levels as a list ----
const timeline=(b,f,from=0)=>`<div class="tl">${b.lv.map((l,i)=>{if(i<from)return'';const P=picks(b,i),o=P.filter(p=>!p.ok),g=gains(b,i).map(g=>g.n),d=P.filter(p=>p.ok).map(p=>p.now);return btn(`<em>${i+1}</em><span><b>${esc(cinfo(l.c).n)} ${clvAt(b,i)}</b>${d.length?`<small class="pkd">${esc(d.join(', '))}</small>`:''}<small>${esc(g.join(', ')||'Hit points'+(/full|half/.test(CLASSES[l.c]?.type||'')?' and spells':''))}</small>${l.pdf?'<small>From the PDF</small>':''}${o.length?`<small class="opn">Choose: ${esc(o.map(p=>p.t.toLowerCase()).join(', '))}</small>`:''}</span>`,()=>f(i),o.length?'op':'')}).join('')}</div>`;
function pgLvl(v){const b=v.lb,i=v.li,ch=()=>{},inNew=!!v.nc,o=picks(b,i).filter(p=>!p.ok).length,done=t=>{if(inNew)v.nc=b;else{const c=st.chars[st.cur];mark(t||(v.lnew?`Level ${b.lv.length} added.`:`Level ${i+1} changed.`));c.b=b;apply(c)}v.lb=null;pop();v.top=0},hpD=!inNew&&v.lnew?hpMax(b)-hpMax(st.chars[st.cur].b):0;
 return{t:v.lnew?`Level up to ${b.lv.length}`:`Level ${i+1}`,x:'',h:(v.lnew?'':`<p class="say" style="padding-top:0">Change what was picked at this level. Later levels keep their own choices.</p>`)+pLevel(b,i,ch,{sk:!inNew})+(!v.lnew&&i&&i===b.lv.length-1?`<div class="act">${btn('Remove this level',()=>ask(`Remove level ${i+1}?`,'Its hit points, features and choices go with it. '+(inNew?'':UNDO),()=>{b.lv.pop();done(`Level ${i+1} removed.`);all()},'Remove'))}</div>`:''),
  foot:`<div class="act half">${btn('Cancel',()=>{v.lb=null;pop()})}${btn(v.lnew?`Add level ${b.lv.length}`+(hpD>0&&b.lv[i].hp!==''?`, +${hpD} HP`:''):'Save',()=>done(),'go')}</div>${o?`<p class="left">${plur(o,'choice')} still open. You can save and choose later.</p>`:''}`}}

// ---- the Character tab ----
function vChar(){const c=ch(),v=V.m;if(!APP)return vCharHand();if(!c.b)return`<div class="box"><b>${c.imp?'Read from a PDF':'Set up by hand'}</b><p style="margin:4px 0 8px">${c.imp?'This sheet only knows its levels, not what was picked at each one. Import again after you level up, or switch to leveling here.':'This character has no list of levels yet. Switch to leveling here to get a Level up button that asks for every choice.'} Your numbers stay as they are.</p>${btn('Level up in the app from now on',()=>{mark('This character now levels up in the app.');toPlan(c)})}</div>`+vCharHand();
 const b=c.b,o=openOf(b),ch2=()=>apply(c),n=b.lv.length,S=v.sec||'';
 const sec=(k,t,s,h)=>`<div class="sec">${btn(`<span><b>${t}</b><small>${esc(s)}</small></span><i aria-hidden="true">${S===k?'−':'+'}</i>`,()=>{v.sec=S===k?'':k},'lk',`aria-expanded="${S===k}"`)}${S===k?`<div class="secb">${h()}</div>`:''}</div>`;
 const wr=wsRule(c),wl=wr?wr.n-wsMy(c).length:0,wsTo=wl>0?open1({t:`${plur(wl,'Wild Shape form')} to pick`,s:'Beasts you can turn into',f:wsGo}):'';
 const sc=scores(b),sp=c.classes.map(k=>{const q=castAs(k);if(!q.prep)return'';const[a,z]=count(k,'prep'),[x,y]=count(k,'cant'),left=Math.max(0,z-a)+Math.max(0,y-x);return left?open1({t:`${plur(left,'spell')} to pick`,s:`${esc(cname(k))}, on the ${pickTab()} tab`,f:()=>{v.tab='choose';v.cc=k.id;v.cls=null}}):''}).join('');
 const base=b.lv[0].pdf?[]:[['o',0,'Name and origin'],['k',1,'Skills'],['s',2,'Ability scores']].flatMap(([k,i,t])=>{const M=k==='k'?(b.sk.length<cinfo(b.lv[0].c).skn?[`${cinfo(b.lv[0].c).skn-b.sk.length} to choose`]:[]):missing({...b,name:c.name||'x'},i);return M.length?[open1({t,s:'Left: '+esc(M.join(', ')),f:()=>{v.sec=k;setTimeout(()=>document.querySelector('.secb')?.parentNode.scrollIntoView({block:'start'}))}})]:[]}).join('');
 return`<div class="lvh"><span><b>${esc(clsSay(b))}</b><small>Character level ${n}, ${maxHp(c)} max HP</small></span>${btn('Level up',()=>{v.lb=clone(b);v.lb.lv.push({c:b.lv[n-1].c,hp:'avg',ch:{}});v.li=n;v.lnew=1;go('lvl',{top:1})},'go',n>=20?'disabled':'')}</div>
 ${o.length||sp||base||wsTo?`<div class="todo"><h3>To do</h3>${base}${o.map(p=>open1({t:upFirst(p.t),s:`Level ${p.i+1}, ${cinfo(b.lv[p.i].c).n} ${clvAt(b,p.i)}`,f:()=>{v.lb=clone(b);v.li=p.i;v.lnew=0;go('lvl',{top:1})}})).join('')}${sp}${wsTo}</div>`:''}
 <h3>Levels</h3>${timeline(b,i=>{v.lb=clone(b);v.li=i;v.lnew=0;go('lvl',{top:1})})}
 <h3>Basics</h3>${sec('o','Name and origin',[c.name,b.lin&&b.sp!=='Tiefling'?b.lin:b.sp,b.bg].filter(Boolean).join(', '),()=>inp('Name',b.name,x=>{b.name=x;c.name=x.trim().slice(0,40)||c.name;const w=document.querySelector('.who b');if(w)w.textContent=c.name;save()},'maxlength="40"')+pOrigin(b,ch2))}
 ${sec('s','Ability scores',ABIL.map(a=>`${AB3(a)} ${sc[a]}`).join(', '),()=>pScores(b,ch2)+'<p class="say">Feats and level choices are added on top. For a boon or a magic item, use Bonuses.</p>')}
 ${b.lv[0].pdf?'':sec('k','Skills',[...planSkills(b)].join(', ')||'None yet',()=>pSkills(b,ch2))}
 ${sec('w','Weapon attacks',(b.wpn||[]).join(', ')||'None added here',()=>'<p class="say">These are on the Attacks tab, and their numbers follow your level and scores. For a magic weapon, add an attack there.</p>'+(b.wpn||[]).map(n=>`<div class="slots"><span><b>${esc(n)}</b></span>${btn('Remove',()=>{b.wpn=b.wpn.filter(x=>x!==n);c.sh.atk=c.sh.atk.filter(a=>!a.bl||a.me||a.n!==n);ch2()},'x')}</div>`).join('')+pick('Add a weapon',['Simple','Martial'].map(g=>[g,WPN.filter(w=>w.k===g).map(w=>[w.n,w.n,(b.wpn||[]).includes(w.n)])]),'',x=>{if(!x)return;(b.wpn??=[]).push(x);c.hid=c.hid.filter(h=>h!=='atk:'+x);ch2()},{calm:1}))}
 ${charMore(c)}
 <div class="act">${btn('Open the database',()=>go('db',{dk:'',de:null,dq:'',dflt:'',top:1}))}${c.imp?'<button data-a="reset">Go back to the last import</button>':''}</div>`}

// ---- the database ----
const SRC=e=>e.own?e.nd?'<i class="bg nd">needs text</i>':'<i class="bg me">added</i>':'';
const noCls=s=>!s.c.length&&!s.oc?.length;
// Spells without a class, all at once: the ones the list shows get the class that is picked.
function giveCls(v,x){const L=dbHits(v).filter(e=>noCls(e.s));if(!x||!L.length)return;mark(`${plur(L.length,'spell')} given to ${upper(x)}.`);for(const e of L){const s=st.lib.find(s=>s.n===e.n);if(s){if(OWNERS.includes(x))s.c=[x];else s.oc=[x]}}}
function dbHits(v){const k=v.dk,q=(v.dq||'').trim().toLowerCase(),f=v.dflt||'';let E=(k?entries(k).map(e=>({...e,k})):DBK.flatMap(([k])=>entries(k).map(e=>({...e,k})))).filter(e=>(!q||(dn(e)+' '+e.n+' '+bkOf(e)).toLowerCase().includes(q))&&(!f||(f==='me'?e.own:f==='srd'?!e.own:e.nd))&&(!v.dbk||!k||(v.dbk==='-'?e.own&&!bkOf(e):bookOf(bkOf(e))===v.dbk)));
 if(k==='spell'){if(v.dcl)E=E.filter(e=>v.dcl==='-'?noCls(e.s):[...e.s.c,...(e.s.oc||[])].includes(v.dcl));if(v.dlv!==undefined&&v.dlv!=='')E=E.filter(e=>e.s.l===+v.dlv);E.sort((a,b)=>(v.dcl?a.s.l-b.s.l:0)||by(dn(a),dn(b)))}else if(k==='item'||k==='mon'||!k)E.sort((a,b)=>by(dn(a),dn(b)));return E}
function dbList(v){const k=v.dk,q=(v.dq||'').trim().toLowerCase(),E=dbHits(v);
 const max=v.dmax||80;let g=null;return`<p class="srdn" role="status"><small>${ents(E.length)}</small></p>${k==='spell'&&v.dcl==='-'&&E.length?`<label class="flt" style="padding-top:6px"><small>Give ${E.length>1?`all ${E.length} spells below`:'the spell below'} to a class</small><select aria-label="Give them to a class" data-bi="${on(x=>giveCls(v,x))}"><option value="">Choose a class</option>${opts([['',OWNERS.concat(otherNames()).map(c=>[c,cap(c)])]],'')}</select></label>`:''}`+E.slice(0,max).map(e=>{const G=e.grp&&!q?e.grp:k==='spell'&&v.dcl?(e.s.l?'Level '+e.s.l:'Cantrips'):null,t=G&&G!==g?`<h4>${esc(g=G)}</h4>`:'';return t+btn(`<span><b>${esc(dn(e))}</b><small>${esc((k?'':DBK.find(d=>d[0]===e.k)[2].replace(/^./,x=>x.toUpperCase())+'. ')+[e.sub,bookT(bookOf(bkOf(e)))].filter(Boolean).join(' · '))}</small></span>${SRC(e)}`,()=>go('db',{dk:e.k,de:e.n,top:1}),'ent',v.de===e.n?'aria-current="true"':'')}).join('')+(E.length>max?btn(`Show ${Math.min(200,E.length-max)} more`,()=>{v.dmax=max+200},'more'):'')+(E.length?'':`<p>Nothing found.</p>`)}
const usesEnt=(c,k,e)=>{const b=c.b,n=e.n,nm=x=>String(x||'').toLowerCase()===n.toLowerCase();if(k==='spell')return Object.values(c.prep).some(L=>L.includes(n));if(k==='mon')return wsMy(c).some(nm)||palsOf(c).some(p=>p.by?.n===n||nm(p.n)||nm(p.k))||!!e.o.cl&&!!clsOf(e.o.cl,c)||!!e.o.s?.some(x=>Object.values(c.prep).some(L=>L.some(y=>sameN(y)===sameN(x))));if(k==='item')return[...c.sh.eq,...c.tk.items].some(o=>nm(o.n));
 if(k==='class')return c.classes.some(x=>isOwn(x)?nm(x.nm):!e.own&&x.id===e.o.key);if(k==='species')return b?.sp===n||c.species.id===n||nm(c.species.nm);if(k==='sub')return c.classes.some(x=>(x.key||x.id)===e.o.cls&&(nm(x.subn)||nm(x.sub)||nm('Circle of the '+String(x.sub).split(',')[0]))||b&&subAt(b,x.key||x.id)===n);
 if(k==='feat'&&c.feats.some(f=>f.own&&f.id===n))return true;return!!b&&(k==='bg'?b.bg===n:[b.sft,b.bft,bgo(b.bg)?.feat,...b.lv.flatMap(l=>[l.ch.feat,l.ch.fs,...['inv','mm',...Object.keys(OPTS)].flatMap(x=>l.ch[x]||[])])].includes(n))};
function dbDetail(v){const k=v.dk,e=entries(k).find(x=>x.n===v.de);if(!e)return'<p>Tap an entry to read it here.</p>';const o=e.o,K=DBK.find(d=>d[0]===k)[2];let h='';
 const free=k==='spell'&&srdOf(e.n),users=st.chars.filter(c=>usesEnt(c,k,e));
 const fs=(F,lv)=>F.map(f=>fold(lv?f[1]:f[0],lv?f[2]:f[1],lv?'Level '+f[0]:'')).join('');
 if(k==='spell'){const s=e.s;h=`<dl>${[['Time',s.t],['Range',s.r],['Parts',s.k],['Lasts',s.d]].filter(x=>x[1]).map(x=>`<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>${rich(s.x||'')}${s.up?`<h4>At higher levels</h4>${rich(s.up)}`:''}`;
  // An entry without its text: the ways to fill it in come first.
  if(e.nd&&st.chars.length)h=`<div class="act"><button class="go" data-a="shot">Add from a screenshot</button>${clipBtn()}<button data-a="pasteFor">Paste its description</button></div>${picNote()}`+h}
 const fill=k!=='spell'&&e.own&&e.nd?`<div class="act">${btn('Add from a screenshot',()=>entShot(v),'go')}${clipBtn()}${btn('Paste its text',()=>{openForm(k,o);v.fm.pt=''})}</div>${picNote()}`:'';
 if(k==='class')h=`<dl><dt>Hit die</dt><dd>d${o.hd}</dd><dt>Main ability</dt><dd>${esc(o.pri||'Not set')}</dd><dt>Saves</dt><dd>${esc(o.save.join(', ')||'Not set')}</dd><dt>Skills</dt><dd>${o.skn} of ${esc(o.sk.join(', ')||'any')}</dd><dt>Armor</dt><dd>${esc(o.ar||'None')}</dd><dt>Weapons</dt><dd>${esc(o.wp||'None')}</dd></dl>
  <h3>Subclasses</h3>${subList(o.key).map(s=>btn(`<span><b>${esc(s.n)}</b></span>${SRC(s)}`,()=>go('db',{dk:'sub',de:s.n,top:1}),'ent')).join('')}<div class="act">${btn('Add a subclass',()=>openForm('sub',null,{cls:o.key}))}${CLASSES[o.key]?.prep?btn(`See ${esc(o.n.toLowerCase())} spells`,()=>go('db',{dk:'spell',de:null,dcl:o.key,dlv:'',dflt:'',dq:'',top:1})):''}</div><h3>Features by level</h3>${fs(o.f,1)}`;
 if(k==='sub')h=`<p>${esc(cinfo(o.cls).n)} subclass</p>${o.alw?`<h3>Always prepared</h3><p class="pre" style="padding-top:6px">${esc(o.alw.replace(/^(\d+):/gm,'Level $1:'))}</p>`:''}<h3>Features by level</h3>${fs(o.f,1)}`;
 if(k==='species')h=`<dl><dt>Size</dt><dd>${esc(o.size)}</dd><dt>Speed</dt><dd>${o.speed} feet</dd></dl><h3>Traits</h3>${fs(o.f)}`;
 if(k==='bg')h=`<dl><dt>Scores</dt><dd>${esc(o.ab.join(', '))}</dd><dt>Feat</dt><dd>${esc(o.feat)}</dd><dt>Skills</dt><dd>${esc(o.sk.join(', '))}</dd><dt>Tool</dt><dd>${esc(o.tool||'None')}</dd></dl>${Object.entries(o.eq||{}).map(([a,t])=>`<p><b>Gear ${a}:</b> ${esc(t)}</p>`).join('')}${o.x?preT(o.x):''}`;
 if(k==='feat')h=`<p>${esc(o.k)}${OPTK.includes(o.k)?'':' feat'}${o.req?', needs '+esc(o.req):''}</p>${preT(o.x||'No description yet.')}`;
 if(k==='item')h=`<p>${esc(o.m||'')}</p>${e.own?`${preT(o.x)}`:rich(o.x)}`;
 if(k==='mon'){const P=e.own?monPal(o):null,r=P?(st.chars.length?P.b({...palCaster('',o.cl),q:P.l,va:P.v?.[0]}):null):e.own?null:palRow(o.b);h=(e.own&&monFor(o)?`<p>${esc(monFor(o).replace(/^f/,'F'))}</p>`:'')+(r?`<p><i>${esc(r.m)}</i></p>${palBlock(r)}${P&&(P.v||!P.flat||sbMine(o.x))?`<p><small>${[P.v&&`Shown as ${esc(P.v[0])}`,!P.flat&&`at spell level ${P.l}`,sbMine(o.x)&&'with the numbers of '+esc(ch().name||label(ch()))].filter(Boolean).join(', ').replace(/^./,x=>x.toUpperCase())}.</small></p>`:''}`:preT(o.x||'No stat block yet.'))+(st.chars.length&&(r||!e.own)?`<div class="act">${btn('Add to Track',()=>{palPass.padd(v,{n:e.n});v.am=0;v.pfrom='track'},'go')}</div>`:'')}
 const edit=()=>{if(k==='spell'){v.sel=null;v.open=false;v.scf=null;Object.assign(v,{am:1,queue:[],draft:toDraft(e.s),err:'',read:null,tab:'add'});v.pg.add=0}else openForm(k,o)};
 h=fill+h;
 return`<h2>${esc(dn(e))}</h2><p class="src">${free&&e.own?'Free rules, with your changes'+(e.nm?'. Its name there is '+esc(e.n):''):e.own?'Added by you':'Free rules (SRD 5.2)'}${users.length?`. Used by ${esc(users.map(c=>c.name||label(c)).join(', '))}`:''}.</p>${bookP(bkOf(e))}${h}<div class="act ${e.own?'half':''}">${k==='item'&&!e.own||k==='spell'&&!st.chars.length?'':btn(e.own||k==='spell'?'Edit':'Copy and change',()=>e.own?edit():k==='spell'?edit():openForm(k,k==='mon'?{n:o.n,x:monText(palRow(o.b)),s:[],cl:''}:{...clone(o),own:0},{copy:1}))}${!e.own?'':k==='spell'?btn(free?'Undo your changes':'Delete',()=>{v.sel={n:e.n};act[free?'unedit':'del'](v,{})}):btn('Delete',()=>{const U=k==='item'||k==='mon'?[]:users;if(U.length)return say(`${e.n} is in use`,`<p>${esc(U.map(c=>c.name||label(c)).join(', '))} ${U.length>1?'have':'has'} it. Change that on the Character tab first, and then delete it here.</p>`);ask(e.n,'It goes away for every character. '+UNDO,()=>{mark(`${e.n} deleted.`);const L=dbm()[k];L.splice(L.findIndex(x=>x.n===e.n),1);v.de=null;all()})})}</div>`}
const ADDSP=()=>!st.chars.length?'<h2>Add spells</h2><p>Make a character first, or import one. Spells can be added after that.</p>':`<h2>Add spells</h2><p>Every character can use what you add.</p><div class="act"><button class="go" data-a="shot">From screenshots</button>${clipBtn()}</div>${picNote()}<div class="act half"><button data-a="paste">Paste the text</button><button data-a="add">Type it in</button></div><h3>Many at once</h3><p>Add the names of all spells of a class first, and their text later.</p><div class="act"><button data-a="plopen">Add a class’s spell list</button></div>`;
const aK=K=>(/^[aeiou]/.test(K)?'an ':'a ')+K,entShot=v=>{v.shotFor='ent';$('shot').click()};
const ADDE=(v,k)=>{const[,t,K]=DBK.find(d=>d[0]===k);return`<h2>Add ${aK(K)}</h2><p>Every character can use what you add.</p><div class="act">${btn('From screenshots',()=>entShot(v),'go')}${clipBtn()}</div>${picNote()}<div class="act half">${btn('Paste the text',()=>{openForm(k);v.fm.pt=''})}${btn('Type it in',()=>openForm(k))}</div>${k==='mon'?'':`<h3>Many at once</h3><p>Add only the names first, and the text later.</p><div class="act">${btn(k==='sub'?'Add a list of names':`Add a list of ${t.toLowerCase().replace(' and options','')}`,()=>openList(v,k))}</div>`}`};
// ---- many entries by name, from a page that lists them ----
const LISTS={feat:['feats','which has them all on one page'],bg:['backgrounds','which has them all on one page'],species:['species','which has them all on one page'],class:['classes','which has them all on one page'],item:['magic-items','which shows 20 to a page']};
const openList=(v,k)=>{if(k==='spell')return pass.plopen(v);go('blist',{bl:{k,raw:'',cls:v.dk==='sub'&&v.de&&subOwner(v.de)||'cleric',L:null,off:[],err:''},top:1})},subOwner=n=>classList().find(c=>subList(c.key).some(s=>s.n===n))?.key;
const sameN=n=>String(n).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9+]/g,'');
function readNames(v){const o=v.bl,k=o.k,L=ENTRY.list(k,o.raw);if(!L.length)return o.err=k==='sub'?'Write at least one name.':'Nothing was found in this text. Copy the whole page with the list, from top to bottom.';
 const H=new Map(entries(k).filter(e=>k!=='sub'||e.o.cls===o.cls||e.grp===cinfo(o.cls).n).map(e=>[sameN(e.n),e.own]));if(k==='feat')H.set('magicinitiate',0);o.err='';o.free=o.have=0;o.N=L.length;
 o.L=L.filter(q=>{const h=H.get(sameN(q.n));if(h===undefined)return true;h?o.have++:o.free++}).sort((a,b)=>a.s.localeCompare(b.s)||a.n.localeCompare(b.n));o.off=o.L.filter(q=>q.old).map(q=>q.n)}
function pgBlist(v){const o=v.bl,k=o.k,[,T,K]=DBK.find(d=>d[0]===k),U=LISTS[k],S=n=>plur(n,K).replace('speciess','species').replace('classs','classes');
 if(!o.L)return{t:T,back:1,h:`<h2>Add a list of ${T.toLowerCase()}</h2>${o.err?`<p class="con" role="alert">${esc(o.err)}</p>`:''}${U?`<p>This adds the ones you do not have yet by name. Their text can follow later, one at a time.</p><ol><li>Open <a href="https://www.dndbeyond.com/${U[0]}" target="_blank" rel="noopener">the list on D&amp;D Beyond</a>, ${U[1]}.</li><li>Select the whole page (Ctrl+A on a computer), copy it and paste it below.${k==='item'?' Use the filters there first to keep it short. Several pages can go below one another.':''}</li></ol>`:`<p>D&amp;D Beyond has no page that lists subclasses, so type or paste their names here, one to a line. Their features can follow later, one subclass at a time.</p>${pick('Class',mineG(classList(),c=>[c.key,c.n]),o.cls,x=>{o.cls=x},{none:0})}`}${area(U?'The copied page':'Names',o.raw,x=>o.raw=x,6)}`,foot:`<div class="act half">${btn('Cancel',()=>{pop();v.bl=null})}${btn(U?'Find what is missing':'Next',()=>{readNames(v);v.top=1},'go')}</div>`};
 const n=o.L.length-o.off.length,old=o.L.filter(q=>q.old).length,G=[...new Set(o.L.map(q=>q.s))],isOn=q=>!o.off.includes(q.n),set=(A,y)=>{const N=A.map(q=>q.n);o.off=o.off.filter(x=>!N.includes(x));if(!y)o.off.push(...N)},box=(y,l,f)=>btn(`<i>${y?'✓':''}</i>`,f,'bx',`role="checkbox" aria-checked="${y}" aria-label="${esc(l)}"`);
 const say1=q=>k==='item'?q.d.m:k==='feat'?q.d.k+(q.d.req?', '+q.d.req:''):k==='bg'?[q.d.feat,(q.d.sk||[]).join(', ')].filter(Boolean).join(', '):k==='class'?`d${q.d.hd||8}${q.d.pri?', '+q.d.pri:''}`:k==='species'?(q.d.f||[]).map(f=>f[0]).join(', '):'';
 return{t:T,back:0,h:`<h2>${S(o.L.length)} missing</h2><p>${S(o.N)} read. You already have ${o.have}, and ${o.free} more ${o.free===1?'is':'are'} in the free rules.</p>${o.L.length?`<p>What is ticked is added with the tag “needs text”.${k==='sub'||k==='item'?'':' Tick or untick a whole book with the box beside its title.'}${old?` Entries marked Legacy are from older rules and start unticked.`:''}</p>${seg([['a','All'],...(old&&old<o.L.length?[['c','Not legacy']]:[]),['n','None']],!o.off.length?'a':!n?'n':old&&o.off.length===old&&o.L.every(q=>isOn(q)===!q.old)?'c':'',x=>{set(o.L,x!=='n');if(x==='c')set(o.L.filter(q=>q.old),0)},old&&old<o.L.length?'three':'two')}`:''}${G.map(g=>{const A=o.L.filter(q=>q.s===g),y=A.every(isOn);return(G.length>1||g?`<div class="row bkh">${box(y,'All from '+(g||'an unknown book'),()=>set(A,!y))}<h3>${esc(g||'Book not given')} <small>${A.length}</small></h3></div>`:'')+A.map(q=>{const y=isOn(q),f=()=>set([q],!y);return`<div class="row">${box(y,'Add '+q.n,f)}${btn(`<span><b>${esc(q.n)}${q.old?' <small class="leg">Legacy</small>':''}</b><small>${esc(say1(q))}</small></span>`,f,'nm','tabindex="-1"')}</div>`}).join('')}).join('')}`,
  foot:`<div class="act half">${btn('Back',()=>{o.L=null;v.top=1})}${btn(n?`Add ${S(n)}`:'Nothing to add',()=>{const A=o.L.filter(isOn),D=dbm()[k];if(D.length+A.length>DBMAX)return say('That is too many',`<p>The database holds up to ${DBMAX} ${T.toLowerCase()}. Untick some books.</p>`);mark(`${S(A.length)} added.`);D.push(...cleanDb({[k]:A.map(q=>({...q.d,n:q.n,...(q.s?{bk:q.s}:{}),...(k==='sub'?{cls:o.cls}:{})}))})[k]);Object.assign(v,{bl:null,tab:'db',dk:k,de:null,dq:'',dflt:'nd',hist:[{tab:'menu'},{tab:'db',dk:''}],top:1});say(`${S(A.length)} added`,'<p>They are listed here under “Needs text”. Open one, and add a picture of it or paste its text.</p>')},'go',n?'':'disabled')}</div>`}}
// ---- what was read from a picture or from text goes into the form ----
const entKind=v=>v.tab==='frm'&&v.fm?v.fm.kind:/^(db|dbadd|blist)$/.test(v.tab)&&v.dk&&v.dk!=='spell'?v.dk:'';
function fillForm(v,kind,q,how){
 if(v.tab!=='frm'){const e=v.tab==='db'&&v.dk===kind&&v.de&&entries(kind).find(e=>e.n===v.de&&e.own&&e.nd);openForm(kind,e?e.o:null)}
 let F=v.fm;const was=F.was,base=clone({...F.d,f:F.d.f});if(!F.was&&!F.d.n.trim()&&q.n){const e=entries(kind).find(e=>e.own&&e.nd&&sameN(e.n)===sameN(q.n));if(e){F.d={...F.d,...clone(e.o)};delete F.d.own;F.was=e.n}}
 const d=F.d,{f,n,cls,alw,...rest}=q,A={feat:{k:'the kind of feat'},item:{m:'the type and rarity'},bg:{ab:'the ability scores',feat:'the feat',sk:'the skills'},species:{size:'the size',speed:'the speed',f:'the traits'},mon:{x:'the stat block'},class:{hd:'the hit die',pri:'the main ability',save:'the saving throws',f:'the features'},sub:{f:'the features'}}[kind];
 if(n&&!d.n.trim())d.n=n;if(cls&&kind==='sub'&&!F.was&&!F.sd?.cls)d.cls=cls;Object.assign(d,rest);if(alw)d.alw=[...new Set([...(d.alw||'').split('\n'),...alw.split('\n')].filter(Boolean))].join('\n');
 if(f){const i=kind==='species'?0:1;d.f=d.f.filter(x=>x[i].trim()||x[i+1].trim());for(const x of f){const o=d.f.find(o=>sameN(o[i])===sameN(x[i])&&(!i||o[0]===x[0]));if(o)o[i+1]=x[i+1]||o[i+1];else d.f.push([...x])}if(i)d.f.sort((a,b)=>a[0]-b[0])}
 const miss=Object.entries(A).filter(([k])=>q[k]===undefined).map(x=>x[1]),L=[];if(!d.n.trim())miss.unshift('the name');if(how.gap)L.push('Two pictures did not share a line of text, so check for a gap.');if(kind==='bg'&&d.feat&&!fto(d.feat))L.push(`The feat ${d.feat} is not in the database yet.`);if(kind==='class')L.push('If it casts spells, choose how under Spells.');
 F.rd={t:how.t,pic:how.pic,miss,L,undo:()=>{F.d=base;F.was=was;F.rd=null;last=null}};F.base=base;F.bwas=was;F.err='';F.pt=F.ps=undefined;v.top=1}
function monRead(t){const L=String(t||'').split('\n').map(x=>x.trim()).filter(Boolean),r=sbRead(L.join('\n'));return r?{n:r.n,x:L.join('\n')}:{}}
function pasteForm(v){const F=v.fm,q=F.kind==='mon'?monRead(F.pt):ENTRY.read(F.kind,F.pt||''),bk=bookIn(F.pt);if(bk&&Object.keys(q).some(k=>k!=='n'))q.bk=bk;if(!Object.keys(q).some(k=>k!=='n')){F.err='Nothing was found in this text. Copy the whole entry, from its name to the end.';v.top=1;return}fillForm(v,F.kind,q,{t:'Read from your text.'})}
// Pictures of an entry. They are read on this device, and what was found can be checked in the form before it is saved.
async function readEnt(v,files,kind){const R=$('report'),me=++shots,on=()=>me===shots,pages=[],again=v.tab==='frm'&&last?.D===v.fm&&v.fm.rd;
 R.innerHTML='<p id="rep-t" style="font-weight:700">Getting the text reader. The first time, this is a 7 MB download.</p><p>Your pictures are read on this device. They are not sent anywhere.</p><button id="rep-x">Cancel</button>';R.hidden=false;
 try{const w=await SHOT.reader();if(!on())return;
  for(let i=0;i<files.length;i++){const t=files.length>1?`Reading picture ${i+1} of ${files.length}`:'Reading the picture';$('rep-t').textContent=t+'…';SHOT.tell(m=>{if(on()&&m.status==='recognizing text')$('rep-t').textContent=`${t}, ${Math.round(m.progress*100)}%`});pages.push(await SHOT.shotWords(w,files[i]));if(!on())return}
  const P=SHOT.pageText(pages);let q={};if(kind==='mon'){const r=SHOT.palText(pages);if(r.n&&r.hp)q={n:r.n,x:monText(r)}}else q=ENTRY.read(kind,P.L,P.title);
  if(kind==='item'){const r=SHOT.itemText(pages.map(p=>SHOT.lines(p.words,p.H)));if(r.x.length>(q.x||'').length*1.3){const[a,...b]=r.x.split('\n\n');q=/^\W*(wondrous|weapon|armor|potion|ring|rod|staff|wand|scroll)/i.test(a)&&a.length<160?{m:a,x:b.join('\n\n')}:{x:r.x};q.n=P.title||r.n}}
  if(kind==='sub'){const r=SHOT.subText(pages);if(r.feats.length>=(q.f||[]).length&&r.feats.length)q.f=r.feats.map(f=>[f.lv,f.n,f.x]);if(r.spells.length)q.alw=r.spells.map(([l,L])=>l+': '+L.join(', ')).join('\n');if(r.n)q.n=r.n;if(r.cls)q.cls=r.cls}
  if(!Object.keys(q).some(k=>k!=='n'))return say('Nothing was found in this picture',`<p>Nothing was changed. It should show ${aK(DBK.find(d=>d[0]===kind)[2])} from its name on. You can also paste its text or type it in.</p>`);
  if(again){v.fm.d=v.fm.base;v.fm.was=v.fm.bwas}fillForm(v,kind,q,{pic:1,gap:P.gap,t:`Read from ${plur(files.length,'picture')}.`});R.hidden=true;draw(v.id)}
 catch(x){if(on())say(x?.friendly||(navigator.onLine===false?'The text reader needs a connection the first time.':'The pictures could not be read.'),'<p>Nothing was changed.</p>')}
 finally{if(on())SHOT.stop()}}
function pgDb(v){const k=v.dk,w=v.w2,K=DBK.find(d=>d[0]===k);if(v.de&&!entries(k).some(e=>e.n===v.de))v.de=null;
 const q=`<label class="sq"><span class="vh">Search</span><input type="search" data-q="1" value="${esc(v.dq||'')}" placeholder="${k?`Search ${K[1].toLowerCase()}`:'Search everything'}" autocomplete="off" enterkeyhint="search">${CLR}</label>`;
 if(!k){const nd=allNd(),h=v.dq?`<div data-dbl="1">${dbList(v)}</div>`:`<div data-dbl="1">${nd?open1({t:`${ents(nd)} to finish`,s:'Added by name, still without their text',f:()=>{v.dq='';go('db',{dk:DBK.find(([k])=>entries(k).some(e=>e.own&&e.nd))[0],de:null,dcl:'',dlv:'',dflt:'nd',top:1})}}):''}<div class="lks">${DBK.map(([k,t,s])=>{const E=entries(k),m=E.filter(e=>e.own).length;return open1({t,s:`${E.length-m} from the free rules`,n:m?m+' added':'',f:()=>go('db',{dk:k,de:null,dq:'',dflt:'',dcl:'',dlv:'',dmax:0,top:1})})}).join('')}</div><h3>Add</h3><div class="act">${btn('From a screenshot',()=>entShot(v),'go')}${clipBtn()}</div><p><small>The app asks what the picture shows.</small></p><p style="padding-top:6px">Or copy a whole list from D&amp;D Beyond. It adds the names now, and the text can follow later.</p><div class="seg chips">${DBK.filter(d=>d[0]!=='mon'&&(d[0]!=='spell'||st.chars.length)).map(([k,t])=>btn(k==='spell'?'Spells of a class':t,()=>openList(v,k))).join('')}</div><h3>Share</h3><p style="padding-top:6px">Move everything you added to another device, or give it to someone at your table. Import also reads data files with the contents of books, several at once.</p><div class="act half">${btn('Export',()=>{v.xp='rest';exportPart(v)})}<label class="btn" for="one">Import</label></div><div class="act"><label class="btn" for="fresh">Import as a clean slate</label></div><p><small>A clean slate clears out what you added before. What your characters use stays.</small></p></div>`;
  return{t:'Database',back:1,top:q,h:h}}
 const bks=[...new Set(entries(k).map(e=>bookOf(bkOf(e))).filter(Boolean))].sort(byBook);if(v.dbk&&v.dbk!=='-'&&!bks.includes(v.dbk)||!bks.length)v.dbk='';
 const top=`${q}${seg([['','All'],['srd','Free rules'],['me','Added'],['nd','Needs text']],v.dflt||'',x=>{v.dflt=x;v.dmax=0},'four')}${k==='spell'?`<div class="half flt">${`<select aria-label="Class" data-bi="${on(x=>{v.dcl=x;v.dmax=0})}"><option value="">Every class</option>${opts([['',[...(v.dcl==='-'||st.lib.some(noCls)?[['-','No class yet']]:[]),...OWNERS.concat(otherNames()).map(c=>[c,cap(c)])]]],v.dcl)}</select><select aria-label="Level" data-bi="${on(x=>{v.dlv=x;v.dmax=0})}"><option value="">Every level</option>${opts([['',Array.from({length:10},(_,i)=>[String(i),i?'Level '+i:'Cantrips'])]],v.dlv)}</select>`}</div>`:''}${bks.length?`<div class="flt" style="padding-top:6px"><select aria-label="Book" data-bi="${on(x=>{v.dbk=x;v.dmax=0})}"><option value="">Every book</option>${opts([['',[...bks.map(b=>[b,bookT(b)]),['-',HOME]]]],v.dbk)}</select></div>`:''}`;
 const addB=btn(k==='spell'?'Add spells':'Add',()=>go('dbadd',{top:1}),'go');
 if(v.de&&!w)return{t:K[1],back:1,h:dbDetail(v)};
 return{t:K[1],back:1,x:addB,top,h:`${k!=='mon'&&!v.dq&&!v.dcl&&!v.dlv&&!v.dbk&&(k!=='spell'||st.chars.length)&&v.dflt!=='srd'?`<div class="act">${btn(k==='spell'?'Add a class’s spell list':k==='sub'?'Add a list of names':`Add a list of ${K[1].toLowerCase().replace(' and options','')} from D&amp;D Beyond`,()=>openList(v,k))}</div>`:''}<div data-dbl="1">${dbList(v)}</div>`,right:w?dbDetail(v):'',lk:w?'dbl:'+k:''}}
const pgDbadd=v=>({t:DBK.find(d=>d[0]===v.dk)?.[1]||'Spells',back:1,h:v.dk&&v.dk!=='spell'?ADDE(v,v.dk):ADDSP()});

// ---- forms for what the free rules leave out ----
function openForm(kind,o,seed={},cb){const B={class:{n:'',hd:8,pri:'',save:[],sk:[],skn:2,wp:'',ar:'',ty:'none',cl:'wizard',ca:'Intelligence',cn:2,pd:0,ml:[],sl:3,f:[]},sub:{n:'',cls:'cleric',f:[[3,'','']],alw:''},species:{n:'',size:'Medium',speed:30,f:[['','']]},bg:{n:'',ab:[],feat:'',sk:[],tool:'',eq:{}},feat:{n:'',k:'General',req:'Level 4+',x:'',inc:null},item:{n:'',m:'',x:''},mon:{n:'',s:[],cl:'',x:''}}[kind],v=V.m,{copy,...sd}=seed;
 const src=o?clone(o):null;if(src){delete src.own;delete src.key;delete src.sub;delete src.arr;if(kind==='class')src.ty??={full:'full',pact:'full',half:'half'}[CLASSES[o.key]?.type]||'none'}const d={...B,...sd,...src};if(kind==='bg')d.f=undefined;if(copy)d.n+=' (mine)';const was=o&&!copy?o.n:'';go('frm',{fm:{kind,d,was,cb,sd,err:''},top:1})}
function pgFrm(v){const F=v.fm,d=F.d,k=F.kind,K=DBK.find(x=>x[0]===k)[2],set=n=>x=>{d[n]=x},tog=(L,key,max)=>`<div class="seg chips">${L.map(s=>{const o=d[key].includes(s);return btn(s.length>4&&ABIL.includes(s)?AB3(s):s,()=>{d[key]=o?d[key].filter(x=>x!==s):[...d[key],s]},'',`aria-pressed="${o}" ${!o&&max&&d[key].length>=max?'disabled':''}`)}).join('')}</div>`;
 const feats=lv=>`<h3>${lv?'Features by level':'Traits'}</h3>${d.f.map((f,i)=>{const a=lv?1:0;return`<div class="ff">${lv?`<div class="lf"><label>Level<select data-bi="${on(x=>{f[0]=+x})}">${opts([['',Array.from({length:20},(_,i)=>[String(i+1),String(i+1)])]],String(f[0]))}</select></label>${inp('Name',f[1],x=>f[1]=x)}</div>`:inp('Name',f[0],x=>f[0]=x)}${area('What it does',f[a+1],x=>f[a+1]=x,f[a+1]?Math.min(8,2+Math.floor(f[a+1].length/48)):2)}${btn('Remove',()=>{d.f.splice(i,1)},'sml')}</div>`}).join('')}<div class="act half">${btn(lv?'Add a feature':'Add a trait',()=>{d.f.push(lv?[Math.min(20,(d.f.at(-1)?.[0]||2)+(d.f.length?3:1)),'','']:['',''])})}${btn('Paste them all',()=>{F.ps=F.ps===undefined?'':undefined})}</div>${F.ps===undefined?'':area(lv?'One feature after another. A line such as “Level 3: Name” starts each one.':'A line such as “Name. What it does” starts each trait.',F.ps,x=>F.ps=x,6)+`<div class="act">${btn('Sort into '+(lv?'features':'traits'),()=>{const L=[];for(const t of F.ps.split('\n')){const m=lv?/^\s*(?:(\d+)(?:st|nd|rd|th)[- ]level|level (\d+))\s*:?\s+(.{2,60}?)\s*$/i.exec(t):/^\s*([A-Z][\w’' -]{2,40})\.\s+(.*)$/.exec(t);if(m)L.push(lv?[+(m[1]||m[2]),m[3],'']:[m[1],m[2]]);else if(t.trim()&&L.length){const e=L.at(-1),z=e.length-1;e[z]+=(e[z]?'\n\n':'')+t.trim()}}if(!L.length){F.err='No features found in that text. Start each one with its level, such as “Level 3: Name”.';return}d.f=[...d.f.filter(f=>f[lv?1:0]),...L];F.ps=undefined;F.err=''},'go')}</div>`}`;
 const h=`<h2>${F.was?'Edit':'Add'} ${/^[aeiou]/.test(K)?'an':'a'} ${K}</h2>${F.err?`<p class="con" role="alert">${esc(F.err)}</p>`:''}
 ${F.rd?`<div class="box"><div><b>${esc(F.rd.t)} Check it, then save.</b></div>${F.rd.miss.length?`<div>Not found: ${esc(F.rd.miss.join(', '))}.</div>`:''}${F.rd.L.map(x=>`<div>${esc(x)}</div>`).join('')}<div class="act">${btn('Undo the reading',F.rd.undo,'sml')}</div></div>${F.rd.pic?moreHint():''}`:''}
 <div class="act">${btn(F.rd?'Another screenshot':'From screenshots',()=>entShot(v))}${clipBtn()}${btn('Paste the text',()=>{F.pt=F.pt===undefined?'':undefined})}</div>${F.pt===undefined?'':area('The copied text, from its name to the end',F.pt,x=>F.pt=x,6)+`<div class="act">${btn('Read it',()=>pasteForm(v),'go')}</div>`}${inp('Name',d.n,set('n'),'maxlength="60" autocomplete="off"')}
 ${k==='sub'?pick('Class',mineG(classList(),o=>[o.key,o.n]),d.cls,x=>{d.cls=x},{none:0}):''}
 ${k==='class'?`<div class="half"><label>Hit die<select data-bi="${on(x=>{d.hd=+x})}">${opts([['',[6,8,10,12].map(n=>[String(n),'d'+n])]],String(d.hd))}</select></label><label>Subclass at level<select data-bi="${on(x=>{d.sl=+x})}">${opts([['',[1,2,3].map(n=>[String(n),String(n)])]],String(d.sl||3))}</select></label></div>
  ${pick('Main ability',[['',[...new Set([...ABIL,...(d.pri?[d.pri]:[])])]]],d.pri,x=>{d.pri=x},{calm:1})}<div class="cap">Saving throws</div>${tog(ABIL,'save',2)}<div class="cap">Skills to choose from (none means any)</div>${tog(Object.keys(SKILL),'sk')}<label>How many skills<select data-bi="${on(x=>{d.skn=+x})}">${opts([['',[2,3,4].map(n=>[String(n),String(n)])]],String(d.skn))}</select></label>
  ${pick('Spells',[['',[['none','None'],['full','Full caster, like a wizard'],['half','Half caster, like a paladin'],['third','A third, from level 3']]]],d.ty||'none',x=>{d.ty=x},{none:0})}${d.ty&&d.ty!=='none'?`<div class="half">${pick('Spell list like',[['',OWNERS.map(c=>[c,cap(c)])]],d.cl,x=>{d.cl=x},{none:0})}${pick('Casts with',[['',INT_WIS_CHA]],d.ca,x=>{d.ca=x},{none:0})}${num('Cantrips',0,8,d.cn??2,x=>{d.cn=x})}${num('Prepared, over the usual',-5,5,d.pd||0,x=>{d.pd=x})}</div>${area('Other spells on its list, one per line',typeof d.ml==='string'?d.ml:(d.ml||[]).join('\n'),set('ml'),3)}`:''}${inp('Armor',d.ar,set('ar'),'placeholder="Light armor and Shields"')}${inp('Weapons',d.wp,set('wp'),'placeholder="Simple and Martial weapons"')}${feats(1)}`:''}
 ${k==='sub'&&canCast({id:d.cls})?pick('Spells',[['',[['','None of its own'],['1','A third, from level 3, like an Eldritch Knight']]]],d.cast?'1':'',x=>{if(x)d.cast=1;else delete d.cast},{none:0,calm:1})+(d.cast?`<div class="half">${pick('Spell list like',[['',OWNERS.map(c=>[c,cap(c)])]],d.cl||'wizard',x=>{d.cl=x},{none:0})}${pick('Casts with',[['',INT_WIS_CHA]],d.ca||'Intelligence',x=>{d.ca=x},{none:0})}</div>`:''):''}
 ${k==='sub'?feats(1)+area('Spells that are always prepared, by class level',d.alw,set('alw'),3,'placeholder="3: Bless, Aid&#10;5: Fireball"')+area('Spells it adds to the list of its class',d.exl||'',set('exl'),2,'placeholder="Bless, Aid, or: All Cleric spells"'):''}
 ${k==='species'?`<div class="half">${pick('Size',[['',['Small','Medium','Medium or Small']]],d.size==='Medium or Small'?d.size:d.size.split(' ')[0],x=>{d.size=x},{none:0})}${inp('Speed in feet',d.speed,x=>d.speed=parseInt(x)||30,'inputmode="numeric"')}</div>${feats(0)}`:''}
 ${k==='bg'?`<div class="cap">Ability scores, three of them</div>${tog(ABIL,'ab',3)}<div class="cap">Skills, two of them</div>${tog(Object.keys(SKILL),'sk',2)}${pick('Feat',[...mineG(ftList().filter(f=>f.k==='Origin'||f.n===d.feat)),...(d.feat&&!fto(d.feat)?[['Not in the database yet',[d.feat]]]:[])],d.feat,x=>{d.feat=x},{kind:'feat',seed:{k:'Origin'},calm:1})}${inp('Tool',d.tool,set('tool'))}${area('What it says',d.x||'',set('x'),6)}`:''}
 ${k==='feat'?`<div class="half">${pick('Kind',[['Feats',FTK.slice(0,4)],['Options',FTK.slice(4)]],d.k,x=>{d.k=x},{none:0})}${inp('Needs',d.req,set('req'),'placeholder="Level 4+"')}</div><div class="cap">Raises one of these by 1</div>${(d.inc??=[],tog(ABIL,'inc'))}${area('What it does',d.x,set('x'),6)}`:''}
 ${inp('Book',d.bk,set('bk'),'maxlength="90" placeholder="Player’s Handbook, p. 12" autocomplete="off"')}
 ${k==='item'?inp('Type and rarity',d.m,set('m'),'placeholder="Wondrous item, rare"')+area('What it does',d.x,set('x'),6):''}`;
 // A creature: its stat block as text, and what brings it.
 const monF=k==='mon'?`${inp('Spells that bring it',typeof d.s==='string'?d.s:(d.s||[]).join(', '),set('s'),'placeholder="Find Familiar" autocomplete="off"')}<p><small>Put a comma between two spells. Casting one puts it on Track.</small></p>${inp('Class it belongs to',d.cl,set('cl'),'placeholder="Only for a class’s own companion" autocomplete="off"')}${area('Its stat block',d.x,set('x'),16,'placeholder="Name&#10;Medium Beast, Neutral&#10;AC 13 plus your Wisdom modifier&#10;HP 5 plus five times your level&#10;Speed 30 ft.&#10;STR 14 +2 +2&#10;Actions&#10;Bite. Melee Attack Roll: +4…"')}<p><small>Words such as “your level”, “your Wisdom modifier” and “the spell’s level” are worked out for the character.</small></p>`:'';
 const sv=()=>{const n=d.n.trim(),L=dbm()[k];if(!n){F.err='Give it a name first.';v.top=1;return}if(entries(k).some(e=>e.n.toLowerCase()===n.toLowerCase()&&e.n!==F.was)){F.err=`There is already one called ${n}.`;v.top=1;return}d.n=n;if(d.inc&&!d.inc.length)delete d.inc;if(d.f)d.f=d.f.filter(f=>f.some(x=>typeof x==='string'&&x.trim())).sort((a,b)=>typeof a[0]==='number'?a[0]-b[0]:0);if(k==='bg')d.eq??={};if(k==='mon'){if(typeof d.s==='string')d.s=d.s.split(',').map(x=>x.trim()).filter(Boolean);if(SBSIZE.test(d.x.trim())||/^(AC|HP|Armor Class|Hit Points)\b/.test(d.x.trim()))d.x=n+'\n'+d.x.trim();if(d.x.trim()&&!sbRead(d.x)){const y=n+'\n'+d.x.trim();if(sbRead(y))d.x=y;else{F.err='The stat block needs at least a line with HP and a number.';v.top=1;return}}}if(typeof d.ml==='string')d.ml=d.ml.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.findIndex(x=>x.n===F.was);const q=cleanDb({[k]:[d]})[k][0];if(!q)return;if(i>=0){L[i]=q;rename(k,F.was,n)}else L.push(q);for(const c of st.chars)if(c.b)apply(c);pop();if(v.tab==='dbadd')pop();if(F.cb)F.cb(k==='class'?'own:'+n:n);else if(F.was&&v.de===F.was)Object.assign(v,{dk:k,de:n,tab:'db',top:1});else go('db',{dk:k,de:n,top:1});v.fm=null};
 return{t:'Database',x:'',h:h+monF,foot:`<div class="act half">${btn('Cancel',()=>{pop();v.fm=null})}${btn('Save',sv,'go')}</div>`}}
const rename=(k,a,b)=>{if(a===b)return;for(const c of st.chars){const p=c.b;if(!p)continue;if(k==='species'&&p.sp===a)p.sp=b;if(k==='bg'&&p.bg===a)p.bg=b;if(k==='feat'&&p.sft===a)p.sft=b;if(k==='class')for(const x of c.classes)if(x.key==='own:'+a)x.key='own:'+b;for(const l of p.lv){if(k==='class'&&l.c==='own:'+a)l.c='own:'+b;if(k==='sub'&&l.ch.sub===a)l.ch.sub=b;if(k==='feat'){if(l.ch.feat===a)l.ch.feat=b;if(l.ch.fs===a)l.ch.fs=b;for(const x of['inv','mm',...Object.keys(OPTS)])if(l.ch[x])l.ch[x]=l.ch[x].map(n=>n===a?b:n)}}}if(k==='class')for(const s of dbm().sub)if(s.cls==='own:'+a)s.cls='own:'+b};

// ---- drawing ----
// These pages take the whole screen, on every layout. Each gives its title, its page, and what stays at the top and the bottom.
// A spell that is added or edited from the Database stays there. With room for it, the list keeps its place beside the form,
// but cannot be tapped until the form is saved or left, so nothing that was typed is lost.
const inForm=v=>!!v.am&&/^(add|paste)$/.test(v.tab)&&st.chars.length>0;
function pgSpellForm(v){const add=v.tab==='add',h=add?vAdd(v):vPaste(v),foot=add?addFoot(v):'<div class="act half"><button data-a="back">Cancel</button><button class="go" data-a="read">Read the spell</button></div>';
 if(v.pg.add===0||v.fkey!==v.tab){v.ftop=1;v.pg.add=undefined}v.fkey=v.tab;
 if(!v.w2||v.dk!=='spell')return{t:'Database',h,foot};const L=pgDb(v);return{t:'Spells',top:L.top,h:L.h,lk:L.lk,still:1,right:h,rfoot:foot}}
const PG={menu:pgHome,bku:pgBku,set:pgSet,new:pgNew,lvl:pgLvl,db:pgDb,dbadd:pgDbadd,frm:pgFrm,blist:pgBlist,srcp:pgSrc,wsp:pgWs},keepY={};
const UNSAVED='<div class="msg con" role="alert">Changes are not being saved. Storage on this device is full or blocked.</div>';
function draw(id){if(APP)queueMicrotask(fltDraw);REG=[];const v=V[id],el=document.querySelector(`[data-dev=${id}]`);if(!APP)return drawApp(id);
 if(st.chars.length&&SP.length){learnAc(ch());if(palGrow(ch()))save()}
 if(!st.chars.length&&!PG[v.tab])v.tab='menu';if(v.tab==='new'&&!v.nc||v.tab==='lvl'&&!v.lb||v.tab==='frm'&&!v.fm||v.tab==='blist'&&!v.bl)v.tab='menu';
 const ae=document.activeElement,mine=el.contains(ae)&&(ae.dataset.bi??ae.dataset.bt)!==undefined&&(ae.dataset.bi!==undefined?`[data-bi="${ae.dataset.bi}"]`:`[data-bt="${ae.dataset.bt}"]`),sel=mine&&ae.tagName!=='SELECT'&&ae.type!=='button'?[ae.selectionStart,ae.selectionEnd]:0,back=()=>{const e=el.querySelector(mine);if(!e)return;e.focus({preventScroll:true});if(sel&&typeof sel[0]==='number')try{e.setSelectionRange(...sel)}catch{}};
 const key=v.tab+(v.ns??'')+(v.dk||'')+(v.de||''),pk=v.drawn;for(const e of el.querySelectorAll('[data-sy]'))keepY[e.dataset.sy]=e.scrollTop;v.drawn=key;
 // What was folded or unfolded by hand stays so while the same page is drawn again.
 const fk=d=>[d,...(d.parentNode.closest('details')?[d.parentNode.closest('details')]:[])].map(x=>x.querySelector('summary').textContent).join('|'),FS=pk===key?new Map([...el.querySelectorAll('.flow details.cd')].map(d=>[fk(d),d.open])):0,refold=()=>{if(FS)for(const d of el.querySelectorAll('.flow details.cd')){const o=FS.get(fk(d));if(o!==undefined)d.open=o}};
 const F=inForm(v);if(!F)v.fkey='';
 if(!PG[v.tab]&&!F){el.classList.remove('bld','w2');drawApp(id);const f=el.querySelector('[data-p=char]>.flow');if(f&&v.top)f.scrollTop=v.pg.char=0;if(v.tab==='char')refold();v.top=0;if(mine&&pk===key)back();return}
 fixBooks();paint();wide='';flat=0;v.w2=innerWidth>=780;const P=F?pgSpellForm(v):PG[v.tab](v),ky=P.lk||key,rk=key+':r',sameL=P.lk&&v.lk===P.lk;v.lk=P.lk||'';
 el.className='scr scrolls bld'+(P.right?' w2':'');
 el.innerHTML=`<div class="top">${P.back?btn('‹ Back',pop,'bkb'):''}<b>${esc(P.t)}</b><span>${P.x||''}</span></div>${unsaved?UNSAVED:''}${undo?`<div class="msg" role="status"><span>${esc(undo.t)}</span><button data-a="undo">Undo</button></div>`:''}${P.top?`<div class="btop" ${P.still?'inert':''}>${P.top}</div>`:''}<div class="main"><div class="pane" ${P.still?'inert':''}><div class="flow" data-sy="${esc(ky)}">${P.h}</div></div>${P.right?`<div class="pane"><div class="flow" data-sy="${esc(rk)}">${P.right}</div>${P.rfoot?`<div class="foot">${P.rfoot}</div>`:''}</div>`:''}</div>${P.foot?`<div class="foot">${P.foot}</div>`:''}`;
 refold();const[f,g]=el.querySelectorAll('[data-sy]'),T=v.top||F&&v.ftop;f.scrollTop=(sameL?0:T)?0:keepY[ky]||0;if(g)g.scrollTop=T?0:keepY[rk]||0;v.top=v.ftop=0;if(mine&&pk===key)back()}
const run=(i,x)=>{const f=REG[i];if(!f)return;undo=null;f(x);all()};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-bi]');if(b&&!b.disabled&&!yes){e.stopImmediatePropagation();run(+b.dataset.bi)}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(t.tagName==='SELECT'&&d.bi)run(+d.bi,t.value);
 // After typing, the page is drawn again once the next field or button has had its turn.
 else if(d.bt)setTimeout(()=>{if(!typing())draw('m');else save()},250)});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset,v=V.m;if(d.bt){REG[+d.bt]?.(t.value);save();
  // Totals beside a field follow while it is typed in.
  if(d.re&&(PG[v.tab]||v.tab==='char')){const o=document.createElement('template'),was=REG;REG=[];o.innerHTML=PG[v.tab]?PG[v.tab](v).h:vChar();REG=was;const A=document.querySelectorAll('[data-live]'),B=o.content.querySelectorAll('[data-live]');if(A.length===B.length)A.forEach((x,i)=>x.textContent=B[i].textContent)}}
 if(d.q){v.dq=t.value;v.dmax=0;if(!v.dk){const p=t.selectionStart;draw('m');const n=document.querySelector('[data-q]');n.focus({preventScroll:true});n.setSelectionRange(p,p)}else{document.querySelector('[data-dbl]').innerHTML=dbList(v);document.querySelector('[data-sy]').scrollTop=0}}});
// Back in the database after a spell was added or edited from there. One that was saved is shown.
const toDb=(v,n,more)=>{v.open=false;v.am=0;
 // The list keeps its filters and search, one step back, after a save and after Cancel. Only many new ones at once show what was added.
 if(n){Object.assign(v,{tab:'db',dk:'spell',de:n,hist:[{tab:'menu'},{tab:'db',dk:''},{tab:'db',dk:'spell',de:null}],top:1});return}
 Object.assign(v,{tab:'db',dk:'spell',de:null,hist:[{tab:'menu'},{tab:'db',dk:''}],top:1},more?{}:{dflt:'me',dcl:'',dlv:'',dbk:'',dq:''});if(more)go('dbadd')};
// A backup is a file, so the list of levels and the database in it are checked before they are used.
const LS=(v,n=40,m=200)=>(Array.isArray(v)?v:[]).slice(0,n).map(x=>typeof x==='string'?x.slice(0,m):''),TX=(v,n=200)=>typeof v==='string'?v.slice(0,n):'',NN=(v,a,b,z=0)=>v!==null&&v!==''&&Number.isFinite(+v)?Math.max(a,Math.min(b,Math.trunc(+v))):z;
const numsOf=(o,a,b)=>Object.fromEntries(ABIL.filter(k=>o&&Number.isFinite(o[k])&&o[k]).map(k=>[k,NN(o[k],a,b)]));
const cleanFa=x=>Object.fromEntries(Object.entries(x&&typeof x==='object'?x:{}).filter(([k])=>/^(as|in|sk|ex|dm|lg|tl|wm|wp|op)$/.test(k)).map(([k,v])=>[k,LS(v,5,200)]));
function cleanPlan(x){if(!x||typeof x!=='object'||!Array.isArray(x.lv)||!x.lv.length)return;const key=k=>typeof k==='string'&&(Object.hasOwn(CL,k)||k==='non-caster'||/^own:./.test(k))?k.slice(0,64):'';
 const lv=x.lv.slice(0,20).map(l=>{const h=l?.ch||{},ch={};for(const k of['sub','land','feat','inc','div','pri','fs'])if(TX(h[k]))ch[k]=TX(h[k],60);for(const k of['asi','ex','mm','wm','inv','psk','skf',...Object.keys(OPTS)])if(Array.isArray(h[k]))ch[k]=LS(h[k],5,60);if(ch.inc&&!ABIL.includes(ch.inc))delete ch.inc;if(h.fa)ch.fa=cleanFa(h.fa);if(ch.asi)ch.asi=ch.asi.map(a=>ABIL.includes(a)?a:'');return{c:key(l?.c),hp:l?.hp==='avg'||l?.hp===undefined?'avg':l.hp===''?'':NN(l.hp,1,12,'avg'),ch,...(l?.pdf?{pdf:1}:{})}});if(!lv[0].c)return;
 const b={...blankPlan(),lv,name:TX(x.name,40),sp:TX(x.sp,60),lin:TX(x.lin,40),sab:INT_WIS_CHA.includes(x.sab)?x.sab:'Wisdom',bg:TX(x.bg,60),bp:numsOf(x.bp,0,2),how:['arr','buy','own'].includes(x.how)?x.how:'own',base:numsOf(x.base,1,30),ssk:TX(x.ssk,40),sft:TX(x.sft,60),eqc:TX(x.eqc,2),eqb:TX(x.eqb,2)};
 for(const k of['sk','ssf','px','pm','pf','pn'])if(Array.isArray(x[k]))b[k]=LS(x[k]).filter(s=>s||k==='ssf');if(Array.isArray(x.wpn))b.wpn=LS(x.wpn).filter(n=>WPN.some(w=>w.n===n));delete b.lang;for(const k of['lang','tool'])if(typeof x[k]==='string')b[k]=TX(x[k]);for(const k of['psp','pbg'])if(typeof x[k]==='string')b[k]=TX(x[k],60);
 if(Number.isFinite(x.hx))b.hx=NN(x.hx,-999,999);if(Number.isFinite(x.pspd))b.pspd=NN(x.pspd,0,500);if(x.psf)b.psf=1;if(x.fa&&typeof x.fa==='object')b.fa=Object.fromEntries(Object.entries(x.fa).slice(0,4).map(([k,v])=>[k.slice(0,60),cleanFa(v)]));if(Array.isArray(x.pfx))b.pfx=x.pfx.slice(0,40).filter(Array.isArray).map(e=>[TX(e[0],20),TX(e[1],200)]);if(x.xs)b.xs=numsOf(x.xs,-30,30);
 const obj=(o,f)=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).slice(0,60).map(([k,v])=>[k.slice(0,80),f(v)]));if(x.po)b.po=obj(x.po,v=>[0,.5,1,2].includes(v)?v:0);if(x.pt)b.pt=obj(x.pt,v=>TX(v));if(x.pa)b.pa=obj(x.pa,v=>LS(v,100));if(x.pml)b.pml=obj(x.pml,v=>LS(v,800));if(Array.isArray(x.sks))b.sks=LS(x.sks,4,40);if(Array.isArray(x.bsf))b.bsf=LS(x.bsf,3,40);if(TX(x.bft))b.bft=TX(x.bft,60);
 if(Array.isArray(x.ud))b.ud=x.ud.slice(0,6).filter(u=>Array.isArray(u)&&ABIL.includes(u[1])).map(u=>[TX(u[0],40),u[1],u[2]?1:0]);return b}
function cleanDb(x){const o=blankDb();if(!x||typeof x!=='object')return o;const F=(f,lv)=>(Array.isArray(f)?f:[]).slice(0,80).filter(Array.isArray).map(e=>lv?[NN(e[0],1,20,1),TX(e[1],120),TX(e[2],20000)]:[TX(e[0],120),TX(e[1],20000)]),ab=v=>INT_WIS_CHA.includes(v)?v:'Intelligence',sk=v=>LS(v,18).filter(s=>Object.hasOwn(SKILL,s)),ow=(v,z)=>OWNERS.includes(v)?v:z;
 const eq=v=>Object.fromEntries(Object.entries(v&&typeof v==='object'?v:{}).slice(0,4).map(([k,t])=>[k.slice(0,2),TX(t,600)]));
 const one={class:d=>({hd:[6,8,10,12].includes(d.hd)?d.hd:8,pri:TX(d.pri,60),save:LS(d.save,2).filter(a=>ABIL.includes(a)),sk:sk(d.sk),skn:NN(d.skn,0,6,2),wp:TX(d.wp),ar:TX(d.ar),ty:['full','half','third'].includes(d.ty)?d.ty:'none',cl:ow(d.cl,''),ca:ab(d.ca),cn:NN(d.cn,0,10,2),pd:NN(d.pd,-15,15),ml:LS(d.ml,400).filter(Boolean),sl:NN(d.sl,1,20,3),f:F(d.f,1),eq:eq(d.eq)}),
  sub:d=>({cls:typeof d.cls==='string'&&(Object.hasOwn(CL,d.cls)||/^own:./.test(d.cls))?d.cls.slice(0,64):'cleric',f:F(d.f,1),alw:TX(d.alw,4000),...(TX(d.exl).trim()?{exl:TX(d.exl,4000)}:{}),...(d.cast?{cast:1,cl:ow(d.cl,'wizard'),ca:ab(d.ca)}:{})}),
  species:d=>({size:/^Small/.test(d.size)?d.size.slice(0,80):TX(d.size,80)||'Medium',speed:NN(d.speed,0,200,30),f:F(d.f)}),bg:d=>({ab:LS(d.ab,3).filter(a=>ABIL.includes(a)),feat:TX(d.feat,60),sk:sk(d.sk).slice(0,4),tool:TX(d.tool),eq:eq(d.eq),...(TX(d.x,30000).trim()?{x:TX(d.x,30000)}:{}),...(d.fr&&Object.hasOwn(BG,d.n)?{fr:1}:{})}),
  feat:d=>({k:FTK.includes(d.k)?d.k:'General',req:TX(d.req,120),x:TX(d.x,20000),...(LS(d.inc,6).some(a=>ABIL.includes(a))?{inc:LS(d.inc,6).filter(a=>ABIL.includes(a))}:{})}),item:d=>({m:TX(d.m),x:TX(d.x,30000),...(d.hb?{hb:1}:{}),...(d.ac&&['base','plus','shield','light','medium','heavy'].includes(d.ac.t)?{ac:{t:d.ac.t,v:NN(d.ac.v,-9,99,0)}}:{})}),mon:d=>({x:TX(d.x,30000),...(LS(d.s,12).some(Boolean)?{s:LS(d.s,12).filter(Boolean)}:{}),...(TX(d.cl,40).trim()?{cl:TX(d.cl,40).trim()}:{})})};
 for(const k in one)for(const d of(Array.isArray(x[k])?x[k]:[]).slice(0,DBMAX)){const n=TX(d?.n,60).trim();if(n&&!o[k].some(e=>e.n===n))o[k].push({n,...one[k](d),...(TX(d.bk).trim()?{bk:TX(d.bk,90).trim()}:{})})}return o}
// What one character uses of the player's own entries, to go in its file.
function dbFor(c){const b=c.b,o=blankDb();for(const k in o)o[k]=dbm()[k].filter(d=>usesEnt(c,k,{n:d.n,own:1,o:d}));for(const g of o.bg)for(const f of dbm().feat)if(f.n===g.feat&&!o.feat.includes(f))o.feat.push(f);return b||k0(o)?o:blankDb()}
const k0=o=>Object.values(o).some(L=>L.length);
// Entries of a file join the ones here. One of the same name stays as it is here, unless it still has no text and the incoming one does.
function joinDb(x){const D=cleanDb(x),low=s=>s.toLowerCase(),has=d=>!!(d.x||d.f?.length||d.feat);let add=0,same=0,fill=0,book=0;for(const k in D){const E=new Map(entries(k).map(e=>[low(e.n),e]));for(const d of D[k]){if(d.fr){if(!bgFr(d.n)&&d.x){dbm().bg.push(d);fill++}continue}const e=E.get(low(d.n));if(e){const i=dbm()[k].findIndex(q=>low(q.n)===low(d.n)),h=dbm()[k][i];if(h&&k==='bg'&&!h.x&&(d.x||has(d)&&!h.feat&&!h.ab.length)){dbm()[k][i]={...d,...h,...(d.x?{x:d.x}:{}),ab:h.ab.length?h.ab:d.ab,feat:h.feat||d.feat,sk:h.sk.length?h.sk:d.sk,tool:h.tool||d.tool,eq:Object.keys(h.eq||{}).length?h.eq:d.eq,...(h.bk||d.bk?{bk:h.bk||d.bk}:{})};fill++}else if(h&&k!=='bg'&&e.nd&&has(d)){dbm()[k][i]={...d,n:h.n,...(d.bk||h.bk?{bk:d.bk||h.bk}:{})};fill++}else if(h&&d.exl&&!h.exl){h.exl=d.exl;fill++}else if(h&&!h.bk&&d.bk&&noBk({...cleanDb({[k]:[h]})[k][0],n:''})===noBk({...d,n:''})){h.bk=d.bk;book++}else if(!h||noBk(cleanDb({[k]:[h]})[k][0])!==noBk(d)||d.bk&&h.bk!==d.bk)same++}else{dbm()[k].push(d);add++}}}return[book?`<p>${bkSaid(book)}</p>`:'',add?`<p>${ents(add)} added to the database.</p>`:'',fill?`<p>${ents(fill)} without text here got the incoming text.</p>`:'',same?`<p>${ents(same)} already here under the same name, and kept as here.</p>`:''].join('')}
{const f=draw;draw=id=>{const d=mouse();document.body.classList.toggle('mouse',d);document.body.classList.toggle('desk',!!st.chars.length&&deskOf());f(id);if(!d)return;
 for(const r of document.querySelectorAll(`[data-dev=${id}] [data-h]`)){const b=document.createElement('button');b.className='mo';b.type='button';b.textContent='⋯';b.setAttribute('aria-label','More for '+r.dataset.hn);b.setAttribute('aria-haspopup','menu');r.appendChild(b)}}}
fine.addEventListener?.('change',()=>{if(SP.length)draw('m')});
const oneDc=()=>{const o=dcs();return o.length>0&&o.every(g=>g.dc===o[0].dc&&g.atk===o[0].atk)?o[0]:null};
// Hit points, the numbers asked for most, and every slot.
// The top line: the way Home on the left, whose sheet this is on the right, with the numbers worth seeing on every tab.
const HOMEB='<button class="homeb" data-a="menu" aria-label="Home: characters and settings">Home</button>',whoIs=(c,x)=>`<div class="who"><b>${esc(c.name||label(c))}</b>${x?`<small>${esc(x)}</small>`:''}</div>`;
function vVital(c,v){const d=oneDc(),val=(k,l,f=x=>x)=>`<button class="tile" data-a="stat" data-v="${k}"><small>${l}</small><b>${f(statOf(c,k))}${badge(c,k)}</b></button>`,
  dc=d?`<button class="tile" data-a="stat" data-v="sdc"><small>Save DC</small><b>${d.dc}</b></button>`:'',at=d?`<button class="tile" data-a="stat" data-v="satk"><small>Spell atk</small><b>${sg(d.atk)}${badge(c,'satk')}</b></button>`:'',pb=`<button class="tile" data-a="stat" data-v="pb"><small>Prof.</small><b>${sg(profBonus(c))}</b></button>`;
 return`<div class="vt">${vHealth(v)}<div class="tiles">${val('ac','AC')}${dc||((wide==='land'||flat)?pb:'')}${(wide==='land'||flat)?'':at}${val('init','Initiative'.slice(0,(wide==='land'||flat)?4:10),sg)}${val('speed','Speed')}${(wide==='land'||flat)?'':pb}</div></div>${vSlots()}`}
function drawWide(v,el,c,sub){const b=baseOf(v),land=wide==='land',S=v.sub||'stats',key=b==='sheet'?S:b;
 const sh=S=>vSheet({...v,sub:S,ft:null}),none=t=>`<p>${t}</p>`;let L='',R='',cls='';
 if(v.ft!=null){if(typeof v.ft==='string')v.gi=+v.ft.slice(2);else v.fi=v.ft;v.ft=null}
 if(key==='track'){L=pane('w:use',wsNow(v,c)+vPals(v)+vUses({...v,tab:'track',rk:v.tab==='res'?null:v.rk})+vRest()+palAdd(c));R=()=>pane('w:things',vThings(v))}
 else if(key==='spells'||key==='choose'){
  const seen=v.sel&&source(v.sel.c)&&spell(v.sel.n);if(!seen){const A=ready(),r=A.find(x=>x.s.u)||A[0];v.sel=r?{n:r.s.n,c:r.c.id}:null}
  const ch=key==='choose',f=ch?vChooseTop(v):ready().length?spTop(v):'',k='w:'+spKeyOf(v,ch),h=`<div data-spl="1">${ch?vChoose(v):vSpells(v)}</div>`;
  L=land||key==='choose'?pane(k,`<div class="fix">${f}</div>`+h):pane(k,h,f);R=()=>pane('d:'+(v.sel?.n||''),vDetail(v))}
 else if(key==='atk'){L=pane('sh:atk',sh('atk'));R=()=>pane('sh:bonus',sh('bonus'))}
 else if(key==='stats'){L=pane('sh:stats',sh('stats'));R=()=>pane('sh:skills',sh('skills'));cls='wr'}
 // Every tab of the phone is here too: the tab's own page first, and beside it what goes with it.
 else if(key==='skills'||key==='bonus'){L=pane('sh:'+key,sh(key));R=()=>pane('sh:stats',sh('stats'))}
 else if(key==='about'){L=pane('sh:about',sh('about'));R=()=>pane('char',vChar())}
 else if(key==='gear'){const E=c.sh.eq,ok=i=>E[i]&&!isHid('eq:'+idOf(E[i]));if(!ok(v.gi))v.gi=E.findIndex((o,i)=>o.at&&ok(i));if(!ok(v.gi))v.gi=E.findIndex((o,i)=>o.w&&ok(i));if(!ok(v.gi))v.gi=E.findIndex((o,i)=>ok(i));
  const o=E[v.gi];L=pane('sh:gear',sh('gear'));R=()=>pane('w:eq'+v.gi,o?`<h2>${esc(o.n)}</h2>${gearBody(v,o,v.gi)}`:none('Add an item, and its text shows here.'))}
 else if(key==='feat'){const F=c.sh.feat,ok=i=>F[i]&&!isHid('feat:'+idOf(F[i]));if(!ok(v.fi))v.fi=F.findIndex((f,i)=>ok(i));const f=F[v.fi];
  L=pane('sh:feat',sh('feat'));R=()=>pane('w:ft'+v.fi,f?`<h2>${esc(f.n)}</h2>${faLine(c,f)}${f.x?textOf(f.x,featRoll(c,f)):'<p>The sheet has no text for this.</p>'}<div class="act"><button data-a="fedit" data-i="${v.fi}">Edit this feature</button></div>`:none('Add a feature, and its text shows here.'))}
 else if(key==='cond'){const g=REFS.find(g=>g[0]===(v.ci||'')[0]),o=g?.[2][+v.ci.slice(1)];L=pane('w:cond',vRefs(v,refBtn(v)));R=()=>pane('w:cd'+(v.ci||''),o?`<h2>${o[0]}</h2>${o[1]}`:none('Open a group and tap a name, and the rule shows here.'))}
 else if(key==='char'){L=pane('char',vChar());R=()=>pane('sh:about','<h3>About</h3>'+sh('about'))}
 
 // A wide window on a computer has a third pane: what is opened shows there, and until then something that goes with the tab.
 const open=sub&&sub.replace('class="pane"','class="pane sub"'),more={track:'atk',atk:'skills',stats:'bonus',skills:'bonus',bonus:'atk'}[key],three=deskOf()&&innerWidth>=1400&&more,right=three?R()+(open||pane('sh:'+more,sh(more))):open||R();
 const con=c.con.length?`<div class="msg cons"><span>Concentrating${conMax()>1?` ${c.con.length} of ${conMax()}`:''}</span><div>${c.con.map((x,i)=>`<button data-a="drop" data-i="${i}" aria-label="End concentration on ${esc(nmOf(x.n))}"><b>${esc(nmOf(x.n))}</b> <span aria-hidden="true">End</span></button>`).join('')}</div></div>`:'';
 
 el.innerHTML=`<nav aria-label="Tabs">${NAV.flatMap(x=>x[1]).map(([k,t])=>{const s=SUBS.some(x=>x[0]===k);return`<button data-a="tab" data-v="${s?'sheet':k}"${s?` data-s="${k}"`:''} ${key===k?'aria-current="page"':''}>${k==='choose'?pickTab():t}</button>`}).join('')}</nav>
  <section class="vit" aria-label="Vitals"><div class="top">${HOMEB}${whoIs(c,c.name?label(c):'')}</div>${pane('w:vit',vVital(c,v))}</section>
  <div class="work">${con}<div class="main two ${cls}${three?' three':''}">${L}${right}</div>${unsaved?'<div class="msg con" role="alert">Changes are not being saved. Storage on this device is full or blocked.</div>':''}${undo?`<div class="msg und" role="status"><span>${esc(undo.t)}</span>${undo.keep?`<button data-a="keep">Rolled ${undo.keep}: keep slot</button>`:''}<button data-a="undo">Undo</button></div>`:''}</div>`;
 el.querySelectorAll('.pane').forEach(P=>page(v,P,0))}
function page(v,P,by){
 const f=P.querySelector('.flow'),k=P.dataset.p,w=f.clientWidth;if(!w)return;
 if(DEV[v.id].scroll){f.scrollTop=v.pg[k]||0;return}
 f.style.columnWidth=w+'px';
 const n=Math.max(1,Math.round((f.scrollWidth+24)/(w+24))),i=Math.min(n-1,Math.max(0,(v.pg[k]||0)+by));
 v.pg[k]=i;f.scrollLeft=i*(w+24);
 P.querySelector('.pg').innerHTML=n>1?`<button data-a="pg" data-d="-1" ${i?'':'disabled'} aria-label="Previous page">‹ Prev</button><span>${i+1} of ${n}</span><button data-a="pg" data-d="1" ${i<n-1?'':'disabled'} aria-label="Next page">Next ›</button>`:''}
function fit(){if(APP)return;for(const d of document.querySelectorAll('.case')){const id=d.querySelector('.scr').dataset.dev,w=DEV[id].w+DEV[id].frame;d.style.zoom=Math.min(1,(document.documentElement.clientWidth-32)/w)}}
// Item, feat and species spells the player removed since the last import stay removed. Class spells follow the sheet.
function dropRemoved(old,N){
 const gone=new Set();if(!old)return gone;let was={};try{was=JSON.parse(old.imp).prep||{}}catch{}
 const extra=k=>!Object.hasOwn(CLASSES,k),still=new Set([...Object.entries(old.prep).filter(([k])=>extra(k)).flatMap(x=>x[1]),...Object.keys(old.swp||{}).map(k=>k.slice(k.lastIndexOf('|')+1))]);
 for(const k in was)if(extra(k))for(const n of was[k])if(!still.has(n))gone.add(n);
 for(const k in N.prep)if(extra(k))N.prep[k]=N.prep[k].filter(n=>!gone.has(n));
 for(const k of N.classes)if(k.alw)k.alw=k.alw.filter(n=>!gone.has(n));
 return gone}
// A new import brings new numbers. What the player added, changed or deleted here wins over the sheet.
// Uses, limits and hiding are kept by source and spell, so they follow when either gets a new name.
function rekey(c,f){for(const k of['lim','freeUsed','swp'])for(const x of Object.keys(c[k]||{})){const y=f(x);if(y!==x){c[k][y]=c[k][x];delete c[k][x]}}c.hide=c.hide.map(k=>k.startsWith('spell:')?'spell:'+f(k.slice(6)):k)}
function mergeSheet(old,N){
 let was={};try{was=tidy(JSON.parse(old.imp))}catch{}
 const id=x=>x.o||x.n,hid=k=>x=>!old.hid.includes(k+':'+id(x)),q=x=>id(x).toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim(),alike=(x,y)=>q(x)===q(y)||q(x)===q({n:y.n}),stale=[];
 if(old.bags)N.bags=old.bags;if(old.pals)N.pals=old.pals;if(old.ws)N.ws=old.ws;if(old.swp)N.swp=old.swp;for(const f of old.feats)if(f.own&&!N.feats.some(x=>x.id===f.id))N.feats.push(f);for(const m of N.classes){const o=old.classes.find(o=>o.id===m.id);if(o?.ml?.length&&!isOwn(m))m.ml=o.ml}N.mods=old.mods.filter(m=>!m.bl);N.defs=old.defs;N.exb=old.exb;for(const m of N.classes){const o=old.classes.find(o=>o.id===m.id);if(o&&!m.sub){if(o.subn)m.subn=o.subn;if(o.alw?.length)m.alw=o.alw;if(o.later)m.later=o.later;if(o.cast)Object.assign(m,{cast:1,cl:o.cl,ca:o.ca});else if(o.subn&&canCast(m)){delete m.cast;delete m.cl;delete m.ca}}if(o&&m.id==='wizard'){m.bx=o.bx||[];m.book=[...new Set([...(o.book||[]),...(m.book||[]).filter(n=>!m.bx.includes(n))])]}if(o&&!m.sub&&/^(Eldritch|Arcane)/.test(o.sub))m.sub=o.sub;if(o&&isOwn(m)){m.ml=[...new Set([...(o.ml||[]),...(m.ml||[])])];if(o.me)for(const k of['nm','hd','ty','cl','ca','cn','pd','me'])if(o[k]!==undefined)m[k]=o[k]}if(o?.mm&&!m.mm?.length)m.mm=o.mm}N.hid=old.hid;N.moved=old.moved;
 const list=(a,b)=>{const m=a.map(x=>b.find(y=>y.me&&id(y)===id(x))||b.find(y=>y.me&&!a.some(z=>id(z)===id(y))&&alike(x,y))||x);return[...new Set(m),...b.filter(y=>y.me&&!m.includes(y))]};
 // The player's own wording stays. The report names what the sheet has worded differently since the last import.
 for(const x of N.sh.feat){const y=old.sh.feat.find(y=>y.me&&alike(x,y)),w=(was.sh?.feat||[]).find(w=>id(w)===id(x));if(y&&x.x&&(w?w.x!==x.x:y.x!==x.x))stale.push(y.n)}
 for(const x of N.sh.eq)if(old.sh.eq.some(y=>y.us&&id(y)===id(x)))x.us=1;
 const now=new Set(N.sh.feat.map(o=>sameN(o.n)));
 for(const[k,g]of[['atk','atk'],['feat','feat']])N.sh[k]=list(N.sh[k].filter(hid(g)),old.sh[k]);
 // A feat that the newer sheet lists too has its choices in the sheet's numbers. The others are worked in again.
 for(const f of N.sh.feat)if(f.fa?.u){const A=f.fa.A,i=f.fa.u.i;N.mods=N.mods.filter(m=>m.ft!==i);N.defs=N.defs.filter(m=>m.ft!==i);N.sh.feat=N.sh.feat.filter(o=>o.ft!==i);delete f.fa;if(!now.has(sameN(f.o||f.n)))faDo(N,f,A)}
 // An item the player added can turn up on a later sheet under another spelling. It stays one item, the player's.
 const had=new Set([...(was.sh?.eq||[]),...(was.tk?.items||[])].map(id)),mineI=[...old.sh.eq.filter(y=>y.me),...old.tk.items].filter(y=>!had.has(id(y))),sheetI=new Set([...N.sh.eq,...N.tk.items].map(id)),same=[],fresh=[],mineAll=new Set([...old.sh.eq,...old.tk.items].map(id)),taken=new Set();
 for(const x of[...N.sh.eq,...N.tk.items]){const i=id(x),known=had.has(i);let y=mineI.find(y=>id(y)===i);if(!y){if(mineAll.has(i)||old.hid.includes('item:'+i))continue;y=mineI.find(y=>!sheetI.has(id(y))&&!taken.has(y)&&(sameItem(y.n,x.n)||!!y.of&&sameItem(y.of,x.n)));if(!y)continue;taken.add(y);if(!known)same.push([y,x.n]);x.o=id(y)}if(!known)fresh.push(y)}
 // Counts on Track are the player's own. An item stays on whichever list it was moved to.
 const T=N.tk,O=old.tk,on=(L,x)=>L.some(y=>id(y)===id(x));
 const own1=x=>O.own.find(y=>id(y)===id(x))||O.own.find(y=>y.me&&!T.own.some(z=>id(z)===id(y))&&alike(x,y));
 {const M=T.own.filter(hid('own')).map(x=>{const y=own1(x);return y?y.me?y:{...x,used:y.used}:x});T.own=[...M,...O.own.filter(y=>!on(T.own,y)&&!M.includes(y))]}
 // Consumables work like money: a count changed here stays and is offered in the report, one left alone follows the sheet.
 const picks=[],sheetL=[...T.items,...N.sh.eq],wasL=[...(was.tk?.items||[]),...(was.sh?.eq||[])];
 for(const y of[...O.items,...old.sh.eq.filter(y=>y.sc||y.me&&isScroll(y))]){const P=O.items.includes(y)?'item:':'eq:';if(old.hide.includes(P+id(y)))continue;const x=sheetL.find(x=>id(x)===id(y)),w=wasL.find(w=>id(w)===(x?x.n:id(y)))||wasL.find(w=>id(w)===id(y)),parts=[...O.items,...old.sh.eq].reduce((a,z)=>a+(z!==y&&z.of===id(y)&&!z.o?z.q:0),0);if(x?x.q===y.q+parts:!w||!y.q)continue;if(x&&w&&w.q===y.q&&!y.sc)y.q=x.q;else picks.push([P+id(y),y.q,x?Math.max(0,x.q-parts):0,y.n])}
 T.items=[...O.items,...T.items.filter(hid('item')).filter(x=>!on(O.items,x)&&!on(old.sh.eq.filter(y=>y.me),x))];
 N.sh.eq=list(N.sh.eq.filter(hid('item')).filter(x=>!on(O.items,x)),old.sh.eq);for(const x of N.sh.eq){const y=old.sh.eq.find(y=>id(y)===id(x));if(y?.x&&!x.x)x.x=y.x;if(y&&y!==x)for(const k of['w','ra','ac','ak','b'])if(y[k]!==undefined&&!(k==='w'&&x.at&&!y.at))x[k]=y[k]}if(old.sh.acg!==undefined)N.sh.acg=old.sh.acg
 // Money the player changed here stays, and the report offers the sheet's amount where the two differ.
 for(const c of COINS)if(was.sh&&old.sh.coin[c]!==undefined&&old.sh.coin[c]!==was.sh.coin[c]){const a=old.sh.coin[c],b=N.sh.coin[c]||0;if(a!==b)picks.push([c,a,b,COINNAME[c]]);N.sh.coin[c]=a}
 for(const k in ABOUT)if((old.sh.about[k]||'')!==(was.sh?.about[k]||''))N.sh.about[k]=old.sh.about[k];
 // Spell sources: names and settings stay, and so do spells that were moved.
 N.gear=N.gear.filter(hid('gear')).map(g=>{const o=old.gear.find(x=>x.k===g.k);return o?{...g,...(o.me?{n:o.n,uses:o.uses,back:o.back,slots:o.slots,will:o.will,me:1}:{}),ab:o.ab}:g});for(const h of old.hid)if(h.startsWith('gear:'))delete N.prep[h];
 for(const o of N.tk.own)if(o.g){const g=old.gear.find(g=>g.k===o.g),n=N.gear.find(x=>x.k===o.g);if(g?.dc&&n)n.dc=g.dc;if(g&&!n&&!old.hid.includes('gear:'+g.k)){N.gear.push({...g,spells:[...g.spells]});N.prep['gear:'+g.k]=[...(old.prep['gear:'+g.k]||[])]}else if(n)for(const[x]of o.sp||[])if(!n.spells.includes(x)){n.spells.push(x);if((old.prep['gear:'+g?.k]||[]).includes(x))(N.prep['gear:'+n.k]??=[]).push(x)}}
 // A source the player named by hand is the same one if the sheet now names it nearly the same.
 const L=t=>t.toLowerCase().replace(/[^a-z]/g,'');for(const o of old.gear)if(o.me&&!N.gear.some(g=>g.k===o.k)){const a=L(o.k),g=N.gear.find(g=>{const b=L(g.k);return a.length>5&&b.length>5&&(b.startsWith(a)||a.startsWith(b))});if(g){Object.assign(g,{n:o.n,uses:o.uses,back:o.back,slots:o.slots,will:o.will,ab:o.ab,me:1});for(const n in N.moved)if(N.moved[n]===o.k)N.moved[n]=g.k;old.prep['gear:'+g.k]=old.prep['gear:'+o.k];rekey(old,k=>k.startsWith('gear:'+o.k+'|')?'gear:'+g.k+k.slice(5+o.k.length):k)}}
 for(const o of old.gear)if(o.me&&!N.gear.some(g=>g.k===o.k)&&Object.values(old.moved).includes(o.k))N.gear.push({...o,spells:[]});
 for(const[n,k]of Object.entries(old.moved)){const g=N.gear.find(g=>g.k===k);if(!g)continue;let had=false;for(const x in N.prep)if(!Object.hasOwn(CLASSES,x)&&N.prep[x].includes(n)){had=true;if(x!=='gear:'+k)N.prep[x]=N.prep[x].filter(y=>y!==n)}
  if(!had)continue;for(const z of N.gear)if(z!==g)z.spells=z.spells.filter(y=>y!==n);if(!g.spells.includes(n))g.spells.push(n);const p=N.prep['gear:'+k]??=[];if(!p.includes(n)&&(old.prep['gear:'+k]||[]).includes(n))p.push(n)}
 // Spells the player replaced by others.
 for(const[k,n]of Object.entries(old.swp||{})){const at=k.lastIndexOf('|'),id=k.slice(0,at),m=k.slice(at+1),g=N.gear.find(g=>'gear:'+g.k===id),to=L=>[...new Set((L||[]).map(x=>x===m?n:x))];if(!g)continue;g.spells=to(g.spells);N.prep[id]=to(N.prep[id]).filter(x=>x!==n||(old.prep[id]||[]).includes(n))}
 // Spells once kept under a feature of their own can now sit with their class or feat. What was set for them follows.
 {const to={};for(const g of old.gear)if(!N.gear.some(x=>x.k===g.k))for(const n of g.spells){const k=N.classes.find(k=>(k.alw||[]).includes(n)||/^Mystic Arcanum/i.test(g.k)&&(N.prep[k.id]||[]).includes(n))?.id||Object.keys(N.prep).find(x=>x.startsWith('feat:')&&N.prep[x].includes(n));if(k)to['gear:'+g.k+'|'+n]=k+'|'+n}rekey(old,k=>to[k]||k)}
 N.gear=N.gear.filter(g=>g.spells.length);const F='feat:Other feat or trait';if(!(N.prep[F]||[]).length)N.feats=N.feats.filter(f=>'feat:'+f.id!==F);return{same,fresh,picks,stale}}
// What the items the player added bring to the AC that the old sheet stood for. Once the sheet lists them, its own AC may count them already.
function addedAc(old,N,fresh){let P;try{P=tidy(JSON.parse(old.imp))}catch{return 0}P.sh.val.ac=old.sh.val.ac;delete P.sh.acg;P.mods=[];P.defs=[];setGear(P);
 const id=x=>x.o||x.n,ab=old.abil,a=gearAc(P,ab).v,gain=L=>{const c={...P,sh:{...P.sh,eq:P.sh.eq.map(o=>({...o}))}};for(const y of L){const o={...y,at:1};c.sh.eq=c.sh.eq.filter(z=>id(z)!==id(y));c.sh.eq.push(o);wear(c,o)}return Math.max(0,gearAc(c,ab).v-a)};
 const on=old.sh.eq.filter(y=>y.me&&y.w&&y.ac&&N.sh.eq.includes(y));
 return Math.max(gain(fresh.filter(y=>y.ac)),Math.min(gain(on),Math.max(0,gearAc(old,ab).v-old.sh.acg)))}
// A class of the player's own is the same one on a new sheet when it has the same name there.
function sameOwn(old,N){const L=N.classes.filter(isOwn),nm=k=>(k.src||k.nm||'').toLowerCase(),used=new Set(old.classes.filter(isOwn).map(k=>k.id)),to=new Map;
 for(const m of L){const o=old.classes.find(o=>isOwn(o)&&nm(o)===nm(m)&&![...to.values()].includes(o.id));if(o)to.set(m,o.id)}
 for(const m of L)if(!to.has(m)){const id=['custom1','custom2','custom3'].find(x=>!used.has(x))||['custom1','custom2','custom3'].find(x=>![...to.values()].includes(x));used.add(id);to.set(m,id)}
 for(const m of L)classId(N,m.id,'t'+m.id);for(const m of L)classId(N,m.id,to.get(m))}
function addImported(res){
 const own=res.char.own;delete res.char.own;delete res.char.tk.dn;byHand(res.char);
 // The same character again means a level up: replace it, and keep the ability choices made by hand.
 const i=st.chars.findIndex(c=>c.imp&&(c.name===res.name||JSON.parse(c.imp).name===res.name)),old=st.chars[i],N=res.char,day={tk:N.tk,used:N.used,pactUsed:0,arcUsed:{},freeUsed:{},con:null},clean=JSON.stringify(day),full=JSON.stringify({prep:N.prep,gear:N.gear,sh:N.sh,feats:N.feats,mods:[],hid:[],moved:{}});
 if(old)sameOwn(old,N);if(old?.b)res.check.push('The levels, hit points and scores of the PDF took the place of the ones picked in the app. Tap Undo if you wanted to keep those.');
 const taken=dropRemoved(old,N);
 if(old){mark(`${res.name} updated.`);if(old.species.id===N.species.id){N.species.ab=old.species.ab;if(old.species.lin)N.species.lin=old.species.lin}
  let was;try{was=JSON.parse(old.imp).species}catch{}if(old.species.nm&&old.species.nm!==was?.nm)N.species.nm=old.species.nm;
  for(const f of N.feats)if(!f.say)f.ab=old.feats.find(o=>o.id===f.id)?.ab||f.ab;
  const M=mergeSheet(old,N);res.fresh=M.fresh;res.picks=M.picks;if(M.stale.length)res.check.push(`The sheet has new text for ${M.stale.join(', ')}. Your own text was kept.`);if(M.same.length)res.check.push(`Kept as one item, because the sheet only spells it differently: ${M.same.map(([y,n])=>`${y.n} (${n} on the sheet)`).join(', ')}.`);const o=old.tk,t=N.tk;if(curHp(old)<maxHp(old))t.cur=curHp(old);for(const k of['tmp','ok','bad','hd','use','on','mh','rl','insp','notes','ovr','lvl'])if(o[k]!==undefined)t[k]=o[k];
  
  if(old.xs)N.xs=old.xs;for(const k of['used','pactUsed','arcUsed','freeUsed','con','hide'])N[k]=old[k];N.lim={...N.lim,...Object.fromEntries(Object.entries(old.lim).filter(([,o])=>!o.sh))};res.found=res.found.replace('Everything starts full.','Your HP, spent uses, notes and changes were kept.');
  const l=old.classes.find(c=>c.id==='druid'),m=N.classes.find(c=>c.id==='druid');if(l&&m&&m.sub&&l.sub)m.sub=l.sub}
 else undo=null;
 const gone=new Set(Object.keys(N.swp||{}).map(k=>k.slice(k.lastIndexOf('|')+1)).filter(n=>!namesIn(N).has(n))),extra=own.filter(s=>gone.has(s.n));for(const s of extra)own.splice(own.indexOf(s),1);for(const[k,n]of Object.entries(N.swp||{})){const m=k.slice(k.lastIndexOf('|')+1);if(gone.has(m))res.check=res.check.map(x=>x.split(m).join(nmOf(n)))}const mine=res.mine.filter(n=>!taken.has(n)&&!gone.has(n)&&isBlank(res.lib.concat(own).find(s=>s.n===n)||{x:''}));
 if(taken.size)res.check=res.check.filter(x=>!/ brought \d+ spell/.test(x)).concat(`Still left out, as you had them: ${[...taken].join(', ')}.`);
 if(mine.length)res.check.push(`Not in the free rules, so only the basics came across: ${mine.join(', ')}. Open each one and tap “Paste its description”. You only do that once per spell.`);
 if(old)res.check=res.check.filter(x=>!N.classes.some(k=>k.subn&&x.startsWith(`The ${k.id} subclass`)));
 if(old)res.check=res.check.filter(x=>!N.classes.some(k=>isOwn(k)&&k.me&&x.startsWith(k.src+' is not in the free rules')));
 if(old)res.check=res.check.filter(x=>/set up as a class of your own/.test(x)||!/casting with|set to cast with|^Circle of the Land/.test(x));
 setGear(N);
 {for(const y of[...N.tk.own])if(y.it&&!itemBy(N,y.it)){const o=N.sh.eq.find(o=>sameItem(o.n,y.it));if(o)y.it=gearId(o);else if(old&&itemBy(old,y.it)&&!N.tk.items.some(o=>gearId(o)===y.it))dropCharges(N,[y])}
 const was=old?usedIds(old):new Set(),L=N.sh.eq.filter(o=>inUse(o)&&!was.has(gearId(o))&&!N.hid.includes('own:'+o.n)&&trackOn(N,o)===' Its charges are on Track.').map(o=>o.n);if(L.length)res.check.push(`Charges put on Track for ${L.join(', ')}. They come off when you unattune or put the item away.`)}
 // What the new sheet changed is already in its AC. Only the player's own swaps of gear move it.
 if(old&&old.sh.acg!==undefined){const g=gearAc(N,N.abil).v-gearAc(old,old.abil).v,up=(N.sh.val.ac??0)-(old.sh.val.ac??0)-g;N.sh.acg=old.sh.acg+g+Math.max(0,Math.min(up,up>0?addedAc(old,N,res.fresh):0))}
 st.lib=[...res.lib,...own];const c={...N,name:old?.name||N.name,imp:JSON.stringify({...N,...JSON.parse(clean),...JSON.parse(full)})};
 if(APP&&!old)undo=null;if(old)st.chars[i]=c;else st.chars.push(c);st.cur=old?i:st.chars.length-1;fresh1();
 const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
 $('report').innerHTML=`<h2>${esc(res.name)} ${old?'is updated':'is imported'}</h2><p>${esc(res.found)}</p>${res.picks?.length?`<p><b>The sheet has different amounts.</b> Pick the ones to keep.</p>${res.picks.map(([k,a,b,l])=>`<div class="coinp" role="group" aria-label="${esc(l)}"><b>${esc(l)}</b>${[[a,'in the app'],[b,'on the sheet']].map(([n,w],i)=>`<button data-coinp="${esc(k)}" data-v="${n}" aria-pressed="${!i}">${n.toLocaleString('en-US')}<small>${w}</small></button>`).join('')}</div>`).join('')}`:''}${res.check.length?`<p><b>Please check</b></p><ul>${li(res.check)}</ul>`:''}<button id="rep-x">Close</button>`;$('report').hidden=false;all()}
const COINNAME={CP:'Copper',SP:'Silver',EP:'Electrum',GP:'Gold',PP:'Platinum'};
const fresh1=()=>{for(const v of Object.values(V))Object.assign(v,{sel:null,xp:undefined,open:false,scf:null,pg:{},lvl:{},tab:'track',pad:null,pp:null,pc:null,ft:null,cc:0,cls:null,tf:'',tp:'',kf:'',kp:'',kfr:'',kpr:'',kfd:'',kpd:'',bk1:'',mm:null})};
$('pdf').addEventListener('change',async e=>{const f=e.target.files[0],R=$('report');e.target.value='';if(!f||!SP.length)return;
 R.hidden=false;R.innerHTML='<p>Reading the sheet…</p>';
 try{addImported(sheetToCharacter(await readSheet(f),SRDS,tidy,st.lib))}
 catch(x){R.innerHTML=`<p><b>${esc(x.friendly||'This file could not be read as a PDF.')}</b> Nothing was changed.</p><button id="rep-x">Close</button>`}});
// Reaching a new highest level refills what comes back on a level up.
function levelUp(){const c=ch(),n=c&&totalLevel(c);if(c&&n>c.tk.lvl){c.tk.lvl=n;rlClear(c,'level');for(const o of c.tk.own)if(o.back==='level')o.used=0;for(const k in c.freeUsed)if(freeBack(c,k)==='level')delete c.freeUsed[k]}}
function all(){fixBooks();for(const c of st.chars){byHand(c);grow(c);learnAc(c)}
 levelUp();palWatch();palAsk();tempAsk();
 if(APP){draw('m');save();return}
 $('chars').innerHTML=st.chars.map((c,i)=>`<button id="ch-${i}" data-char="${i}" aria-pressed="${i===st.cur}">${esc(c.name?c.name+', '+label(c):label(c))}</button>`).join('');$('drop').hidden=!ch().imp;
 document.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.size===st.size));
 document.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.look===st.look));
 $('devs').className=st.look;for(const id in DEV)$('f-'+id).hidden=st.size!=='both'&&st.size!==DEV[id].size;
 fit();for(const id in DEV)if(!$('f-'+id).hidden)draw(id);save()}

/* actions */
const cyc=(o,x,d)=>o[(o.indexOf(x)+ +d+o.length)%o.length];
const best=c=>INT_WIS_CHA.reduce((a,b)=>c.abil[b]>c.abil[a]?b:a);
const elf=()=>{const c=ch();if(c.species.lin==='High Elf'&&!c.prep.species?.length)c.prep.species=['Prestidigitation']};
// The spells of a shared counter live on the Spells tab under their item. The item's own source is used, or one is made (au).
// Charges follow their item. They show while it is attuned, or equipped if it needs no attunement, and keep their count in between.
const needsAt=o=>(o.ra??needsAttune(o))===1,inUse=o=>needsAt(o)?!!o.at:!!o.w,usedIds=c=>new Set(c.sh.eq.filter(inUse).map(gearId));
const itemsOf=(c,y)=>c.sh.eq.filter(o=>y.it?gearId(o)===y.it:likeName(y.n,o.n));
const offTrack=(c,y)=>{const L=itemsOf(c,y).filter(o=>y.it||needsAt(o));return L.length>0&&!L.some(inUse)};
function putCharges(c,o,f){const q=fillOf(o.n,f),t=c.tk;let y=t.own.find(y=>y.it===gearId(o)||likeName(y.n,o.n));if(!y)t.own.push(y={n:o.n,used:0,f:''});
 Object.assign(y,{max:q.q,f:'',back:q.back,rc:q.rc,sp:f.ch.sp||[],used:Math.min(q.q,y.used||0),me:1,it:gearId(o)});linkCharges(c,y,q.dc);c.hid=c.hid.filter(h=>h!=='own:'+idOf(y));return y}
// Charges that an item's own text tells of: how many, what comes back at dawn, and what its spells use.
function chText(t){t=String(t||'').replace(/\s+/g,' ').replace(/[’‘]/g,"'");const m=/\b(?:has|have|holds?|with|contains?) (\d{1,2}) charges\b/i.exec(t);if(!m||+m[1]>50)return null;const g=/regains? (all|\d+d\d+(?: ?\+ ?\d+)?|\d+)(?: of its| of the)?(?: expended| spent| used)? ?charges?/i.exec(t)||/regains? (all) (?:of )?(?:its )?(?:expended |spent )?charges/i.exec(t),S=new Map(),put=(n,a,b)=>{const w=n.trim().split(' ');for(let i=Math.max(0,w.length-6);i<w.length;i++){const s=findSpell(w.slice(i).join(' '),[...st.lib,...SRDS]);if(s&&sameN(dn(s))===sameN(w.slice(i).join(' '))){if(!S.has(s.n))S.set(s.n,[s.n,+a,+(b||a)]);return}}};
 for(const k of t.matchAll(/([A-Za-z][A-Za-z'\/ -]{2,60}?) \((?:costs? )?(\d)(?:[–-](\d))? charges?/g))put(k[1],k[2],k[3]);for(const k of t.matchAll(/(?:expend|use|spend) (\d|one) (?:or more )?(?:of (?:its|the)(?: \w+'s)? )?charges? to cast (?:the )?([A-Za-z][A-Za-z'\/ -]{2,40}?)(?= (?:spell|from|on|at|as|without|\()|[,.;(])/gi))put(k[2],k[1]==='one'?1:k[1]);
 const L=[...S.values()].filter(e=>e[1]<=+m[1]&&e[2]<=+m[1]),d=/\b(?:spell )?save (?:DC|DC of) (\d\d)\b|\bsave DC of (\d\d)|\(save DC (\d\d)/i.exec(t);return{x:/dawn|dusk|midnight|daily/i.test(t)?'dawn':'',ch:{max:+m[1],rc:g?g[1].toLowerCase().replace(/ ?\+ ?/,' + '):'',...(L.length?{sp:L}:{}),...(d?{dc:+(d[1]||d[2]||d[3])}:{})}}}
const noCh=n=>/^figurines? of wondrous power/i.test(n)&&!/goat/i.test(n),itemCh=o=>{const f=srdItem(o.n);if(f?.ch)return noCh(o.n)?null:f;const mine=APP&&(o.x||dbm().item.find(i=>sameN(i.n)===sameN(o.n))?.x);return mine&&chText(mine)||f};
// An item that came into use brings its charges. Ones the player set up are left as they are.
function trackOn(c,o){const y=c.tk.own.find(y=>itemsOf(c,y).includes(o)),f=itemCh(o);
 if(y&&(y.me||y.sp?.length||!f?.ch?.sp)){if(f?.ch)y.it??=gearId(o);return` ${y.n}: ${chargesLeft(c,y)} of ${ownMax(c,y)} on Track.`}
 if(!f?.ch||f.v)return'';putCharges(c,o,f);return' Its charges are on Track.'}
const trackOff=(c,o)=>c.tk.own.some(y=>itemsOf(c,y).includes(o)&&offTrack(c,y))?` Its charges are off Track until you ${needsAt(o)?'attune to':'equip'} it again.`:'';
const trackNew=(c,was)=>c.sh.eq.filter(o=>inUse(o)&&!was.has(gearId(o))).map(o=>trackOn(c,o)).join('');
// What goes when an item is deleted, unless another item still has it.
const chargesWith=(c,o)=>c.tk.own.filter(y=>{const L=itemsOf(c,y);return L.includes(o)&&L.length===1});
function dropCharges(c,L){for(const y of L){unlink(c,y);c.tk.own=c.tk.own.filter(x=>x!==y);c.hide=c.hide.filter(k=>k!=='own:'+idOf(y));c.hid.push('own:'+idOf(y))}}
const goesToo=o=>chargesWith(ch(),o).length?'Its charges on Track go with it. ':'';
function unlink(c,o){const g=c.gear.find(g=>g.k===o.g);delete o.g;if(g?.au){c.gear=c.gear.filter(x=>x!==g);delete c.prep['gear:'+g.k]}}
function linkCharges(c,o,dc){if(!o.sp?.length){unlink(c,o);return}
 let g=c.gear.find(g=>g.k===o.g)||c.gear.find(g=>likeName(g.k,o.n)||likeName(g.n,o.n));
 if(!g){const k=c.classes.find(k=>castAs(k).prep);c.gear.push(g={k:o.n,n:o.n,ab:k?castAs(k).ab:best(c),slots:0,uses:0,back:'long',spells:[],me:1,au:1});c.hid=c.hid.filter(h=>h!=='gear:'+g.k)}
 if(dc)g.dc=dc;if(g.au)g.n=o.n;o.g=g.k;const id='gear:'+g.k,P=c.prep[id]??=[],N=o.sp.map(e=>e[0]);if(g.au){g.spells=g.spells.filter(n=>N.includes(n));c.prep[id]=P.filter(n=>N.includes(n))}
 for(const n of N)if(!g.spells.includes(n)){g.spells.push(n);if(!c.prep[id].includes(n))c.prep[id].push(n)}}
// Spends charges on one spell, from Track or from the spell's own page.
function spend(v,{o,e},k){const c=ch(),s=spell(e[0]),left=chargesLeft(c,o)-k;if(left<0)return;const l=s?.l?chargeLv(e,s,k):0;
 mark(`${nmOf(e[0])} cast${l?` at level ${l}`:''} for ${charges(k)}. ${o.n} has ${left} left.${k&&!left&&/last charge/.test(srdItem(o.n)?.x||'')?' That was the last one, so roll a d20: see its text for what happens.':''}`);
 o.used=(o.used||0)+k;if(s)running(s,l||s.l,v.drop)}
// A scroll carries the name of its spell, so it follows a new one.
function scRename(n,a,b){if(a!==b)for(const c of st.chars)for(const[L,K]of[[c.tk.items,'item'],[c.sh.eq,'eq']])for(const o of L)if(o.sc===n&&o.n.startsWith('Spell Scroll: '+a)){const id=idOf(o);if(!o.o&&!o.of)o.of=o.n;o.n=o.n.replace(a,()=>b);c.hide=c.hide.map(k=>k===K+':'+id?K+':'+idOf(o):k)}}
const mark=t=>{undo={t,was:JSON.stringify({chars:st.chars,lib:st.lib,db:st.db||null})}};
// A cast that lasts is either the one being concentrated on or joins the active list.
const conMax=()=>st.conMax||3;
// Casting the same spell again replaces it. With no room left, the one picked on the spell's page ends.
// Says the new AC when an action changed it.
const acSay=a=>{const n=statOf(ch(),'ac');if(undo&&n!==a)undo.t+=` AC is now ${n}.`};
// Temporary HP that a spell gives: how much at this level, and whether it is for the caster. Spells that share it out, copy it from a beast or give it only sometimes are left to the player.
function tempOf(s,k){const T=String(s.x||'').replace(/<[^>]*>/g,' '),S=(T.match(/[^.]*\btemporary hit points\b[^.]*/gi)||[]).find(t=>/\b(?:gains?|have|has|grants?|gives?)\b/i.test(t));if(!S||/divide|equal to the/i.test(S)||/^\s*(?:if|when a|whenever|each time)\b/i.test(S))return;
 const m=palCaster(s.n).m,r=lines(s,k,m).find(l=>/^temporary/i.test(l[0])),by=/equal to your spellcasting ability modifier/i.test(S)&&!r,n=r?r[1]:by?String(Math.max(0,m)):(/\b(\d+) temporary hit points/i.exec(S)||[])[1];if(!n||!/^\d+(?:d\d+(?: [+\u2212-] \d+)?)?$/.test(n))return;
 return{n:s.n,a:n,me:/\byou gain\b/i.test(S)||/^self\b/i.test(s.r),each:/start of each of (?:its|their|your) turns/i.test(S)}}
let temp=null;
const giveTemp=n=>{const t=ch().tk,a=t.tmp;t.tmp=Math.max(a,n);return a>n?` You keep the higher ${a} temporary HP.`:` ${n} temporary HP.`};
function tempAsk(){if(!temp||!$('report').hidden||yes)return;const o=temp,R=/d/.test(o.a)?rollOfText(o.a):null,wide=R&&R.hi-R.lo>29;
 $('report').innerHTML=`<div role="alertdialog" aria-label="${esc(o.n)}"><h2>${R?`Roll ${esc(o.a)}`:`Is ${esc(o.n)} on you?`}</h2><p>${R?wide?`For the temporary HP. Then enter the result with “Temp HP”.`:`Tap the result to add that many temporary HP${o.me?'':', if the spell is on you'}.`:`It gives ${o.a} temporary HP${o.each?' at the start of each turn. This adds them once':''}.`}</p>${R?wide?'':`<div class="tmpr">${Array.from({length:R.hi-R.lo+1},(_,i)=>`<button data-tmp="${R.lo+i}">${R.lo+i}</button>`).join('')}</div>`:`<button class="sgo" data-tmp="${o.a}">Yes, add ${o.a}</button>`}<button id="rep-x">${R&&!wide&&o.me?'Not now':wide?'Close':'No, on someone else'}</button></div>`;$('report').hidden=false;$('report').querySelector('button').focus({preventScroll:true})}
function tempIn(n){temp=null;$('report').hidden=true;if(undo)undo.t+=giveTemp(n);else giveTemp(n);all()}
// A spell that lasts only as long as its temporary HP ends with them.
function tempGone(c){const E=x=>/ends (?:early )?if you have no temporary hit points/i.test(String(spell(x.n)?.x||'').replace(/<[^>]*>/g,'')),G=[...c.con,...c.tk.on].filter(E).map(x=>nmOf(x.n));if(!G.length)return'';c.con=c.con.filter(x=>!E(x));c.tk.on=c.tk.on.filter(x=>!E(x));return` No temporary HP left, so ${G.join(' and ')} ended.`}
const running=(s,k,drop)=>{const a=statOf(ch(),'ac');run1(s,k,drop);acSay(a);if(!APP)return;temp=null;const h=tempOf(s,k);if(h){if(h.me&&!/d/.test(h.a))undo.t+=giveTemp(+h.a);else temp=h}const o=palsOfSpell(s.n);if(pickOf(s.n)||o?.v)summon={n:s.n,l:k};else if(o)palSummon(s.n,k)};
const run1=(s,k,drop)=>{const c=ch(),on=c.tk.on;if(hpSpell(s.n,k))return;if(needsConc(s,k)){c.con=c.con.filter(x=>x.n!==s.n);while(c.con.length>=conMax()){const i=c.con.findIndex(x=>x.n===drop);c.con.splice(Math.max(0,i),1)}c.con.push({n:s.n,lv:k})}else if(!/^inst/i.test(s.d)&&!on.some(o=>o.n===s.n))on.push({n:s.n,d:s.d})};
const edit=(v,d)=>{v.ret=v.tab;if(v.tab!=='stat')v.from=v.tab;v.draft=d;v.err='';v.pg.edit=0;v.tab='edit'};
const slotOf=(c,d)=>d.t==='own'?[c.tk.own[d.k],'used']:d.t==='free'?[c.freeUsed,d.k]:[c.tk[d.t],d.k];
// Puts a spell that was read into the form to check. Returns what is wrong, if anything.
function takeRead(v,q){
 const d=q.draft,same=n=>findSpell(n,st.lib);d.oc=otherIn(q.tail);if(d.oc.length)q.note=q.note.filter(x=>!/^No class/.test(x));const was=v.pfor?spell(v.pfor):d.n&&same(d.n),no=r=>q.note=q.note.filter(x=>!r.test(x));
 if(!v.pfor&&d.n&&findSpell(d.n,SP))return`${findSpell(d.n,SP).n} is already in the free rules, with its full text. To change it, open it and tap “Edit this spell”.`;
 if(v.pfor&&d.n&&same(d.n)!==was)return`This text is for ${d.n}, not ${nmOf(v.pfor)}.`;
 if(was){d.old=was.n;d.n=dn(was);d.c=[...new Set([...was.c,...d.c])];d.oc=[...new Set([...(was.oc||[]),...d.oc])];d.sb||=was.sb||'';d.bk||=was.bk||'';if(d.c.length)no(/^No class/);if(q.note.some(x=>/^The level was/.test(x))){d.l=was.l;no(/^The level was/)}for(const k of['t','r','d','k'])d[k]||=was[k];if(was.con&&!d.con){d.con=1;no(/^Check Conc/)}
  if(!isBlank(was))q.note.unshift(`This replaces the ${dn(was)} you already have.`)}
 if(!d.n)q.note.unshift('The name was not found, so type it in.');
 rowsIn(d,d.rows);v.draft=d;v.read=q.note;v.err='';v.pg.add=0;v.tab='add'}
// Spells added from the menu: Cancel goes back there, and what was open before does not matter.
const viaMenu=v=>{v.am=/^(menu|db|dbadd)$/.test(v.tab)?1:0;if(v.am)v.open=false};
const blankSel=v=>v.tab==='db'?v.dk==='spell'&&v.de&&noText(spell(v.de)||{own:0})?v.de:'':v.open&&v.sel&&isBlank(spell(v.sel.n)||{x:''})?v.sel.n:'';
const nextRead=v=>{v.pfor='';v.err='';v.read=null;const q=v.queue?.shift();if(q){takeRead(v,q);return true}if(!v.scf&&v.am)return toDb(v);v.tab=v.scf?'scp':'choose'};
let shots=0;
// Pictures of one item: the text goes into the editor to check.
async function readItem(v,files){
 const R=$('report'),me=++shots,on=()=>me===shots,d=v.draft,pages=[];
 R.innerHTML='<p id="rep-t" style="font-weight:700">Getting the text reader. The first time, this is a 7 MB download.</p><p>Your pictures are read on this device. They are not sent anywhere.</p><button id="rep-x">Cancel</button>';R.hidden=false;
 try{const w=await SHOT.reader();if(!on())return;
  for(let i=0;i<files.length;i++){$('rep-t').textContent=files.length>1?`Reading picture ${i+1} of ${files.length}…`:'Reading the picture…';const r=await SHOT.shotWords(w,files[i]);if(!on())return;pages.push(SHOT.lines(r.words,r.H))}
  const r=SHOT.itemText(pages);if(v.tab!=='edit'||v.draft!==d)return void(R.hidden=true);
  if(!r.x)return say('No text was found','<p>Nothing was changed. You can still type it in.</p>');
  const had=String(d.x||'').trim();d.x=r.x;if(!String(d.n||'').trim())d.n=r.n;draw(v.id);
  const L=[];if(r.gap)L.push('Two pictures did not share a line of text, so check for a gap.');if(had)L.push('This took the place of the text that was there. Tap Cancel to keep the old text.');
  say('Check the text, then save',L.map(x=>`<p>${x}</p>`).join('')+moreHint())}
 catch(x){if(on())say(x?.friendly||(navigator.onLine===false?'The text reader needs a connection the first time.':'The pictures could not be read.'),'<p>Nothing was changed.</p>')}
 finally{if(on())SHOT.stop()}}
// Pictures of a stat block. Everything that was found goes into the form, to check before saving.
async function readPal(v,files){
 const R=$('report'),me=++shots,on=()=>me===shots,d=v.draft,pages=[];
 R.innerHTML='<p id="rep-t" style="font-weight:700">Getting the text reader. The first time, this is a 7 MB download.</p><p>Your pictures are read on this device. They are not sent anywhere.</p><button id="rep-x">Cancel</button>';R.hidden=false;
 try{const w=await SHOT.reader();if(!on())return;
  for(let i=0;i<files.length;i++){$('rep-t').textContent=files.length>1?`Reading picture ${i+1} of ${files.length}…`:'Reading the picture…';pages.push(await SHOT.shotWords(w,files[i]));if(!on())return}
  if(v.tab!=='edit'||v.draft!==d)return void(R.hidden=true);
  const q=SHOT.palText(pages),miss=[['n','name'],['ac','AC'],['hp','hit points'],['sp','speed']].filter(([k])=>!q[k]).map(x=>x[1]);
  if(!q.x&&!q.hp)return say('No stat block was found','<p>Nothing was changed. You can still type it in.</p>');
  const had=String(d.x||'').trim();for(const k of['n','m','ac','hp','sp','ini','x'])if(q[k]&&!(k==='n'&&String(d.n||'').trim()))d[k]=q[k];v.err='';draw(v.id);
  say('Check the numbers, then save',(miss.length?`<p>Not found: ${miss.join(', ')}.</p>`:'')+(had?'<p>This took the place of the text that was there. Tap Cancel to keep the old text.</p>':'')+moreHint())}
 catch(x){if(on())say(x?.friendly||(navigator.onLine===false?'The text reader needs a connection the first time.':'The pictures could not be read.'),'<p>Nothing was changed.</p>')}
 finally{if(on())SHOT.stop()}}
// Pictures of a subclass from a book: what was found goes on one page to check.
async function readSub(v,files){
 const R=$('report'),me=++shots,on=()=>me===shots,d=v.draft,pages=[];
 R.innerHTML='<p id="rep-t" style="font-weight:700">Getting the text reader. The first time, this is a 7 MB download.</p><p>Your pictures are read on this device. They are not sent anywhere.</p><button id="rep-x">Cancel</button>';R.hidden=false;
 try{const w=await SHOT.reader();if(!on())return;
  for(let i=0;i<files.length;i++){const t=files.length>1?`Reading picture ${i+1} of ${files.length}`:'Reading the picture';$('rep-t').textContent=t+'…';SHOT.tell(m=>{if(on()&&m.status==='recognizing text')$('rep-t').textContent=`${t}, ${Math.round(m.progress*100)}%`});pages.push(await SHOT.shotWords(w,files[i]));if(!on())return}
  if(v.tab!=='edit'||v.draft!==d)return void(R.hidden=true);
  const q=SHOT.subText(pages);if(!q.feats.length)return say('No features were found','<p>Nothing was changed. Each feature needs a heading with its level, such as “Level 3: Its Name”. You can also add features one at a time on the Features tab.</p>');
  v.draft=scanDraft(d,q);v.err='';v.pg.edit=0;draw(v.id);R.hidden=true}
 catch(x){if(on())say(x?.friendly||(navigator.onLine===false?'The text reader needs a connection the first time.':'The pictures could not be read.'),'<p>Nothing was changed.</p>')}
 finally{if(on())SHOT.stop()}}
const featOf=(c,n)=>c.sh.feat.find(f=>ltr(f.n)===ltr(n))||c.sh.feat.find(f=>SHOT.alike(f.n,n,.1));
// The counter that already stands for a feature: the one with its name, or the one its text on the sheet explains.
const countOf=(c,f,n)=>c.tk.own.find(o=>ltr(o.n)===ltr(n))||f&&c.tk.own.find(o=>c.sh.feat[descOf(c,'own',o)?.i]===f||o.n.length>5&&new RegExp('(^|\\n)\\W*'+o.n.replace(/[^A-Za-z ]/g,'.')+': \\d+ / ','i').test(f.x))||null;
function scanDraft(d,q){const c=ch(),k=c.classes[d.i],all=[...st.lib,...SP],fix=n=>(findSpell(n,all)||all.find(s=>SHOT.alike(s.n,n,.12)))?.n||n,D={kind:'scan',i:d.i,id:d.id,lv:k.lv,n:q.n||d.n,cls:q.cls&&q.cls!==k.id?q.cls:'',F:[]};
 const S=q.spells.flatMap(([l,L])=>L.map(n=>[l,fix(n)]));D.x=[...new Set([...String(d.x||'').split('\n').map(x=>x.trim()).filter(Boolean),...S.filter(e=>e[0]<=k.lv).map(e=>e[1])])].join('\n');D.later=S.filter(e=>e[0]>k.lv);
 q.feats.forEach((f,i)=>{const was=featOf(c,f.n),y=countOf(c,was,f.n),u=SHOT.usesIn(f.x);D.F.push({lv:f.lv,has:!!was,y:y?`${y.n}, ${ownMax(c,y)}, ${back(y.back)}`:''});D['on'+i]='1';D['n'+i]=was?.n||f.n;D['x'+i]=f.x;D['q'+i]=u?.q||(y?String(y.f||y.max):'');D['b'+i]=u?.back||y?.back||'long'});
 return D}
const vScan=(d,h)=>h('Check this subclass')+`<p>Read from a picture. Check the numbers and names against the page. Nothing is saved yet.</p>${d.cls?`<p class="bad">The page says ${cap(d.cls)}, but this is your ${d.id}’s subclass.</p>`:''}`+field(d,'n','Name of the subclass')+
 `<label>Spells it always prepares, one per line<textarea data-f="x" rows="${Math.max(3,Math.min(12,d.x.split('\n').length+1))}">${esc(d.x)}</textarea></label>${d.later.length?`<p><small>Added by themselves when you reach the level: ${esc(d.later.map(e=>`${e[1]} (${e[0]})`).join(', '))}.</small></p>`:''}`+
 d.F.map((f,i)=>`<h3>Level ${f.lv}: ${esc(d['n'+i])}</h3>${segs('on'+i,[['1',f.has?'Replace what you have':'Add it'],['0',f.has?'Keep what you have':'Leave it out']],d)}${d['on'+i]==='1'?`${f.lv>d.lv?`<p><small>You get this at level ${f.lv}. It is added then.</small></p>`:''}${field(d,'n'+i,'Name')}<label>What it does<textarea data-f="x${i}" rows="7">${esc(d['x'+i])}</textarea></label>${field(d,'q'+i,'Uses to track, or empty for none','autocapitalize="off" autocomplete="off"')}${f.y?`<p><small>On Track now: ${esc(f.y)}.</small></p>`:''}${String(d['q'+i]).trim()?`<div class="cap">Comes back on</div>${segs('b'+i,BACKSEG,d)}`:''}`:''}`).join('')+
 '<p><small>What you save here is yours. A new import from D&amp;D Beyond does not change it.</small></p>';
// Puts one feature on the Features tab, and its uses on Track. The sheet's names are remembered, so an import knows them.
function putFeat(c,f){const F=c.sh.feat,was=featOf(c,f.n),y=countOf(c,was,f.n);
 if(was){const o=was.o||was.n;Object.assign(was,{n:f.n,x:f.x,me:1});if(o!==f.n)was.o=o;else delete was.o}else F.push({n:f.n,x:f.x,g:f.g||'Added by you',me:1});
 c.hid=c.hid.filter(h=>h!=='feat:'+f.n&&(!f.q||h!=='own:'+f.n));if(!f.q)return;
 const m=Math.max(1,usesOf(f.q,c)??1),v={n:f.n,max:m,f:/^\d+$/.test(f.q)||usesOf(f.q,c)<1?'':f.q,back:f.b,me:1};
 if(y){const o=y.o||y.n;Object.assign(y,v,{used:Math.min(m,y.used||0)});if(o!==f.n)y.o=o;else delete y.o}else c.tk.own.push({...v,used:0})}
// What a subclass gives at a higher level waits on the class until then.
function grow(c){for(const k of c.classes){const L=(k.later||[]).filter(e=>e.lv<=k.lv);if(!L.length)continue;k.later=k.later.filter(e=>e.lv>k.lv);if(!k.later.length)delete k.later;for(const e of L)if(e.s){if(!(k.alw??=[]).includes(e.s))k.alw.push(e.s)}else putFeat(c,e)}}
// The end of a name that was cut off, when the description has the same words: "Insect Plag…" and "the insect plague".
function restOf(n,x){const s=String(x||'').replace(/<[^>]*>/g,' ').replace(/’/g,"'"),m=/^(.*?)([A-Za-z']{5,}) (?:[a-z] )?([A-Za-z']*)\W*$/.exec(n);
 if(m?.[3]){const A=new Set([...s.matchAll(new RegExp('\\b'+m[2]+' ('+m[3]+"[a-z']*)",'gi'))].map(a=>a[1].toLowerCase()));if(A.size===1)return m[1]+m[2]+' '+up1([...A][0])}
 // Else the cut word alone, when enough of it is left and the text has just one word, or its plural, that starts that way.
 const w=/^(.* )?([A-Za-z]{4,})\W*$/.exec(n),B=w?[...new Set([...s.matchAll(new RegExp('\\b'+w[2]+'[a-z]*','gi'))].map(a=>a[0].toLowerCase()))]:[];return B.length&&new Set(B.map(b=>b.replace(/s$/,''))).size===1?(w[1]||'')+up1(B[0]):''}
async function readShots(v,files){
 const R=$('report'),me=++shots,on=()=>me===shots,say1=t=>{if(on()){$('rep-t').textContent=t}},no=[],pages=[];
 R.innerHTML='<p id="rep-t" style="font-weight:700">Getting the text reader. The first time, this is a 7 MB download.</p><p>Your pictures are read on this device. They are not sent anywhere.</p><button id="rep-x">Cancel</button>';R.hidden=false;
 try{
  const w=await SHOT.reader();if(!on())return;
  for(let i=0;i<files.length;i++){const t=files.length>1?`Reading picture ${i+1} of ${files.length}`:'Reading the picture';say1(t+'…');SHOT.tell(m=>{if(m.status==='recognizing text')say1(`${t}, ${Math.round(m.progress*100)}%`)});
   const P=await SHOT.spellPage(w,files[i]);if(!on())return;pages.push(P)}
  const want=v.pfor,known=[...st.lib,...SP].flatMap(s=>s.nm?[s.nm,s.n]:[s.n]),{lost,spells}=SHOT.shotSpells(pages,known,n=>(findSpell(n,st.lib)||findSpell(n,SP))?.l),good=[],c=chooseState(v).c;v.pfor='';
  for(const s of spells){const q=s.q,name=s.name||'A spell';
   if(q.err){no.push(`${name} could not be read. Try a picture that shows its name, level and casting time.`);continue}
   const cut=/…$/.test(q.draft.n||''),stem=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');if(want&&(!q.draft.n||cut&&stem(want).startsWith(stem(q.draft.n))))q.draft.n=want;else if(cut){const e=restOf(q.draft.n,q.draft.x);if(e)q.draft.n=e;q.note.unshift(e?'D&D Beyond cut the name off in this picture. Its end was taken from the description, so check it.':'D&D Beyond cut the name off in this picture. Type the rest of it.')}
   const f=q.draft.n&&findSpell(q.draft.n,SP);if(f&&v.scf){giveScroll(v,f.n);no.push(`${f.n} is on the scroll, with the text from the free rules.`);continue}if(f){no.push(`${f.n} is already in the app, with its full text. To change it, open it and tap “Edit this spell”.`);continue}
   const old=q.draft.n&&findSpell(q.draft.n,st.lib);
   q.draft.oc=otherIn(q.tail);if(v.scf||q.draft.oc.length)q.note=q.note.filter(x=>!/^No class/.test(x));else if(!q.draft.c.length&&!old?.c.length&&c&&!c.ex){q.draft.c=listId(c)?[listId(c)]:[];q.note=q.note.map(x=>/^No class/.test(x)?`No class was found, so it is set to ${nameOf(c)}.`:x)}
   good.push(q)}
  for(const i of lost)no.push(`${files.length>1?`Picture ${i+1} does`:'This picture does'} not look like a spell. The top of the spell, with its name and casting time, has to be in one of the pictures.`);
  const G=good.length;v.queue=good;if(G)nextRead(v);all();
  if(no.length)say(G?`${G} spell${G>1?'s':''} ready to check`:'Nothing to add',`<ul>${no.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`);else R.hidden=true}
 catch(x){if(on())say(x?.friendly||(navigator.onLine===false?'The text reader needs a connection the first time.':'The pictures could not be read.'),'<p>Nothing was changed. You can still paste the text or type it in.</p>')}
 finally{if(on())SHOT.stop()}}
const pass={upgo(){takeNew?.()},rnotes(v){v.rn=!v.rn;v.rna=0;v.rv=v.rn?[NOTES[0][0]]:[]},rnote(v,d){const n=+d.k,o=v.rv||[];v.rv=o.includes(n)?o.filter(x=>x!==n):[...o,n]},rnall(v){v.rna=1},checkup(v){const say=t=>{newer=t;if(v.tab==='set')draw(v.id)};newer='Looking for a new version…';(checkNew?checkNew():Promise.resolve('Updates are not available here.')).then(say)},res(v,d){v.rk=null;v.rs={t:d.t,k:d.t==='own'||d.t==='item'?+d.k:d.k};v.tab='res';v.pg['res'+d.t+d.k]=0},rlask(v,d){const k=d.k+'|'+d.i;v.rk=v.rk===k?null:k},cnd(v,d){v.ci=d.i},rfold(v,d){const f=v.rf||'';v.rf=f.includes(d.k)?f.replace(d.k,''):f+d.k},hidden(v){v.from=v.tab;v.pg.hidden=0;v.tab='hidden'},cdrop(v,d){v.drop=d.v},menu(v){v.scf=null;v.tab='menu';v.pg.menu=0},pad(v,d){v.pad={k:d.v,n:''}},key(v,d){v.pad.n=String(+(v.pad.n+d.v)).slice(0,3)},padx(v){v.pad=null},padb(v){v.pad.n=v.pad.n.slice(0,-1)},
 cset(v,d){const D=v.draft,was=D[d.k];D[d.k]=d.v;if(d.k==='at'&&d.v==='1')D.w='1';
  if(d.k==='act'&&d.v!==was){if(d.v){const g=armorOf(D.n||'');D.acv=g?.t===d.v?g.v:{light:11,medium:14,heavy:18,shield:2,base:15,plus:1}[d.v]}
   // Another suit is already on: this one is a spare until the player says otherwise.
   const o=ch().sh.eq[D.k],busy=/light|medium|heavy/.test(d.v)&&ch().sh.eq.some(x=>x!==o&&x.w&&isArmor(x))||d.v==='shield'&&ch().sh.eq.some(x=>x!==o&&x.w&&x.ac?.t==='shield');if(busy)D.inc='0';else if(d.v&&D.inc==='1')D.w='1'}},kstep(v,d){const D=v.draft,n=D[d.k]+ +d.d;if(d.k==='cn'?n>=0&&n<=10:n>=-15&&n<=15&&OWNPREP[D.ty][D.lv-1]+n>=1)D[d.k]=n},vstep(v,d){v.draft.q=(+v.draft.q||0)+ +d.d},mto(v,d){const a=v.draft.to,i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1)},
 srd(v){v.srd={s:'',t:[],n:null};v.pg.srd=0;v.tab='srd'},srdt2(v){v.srd={s:'',t:['potion','scroll'],n:null,to:'item',trk:1};v.pg.srd=0;v.tab='srd'},
 srdt(v,d){const t=v.srd.t;v.srd.t=!d.v?[]:t.includes(d.v)?t.filter(x=>x!==d.v):[...t,d.v];v.pg.srd=0},
 srdp(v,d){const q=v.srd;v.srd={s:q.s,t:q.t,r:q.r,bk:q.bk,max:q.max,...(q.trk?{trk:1,to:"item"}:{}),n:q.n===d.n?null:d.n}},
 srdmore(v){v.srd.max=(v.srd.max||80)+200},
 srdv(v,d){v.srd[d.k]=d.v},
 scopen(v,d){v.scr={K:d.t,i:+d.i};v.pg.scroll=0;v.tab='scroll'},
 scp(v,d){openScp(v,d.t,d.t==='free'?d.i:+d.i,v.tab)},scs(v,d){v.scq.n=v.scq.n===d.n?null:d.n;v.scq.all=''},sca(v,d){v.scq.all=d.v},scl(v,d){v.scq.l=d.v===''||v.scq.l===+d.v?null:+d.v;v.pg.scp=0},
 scedit(v,d){(d.t==='item'?pass.redit:pass.eedit)(v,{t:'item',k:d.i,i:d.i});v.ret='track'},
 cfill(v,d){const f=itemCh(ch().sh.eq.find(o=>o.n===d.n)||{n:d.n});if(f?.ch)Object.assign(v.draft,fillOf(d.n,f))},
 plopen(v){viaMenu(v);const c=casters()[0],k=c&&listId(c),L=listKinds();v.pl={cls:v.pl?.cls&&L.includes(v.pl.cls)?v.pl.cls:L.includes(k)?k:L[0]};v.draft={raw:''};v.err='';v.pg.plist=0;v.tab='plist'},
 plcls(v,d){v.pl.cls=d.v},plback(v){v.pl.F=null},pltick(v,d){const o=v.pl.off,i=o.indexOf(d.v);i<0?o.push(d.v):o.splice(i,1)},plall(v,d){v.pl.off=d.v?[]:v.pl.F.map(q=>q.n)},
 plread(v){const L=readList(v.draft.raw);if(!L.length)return v.err='No spells were found in this text. Copy the whole page with the list of spells, not only the names.';v.err='';v.pl.L=L;findMissing(v);v.pg.plist2=0},
 // A spell read from the Attacks tab, without leaving that tab.
 spv(v,d){if(v.tab!=='spv')v.spf=baseOf(v);v.sel={n:d.n,c:d.c};v.open=true;v.pg['spv'+d.n]=0;v.tab='spv'},
 see(v,d){v.tab='spells';v.sel={n:d.n,c:d.c};v.open=true;v.bk='track'},
 hero(v){Object.assign(v.draft,{q:HERO.q,back:HERO.back},v.draft.k===undefined?{n:HERO.n}:{})},
 cnew(v){edit(v,{kind:'own',n:'',q:'',back:'long',rc:'',sp:'',rl:'',rd:20,rn:'',ro:'0'})},inew(v){edit(v,{kind:'item',db:'1',kd:'',rar:'',to:'item',n:'',q:'1',at:'0',w:'0',ra:'0',act:'',acv:'',inc:'0'})},enew(v){edit(v,{kind:'eq',db:'1',kd:'',rar:'',to:'eq',n:'',q:'1',at:'0',w:'0',ra:'0',act:'',acv:'',inc:'0'})},anew(v){edit(v,{kind:'atk',n:'',hit:'',dmg:'',x:''})},fnew(v,d){edit(v,{kind:'feat',n:d?.n||'',x:''})},
 mnew(v,d){edit(v,{kind:'mod',it:d.it||'',itk:'1',inc:'0',n:d.n||'',op:d.op||'add',q:1,dd:'',lr:'0',to:d.v?[d.v]:[]})},
 dnew(v,d){edit(v,{kind:'def',it:d.it||'',itk:'1',t:'res',n:d.n||'',q:'',to:[]})},
 dedit(v,d){const o=ch().defs[d.i],K=[...HARM,...STATE];edit(v,{kind:'def',it:o.it||'',itk:'1',k:+d.i,t:o.k,n:o.n,q:o.to.filter(t=>!K.includes(t)).join(', '),to:o.to.filter(t=>K.includes(t))})},
 kedit(v,d){const k=ch().classes[d.i];edit(v,{kind:'cls',i:+d.i,lv:k.lv,n:k.nm||'',hd:k.hd||8,ty:k.ty||'',cl:k.cl??'wizard',ca:k.ca||'Intelligence',cn:k.cn||0,pd:k.pd||0,ml:(k.ml||[]).join('\n')})},
 sedit(v,d){const k=ch().classes[d.i];edit(v,{kind:'sub',own:ownCasts(k),i:+d.i,id:k.id,n:k.subn||'',x:(k.alw||[]).join('\n'),cast:k.cast||canCast(k)&&isThird({...k,lv:3})?'1':'',cl:k.cl||(canCast(k)&&isThird({...k,lv:3})?listId({...k,lv:3}):'wizard'),ca:k.ca||(canCast(k)&&isThird({...k,lv:3})?castAs({...k,lv:3}).ab:'Intelligence')})},
 redit(v,d){const t=ch().tk;if(d.t==='item'){const o=t.items[d.k];edit(v,{kind:'item',to:'item',k:+d.k,n:o.n,q:o.q,at:'0',x:o.x||''})}else if(d.t==='own'){const o=t.own[d.k];edit(v,{kind:'own',k:+d.k,n:o.n,q:o.f||o.max,back:o.back,rc:o.rc||'',sp:chargeText(o.sp),...rlDraft(ch(),'own',o)})}else if(d.t==='free'){const c=ch(),r=readyAll().find(r=>freeKey(r.c,r.s)===d.k);edit(v,{kind:'lim',k:d.k,n:r.s.n,from:nameOf(r.c),q:c.lim[d.k]?.f||freeCasts(c,r.c,r.s),back:freeBack(c,d.k)})}else{const f=feats5(ch()).find(f=>f.key===d.k);edit(v,{kind:'use',k:d.k,n:f.n,q:f.max,back:String(f.back),...rlDraft(ch(),'use',f)})}if(v.ret==='res')v.ret=v.from='track'},
 eedit(v,d){const o=ch().sh.eq[d.i];edit(v,{kind:'eq',to:'eq',k:+d.i,n:o.n,q:o.q,at:String(o.at||0),w:String(o.w||0),ra:o.ra===undefined?'':String(o.ra),act:o.ac?.t||'',acv:o.ac?.v??'',inc:fromPdf(o)?'1':'0',x:o.x||''})},aedit(v,d){edit(v,{kind:'atk',k:+d.i,...ch().sh.atk[d.i]})},fedit(v,d){const o=ch().sh.feat[d.i];edit(v,{kind:'feat',k:+d.i,n:o.n,x:o.x})},
 bnew(v){edit(v,{kind:'bag',n:''})},bren(v,d){edit(v,{kind:'bag',k:+d.i,n:bagsOf().find(b=>b.k===+d.i).n})},
 mhedit(v,d){const o=ch().tk.mh[d.i];edit(v,{kind:'mh',k:+d.i,n:o.n,q:String(Math.abs(o.v)||''),up:o.v<0?'0':'1',stay:o.stay?'1':'0'})},
 medit(v,d){const m=ch().mods[d.i];edit(v,{kind:'mod',k:+d.i,n:m.n,op:m.op,q:m.v,dd:m.d||'',lr:m.lr?'1':'0',to:[...m.to],it:m.it||'',itk:'1',inc:m.inc?'1':'0'})},
 gedit(v,d){const g=ch().gear[d.i];edit(v,{kind:'src',id:'gear:'+g.k,k:g.k,n:g.n,uses:g.will?'w':g.uses,back:g.back,slots:g.slots?1:0,ab:g.ab})},
 srcedit(v){const c=source(v.sel.c),g=c.own&&ch().gear.find(g=>'gear:'+g.k===c.id);if(g&&g.spells.length===1)return pass.gedit(v,{i:ch().gear.indexOf(g)});
  if(g){edit(v,{kind:'src',id:c.id,k:g.k,n:g.n,uses:g.will?'w':g.uses,back:g.back,slots:g.slots?1:0,ab:g.ab});return}
  const o=ch().gear[0];edit(v,{kind:'src',id:c.id,move:v.sel.n,was:nameOf(c),dest:o?o.k:'',n:'',uses:1,back:'long',slots:0,ab:c.ab})},
 gtog(v,d){v.ft=v.ft==='eq'+d.i?null:'eq'+d.i},ishot(v){v.shotFor='item';$('shot').click()},subshot(v){v.shotFor='sub';$('shot').click()},sub(v,d){v.sub=d.v;v.ft=null},ftog5(v,d){v.ft=v.ft===+d.i?null:+d.i},stat(v,d){if(v.tab!=='stat')v.from=v.tab;v.key=d.v;v.tab='stat';v.pg['stat:'+d.v]=0},
 open(v,d){v.sel={n:d.n,c:d.c};v.open=true;v.bk=''},
 lvl(v,d){v.lvl[d.k]=d.v},tab(v,d){v.scf=null;if(d.s)v.sub=d.s;v.tab=d.v;v.open=false;v.bk='';v.pad=v.pp=v.pc=null;v.ft=null;v.rk=null},featlist(v){v.tab='feat'},back(v){if(v.tab==='edit')v.tab=v.ret;else if(v.tab==='pal')v.tab='track';else if(v.tab==='padd')v.tab=v.pfrom||'track';else if(v.tab==='scroll'||v.tab==='res')v.tab='track';else if(v.tab==='plist')toDb(v,'',1);else if(v.tab==='spv'){v.tab=v.spf;v.open=false}else if(v.tab==='meta')v.tab=v.from;else if(v.tab==='scp'){v.tab=v.scf.from;v.scf=null}else if(v.scf&&/^(add|paste)$/.test(v.tab))v.tab='scp';else if(v.tab==='stat'||v.tab==='hidden')v.tab=v.from;else if(v.tab==='add'||v.tab==='paste'){if(v.am){const n=v.draft?.old||v.pfor;toDb(v,n,!n)}else v.tab='choose'}else if(v.tab==='feat')v.tab='char';else if(v.tab==='srd')v.tab=v.srd.trk?'track':'sheet';else{v.open=false;if(v.bk)v.tab=v.bk}v.bk=''},
 bkm(v,d){v.bk1=d.v;v.pg={...v.pg}},
 meta(v){v.from=v.tab;v.pg.meta=0;v.tab='meta'},mmt(v,d){const L=mmOn(v,v.sel.n),i=L.indexOf(d.n),c=sorc(),more=n=>/^(Empowered|Seeking)/.test(n);if(i>=0)L.splice(i,1);else{const one=L.filter(n=>!more(n));if(!more(d.n)&&one.length>=(c.lv>=7?2:1))L.splice(L.indexOf(one[0]),1);L.push(d.n)}v.mm={n:v.sel.n,L}},
 cc(v,d){v.cc=d.v},cl(v,d){const{ls}=chooseState(v),l=+d.v;v.cls=ls.includes(l)?ls.filter(x=>x!==l):[...ls,l]},cls(v,d){v.cls=d.v?[...chooseState(v).lv]:[]},tf(v,d){const k=d.k,x=d.v;if(k==='cc'){v.cc=x;v.cls=null}else if(k==='fc'){const o=srcOn(v).map(c=>c.id);v.fc=!x?[]:o.includes(x)?o.filter(y=>y!==x):[...o,x]}else if(k==='tf'||k==='tp'){const o=v[k]||'';v[k]=x?TF.map(y=>y[0]).filter(y=>o.includes(y)!==(y===x)).join(''):''}else v[k]=v[k]===x?'':x},
 fclr(v){for(const[k]of fltOn(v,v.tab))v[k]=k==='fc'?[]:''},fopen(v){v.fo=1},
 add(v){viaMenu(v);v.queue=[];const{c,cl}=v.scf?{cl:v.scq.l??1}:chooseState(v);v.draft=rowsIn({n:v.scf?v.scq.s:'',l:cl??1,c:c&&!c.ex&&listId(c)?[listId(c)]:[],t:'Action',r:'60 feet',d:'Instantaneous',k:'V, S',con:0,rit:0,a:'',x:'',up:''},[]);v.err='';v.read=null;v.pg.add=0;v.tab='add'},
 doc(v,d){const a=v.draft.oc??=[],i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1)},
 dc(v,d){const a=v.draft.c,i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1)},
 paste(v){viaMenu(v);v.queue=[];v.draft={raw:''};v.pfor='';v.err='';v.pg.paste=0;v.tab='paste'},
 pasteFor(v){const n=v.tab==='db'?v.de:v.sel.n;pass.paste(v);v.pfor=n},
 read(v){const q=readSpell(v.draft.raw||'');if(q.draft)q.draft.bk=bookIn(v.draft.raw);const e=q.err||takeRead(v,q);v.err=e||''},
 shot(v,d){viaMenu(v);v.shotFor='';v.pfor=v.scf?'':blankSel(v);$('shot').click()},
 skip(v){nextRead(v)},
 edit(v){v.am=0;v.queue=[];v.draft=toDraft(spell(v.sel.n));v.err='';v.read=null;v.pg.add=0;v.tab='add'}};
Object.assign(pass,palPass,wsPass);
const DEL={};let tracked='';
const act={...pass,...palAct,...wsAct,
 attune(v,d){const c=ch(),o=c.sh.eq[d.i],a=statOf(c,'ac');mark(o.at?`No longer attuned to ${o.n}.`:`Attuned to ${o.n}.`);o.at=o.at?0:1;o.ra=1;if(o.at)wear(c,o);o.me=1;v.ft=null;const n=c.sh.eq.filter(x=>x.at).length;if(o.at&&n>attMax(c))undo.t+=` That makes ${n}, and you have ${attMax(c)} attunement slots.`;undo.t+=o.at?trackOn(c,o):trackOff(c,o);if(statOf(c,'ac')!==a)undo.t+=` AC is now ${statOf(c,'ac')}.`},
 bdel(v,d){const c=ch(),B=ownBags(c),b=B.find(b=>b.k===+d.i);if(!b?.k)return;mark(`${b.n} deleted.`);B.splice(B.indexOf(b),1);let n=0;for(const o of c.sh.eq)if(o.b===b.k){delete o.b;n++}if(n)undo.t+=` What was in it is in the ${B[0].n}.`},
 totrack(v,d){const c=ch(),o=c.sh.eq[d.i],T=c.tk.items;if(!o||!canUse(c,o))return;mark(`${o.n} moved to the consumables on Track.`);c.sh.eq.splice(d.i,1);v.ft=null;v.gi=null;const id=idOf(o),y=T.find(y=>idOf(y)===id);if(y){y.q+=o.q;if(!y.x&&o.x)y.x=o.x;y.me=1}else T.push({n:o.n,q:o.q,...(o.x?{x:o.x}:{}),...(o.sc?{sc:o.sc}:{}),...(o.sl!==undefined?{sl:o.sl}:{}),...(o.of?{of:o.of}:{}),o:id,me:1})},
 togear(v,d){const c=ch(),[K,i]=d.i.split(':'),L=K==='eq'?c.sh.eq:c.tk.items,o=L[i];if(!o)return;const E=c.sh.eq,id=idOf(o),y=K==='item'&&E.find(y=>idOf(y)===id&&!y.w);mark(`${o.n} moved to ${bagOf(y||(K==='eq'?o:{})).n} on Gear.`);if(K==='eq'){o.gt=1;o.me=1;return}L.splice(i,1);if(y){y.q+=o.q;if(!y.x&&o.x)y.x=o.x;y.me=1}else E.push({n:o.n,q:o.q,at:0,w:0,ra:0,cu:1,...(o.x?{x:o.x}:{}),...(o.sc?{sc:o.sc,gt:1}:{}),...(o.sl!==undefined?{sl:o.sl}:{}),...(o.of?{of:o.of}:{}),o:id,me:1})},
 bmove(v,d){if(d.k==='t')return act.totrack(v,d);const c=ch(),o=c.sh.eq[d.i],k=+d.k;if(!o||bagOf(o).k===k)return;const b=bagsOf().find(b=>b.k===k);mark(o.w?`${o.n} goes back to ${b.n} when you put it away.`:`${o.n} moved to ${b.n}.`);stow(o,k)},
 equip(v,d){const c=ch(),o=c.sh.eq[d.i],a=statOf(c,'ac');mark(o.w?`${o.n} put away${bagsOf().length>1?` in ${(bagsOf().find(b=>b.k===+d.to)||bagOf(o)).n}`:''}.`:`${o.n} equipped.`);if(o.w){o.w=0;if(d.to!==undefined)stow(o,+d.to)}else wear(c,o);v.ft=null;if(!needsAt(o))undo.t+=o.w?trackOn(c,o):trackOff(c,o);if(statOf(c,'ac')!==a)undo.t+=` AC is now ${statOf(c,'ac')}.`},
 acm(){const c=ch();mark('Matched to your sheet.');c.sh.acg=gearAc(c,c.abil).v},
 hide(v,d){const c=ch();mark(`${d.k.startsWith('spell:')?nmOf(d.n):d.n} hidden.`);if(!isHid(d.k))c.hide.push(d.k);if(v.open){v.sel=null;v.open=false}},
 unhide(v,d){const c=ch();undo=null;c.hide=c.hide.filter(k=>k!==d.k)},
 hdel(v,d){const c=ch(),o=hiddenList().find(o=>o.k===d.k),i=d.k.indexOf(':'),K=d.k.slice(0,i),n=d.k.slice(i+1);if(!o)return;mark(`${o.n} deleted.`);c.hide=c.hide.filter(k=>k!==d.k);
  if(K==='spell'){const j=n.lastIndexOf('|'),id=n.slice(0,j);c.prep[id]=(c.prep[id]||[]).filter(x=>x!==n.slice(j+1));return}
  const L={own:c.tk.own,item:c.tk.items,eq:c.sh.eq,atk:c.sh.atk,feat:c.sh.feat}[K];for(let j=L.length;j--;)if(idOf(L[j])===n){if(K==='own')unlink(c,L[j]);if(K==='feat'&&L[j].me){const o=L[j];faGone(c,o);c.sh.feat=c.sh.feat.filter(x=>x!==o);continue}const Y=K==='eq'?chargesWith(c,L[j]):[];L.splice(j,1);dropCharges(c,Y)}c.hid.push((K==='eq'?'item':K)+':'+n)},
 // Delete straight from a list. A second thing with the same name stays.
 swd(v,d){const c=ch(),i=d.k.indexOf(':'),K=d.k.slice(0,i),n=d.k.slice(i+1);mark(`${d.n} deleted.`);v.ft=null;
  if(K==='spell'){const j=n.lastIndexOf('|'),id=n.slice(0,j);c.prep[id]=(c.prep[id]||[]).filter(x=>x!==n.slice(j+1));return}
  const L={own:c.tk.own,item:c.tk.items,eq:c.sh.eq,atk:c.sh.atk,feat:c.sh.feat}[K];if(K==='own')unlink(c,L[d.i]);const Y=K==='eq'?chargesWith(c,L[d.i]):[];if(K==='feat'){const o=L[d.i];faGone(c,o);c.sh.feat=c.sh.feat.filter(x=>x!==o)}else L.splice(d.i,1);dropCharges(c,Y);if(!L.some(y=>idOf(y)===n))c.hid.push((K==='eq'?'item':K)+':'+n)},
 who(v,d){st.cur=+d.i;undo=null;fresh1()},
 demo(v){undo=null;st.chars.push({...samples()[0],name:'Sample cleric'});st.cur=st.chars.length-1;fresh1()},
 cdel(v,d){const i=+d.i;mark(`${st.chars[i].name||label(st.chars[i])} deleted.`);undo.cur=st.cur;st.chars.splice(i,1);if(st.cur>i||st.cur>=st.chars.length)st.cur=Math.max(0,st.cur-1);v.sel=null},
 cmax(v,d){st.conMax=+d.v},bsave(){saveBackup()},xport(v){exportPart(v)},awake(){st.awake=st.awake?0:1;awake()},
 undo(){Object.assign(st,JSON.parse(undo.was));st.cur=Math.max(0,Math.min(undo.cur??st.cur,st.chars.length-1));undo=null;for(const v of Object.values(V))if(v.sel&&!spell(v.sel.n)){v.sel=null;v.open=false}},
 cast(v,d){const c=ch(),s=spell(v.sel.n),k=+d.v,mm=c.classes.length&&sorc(c)&&!source(v.sel.c).gear?mmOn(v,s.n):[],mc=mmCost(mm);if(mc>spLeft(c))return;if(d.src==='chg')return spend(v,charged(c,source(v.sel.c),s),castOptions(c,source(v.sel.c),s).find(x=>x.src==='chg'&&x.lv===k).cost);mark(d.src==='free'?`${dn(s)} cast without a slot.`:`${dn(s)} cast at level ${k}.`);if(mc){c.tk.use[SPT]=spUsed(c)+mc;undo.t+=` ${mm.join(' and ')}: ${ptsT(mc)}.`;v.mm=null}
  if(d.src==='slot'&&k<5&&hasFeat(c,'Boon of Spell Recall'))undo.keep=k;
  const sc=source(v.sel.c);if(d.src==='free'&&sc.will&&!freeCasts(c,sc,s));else if(d.src==='free')c.freeUsed[freeKey(sc,s)]=(c.freeUsed[freeKey(sc,s)]||0)+1;else if(d.src==='pact')c.pactUsed++;else if(d.src==='arc')c.arcUsed[k]=1;else c.used[k-1]++;
  running(s,k,v.drop)},
 srdadd(v){if(v.srd.trk){const q=v.srd;q.trk=0;act.srdadd(v);if(v.tab==='sheet'){v.tab='track';v.ft=null}else if(v.scf)v.scf.from='track';return}const c=ch(),q=v.srd,o=itemNamed(q.n);if(!o)return;const r=pickIt(o,q),to=q.to||r.to,w=to==='eq'?+q.w||0:0,was=statOf(c,'ac');
  mark(`${r.n} added to ${to==='item'?'Track':'Gear'}.`);const u=undo;v.sub='gear';v.ret='sheet';const L=to==='item'?c.tk.items:c.sh.eq,had=L.find(y=>y.n===r.n)||L.find(y=>sameItem(y.n,r.n));
  if(had){had.q++;had.me=1;u.t=`${to==='item'?'':'That was already in your gear. '}${had.n}: you now have ${had.q}.`;v.tab='sheet';undo=u;return}
  else{v.draft={kind:to,to,n:r.n,q:'1',at:w===2?'1':'0',w:w?'1':'0',ra:String(r.ra),act:r.ac?.t||'',acv:r.ac?String(r.ac.v):'',inc:'0',x:r.x||''};act.esave(v)}
  undo=u;undo.t+=tracked;const e=c.sh.eq.at(-1);if(statOf(c,'ac')!==was)undo.t+=` AC is now ${statOf(c,'ac')}.`;const n=c.sh.eq.filter(x=>x.at).length;if(w===2&&n>attMax(c))undo.t+=` That makes ${n} attuned, and you have ${attMax(c)} slots.`;if(to==='eq'){v.ft='eq'+(c.sh.eq.length-1);v.pg['sh:gear']=0}if(o.n==='Spell Scroll')openScp(v,to,L.length-1,'sheet')},
 chg(v,d){const o=ch().tk.own[d.k];spend(v,{o,e:o.sp[d.i]},+d.v)},
 // Dawn: what comes back whole does so now, also when the lowest roll would fill it. The rest waits for a roll.
 daybreak(){const c=ch(),t=c.tk,F=[],R=[],see=o=>!isHid('own:'+idOf(o))&&!offTrack(c,o);mark('');for(const o of c.sh.eq)if(o.us&&/dawn/i.test(itemBrings(o).w)){delete o.us;F.push(o.n)}const rl=rlSay(rlClear(c,'dawn'));
  for(const o of t.own)if(o.back==='dawn'){const u=o.used=Math.min(o.used||0,ownMax(c,o)),q=regainOf(o.rc);delete o.due;if(!u)continue;if((q?q.lo:1)>=u||q&&!q.dice){o.used=Math.max(0,u-(q?q.lo:1));if(see(o))F.push(o.n+(o.used?` (+${q.lo})`:''))}else{o.due=1;if(see(o))R.push(o.n)}}
  for(const k in c.freeUsed)if(freeBack(c,k)==='dawn'){if(c.freeUsed[k])F.push(k.split('|').pop());delete c.freeUsed[k]}
  undo.t=`Dawn.${F.length?` Recharged: ${F.join(', ')}.`:R.length||rl?'':' Nothing to recharge.'}${R.length?` Roll for ${R.join(' and ')}.`:''}${rl}`},
 nodue(v,d){undo=null;delete ch().tk.own[d.k].due},
 dawn(v,d){const c=ch(),o=c.tk.own[d.k];o.used=Math.min(o.used,ownMax(c,o));mark(`${o.n} regained ${Math.min(o.used,+d.v)}.`);o.used=Math.max(0,o.used-d.v);delete o.due},
 gatk(v,d){const c=ch(),a=gearAtk(c.sh.eq[d.i]);if(!a)return;mark(`${a.n} is on the Attacks tab, ${a.hit} to hit, ${a.dmg}. Change it there after a level up.`);c.sh.atk.push({...a,me:1})},
 ctrack(v,d){const c=ch(),o=c.sh.eq[d.i],f=itemCh(o);mark(`${o.n} is on Track, with its charges${f.ch.sp?' and spells':''}.${inUse(o)?'':` They show once you ${needsAt(o)?'attune to':'equip'} it.`}`);const y=putCharges(c,o,f);c.hide=c.hide.filter(k=>k!=='own:'+idOf(y));if(inUse(o))v.tab='track';v.ft=null},
 ritual(v){const s=spell(v.sel.n);mark(`${dn(s)} cast as a ritual.`);running(s,s.l,v.drop)},
 quick(v){const s=spell(v.sel.n);mark(`${dn(s)} cast as a quick ritual.`);ch().freeUsed.quick=1;running(s,s.l,v.drop)},
 keep(){ch().used[undo.keep-1]--;undo=null},
 rlset(v,d){const c=ch();mark(d.v===''?'Cleared.':`Recorded ${d.v}.`);rlEdit(c,d.k,(e,o,R)=>{e.v[+d.i]=d.v===''?null:R.d?+d.v:d.v;if(!R.one)e.s[+d.i]=0});v.rk=null},
 rluse(v,d){undo=null;rlEdit(ch(),d.k,e=>{e.s[+d.i]=e.s[+d.i]?0:1})},
 tuse(v,d){const c=ch(),[o,k]=slotOf(c,d),n=+d.m,u=Math.min(o[k]||0,n),it=+d.i<n-u&&d.t==='own'&&APP&&c.sh.eq.find(x=>itemBrings(x).L.length&&!bringOut(c,x)&&oneUse(c,x)===o);undo=null;if(it)mark(`${it.n} used.`);o[k]=+d.i<n-u?u+1:u-1;if(it)useBrings(v,it)},
 tstep(v,d){const[o,k]=slotOf(ch(),d),n=+d.m;undo=null;o[k]=Math.max(0,Math.min(n,Math.min(o[k]||0,n)+ +d.d))},
 qty(v,d){const o=scList(d.t||'item')[d.i],br=APP&&+d.d<0&&o.q>0&&d.t!=='eq'&&itemBrings(o).L.length&&!bringOut(ch(),o);undo=null;if(br)mark(`${o.n} used.`);o.q=Math.max(0,o.q+ +d.d);if(d.t==='eq')o.me=1;if(br)useBrings(v,o)},
 // From the row on Track, a cast that would end another spell opens the scroll first, so that the player sees which.
 sccast(v,d){const o=scList(d.t)[d.i],s=o&&spell(o.sc);if(!s||!o.q)return;const l=scLv(o,s);if(d.row&&(scEnds(s,l).length||reader1(s,l).over))return pass.scopen(v,d);
  mark(`${dn(s)} cast from the scroll.`);o.q--;o.me=1;undo.t+=o.q?` ${o.q} left.`:' That was the last one.';running(s,l,v.drop)},
 scfail(v,d){const o=scList(d.t)[d.i];if(!o?.q)return;mark(`The check failed, and the scroll is spent.${o.q>1?` ${o.q-1} left.`:''}`);o.q--;o.me=1},
 scset(v){if(v.scq.n)giveScroll(v,v.scq.n)},
 off(v,d){const a=ch().tk.on,w=statOf(ch(),'ac');mark(`${nmOf(a[d.i].n)} ended.`);a.splice(d.i,1);acSay(w)},
 fx(v,d){const x=fxOf(ch()).find(x=>x.n===d.n);undo=null;if(x)x.off=x.off?0:1},
 insp(){const t=ch().tk;undo=null;t.insp=t.insp?0:1},
 ds20(){const t=ch().tk;mark('Back to 1 HP.');t.cur=1;t.ok=t.bad=0},
 ds(v,d){const t=ch().tk,i=+d.i;undo=null;t[d.k]=i<t[d.k]?i:i+1},
 maxhp(v,d){const c=ch(),full=curHp(c)===maxHp(c);undo=null;{const n=Math.max(1,ownHp(c)+ +d.d);if(c.b)c.b.hx=(c.b.hx||0)+n-c.tk.max;c.tk.max=n}if(full)c.tk.cur=null},
 mhend(v,d){const c=ch(),o=c.tk.mh[d.i];mark(`${nmOf(o.n)} ended.`);moveMax(c,t=>t.mh.splice(d.i,1));undo.t+=` Your max HP is ${maxHp(c)}.`},
 mhoff(v,d){const c=ch(),o=c.tk.mh[d.i],a=up0(o);undo=null;const b=o.off?Math.max(0,o.v):0;moveMax(c,()=>{if(o.off)delete o.off;else o.off=1},b-a)},
 mhroll(v,d){const c=ch(),o=c.tk.mh[d.i],n=+d.v;mark(`${nmOf(o.n)}: ${n} more HP.`);moveMax(c,()=>{o.v=n;delete o.roll},n);undo.t+=` Your max HP is now ${maxHp(c)}.`},
 padok(v,d){const c=ch(),t=c.tk,n=+v.pad.n,k=v.pad.k;v.pad=null;
  if(k==='max'){const q=d.d==='-1'?-n:n;mark(`Max HP ${q<0?'lowered':'raised'} by ${n}.`);moveMax(c,t=>t.mh.push({n:q<0?'Lowered':'Raised',v:q}),Math.max(0,q));undo.t+=` It is now ${maxHp(c)}. Tap “${q<0?'Lowered':'Raised'}” to name it.`;return}
  t.cur=curHp(c);
  if(k==='heal'){mark(`Healed ${n}.`);t.cur=Math.min(maxHp(c),t.cur+n);t.ok=t.bad=0}
  else if(k==='temp'&&!n){if(!t.tmp)return;mark(`${t.tmp} temporary HP removed.`);t.tmp=0;undo.t+=tempGone(c)}
  else if(k==='temp'){mark(t.tmp>n?`Kept the higher ${t.tmp} temporary HP.`:`${n} temporary HP.`);t.tmp=Math.max(t.tmp,n)}
  else{mark('');const had=t.tmp,zero=!t.cur,dc=hurt(t,n);undo.t=`Took ${n}.`;if(zero&&n>had&&(t.bad||0)<3){if(t.ok>2)t.ok=t.bad=0;t.bad=(t.bad||0)+1;undo.t+=' That is one failed death save. Mark another if it was a critical hit.'}if(had&&!t.tmp)undo.t+=tempGone(c);
   if(c.con.length){const L=c.con.map(x=>nmOf(x.n)).join(', ');if(t.cur)undo.t+=` CON save DC ${dc}${{1:' with advantage','-1':' with disadvantage'}[rollOf(ch(),'conc')]||''} to keep ${L}.`;else{undo.t+=` Concentration ended: ${L}.`;c.con=[]}}if(!t.cur)undo.t+=wsEnd(c)}},
 mdel(v,d){const L=ch().mods;mark(`${L[d.i].n} deleted.`);L.splice(d.i,1)},
 ddel(v,d){const L=ch().defs;mark(`${L[d.i].to.join(', ')} deleted.`);L.splice(d.i,1)},
 exb(v,d){const e=extras().find(e=>e.id===d.v);undo=null;if(e)ch().exb[e.id]=onExtra(e)?0:1},
 don(v,d){const o=ch().defs[d.i];undo=null;o.on=o.on?0:1},
 alwt(v){const c=source(v.sel.c),n=v.sel.n;c.alw??=[];mark(c.alw.includes(n)?`${nmOf(n)} counts as a prepared spell again.`:`${nmOf(n)} is always prepared.`);if(c.alw.includes(n)){c.alw=c.alw.filter(x=>x!==n);const p=ch().prep[c.id]??=[];if(!p.includes(n))p.push(n)}else c.alw.push(n)},
 mon(v,d){const m=ch().mods[d.i];undo=null;m.on=m.on?0:1},
 prof(v,d){undo=null;const c=ch(),p=c.sh.prof,k=profKey(v.key);if(c.b)(c.b.po??={})[k]=+d.v;if(+d.v)p[k]=+d.v;else delete p[k]},
 base(v,d){const c=ch();undo=null;if(v.key==='ac'){const g=gearAc(c).v;if(c.sh.val.ac===undefined){c.sh.val.ac=g;c.sh.acg=g}c.sh.val.ac+=+d.d;return}const k=v.key,V=c.sh.val,b=baseStat(c,k)+ +d.d*(k==='speed'?5:1);c.sh.at??={abil:{...c.abil},prof:{...c.sh.prof},pb:profBonus(c)};c.sh.svg??=[];if(V[k]===undefined)V[k]=0;V[k]+=b-baseStat(c,k)},
 ascore(v,d){const c=ch(),a=v.key.slice(5);undo=null;const n=Math.max(1,Math.min(30,baseScore(c,a)+ +d.d));if(c.b){const x=c.b.xs??={};x[a]=(x[a]||0)+n-baseScore(c,a);return void apply(c)}c.sh.score[a]=n;c.abil[a]=Math.floor((n-10)/2)},
 eclear(v){const t=ch().tk;if(v.draft.kind==='lim'){mark(`${v.draft.n} is back to the usual number of uses.`);delete ch().lim[v.draft.k];v.tab=v.ret;return}mark(`${v.draft.k} follows the rules again.`);delete t.ovr[v.draft.k];v.tab=v.ret},
 edel(v){const c=ch(),d=v.draft,t=c.tk,s=c.sh,K=d.kind;const L={own:t.own,item:t.items,eq:s.eq,atk:s.atk,feat:s.feat,mod:c.mods,def:c.defs}[K];
  if(K==='src'){DEL.grm(v,{i:c.gear.findIndex(g=>g.k===d.k)});v.sel=null;v.open=false}
  else if(K==='lim'){mark(`${d.n} hidden.`);c.hide.push('spell:'+d.k)}else if(K==='use'){mark(`${d.k} hidden.`);c.hide.push('use:'+d.k)}else{const o=L[d.k];mark(`${o.n||'Defense'} deleted.`);if(K==='own'){unlink(c,o);delete t.rl[rlKey('own',o)]}const Y=K==='eq'?chargesWith(c,o):[];if(K==='feat')faGone(c,o);const L2=K==='feat'?c.sh.feat:L;L2.splice(L2.indexOf(o),1);dropCharges(c,Y);if(!/^(mod|def)$/.test(K))c.hid.push((K==='item'||K==='eq'?'item':K)+':'+(o.o||o.n))}v.ft=null;v.tab=v.ret},
 esave(v){const c=ch(),d=v.draft,t=c.tk,s=c.sh,K=d.kind,n=String(d.n||'').trim().slice(0,200),bad=x=>{v.err=x;v.pg.edit=0},q=+String(d.q).replace('−','-').trim(),whole=Number.isInteger(q)&&String(d.q).trim()!==''&&q<=9999;undo=null;
  if(!n&&K!=='def'&&K!=='sub'&&!(K==='src'&&d.dest))return bad('Give it a name.');
  // o keeps the name on the D&D Beyond sheet, so an import still recognises something that was renamed.
  const keep=(L,o)=>{const was=L[d.k];if(was){o.o=was.o||was.n;if(o.o===o.n)delete o.o;L[d.k]={...was,...o};if(!o.o)delete L[d.k].o}else L.push(o)};
  if((K==='own'||K==='use')&&d.rl==='c'&&String(d.rn||'').split(',').filter(x=>x.trim()).length<2)return bad('Write at least two choices, such as Weal, Woe.');
  if(K==='own'||K==='lim'){const f=String(d.q).trim().slice(0,60),m=usesOf(f,c);if(m===null)return bad('Write a number, or a sum such as 5 + level/2.');if(m<1||m>9999)return bad(`That comes to ${m}. It has to be at least 1.`);let rc='',S=[];if(K==='own'){rc=d.back==='long'||d.back==='dawn'?String(d.rc||'').trim().slice(0,20):'';if(rc&&!regainOf(rc))return bad('Write how much comes back as a number, a roll such as 1d6 + 4, or all.');const z=readCharges(d.sp);if(z.err)return bad(`“${z.err}” needs its charges after the name, such as Cure Wounds 1-4.`);S=z.L.map(e=>[findSpell(e[0],[...st.lib,...SP])?.n||e[0],...e.slice(1)])}if(K==='lim'){c.lim[d.k]={max:m,...(/^\d+$/.test(f)?{}:{f}),back:d.back};c.freeUsed[d.k]=Math.min(m,c.freeUsed[d.k]||0)}else{keep(t.own,{n,max:m,f:/^\d+$/.test(f)?'':f,back:d.back,rc,sp:S,used:Math.min(m,t.own[d.k]?.used||0),me:1});{const o=t.own[d.k===undefined?t.own.length-1:d.k];if(d.rl!==undefined)rlSave(c,'own',o,d);linkCharges(c,o,d.dc)}}}
  else if(K==='use'){if(!whole||q<1)return bad('Write the number of uses as digits, 1 or more.');(t.ovr??={})[d.k]={max:q,back:d.back==='all'?'all':+d.back};if(d.rl!==undefined)rlSave(c,'use',feats5(c).find(f=>f.key===d.k),d)}
  else if(K==='item'||K==='eq'){if(!whole||q<0)return bad('Write how many as digits.');const clr=()=>{for(const L of[t.items,s.eq])for(const o of L)if(o.x==='')delete o.x},from=K==='item'?t.items:s.eq,x=String(d.x||'').trim(),o=d.to==='item'?{n,q,x}:{n,q,at:d.ra==='1'?+d.at:0,x},w=from[d.k];if(d.to==='eq'&&d.act&&!/^\s*\d{1,2}\s*$/.test(d.acv))return bad('Write the AC as digits.');if(d.to==='eq'&&d.ra===''&&/requires? attunement/i.test(x))d.ra='1';if(d.to===K&&w&&w.n===n&&w.q===q&&(K==='item'||+(w.at||0)===+d.at)){if(x)w.x=x;else delete w.x}else if(d.to===K)keep(from,{...o,me:1});else{const was=from.splice(d.k,d.k===undefined?0:1)[0];if(was){o.o=was.o||was.n;for(const k of['sc','sl','of'])if(was[k]!==undefined)o[k]=was[k];if(d.to==='eq'){o.cu=1;if(o.sc)o.gt=1}}(d.to==='item'?t.items:s.eq).push({...o,me:1})}clr();if(d.to==='eq')putGear(c,d,d.to===K&&w?w:null,n)}
  else if(K==='bag'){const B=ownBags(c),b=B.find(b=>b.k===d.k),t=n.slice(0,60);if(B.some(x=>x!==b&&x.n.toLowerCase()===t.toLowerCase()))return bad('You already have a container with that name.');if(!b&&B.length>=40)return bad('That is the most containers there can be.');if(b)b.n=t;else B.push({k:Math.max(...B.map(b=>b.k))+1,n:t})}
  else if(K==='mh'){if(!whole||q<1||q>999)return bad('Write how much as digits, 1 or more.');const o=t.mh[d.k],a=up0(o),x=d.up==='0'?-q:q;moveMax(c,()=>{Object.assign(o,{n,v:x});delete o.roll;if(d.stay==='1')o.stay=1;else delete o.stay},(o.off?0:Math.max(0,x))-a)}
  else if(K==='scan'){const k=c.classes[d.i],L=[...new Set(String(d.x||'').split(/[\n;]/).map(x=>x.trim().slice(0,200)).filter(Boolean).map(x=>findSpell(x,[...st.lib,...SP])?.n||x))],use=d.F.map((f,i)=>({lv:f.lv,n:String(d['n'+i]).trim().slice(0,200),x:String(d['x'+i]).trim(),q:String(d['q'+i]).trim().slice(0,60),b:d['b'+i],on:d['on'+i]==='1'})).filter(f=>f.on);
   for(const f of use){if(!f.n)return bad('Give each feature a name, or leave it out.');if(f.q&&usesOf(f.q,c)===null)return bad(`The uses of ${f.n} have to be a number, or a sum such as 5 + level/2 or charisma.`)}
   mark(`${n} saved.`);k.subn=n.slice(0,60);k.alw=L;const now=use.filter(f=>f.lv<=k.lv);for(const f of now)putFeat(c,{...f,g:n.slice(0,60)});
   k.later=[...d.later.filter(e=>!L.includes(e[1])).map(([lv,s])=>({lv,s})),...use.filter(f=>f.lv>k.lv).map(({lv,n,x,q,b})=>({lv,n,x,q,b}))];if(!k.later.length)delete k.later;
   const miss=L.filter(x=>!spell(x)),wait=[...new Set((k.later||[]).map(e=>e.lv))],T=now.filter(f=>f.q).map(f=>f.n);
   say(`${n} is saved`,`<ul><li>${now.length} features are on the Features tab.</li>${T.length?`<li>On Track: ${esc(T.join(', '))}.</li>`:''}${L.length?`<li>${L.length} spells are always prepared.</li>`:''}${wait.length?`<li>The rest is added when you reach level ${wait.join(', ').replace(/, (\d+)$/,' and $1')}.</li>`:''}${miss.length?`<li>Not in the app yet, so add them on ${pickTab()}: ${esc(miss.join(', '))}.</li>`:''}</ul>`)}
  else if(K==='atk')keep(s.atk,{n,hit:d.hit.trim(),dmg:d.dmg.trim(),x:d.x.trim(),me:1});
  else if(K==='feat'){keep(s.feat,{n,x:d.x.trim(),g:s.feat[d.k]?.g||'Added by you',me:1});const f=d.dbf===n&&fto(n),g=f?.own&&!Object.hasOwn(FEATS,n)&&giveOf(f);if(g&&!c.feats.some(x=>x.id===n)){takeEnt('feat',f);if(undo)undo.t+=' Its spells are on Prepare.'}if(APP)faSave(c,d,s.feat[d.k??s.feat.findLastIndex(o=>o.n===n&&o.me&&!o.ft)])}
  else if(K==='def'){const to=[...d.to.filter(t=>!(/adv|dis/.test(d.t)&&HARM.includes(t))),...String(d.q||'').split(/[,\n]/).map(x=>x.trim().slice(0,120)).filter(Boolean)];if(!to.length)return bad('Pick or type at least one thing.');const o={k:d.t,n,to,on:1,it:d.itk==='0'?'':d.it||''};if(d.k===undefined)c.defs.push(o);else c.defs[d.k]={...o,on:c.defs[d.k].on}}
   else if(K==='sub'||K==='cls'){const k=c.classes[d.i],L=[...new Set(String((K==='cls'?d.ml:d.x)||'').split(/[\n;]/).map(x=>x.trim().slice(0,200)).filter(Boolean).map(x=>findSpell(x,[...st.lib,...SP])?.n||x))],miss=L.filter(x=>!spell(x));if(K==='cls'){Object.assign(k,{nm:n.slice(0,40),hd:+d.hd,ty:d.ty,cl:d.cl,ca:d.ca,cn:d.cn,pd:d.pd,ml:L,me:1})}else{k.subn=n.slice(0,60);k.alw=L;if(canCast(k)){if(d.cast)Object.assign(k,{cast:1,cl:d.cl,ca:d.ca});else{delete k.cast;delete k.cl;delete k.ca}}}if(miss.length)say('Saved, with some spells missing',`<p>These are not in the app yet, or are spelled another way. They appear once you add them on ${pickTab()}.</p><ul>${miss.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)}
   else if(K==='mod'&&/adv|dis/.test(d.op)){const to=d.to.filter(k=>rollKeys().includes(k));if(!to.length)return bad('Pick at least one thing it applies to.');const o={n,op:d.op,v:0,to,it:d.itk==='0'?'':d.it||'',inc:undefined,d:undefined,lr:d.lr==='1'?1:undefined};if(d.k===undefined)c.mods.push({...o,on:1});else Object.assign(c.mods[d.k],o)}
   else if(K==='mod'){d.to=d.to.filter(k=>k!=='conc');if(!Number.isInteger(q)||Math.abs(q)>999||String(d.q).trim()==='')return bad('Write the number as digits.');if(!d.to.length)return bad('Pick at least one thing it applies to.');const die=d.op==='add'?readDie(d.dd):'';if(d.op==='add'&&String(d.dd||'').trim()&&!die)return bad('Write the dice as 1d8 or 2d6.');if(die){const no=d.to.filter(k=>!canDie(k));if(no.length)return bad(`Dice only go with something you roll, not with ${no.map(inText).join(', ')}.`)}const x2={d:die||undefined,lr:d.lr==='1'?1:undefined};if(d.k===undefined)c.mods.push({...x2,n,op:d.op,v:q,to:d.to,on:1,it:d.itk==='0'?'':d.it||'',inc:d.op==='add'&&d.inc==='1'?1:undefined});else Object.assign(c.mods[d.k],{...x2,n,op:d.op,v:q,to:d.to,it:d.itk==='0'?'':d.it||'',inc:d.op==='add'&&d.inc==='1'?1:undefined})}
  else if(K==='src'){let g=c.gear.find(g=>g.k===(d.dest||d.k));const o={n,will:d.uses==='w'?1:undefined,uses:+d.uses||0,back:d.back,slots:+d.slots,ab:d.ab};
   if(d.uses!=='w'&&!+d.uses&&!+d.slots&&!d.dest)return bad('Give it uses of its own, your own slots, or both. Otherwise it could never be cast.');
   if(!g){if(c.gear.some(x=>x.k===n))return bad('There is already a source with that name.');c.gear.push(g={k:n,...o,spells:[],me:1})}else if(!d.dest)Object.assign(g,o,{me:1});
   if(d.move){const m=d.move,to='gear:'+g.k,S=v.sel.c;c.prep[S]=(c.prep[S]||[]).filter(x=>x!==m);if(!g.spells.includes(m))g.spells.push(m);(c.prep[to]??=[]).includes(m)||c.prep[to].push(m);c.moved[m]=g.k;rekey(c,k=>k===S+'|'+m?to+'|'+m:k);v.sel={n:m,c:to};
    if(S==='feat:Other feat or trait'&&!c.prep[S].length)c.feats=c.feats.filter(f=>'feat:'+f.id!==S)}}
  v.ft=null;v.tab=v.ret},
 drop(v,d){const c=ch(),x=c.con[d.i];const a=statOf(c,'ac');mark(`Concentration on ${nmOf(x.n)} ended.`);c.con.splice(d.i,1);acSay(a)},
 unpick(v){const{n,c:id}=v.sel,c=source(id);mark(`${nmOf(n)} removed${c.gear?` from ${c.name}`:''}.`);ch().prep[id]=(ch().prep[id]||[]).filter(x=>x!==n);v.sel=null;v.open=false},
 grm(v,d){const c=ch(),g=c.gear[d.i];mark(`${g.n} deleted.`);c.gear.splice(d.i,1);for(const o of c.tk.own)if(o.g===g.k)delete o.g;delete c.prep['gear:'+g.k];c.hid.push('gear:'+g.k)},
 gab(v,d){const g=ch().gear[d.i];undo=null;g.ab=cyc(INT_WIS_CHA,g.ab,d.d)},
 book(v,d){const c=ch(),k=c.classes.find(k=>k.id==='wizard');if(!k)return;const on=!(k.book||[]).includes(d.n),was=(c.prep.wizard||[]).includes(d.n);
  if(was&&!on){mark(`${nmOf(d.n)} is out of the spellbook, and no longer prepared.`);const u=undo;c.prep.wizard=c.prep.wizard.filter(x=>x!==d.n);undo=u}else undo=null;setBook(k,d.n,on)},
 mmk(v,d){const k=sorc(),L=k.mm??=[],i=L.indexOf(d.n);undo=null;if(i>=0)L.splice(i,1);else if(L.length<mmMax(k))L.push(d.n)},
 sp(v,d){const c=ch(),n=+d.v;if(spLeft(c)<n)return;mark(`${d.n}, ${ptsT(n)}.`);if(d.n==='Innate Sorcery')undo.t='Innate Sorcery is on for 1 minute, for 2 sorcery points.';c.tk.use[SPT]=spUsed(c)+n},
 sprest(v,d){const c=ch(),n=Math.min(spUsed(c),Math.floor(sorc().lv/2));mark(`Regained ${ptsT(n)}.`);c.tk.use[SPT]=spUsed(c)-n;c.tk.use['Sorcerous Restoration']=1},
 toPts(v,d){const c=ch(),p=d.v==='p',l=p?pact(c).lv:+d.v,n=Math.min(l,spUsed(c));if(!n)return;mark(`Level ${l} slot turned into ${ptsT(n)}.`);if(p)c.pactUsed++;else c.used[l-1]++;c.tk.use[SPT]=spUsed(c)-n},
 toSlot(v,d){const c=ch(),l=+d.v,n=SLOTCOST[l-1];if(spLeft(c)<n)return;mark(`Made a level ${l} slot for ${ptsT(n)}.`);c.tk.use[SPT]=spUsed(c)+n;if(c.used[l-1]>0)c.used[l-1]=Math.min(c.used[l-1],spellSlots(c)[l-1])-1;else(c.xs??=Array(9).fill(0))[l-1]++},
 pick(v,d){const a=ch().prep[d.c]??=[],i=a.indexOf(d.n);undo=null;i<0?a.push(d.n):a.splice(i,1)},
 clear(v,d){const{c}=chooseState(v),k=/^\d+$/.test(d.k)?+d.k:d.k,al=alwaysPrepared(c),P=ch().prep,n=P[c.id].length;mark('');P[c.id]=P[c.id].filter(x=>{const s=spell(x);return!s||al.includes(x)||kind(c,s)!==k});undo.t=`${n-P[c.id].length} ${k==='cant'?'cantrips':'spells'} unselected.`},
 tog(v,d){const c=ch(),p=d.t==='p',n=p?pact(c).n:spellSlots(c)[d.t],i=+d.i;undo=null;
  const u=Math.min(p?c.pactUsed:c.used[d.t],n),nu=i<n-u?u+1:u-1;if(p)c.pactUsed=nu;else c.used[d.t]=nu},
 arc(v,d){ch().arcUsed[d.v]=ch().arcUsed[d.v]?0:1},
 short(){const c=ch(),t=c.tk;mark('Short rest taken.');palRest(c,'short');undo.t+=rlSay(rlClear(c,'short'));c.pactUsed=0;
  for(const f of feats5(c))if(f.back&&t.use[f.key])t.use[f.key]=f.back==='all'?0:Math.max(0,Math.min(f.max,t.use[f.key])-f.back);
  for(const o of t.own)if(o.back==='short')o.used=0;else if(o.one&&o.used)o.used--;for(const k in c.freeUsed)if(freeBack(c,k)==='short')delete c.freeUsed[k];t.on=t.on.filter(o=>!/round|minute|1 hour/i.test(o.d))},
 long(){mark('Long rest. HP, slots and hit dice are back.');const c=ch(),t=c.tk;undo.t+=wsEnd(c)+palRest(c,'long')+rlSay(rlClear(c,'long'));t.cur=null;t.tmp=t.ok=t.bad=0;t.hd={};t.use={};{const W=c.mods.filter(m=>m.lr&&m.on);for(const m of W)m.on=0;if(W.length)undo.t+=` Switched off: ${W.map(m=>m.n).join(', ')}.`}const R=[];for(const o of t.own)if(o.back==='short'||o.back==='long'){const q=o.back==='long'&&o.rc?regainOf(o.rc):null;if(!q)o.used=0;else if(!q.dice)o.used=Math.max(0,(o.used||0)-q.lo);else if(o.used>0){o.due=1;if(!offTrack(c,o))R.push(o.n)}}if(R.length)undo.t+=` Roll for the charges of ${R.join(' and ')}.`;if(t.own.some(o=>o.back==='dawn'&&o.used&&!offTrack(c,o))||Object.keys(c.freeUsed).some(k=>c.freeUsed[k]&&freeBack(c,k)==='dawn'))undo.t+=' Tap Dawn for your items.';{const m=maxHp(c);t.mh=t.mh.filter(o=>o.stay);if(m!==maxHp(c))undo.t+=` Your max HP is ${mhSum(c)?'now':'back to'} ${maxHp(c)}.`;const L=t.mh.filter(o=>!o.off&&(o.v||o.roll)).map(o=>o.n);if(L.length)undo.t+=` Still counting for max HP: ${L.join(', ')}. Tap End when it is over.`}t.on=t.on.filter(o=>/24 hour|day|dispel/i.test(o.d));c.pactUsed=0;c.used.fill(0);delete c.xs;c.arcUsed={};for(const k in c.freeUsed)if(/^(short|long)$/.test(freeBack(c,k)))delete c.freeUsed[k];c.con=[]},
 cid(v,d){const c=ch(),k=c.classes[d.i],ids=Object.keys(CLASSES).filter(x=>x===k.id||!c.classes.some(y=>y.id===x)&&(!isOwn({id:x})||!isOwn(k)&&x===freeOwn(c)));undo=null;k.id=ids[(ids.indexOf(k.id)+ +d.d+ids.length)%ids.length];k.sub='';delete k.subn;delete k.alw;delete k.later;for(const x of['book','bx','mm','cast','cl','ca','nm','hd','ty','cn','pd','ml','src','me'])delete k[x]},
 clv(v,d){const c=ch(),k=c.classes[d.i],n=k.lv+ +d.d;undo=null;if(n>=1&&(d.d<0||totalLevel(c)<20))k.lv=n},
 spc(v,d){const s=ch().species;undo=null;delete s.nm;s.id=cyc(Object.keys(SPECIES),s.id,d.d);s.lin=Object.keys(SPECIES[s.id].lins||{})[0]||'';elf()},
 lin(v,d){const s=ch().species;undo=null;s.lin=cyc(Object.keys(SPECIES[s.id].lins),s.lin,d.d);elf()},
 sab(v,d){const s=ch().species;undo=null;s.ab=cyc(INT_WIS_CHA,s.ab,d.d)},
 fab(v,d){const f=ch().feats[d.i];undo=null;delete f.q;f.ab=cyc(INT_WIS_CHA,f.ab,d.d)},
 fadd(v,d){const c=ch(),f=APP&&fto(d.v);if(f){v.tab='char';return edit(v,{kind:'feat',dbf:f.n,n:f.n,x:plainX(f.x)})}mark(`${d.v} added.`);c.feats.push({id:d.v,ab:best(c)});v.tab='char'},
 frm(v,d){const c=ch();mark(`${c.feats[d.i].id} deleted.`);c.feats.splice(d.i,1)},
 csub(v,d){const k=ch().classes[d.i],o=['',...Object.keys(CLASSES[k.id].subs)];undo=null;k.sub=o[(o.indexOf(k.sub)+ +d.d+o.length)%o.length]},
 addc(){const c=ch();undo=null;c.classes.push({id:Object.keys(CLASSES).find(x=>!c.classes.some(y=>y.id===x)),lv:1,sub:''})},
 rm(v,d){const c=ch();mark('Class deleted.');c.classes.splice(d.i,1)},
 reset(){mark('Character reset.');const o=(!APP&&samples()[st.cur])||(ch().imp&&(APP?cleanChar:tidy)(JSON.parse(ch().imp)));if(o)st.chars[st.cur]={...o,...(ch().imp?{imp:ch().imp}:{})};if(!APP&&st.cur===1&&!spell(HADAR.n))st.lib.push({...HADAR})},
 del(v){const n=v.sel.n;mark(`${n} deleted for every character.`);st.lib=st.lib.filter(s=>s.n!==n);for(const c of st.chars)for(const k in c.prep)c.prep[k]=c.prep[k].filter(x=>x!==n);for(const c of st.chars)for(const k of c.classes)if(k.book)k.book=k.book.filter(x=>x!==n);for(const x of Object.values(V))if(x.sel?.n===n){x.sel=null;x.open=false}},
 unedit(v){const n=v.sel.n;mark(`${n} is back to the free rules version.`);scRename(n,nmOf(n),n);st.lib=st.lib.filter(s=>s.n!==n)},
 // Stops at the first one that needs a person.
 saveAll(v){let n=0;for(;;){const more=v.queue?.length;v.err='';act.saveSpell(v);if(v.err)break;n++;if(!more)break}
  say(`${n} spell${n===1?'':'s'} saved`,v.err?'<p>The one on the screen needs a fix before it can be saved.</p>':'<p>Open any of them to check it, or tap “Edit this spell” to fix it.</p>')},
 pladd(v){const o=v.pl,own=!Object.hasOwn(CLASSES,o.cls),A=o.F.filter(q=>!o.off.includes(q.n)),nm=upper(o.cls),S=n=>`${n} spell${n===1?'':'s'}`;mark(A.length?`${S(A.length)} added.`:`Marked ${nm}.`);
  for(const n of o.tag){const s=st.lib.find(s=>s.n===n);if(own)s.oc=[...new Set([...(s.oc||[]),o.cls])];else s.c=[...new Set([...s.c,o.cls])];const q=findSpell(n,o.L);if(q&&isBlank(s)&&s.s==='Your own')s.s=q.s}
  for(const q of A)st.lib.push({n:q.n,own:1,l:q.l,s:q.s,c:own?[]:[o.cls],...(own?{oc:[o.cls]}:{}),t:q.t||'Not entered',r:q.r||'Not entered',d:q.d||'Not entered',k:q.k||'Not entered',con:q.con,rit:q.rit,a:q.a,x:blankText,up:'',blank:1});
  // A class of the player's own keeps its free-rules spells in its own list.
  if(own)for(const c of st.chars)for(const k of c.classes)if(isOwn(k)&&String(k.nm||'').trim().toLowerCase()===o.cls)k.ml=[...new Set([...(k.ml||[]),...o.free])];
  const c=casters().find(c=>own?String(c.nm||'').trim().toLowerCase()===o.cls:listId(c)===o.cls);v.pl={cls:o.cls};v.draft={raw:''};v.open=false;
  if(c&&A.length){v.tab='choose';v.cc=c.id;v.bk1=c.id==='wizard'?'1':'';v.tp=v.kp=v.kpr=v.kpu=v.qp='';v.cls=[...chooseState(v).lv];v.kpd=bareP(v)?'d':'';v.pg={}}else toDb(v);
  say(A.length?`${S(A.length)} added`:`Marked ${nm}`,A.length?c?'<p>They are listed here under “Needs description”. Open one, then paste or add a picture of it. Levels this character cannot cast yet are not shown.</p>':`<p>To work through them, open Prepare with a character that is ${/^[AEIOU]/.test(nm)?"an":"a"} ${esc(nm)}, and use the filter “Needs description”.</p>`:'<p>You have every spell on this list.</p>')},
 saveSpell(v){const d=v.draft,was=d.old?spell(d.old):undefined,shown=d.n.trim(),free=!!was&&!!srdOf(was.n),n=free?was.n:shown,nm=free&&shown!==n?shown.slice(0,200):'',l=+d.l,bad=t=>{v.err=t;v.pg.add=0};undo=null;
  if(!shown)return bad('Give the spell a name.');if(/(…|\.\.\.)$/.test(shown))return bad('The name is cut off. Type the rest of it, then save.');
  if([...st.lib,...SP].some(s=>s.n!==d.old&&[s.n,s.nm].some(x=>x&&x.toLowerCase()===shown.toLowerCase())))return bad('There is already a spell with that name.');
  const mine=!v.scf&&!d.old&&casters().length?chooseState(v).c:null,own=mine&&isOwn(mine)?mine:null;if(!d.c.length&&!d.oc?.length&&!v.scf&&!own&&!st.lib.some(x=>x.n===d.old&&!x.c.length))return bad('Pick at least one class that can use it.');
  const E=[];let cu;const D0=was&&!v.read&&l===was.l?toDraft(was):0,same=D0&&[0,1,2].every(i=>['fl','fb','fi'].every(k=>String(d[k+i]??'')===String(D0[k+i])));
  for(let i=0;!same&&i<(l?3:1);i++){const lab=String(d['fl'+i]||'').trim(),b=!l&&/ or /i.test(d['fb'+i]||'')?d['fb'+i].split(/ or /i).every(x=>x.trim()&&amount(x)):amount(d['fb'+i]);if(!b)return bad('Write amounts like 3d6, 2d8 + mod or 5.');
   if(!l){const T=String(d.fi0||'').split(',').map(x=>x.trim()).filter(Boolean);if(T.length&&T.length!==3)return bad('Give three amounts, for levels 5, 11 and 17.');if(d.fb0)cu=[lab||'Effect',[d.fb0.trim(),...(T.length?T:Array(3).fill(d.fb0.trim()))]];break}
   const u=amount(d['fi'+i]);if(!u||u[1].length)return bad('Write the amount per slot level like 1d6 or 5.');
   if(b[0]===''&&u[0]==='')continue;
   if(typeof b[0]==='number'&&typeof u[0]==='string'&&u[0]||typeof u[0]==='number'&&typeof b[0]==='string')return bad('Use dice for both amounts, or plain numbers for both.');
   E.push([lab||'Effect',b[0],u[0]||0,...b[1]])}
  if(String(d.sb||'').trim()&&!sbRead(d.sb))return bad('The stat block needs a name on its first line and a line with its HP.');
  const keep=was&&l===was.l?(was.u||[]).filter(e=>typeof e[1]==='object'):[];
  const s={n,...(nm?{nm}:{}),own:1,l,s:d.s||was?.s||'Your own',c:[...d.c],t:d.t||'Not entered',r:d.r||'Not entered',d:d.d||'Not entered',k:d.k||'Not entered',con:+d.con,rit:+d.rit,a:d.a,x:reText(d.x||'',was?.x),up:reText(d.up||'',was?.up),...(d.oc?.length?{oc:[...d.oc]}:{}),...(String(d.bk||'').trim()?{bk:String(d.bk).trim().slice(0,90)}:{}),...(String(d.sb||'').trim()?{sb:String(d.sb).trim().slice(0,20000)}:{})};
  if(same){if(was.cu)s.cu=was.cu;if(was.u)s.u=was.u}else if(cu)s.cu=cu;if(!same&&l&&E.length+keep.length)s.u=[...E,...(v.read?[]:keep)];
  st.lib=[...st.lib.filter(x=>x!==was),s];
  if(was&&free)scRename(n,dn(was),shown);
  if(was&&was.n!==n)for(const c of st.chars){for(const k in c.prep)c.prep[k]=c.prep[k].map(x=>x===was.n?n:x);for(const x of c.con)if(x.n===was.n)x.n=n;for(const o of c.tk.own)for(const e of o.sp||[])if(e[0]===was.n)e[0]=n;for(const o of[...c.tk.items,...c.sh.eq])if(o.sc===was.n){o.sc=n;if(o.n.startsWith('Spell Scroll: '+was.n)){if(!o.o&&!o.of)o.of=o.n;o.n=o.n.replace(was.n,()=>n)}}for(const k in c.swp)if(c.swp[k]===was.n)c.swp[k]=n;for(const g of c.gear)g.spells=g.spells.map(x=>x===was.n?n:x);for(const k of c.classes)if(k.book)k.book=k.book.map(x=>x===was.n?n:x);for(const k of c.classes)for(const y of['alw','ml'])if(k[y])k[y]=k[y].map(x=>x===was.n?n:x);rekey(c,k=>k.endsWith('|'+was.n)?k.slice(0,-was.n.length)+n:k)}
  if(own&&!d.c.some(x=>listsFor(own).includes(x))&&!ownList(own,s))(own.ml??=[]).push(n);
  const c=ch(),at=readyAll().find(q=>q.s===s)?.c,k=at||own||casters().find(x=>d.c.includes(listId(x)))||casters().find(x=>ownList(x,s));
  if(k&&k.id==='wizard'&&l&&!was&&!v.scf)setBook(k,n,true);
  if(k&&!at&&!was&&!v.scf&&!(k.id==='wizard'&&v.bk1)&&can(k,s)){const[a,b]=count(k,kind(k,s));if(a<b)(c.prep[k.id]??=[]).push(n)}
  if(v.scf){giveScroll(v,n);if(v.queue?.length){nextRead(v);return}v.read=null;return}
  if(v.queue?.length){nextRead(v);return}
  v.read=null;if(v.am)return toDb(v,n);
  v.tab='choose';// The levels, filters and class the player had picked stay as they were.
  const cur=chooseState(v).c,to=cur&&(v.sel?.n===d.old&&d.old||!cur.ex&&(d.c.includes(listId(cur))||ownList(cur,s)))?cur.id:k?.id;if(to){v.cc=to;if(!v.cls)v.cls=[l];v.sel={n,c:to};v.open=true}}};
{const f=act.esave;act.esave=(v,d)=>{if(v.draft.kind==='pal')return palSave(v);const c=ch(),was=usedIds(c);tracked='';const D=v.draft,db=APP&&/^(item|eq)$/.test(D.kind)&&D.k===undefined&&D.db==='1';f(v,d);tracked=trackNew(c,was);if(db&&v.tab!=='edit'&&!v.err){const t=toDbItem(D);if(t&&undo)undo.t+=t}}}
// Anything called Delete asks first.
let yes=null;
function ask(n,why,go,verb='Delete'){yes=go;const q=verb==='Delete'?`Delete ${esc(n)}?`:esc(n);$('report').innerHTML=`<div role="alertdialog" aria-label="${q}"><h2>${q}</h2><p>${esc(why)}</p><button id="rep-y">${verb}</button><button id="rep-x">${verb==='Delete'?'Keep it':'Cancel'}</button></div>`;$('report').hidden=false;$('rep-x').focus({preventScroll:true})}
const UNDO='You can tap Undo right after, but not later.';
for(const[k,q]of Object.entries({
 cdel:(v,d)=>[st.chars[d.i].name||label(st.chars[d.i]),'Its hit points, spells, gear, notes and changes go with it. '+UNDO],
 edel:v=>/^(use|lim)$/.test(v.draft.kind)?null:[({own:ch().tk.own,item:ch().tk.items,eq:ch().sh.eq,atk:ch().sh.atk,feat:ch().sh.feat,mod:ch().mods,def:ch().defs,src:{[v.draft.k]:{n:v.draft.kind==='src'?ch().gear.find(g=>g.k===v.draft.k)?.n:''}}}[v.draft.kind][v.draft.k]).n||'this defense',(v.draft.kind==='src'?'Its spells go with it. ':v.draft.kind==='eq'?goesToo(ch().sh.eq[v.draft.k]):'')+UNDO],
 grm:(v,d)=>[ch().gear[d.i].n,'Its spells go with it. '+UNDO],
 frm:(v,d)=>[ch().feats[d.i].id,'Its spells go with it. '+UNDO],
 rm:(v,d)=>{const k=ch().classes[d.i].id;return[k==='non-caster'?'this class':cname(ch().classes[d.i]),'Its levels and prepared spells go with it. '+UNDO]},
 reset:()=>APP?['Go back to the last import?','This undoes everything you changed or added on this character since then, and refills it. '+UNDO,'Go back']:null,
 mdel:(v,d)=>[ch().mods[d.i].n,UNDO],
 pdel:(v,d)=>[palBy(d.i).n,UNDO,'Remove'],
 bdel:(v,d)=>[bagsOf().find(b=>b.k===+d.i).n,`What is in it goes to the ${bagsOf()[0].n}. `+UNDO],
 ddel:(v,d)=>[ch().defs[d.i].to.join(', '),UNDO],
 swd:(v,d)=>[d.n,(d.k.startsWith('eq:')?goesToo(ch().sh.eq[d.i]):'')+UNDO],
 hdel:(v,d)=>{const o=hiddenList().find(o=>o.k===d.k);return o&&[o.n,(o.K==='eq'?goesToo(ch().sh.eq.find(y=>'eq:'+idOf(y)===o.k)):'')+UNDO]},
 unedit:v=>[`Go back to the free rules version of ${nmOf(v.sel.n)}?`,'Your changes to this spell are removed. '+UNDO,'Go back'],del:v=>[v.sel.n,'It is deleted for every character. '+UNDO]})){const f=DEL[k]=act[k];act[k]=(v,d)=>{const w=q(v,d),D={...d};if(!w)return f(v,D);ask(w[0],w[1],()=>{f(v,D);all()},w[2])}}
document.addEventListener('click',e=>{
 if(yes&&!$('report').hidden&&!e.target.closest('#report')){yes=null;$('report').hidden=true;return}
 const b=e.target.closest('button');if(!b||!SP.length)return;const d=b.dataset;
 if(d.char){st.cur=+d.char;undo=null;fresh1();return all()}
 if(d.coinp){const k=d.coinp;const P=/^(item|eq):/.exec(k);if(P){const o=scList(P[1]).find(o=>P[0]+idOf(o)===k);if(o)o.q=+d.v}else ch().sh.coin[k]=+d.v;for(const x of b.parentNode.querySelectorAll('button'))x.setAttribute('aria-pressed',x===b);return all()}
 if(b.id==='rep-b'){const f=both;yes=both=null;$('report').hidden=true;f?.();return}
 if(d.clr){const i=b.parentNode.querySelector('input');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));i.focus({preventScroll:true});e.preventDefault();return}
 if(d.a==='fshut')return fltShut();
 if(d.a==='lj')return lvJump(b);
 if(d.a==='bfold'){const b=ownBags(ch()).find(b=>b.k===+d.i);if(b.f)delete b.f;else b.f=1;save();return draw(e.target.closest('[data-dev]').dataset.dev)}
 if(d.a==='col')return setCol(d.k,d.v);
 if(d.pic)return void picGo(d.pic);
 if(b.dataset.dif){if(pend)settle(b.dataset.dif,!!b.dataset.all);return}
 if(b.id==='rep-y'){const f=yes;yes=null;$('report').hidden=true;f?.();return}
 if(b.id==='rep-x'){yes=null;clipN++;if($('rep-t')){last=null;shots++;SHOT.stop()}$('report').hidden=true;if(b.closest('[role=alertdialog]')?.querySelector('[data-sum]'))summon=null;else if(b.closest('[role=alertdialog]')&&temp&&!summon)temp=null;else palAsk();tempAsk();return}
 if(b.dataset.tmp!==undefined&&temp)return tempIn(+b.dataset.tmp);
 if(b.dataset.sum!==undefined&&summon)return palChosen(b.dataset.sum);
 if(b.id==='drop'){if(b.dataset.sure){st.chars.splice(st.cur,1);st.cur=0;undo=null;fresh1();$('report').hidden=true;delete b.dataset.sure;b.textContent='Remove imported character';all()}else{b.dataset.sure=1;b.textContent='Tap again to remove'}return}
 if(d.size){st.size=d.size;if(/[ai]/.test(d.size))st.look='lcd';return all()}
 if(d.look){st.look=d.look;return all()}
 const el=b.closest('[data-dev]');if(!el||!d.a)return;const v=V[el.dataset.dev];
 if(el.id==='fpan'&&!v.fo)return;
 if(wide&&TOPEN.has(d.a)&&!b.closest('.sub')&&!PG[v.tab])v.tab=baseOf(v);
 if(d.a==='pg')return page(v,b.closest('.pane'),+d.d);
 if(pass[d.a]){if(undo&&d.a!=='lvl')undo=null;pass[d.a](v,d);draw(v.id);return}
 act[d.a]?.(v,d);all()});
document.addEventListener('change',e=>{if(e.target.dataset.dbf){const v=V[e.target.closest('[data-dev]').dataset.dev],d=v.draft,K=e.target.dataset.dbf,n=e.target.value;if(d&&n){if(K==='feat'){const f=fto(n);d.n=f.n;d.x=plainX(f.x);d.dbf=f.n;delete d.fa;delete d.b}else{const r=gearAtk(ch().sh.eq[+n]);if(r)Object.assign(d,r)}draw(v.id)}return}if(e.target.dataset.col)return setCol(e.target.dataset.col,e.target.value);if(e.target.dataset.xp){V.m.xp=e.target.value;return}if(e.target.dataset.sv){const v=V[e.target.closest('[data-dev]').dataset.dev];v.srd[e.target.dataset.sv]=e.target.value;return draw(v.id)}if(e.target.dataset.bagof){act.bmove(V[e.target.closest('[data-dev]').dataset.dev],{i:e.target.dataset.bagof,k:e.target.value});return all()}if(e.target.dataset.a!=='src')return;const v=V[e.target.closest('[data-dev]').dataset.dev];v.cc=e.target.value;v.cls=null;draw(v.id)});
document.addEventListener('input',e=>{const D=e.target.dataset;if(D.pf){const v=V[e.target.closest('[data-dev]').dataset.dev];v.pal[D.pf]=e.target.value;const F=e.target.closest('.pane').querySelector('[data-a=pput]');F.outerHTML=/<button class="go".*<\/button>/.exec(palFoot(v))[0];return}if(D.fq)return spType(e.target);if(D.pq){const el=e.target.closest('[data-dev]'),v=V[el.dataset.dev];v.pal.f=e.target.value;v.pg.padd=0;const B=el.querySelector('[data-padl]');B.innerHTML=palList(v);B.closest('.flow').scrollTop=0;return}if(D.col)return setCol(D.col,e.target.value);if(D.rq){const el=e.target.closest('[data-dev]'),v=V[el.dataset.dev];v.rq=e.target.value;const B=el.querySelector('[data-refs]');B.innerHTML=refList(v,wide?refBtn(v):refRow);B.closest('.flow').scrollTop=0;return}if(D.sq){const el=e.target.closest('[data-dev]'),v=V[el.dataset.dev];v.srd.s=e.target.value;v.pg.srd=0;const B=el.querySelector('[data-srd]');B.innerHTML=srdList(v);B.closest('.flow').scrollTop=0;return}if(D.cq){const el=e.target.closest('[data-dev]'),v=V[el.dataset.dev];v.scq.s=e.target.value;v.pg.scp=0;const B=el.querySelector('[data-scl]');B.innerHTML=scRows(v);B.closest('.flow').scrollTop=0;return}if(D.sv)return;if(D.spn){const s=ch().species,n=e.target.value.trim();if(n)s.nm=n.slice(0,40);else delete s.nm;save();return}if(D.coin){ch().sh.coin[D.coin]=Math.max(0,parseInt(e.target.value.replace(/\D/g,''))||0);save();return}if(D.about){ch().sh.about[D.about]=e.target.value;save();return}if(e.target.dataset.name){const c=ch(),n=e.target.value,b=document.querySelector('.who b');c.name=n;if(b)b.textContent=n.trim()||label(c);save();return}if(e.target.dataset.note){ch().tk.notes=e.target.value;save();return}const f=e.target.dataset.f,el=e.target.closest('[data-dev]');if(f&&el)V[el.dataset.dev].draft[f]=e.target.value});
// A row has one or two actions on each side. A short swipe shows them and a long one does the outer one at once.
// To the left that is Hide and Delete, or the only one that fits the row. A long press shows the same.
if(APP){
 let D=null,open=null,mute=0;const W=88;
 // The outer action first. x above 0 uncovers the right side, below 0 the left.
 const does=(r,L)=>{const S=r.dataset,n=S.hn,hide={a:'hide',t:'Hide',k:S.h,n};return L?[{a:S.r,t:S.rl,i:S.ri},...(S.r2?[{a:S.r2,t:S.rl2,i:S.ri}]:[])]:S.l?[{a:S.l,t:S.ll,i:S.li},...(S.l2?[{a:S.l2,t:S.ll2,i:S.li}]:[])]:S.del?[{a:'swd',t:'Delete',k:S.h,n,i:S.del},hide]:[hide]},
  run=(r,L)=>{const{t,...d}=does(r,L)[0];(act[d.a]||pass[d.a])(V[r.closest('[data-dev]').dataset.dev],d)},
  long=(r,go)=>r.offsetWidth*(does(r,go<0).length>1?.62:.5),
  put=(r,x,ease)=>{r.style.transition=ease?'transform .18s':'none';r.style.transform=x?`translateX(${-x}px)`:'';if(!x)return;const L=x<0,A=does(r,L),w=Math.abs(x),far=w>long(r,L?-1:1),h=Math.max(W,w/2),side=L?'right':'left';
   r.querySelectorAll(L?':scope>.hideb:not(.lft)':':scope>.lft').forEach(b=>b.remove());
   A.forEach(({t,...d},i)=>{const c='hideb'+(L?' lft':'')+(A.length>1?' two':'')+(i?' in':''),b=r.querySelector(i?':scope>.in':':scope>.hideb:not(.in)')||r.appendChild(document.createElement('button'));b.className=c;for(const k in d)if(d[k]!==undefined)b.dataset[k]=d[k];b.textContent=t;b.setAttribute('aria-label',t+' '+r.dataset.hn);
    // Past the point where letting go acts, the outer button fills the gap, so it is clear what will happen.
    if(A.length<2)b.style.width=Math.max(W,w)+'px';else if(i){b.style.width=h+'px';b.style.visibility=far?'hidden':''}else{b.style.width=(far?w:h)+'px';b.style[side]=far?'100%':`calc(100% + ${h}px)`}})},
  rest=(r,go)=>does(r,go<0).length*W*go,
  shut=()=>{const r=open;open=null;if(r?.isConnected){put(r,0,1);r.querySelectorAll(':scope>.hideb').forEach(b=>b.remove())}},
  end=()=>{clearTimeout(D?.t);D=null},peek=r=>{end();if(open!==r)shut();put(r,rest(r,1),1);open=r;mute=1};
 // On a computer the same actions are in a small menu, from the button at the end of the row or a right click.
 let menu=null,from=null;
 const unmenu=()=>{menu?.remove();menu=null},tomenu=(r,x,y)=>{unmenu();shut();const A=[...(r.dataset.r?does(r,true):[]),...(r.dataset.ct?[{a:'totrack',t:'Move to consumables',i:r.dataset.ri}]:[]),...does(r,false).reverse()],g=menu=document.createElement('div');from=r;g.className='mm';g.setAttribute('role','menu');g.setAttribute('aria-label',r.dataset.hn);
   for(const{t,...d}of A){const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=t;for(const k in d)if(d[k]!==undefined)b.dataset[k]=d[k];if(/^(Delete|Remove)$/.test(t))b.className='del';g.appendChild(b)}
   r.closest('.scr').appendChild(g);g.style.left=Math.max(8,Math.min(innerWidth-g.offsetWidth-8,x-g.offsetWidth))+'px';g.style.top=Math.max(8,Math.min(innerHeight-g.offsetHeight-8,y))+'px';g.firstChild.focus()};
 document.addEventListener('click',e=>{const b=e.target.closest('.mo');if(!b){if(menu&&!e.target.closest('.mm'))unmenu();return}e.stopPropagation();const q=b.getBoundingClientRect(),r=b.closest('[data-h]'),same=menu&&from===r;same?unmenu():tomenu(r,q.right,q.bottom+2)},true);
 document.addEventListener('keydown',e=>{if(!menu)return;const B=[...menu.children],i=B.indexOf(document.activeElement);if(e.key==='Escape'){e.stopImmediatePropagation();unmenu();from?.querySelector('.mo')?.focus()}else if(/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();B[(i+(e.key==='ArrowDown'?1:-1)+B.length)%B.length].focus()}});
 document.addEventListener('scroll',unmenu,true);
 // Holding a gear item picks it up. Everything but the containers is hidden meanwhile, so they are all close by.
 // The row stays in the page, out of sight, because the finger's events belong to it.
 let M=null;
 const zoneAt=(x,y)=>document.elementFromPoint(x,y)?.closest('.moving>[data-bag]'),
  lift=()=>{const{r,x,y,id}=D;clearTimeout(D.t);D=null;shut();const f=r.closest('.flow'),g=document.createElement('div');M={r,f,g,id,x0:x,y0:y,x,y,top:f.scrollTop,from:r.closest('[data-bag]')};mute=1;g.className='ghost';g.textContent=r.dataset.hn;f.closest('.scr').appendChild(g);r.classList.add('held');M.from.classList.add('from');f.classList.add('moving');f.classList.toggle('noct',!r.dataset.ct);f.scrollTop=0;carry();M.tick=setInterval(edge,16)},
  carry=()=>{const{g,x,y}=M,w=g.offsetWidth;g.style.transform=`translate(${Math.max(8,Math.min(innerWidth-w-8,x-w/2))}px,${Math.max(8,y-g.offsetHeight-14)}px)`;const z=M.far&&zoneAt(x,y)||null;if(z!==M.z){M.z?.classList.remove('over');z?.classList.add('over');M.z=z}},
  // Near the top or bottom edge the list of containers scrolls by itself.
  edge=()=>{const b=M.f.getBoundingClientRect(),up=b.top+56-M.y,dn=M.y-b.bottom+56,d=up>0?-up:dn>0?dn:0;if(!M.far||!d)return;const t=M.f.scrollTop;M.f.scrollTop+=Math.max(-10,Math.min(10,d/5));if(M.f.scrollTop!==t)carry()},
  drop=ok=>{const{r,f,g,z,from,top,tick}=M;M=null;clearInterval(tick);g.remove();r.classList.remove('held');from.classList.remove('from');z?.classList.remove('over');f.classList.remove('moving');f.scrollTop=top;if(!ok||!z||z===from||!r.isConnected)return;
   const v=V[r.closest('[data-dev]').dataset.dev],i=r.dataset.ri,k=z.dataset.bag,on=!!ch().sh.eq[i]?.w;act[k==='t'?'totrack':k==='w'||on?'equip':'bmove'](v,k==='w'?{i}:on?{i,to:k}:{i,k});all()};
 document.addEventListener('pointerdown',e=>{if(M){if(e.pointerId!==M.id)drop(false);return}const r=e.target.closest('[data-h]');mute=0;if(open&&!e.target.closest('.hideb')){const same=open===r;shut();if(same){mute=1;return}}
  if(!r||e.button||e.target.closest('.hideb,.mo,.mm,input,textarea'))return;
  D={r,x:e.clientX,y:e.clientY,id:e.pointerId,go:0,dx:0,t:setTimeout(()=>{if(D&&!D.go)r.dataset.h.startsWith('eq:')&&r.closest('[data-bag]')?lift():peek(r)},450)}});
 document.addEventListener('pointermove',e=>{if(M){if(e.pointerId!==M.id)return;M.x=e.clientX;M.y=e.clientY;if(Math.hypot(M.x-M.x0,M.y-M.y0)>12)M.far=1;return carry()}if(!D||e.pointerId!==D.id)return;const dx=D.x-e.clientX,dy=Math.abs(e.clientY-D.y);
  if(!D.go){const ax=Math.abs(dx);if(dy>10&&e.pointerType==='mouse'&&D.r.dataset.h.startsWith('eq:')&&D.r.closest('[data-bag]')){lift();M.x=e.clientX;M.y=e.clientY;M.far=1;return carry()}if(dy>10||dx<-10&&!D.r.dataset.r)return end();if(ax<10||ax<dy*1.3)return;D.go=dx<0?-1:1;mute=1;clearTimeout(D.t)}
  D.dx=Math.max(0,dx*D.go-10);put(D.r,D.dx*D.go)});
 document.addEventListener('pointerup',e=>{if(M){if(e.pointerId!==M.id)return;M.x=e.clientX;M.y=e.clientY;carry();return drop(true)}if(!D||e.pointerId!==D.id)return;const{r,go,dx}=D;end();if(!go)return;
  if(dx>long(r,go)){run(r,go<0);return all()}
  open=r;if(dx>W*.4)put(r,rest(r,go),1);else shut()});
 document.addEventListener('keydown',e=>{if(M&&e.key==='Escape')drop(false)});
 document.addEventListener('pointercancel',()=>{if(M)return drop(false);const r=D?.go&&D.r;end();if(r){open=r;shut()}});
 // Once a swipe has begun it is ours, so the page neither scrolls nor flings with it.
 document.addEventListener('touchmove',e=>{if((D?.go||M)&&e.cancelable)e.preventDefault()},{passive:false});
 document.addEventListener('contextmenu',e=>{const r=e.target.closest('[data-h]');if(r&&!e.target.closest('input,textarea')){e.preventDefault();if(M||D&&r.dataset.h.startsWith('eq:')&&e.pointerType!=='mouse')return;if(mouse()){end();tomenu(r,e.clientX,e.clientY);return}if(open!==r)peek(r);mute=e.pointerType==='mouse'?0:1}});
 // Lifting the finger after a swipe is not a tap.
 document.addEventListener('click',e=>{if(mute&&e.detail){e.stopPropagation();e.preventDefault()}mute=0},true)}
// Return puts the keyboard away, so the buttons at the bottom show.
document.addEventListener('keydown',e=>{if(APP&&e.key==='Enter'&&e.target.matches('input[data-bt],input[data-q],input[data-f],input[data-sq],input[data-pq],input[data-pf],input[data-cq],input[data-rq],input[data-fq]'))e.target.blur()});
// The filter panel closes with a tap beside it, a swipe down on its top, or Escape.
if(APP){const P=$('fpan');let y0=null;P.addEventListener('click',e=>{if(e.target.dataset.fpx)fltShut()});
 P.addEventListener('touchstart',e=>{y0=e.target.closest('.fpb')&&P.querySelector('.fpb').scrollTop<1?e.touches[0].clientY:null},{passive:true});P.addEventListener('touchend',e=>{if(y0!==null&&e.changedTouches[0].clientY-y0>70){e.preventDefault();fltShut()}y0=null});
 document.addEventListener('keydown',e=>{if(!V.m.fo||$('report').hidden===false)return;if(e.key==='Escape'){e.stopImmediatePropagation();fltShut()}else if(e.key==='Tab'){const B=[...P.querySelectorAll('button:not(:disabled)')],i=B.indexOf(document.activeElement);if(i<0||i===(e.shiftKey?0:B.length-1)){e.preventDefault();B.at(e.shiftKey?-1:0).focus()}}})}
let tx=null;
document.addEventListener('touchstart',e=>{tx=e.target.closest('.flow')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx,P=e.target.closest('.pane');if(P&&!P.closest('.scrolls')&&Math.abs(dx)>50)page(V[P.closest('[data-dev]').dataset.dev],P,dx<0?1:-1)},{passive:true});
document.addEventListener('scroll',e=>{const f=e.target;if(f.classList?.contains('flow')&&f.closest('.scrolls'))V[f.closest('[data-dev]').dataset.dev].pg[f.closest('.pane').dataset.p]=f.scrollTop},true);
addEventListener('resize',fit);
if(APP){const turn=()=>{if(PG[V.m.tab]){relayout();if(SP.length&&!typing())draw('m');return}if((relayout()||flatOf()!==flat)&&SP.length)draw('m')};addEventListener('resize',turn);
 // The safe edges and the new size can settle a moment after the phone is turned.
 addEventListener('orientationchange',()=>{for(const t of[60,350,900])setTimeout(turn,t)})}
// Two tabs of the app share one storage. A change in one is taken over by the other, so that neither writes back old numbers.
if(APP)addEventListener('storage',async e=>{if(e.key!==KEY||!e.newValue||!SP.length)return;try{const n=JSON.parse(e.newValue);if(!Array.isArray(n.chars))return;
 if(n.ext!==undefined){let k={id:ext,s:extS};if(n.ext!==ext){k=await window.KEEP.get();if(!k||localStorage.getItem(KEY)!==e.newValue)return}const b=JSON.parse(k.s);ext=k.id;extS=k.s;delete n.ext;n.lib=b.lib||[];if(b.db)n.db=b.db}else{ext='';extS=null}for(const k in st)delete st[k];Object.assign(st,n);undo=null;for(const v of Object.values(V)){v.pad=v.pp=v.pc=null;if(v.tab==='edit'&&v.draft){v.tab='track';v.draft=null}}draw('m')}catch{}});
// A picture that is pasted or dropped is read at once when the open page says what it is. Pasting more on the form that came out of it
// adds to it, for a long spell. Only when it is not clear what it is, or when a form would lose what is in it, the pictures wait in a tray.
let pics=[],clipN=0;
const picKind=v=>{if(entKind(v))return'ent:'+entKind(v);const d=v.tab==='edit'&&v.draft;if(d)return{item:'item',eq:'item',feat:'item',sub:'sub',pal:'pal'}[d.kind]||'no';return/^(pal|padd)$/.test(v.tab)?'pal':/^(menu|dbadd|plist|spells|choose|add|paste|scp|scroll)$/.test(v.tab)||v.tab==='db'&&v.dk==='spell'?'spell':/^(new|lvl)$/.test(v.tab)?'no':''};
let last=null;
const moreHint=()=>mouse()?`<p>If the text goes on, copy the rest and press ${KEYV} now.</p>`:'';
function addPics(F){const v=V.m,R=$('report'),busy=!R.hidden&&!!$('rep-t'),tray=!R.hidden&&!!$('pics'),go=last&&(busy?!last.done:!tray&&!!last.D&&(v.tab==='frm'?v.fm===last.D:v.draft===last.D&&/^(add|edit)$/.test(v.tab))),dbp=/^(db|dbadd|frm|blist)$/.test(v.tab);
 if(!SP.length||!R.hidden&&!tray&&!go)return;if(!st.chars.length&&!(dbp&&picKind(v)!=='spell'))return say('Add a character first','<p>Import your sheet or make a new character. After that, pictures can be pasted on any tab.</p>');
 if(go){const N=F.filter(f=>!last.F.some(o=>o.size===f.size));if(!N.length)return;if(busy){shots++;SHOT.stop()}v.pfor=last.pfor;return picRead(last.k,[...last.F,...N].slice(0,12))}
 if(!tray){for(const o of pics)URL.revokeObjectURL(o.u);pics=[];const k=picKind(v),full=v.tab==='add'||v.tab==='edit'&&String(v.draft.x||'').trim();if(k&&k!=='no'&&!full)return picGo(k,F.slice(0,12))}
 for(const f of F)if(pics.length<12)pics.push({f,u:URL.createObjectURL(f)});picTray()}
function picRead(k,F){const v=V.m,me={k,F,pfor:v.pfor,D:null},e=/^ent:/.test(k);const run=e?readEnt(v,F,k.slice(4)):null;last=me;return(run||({spell:readShots,pal:readPal,sub:readSub}[k]||readItem)(v,F)).then(()=>{if(last===me){me.done=1;me.D=e?v.tab==='frm'&&v.fm?.rd?v.fm:null:/^(add|edit)$/.test(v.tab)?v.draft:null}})}
function picTray(){const v=V.m,k=picKind(v),n=pics.length,it=n>1?'them':'it';if(!n){$('report').hidden=true;return}
 if(k==='no')return say('Pictures cannot be read on this page','<p>Save or cancel what you are editing, then paste again.</p>');
 const B=k?[[k,`Read ${it}`]]:v.tab==='db'?DBK.filter(d=>d[0]!=='spell'||st.chars.length).map(([k,,t])=>[k==='spell'?k:'ent:'+k,up1(aK(t))]):[['spell','A spell'],['gear','An item'],['feat','A feature'],['pal','A companion']];
 $('report').innerHTML=`<div id="pics" role="dialog" aria-label="Pictures to read"><h2>${n===1?'1 picture':n+' pictures'} to read</h2><div class="pth">${pics.map((o,i)=>`<div><img src="${o.u}" alt="Picture ${i+1}"><button data-pic="-${i}" aria-label="Take out picture ${i+1}">×</button></div>`).join('')}</div><p>${k==='spell'||!k?'For a long spell, copy the rest of it and paste again before reading.':'If the text goes on, copy the rest and paste again before reading.'}</p>${k?'':'<p><b>What is it?</b></p>'}<div class="${k?'':'pk4'}">${B.map(([x,t])=>`<button class="yes" data-pic="${x}">${t}</button>`).join('')}</div><button id="rep-x">Cancel</button></div>`;$('report').hidden=false;$('report').querySelector('.yes').focus({preventScroll:true})}
function picGo(k,F=pics.map(o=>o.f)){const v=V.m;if(k[0]==='-'){const[o]=pics.splice(+k.slice(1),1);URL.revokeObjectURL(o.u);return picTray()}for(const o of pics)URL.revokeObjectURL(o.u);pics=[];$('report').hidden=true;undo=null;
 if(/^ent:/.test(k))return picRead(k,F);if(k==='spell'){viaMenu(v);v.shotFor='';v.pfor=v.scf?'':blankSel(v);return picRead(k,F)}
 if(v.tab!=='edit'){v.tab=baseOf(v);if(k==='gear'){v.tab='sheet';v.sub='gear';pass.enew(v)}else if(k==='feat'){v.tab='sheet';v.sub='feat';pass.fnew(v)}else palPass.pnew(v);draw(v.id)}
 return picRead(k,F)}
if(APP){
 document.addEventListener('paste',e=>{const D=e.clipboardData,F=[...(D?.files||[])].filter(f=>f.type.startsWith('image/'));if(!F.length||e.target.closest?.('input,textarea')&&D.getData('text/plain').trim())return;e.preventDefault();if($('report').querySelector('[data-clip]')){clipN++;$('report').hidden=true}addPics(F)});
 document.addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('Files')){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
 document.addEventListener('drop',e=>{const A=[...(e.dataTransfer?.files||[])];if(!A.length)return;e.preventDefault();const js=A.filter(f=>/\.json$/i.test(f.name));if(js.length){if($('report').hidden){const t=new DataTransfer();js.forEach(f=>t.items.add(f));$('one').files=t.files;$('one').dispatchEvent(new Event('change',{bubbles:true}))}return}const F=A.filter(f=>f.type.startsWith('image/')),pdf=A.find(f=>f.type==='application/pdf');if(F.length)return addPics(F);if(pdf&&$('report').hidden){const t=new DataTransfer();t.items.add(pdf);$('pdf').files=t.files;$('pdf').dispatchEvent(new Event('change',{bubbles:true}))}});
 // A number pad that is open takes typed digits.
 document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(!$('report').hidden){if(e.key==='Escape'&&$('rep-x')){e.preventDefault();$('rep-x').click()}return}const v=V.m,P=v.pad?['key','padb','padx','[data-a=padok]']:v.pp?['pkey','ppb','ppx','.go[data-a=ppok]']:null;if(!P||e.target.matches('input,textarea,select'))return;
  const a=/^\d$/.test(e.key)?0:e.key==='Backspace'?1:e.key==='Escape'?2:e.key==='Enter'?3:-1;if(a<0)return;
  if(a===3){if(e.target.closest?.('button')&&!/key|pad$/.test(e.target.dataset.a||''))return;e.preventDefault();const B=document.querySelectorAll('.scr .pad '+P[3]);if(B.length===1&&!B[0].disabled)B[0].click();return}
  e.preventDefault();pass[P[a]](v,{v:e.key});draw('m')});
 $('shot').addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';if(f.length&&SP.length&&V.m.shotFor==='ent'){V.m.shotFor='';return addPics(f)}if(f.length&&SP.length)({item:readItem,sub:readSub,pal:readPal}[V.m.shotFor]||readShots)(V.m,f)});
 for(const id of['one','fresh'])$(id).addEventListener('change',async e=>{const F=[...e.target.files];e.target.value='';if(!F.length)return;
  try{await readFiles(F,id==='fresh')}catch(x){say(x.friendly||'This file could not be read.','<p>Nothing was changed.</p>')}});
 $('bak').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>2e7)throw oops('This file is too large to be a backup.');const j=await readPart(f);if(j.kind)return importPart(j);const b=readBackup(JSON.stringify(j));mark('Backup restored.');undo.cur=st.cur;undo.was=JSON.stringify({...JSON.parse(undo.was),col:st.col||{}});Object.assign(st,b);fresh1();V.m.tab='menu';say('Backup restored',`<p>${b.chars.length} character${b.chars.length>1?'s':''} and ${b.lib.length} added spell${b.lib.length===1?'':'s'}${b.db?', with the database':''}. They replaced what was here. Tap Undo to go back.</p>`);all()}
  catch(x){say(x.friendly||'This file could not be read.','<p>Nothing was changed.</p>')}});
 document.addEventListener('visibilitychange',()=>{if(st.awake&&document.visibilityState==='visible')awake()});if(st.awake)awake();
 navigator.storage?.persist?.().catch(()=>{});
 // Works offline. A new version waits until it is tapped, so it never changes in the middle of a game.
 // A new version is looked for on opening, on coming back to the app, every two minutes while it is open, and from the menu.
 if(document.body.dataset.v)navigator.serviceWorker?.register('sw.js').then(r=>{let last=0,tries=0,skipped=null;
  const ask=()=>{if(r.waiting&&navigator.serviceWorker.controller){
   // The bar is a row of its own above the page, so it covers nothing. Put away, it stays away until the app is opened again or a newer version comes; Home still offers the update.
   const first=!takeNew;takeNew=()=>{if(V.m.draft&&/^(edit|add)$/.test(V.m.tab))return say('Save or cancel first','<p>Something is still being edited. Save or cancel it, then update.</p>');let done;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!done){done=1;location.reload()}});r.waiting?.postMessage('go')};
   $('update').onclick=()=>takeNew();$('later').onclick=()=>{skipped=r.waiting;$('upbar').hidden=true};$('upbar').hidden=skipped===r.waiting;if(first&&/^(menu|set)$/.test(V.m.tab))draw('m')}},
   watch=()=>{const w=r.installing;w?.addEventListener('statechange',()=>{ask();if(w.state==='redundant'&&!r.waiting&&tries++<8)setTimeout(()=>r.update().catch(()=>{}),15e3)})},look=()=>{if(document.visibilityState==='visible'&&Date.now()-last>5000){last=Date.now();r.update().then(ask,()=>{})}};
  ask();watch();r.addEventListener('updatefound',watch);for(const e of['visibilitychange','pageshow','focus','online'])(e==='visibilitychange'?document:window).addEventListener(e,look);setInterval(look,12e4);
  // Some browsers do not tell a page that stays open that a version has finished loading, so it is also looked at directly.
  setInterval(()=>{if(r.waiting&&document.visibilityState==='visible')ask()},4e3);
  checkNew=async()=>{try{await r.update();const w=r.installing;if(w)await new Promise(f=>{const t=setTimeout(f,3e4);w.addEventListener('statechange',()=>{if(w.state!=='installing'){clearTimeout(t);f()}})});ask();
   return r.waiting?'A new version is ready.':w?'The new version did not finish loading. Try again on a better connection.':'You have the newest version.'}catch{return'Could not check. Try again when you are online.'}}}).catch(()=>{});
}
fetch('beasts.json').then(r=>r.json()).then(j=>{BEASTS=j;if(SP.length)all()}).catch(()=>{});
fetch('items.json').then(r=>r.json()).then(j=>{ITEMS=j;if(SP.length)all()}).catch(()=>{});
fetch('spells.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(async j=>{SRDS=j;if(!(st.fig>=2)){st.fig=2;(st.lib||[]).forEach(refig)}all();
  // A new version may read more out of the entries a character was made from, so each one is worked out again once.
  if(APP&&st.apv!==NOTES[0][0]){st.chars.forEach((c,i)=>{if(!c.b)return;const was=JSON.stringify(c);try{apply(c)}catch{st.chars[i]=JSON.parse(was)}});st.apv=NOTES[0][0];save();all()}if(gone)say('Added entries are missing','<p>The browser removed the spells and database entries you added. Your characters are here. Restore your latest backup, or import the files again.</p>');await document.fonts?.ready;all()})
 .catch(()=>document.querySelectorAll('.scr').forEach(e=>e.innerHTML='<p style="padding:20px">The spell list did not load. Reload the page to try again.</p>'));
}
