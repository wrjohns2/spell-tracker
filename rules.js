// D&D 2024 (SRD 5.2) spellcasting rules. No page code here, so the device can reuse it.
const FULL=[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22];
const HALF=[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15];
const from=(a,b,c)=>l=>l>=10?c:l>=4?b:a;               // cantrips known at levels 1, 4, 10
const CLASSES={
 bard:{ab:'Charisma',type:'full',cant:from(2,3,4),prep:FULL,always:{20:['Power Word Heal','Power Word Kill']},subs:{}},
 cleric:{ab:'Wisdom',type:'full',cant:from(3,4,5),prep:FULL,always:{},subs:{'Life Domain':{3:['Aid','Bless','Cure Wounds','Lesser Restoration'],5:['Mass Healing Word','Revivify'],7:['Aura of Life','Death Ward'],9:['Greater Restoration','Mass Cure Wounds']}}},
 druid:{ab:'Wisdom',type:'full',cant:from(2,3,4),prep:FULL,always:{1:['Speak with Animals']},subs:{
  'Land, arid':{3:['Blur','Burning Hands','Fire Bolt'],5:['Fireball'],7:['Blight'],9:['Wall of Stone']},
  'Land, polar':{3:['Fog Cloud','Hold Person','Ray of Frost'],5:['Sleet Storm'],7:['Ice Storm'],9:['Cone of Cold']},
  'Land, temperate':{3:['Misty Step','Shocking Grasp','Sleep'],5:['Lightning Bolt'],7:['Freedom of Movement'],9:['Tree Stride']},
  'Land, tropical':{3:['Acid Splash','Ray of Sickness','Web'],5:['Stinking Cloud'],7:['Polymorph'],9:['Insect Plague']}}},
 paladin:{ab:'Charisma',type:'half',cant:()=>0,prep:HALF,always:{2:['Divine Smite'],5:['Find Steed']},subs:{'Oath of Devotion':{3:['Protection from Evil and Good','Shield of Faith'],5:['Aid','Zone of Truth'],9:['Beacon of Hope','Dispel Magic'],13:['Freedom of Movement','Guardian of Faith'],17:['Commune','Flame Strike']}}},
 ranger:{ab:'Wisdom',type:'half',cant:()=>0,prep:HALF,always:{1:["Hunter's Mark"]},subs:{}},
 sorcerer:{ab:'Charisma',type:'full',cant:from(4,5,6),prep:[2,4,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22],always:{},subs:{'Draconic':{3:['Alter Self','Chromatic Orb','Command',"Dragon's Breath"],5:['Fear','Fly'],7:['Arcane Eye','Charm Monster'],9:['Legend Lore','Summon Dragon']}}},
 warlock:{ab:'Charisma',type:'pact',cant:from(2,3,4),prep:[2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15],always:{9:['Contact Other Plane']},subs:{'Fiend':{3:['Burning Hands','Command','Scorching Ray','Suggestion'],5:['Fireball','Stinking Cloud'],7:['Fire Shield','Wall of Fire'],9:['Geas','Insect Plague']}}},
 wizard:{ab:'Intelligence',type:'full',cant:from(3,4,5),prep:[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25],always:{},subs:{}},
 ...Object.fromEntries(['barbarian','fighter','monk','rogue'].map(id=>[id,{type:'none',cant:()=>0,prep:null,always:{},subs:{}}])),
 // Classes the player sets up, for anything outside the free rules. Their numbers sit on the character's own class entry.
 ...Object.fromEntries(['custom1','custom2','custom3'].map(id=>[id,{type:'none',cant:()=>0,prep:null,always:{},subs:{}}])),
 'non-caster':{type:'none',cant:()=>0,prep:null,always:{},subs:{}}};
