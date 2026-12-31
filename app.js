{
const $=i=>document.getElementById(i),APP=document.body.dataset.app==='1',KEY=APP?'spell-tracker-app':'spell-tracker-1';
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Spell text carries a few plain tags. Everything is escaped, then only those come back.
const rich=t=>esc(t).replace(/&#60;(\/?(?:p|b|i|h4|table|tr|td|th))&#62;/g,'<$1>');
const cap=t=>t[0].toUpperCase()+t.slice(1),sg=n=>(n<0?'−':'+')+Math.abs(n);
const HADAR=null;
const mk=(classes,prep,o)=>({classes,prep,used:Array(9).fill(0),pactUsed:0,arcUsed:{},con:null,...o});
// Fills in what older saved characters lack. Ability modifiers used to sit on each class.
function tidy(c){c.freeUsed??={};c.gear??=[];c.feats??=[];c.species??={id:'Other species',lin:'',ab:'Charisma'};
 if(!c.abil){c.abil={Intelligence:0,Wisdom:0,Charisma:0};for(const k of c.classes)if(CLASSES[k.id].ab)c.abil[CLASSES[k.id].ab]=k.mod}
 c.tk??={};const t=c.tk;t.max??=0;t.cur??=null;t.tmp??=0;t.ok??=0;t.bad??=0;t.hd??={};t.use??={};t.own??=[];t.items??=[];t.on??=[];t.insp??=0;t.notes??='';
 return c}
const samples=()=>[
 mk([{id:'cleric',lv:9,mod:4,sub:'Life Domain'}],{cleric:['Sacred Flame','Guidance','Light','Thaumaturgy','Guiding Bolt','Healing Word','Shield of Faith','Spiritual Weapon','Hold Person','Spirit Guardians','Dispel Magic','Banishment','Guardian of Faith','Flame Strike']},{used:[1,1,1,0,0,0,0,0,0],con:{n:'Spirit Guardians',lv:3},
  tk:{max:75,cur:52,hd:{cleric:2},use:{'Channel Divinity':1},own:[{n:'Wand charges',max:7,back:'long',used:3}],items:[{n:'Healing Potion',q:3},{n:'Holy Water',q:2}]}})].map(tidy);
let SP=[],undo=null;
const fresh=()=>({cur:0,chars:APP?[]:samples(),lib:APP?[]:[{...HADAR}],size:'a',look:'lcd',v:5});
let st=fresh();
try{const s=JSON.parse(localStorage.getItem(KEY));if(APP?Array.isArray(s?.chars):s?.chars?.length)st=s}catch{}
const hot=window.claude?.hot;if(hot?.data?.chars)st=hot.data;
// Added spells used to belong to one character. Now every character shares one library.
const isBlank=s=>!!s.blank||/^<p>The PDF does not include/.test(s.x);
if(!st.lib){st.lib=[];for(const c of st.chars)for(const s of c.own||[]){const i=st.lib.findIndex(o=>o.n===s.n);if(i<0)st.lib.push(s);else if(isBlank(st.lib[i])&&!isBlank(s))st.lib[i]=s}}
for(const c of st.chars){delete c.own;if(c.imp){const o=JSON.parse(c.imp);delete o.own;c.imp=JSON.stringify(o)}}
st.chars.forEach(tidy);if(!(st.v>=5)){if(st.chars.length<5)st.chars.push(samples()[5]);st.chars.unshift(samples()[0]);st.cur=0}
hot?.snapshot?.(()=>st);
let unsaved=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));unsaved=false}catch{unsaved=true}};
// Mocked screens: width and height at 96 px per inch, two panes or one, scrolling (LCD) or pages (e-ink), space taken by the frame.
const DEV=APP?{m:{w:0,scroll:1,size:'app'}}:{i:{w:428,h:845,scroll:1,frame:24,size:'i'},p:{w:428,h:717,scroll:1,frame:42,size:'a'},w:{w:717,h:428,two:1,scroll:1,frame:80,size:'a'},s:{w:404,h:538,frame:40,size:'s'},l:{w:680,h:906,two:1,frame:40,size:'l'}};
const V=Object.fromEntries(Object.keys(DEV).map(id=>[id,{id,tab:'track',pg:{},lvl:{}}]));
if(!(st.v>=4)){st.size='a';st.look='lcd'}st.v=5;
const ch=()=>st.chars[st.cur];
const label=c=>c.classes.map(k=>(k.id==='non-caster'?'Non-caster':cap(k.id))+' '+k.lv).join(' / ')+(c.species.id==='Other species'?'':', '+c.species.id);
const spell=n=>st.lib.find(s=>s.n===n)||SP.find(s=>s.n===n);
const casters=()=>ch().classes.filter(c=>CLASSES[c.id].prep);
const mod=c=>ch().abil[c.ab||CLASSES[c.id].ab]||0;
const extras=()=>extraSources(ch()),sources=()=>[...casters(),...extras()],nameOf=c=>c.ex?c.name:cap(c.id);
const source=id=>sources().find(c=>c.id===id);
const stat=c=>({dc:8+profBonus(ch())+mod(c),atk:profBonus(ch())+mod(c)});
const can=(c,s)=>c.ex?!!groupFor(c,s):!s.l||s.l<=maxSpell(c)||arcana(c).includes(s.l);
const chosen=c=>(ch().prep[c.id]||[]).map(spell).filter(s=>s&&can(c,s));
function count(c,kind){ // kind: 'cant', 'prep' or an arcanum level
 const al=alwaysPrepared(c),a=chosen(c).filter(s=>!al.includes(s.n));
 if(c.ex){const g=c.groups[kind];return[a.filter(s=>groupFor(c,s)===g).length,g.n]}
 if(kind==='cant')return[a.filter(s=>!s.l).length,CLASSES[c.id].cant(c.lv)];
 if(kind==='prep')return[a.filter(s=>s.l&&!(c.id==='warlock'&&s.l>5)).length,CLASSES[c.id].prep[c.lv-1]];
 return[a.filter(s=>s.l===kind).length,1]}
const kind=(c,s)=>c.ex?c.groups.findIndex(g=>g.lv.includes(s.l)):!s.l?'cant':c.id==='warlock'&&s.l>5?s.l:'prep';
function ready(){const o=[];for(const c of sources()){const al=alwaysPrepared(c);
 for(const s of[...al.map(spell).filter(Boolean),...chosen(c).filter(s=>!al.includes(s.n))])o.push({c,s,al:al.includes(s.n)})}
 return o.sort((a,b)=>a.s.l-b.s.l||a.s.n.localeCompare(b.s.n))}
const lines=(s,k,m)=>(s.u||[]).map(e=>[e[0],effect(e,s.l,k,m),effect(e,s.l,s.l,m)]);
const meta=(c,s)=>{const d=stat(c);return(s.a||'').replace(/(Ranged|Melee|Spell) attack/,`$1 attack ${sg(d.atk)}`).replace(/save$/,`save, DC ${d.dc}`)};
const short=t=>t.replace(/,.*/,'');

/* views */
function rowInfo(c,s,k){
 let f='';if(s.cu)f=`<b>${esc(s.cu[1][cantripTier(ch())])}</b><small>${esc(short(s.cu[0]))}</small>`;
 else if(s.u&&k){const l=lines(s,k,mod(c))[0];f=l[1].length<13?`<b>${esc(l[1])}</b><small>${esc(short(l[0]))}</small>`:''}
 return f}
function row(v,c,s,box,o){
 const sel=DEV[v.id].two&&v.sel?.n===s.n&&v.sel.c===c.id,k=o?.lv||s.l;
 const bits=[esc(short(s.t)),c.ex?esc(c.name):'',s.con?'conc.':'',s.rit?'ritual':'',o&&o.lv>s.l?`<b style="display:inline;font-size:13.5px">cast at ${o.lv}</b>`:'',o?.src==='free'&&o.left?'<b style="display:inline;font-size:13.5px">free cast</b>':''].filter(Boolean).join(', ');
 return `<div class="row">${box||''}<button class="nm" data-a="open" data-n="${esc(s.n)}" data-c="${esc(c.id)}" ${sel?'aria-pressed="true"':''}><span><b>${esc(s.n)}</b><small>${bits}</small></span><span class="fx">${rowInfo(c,s,k)}</span></button></div>`}
function vSpells(v){
 const r=ready();let h='',last=-1;
 for(const c of casters()){const w=[];const[a,b]=count(c,'prep'),[x,y]=count(c,'cant');
  if(a>b)w.push(`${a} of ${b} spells prepared`);if(x>y)w.push(`${x} of ${y} cantrips`);
  if(w.length)h+=`<p class="con">${cap(c.id)}: ${w.join(', ')}. Remove some on Choose.</p>`}
 for(const{c,s}of r){if(s.l!==last){h+=`<h3>${s.l?'Level '+s.l:'Cantrips'}</h3>`;last=s.l}
  h+=row(v,c,s,'',defaultOption(c,castOptions(ch(),c,s)))}
 return h||'<p>No spells yet. Open Choose to pick some.</p>'}
