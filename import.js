// Reads the character sheet PDF that D&D Beyond exports. Its values sit in named boxes on each page.
const oops=t=>Object.assign(new Error(t),{friendly:t});
let pdfLib;
const loadPdf=()=>pdfLib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='pdf.min.js';
 s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.js',document.baseURI).href;ok(pdfjsLib)};
 s.onerror=()=>{pdfLib=null;no(oops('The PDF reader did not load. Check your connection and try again.'))};document.head.append(s)});
async function readSheet(file){
 if(file.size>30e6)throw oops('This file is too large to be a character sheet.');
 const lib=await loadPdf(),doc=await lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise,out=[];
 for(let i=1;i<=Math.min(doc.numPages,40);i++)for(const a of await(await doc.getPage(i)).getAnnotations()){
  const v=Array.isArray(a.fieldValue)?a.fieldValue[0]:a.fieldValue;
  if(a.fieldName&&typeof v==='string'&&v.trim()&&v!=='Off')out.push([a.fieldName.trim().toLowerCase().replace(/\s+/g,' '),v.trim()])}
 doc.destroy();return out}
// The free rules drop the wizards' names: "Melf's Acid Arrow" is "Acid Arrow" there.
const RENAMED={"bigby's hand":'Arcane Hand',"mordenkainen's sword":'Arcane Sword',"evard's black tentacles":'Black Tentacles',"tasha's bubbling cauldron":''};
const plain=t=>t.toLowerCase().replace(/[’‘]/g,"'").replace(/\s*[\[(](legacy|ritual|r|c)[\])]/g,'').trim();
function findSpell(name,SP){const p=plain(name),k=t=>t.replace(/[^a-z]/g,'');
 const alt=p in RENAMED?RENAMED[p].toLowerCase():/^(bigby|drawmij|evard|leomund|melf|mordenkainen|nystul|otiluke|otto|rary|tasha|tenser)'s /.test(p)?p.replace(/^\w+'s /,''):p;
 return SP.find(s=>k(plain(s.n))===k(p))||SP.find(s=>alt&&k(plain(s.n))===k(alt))}