// Eldritch Knights and Arcane Tricksters cast like a wizard, at a third of their level. Alone they round up, as their own tables do; with another caster they round down.
CLASSES.fighter.subs={'Eldritch Knight':{}};CLASSES.rogue.subs={'Arcane Trickster':{3:['Mage Hand']}};
const THIRD={ab:'Intelligence',type:'third',cant:l=>l>=10?3:2,prep:[0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13]};
// A homebrew subclass can cast too (cast), with its own list (cl) and ability (ca).
const canCast=c=>/^(fighter|rogue|barbarian|monk)$/.test(c.id),isThird=c=>!c.ex&&c.lv>=3&&(!!c.cast&&!c.sub&&canCast(c)||c.id==='fighter'&&/eldritch knight/i.test(c.sub||c.subn||'')||c.id==='rogue'&&/arcane trickster/i.test(c.sub||c.subn||''));
// A class of the player's own: nm name, hd hit die, ty casting, cl whose spell list, ca ability, cn cantrips, pd spells prepared above or below the usual, ml other spells on its list, src its name on the sheet.
const isOwn=c=>/^custom\d$/.test(c.id),OWNPREP={full:FULL,half:HALF,third:THIRD.prep},ownCasts=c=>isOwn(c)&&!!OWNPREP[c.ty]&&(c.ty!=='third'||c.lv>=3);
const castAs=c=>ownCasts(c)?{type:c.ty,ab:c.ca||'Intelligence',cant:()=>c.cn||0,prep:OWNPREP[c.ty].map(n=>n&&Math.max(1,n+(c.pd||0)))}:isThird(c)?{...THIRD,ab:!c.sub&&c.ca||THIRD.ab}:CLASSES[c.id],listId=c=>isOwn(c)?c.cl||'':isThird(c)?!c.sub&&c.cl||'wizard':c.id;
const SLOTS=['2','3','42','43','432','433','4331','4332','43331','43332','433321','433321','4333211','4333211','43332111','43332111','433321111','433331111','433332111','433332211'];
const half=n=>Math.ceil(n/2);
const totalLevel=ch=>ch.classes.reduce((t,c)=>t+c.lv,0);
const profBonus=ch=>2+Math.floor((totalLevel(ch)-1)/4)+(typeof itemPb==='function'&&ch.sh?.eq?itemPb(ch):0);
// Slots for spell levels 1 to 9. A lone half caster comes out the same as its own class table.
function spellSlots(ch){
 let f=0,h=0,o=0;for(const c of ch.classes){const t=castAs(c).type;if(t==='full')f+=c.lv;if(t==='half'){if(isOwn(c))f+=half(c.lv);else h+=c.lv}if(t==='third')o+=c.lv}
 const n=Math.min(20,f+half(h)+(f||h?Math.floor(o/3):Math.ceil(o/3)));return [...(n?SLOTS[n-1]:'').padEnd(9,'0')].map((x,i)=>+x+(ch.xs?.[i]||0))}
function pact(ch){const w=ch.classes.find(c=>c.id==='warlock');if(!w)return{n:0,lv:0};
 const l=w.lv;return{n:l>=17?4:l>=11?3:l>=2?2:1,lv:Math.min(5,half(l))}}
// Highest spell level each class can prepare, worked out as if single-classed.
const maxSpell=c=>({full:Math.min(9,half(c.lv)),half:half(half(c.lv)),third:half(Math.ceil(c.lv/3)),pact:Math.min(5,half(c.lv)),none:0})[castAs(c).type];
const arcana=c=>c.id==='warlock'?[6,7,8,9].filter(l=>c.lv>=2*l-1):[];
function alwaysPrepared(c){if(c.ex)return Object.keys(c.fixed);const k=CLASSES[c.id],out=[];
 for(const t of[k.always,k.subs[c.sub]||{}])for(const l in t)if(c.lv>=l)out.push(...t[l]);
 // What the player lists for a subclass that is not in the free rules.
 for(const n of!c.sub&&c.alw||[])if(!out.includes(n))out.push(n);return out}