function vDetail(v){
 const c=v.sel&&source(v.sel.c),s=c&&spell(v.sel.n);
 if(!s)return'<p>Tap a spell to see what it does.</p>';
 const m=meta(c,s),opts=castOptions(ch(),c,s),isIn=ready().some(r=>r.s===s&&r.c.id===c.id);
 let h=`<h2>${esc(s.n)}</h2><div>${s.l?`Level ${s.l} ${esc(s.s.toLowerCase())}`:esc(s.s)+' cantrip'}${sources().length>1?', '+esc(nameOf(c)):''}</div>`;
 let fx='';
 if(s.cu)fx=`<div class="box"><div class="fxr"><span>${esc(s.cu[0])}</span><b>${esc(s.cu[1][cantripTier(ch())])}</b></div><small>At character level ${totalLevel(ch())}</small></div>`;
 else if(s.l){
  const key=c.id+s.n,def=defaultOption(c,opts),o=opts.find(x=>x.src+x.lv===v.lvl[key])||def;
  if(o){const w=x=>x.src==='pact'?'pact':x.src==='arc'?'arcanum':x.src==='free'?'free':'';
   const list=lines(s,o.lv,mod(c)).map(([a,now,base])=>`<div class="fxr"><span>${esc(a)}${now!==base?`<small>${esc(base)} at level ${s.l}</small>`:''}</span><b class="${now.length>14?'lg':''}">${esc(now)}</b></div>`).join('');
   const con=needsConc(s,o.lv),ends=con&&ch().con&&ch().con.n!==s.n;
   fx=`<div class="box"><div class="seg" role="group" aria-label="Slot level">${opts.map(x=>`<button data-a="lvl" data-k="${esc(key)}" data-v="${x.src+x.lv}" aria-pressed="${x===o}">${x.lv}${w(x)?' '+w(x):''}<small>${x.left} left</small></button>`).join('')}</div>${list||(s.up?'<div>See the higher-level text below.</div>':s.own?'<div>No upcast figures entered yet.</div>':`<div>Works the same at every slot level.</div>`)}
   ${isIn?`<div class="cast"><button class="go" data-a="cast" data-src="${o.src}" data-v="${o.lv}" ${o.left?'':'disabled'}>${o.left?(o.src==='free'?c.gear?'Cast from the item':'Cast free, no slot':`Cast at level ${o.lv}`):o.src==='free'?c.gear?'Used until the next long rest':'Free cast used':`No ${w(o)||'level '+o.lv}${o.src==='arc'?' use':' slot'} left`}</button>${s.rit&&o.src!=='arc'&&!c.gear?`<button data-a="ritual">Ritual, no slot<small>10 min longer</small></button>`:''}${s.rit&&!c.gear&&hasFeat(ch(),'Ritual Caster')&&!ch().freeUsed.quick?`<button data-a="quick">Quick ritual<small>1 per long rest</small></button>`:''}</div>${ends?`<small>Casting ends your concentration on ${esc(ch().con.n)}.</small>`:''}`:'<small>Not prepared.</small>'}</div>`}}
 const facts=`<dl><dt>Time</dt><dd>${esc(s.t)}${s.rit?', or ritual':''}</dd><dt>Range</dt><dd>${esc(s.r)}${/attack/.test(s.a)&&/^\d{2,}/.test(s.r)&&hasFeat(ch(),'Spell Sniper')?', plus 60 feet':''}</dd><dt>Lasts</dt><dd>${esc(s.d)}</dd><dt>Needs</dt><dd>${esc(s.k)}</dd>${m?`<dt>Roll</dt><dd>${esc(m)}</dd>`:''}</dl>`;
 h+=fx+facts+rich(s.x)+(s.up?`<h4>${s.l?'Using a higher-level slot':'Cantrip upgrade'}</h4>${rich(s.up)}`:'')+rich(s.x2||'');
 if(isIn&&!alwaysPrepared(c).includes(s.n))h+=`<div class="act"><button data-a="unpick">${c.gear?`Remove from ${esc(c.name)}`:c.ex?'Remove from this character':s.l?'Stop preparing this spell':'Remove this cantrip'}</button></div>`;
 if(s.own)h+=`<div class="act">${isBlank(s)?'<button class="go" data-a="pasteFor">Paste its description</button>':''}<button data-a="edit">Edit this spell</button><button data-a="del">Delete for every character</button></div>`;
 return h}
const choosers=()=>sources().filter(c=>!c.ex||c.groups.length);
function chooseState(v){const cs=choosers(),c=cs.find(k=>k.id===v.cc)||cs[0];if(!c)return{};
 const lv=c.ex?c.groups.flatMap(g=>g.lv):[...(CLASSES[c.id].cant(c.lv)?[0]:[]),...Array.from({length:maxSpell(c)},(_,i)=>i+1),...arcana(c)];
 return{c,lv,cl:lv.includes(v.cl)?v.cl:Math.min(...(lv.some(x=>x)?lv.filter(x=>x):lv))}}
function vChooseTop(v){const{c,lv,cl}=chooseState(v);if(!c)return'<p>Add a spellcasting class on the Character screen.</p>';
 const k=kind(c,{l:cl}),[a,b]=count(c,k);
 return(choosers().length>1?`<label>Choosing for<select data-a="src" aria-label="Choosing for">${choosers().map(x=>`<option value="${esc(x.id)}" ${x.id===c.id?'selected':''}>${esc(nameOf(x))}</option>`).join('')}</select></label>`:'')+
 `<div class="seg">${lv.map(l=>`<button data-a="cl" data-v="${l}" aria-pressed="${l===cl}" aria-label="${l?'Level '+l:'Cantrips'}">${l||'C'}</button>`).join('')}</div>
 <div style="padding-top:5px"><b>${a} of ${b}</b> ${c.ex?(cl?'spells':'cantrips')+' chosen':k==='cant'?'cantrips':k==='prep'?'spells prepared':`level ${k} arcanum chosen`}</div>`}
function vChoose(v){const{c,cl}=chooseState(v);if(!c)return'';
 const al=alwaysPrepared(c),pick=ch().prep[c.id]||[],[a,b]=count(c,kind(c,{l:cl})),L=cl?listsFor(c):[c.id],fits=s=>c.ex?!!groupFor(c,s):s.c.some(x=>L.includes(x));
 const all=[...st.lib,...SP].filter(s=>s.l===cl&&(fits(s)||al.includes(s.n))).sort((x,y)=>x.n.localeCompare(y.n));
 return all.map(s=>{const A=al.includes(s.n),on=A||pick.includes(s.n);
  return row(v,c,s,`<button class="bx" role="checkbox" aria-checked="${on}" aria-label="Prepare ${esc(s.n)}" data-a="pick" data-n="${esc(s.n)}" data-c="${esc(c.id)}" ${A||(!on&&a>=b)?'disabled':''}><i>${on?'✓':''}</i></button>`,A?{lv:0}:null).replace('</small></span>',`${A?', always ready':''}${s.own?', yours':''}</small></span>`)}).join('')+
 `<div class="act"><button data-a="paste">Paste a spell</button><button data-a="add">Type one in</button></div>`}
const ORD=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th'];
const maxHp=c=>c.tk.max||guessHp(c),curHp=c=>Math.min(maxHp(c),c.tk.cur??maxHp(c));
// One tracked thing: up to five boxes, or a count with minus and plus.
const boxes=(n,u,attr,name)=>Array.from({length:n},(_,i)=>`<button ${attr} data-m="${n}" data-i="${i}" aria-pressed="${i<n-u}" aria-label="${esc(name)} ${i+1}, ${i<n-u?'ready':'spent'}">${i<n-u?'':'✕'}</button>`).join('');
function use(name,sub,max,used,kind,key,rm){
 const u=Math.min(max,used||0),k=`data-t="${kind}" data-k="${esc(key)}"`,line=`<span><b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>`;
 return `<div class="slots">${line}${rm?`<button class="x" data-a="trm" ${k} aria-label="Remove ${esc(name)}">Remove</button>`:max>5?`<div class="cnt"><button data-a="tstep" ${k} data-m="${max}" data-d="1" aria-label="Spend one ${esc(name)}" ${u<max?'':'disabled'}>−</button><b>${max-u}<small>of ${max}</small></b><button data-a="tstep" ${k} data-m="${max}" data-d="-1" aria-label="Get back one ${esc(name)}" ${u?'':'disabled'}>+</button></div>`:`<div>${boxes(max,u,`data-a="tuse" ${k}`,name)}</div>`}</div>`}