// Hit points, limited uses ("Name • 2 / Long Rest") and things that run out.
function readTracker(fields,F,ch,check){
 const t=ch.tk,hp=parseInt(F.maxhp);if(hp>0)t.max=hp;else check.push('Maximum HP was not found, so it is an estimate. Set it on the Character tab.');
 const key=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z]/g,''),known=features(ch).map(f=>key(f.n).replace(/(cleric|paladin)$/,''));known.push('focuspoints','monksfocus','fontofmagic','layonhands','bardicinspiration');
 const seen=new Set();let name='';
 const add=(n,max,back)=>{n=n.replace(/^[*|\s]+/,'').trim();const k=key(n);if(!k||!max||max>99||seen.has(k)||known.some(x=>k.includes(x)))return;if(findSpellName(n))return;seen.add(k);t.own.push({n:n.slice(0,40),max,back,used:0})};
 const findSpellName=n=>fields.some(([k,v])=>/^spellname/.test(k)&&key(v)===key(n));
 for(const[k,v]of fields)if(/^(actions|featurestraits)\d*$/.test(k))for(const L of v.split(/\r?\n/)){
  const u=/(\d+)\s*\/\s*(Short|Long) Rest/i.exec(L),b=u&&(u[2].toLowerCase()==='short'?'short':'long'),head=/^\s*[*|]?\s*([^•|*]{2,60}?)\s*(•|$)/.exec(L);
  if(u){const own=/^\s*[*|]?\s*([^•|*\d\s][^•|*]{1,59}?)\s*•/.exec(L);add(own?own[1]:name,+u[1],b)}
  else if(/^\s*\*/.test(L)&&head)name=head[1]}
 for(const[k,v]of fields){const m=/^eq name ?(\d+)$/.exec(k);if(!m)continue;const q=parseInt(F['eq qty'+m[1]]??F['eq qty '+m[1]])||1;
  if(/potion|scroll|elixir|philter|\boil\b|ammunition|arrow|bolts?\b|bullet|needle|\bdarts?\b|javelin|\bacid\b|alchemist's fire|holy water|antitoxin|poison|ration/i.test(v)&&!/case|quiver|kit|supplies/i.test(v)){const o=t.items.find(x=>x.n===v);if(o)o.q+=q;else t.items.push({n:v.slice(0,40),q})}}
 if(t.own.length)check.push(`Resources read from the sheet: ${t.own.map(o=>`${o.n} (${o.max})`).join(', ')}. Hide any you do not need on the Track tab.`);
 return`${t.max?`${t.max} HP, `:''}${t.items.length} consumables.`}
function sheetToCharacter(fields,SP,tidy,lib=[]){
 lib=JSON.parse(JSON.stringify(lib));
 const F={};for(const[k,v]of fields)F[k]??=v;
 const cl=F['class level'];if(!cl)throw oops('This does not look like a D&D Beyond character sheet.');
 const check=[],classes=[];let other=0;
 for(const m of cl.matchAll(/([A-Za-z][A-Za-z ]*?)\s+(\d+)/g)){const id=m[1].trim().toLowerCase(),lv=+m[2];
  if(CLASSES[id]&&id!=='non-caster')classes.push({id,lv,sub:''});
  else if(id!=='non-caster'&&classes.filter(isOwn).length<3)classes.push({id:'custom'+(classes.filter(isOwn).length+1),lv,sub:'',nm:m[1].trim().slice(0,40),src:m[1].trim().slice(0,60),hd:8,ty:'',ml:[]});
  else{other+=lv;if(id!=='non-caster')check.push(`${m[1].trim()} counts as a non-caster with d8 hit dice, because three classes of your own is the most this app holds.`)}}

 if(!classes.length&&!other)throw oops('No class and level were found in this sheet.');
 if(other)classes.push({id:'non-caster',lv:other,sub:''});
 const abil={};for(const[A,k]of[['Intelligence','int'],['Wisdom','wis'],['Charisma','cha']]){
  const two=[F[k],F[k+'mod']],sg=two.find(x=>/^[+\-−–]\s*\d/.test(x||'')),sc=two.find(x=>/^\d+$/.test(x||''));
  abil[A]=sg?parseInt(sg.replace(/[−–]/,'-').replace(/\s/g,'')):sc?Math.floor((sc-10)/2):0;
  if(!sg&&!sc)check.push(`${A} was not found, so it is set to +0.`)}
 const text=fields.filter(([k])=>/^(featurestraits|race|feats?)/.test(k)).map(x=>x[1]).join('\n').replace(/[’‘]/g,"'"),has=t=>new RegExp('(^|[^a-z])'+t+'([^a-z]|$)','i').test(text);
 // Rows come in order, and each level heading covers the rows after it.
 const rows=[];let lv=null;
 for(const[k,v]of fields){let m;
  if(/^spellheader\d+$/.test(k))lv=/cantrip/i.test(v)?0:+(/(\d)/.exec(v)||[])[1]||lv;
  else if((m=/^spellname(\d+)$/.exec(k))){const g=c=>F['spell'+c+m[1]]||'';
   rows.push({name:v.replace(/\s*\[R\]$/i,''),l:lv,s:findSpell(v,SP)||findSpell(v,lib),mark:g('prepared'),src:g('source'),a:g('savehit'),t:g('castingtime'),r:g('range').replace(/\s*null$/,''),d:g('duration'),k:g('components')})}}
 const names=new Set(rows.map(r=>r.s?.n));
 // Casting from outside the free rules is worked out from the sheet: a class of its own, or a fighter, rogue, barbarian or monk whose subclass casts.
 const srcOf=c=>(c.src||c.id).toLowerCase(),from1=c=>rows.filter(r=>{const f=r.src.toLowerCase().trim();return f===srcOf(c)||f.startsWith(srcOf(c)+' ')}),AB={INT:'Intelligence',WIS:'Wisdom',CHA:'Charisma'};
 const abilOf=c=>{for(const[k,v]of fields){const m=/^spellcastingclass(\d+)$/.exec(k);if(m&&v.toLowerCase().includes(srcOf(c))){const a=AB[(F['spellcastingability'+m[1]]||'').trim().slice(0,3).toUpperCase()];if(a)return a}}return null};
 const listOf=R=>{const S=R.map(r=>r.s).filter(s=>s&&!s.own),n=k=>S.filter(s=>s.c.includes(k)).length;return Object.keys(CLASSES).filter(k=>CLASSES[k].prep).sort((a,b)=>n(b)-n(a)||(b==='wizard')-(a==='wizard'))[0]};
 const feats0=fields.filter(([k])=>/^(featurestraits|actions)/.test(k)).map(x=>x[1]).join('\n').replace(/[’‘]/g,"'"),slots0=fields.filter(([k])=>/^spellslot/.test(k)).map(([,v])=>/^(\d+) slots?\b/i.exec(v)?.[1]).filter(Boolean).join('');
 for(const c of classes){const R=from1(c),sees=fields.some(([k,v])=>/^spellcastingclass\d+$/.test(k)&&v.toLowerCase().includes(srcOf(c)));
  if(isOwn(c)){if(!R.length&&!sees){check.push(`${c.nm} is not in the free rules, so it is set up as a class of your own, with a d8 hit die and no spells. Check it under Edit ${c.nm} on the Character tab.`);continue}
   const top=Math.max(0,...R.map(r=>r.s?r.s.l:r.l??0)),alone=classes.length===1&&!other,fits=t=>spellSlots({classes:[{...c,ty:t}]}).join('').replace(/0+$/,'')===slots0;
   c.ty=alone&&slots0&&['full','half','third'].find(fits)||(top>maxSpell({...c,ty:'half'})?'full':'half');c.ca=abilOf(c)||'Intelligence';c.cl=listOf(R);c.cn=R.filter(r=>(r.s?r.s.l:r.l)===0).length;c.ml=[...new Set(R.filter(r=>!r.s||!r.s.c.includes(c.cl)).map(r=>r.s?.n||r.name))];
   check.push(`${c.nm} is not in the free rules, so it is set up as a class of your own, worked out from the sheet: ${{full:'full',half:'half',third:'one-third'}[c.ty]} casting with ${c.ca}, from the ${c.cl} list. Check that, its hit die (d8) and its numbers under Edit ${c.nm} on the Character tab.`);continue}
  if(canCast(c)&&c.lv>=3&&R.length&&!/eldritch knight|arcane trickster/i.test(feats0)){const n=/(?:^|\n)[*|\s]*((?:warrior|way|path) of (?:the )?[a-z][a-z' ]{2,40}?)\s*(?:•|\n|$)/i.exec(/monk|barbarian/.test(c.id)?feats0:'')?.[1];
   Object.assign(c,{cast:1,cl:listOf(R),ca:abilOf(c)||'Intelligence',subn:n||'Spellcaster'});check.push(`The sheet lists ${c.id} spells, so the subclass is set to one-third casting with ${c.ca}, from the ${c.cl} list. Change that on the Character tab, under Edit ${c.subn}.`)}}
 const ch=tidy({classes,abil,prep:{},used:Array(9).fill(0),pactUsed:0,arcUsed:{},con:null,own:[],feats:[],species:{id:'Other species',lin:'',ab:'Charisma'}});
 ch.name=(F.charactername||'').slice(0,40)||'Imported';
 const top=INT_WIS_CHA.reduce((a,b)=>abil[b]>abil[a]?b:a);
 // subclass
 const SUB={'Life Domain':/life domain/i,'Oath of Devotion':/oath of devotion/i,Draconic:/draconic (sorcery|bloodline)/i,'Eldritch Knight':/eldritch knight/i,'Arcane Trickster':/arcane trickster/i,Fiend:/(^|[^a-z])(the )?fiend( patron)?([^a-z]|$)/i};
 for(const c of classes){const subs=Object.keys(CLASSES[c.id].subs);if(c.lv<3||!subs.length)continue;
  if(c.id==='druid'){if(/circle of the land/i.test(text)){c.sub=subs.map(s=>[s,Object.values(CLASSES.druid.subs[s]).flat().filter(n=>names.has(n)).length]).sort((a,b)=>b[1]-a[1])[0][0];check.push(`Circle of the Land: set to ${c.sub.slice(6)}. Change it on the Character tab if your land differs.`)}}
  else c.sub=subs.find(s=>SUB[s].test(text))||'';
  if(!c.sub&&!/fighter|rogue/.test(c.id))check.push(`The ${c.id} subclass is not one of the free-rules ones. Its extra spells are taken from the sheet. You can name it on the Character tab.`)}
 // species and lineage
 const race=F.race||'',sid=Object.keys(SPECIES).find(s=>s!=='Other species'&&new RegExp('(^|[^a-z])'+s+'([^a-z]|$)','i').test(race.replace(/half-?\s?(elf|orc)/i,'')));
 if(race.trim()&&(!sid||race.trim().toLowerCase()!==sid.toLowerCase()))ch.species.nm=race.trim().slice(0,40);
 if(sid){ch.species={id:sid,lin:'',ab:top,...(ch.species.nm?{nm:ch.species.nm}:{})};const L=SPECIES[sid].lins;
  if(L){const score=l=>(has(l.replace(/ (Elf|Gnome)$/,'')+'( (elf|elven|gnome|legacy|lineage))?')&&new RegExp(l,'i').test(race+'\n'+text)?10:0)+Object.values(L[l]).flat().filter(n=>names.has(n)).length;
   const best=Object.keys(L).map(l=>[l,score(l)]).sort((a,b)=>b[1]-a[1]);ch.species.lin=best[0][0];
   check.push(`${sid}: ${best[0][1]?'read as':'no lineage found, set to'} ${best[0][0]}, casting with ${top}. The sheet does not say which ability it uses.`)}}
 else check.push(`${race||'Species'} is not in the list, so no species spells were added.`);
 // feats and features
 for(const id of Object.keys(FEATS)){if(id==='Other feat or trait')continue;
  let yes;const mi=/^Magic Initiate \((\w+)\)/.exec(id);
  if(mi)yes=new RegExp('magic initiate[^\\n]{0,4}\\(?'+mi[1],'i').test(text)||rows.some(r=>new RegExp('magic initiate.*'+mi[1],'i').test(r.src));
  else{const n=id.replace(/^.*: /,'');yes=new RegExp('(^|\\n)[*| ]*(primal order: |divine order: )?'+n.replace('-','[- ]?')+'\\s*(•|\\n|$)','i').test(text)}
  if(yes&&FEATS[id].need(ch))ch.feats.push({id,ab:top})}
 if(/magic initiate/i.test(text)&&!ch.feats.some(f=>/^Magic/.test(f.id)))check.push('Magic Initiate was found without its spell list. Add it on the Character tab.');
 const pickAb=ch.feats.filter(f=>!FEATS[f.id].ab&&!FEATS[f.id].none);if(pickAb.length)check.push(`${pickAb.map(f=>f.id).join(', ')}: set to cast with ${top}. Change it if you chose another ability.`);
 const tk=readTracker(fields,F,ch,check);readSheetStats(fields,F,ch);
 // spells
 const put=(id,n)=>{const a=ch.prep[id]??=[];if(!a.includes(n))a.push(n)},cs=classes.filter(c=>castAs(c).prep);
 const third=classes.filter(isThird),mine=[],unready=[],shelf=[],wiz=classes.find(c=>c.id==='wizard');if(wiz)wiz.book=[];let count=0;
 const other1=()=>{if(!ch.feats.some(f=>f.id==='Other feat or trait'))ch.feats.push({id:'Other feat or trait',ab:top});return'feat:Other feat or trait'};
 const seen=new Set(),letters=t=>plain(t).replace(/[^a-z]/g,''),held=fields.filter(([k])=>/^(eq|attuned) name ?\d+$/.test(k)).map(x=>x[1]);
 const itemOf=src=>{const a=letters(src);return a.length>3&&!classes.some(c=>letters(srcOf(c))===a)?held.find(h=>{const b=letters(h);return b===a||b.length>5&&a.length>5&&(b.startsWith(a)||a.startsWith(b))}):null};
 for(const r of rows){let s=r.s;const item=itemOf(r.src);const key=(s?.n||r.name)+'|'+r.src;if(seen.has(key))continue;seen.add(key);
  const l=s?s.l:r.l??1;
  const from=r.src.toLowerCase().trim(),of=id=>{const n=srcOf(classes.find(c=>c.id===id)||{id});return from===n||from.startsWith(n+' ')||third.some(c=>c.id===id&&from===c.sub.toLowerCase())||!from&&cs.length===1&&cs[0].id===id},known=['bard','sorcerer','warlock',...third.map(c=>c.id)].some(of),inBook=!!wiz&&l>0&&!item&&of('wizard'),idle=l&&!item&&!r.mark&&!known&&rows.some(x=>x.mark);
  if(idle&&!inBook){unready.push(r.name);continue}
  if(!s){s=ch.own.find(o=>o.n===r.name);if(!s){const T={A:'Action',BA:'Bonus Action',R:'Reaction'}[(/^1?\s*(BA|A|R)$/i.exec(r.t)||[])[1]?.toUpperCase()]||r.t||'Not in the sheet',sv=/(STR|DEX|CON|INT|WIS|CHA)/i.exec(r.a);
    s={n:r.name,own:1,l,s:'Your own',c:[],t:T,rit:0,r:r.r||'Not in the sheet',k:r.k||'Not in the sheet',d:r.d||'Not in the sheet',con:/concentration/i.test(r.d)?1:0,a:sv?sv[1].toUpperCase()+' save':/^[+\-]\d/.test(r.a)?'Spell attack':'',x:'<p>The PDF does not include what this spell does. </p>',up:'',blank:1};ch.own.push(s)}}
  if(s.blank||/^<p>The PDF does not include/.test(s.x))mine.push(s.n);
  if(inBook){if(s.own&&!s.c.includes('wizard'))s.c.push('wizard');if(!wiz.book.includes(s.n))wiz.book.push(s.n);if(idle){shelf.push(s.n);continue}}
  count++;
  const group=(k,slots)=>{let g=ch.gear.find(g=>g.k===k);if(!g)ch.gear.push(g={k,n:k,ab:top,slots,uses:1,spells:[]});if(!g.spells.includes(s.n))g.spells.push(s.n);put('gear:'+k,s.n)};
  if(item){group(item,0);continue}
  const ex=extraSources(ch),src=r.src.toLowerCase().replace(/[’‘]/g,"'");
  const c=cs.find(c=>src===srcOf(c))||cs.find(c=>src.startsWith(srcOf(c)+' '))||third.find(c=>src===c.sub.toLowerCase());
  // What a subclass gives a class of the player's own is always ready and does not count.
  {const L=cs.filter(isOwn),a=L[0],sp=/^(.{3,60}) spells$/i.exec(r.src.trim())?.[1];if(a&&L.length===1&&r.mark==='P'&&(src===srcOf(a)||sp&&a.lv>=3&&(!a.subn||a.subn===sp)&&!cs.some(c=>c!==a&&c.lv>=3&&!c.sub)&&!ex.some(x=>x.name.toLowerCase()===sp.toLowerCase()))){if(sp&&src!==srcOf(a))a.subn=sp;(a.alw??=[]).includes(s.n)||a.alw.push(s.n);continue}}
  if(c||(!src&&cs.length)){const k=c||cs.find(c=>s.c.some(x=>listsFor(c).includes(x)))||cs[0];if(isOwn(k)){if(!listsFor(k).some(x=>s.c.includes(x))&&!k.ml.includes(s.n))k.ml.push(s.n)}else if(s.own&&!s.c.includes(listId(k)))s.c.push(listId(k));
   if(!alwaysPrepared(k).includes(s.n))put(k.id,s.n);continue}
  const e=ex.find(x=>x.id!=='species'&&src.includes(x.name.toLowerCase().replace(/^.*: /,'')))||ex.find(x=>x.name.startsWith('Magic Initiate')&&src.includes('magic initiate')&&groupFor(x,s))||(ex.find(x=>x.id==='species'&&(s.n in x.fixed||x.groups.length&&!s.l&&/elf|elven|lineage/.test(src))));
  if(e&&s.n in e.fixed)continue;
  if(e&&groupFor(e,s)){put(e.id,s.n);continue}
  // A subclass or invocation, or something not modelled: the class it belongs to, or the catch-all.
  if(cs.some(c=>alwaysPrepared(c).includes(s.n)))continue;
  if(r.src)group(r.src.slice(0,80),1);else put(other1(),s.n)}
 if(ch.prep['feat:Other feat or trait'])check.push(`${ch.prep['feat:Other feat or trait'].join(', ')}: from a subclass, feat or item not modelled yet, so filed under “Other feat or trait” with one use a day. Change that on Track.`);
 const loose=ch.gear.filter(g=>g.slots);if(loose.length)check.push(`${loose.map(g=>`${g.n} (${g.spells.join(', ')})`).join('; ')}: set to one use a day without a slot, or your own slots. Tap the source under a spell's name to change that.`);
 for(const g of ch.gear.filter(g=>!g.slots))check.push(`${g.n} brought ${g.spells.length} spell${g.spells.length>1?'s':''}, each cast once a day from the item: ${g.spells.join(', ')}. If yours has fewer, open the ones it lacks on the Spells tab and tap “Remove from”. The next import remembers.`);
 if(shelf.length)check.push(`In the spellbook, not prepared: ${shelf.join(', ')}.`);
 {const so=classes.find(c=>c.id==='sorcerer'&&c.lv>1);if(so){const all=fields.filter(([k])=>/^(featurestraits|actions)/.test(k)).map(x=>x[1]).join('\n'),L=['Careful','Distant','Empowered','Extended','Heightened','Quickened','Seeking','Subtle','Transmuted','Twinned'].map(n=>n+' Spell').filter(n=>new RegExp('(^|\\n)[*|\\s]*(metamagic\\W+)?'+n+'\\s*(•|\\||:|\\n|$)','i').test(all));if(L.length&&L.length<=(so.lv>=17?6:so.lv>=10?4:2)){so.mm=L;check.push(`Metamagic read from the sheet: ${L.join(', ')}.`)}else check.push('Choose your Metamagic options under Sorcery Points on Track.')}}
 if(unready.length)check.push(`Skipped because the sheet does not mark them as prepared: ${unready.join(', ')}.`);
 if(!rows.length)check.push('The sheet lists no spells.');
 return{lib,char:ch,mine:[...new Set(mine)],name:ch.name,check:[...new Set(check)],found:`${cl}, ${race||'unknown species'}, ${count} spells${ch.feats.length?`, ${ch.feats.map(f=>f.id).join(', ')}`:''}. ${tk} Everything starts full.`}}
if(typeof module!=='undefined')module.exports={sheetToCharacter,findSpell};