// A spell that is on the list of a class of the player's own: added by hand on the class, or marked on the spell by the name of the class (oc), such as artificer.
const ownList=(c,s)=>(c.ml||[]).includes(s.n)||isOwn(c)&&(s.oc||[]).some(x=>x===String(c.nm||'').trim().toLowerCase()||x===String(c.src||'').trim().toLowerCase());
const listsFor=c=>c.id==='bard'&&c.lv>=10?['bard','cleric','druid','wizard']:[listId(c)];
// Species, feats and features that give spells. Free casts come back on a long rest.
const INT_WIS_CHA=['Intelligence','Wisdom','Charisma'];
const SPECIES={
 Aasimar:{ab:'Charisma',all:{1:['Light']}},Dragonborn:{},Dwarf:{},
 Elf:{pick:1,lins:{Drow:{1:['Dancing Lights'],3:['Faerie Fire'],5:['Darkness']},'High Elf':{3:['Detect Magic'],5:['Misty Step']},'Wood Elf':{1:['Druidcraft'],3:['Longstrider'],5:['Pass without Trace']}}},
 Gnome:{pick:1,lins:{'Forest Gnome':{1:['Minor Illusion','Speak with Animals']},'Rock Gnome':{1:['Mending','Prestidigitation']}}},
 Goliath:{},Halfling:{},Human:{},Orc:{},
 Tiefling:{pick:1,all:{1:['Thaumaturgy']},lins:{Abyssal:{1:['Poison Spray'],3:['Ray of Sickness'],5:['Hold Person']},Chthonic:{1:['Chill Touch'],3:['False Life'],5:['Ray of Enfeeblement']},Infernal:{1:['Fire Bolt'],3:['Hellish Rebuke'],5:['Darkness']}}},
 'Other species':{}};
const inList=l=>s=>s.c.includes(l),school=(...a)=>s=>a.includes(s.s);
const has=(id,lv)=>ch=>ch.classes.some(c=>c.id===id&&c.lv>=lv),lvl=n=>ch=>totalLevel(ch)>=n;
const caster=ch=>ch.classes.some(c=>['full','half','third'].includes(castAs(c).type));
const initiate=l=>({need:()=>true,groups:[{lv:[0],n:2,ok:inList(l)},{lv:[1],n:1,ok:inList(l),free:1}]});
// groups: spells the player chooses. fixed: spells it always gives. free: casts without a slot.
const FEATS_ANY={groups:[{lv:[0,1,2,3,4,5,6,7,8,9],n:9,ok:()=>true,free:1}]};
const FEATS={
 'Magic Initiate (Cleric)':initiate('cleric'),'Magic Initiate (Druid)':initiate('druid'),'Magic Initiate (Wizard)':initiate('wizard'),
 'Fey-Touched':{req:'Level 4',need:lvl(4),fixed:{'Misty Step':1},groups:[{lv:[1],n:1,ok:school('Divination','Enchantment'),free:1}]},
 'Shadow-Touched':{req:'Level 4',need:lvl(4),fixed:{Invisibility:1},groups:[{lv:[1],n:1,ok:school('Illusion','Necromancy'),free:1}]},
 'Telekinetic':{req:'Level 4',need:lvl(4),fixed:{'Mage Hand':0}},
 'Telepathic':{req:'Level 4',need:lvl(4),fixed:{'Detect Thoughts':1}},
 'Ritual Caster':{req:'Level 4',need:lvl(4),groups:[{lv:[1],n:'pb',ok:s=>!!s.rit,free:0}],note:'One quick ritual per long rest.'},
 'Spell Sniper':{req:'Level 4, spellcaster',need:ch=>totalLevel(ch)>=4&&ch.classes.some(c=>castAs(c).prep),none:1,note:'Attack spells reach 60 feet farther.'},
 'Boon of Spell Recall':{req:'Level 19, Spellcasting',need:ch=>totalLevel(ch)>=19&&caster(ch),none:1,note:'After casting with a level 1 to 4 slot you can keep it if the d4 matches.'},
 'Divine Order: Thaumaturge':{req:'Cleric',need:has('cleric',1),ab:'Wisdom',groups:[{lv:[0],n:1,ok:inList('cleric')}]},
 'Primal Order: Magician':{req:'Druid',need:has('druid',1),ab:'Wisdom',groups:[{lv:[0],n:1,ok:inList('druid')}]},
 'Blessed Warrior':{req:'Paladin 2',need:has('paladin',2),ab:'Charisma',groups:[{lv:[0],n:2,ok:inList('cleric')}]},
 'Druidic Warrior':{req:'Ranger 2',need:has('ranger',2),ab:'Wisdom',groups:[{lv:[0],n:2,ok:inList('druid')}]},
 'Pact of the Tome':{req:'Warlock',need:has('warlock',1),ab:'Charisma',groups:[{lv:[0],n:3,ok:()=>true},{lv:[1],n:2,ok:s=>!!s.rit}]},
 'Magical Discoveries':{req:'College of Lore 6',need:ch=>ch.classes.some(c=>c.id==='bard'&&c.lv>=6),ab:'Charisma',groups:[{lv:[0,1,2,3,4,5,6,7,8,9],n:2,ok:s=>['cleric','druid','wizard'].some(l=>inList(l)(s)),top:'bard'}]},
 'Spell Mastery':{req:'Wizard 18',need:has('wizard',18),ab:'Intelligence',will:1,groups:[{lv:[1],n:1,ok:s=>inList('wizard')(s)&&/^Action/i.test(s.t)},{lv:[2],n:1,ok:s=>inList('wizard')(s)&&/^Action/i.test(s.t)}],note:'Cast at will at their lowest level.'},
 'Signature Spells':{req:'Wizard 20',need:has('wizard',20),ab:'Intelligence',back:'short',groups:[{lv:[3],n:2,ok:inList('wizard'),free:1}],note:'Each once without a slot, back on a short or long rest.'},
 'Other feat or trait':{need:()=>true,groups:[{lv:[0,1,2,3,4,5,6,7,8,9],n:9,ok:()=>true,free:1}],note:'For anything not listed. Each leveled spell gets one use a day without a slot.'}};