const back=b=>b==='all'||b==='short'?'short rest':b===1?'one per short rest':b===''?'does not refill':'long rest';
function vHealth(v){
 const c=ch(),t=c.tk,m=maxHp(c),n=curHp(c),p=v.pad,names={hurt:'Damage',heal:'Heal',temp:'Temporary'};
 let h=`<div class="hp"><div class="big"><b>${n}</b><span>of ${m}${t.max?'':' (estimate)'}${t.tmp?`<br><b class="tmp">+${t.tmp} temporary</b>`:''}</span></div><div class="bar1" aria-hidden="true"><i style="width:${n/m*100}%"></i></div>`;
 if(p)h+=`<div class="pad"><output aria-live="polite">${names[p.k]} <b>${p.n||'0'}</b></output><div class="keys">${[1,2,3,4,5,6,7,8,9,0].map(x=>`<button data-a="key" data-v="${x}">${x}</button>`).join('')}</div><div class="half"><button data-a="padx">Cancel</button><button class="go" data-a="padok" ${+p.n?'':'disabled'}>${names[p.k]} ${p.n||''}</button></div></div>`;
 else h+=`<div class="tri3"><button data-a="pad" data-v="hurt">Damage</button><button data-a="pad" data-v="heal">Heal</button><button data-a="pad" data-v="temp">Temp HP</button></div>`;
 if(!n)h+=`<div class="slots"><span><b>Death saves passed</b></span><div>${boxes(3,3-t.ok,'data-a="ds" data-k="ok"','Death save passed').replace(/✕/g,'').replace(/ready/g,'marked').replace(/spent/g,'empty')}</div></div><div class="slots"><span><b>Failed</b></span><div>${boxes(3,3-t.bad,'data-a="ds" data-k="bad"','Death save failed').replace(/✕/g,'').replace(/ready/g,'marked').replace(/spent/g,'empty')}</div></div>`;
 return h+'</div>'}
function vSlots(){
 const c=ch(),sl=spellSlots(c),p=pact(c);let h='';const g=[];
 if(p.n)g.push([`Pact ${p.lv}`,boxes(p.n,Math.min(c.pactUsed,p.n),'data-a="tog" data-t="p"','Pact slot')]);
 sl.forEach((n,i)=>{if(n)g.push([ORD[i],boxes(n,Math.min(c.used[i],n),`data-a="tog" data-t="${i}"`,`Level ${i+1} slot`)])});
 const w=c.classes.find(k=>k.id==='warlock');if(w)for(const l of arcana(w))g.push([`Arc. ${l}`,`<button data-a="arc" data-v="${l}" aria-pressed="${!c.arcUsed[l]}" aria-label="Level ${l} arcanum, ${c.arcUsed[l]?'spent':'ready'}">${c.arcUsed[l]?'✕':''}</button>`]);
 if(g.length)h+=`<h3>Spell slots</h3><div class="sg">${g.map(([a,b])=>`<div><span>${a}</span><div>${b}</div></div>`).join('')}</div>`;
 return h}
function vUses(v){
 const c=ch(),t=c.tk,e=v.ed;let h='';
 const fr=ready().map(({c:k,s})=>({k,s,n:freeCasts(c,k,s)})).filter(x=>x.n),F=features(c);
 const own=t.own.map((o,i)=>use(o.n,back(o.back),o.max,o.used,'own',i,e)).join('');
 if(F.length||own)h+='<h3>Features and counters</h3>'+F.map(f=>use(f.n,back(f.back),f.max,t.use[f.n],'use',f.n)).join('')+own;
 h+='<h3>Hit dice</h3>'+hitDice(c).map(d=>use(`d${d.die}`,d.id==='non-caster'?'Non-caster':cap(d.id),d.n,t.hd[d.id],'hd',d.id)).join('');
 if(fr.length||hasFeat(c,'Ritual Caster'))h+='<h3>Free casts</h3>'+fr.map(({k,s,n})=>use(s.n,nameOf(k),n,c.freeUsed[freeKey(k,s)],'free',freeKey(k,s))).join('')+(hasFeat(c,'Ritual Caster')?use('Quick ritual','Ritual Caster',1,c.freeUsed.quick,'free','quick'):'');
 return h}
function vThings(v){
 const c=ch(),t=c.tk,e=v.ed;let h='';
 if(t.on.length)h+='<h3>Active now</h3>'+t.on.map((o,i)=>`<div class="slots"><span><b>${esc(o.n)}</b><small>${esc(o.d)}</small></span><button class="x" data-a="off" data-i="${i}">End</button></div>`).join('');
 h+='<h3>Consumables</h3>'+(t.items.map((o,i)=>`<div class="slots"><span><b>${esc(o.n)}</b></span>${e?`<button class="x" data-a="trm" data-t="item" data-k="${i}" aria-label="Remove ${esc(o.n)}">Remove</button>`:`<div class="cnt"><button data-a="qty" data-i="${i}" data-d="-1" aria-label="Use one ${esc(o.n)}" ${o.q?'':'disabled'}>−</button><b>${o.q}</b><button data-a="qty" data-i="${i}" data-d="1" aria-label="Add one ${esc(o.n)}">+</button></div>`}</div>`).join('')||'<p>None yet.</p>');
 return h+`<div class="slots"><span><b>Heroic Inspiration</b></span><div><button data-a="insp" aria-pressed="${!!t.insp}" aria-label="Heroic Inspiration"></button></div></div>
 <label style="margin-top:10px">Notes<textarea rows="3" data-note="1">${esc(t.notes)}</textarea></label>
 <div class="act half"><button data-a="cnew">Add a counter</button><button data-a="ted" aria-pressed="${!!e}">${e?'Done':'Remove some'}</button></div>`}
const vRest=()=>'<div class="act half"><button data-a="short">Short rest</button><button data-a="long">Long rest</button></div>';
function vCount(v){const d=v.draft,g=(k,o)=>`<div class="seg" style="margin-bottom:10px">${o.map(([x,t])=>`<button data-a="cset" data-k="${k}" data-v="${x}" aria-pressed="${d[k]===x}">${t}</button>`).join('')}</div>`;
 return `<h2>Add a counter</h2>${v.err?`<p class="con" role="alert">${esc(v.err)}</p>`:''}${g('kind',[['own','Limited uses'],['item','Consumable']])}
 <label>Name<input data-f="n" value="${esc(d.n)}"></label><label>${d.kind==='own'?'Number of uses':'How many you have'}<input data-f="q" inputmode="numeric" value="${esc(d.q)}"></label>
 ${d.kind==='own'?`<div style="font-size:14px">Comes back on</div>${g('back',[['short','Short rest'],['long','Long rest'],['','Never']])}`:''}
 <div class="act half"><button data-a="back">Cancel</button><button class="go" data-a="csave">Add</button></div>`}
function vChar(){
 const c=ch(),t=totalLevel(c);
 const step=(name,val,k,i,n)=>`<div class="step"><span>${name}</span><div class="${n?'n':''}"><button data-a="${k}" data-i="${i}" data-d="-1" aria-label="${name}, previous">‹</button><b>${esc(val)}</b><button data-a="${k}" data-i="${i}" data-d="1" aria-label="${name}, next">›</button></div></div>`;
 const species=()=>{const S=SPECIES[c.species.id];return `<div class="cls">${step('Species',c.species.id,'spc',0)}${S.lins?step(c.species.id==='Tiefling'?'Legacy':'Lineage',c.species.lin,'lin',0):''}${S.pick?step('Casts with',c.species.ab,'sab',0):''}</div>`};
 const hp=()=>`<div class="cls">${step(c.tk.max?'Maximum HP':'Maximum HP (estimate)',maxHp(c),'maxhp',0,1)}<div class="half"><button data-a="maxhp" data-d="-10">10 fewer</button><button data-a="maxhp" data-d="10">10 more</button></div></div>`;
 const feats=()=>`<div class="cls long"><b>Feats and features</b>${c.feats.map((f,i)=>{const F=FEATS[f.id];return `<div class="slots"><span>${esc(f.id)}${F.need(c)?F.note?`<br><small>${F.note}</small>`:'':`<br><small class="con">Needs ${F.req}</small>`}</span><button data-a="frm" data-i="${i}" style="width:auto;padding:0 8px">Remove</button></div>${F.ab||F.none?'':step('Casts with',f.ab,'fab',i)}`}).join('')||'<p>None yet.</p>'}<div class="act"><button data-a="featlist">Add a feat or feature</button></div></div>`;
 return(APP?`<label>Name<input data-name="1" maxlength="40" value="${esc(c.name||'')}"></label>`:'')+c.classes.map((k,i)=>{const K=CLASSES[k.id],subs=Object.keys(K.subs);
  return `<div class="cls">${step('Class',k.id==='non-caster'?'Non-caster':cap(k.id),'cid',i)}${step('Level',k.lv,'clv',i,1)}${subs.length&&k.lv>=3?step('Subclass',k.sub||'Other','csub',i):''}${K.prep?`<small>Save DC ${stat(k).dc}, attack ${sg(stat(k).atk)}, ${count(k,'prep')[1]} spells up to level ${maxSpell(k)}</small>`:''}${c.classes.length>1?`<div class="act"><button data-a="rm" data-i="${i}">Remove this class</button></div>`:''}</div>`}).join('')+
 `<div class="cls">${INT_WIS_CHA.map((x,i)=>step(x,sg(c.abil[x]),'abil',i,1)).join('')}</div>`+hp()+species()+feats()+(c.gear.length?`<div class="cls long"><b>Items with spells</b>${c.gear.map((g,i)=>`<div class="slots"><span>${esc(g.n)}<small>${(c.prep['gear:'+g.n]||[]).length} of ${g.spells.length} spells kept</small></span><button class="x" data-a="grm" data-i="${i}">Remove</button></div>${step('Casts with',g.ab,'gab',i)}`).join('')}</div>`:'')+
 `<p style="padding-top:8px"><b>Character level ${t}</b>${t>=20?', the maximum':''}</p><div class="act"><button data-a="addc" ${t>=20||c.classes.length>=Object.keys(CLASSES).length?'disabled':''}>Add another class</button>${APP?c.imp?'<button data-a="reset">Go back to the last import</button>':'':'<button data-a="reset">Reset this character</button>'}</div>`}
