// The rest of the character sheet: numbers, bonuses, attacks, gear, features and background. No page code here.
const ABIL=['Strength','Dexterity','Constitution','Intelligence','Wisdom','Charisma'];
const SKILL={Acrobatics:'Dexterity','Animal Handling':'Wisdom',Arcana:'Intelligence',Athletics:'Strength',Deception:'Charisma',History:'Intelligence',Insight:'Wisdom',Intimidation:'Charisma',Investigation:'Intelligence',Medicine:'Wisdom',Nature:'Intelligence',Perception:'Wisdom',Performance:'Charisma',Persuasion:'Charisma',Religion:'Intelligence','Sleight of Hand':'Dexterity',Stealth:'Dexterity',Survival:'Wisdom'};
const COINS=['CP','SP','EP','GP','PP'];
const ABOUT={background:'Background',alignment:'Alignment',size:'Size',age:'Age',height:'Height',weight:'Weight',eyes:'Eyes',skin:'Skin',hair:'Hair',faith:'Faith',gender:'Gender',personalitytraits:'Personality',ideals:'Ideals',bonds:'Bonds',flaws:'Flaws',appearance:'Appearance',alliesorganizations:'Allies and organizations',backstory:'Backstory',additionalnotes1:'Notes from D&D Beyond',additionalnotes2:'More notes'};
// What a bonus can apply to. "save" and "skill" cover every save and every skill.
const TARGETS={ac:'AC',save:'All saves',init:'Initiative',speed:'Speed',skill:'All skills',hp:'Maximum HP',sdc:'Spell save DC',satk:'Spell attacks',hit:'Weapon attacks',dmg:'Weapon damage'};
// What advantage or disadvantage can apply to.
const ROLLS={init:'Initiative',save:'All saves',skill:'All skills',hit:'Weapon attacks',satk:'Spell attacks',conc:'Concentration'};
const rollKeys=()=>[...Object.keys(ROLLS),...ABIL.map(a=>'save:'+a),...Object.keys(SKILL).map(n=>'skill:'+n)];
const DEFS={res:['Resistant to','Resistance'],imm:['Immune to','Immunity'],vul:['Vulnerable to','Vulnerability'],adv:['Saves against','Advantage on saves'],dis:['Saves against','Disadvantage on saves']};
const HARM=['Acid','Bludgeoning','Cold','Fire','Force','Lightning','Necrotic','Piercing','Poison','Psychic','Radiant','Slashing','Thunder'],STATE=['Blinded','Charmed','Deafened','Exhaustion','Frightened','Grappled','Magical sleep','Paralyzed','Petrified','Poisoned','Prone','Restrained','Stunned','Unconscious'];
const blankSheet=()=>({score:{},prof:{},val:{},at:null,atk:[],eq:[],coin:{},feat:[],about:{},text:{}});
const statName=k=>TARGETS[k]||ROLLS[k]||k.replace(/^save:(.*)$/,'$1 save').replace(/^pass:/,'Passive ').replace(/^skill:/,'').replace(/^pb$/,'Proficiency bonus');
const abilOf=k=>k.startsWith('save:')?k.slice(5):k.startsWith('skill:')||k.startsWith('pass:')?SKILL[k.replace(/^\w+:/,'')]:k==='init'||k==='ac'?'Dexterity':null;
const profKey=k=>k.startsWith('pass:')?'skill:'+k.slice(5):k;
const abMod=(c,a)=>c.abil[a]||0;
// Worked out from abilities, proficiency and level, as the rules do for someone with no armour or items.
function plainStat(c,k,abil=c.abil,prof=c.sh.prof,pb=profBonus(c)){
 if(k==='pb')return pb;if(k==='speed')return 30;if(k==='hp'||k==='sdc'||k==='satk')return 0;
 const m=abil[abilOf(k)]||0;if(k==='ac')return 10+m;if(k==='init')return m;
 return(k.startsWith('pass:')?10:0)+m+Math.floor(pb*(prof[profKey(k)]||0))}
// A number from the sheet keeps its extras (armour, items). Later changes to level, abilities or proficiency move it by the same amount.
function baseStat(c,k){
 const now=plainStat(c,k),v=c.sh.val[k],a=c.sh.at;return v===undefined||!a?now:k==='ac'||k==='speed'?v:v+now-plainStat(c,k,a.abil,a.prof,a.pb)}