// A feat or species the player added carries what its text gives: own, fx [[spell, character level, uses a day]], any when there are spells to choose.
const featDef=(f,t=20)=>f.own?{need:()=>true,own:1,fixed:Object.fromEntries((f.fx||[]).filter(e=>t>=e[1]).map(e=>[e[0],e[2]])),...(f.any?FEATS_ANY:{}),note:f.any?'Pick its spells on Prepare. Each leveled spell gets one use a day without a slot.':''}:FEATS[f.id];
// Each source of spells beyond a class, shaped like a class entry so the screens treat them alike.
function extraSources(ch){
 const out=[],t=totalLevel(ch),pb=profBonus(ch),sp=ch.species,S=sp&&SPECIES[sp.id];
 if(S&&(S.all||S.lins)){const fixed={};
  for(const T of[S.all||{},S.lins?.[sp.lin]||{}])for(const l in T)if(t>=l)for(const n of T[l])fixed[n]=n==='Speak with Animals'?pb:1;
  out.push({id:'species',ex:1,name:S.lins?sp.lin.includes(sp.id)?sp.lin:sp.lin+(sp.id==='Elf'?'':' '+sp.id):sp.id,ab:S.ab||sp.ab,fixed,groups:sp.lin==='High Elf'?[{lv:[0],n:1,ok:inList('wizard')}]:[]})}
 for(const f of ch.feats||[]){const F=featDef(f,t);if(F&&!F.none&&F.need(ch))out.push({id:'feat:'+f.id,ex:1,...(f.own&&f.will||F.will?{will:1}:{}),name:f.id,ab:F.ab||f.ab,fixed:F.fixed||{},groups:(F.groups||[]).map(g=>({...g,n:g.n==='pb'?pb:g.n}))})}
 // Magic items that hold spells: the player keeps the ones the item really has, and each is cast from the item once a day.
 for(const g of ch.gear||[])out.push({id:'gear:'+g.k,ex:1,gear:g.slots?0:1,own:1,...(g.will?{will:1}:{}),name:g.n,ab:g.ab,...(g.dc?{dc:g.dc}:{}),fixed:{},groups:[{lv:[0,1,2,3,4,5,6,7,8,9],n:g.spells.length,ok:s=>g.spells.includes(s.n),free:g.will?0:g.uses}]});
 return out}