function vFeats(){const c=ch();return `<h2>Add a feat or feature</h2><p>Only the ones that change your spells are listed. Raise the ability score yourself if the feat gives +1.</p><div class="act long">`+Object.entries(FEATS).map(([id,F])=>{const got=c.feats.some(f=>f.id===id),ok=F.need(c);return `<button data-a="fadd" data-v="${esc(id)}" ${got||!ok?'disabled':''}>${esc(id)}${got?'<br><small>Added</small>':F.req?`<br><small>Needs ${F.req}</small>`:''}</button>`}).join('')+'</div><div class="act"><button data-a="back">Back to character</button></div>'}
const FIELDS={n:'Name',t:'Casting time',r:'Range',d:'Duration',a:'Attack or save',k:'Components'};
const OWNERS=Object.keys(CLASSES).filter(k=>CLASSES[k].prep);
function vPaste(v){return `<h2>Paste ${v.pfor?esc(v.pfor):'a spell'}</h2><p>Copy one spell from a book you own, from its name to the end of the description, and paste it here.</p>${v.err?`<p class="con" role="alert">${esc(v.err)}</p>`:''}
 <label>Spell text<textarea id="${v.id}-raw" data-f="raw" rows="4">${esc(v.draft.raw)}</textarea></label><div class="act"><button class="go" data-a="read">Read the spell</button><button data-a="back">Cancel</button></div><small>It stays in this browser, for your own use.</small>`}
function vAdd(v){const d=v.draft,f=(k,ph)=>`<label>${FIELDS[k]}<input id="${v.id}-${k}" data-f="${k}" value="${esc(d[k])}" placeholder="${ph||''}"></label>`,cant=+d.l===0;
 const opt=(k,o)=>o.map(([x,y])=>`<option value="${x}" ${String(d[k])===String(x)?'selected':''}>${y}</option>`).join(''),yn=[[0,'No'],[1,'Yes']];
 const er=i=>`<div class="tri"><label>Effect<input id="${v.id}-fl${i}" data-f="fl${i}" value="${esc(d['fl'+i])}" placeholder="${i?'':'Fire'}"></label><label>${cant?'Dice':'Amount'}<input id="${v.id}-fb${i}" data-f="fb${i}" value="${esc(d['fb'+i])}" placeholder="${i?'':cant?'1d10':'3d6'}"></label><label>${cant?'At 5, 11, 17':'Per slot level'}<input id="${v.id}-fi${i}" data-f="fi${i}" value="${esc(d['fi'+i])}" placeholder="${i?'':cant?'2d10, 3d10, 4d10':'1d6'}"></label></div>`;
 return `<h2>${v.read?'Check this, then save':d.old?'Edit spell':'Type in a spell'}</h2>${v.err?`<p class="con" role="alert">${esc(v.err)}</p>`:''}${v.read?.length?`<div class="box">${v.read.map(x=>`<div>${esc(x)}</div>`).join('')}</div>`:''}${f('n')}
 <div class="half"><label>Level<select id="${v.id}-l" data-f="l">${opt('l',Array.from({length:10},(_,i)=>[i,i||'Cantrip']))}</select></label>${f('a','DEX save')}</div>
 <div class="own"><small>Who can use it</small><div class="seg">${OWNERS.map(k=>`<button data-a="dc" data-v="${k}" aria-pressed="${d.c.includes(k)}">${cap(k)}</button>`).join('')}</div></div>
 <div class="half">${f('t')}${f('r')}</div>${f('k')}${f('d')}
 <div class="half"><label>Concentration<select id="${v.id}-con" data-f="con">${opt('con',yn)}</select></label><label>Ritual<select id="${v.id}-rit" data-f="rit">${opt('rit',yn)}</select></label></div>
 ${(cant?[0]:[0,1,2]).map(er).join('')}
 <label>What it does<textarea id="${v.id}-x" data-f="x" rows="5">${esc(d.x)}</textarea></label>
 <label>${cant?'Cantrip upgrade':'Using a higher-level slot'}<textarea id="${v.id}-up" data-f="up" rows="3">${esc(d.up)}</textarea></label>
 <div class="act"><button class="go" data-a="saveSpell">Save spell</button><button data-a="back">Cancel</button></div>`}
const untag=t=>String(t||'').replace(/<\/p>/g,'\n').replace(/<[^>]*>/g,'').trim();
const paras=t=>String(t||'').split(/\n+/).map(p=>p.trim()).filter(Boolean).map(p=>`<p>${p.replace(/[<>]/g,'')}</p>`).join('');
const toDraft=s=>{const d={old:s.n,n:s.n,l:s.l,c:[...s.c],t:s.t,r:s.r,d:s.d,k:s.k,con:s.con,rit:s.rit||0,a:s.a,x:isBlank(s)?'':untag(s.x),up:untag(s.up)};
 const R=s.cu?[[s.cu[0],s.cu[1][0],s.cu[1].slice(1).join(', ')]]:(s.u||[]).filter(e=>typeof e[1]!=='object').map(e=>[e[0],e[1]+e.slice(3).map(x=>x==='m'?' + mod':' + '+parseInt(x)).join(''),e[2]||'']);
 return rowsIn(d,R)};
const rowsIn=(d,R)=>{for(let i=0;i<3;i++){const e=R[i]||[];d['fl'+i]=e[0]||'';d['fb'+i]=String(e[1]??'');d['fi'+i]=String(e[2]||'')}return d};
// "2d8 + mod" becomes the dice plus its extras; plain numbers work too.
function amount(t){t=String(t||'').trim();if(!t)return['',[]];if(/^\d+$/.test(t))return[+t,[]];
 const m=/^(\d*d\d+)((?:\s*\+\s*(?:\d+|mod))*)$/i.exec(t);return m&&[m[1].toLowerCase(),(m[2].match(/\d+|mod/gi)||[]).map(x=>/mod/i.test(x)?'m':'+'+x)]}

/* characters menu, backup (the installed app only) */
const blankChar=()=>tidy({...mk([{id:'wizard',lv:1,sub:''}],{},{}),name:'New character',abil:{Intelligence:3,Wisdom:0,Charisma:0}});
function vMenu(v){
 const rows=st.chars.map((c,i)=>`<div class="row"><button class="nm" data-a="who" data-i="${i}" ${i===st.cur?'aria-pressed="true"':''}><span><b>${esc(c.name||label(c))}</b><small>${esc(label(c))}, ${curHp(c)} of ${maxHp(c)} HP</small></span></button>${v.rmv?`<button data-a="cdel" data-i="${i}" aria-label="Remove ${esc(c.name||label(c))}">Remove</button>`:''}</div>`).join('');
 return (st.chars.length?'<h2>Characters</h2>'+rows:'<h2>Welcome</h2><p>Import the character sheet PDF you export from D&amp;D Beyond, or set a character up by hand.</p>')+
 `<div class="act"><label class="btn go" for="pdf">Import a D&amp;D Beyond PDF</label><button data-a="cadd">New character</button>${st.chars.length?`<button data-a="crm" aria-pressed="${!!v.rmv}">${v.rmv?'Done removing':'Remove a character'}</button>`:'<button data-a="demo">Try a sample cleric</button>'}</div>
 <p>After you level up, import again. The same character is updated, and your current HP, spent uses and notes stay.</p>
 <h3>Backup</h3><p style="padding-top:6px">Everything is kept only on this device. Save a backup now and then, or to move to another device.</p>
 ${st.saved?`<p>Last backup: ${esc(new Date(st.saved).toLocaleDateString())}</p>`:''}<div class="act half"><button data-a="bsave" ${st.chars.length?'':'disabled'}>Save a backup</button><label class="btn" for="bak">Restore a backup</label></div>
 <h3>This app</h3><div class="slots"><span><b>Keep the screen on</b><small>While the app is open. Uses more battery.</small></span><div><button data-a="awake" aria-pressed="${!!st.awake}" aria-label="Keep the screen on">${st.awake?'On':'Off'}</button></div></div>
 <p style="padding-top:8px"><small>Version ${esc(document.body.dataset.v||'preview')}. This work includes material from the System Reference Document 5.2 (“SRD 5.2”) by Wizards of the Coast LLC, available at <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noopener">dndbeyond.com/srd</a>. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noopener">creativecommons.org/licenses/by/4.0/legalcode</a>. Spell text has been reformatted and the upcast figures were worked out from it.</small></p>`}
