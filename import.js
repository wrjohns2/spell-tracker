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
 return SP.find(s=>k(plain(s.n))===k(p))||SP.find(s=>s.nm&&k(plain(s.nm))===k(p))||SP.find(s=>alt&&k(plain(s.n))===k(alt))}
// How many of an item: "1,000" is a thousand, and 0 is none left.
const qtyOf=(F,i)=>{const n=parseInt(String(F['eq qty'+i]??F['eq qty '+i]??'').replace(/,/g,''));return Number.isFinite(n)&&n>=0?n:1};
// Hit points, limited uses ("Name • 2 / Long Rest") and things that run out.
const RESTTAIL=/:\s*\d+\s*\/\s*(s|l)[a-z ]*$/i;
function readTracker(fields,F,ch,check){
 const t=ch.tk,hp=parseInt(F.maxhp);if(hp>0)t.max=hp;else check.push('Maximum HP was not found, so it is an estimate. Set it on the Character tab.');
 const key=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z]/g,''),known=features(ch).map(f=>key(f.n).replace(/(cleric|paladin)$/,''));known.push('focuspoints','monksfocus','fontofmagic','layonhands','bardicinspiration');
 const seen=new Set();let name='';
 const add=(n,max,back,f)=>{n=n.replace(/^[*|\s]+/,'').replace(/\s*[-–:]\s*(weal|woe)\s*(\((even|odd)\))?$/i,'').trim();const k=key(n);if(!k||!max||max>99||seen.has(k)||known.some(x=>k.includes(x)))return;if(findSpellName(n))return;seen.add(k);t.own.push({n:n.slice(0,40),max,back,...(f?{f}:{}),used:0})};
 const findSpellName=n=>fields.some(([k,v])=>/^spellname/.test(k)&&key(v)===key(n));
 for(const[k,v]of fields)if(/^(actions|featurestraits)\d*$/.test(k))for(const L of v.split(/\r?\n/)){
  const u=/(\d+)\s*\/\s*(Short|Long) Rest/i.exec(L),b=u&&(u[2].toLowerCase()==='short'?'short':'long'),head=/^\s*[*|]?\s*([^•|*]{2,60}?)\s*(•|$)/.exec(L);
  const z=!u&&/^\s*[*|]?\s*([^•|*:]{2,60}?):\s*(\d+)\s*\/\s*Other\b/i.exec(L);
  if(z){const hero=/^hero points?$/i.test(z[1])&&+z[2]===5+Math.floor(totalLevel(ch)/2);add(z[1],+z[2],hero?'level':'',hero?'5 + level/2':'');continue}
  if(u){const own=/^\s*[*|]?\s*([^•|*\d\s][^•|*]{1,59}?)\s*•/.exec(L);add(own?own[1].replace(RESTTAIL,''):name,+u[1],b)}
  else if(/^\s*\*/.test(L)&&head)name=head[1]}
 for(const[k,v]of fields){const m=/^eq name ?(\d+)$/.exec(k);if(!m)continue;const q=qtyOf(F,m[1]);
  if(/potion|scroll|elixir|philter|\boil\b|ammunition|arrow|bolts?\b|bullet|needle|\bdarts?\b|javelin|\bacid\b|alchemist's fire|holy water|antitoxin|poison|ration/i.test(v)&&!/case|quiver|kit|supplies/i.test(v)){const o=t.items.find(x=>x.n===v);if(o)o.q+=q;else t.items.push({n:v.slice(0,40),q})}}
 if(t.own.length)check.push(`Resources read from the sheet: ${t.own.map(o=>`${o.n} (${o.max})`).join(', ')}. Hide any you do not need on the Track tab.`);
 return`${t.max?`${t.max} HP, `:''}${t.items.length} consumables.`}
// "1BA", "1m" and so on. A ritual's own ten minutes are left off: "11m" is a minute.
const castTime=t=>{const b={A:'Action',BA:'Bonus Action',R:'Reaction',S:'Special'}[(/^1?\s*(BA|A|R|S)(\s*\+\s*10m)?$/i.exec(t||'')||[])[1]?.toUpperCase()];if(b)return b;const m=/^(\d+)\s*(m|h)$/i.exec(t||'');if(!m)return t||'Not in the sheet';const h=/h/i.test(m[2]),n=!h&&+m[1]%10===1&&+m[1]>10?m[1]-10:+m[1];return n+(h?' hour':' minute')+(n>1?'s':'')};
const tkOwn=(ch,o)=>{const i=ch.tk.own.findIndex(x=>x.n.toLowerCase()===o.n.toLowerCase());if(i>=0)ch.tk.own.splice(i,1);ch.tk.own.push(o)};
const cap1=t=>t[0].toUpperCase()+t.slice(1).toLowerCase();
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
 const text0=fields.filter(([k])=>/^(featurestraits|race|feats?)/.test(k)).map(x=>x[1]).join('\n').replace(/[’‘]/g,"'"),has=t=>new RegExp('(^|[^a-z])'+t+'([^a-z]|$)','i').test(text0);
 // Rows come in order, and each level heading covers the rows after it.
 const rows=[];let lv=null;
 for(const[k,v]of fields){let m;
  if(/^spellheader\d+$/.test(k))lv=/cantrip/i.test(v)?0:+(/(\d)/.exec(v)||[])[1]||lv;
  else if((m=/^spellname(\d+)$/.exec(k))){const g=c=>F['spell'+c+m[1]]||'';
   rows.push({name:v.replace(/\s*\[R\]$/i,''),l:lv,s:findSpell(v,SP)||findSpell(v,lib),mark:g('prepared'),src:g('source'),a:g('savehit'),note:g('notes'),t:g('castingtime'),r:g('range').replace(/\s*null$/,''),d:g('duration'),k:g('components')})}}
 const names=new Set(rows.map(r=>r.s?.n));
 // Casting from outside the free rules is worked out from the sheet: a class of its own, or a fighter, rogue, barbarian or monk whose subclass casts.
 const srcOf=c=>(c.src||c.id).toLowerCase(),lt=t=>String(t).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z]/g,''),from1=c=>rows.filter(r=>{const f=r.src.toLowerCase().trim();return f===srcOf(c)||f.startsWith(srcOf(c)+' ')}),AB={INT:'Intelligence',WIS:'Wisdom',CHA:'Charisma'};
 const abilOf=c=>{for(const[k,v]of fields){const m=/^spellcastingclass(\d+)$/.exec(k),i=m?v.toLowerCase().split('/').findIndex(x=>x.includes(srcOf(c))):-1;if(i<0)continue;const x=(F['spellcastingability'+m[1]]||'').split('/'),a=AB[(x[i]??x[0]).trim().slice(0,3).toUpperCase()];if(a)return a}return null};
 const listOf=R=>{const S=R.map(r=>r.s).filter(s=>s&&!s.own),n=k=>S.filter(s=>s.c.includes(k)).length;return Object.keys(CLASSES).filter(k=>CLASSES[k].prep).sort((a,b)=>n(b)-n(a)||(b==='wizard')-(a==='wizard'))[0]};
 const feats0=fields.filter(([k])=>/^(featurestraits|actions)/.test(k)).map(x=>x[1]).join('\n').replace(/\r\n?/g,'\n').replace(/[’‘]/g,"'"),slots0=fields.filter(([k])=>/^spellslot/.test(k)).map(([,v])=>/^(\d+) slots?\b/i.exec(v)?.[1]).filter(Boolean).join('');
 // The sheet names a subclass on the line under "Warlock Subclass", and lists each feature under its class.
 const esc1=t=>t.replace(/[^a-z ]/g,'.'),subLine=c=>new RegExp('\\*\\s*'+esc1(srcOf(c))+' subclass\\b[^\\n]*\\n\\s*\\|\\s*([^\\n•]+?)\\s*(?:•|\\n|$)','i').exec(feats0)?.[1].replace(/\s*\([\w-]{2,9}\)$/,'').slice(0,60)||'';
 const under=new Map;{let at=null;for(const L of feats0.split('\n')){const h=/^\s*===\s*(.+?)\s*===/.exec(L);if(h){const n=h[1].toLowerCase();at=/ features$/.test(n)?classes.find(c=>n===srcOf(c)+' features')||null:'other';continue}const f=/^\s*\*\s*([^•]+?)\s*(•|$)/.exec(L);if(f&&at&&!under.has(lt(f[1])))under.set(lt(f[1]),at)}}
 // The notes say how a spell is paid for: "1/LR", "1 Use (5/5)" or "3 Charges (10/10)".
 const useOf=t=>{let m=/(\d+) Charges? \(\d+\/(\d+)\)/i.exec(t);if(m)return{cost:+m[1],max:+m[2]};m=/\d+ Uses? \(\d+\/(\d+)\)/i.exec(t);if(m)return{n:+m[1],back:'long'};m=/(?:^|[ ,])(\d+)\/(LR|SR)\b/i.exec(t);return m?{n:+m[1],back:/s/i.test(m[2])?'short':'long'}:null},useMap={};
 for(const r of rows)useMap[(r.s?.n||r.name)+'|'+r.src]??=useOf(r.note)||undefined;
 for(const c of classes){const R=from1(c),sees=fields.some(([k,v])=>/^spellcastingclass\d+$/.test(k)&&v.toLowerCase().includes(srcOf(c)));
  if(isOwn(c)){if(!R.length&&!sees){check.push(`${c.nm} is not in the free rules, so it is set up as a class of your own, with a d8 hit die and no spells. Check it under Edit ${c.nm} on the Character tab.`);continue}
   const top=Math.max(0,...R.map(r=>r.s?r.s.l:r.l??0)),alone=classes.length===1&&!other,fits=t=>spellSlots({classes:[{...c,ty:t}]}).join('').replace(/0+$/,'')===slots0;
   c.ty=alone&&slots0&&['full','half','third'].find(fits)||(top>maxSpell({...c,ty:'half'})?'full':'half');c.ca=abilOf(c)||'Intelligence';c.cl=listOf(R);c.cn=R.filter(r=>(r.s?r.s.l:r.l)===0).length;c.ml=[...new Set(R.filter(r=>!r.s||!r.s.c.includes(c.cl)).map(r=>r.s?.n||r.name))];
   check.push(`${c.nm} is not in the free rules, so it is set up as a class of your own, worked out from the sheet: ${{full:'full',half:'half',third:'one-third'}[c.ty]} casting with ${c.ca}, from the ${c.cl} list. Check that, its hit die (d8) and its numbers under Edit ${c.nm} on the Character tab.`);continue}
  if(canCast(c)&&c.lv>=3&&R.length&&!/eldritch knight|arcane trickster/i.test(subLine(c)||feats0)){const n=subLine(c)||/(?:^|\n)[*|\s]*((?:warrior|way|path) of (?:the )?[a-z][a-z' ]{2,40}?)\s*(?:•|\n|$)/i.exec(/monk|barbarian/.test(c.id)?feats0:'')?.[1];
   Object.assign(c,{cast:1,cl:listOf(R),ca:abilOf(c)||'Intelligence',subn:n||'Spellcaster'});check.push(`The sheet lists ${c.id} spells, so the subclass is set to one-third casting with ${c.ca}, from the ${c.cl} list. Change that on the Character tab, under Edit ${c.subn}.`)}}
 const ch=tidy({classes,abil,prep:{},used:Array(9).fill(0),pactUsed:0,arcUsed:{},con:null,own:[],feats:[],species:{id:'Other species',lin:'',ab:'Charisma'}});
 ch.name=(F.charactername||'').slice(0,40)||'Imported';
 const top=INT_WIS_CHA.reduce((a,b)=>abil[b]>abil[a]?b:a);
 // subclass
 const SUB={'Life Domain':/life domain/i,'Oath of Devotion':/oath of devotion/i,Draconic:/draconic (sorcery|bloodline)/i,'Eldritch Knight':/eldritch knight/i,'Arcane Trickster':/arcane trickster/i,Fiend:/(^|[^a-z])(the )?fiend( patron)?([^a-z]|$)/i};
 for(const c of classes){const subs=Object.keys(CLASSES[c.id].subs),said=subLine(c),text=said||text0;if(c.lv<3)continue;if(!subs.length){if(said)c.subn=said;continue}
  if(c.id==='druid'){if(/circle of the land/i.test(text)){c.sub=subs.map(s=>[s,Object.values(CLASSES.druid.subs[s]).flat().filter(n=>names.has(n)).length]).sort((a,b)=>b[1]-a[1])[0][0];check.push(`Circle of the Land: set to ${c.sub.slice(6)}. Change it on the Character tab if your land differs.`)}}
  else c.sub=subs.find(s=>SUB[s].test(text))||'';
  if(!c.sub&&said)c.subn=said;else if(!c.sub&&!/fighter|rogue/.test(c.id))check.push(`The ${c.id} subclass is not one of the free-rules ones. Its extra spells are taken from the sheet. You can name it on the Character tab.`)}
 const text=text0;
 // species and lineage
 const race=F.race||'',sid=Object.keys(SPECIES).find(s=>s!=='Other species'&&new RegExp('(^|[^a-z])'+s+'([^a-z]|$)','i').test(race.replace(/half-?\s?(elf|orc)/i,'')));
 if(race.trim()&&(!sid||race.trim().toLowerCase()!==sid.toLowerCase()))ch.species.nm=race.trim().slice(0,40);
 if(sid){ch.species={id:sid,lin:'',ab:top,...(ch.species.nm?{nm:ch.species.nm}:{})};const L=SPECIES[sid].lins;
  if(L){const score=l=>(has(l.replace(/ (Elf|Gnome)$/,'')+'( (elf|elven|gnome|legacy|lineage))?')&&new RegExp(l,'i').test(race+'\n'+text)?10:0)+Object.values(L[l]).flat().filter(n=>names.has(n)).length;
   const best=Object.keys(L).map(l=>[l,score(l)]).sort((a,b)=>b[1]-a[1]);ch.species.lin=best[0][0];
   check.push(`${sid}: ${best[0][1]?'read as':'no lineage found, set to'} ${best[0][0]}, casting with ${top}. The sheet does not say which ability it uses.`)}}
 else check.push(`${race||'Species'} is not in the list, so no species spells were added.`);
 // feats and features
 const abUnder=n=>{const L=feats0.split('\n'),i=L.findIndex(x=>{const f=/^\s*\*\s*([^•]+?)\s*(•|$)/.exec(x);return f&&lt(f[1])===lt(n)});for(let k=i+1;i>=0&&k<L.length&&!/^\s*(\*|===)/.test(L[k]);k++){const m=/^\s*\|\s*(?:[^•|]* - )?(Intelligence|Wisdom|Charisma)\s*•/i.exec(L[k]);if(m)return cap1(m[1])}return null},told=new Set;
 for(const id of Object.keys(FEATS)){if(id==='Other feat or trait')continue;
  let yes;const mi=/^Magic Initiate \((\w+)\)/.exec(id);
  if(mi)yes=new RegExp('magic initiate[^\\n]{0,4}\\(?'+mi[1],'i').test(text)||rows.some(r=>new RegExp('magic initiate.*'+mi[1],'i').test(r.src));
  else{const n=id.replace(/^.*: /,'');yes=new RegExp('(^|\\n)[*| ]*(primal order: |divine order: )?'+n.replace('-','[- ]?')+'\\s*(•|\\n|$)','i').test(text)}
  if(yes&&FEATS[id].need(ch)){const a=abUnder(id.replace(/^.*: /,''));if(a)told.add(id);ch.feats.push({id,ab:a||top,...(a?{say:1}:{})})}}
 {const a=['Gnomish','Elven','Elvish','Fiendish','Tiefling'].map(x=>['Lineage Spells','Lineage','Legacy','Legacy Spells'].map(y=>abUnder(x+' '+y)).find(Boolean)).find(Boolean);if(a&&ch.species.id!=='Other species'){ch.species.ab=a;const i=check.findIndex(x=>x.startsWith(ch.species.id+': ')&&/casting with/.test(x));if(i>=0){if(/no lineage found/.test(check[i]))check[i]=check[i].replace(/, casting with.*/,'.');else check.splice(i,1)}}}
 if(/magic initiate/i.test(text)&&!ch.feats.some(f=>/^Magic/.test(f.id)))check.push('Magic Initiate was found without its spell list. Add it on the Character tab.');
 const pickAb=ch.feats.filter(f=>!FEATS[f.id].ab&&!FEATS[f.id].none&&!told.has(f.id));if(pickAb.length)check.push(`${pickAb.map(f=>f.id).join(', ')}: set to cast with ${top}. Change it if you chose another ability.`);
 const tk=readTracker(fields,F,ch,check);readSheetStats(fields,F,ch);
 // A roll to record needs a counter, also when the sheet does not print one.
 {const got=[];for(const f of ch.sh.feat){const R=detectRoll(f.x),n=lt(f.n);if(!R||!n||[...ch.tk.own,...features(ch)].some(o=>lt(o.n)===n||lt(o.n).startsWith(n+' - '))||fields.some(([k,v])=>/^spellname/.test(k)&&lt(v)===n))continue;
   const x=f.x,max=R.k?(/^portent$/i.test(f.n)&&ch.sh.feat.some(g=>/^greater portent/i.test(g.n))?3:R.k):+/\+?(\d+) times\b/i.exec(x)?.[1]||(/proficiency bonus/i.test(x)?profBonus(ch):Math.max(1,ch.abil[/(intelligence|charisma) modifier/i.exec(x)?.[1].toLowerCase().replace(/^./,c=>c.toUpperCase())||'Wisdom']||0));
   ch.tk.own.push({n:f.n.slice(0,40),max,back:/short\b[^.]{0,12}\brest/i.test(x)?'short':'long',used:0});got.push(f.n)}
  if(got.length)check.push(`Put on Track, to record what you roll: ${got.join(', ')}.`)}
 // spells
 const put=(id,n)=>{const a=ch.prep[id]??=[];if(!a.includes(n))a.push(n)},cs=classes.filter(c=>castAs(c).prep);
 const third=classes.filter(isThird),mine=[],unready=[],shelf=[],wiz=classes.find(c=>c.id==='wizard');if(wiz)wiz.book=[];let count=0;
 const other1=()=>{if(!ch.feats.some(f=>f.id==='Other feat or trait'))ch.feats.push({id:'Other feat or trait',ab:top});return'feat:Other feat or trait'};
 // Some sheets list everything a class could prepare. Then nothing is known to be prepared.
 const whole=new Set(cs.filter(c=>!/^(bard|sorcerer|warlock|wizard)$/.test(c.id)&&!isThird(c)&&from1(c).filter(r=>r.mark!=='P'&&(r.s?r.s.l:r.l)>0).length>castAs(c).prep[c.lv-1]+2).map(c=>c.id)),guess=new Set,paid={},says={};
 const pay=(id,s,r)=>{const u=useMap[s.n+'|'+r.src]||useMap[r.name+'|'+r.src],dc=/^[A-Z]{3} (\d+)$/.exec(r.a.trim()),hit=/^\+(\d+)$/.exec(r.a.trim());if(dc)(says[id]??={}).sdc??=+dc[1];if(hit)(says[id]??={}).satk??=+hit[1];
  if(!u||!s.l||u.cost&&!id.startsWith('gear:'))return;if(u.cost)(paid[id]??={src:r.src,max:u.max,sp:[]}).sp.push([s.n,u.cost,u.cost]);else{const e=classes.find(c=>c.id===id)||extraSources(ch).find(x=>x.id===id);if(e&&(freeCasts(ch,e,s)!==u.n||u.back!=='long'))(ch.lim??={})[id+'|'+s.n]={max:u.n,back:u.back,sh:1}}};
 const seen=new Set(),letters=t=>plain(t).replace(/[^a-z]/g,''),held=fields.filter(([k])=>/^(eq|attuned) name ?\d+$/.test(k)).map(x=>x[1]);
 const itemOf=src=>{const a=letters(src);return a.length>3&&!classes.some(c=>letters(srcOf(c))===a)?held.find(h=>{const b=letters(h);return b===a||b.length>5&&a.length>5&&(b.startsWith(a)||a.startsWith(b))}):null};
 for(const r of rows){let s=r.s;const item=itemOf(r.src);const key=(s?.n||r.name)+'|'+r.src;if(seen.has(key))continue;seen.add(key);
  const l=s?s.l:r.l??1;
  const from=r.src.toLowerCase().trim(),of=id=>{const n=srcOf(classes.find(c=>c.id===id)||{id});return from===n||from.startsWith(n+' ')||third.some(c=>c.id===id&&from===c.sub.toLowerCase())||!from&&cs.length===1&&cs[0].id===id},known=['bard','sorcerer','warlock',...third.map(c=>c.id)].some(of),inBook=!!wiz&&l>0&&!item&&of('wizard'),idle=l&&!item&&!r.mark&&!known&&rows.some(x=>x.mark);
  if(idle&&!inBook){unready.push(r.name);continue}
  if(!s){s=ch.own.find(o=>o.n===r.name);if(!s){const T=castTime(r.t),sv=/(STR|DEX|CON|INT|WIS|CHA)/i.exec(r.a);
    s={n:r.name,own:1,l,s:'Your own',c:[],t:T,rit:0,r:r.r||'Not in the sheet',k:r.k||'Not in the sheet',d:r.d||'Not in the sheet',con:/concentration/i.test(r.d)?1:0,a:sv?sv[1].toUpperCase()+' save':/^[+\-]\d/.test(r.a)?'Spell attack':'',x:'<p>The PDF does not include what this spell does. </p>',up:'',blank:1};ch.own.push(s)}}
  if(s.blank||/^<p>The PDF does not include/.test(s.x))mine.push(s.n);
  if(inBook){if(s.own&&!s.c.includes('wizard'))s.c.push('wizard');if(!wiz.book.includes(s.n))wiz.book.push(s.n);if(idle){shelf.push(s.n);continue}}
  count++;
  const group=(k,slots)=>{let g=ch.gear.find(g=>g.k===k);if(!g){ch.gear.push(g={k,n:k.replace(/\s*\(always prepared\)$/i,''),ab:top,slots,uses:1,spells:[]});if(slots)guess.add(g)}if(!g.spells.includes(s.n))g.spells.push(s.n);put('gear:'+k,s.n);pay('gear:'+k,s,r);return g};
  if(item){group(item,0);continue}
  const ex=extraSources(ch),src=r.src.toLowerCase().replace(/[’‘]/g,"'");
  const c=cs.find(c=>src===srcOf(c))||cs.find(c=>src.startsWith(srcOf(c)+' '))||third.find(c=>src===c.sub.toLowerCase());
  // Spells a class or subclass feature always prepares: ready at all times, and outside the count.
  const base=r.src.trim().replace(/\s*\(always prepared\)$/i,''),always1=base!==r.src.trim(),sp=/^(.{3,60}) spells$/i.exec(base)?.[1],use=useMap[s.n+'|'+r.src]||useMap[r.name+'|'+r.src];
  if(r.mark==='P'&&!use){const w=under.get(lt(base)),mine1=cs.filter(isOwn);let k=w&&w!=='other'&&(sp||always1)?w:null;
   if(!k&&!w&&sp)k=cs.find(c=>c.subn&&lt(c.subn).startsWith(lt(sp)));
   if(!k&&!w&&mine1.length===1&&(src===srcOf(mine1[0])||sp&&mine1[0].lv>=3&&!mine1[0].subn&&!cs.some(c=>c!==mine1[0]&&c.lv>=3&&!c.sub)&&!ex.some(x=>x.name.toLowerCase()===sp.toLowerCase()))){k=mine1[0];if(sp&&src!==srcOf(k))k.subn=sp}
   if(k&&!k.sub&&castAs(k).prep){if(!alwaysPrepared(k).includes(s.n))(k.alw??=[]).push(s.n);continue}}
  // A Mystic Arcanum is the warlock's own, and has its own use.
  if(/^mystic arcanum/i.test(src)&&s.l>5){const w=cs.find(c=>c.id==='warlock');if(w){if(s.own&&!s.c.includes('warlock'))s.c.push('warlock');put('warlock',s.n);continue}}
  // Invocations: the book's cantrips and rituals go to Pact of the Tome, and the rest are cast at will.
  if(/^eldritch invocations?$/.test(src)){const e=ex.find(x=>x.id==='feat:Pact of the Tome'),q=e&&groupFor(e,s);if(q&&(ch.prep[e.id]||[]).filter(n=>groupFor(e,findSpell(n,SP)||ch.own.find(o=>o.n===n)||{l:-1})===q).length<q.n){put(e.id,s.n);pay(e.id,s,r);continue}
   const g=group(r.src.slice(0,80),0);guess.delete(g);g.will=1;g.uses=0;continue}
  if(c||(!src&&cs.length)){const k=c||cs.find(c=>s.c.some(x=>listsFor(c).includes(x)))||cs[0];if(isOwn(k)){if(!listsFor(k).some(x=>s.c.includes(x))&&!k.ml.includes(s.n))k.ml.push(s.n)}else if(s.own&&!s.c.includes(listId(k)))s.c.push(listId(k));
   if(whole.has(k.id)&&r.mark!=='P'&&s.l){count--;continue}if(!alwaysPrepared(k).includes(s.n))put(k.id,s.n);continue}
  const e=ex.find(x=>x.id!=='species'&&lt(src).includes(lt(x.name.replace(/^.*: /,''))))||ex.find(x=>x.name.startsWith('Magic Initiate')&&src.includes('magic initiate')&&groupFor(x,s))||(ex.find(x=>x.id==='species'&&(s.n in x.fixed||x.groups.length&&!s.l&&/elf|elven|lineage/.test(src))));
  if(e&&s.n in e.fixed){pay(e.id,s,r);continue}
  if(e&&groupFor(e,s)){put(e.id,s.n);pay(e.id,s,r);continue}
  // A subclass or invocation, or something not modelled: the class it belongs to, or the catch-all.
  {const k=cs.find(c=>alwaysPrepared(c).includes(s.n));if(k){pay(k.id,s,r);continue}}
  if(r.src){const g=group(r.src.slice(0,80),use?.cost?0:1);if(use)guess.delete(g);else if(guess.has(g)&&under.get(lt(base))&&under.get(lt(base))!=='other'){guess.delete(g);g.uses=0}}else put(other1(),s.n)}
 if(ch.prep['feat:Other feat or trait'])check.push(`${ch.prep['feat:Other feat or trait'].join(', ')}: from a subclass, feat or item not modelled yet, so filed under “Other feat or trait” with one use a day. Change that on Track.`);
 // Charges shared by the spells of one item.
 for(const[id,p]of Object.entries(paid)){const g=ch.gear.find(g=>'gear:'+g.k===id);if(!g)continue;const f=srdItem(p.src),it=held.find(h=>h===g.k);tkOwn(ch,{n:g.k.slice(0,120),max:p.max,back:'long',rc:f?.ch?.rc||'',sp:f?.ch?.sp?.length?f.ch.sp.map(e=>[...e]):p.sp,used:0,g:g.k,...(it?{it}:{})});g.slots=0;if(f?.ch?.dc)g.dc=f.ch.dc;g.paid=1;check.push(`${g.n}: its ${p.max} charges are on Track, shared by ${g.spells.join(', ')}.`)}
 // The save DC and attack bonus the sheet prints for each source, as the part above the plain number.
 for(const e of extraSources(ch)){const x=says[e.id];if(!x||e.dc)continue;const at=profBonus(ch)+(ch.abil[e.ab]||0),o={};if(x.sdc&&Math.abs(x.sdc-8-at)<=6)o.sdc=x.sdc-8-at;if(x.satk!==undefined&&Math.abs(x.satk-at)<=6)o.satk=x.satk-at;if(Object.keys(o).length)(ch.sh.xp??={})[e.id]={sdc:o.sdc??o.satk,satk:o.satk??o.sdc}}
 {const w=ch.gear.find(g=>g.will),v=ch.sh.val;if(w&&/^eldritch/i.test(w.k)&&v['sdc:warlock'])(ch.sh.xp??={})['gear:'+w.k]={sdc:v['sdc:warlock'],satk:v['satk:warlock']??v['sdc:warlock']}}
 for(const id of whole){const c=classes.find(c=>c.id===id);check.push(`The sheet lists all the ${c.nm||cap1(c.id)} spells there are to choose from, not which ones are prepared. Pick yours on Prepare.`)}
 {const w=ch.gear.filter(g=>g.will);if(w.length)check.push(`Cast at will, without a slot: ${w.flatMap(g=>g.spells).join(', ')}.`);const own=ch.gear.filter(g=>g.slots&&!g.uses).map(g=>[g.n,g.spells.filter(n=>!ch.lim?.['gear:'+g.k+'|'+n])]).filter(x=>x[1].length);if(own.length)check.push(`${own.map(([n,L])=>`${n} (${L.join(', ')})`).join('; ')}: the sheet gives no uses of its own, so it is cast with your slots.`)}
 const loose=ch.gear.filter(g=>g.slots&&guess.has(g));if(loose.length)check.push(`${loose.map(g=>`${g.n} (${g.spells.join(', ')})`).join('; ')}: set to one use a day without a slot, or your own slots. Tap the source under a spell's name to change that.`);
 for(const g of ch.gear.filter(g=>!g.slots&&!g.will&&!g.paid))check.push(`${g.n} brought ${g.spells.length} spell${g.spells.length>1?'s':''}, each cast once a day from the item: ${g.spells.join(', ')}. If yours has fewer, open the ones it lacks on the Spells tab and tap “Remove from”. The next import remembers.`);
 if(shelf.length)check.push(`In the spellbook, not prepared: ${shelf.join(', ')}.`);
 {const so=classes.find(c=>c.id==='sorcerer'&&c.lv>1);if(so){const all=fields.filter(([k])=>/^(featurestraits|actions)/.test(k)).map(x=>x[1]).join('\n'),L=['Careful','Distant','Empowered','Extended','Heightened','Quickened','Seeking','Subtle','Transmuted','Twinned'].map(n=>n+' Spell').filter(n=>new RegExp('(^|\\n)[*|\\s]*(metamagic\\W+)?'+n+'\\s*(•|\\||:|\\n|$)','i').test(all));if(L.length&&L.length<=(so.lv>=17?6:so.lv>=10?4:2)){so.mm=L;check.push(`Metamagic read from the sheet: ${L.join(', ')}.`)}else check.push('Choose your Metamagic options under Sorcery Points on Track.')}}
 for(const g of ch.gear)delete g.paid;
 if(unready.length)check.push(`Skipped because the sheet does not mark them as prepared: ${unready.join(', ')}.`);
 if(!rows.length)check.push('The sheet lists no spells.');
 return{lib,char:ch,mine:[...new Set(mine)],name:ch.name,check:[...new Set(check)],found:`${cl}, ${race||'unknown species'}, ${count} spells${ch.feats.length?`, ${ch.feats.map(f=>f.id).join(', ')}`:''}. ${tk} Everything starts full.`}}
if(typeof module!=='undefined')module.exports={sheetToCharacter,findSpell};