const groupFor=(c,s)=>(c.groups||[]).find(g=>g.lv.includes(s.l)&&g.ok(s));
const hasFeat=(ch,id)=>(ch.feats||[]).some(f=>!f.own&&f.id===id&&FEATS[id].need(ch));
// An item whose spells share its charges. A counter on Track holds them: sp lists [spell, least charges, most, fixed level], g the spell source.
const charged=(ch,c,s)=>{const o=(ch.tk?.own||[]).find(o=>o.g&&o.sp&&'gear:'+o.g===c.id),e=o&&o.sp.find(e=>e[0]===s.n);return e?{o,e}:null};
const chargesOf=(ch,o)=>Math.max(o.bl?1:0,(o.f?usesOf(o.f,ch):null)??o.max),chargesLeft=(ch,o)=>Math.max(0,chargesOf(ch,o)-(o.used||0));
// A counter with ea has things that each work once: ea lists the ones used, and counts only while used is above 0.
const eaUsed=(o,n)=>!!o.ea&&o.used>0&&o.ea.includes(n);
const chargeLv=(e,s,k)=>e[3]||Math.min(9,s.l+k-e[1]);
// The player's own number of uses, set on Track, wins.
function freeCasts(ch,c,s){
 if(!s.l||charged(ch,c,s))return 0;const o=ch.lim?.[freeKey(c,s)];if(o)return Math.max(0,(o.f?usesOf(o.f,ch):null)??o.max);
 if(c.ex)return s.n in c.fixed?c.fixed[s.n]:(groupFor(c,s)?.free||0);
 const l=c.lv;
 if(c.id==='paladin')return(s.n==='Divine Smite'&&l>=2)||(s.n==='Find Steed'&&l>=5)?1:0;
 if(c.id==='ranger'&&s.n==="Hunter's Mark")return l>=17?6:l>=13?5:l>=9?4:l>=5?3:2;
 if(c.id==='sorcerer'&&s.n==='Summon Dragon'&&l>=18&&/^Draconic/.test(c.sub||c.subn||''))return 1;
 return c.id==='warlock'&&s.n==='Contact Other Plane'&&l>=9?1:0}
const freeKey=(c,s)=>c.id+'|'+s.n;
// When a spell's own uses come back: set for that spell, or for the item it is from, or on a long rest.
const freeBack=(ch,key)=>ch.lim?.[key]?.back??(ch.gear||[]).find(g=>key.startsWith('gear:'+g.k+'|'))?.back??(key.startsWith('feat:')&&FEATS[key.slice(5).split('|')[0]]?.back)??'long';
// Ways to cast: every slot of the spell's level or higher. An arcanum only casts at its own level.
function castOptions(ch,c,s){
 if(!s.l)return[];
 if(c.id==='warlock'&&s.l>5)return[{src:'arc',lv:s.l,left:ch.arcUsed[s.l]?0:1,max:1}];
 const o=[],p=pact(ch),sl=spellSlots(ch),fr=freeCasts(ch,c,s),q=charged(ch,c,s);
 if(q)for(let k=q.e[1];k<=q.e[2];k++)o.push({src:'chg',lv:chargeLv(q.e,s,k),cost:k,left:q.o.ea?+!eaUsed(q.o,s.n):k?Math.floor(chargesLeft(ch,q.o)/k):1,max:1,...(q.o.ea?{ea:1}:{})});
 if(c.will&&!fr)o.push({src:'free',lv:s.l,left:1,max:1,will:1});
 if(fr)o.push({src:'free',lv:s.l,left:Math.max(0,fr-(ch.freeUsed?.[freeKey(c,s)]||0)),max:fr});
 if(c.gear)return o;
 sl.forEach((n,i)=>{if(n&&i+1>=s.l)o.push({src:'slot',lv:i+1,left:Math.max(0,n-(ch.used[i]||0)),max:n})});
 if(p.n&&p.lv>=s.l)o.push({src:'pact',lv:p.lv,left:Math.max(0,p.n-ch.pactUsed),max:p.n});
 return o.sort((a,b)=>a.lv-b.lv||(a.src<b.src?-1:1))}
function defaultOption(c,o){
 const ok=o.filter(x=>x.left),a=ok.length?ok:o;
 return a.find(x=>(x.src==='free'||x.src==='chg')&&x.left)||(c.id==='warlock'&&a.find(x=>x.src==='pact'))||a[0]}