// A backup is a file, so everything in it is checked before it is used.
function cleanChar(x){
 const N=(v,a,b,z=0)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.max(a,Math.min(b,Math.trunc(+v))):z,T=(v,n=200)=>typeof v==='string'?v.slice(0,n):'',L=v=>Array.isArray(v)?v.slice(0,300):[];
 const nums=(o,b)=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).slice(0,300).map(([k,v])=>[k,N(v,0,b)]));
 const classes=L(x?.classes).filter(c=>Object.hasOwn(CLASSES,c?.id)).map(c=>({id:c.id,lv:N(c.lv,1,20,1),sub:Object.hasOwn(CLASSES[c.id].subs,c.sub)?c.sub:''}));if(!classes.length)return null;
 const s=x.species||{},sid=Object.hasOwn(SPECIES,s.id)?s.id:'Other species',lins=Object.keys(SPECIES[sid].lins||{}),ab=v=>INT_WIS_CHA.includes(v)?v:'Charisma',t=x.tk||{};
 const c={classes,abil:Object.fromEntries(INT_WIS_CHA.map(k=>[k,N(x.abil?.[k],-5,10)])),prep:Object.fromEntries(Object.entries(x.prep&&typeof x.prep==='object'?x.prep:{}).slice(0,40).map(([k,v])=>[k,L(v).filter(n=>typeof n==='string')])),
  used:Array.from({length:9},(_,i)=>N(x.used?.[i],0,9)),pactUsed:N(x.pactUsed,0,9),arcUsed:nums(x.arcUsed,1),freeUsed:nums(x.freeUsed,99),con:x.con&&typeof x.con.n==='string'?{n:T(x.con.n),lv:N(x.con.lv,0,9)}:null,
  gear:L(x.gear).filter(g=>typeof g?.n==='string'&&g.n).map(g=>({n:T(g.n),ab:ab(g.ab),spells:L(g.spells).filter(n=>typeof n==='string')})),
  feats:L(x.feats).filter(f=>Object.hasOwn(FEATS,f?.id)).map(f=>({id:f.id,ab:ab(f.ab)})),species:{id:sid,lin:lins.includes(s.lin)?s.lin:lins[0]||'',ab:ab(s.ab)},name:T(x.name,40),
  tk:{max:N(t.max,0,999),cur:t.cur===null||t.cur===undefined?null:N(t.cur,0,999),tmp:N(t.tmp,0,999),ok:N(t.ok,0,3),bad:N(t.bad,0,3),hd:nums(t.hd,20),use:nums(t.use,999),insp:N(t.insp,0,1),notes:T(t.notes,20000),
   own:L(t.own).map(o=>({n:T(o?.n),max:N(o?.max,1,999,1),back:['short','long'].includes(o?.back)?o.back:'',used:N(o?.used,0,999)})),items:L(t.items).map(o=>({n:T(o?.n),q:N(o?.q,0,999)})),on:L(t.on).map(o=>({n:T(o?.n),d:T(o?.d)}))}};
 if(typeof x.imp==='string'&&x.imp.length<1e6)c.imp=x.imp;return tidy(c)}
function cleanSpell(s){
 if(!s||typeof s.n!=='string'||!s.n)return null;const T=v=>typeof v==='string'?v.slice(0,30000):'',A=v=>typeof v==='number'?v:T(v),l=Math.max(0,Math.min(9,Math.trunc(+s.l)||0));
 const o={n:s.n.slice(0,200),own:1,l,s:T(s.s)||'Your own',c:(Array.isArray(s.c)?s.c:[]).filter(x=>Object.hasOwn(CLASSES,x)),con:s.con?1:0,rit:s.rit?1:0};for(const k of['t','r','d','k','a','x','up'])o[k]=T(s[k]);if(s.blank)o.blank=1;
 if(Array.isArray(s.u))o.u=s.u.filter(Array.isArray).slice(0,12).map(e=>[T(e[0]),e[1]&&typeof e[1]==='object'?Object.fromEntries(Object.entries(e[1]).map(([k,v])=>[+k||0,T(String(v))])):A(e[1]),...e.slice(2,8).map(A)]);
 if(Array.isArray(s.cu)&&Array.isArray(s.cu[1])&&s.cu[1].length===4)o.cu=[T(s.cu[0]),s.cu[1].map(T)];return o}
function readBackup(text){
 let j;try{j=JSON.parse(text)}catch{}
 if(j?.app!=='spell-tracker'||!Array.isArray(j.chars))throw oops('This is not a Spell Tracker backup.');
 const chars=j.chars.slice(0,60).map(cleanChar).filter(Boolean);if(!chars.length)throw oops('This backup has no characters in it.');
 return{chars,lib:(Array.isArray(j.lib)?j.lib:[]).slice(0,2000).map(cleanSpell).filter(Boolean),cur:Math.max(0,Math.min(chars.length-1,Math.trunc(+j.cur)||0))}}
async function saveBackup(){
 const day=new Date(),name=`spell-tracker-${day.getFullYear()}-${String(day.getMonth()+1).padStart(2,'0')}-${String(day.getDate()).padStart(2,'0')}.json`;
 const file=new File([JSON.stringify({app:'spell-tracker',v:st.v,saved:day.toISOString(),cur:st.cur,chars:st.chars,lib:st.lib})],name,{type:'application/json'});
 try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});
  else{const u=URL.createObjectURL(file),l=document.createElement('a');l.href=u;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
  st.saved=day.toISOString();say('Backup made',`<p>${esc(name)}</p><p>Check that it is where you chose to keep it.</p>`)}
 catch(x){if(x?.name!=='AbortError')say('The backup was not saved','<p>This device refused the file. Nothing was lost.</p>')}
 all()}
const say=(h,html)=>{$('report').innerHTML=`<h2>${esc(h)}</h2>${html}<button id="rep-x">Close</button>`;$('report').hidden=false};
let lock=null;
async function awake(){try{if(st.awake&&document.visibilityState==='visible')lock=await navigator.wakeLock.request('screen');else{await lock?.release();lock=null}}catch{if(st.awake){st.awake=0;say('The screen cannot be kept on','<p>This device does not allow it. You can raise Auto-Lock in Settings, under Display &amp; Brightness.</p>');all()}}}