const hits=(m,k)=>m.to.includes(k)||k.startsWith('save:')&&m.to.includes('save')||/^(skill|pass):/.test(k)&&(m.to.includes('skill')||m.to.includes(profKey(k)))||k==='conc'&&(m.to.includes('save')||m.to.includes('save:Constitution'));
// 1 for advantage, -1 for disadvantage. One of each cancels out, however many there are.
const rollOf=(c,k)=>{const on=c.mods.filter(m=>m.on&&hits(m,k));return on.some(m=>m.op==='adv')-on.some(m=>m.op==='dis')};
function stat5(c,k,base=baseStat(c,k)){
 const on=c.mods.filter(m=>m.on&&hits(m,k)),set=on.filter(m=>m.op==='set').at(-1),add=on.filter(m=>m.op==='add');
 return{base,mods:on.filter(m=>m.op==='set'||m.op==='add'),v:(set?set.v:base)+add.reduce((t,m)=>t+m.v,0)}}
const statOf=(c,k)=>stat5(c,k).v;
const plus=n=>(n<0?'−':'+')+Math.abs(n);
// "+5" and "1d8+3 Slashing" with the active bonuses worked in.
function attackNow(c,a){
 const h=stat5(c,'hit',0).v,d=stat5(c,'dmg',0).v,x=/^\s*([+\-−])\s*(\d+)\s*$/.exec(a.hit||'');
 let hit=a.hit||'',dmg=a.dmg||'';if(x)hit=plus((x[1]==='+'?1:-1)*x[2]+h);
 if(d&&/\d/.test(dmg))dmg=dmg.replace(/^(\s*\d+d\d+)?\s*([+\-−]\s*\d+|\d+)?/,(all,dice,n)=>{const t=(n?parseInt(n.replace(/\s/g,'').replace('−','-')):0)+d;return dice?dice+(t?(t<0?'−':'+')+Math.abs(t):''):String(t)});
 return{hit,dmg}}