// One upcast line: [label, base, increase per slot level, extras] or [label, {fromLevel:value}]
function effect(e,L,k,mod){
 if(typeof e[1]==='object'){let v;for(const l in e[1])if(+l<=k)v=e[1][l];return v}
 const up=k-L;if(typeof e[1]==='number')return String(e[1]+e[2]*up);
 const d=x=>{const m=/^(\d*)d(\d+)$/i.exec(x||'');return m?[+(m[1]||1),+m[2]]:null},b=d(e[1]),i=d(e[2]);
 let v=e[1];if(i&&up)v=b&&b[1]===i[1]?b[0]+i[0]*up+'d'+b[1]:(e[1]?e[1]+' + ':'')+i[0]*up+'d'+i[1];
 if(!v)return'none';
 let flat=0;for(const x of e.slice(3))flat+=x==='m'?mod:+x;
 return v+(flat?(flat>0?' + ':' − ')+Math.abs(flat):'')}
// Hit dice, and class features with a set number of uses. back: what a short rest returns ('all' or a number). Everything returns on a long rest.
const HIT_DIE={barbarian:12,fighter:10,paladin:10,ranger:10,sorcerer:6,wizard:6};
const dieOf=c=>isOwn(c)&&c.hd||HIT_DIE[c.id]||8;
const hitDice=ch=>ch.classes.map(c=>({id:c.id,die:dieOf(c),n:c.lv}));
// First level in full, then the fixed average. con: Constitution modifier.
const guessHp=(ch,con=2)=>ch.classes.reduce((t,c,i)=>{const d=dieOf(c);return t+c.lv*(d/2+1+con)+(i?0:d/2-1)},0);
const at=(l,o)=>{let v=0;for(const k in o)if(l>=k)v=o[k];return v};
const USES={
 barbarian:(l,m,s)=>[['Rage',at(l,{1:2,3:3,6:4,12:5,17:6}),1],['Persistent Rage',at(l,{15:1}),0],['Intimidating Presence',s==='Path of the Berserker'&&l>=14?1:0,0]],
 bard:(l,m)=>[['Bardic Inspiration',Math.max(1,m.Charisma),l>=5?'all':0]],
 cleric:l=>[['Channel Divinity',at(l,{2:2,6:3,18:4}),1],['Divine Intervention',at(l,{10:1}),0]],
 druid:(l,m,s)=>[['Wild Shape',at(l,{2:2,6:3,17:4}),1],['Wild Resurgence',at(l,{5:1}),0],['Natural Recovery, free spell',/^Land/.test(s)&&l>=6?1:0,0],['Natural Recovery, spell slots',/^Land/.test(s)&&l>=6?1:0,0],['Nature Magician',at(l,{20:1}),0]],
 fighter:l=>[['Second Wind',at(l,{1:2,4:3,10:4}),1],['Action Surge',at(l,{2:1,17:2}),'all'],['Indomitable',at(l,{9:1,13:2,17:3}),0]],
 monk:(l,m,s)=>[['Focus Points',l>1?l:0,'all'],['Uncanny Metabolism',at(l,{2:1}),0],['Wholeness of Body',s==='Warrior of the Open Hand'&&l>=6?Math.max(1,m.Wisdom):0,0]],
 paladin:(l,m,s)=>[['Lay On Hands',5*l,0],['Channel Divinity',at(l,{3:2,11:3}),1],['Holy Nimbus',s==='Oath of Devotion'&&l>=20?1:0,0]],
 ranger:(l,m)=>[['Tireless',l>=10?Math.max(1,m.Wisdom):0,0],["Nature's Veil",l>=14?Math.max(1,m.Wisdom):0,0]],
 rogue:l=>[['Stroke of Luck',at(l,{20:1}),'all']],
 sorcerer:(l,m,s)=>[['Sorcery Points',l>1?l:0,0],['Innate Sorcery',2,0],['Sorcerous Restoration',at(l,{5:1}),0],['Dragon Wings',/^Draconic/.test(s)&&l>=14?1:0,0]],
 warlock:(l,m,s)=>[['Magical Cunning',at(l,{2:1}),0],["Dark One's Own Luck",s==='Fiend'&&l>=6?Math.max(1,m.Charisma):0,0],['Hurl Through Hell',s==='Fiend'&&l>=14?1:0,0]],
 wizard:l=>[['Arcane Recovery',1,0]]};