/* drawing */
const pane=(k,html,top='')=>`<div class="pane" data-p="${esc(k)}">${top?`<div class="fix">${top}</div>`:''}<div class="flow">${html}</div><div class="pg"></div></div>`;
function draw(id){
 const v=V[id],el=document.querySelector(`[data-dev=${id}]`);
 if(APP&&(v.tab==='menu'||!st.chars.length)){v.tab='menu';el.innerHTML=`<div class="top"><b>Spell Tracker</b><span>${st.chars.length?'<button data-a="tab" data-v="track">Close</button>':''}</span></div>${undo?`<div class="msg" role="status"><span>${esc(undo.t)}</span><button data-a="undo">Undo</button></div>`:''}<div class="main">${pane('menu',vMenu(v))}</div>`;el.querySelectorAll('.pane').forEach(P=>page(v,P,0));return}
 const c=ch(),big=DEV[id].two;
 const f=document.activeElement,fk=el.contains(f)?JSON.stringify(f.dataset):0;
 if(big&&!v.sel){const r=ready().find(r=>r.s.own)||ready().find(r=>r.s.u);if(r)v.sel={n:r.s.n,c:r.c.id}}
 const p=pact(c),sl=spellSlots(c),left=sl.reduce((t,n,i)=>t+Math.max(0,n-c.used[i]),0);
 const sum=[v.tab==='track'?'':`HP ${curHp(c)}`,p.n?`Pact ${Math.max(0,p.n-c.pactUsed)}/${p.n}`:'',sl[0]?`Slots ${left}/${sl.reduce((a,b)=>a+b)}`:''].filter(Boolean).join(', ');
 let m;
 if(v.tab==='add')m=pane('add',vAdd(v));
 else if(v.tab==='paste')m=pane('paste',vPaste(v));
 else if(v.tab==='feat')m=pane('feat',vFeats());
 else if(v.tab==='count')m=pane('count',vCount(v));
 else if(v.tab==='track')m=big?pane('tr1',vHealth(v)+vSlots()+vRest())+pane('tr2',vUses(v)+vThings(v)):pane('track',vHealth(v)+vSlots()+vUses(v)+vRest()+vThings(v));
 else if(v.tab==='char')m=pane('char',vChar())+(big?pane('chs',vHealth(v)+vSlots()):'');
 else{const d=()=>pane('d:'+(v.sel?.n||''),vDetail(v));
  const list=()=>v.tab==='choose'?pane('ch:'+chooseState(v).c?.id+chooseState(v).cl,vChoose(v),vChooseTop(v)):pane('sp',vSpells(v));
  m=big?list()+d():v.open?d():list()}
 el.innerHTML=`<div class="top">${!big&&v.open&&/spells|choose/.test(v.tab)?`<button data-a="back">‹ Back</button>`:APP?`<button class="who" data-a="menu" aria-label="Characters and settings"><b>${esc(c.name||label(c))}</b> ▾</button>`:`<b>${esc(c.name||label(c))}</b>`}<span>${sum}</span></div>`+(unsaved?'<div class="msg con" role="alert">Changes are not being saved. Storage on this device is full or blocked.</div>':'')+
 (undo?`<div class="msg" role="status"><span>${esc(undo.t)}</span>${undo.keep?`<button data-a="keep">Rolled ${undo.keep}: keep slot</button>`:''}<button data-a="undo">Undo</button></div>`:c.con?`<div class="msg"><span>Concentrating on <b>${esc(c.con.n)}</b></span><button data-a="drop">End</button></div>`:'')+
 `<div class="main ${big&&/spells|choose/.test(v.tab)?'two':''}">${m}</div><nav aria-label="Device">${[['track','Track'],['spells','Spells'],['choose','Choose'],['char','Character']].map(([k,t])=>`<button data-a="tab" data-v="${k}" ${v.tab===k?'aria-current="page"':''}>${t}</button>`).join('')}</nav>`;
 el.querySelectorAll('.pane').forEach(P=>page(v,P,0));
 if(fk)[...el.querySelectorAll('button,input,select,textarea')].find(b=>JSON.stringify(b.dataset)===fk)?.focus({preventScroll:true})}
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
 const extra=k=>!Object.hasOwn(CLASSES,k),still=new Set(Object.entries(old.prep).filter(([k])=>extra(k)).flatMap(x=>x[1]));
 for(const k in was)if(extra(k))for(const n of was[k])if(!still.has(n))gone.add(n);
 for(const k in N.prep)if(extra(k))N.prep[k]=N.prep[k].filter(n=>!gone.has(n));
 return gone}
function addImported(res){
 const own=res.char.own;delete res.char.own;
 // The same character again means a level up: replace it, and keep the ability choices made by hand.
 const i=st.chars.findIndex(c=>c.imp&&(c.name===res.name||JSON.parse(c.imp).name===res.name)),old=st.chars[i],N=res.char,day={tk:N.tk,used:N.used,pactUsed:0,arcUsed:{},freeUsed:{},con:null},clean=JSON.stringify(day),full=JSON.stringify(N.prep);
 const taken=dropRemoved(old,N);
 if(old){mark(`${res.name} updated.`);if(old.species.id===N.species.id){N.species.ab=old.species.ab;if(old.species.lin)N.species.lin=old.species.lin}
  for(const f of N.feats)f.ab=old.feats.find(o=>o.id===f.id)?.ab||f.ab;
  const o=old.tk,t=N.tk;if(curHp(old)<maxHp(old))t.cur=curHp(old);for(const k of['tmp','ok','bad','hd','use','on','insp','notes'])t[k]=o[k];
  t.own=[...t.own.map(x=>({...x,used:o.own.find(y=>y.n===x.n)?.used||0})),...o.own.filter(y=>!t.own.some(x=>x.n===y.n))];t.items=[...o.items,...t.items.filter(x=>!o.items.some(y=>y.n===x.n))];
  for(const k of['used','pactUsed','arcUsed','freeUsed','con'])N[k]=old[k];res.found=res.found.replace('Everything starts full.','Your HP, spent uses, item counts and notes were kept.');
  const l=old.classes.find(c=>c.id==='druid'),m=N.classes.find(c=>c.id==='druid');if(l&&m&&m.sub&&l.sub)m.sub=l.sub}
 else undo=null;
 const mine=res.mine.filter(n=>!taken.has(n)&&isBlank(res.lib.concat(own).find(s=>s.n===n)||{x:''}));
 if(taken.size)res.check=res.check.filter(x=>!/ brought \d+ spell/.test(x)).concat(`Still removed, as you left them: ${[...taken].join(', ')}.`);
 if(mine.length)res.check.push(`Not in the free rules, so only the basics came across: ${mine.join(', ')}. Open each one and tap “Paste its description”. You only do that once per spell.`);
 if(old)res.check=res.check.filter(x=>!/casting with|set to cast with|^Circle of the Land/.test(x));
 st.lib=[...res.lib,...own];const c={...N,name:old?.name||N.name,imp:JSON.stringify({...N,...JSON.parse(clean),prep:JSON.parse(full)})};
 if(APP&&!old)undo=null;if(old)st.chars[i]=c;else st.chars.push(c);st.cur=old?i:st.chars.length-1;fresh1();
 const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
 $('report').innerHTML=`<h2>${esc(res.name)} ${old?'is updated':'is imported'}</h2><p>${esc(res.found)}</p>${res.check.length?`<p><b>Please check</b></p><ul>${li(res.check)}</ul>`:''}<button id="rep-x">Close</button>`;$('report').hidden=false;all()}
const fresh1=()=>{for(const v of Object.values(V))Object.assign(v,{sel:null,open:false,pg:{},lvl:{},tab:'track',pad:null,ed:0,cc:0,cl:0})};
$('pdf').addEventListener('change',async e=>{const f=e.target.files[0],R=$('report');e.target.value='';if(!f||!SP.length)return;
 R.hidden=false;R.innerHTML='<p>Reading the sheet…</p>';
 try{addImported(sheetToCharacter(await readSheet(f),SP,tidy,st.lib))}
 catch(x){R.innerHTML=`<p><b>${esc(x.friendly||'This file could not be read as a PDF.')}</b> Nothing was changed.</p><button id="rep-x">Close</button>`}});
function all(){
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
const mark=t=>{undo={t,was:JSON.stringify({chars:st.chars,lib:st.lib})}};
// A cast that lasts is either the one being concentrated on or joins the active list.
const running=(s,k)=>{const c=ch(),on=c.tk.on;if(needsConc(s,k))c.con={n:s.n,lv:k};else if(!/^inst/i.test(s.d)&&!on.some(o=>o.n===s.n))on.push({n:s.n,d:s.d})};
const slotOf=(c,d)=>d.t==='own'?[c.tk.own[d.k],'used']:d.t==='free'?[c.freeUsed,d.k]:[c.tk[d.t],d.k];
const pass={menu(v){v.tab='menu';v.rmv=0;v.pg.menu=0},crm(v){v.rmv=!v.rmv},pad(v,d){v.pad={k:d.v,n:''}},key(v,d){v.pad.n=String(+(v.pad.n+d.v)).slice(0,3)},padx(v){v.pad=null},ted(v){v.ed=!v.ed},
 cnew(v){v.draft={kind:'own',n:'',q:'',back:'long'};v.err='';v.pg.count=0;v.tab='count'},cset(v,d){v.draft[d.k]=d.v},
 open(v,d){v.sel={n:d.n,c:d.c};v.open=true},
 lvl(v,d){v.lvl[d.k]=d.v},tab(v,d){v.tab=d.v;v.open=false;v.pad=null;v.ed=0},featlist(v){v.tab='feat'},back(v){if(v.tab==='count')v.tab='track';else if(v.tab==='add'||v.tab==='paste')v.tab='choose';else if(v.tab==='feat')v.tab='char';else v.open=false},
 cc(v,d){v.cc=d.v},cl(v,d){v.cl=+d.v},
 add(v){const{c,cl}=chooseState(v);v.draft=rowsIn({n:'',l:cl??1,c:c&&!c.ex?[c.id]:[],t:'Action',r:'60 feet',d:'Instantaneous',k:'V, S',con:0,rit:0,a:'',x:'',up:''},[]);v.err='';v.read=null;v.pg.add=0;v.tab='add'},
 dc(v,d){const a=v.draft.c,i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1)},
 paste(v){v.draft={raw:''};v.pfor='';v.err='';v.pg.paste=0;v.tab='paste'},
 pasteFor(v){pass.paste(v);v.pfor=v.sel.n},
 read(v){const raw=v.draft.raw||'',q=readSpell(raw);if(q.err)return v.err=q.err;
  const d=q.draft,same=n=>findSpell(n,st.lib),was=v.pfor?spell(v.pfor):d.n&&same(d.n);
  if(!v.pfor&&d.n&&findSpell(d.n,SP))return v.err=`${findSpell(d.n,SP).n} is already in the free rules, with its full text.`;
  if(v.pfor&&d.n&&same(d.n)!==was)return v.err=`This text is for ${d.n}, not ${v.pfor}.`;
  if(was){d.old=was.n;d.n=was.n;d.c=[...new Set([...was.c,...d.c])];if(d.c.length)q.note=q.note.filter(x=>!/^No class/.test(x));for(const k of['t','r','d','k'])d[k]||=was[k];if(was.con&&!d.con){d.con=1;q.note=q.note.filter(x=>!/^Check Conc/.test(x))}
   if(!isBlank(was))q.note.unshift(`This replaces the ${was.n} you already have.`)}
  if(!d.n)q.note.unshift('The name was not found, so type it in.');
  rowsIn(d,d.rows);v.draft=d;v.read=q.note;v.err='';v.pg.add=0;v.tab='add'},
 edit(v){v.draft=toDraft(spell(v.sel.n));v.err='';v.read=null;v.pg.add=0;v.tab='add'}};