/* reading the exported PDF */
const headings=t=>{const out=[];let cur=null;for(const L of String(t||'').split(/\r?\n/)){const h=/^\s*===\s*(.+?)\s*===\s*$/.exec(L);if(h)out.push(cur={h:h[1],l:[]});else if(cur)cur.l.push(L);else if(L.trim())out.push(cur={h:'',l:[L]})}return out};
const title=t=>t.toLowerCase().replace(/(^|[\s(/-])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
// "* Name • PHB 59" starts a feature. Everything until the next one is its text.
function readFeatures(text){
 const out=[];for(const s of headings(text)){let cur=null;for(const L of s.l){const m=/^\s*\*\s*([^•]+?)\s*(?:•\s*(.*))?$/.exec(L);
  if(m&&m[1])out.push(cur={n:m[1].slice(0,120),g:title(s.h),x:''});else if(cur)cur.x+=L.replace(/^\s*\|\s*/,'• ').trimEnd()+'\n';else if(L.trim())out.push(cur={n:title(s.h)||'Feature',g:title(s.h),x:L.trim()+'\n'})}}
 for(const f of out)f.x=f.x.replace(/\n{3,}/g,'\n\n').trim();return out}
// Actions have no star: a line at the margin, before indented text, is the name.
function readActions(text){
 const out=[];for(const s of headings(text)){let cur=null;for(const L of s.l){if(!L.trim())continue;
  if(!/^\s/.test(L)&&(L.length<70||/•/.test(L))&&!/[.,;:]\s*$/.test(L))out.push(cur={n:L.replace(/\s*•.*/,'').trim().slice(0,120),g:title(s.h||'Actions'),x:/•\s*(.+)/.exec(L)?.[1]?.concat('\n')||''});
  else if(cur)cur.x+=L.trim()+'\n';else out.push(cur={n:title(s.h||'Actions'),g:title(s.h||'Actions'),x:L.trim()+'\n'})}}
 for(const f of out)f.x=f.x.trim();return out.filter(f=>f.n!=='Standard Actions')}
const signed=t=>{const m=/^\s*([+\-−–]?)\s*(\d+)/.exec(t||'');return m?(m[1]&&m[1]!=='+'?-1:1)*m[2]:undefined};
function readSheetStats(fields,F,ch){
 const s=ch.sh,ks={'Animal Handling':'animal','Sleight of Hand':'sleightofhand'},P={P:1,E:2,H:.5,'•':1,'••':2,'½':.5};
 const mark=t=>t===undefined?0:P[t.trim()]??1;
 for(const a of ABIL){const k=a.slice(0,3).toLowerCase(),two=[F[k],F[k+'mod']],mod=two.find(x=>/^[+\-−–]/.test(x||'')),sc=two.find(x=>/^\d+$/.test(x||''));
  if(sc)s.score[a]=+sc;ch.abil[a]=mod!==undefined?signed(mod):sc?Math.floor((sc-10)/2):0;
  const v=signed(F['st '+a.toLowerCase()]);if(v!==undefined)s.val['save:'+a]=v;const p=mark(F[k+'prof']);if(p)s.prof['save:'+a]=p}
 for(const n in SKILL){const k=ks[n]||n.toLowerCase(),v=signed(F[k]);if(v!==undefined)s.val['skill:'+n]=v;const p=mark(F[k+'prof']);if(p)s.prof['skill:'+n]=p}
 [['ac','ac'],['init','init'],['speed','speed'],['profbonus','pb'],['passive1','pass:Perception'],['passive2','pass:Insight'],['passive3','pass:Investigation']].forEach(([f,k])=>{const v=signed(F[f]);if(v!==undefined)s.val[k]=v});
 s.at={abil:{...ch.abil},prof:{...s.prof},pb:profBonus(ch)};
 for(const[k,v]of fields){const m=/^wpn name ?(\d*)$/.exec(k);if(m){const i=m[1]||'1';s.atk.push({n:v.slice(0,80),hit:F[`wpn${i} atkbonus`]||'',dmg:F[`wpn${i} damage`]||'',x:F[`wpn notes ${i}`]||''})}
  const e=/^eq name ?(\d+)$/.exec(k);if(e&&!ch.tk.items.some(o=>o.n===v.slice(0,40))){const q=parseInt(F['eq qty'+e[1]]??F['eq qty '+e[1]])||1,o=s.eq.find(o=>o.n===v);if(o)o.q+=q;else s.eq.push({n:v.slice(0,120),q,at:0})}}
 for(const[k,v]of fields)if(/^attuned name ?\d+$/.test(k)){const o=s.eq.find(o=>o.n===v);if(o)o.at=1;else s.eq.push({n:v.slice(0,120),q:1,at:1})}
 for(const c of COINS)s.coin[c]=parseInt((F[c.toLowerCase()]||'0').replace(/,/g,''))||0;
 const all=r=>fields.filter(([k])=>r.test(k)).map(x=>x[1]).join('\n');
 s.feat=[...readFeatures(all(/^featurestraits\d*$/)),...readActions(all(/^actions\d*$/))];
 for(const k in ABOUT)if(F[k]&&F[k]!=='--')s.about[k]=F[k].slice(0,20000);
 const t={Defenses:F.defenses,'Save notes':F.savemodifiers,Senses:F.additionalsenses};for(const h of headings(F.proficiencieslang))t[title(h.h)||'Proficiencies']=h.l.join(' ').replace(/\s+/g,' ').trim();
 for(const k in t)if(t[k]?.trim())s.text[k]=t[k].trim();
 // Item bonuses to spells: how far the printed numbers are from the plain ones.
 for(const[k,v]of fields){const m=/^spellcastingclass(\d+)$/.exec(k);if(!m)continue;const c=ch.classes.find(c=>v.toLowerCase().includes(c.id));if(!c||!CLASSES[c.id].ab)continue;
  const at=profBonus(ch)+(ch.abil[CLASSES[c.id].ab]||0),dc=signed(F['spellsavedc'+m[1]]),hit=signed(F['spellatkbonus'+m[1]]);
  if(dc&&Math.abs(dc-8-at)<=5&&dc!==8+at)s.val['sdc:'+c.id]=dc-8-at;if(hit!==undefined&&Math.abs(hit-at)<=5&&hit!==at)s.val['satk:'+c.id]=hit-at}}
if(typeof module!=='undefined')module.exports={ABIL,SKILL,blankSheet,baseStat,plainStat,statOf,stat5,rollOf,attackNow,readFeatures,readActions,readSheetStats};