const TRAITS={Dragonborn:[['Breath Weapon','pb',0]],Dwarf:[['Stonecunning','pb',0]],Goliath:[['Giant Ancestry','pb',0]],Orc:[['Adrenaline Rush','pb','all'],['Relentless Endurance',1,0]],Aasimar:[['Healing Hands',1,0]]};
function features(ch){
 const out=[],add=(n,max,back)=>{if(!max)return;const o=out.find(x=>x.n===n);if(o)o.max=Math.max(o.max,max);else out.push({n,max,back})};
 // "This class's Channel Divinity": a cleric and paladin keeps two separate pools.
 const two=['cleric','paladin'].every(id=>ch.classes.some(c=>c.id===id));
 for(const c of ch.classes)for(const[n,m,b]of USES[c.id]?.(c.lv,typeof abilNow==='function'&&ch.sh?abilNow(ch):ch.abil,c.sub||c.subn||'')||[])add(two&&n==='Channel Divinity'?`${n}, ${c.id}`:n,m,b);
 for(const[n,m,b]of TRAITS[ch.species?.id]||[])add(n,m==='pb'?profBonus(ch):m,b);
 return out}
// Damage comes off temporary hit points first. Returns the save needed to keep concentrating.
function hurt(h,n){const t=Math.min(h.tmp,n);h.tmp-=t;h.cur=Math.max(0,h.cur-(n-t));return Math.min(30,Math.max(10,Math.floor(n/2)))}
// A number of uses can follow the character: "5 + level/2" rounds down. Returns null when it cannot be read.
// An ability's modifier, with the player's own bonuses to that ability.
const abilOf5=(ch,t)=>{const o=typeof abilNow==='function'&&ch.sh?abilNow(ch):ch.abil||{};return o[Object.keys(o).find(a=>a.toLowerCase().startsWith(t))]||0};
function usesOf(text,ch){
 const T=String(text).toLowerCase().replace(/proficiency( bonus)?|prof\b/g,'pb').replace(/\b(str|dex|con|int|wis|cha)(ength|terity|stitution|elligence|dom|risma)?( modifier)?\b/g,'$1').match(/\d+|level|pb|[-+*/()]|\S+/g)||[];let i=0;
 const atom=()=>{const t=T[i++];if(t==='('){const v=sum();return T[i++]===')'?v:NaN}return t==='level'?totalLevel(ch):t==='pb'?profBonus(ch):/^(str|dex|con|int|wis|cha)$/.test(t||'')?abilOf5(ch,t):/^\d+$/.test(t||'')?+t:NaN};
 const prod=()=>{let v=atom();while(T[i]==='*'||T[i]==='/')v=T[i++]==='*'?v*atom():v/atom();return v};
 const sum=()=>{let v=prod();while(T[i]==='+'||T[i]==='-')v=T[i++]==='+'?v+prod():v-prod();return v};
 const v=Math.floor(sum());return i>=T.length&&Number.isFinite(v)?v:null}
const cantripTier=ch=>{const t=totalLevel(ch);return t>=17?3:t>=11?2:t>=5?1:0};
const needsConc=(s,k)=>!!s.con&&!(s.n==='Bestow Curse'&&k>=5)&&!(s.n==='Major Image'&&k>=4);
if(typeof module!=='undefined')module.exports={INT_WIS_CHA,ownList,listsFor,SPECIES,FEATS,featDef,extraSources,freeCasts,groupFor,CLASSES,castAs,isThird,isOwn,ownCasts,OWNPREP,canCast,listId,spellSlots,pact,maxSpell,arcana,alwaysPrepared,castOptions,defaultOption,effect,cantripTier,needsConc,profBonus,totalLevel,hitDice,guessHp,features,hurt,usesOf,freeBack};