const act={...pass,
 who(v,d){st.cur=+d.i;undo=null;fresh1()},
 cadd(v){undo=null;st.chars.push(blankChar());st.cur=st.chars.length-1;fresh1();v.tab='char'},
 demo(v){undo=null;st.chars.push({...samples()[0],name:'Sample cleric'});st.cur=st.chars.length-1;fresh1()},
 cdel(v,d){const i=+d.i;mark(`${st.chars[i].name||label(st.chars[i])} removed.`);undo.cur=st.cur;st.chars.splice(i,1);if(st.cur>i||st.cur>=st.chars.length)st.cur=Math.max(0,st.cur-1);v.sel=null;v.rmv=0},
 bsave(){saveBackup()},awake(){st.awake=st.awake?0:1;awake()},
 undo(){Object.assign(st,JSON.parse(undo.was));st.cur=Math.max(0,Math.min(undo.cur??st.cur,st.chars.length-1));undo=null;for(const v of Object.values(V))if(v.sel&&!spell(v.sel.n)){v.sel=null;v.open=false}},
 cast(v,d){const c=ch(),s=spell(v.sel.n),k=+d.v;mark(d.src==='free'?`${s.n} cast free.`:`${s.n} cast at level ${k}.`);
  if(d.src==='slot'&&k<5&&hasFeat(c,'Boon of Spell Recall'))undo.keep=k;
  const sc=source(v.sel.c);if(d.src==='free')c.freeUsed[freeKey(sc,s)]=(c.freeUsed[freeKey(sc,s)]||0)+1;else if(d.src==='pact')c.pactUsed++;else if(d.src==='arc')c.arcUsed[k]=1;else c.used[k-1]++;
  running(s,k)},
 ritual(v){const s=spell(v.sel.n);mark(`${s.n} cast as a ritual.`);running(s,s.l)},
 quick(v){const s=spell(v.sel.n);mark(`${s.n} cast as a quick ritual.`);ch().freeUsed.quick=1;running(s,s.l)},
 keep(){ch().used[undo.keep-1]--;undo=null},
 tuse(v,d){const[o,k]=slotOf(ch(),d),n=+d.m,u=Math.min(o[k]||0,n);undo=null;o[k]=+d.i<n-u?u+1:u-1},
 tstep(v,d){const[o,k]=slotOf(ch(),d),n=+d.m;undo=null;o[k]=Math.max(0,Math.min(n,Math.min(o[k]||0,n)+ +d.d))},
 trm(v,d){const t=ch().tk,a=d.t==='own'?t.own:t.items;mark(`${a[d.k].n} removed.`);a.splice(d.k,1)},
 qty(v,d){const o=ch().tk.items[d.i];undo=null;o.q=Math.max(0,o.q+ +d.d)},
 off(v,d){const a=ch().tk.on;mark(`${a[d.i].n} ended.`);a.splice(d.i,1)},
 insp(){const t=ch().tk;undo=null;t.insp=t.insp?0:1},
 ds(v,d){const t=ch().tk,i=+d.i;undo=null;t[d.k]=i<t[d.k]?i:i+1},
 maxhp(v,d){const c=ch(),m=maxHp(c),full=curHp(c)===m;undo=null;c.tk.max=Math.max(1,m+ +d.d);c.tk.cur=full?c.tk.max:Math.min(curHp(c),c.tk.max)},
 padok(v){const c=ch(),t=c.tk,n=+v.pad.n,k=v.pad.k;v.pad=null;t.cur=curHp(c);
  if(k==='heal'){mark(`Healed ${n}.`);t.cur=Math.min(maxHp(c),t.cur+n);t.ok=t.bad=0}
  else if(k==='temp'){mark(t.tmp>n?`Kept the higher ${t.tmp} temporary HP.`:`${n} temporary HP.`);t.tmp=Math.max(t.tmp,n)}
  else{mark('');const dc=hurt(t,n);undo.t=`Took ${n}.`;
   if(c.con)if(t.cur)undo.t+=` CON save DC ${dc} to keep ${c.con.n}.`;else{undo.t+=` ${c.con.n} ended.`;c.con=null}}},
 csave(v){const d=v.draft,n=d.n.trim(),q=+d.q,t=ch().tk;if(!n)return v.err='Give it a name.';if(!/^\d+$/.test(String(d.q).trim())||q>999||d.kind==='own'&&!q)return v.err='Write the number as digits, up to 999.';
  mark(`${n} added.`);if(d.kind==='own')t.own.push({n,max:q,back:d.back,used:0});else t.items.push({n,q});v.tab='track'},
 drop(){const n=ch().con.n;mark(`Concentration on ${n} ended.`);ch().con=null},
 unpick(v){const{n,c:id}=v.sel,c=source(id);mark(`${n} removed${c.gear?` from ${c.name}`:''}.`);ch().prep[id]=(ch().prep[id]||[]).filter(x=>x!==n);v.sel=null;v.open=false},
 grm(v,d){const c=ch(),g=c.gear[d.i];mark(`${g.n} removed.`);c.gear.splice(d.i,1);delete c.prep['gear:'+g.n]},
 gab(v,d){const g=ch().gear[d.i];undo=null;g.ab=cyc(INT_WIS_CHA,g.ab,d.d)},
 pick(v,d){const a=ch().prep[d.c]??=[],i=a.indexOf(d.n);undo=null;i<0?a.push(d.n):a.splice(i,1)},
 tog(v,d){const c=ch(),p=d.t==='p',n=p?pact(c).n:spellSlots(c)[d.t],i=+d.i;undo=null;
  const u=Math.min(p?c.pactUsed:c.used[d.t],n),nu=i<n-u?u+1:u-1;if(p)c.pactUsed=nu;else c.used[d.t]=nu},
 arc(v,d){ch().arcUsed[d.v]=ch().arcUsed[d.v]?0:1},
 short(){const c=ch(),t=c.tk;mark('Short rest taken.');c.pactUsed=0;
  for(const f of features(c))if(f.back&&t.use[f.n])t.use[f.n]=f.back==='all'?0:Math.max(0,Math.min(f.max,t.use[f.n])-f.back);
  for(const o of t.own)if(o.back==='short')o.used=0;t.on=t.on.filter(o=>!/round|minute|1 hour/i.test(o.d))},
 long(){mark('Long rest. HP, slots and hit dice are back.');const c=ch(),t=c.tk;t.cur=null;t.tmp=t.ok=t.bad=0;t.hd={};t.use={};for(const o of t.own)if(o.back)o.used=0;t.on=t.on.filter(o=>/24 hour|day|dispel/i.test(o.d));c.pactUsed=0;c.used.fill(0);c.arcUsed={};c.freeUsed={};c.con=null},
 cid(v,d){const c=ch(),k=c.classes[d.i],ids=Object.keys(CLASSES).filter(x=>x===k.id||!c.classes.some(y=>y.id===x));undo=null;k.id=ids[(ids.indexOf(k.id)+ +d.d+ids.length)%ids.length];k.sub=''},
 clv(v,d){const c=ch(),k=c.classes[d.i],n=k.lv+ +d.d;undo=null;if(n>=1&&(d.d<0||totalLevel(c)<20))k.lv=n},
 abil(v,d){const a=ch().abil,k=INT_WIS_CHA[d.i];undo=null;a[k]=Math.max(-5,Math.min(10,a[k]+ +d.d))},
 spc(v,d){const s=ch().species;undo=null;s.id=cyc(Object.keys(SPECIES),s.id,d.d);s.lin=Object.keys(SPECIES[s.id].lins||{})[0]||'';elf()},
 lin(v,d){const s=ch().species;undo=null;s.lin=cyc(Object.keys(SPECIES[s.id].lins),s.lin,d.d);elf()},
 sab(v,d){const s=ch().species;undo=null;s.ab=cyc(INT_WIS_CHA,s.ab,d.d)},
 fab(v,d){const f=ch().feats[d.i];undo=null;f.ab=cyc(INT_WIS_CHA,f.ab,d.d)},
 fadd(v,d){const c=ch();mark(`${d.v} added.`);c.feats.push({id:d.v,ab:best(c)});v.tab='char'},
 frm(v,d){const c=ch();mark(`${c.feats[d.i].id} removed.`);c.feats.splice(d.i,1)},
 csub(v,d){const k=ch().classes[d.i],o=['',...Object.keys(CLASSES[k.id].subs)];undo=null;k.sub=o[(o.indexOf(k.sub)+ +d.d+o.length)%o.length]},
 addc(){const c=ch();undo=null;c.classes.push({id:Object.keys(CLASSES).find(x=>!c.classes.some(y=>y.id===x)),lv:1,sub:''})},
 rm(v,d){const c=ch();mark('Class removed.');c.classes.splice(d.i,1)},
 reset(){mark('Character reset.');const o=(!APP&&samples()[st.cur])||(ch().imp&&(APP?cleanChar:tidy)(JSON.parse(ch().imp)));if(o)st.chars[st.cur]={...o,...(ch().imp?{imp:ch().imp}:{})};if(!APP&&st.cur===1&&!spell(HADAR.n))st.lib.push({...HADAR})},
 del(v){const n=v.sel.n;mark(`${n} deleted for every character.`);st.lib=st.lib.filter(s=>s.n!==n);for(const c of st.chars)for(const k in c.prep)c.prep[k]=c.prep[k].filter(x=>x!==n);for(const x of Object.values(V))if(x.sel?.n===n){x.sel=null;x.open=false}},
 saveSpell(v){const d=v.draft,n=d.n.trim(),l=+d.l,bad=t=>{v.err=t;v.pg.add=0};undo=null;
  if(!n)return bad('Give the spell a name.');
  if(n!==d.old&&[...st.lib,...SP].some(s=>s.n.toLowerCase()===n.toLowerCase()&&s.n!==d.old))return bad('There is already a spell with that name.');
  if(!d.c.length)return bad('Pick at least one class that can use it.');
  const E=[];let cu;
  for(let i=0;i<(l?3:1);i++){const lab=String(d['fl'+i]||'').trim(),b=amount(d['fb'+i]);if(!b)return bad('Write amounts like 3d6, 2d8 + mod or 5.');
   if(!l){const T=String(d.fi0||'').split(',').map(x=>x.trim()).filter(Boolean);if(T.length&&T.length!==3)return bad('Give three amounts, for levels 5, 11 and 17.');if(d.fb0)cu=[lab||'Effect',[d.fb0.trim(),...(T.length?T:Array(3).fill(d.fb0.trim()))]];break}
   const u=amount(d['fi'+i]);if(!u||u[1].length)return bad('Write the amount per slot level like 1d6 or 5.');
   if(b[0]===''&&u[0]==='')continue;
   if(typeof b[0]==='number'&&typeof u[0]==='string'&&u[0]||typeof u[0]==='number'&&typeof b[0]==='string')return bad('Use dice for both amounts, or plain numbers for both.');
   E.push([lab||'Effect',b[0],u[0]||0,...b[1]])}
  const was=st.lib.find(s=>s.n===d.old),keep=was&&l===was.l?(was.u||[]).filter(e=>typeof e[1]==='object'):[];
  const s={n,own:1,l,s:d.s||was?.s||'Your own',c:[...d.c],t:d.t||'Not entered',r:d.r||'Not entered',d:d.d||'Not entered',k:d.k||'Not entered',con:+d.con,rit:+d.rit,a:d.a,x:paras(d.x),up:paras(d.up)};
  if(cu)s.cu=cu;if(l&&E.length+keep.length)s.u=[...E,...(v.read?[]:keep)];
  st.lib=[...st.lib.filter(x=>x!==was),s];
  if(was&&was.n!==n)for(const c of st.chars){for(const k in c.prep)c.prep[k]=c.prep[k].map(x=>x===was.n?n:x);if(c.con?.n===was.n)c.con.n=n}
  const c=ch(),at=ready().find(q=>q.s===s)?.c,k=at||casters().find(x=>d.c.includes(x.id));
  if(k&&!at&&!was&&can(k,s)){const[a,b]=count(k,kind(k,s));if(a<b)(c.prep[k.id]??=[]).push(n)}
  v.read=null;v.tab='choose';if(k){v.cc=k.id;v.cl=l;v.sel={n,c:k.id};v.open=true}}};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!SP.length)return;const d=b.dataset;
 if(d.char){st.cur=+d.char;undo=null;fresh1();return all()}
 if(b.id==='rep-x'){$('report').hidden=true;return}
 if(b.id==='drop'){if(b.dataset.sure){st.chars.splice(st.cur,1);st.cur=0;undo=null;fresh1();$('report').hidden=true;delete b.dataset.sure;b.textContent='Remove imported character';all()}else{b.dataset.sure=1;b.textContent='Tap again to remove'}return}
 if(d.size){st.size=d.size;if(/[ai]/.test(d.size))st.look='lcd';return all()}
 if(d.look){st.look=d.look;return all()}
 const el=b.closest('[data-dev]');if(!el||!d.a)return;const v=V[el.dataset.dev];
 if(d.a==='pg')return page(v,b.closest('.pane'),+d.d);
 if(pass[d.a]){if(undo&&d.a!=='lvl')undo=null;pass[d.a](v,d);draw(v.id);return}
 act[d.a]?.(v,d);all()});
document.addEventListener('change',e=>{if(e.target.dataset.a!=='src')return;const v=V[e.target.closest('[data-dev]').dataset.dev];v.cc=e.target.value;v.cl=0;v.cl=-1;draw(v.id)});
document.addEventListener('input',e=>{if(e.target.dataset.name){const c=ch(),n=e.target.value,b=document.querySelector('.who b');c.name=n;if(b)b.textContent=n.trim()||label(c);save();return}if(e.target.dataset.note){ch().tk.notes=e.target.value;save();return}const f=e.target.dataset.f,el=e.target.closest('[data-dev]');if(f&&el)V[el.dataset.dev].draft[f]=e.target.value});
let tx=null;
document.addEventListener('touchstart',e=>{tx=e.target.closest('.flow')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx,P=e.target.closest('.pane');if(P&&!P.closest('.scrolls')&&Math.abs(dx)>50)page(V[P.closest('[data-dev]').dataset.dev],P,dx<0?1:-1)},{passive:true});
document.addEventListener('scroll',e=>{const f=e.target;if(f.classList?.contains('flow')&&f.closest('.scrolls'))V[f.closest('[data-dev]').dataset.dev].pg[f.closest('.pane').dataset.p]=f.scrollTop},true);
addEventListener('resize',fit);
if(APP){
 $('bak').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>2e7)throw oops('This file is too large to be a backup.');const b=readBackup(await f.text());mark('Backup restored.');undo.cur=st.cur;Object.assign(st,b);fresh1();V.m.tab='menu';say('Backup restored',`<p>${b.chars.length} character${b.chars.length>1?'s':''} and ${b.lib.length} added spell${b.lib.length===1?'':'s'}. They replaced what was here. Tap Undo to go back.</p>`);all()}
  catch(x){say(x.friendly||'This file could not be read.','<p>Nothing was changed.</p>')}});
 document.addEventListener('visibilitychange',()=>{if(st.awake&&document.visibilityState==='visible')awake()});if(st.awake)awake();
 navigator.storage?.persist?.().catch(()=>{});
 // Works offline. A new version waits until it is tapped, so it never changes in the middle of a game.
 if(document.body.dataset.v)navigator.serviceWorker?.register('sw.js').then(r=>{
  const ask=()=>{if(r.waiting&&navigator.serviceWorker.controller){$('update').hidden=false;$('update').onclick=()=>{let done;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!done){done=1;location.reload()}});r.waiting?.postMessage('go')}}};
  ask();r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',ask));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{});
}
fetch('spells.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(async j=>{SP=j;all();await document.fonts?.ready;all()})
 .catch(()=>document.querySelectorAll('.scr').forEach(e=>e.innerHTML='<p style="padding:20px">The spell list did not load. Reload the page to try again.</p>'));
}
