// The rest of the character sheet: numbers, bonuses, attacks, gear, features and background. No page code here.
const ABIL=['Strength','Dexterity','Constitution','Intelligence','Wisdom','Charisma'];
const SKILL={Acrobatics:'Dexterity','Animal Handling':'Wisdom',Arcana:'Intelligence',Athletics:'Strength',Deception:'Charisma',History:'Intelligence',Insight:'Wisdom',Intimidation:'Charisma',Investigation:'Intelligence',Medicine:'Wisdom',Nature:'Intelligence',Perception:'Wisdom',Performance:'Charisma',Persuasion:'Charisma',Religion:'Intelligence','Sleight of Hand':'Dexterity',Stealth:'Dexterity',Survival:'Wisdom'};
const COINS=['CP','SP','EP','GP','PP'];
const ABOUT={background:'Background',alignment:'Alignment',size:'Size',age:'Age',height:'Height',weight:'Weight',eyes:'Eyes',skin:'Skin',hair:'Hair',faith:'Faith',gender:'Gender',personalitytraits:'Personality',ideals:'Ideals',bonds:'Bonds',flaws:'Flaws',appearance:'Appearance',alliesorganizations:'Allies and organizations',backstory:'Backstory',additionalnotes1:'Notes from D&D Beyond',additionalnotes2:'More notes'};
// What a bonus can apply to. "save" and "skill" cover every save and every skill.
const TARGETS={ac:'AC',save:'All saves',init:'Initiative',speed:'Speed',skill:'All skills',hp:'Maximum HP',sdc:'Spell save DC',satk:'Spell attacks',hit:'Weapon attacks',dmg:'Weapon damage',att:'Attunement slots'};
// Three items at once, plus whatever a boon or feature adds.
const attMax=c=>Math.max(0,stat5(c,'att',3).v);
// What advantage or disadvantage can apply to.
const ROLLS={init:'Initiative',save:'All saves',skill:'All skills',hit:'Weapon attacks',satk:'Spell attacks',conc:'Concentration'};
const rollKeys=()=>[...Object.keys(ROLLS),...ABIL.map(a=>'save:'+a),...Object.keys(SKILL).map(n=>'skill:'+n)];
const DEFS={res:['Resistant to','Resistance'],imm:['Immune to','Immunity'],vul:['Vulnerable to','Vulnerability'],adv:['Saves against','Advantage on saves'],dis:['Saves against','Disadvantage on saves']};
const HARM=['Acid','Bludgeoning','Cold','Fire','Force','Lightning','Necrotic','Piercing','Poison','Psychic','Radiant','Slashing','Thunder'],STATE=['Blinded','Charmed','Deafened','Exhaustion','Frightened','Grappled','Magical sleep','Paralyzed','Petrified','Poisoned','Prone','Restrained','Stunned','Unconscious'];
/* What is worn. An item: w equipped, at attuned, ra requires attunement, ac {t,v}. */
const ARMOR=[[/half[ -]?plate/,'medium',15],[/breast ?plate/,'medium',14],[/dwarven plate/,'heavy',20],[/demon armor/,'heavy',19],[/armor of invulnerability|(^|[^\w-])plate(d)?( ?mail| armor|$|[,(]| of| \+)/,'heavy',18],[/splint/,'heavy',17],
 [/elven chain/,'medium',14],[/chain shirt/,'medium',13],[/chain ?mail/,'heavy',16],[/dragon scale mail/,'medium',15],[/scale ?mail/,'medium',14],[/ring ?mail/,'heavy',14],[/glamoured studded/,'light',13],[/studded leather/,'light',12],[/hide armor|^hide$/,'medium',12],[/leather armor|^leather($|,)/,'light',11],[/padded armor|^padded$/,'light',11]];
function armorOf(n){const s=n.toLowerCase(),b=+(/\+\s?([123])\b/.exec(s)||[])[1]||0;
 if(/^(potion|spell scroll|scroll|oil)\b/.test(s))return null;
 if(/\b(ring|cloak) of protection\b/.test(s))return{t:'plus',v:1};
 if(/\brobe of the arch ?magi\b/.test(s))return{t:'base',v:15};
 for(const[r,t,v]of ARMOR)if(r.test(s))return{t,v:v+b};
 return/(^|[^\w-])shield($|[^\w-])/.test(s)&&!/ring|brooch|rune/.test(s)?{t:'shield',v:2+b}:null}
// 1 or 0 when the free rules or the item's own text say so, otherwise unknown.
function needsAttune(o){const n=o.n.toLowerCase().replace(/[’‘]/g,"'").replace(/^\+\s?\d\s+/,'').replace(/plate ?mail/,'plate armor').replace(/\s*\(.*?\)|,?\s*\+\s?\d.*/g,'').trim(),x=(o.x||'').slice(0,600);
 if(/requires? attunement/i.test(x))return 1;if(ATTUNE.some(a=>n===a||a.length>9&&n.includes(a)))return 1;
 return NOATTUNE.includes(n)||/^(armor|shield|((half )?plate|splint|chain|scale|ring|studded leather|leather|padded|hide|breastplate)( mail| shirt| armor)*)$/.test(n)?0:undefined}
// The bonus to AC an item's text gives its bearer all the time. One with a condition, or for others, is left to the player.
const acText=x=>{let v=0;for(const s of String(x||'').replace(/<\/(?:p|h4|tr|li)>|<br>/g,'\n').replace(/<[^>]+>/g,' ').replace(/([^\n])\n(?!\n|[-•|])/g,'$1 ').split(/(?<=[.!?])\s+|\n/)){
 const m=/\b(?:gains?|have|has|grants?|gives?)\b[^.]{0,40}?\+([1-5]) bonus to (?:your )?(?:AC|Armor Class)\b/.exec(s)||/\b(?:AC|Armor Class)(?: bonus[^.]{0,30})? increases to \+([1-5])/.exec(s);
 if(m&&!/\b(?:until|against|instead|reaction|creatures?|allies|riders?|sphere|if|unless|as long as|when|every|each|next|turns?|choose|chosen|charges?|offhand|boat|minutes?|hours?|for example)\b|\|/i.test(s))v=Math.max(v,+m[1])}return v};
// A bonus that counts only without armor or without a shield, as Bracers of Defense have: what may not be worn with it.
const acBare=x=>{for(const s of String(x||'').replace(/<[^>]+>/g,' ').replace(/[’‘]/g,"'").split(/(?<=[.!?])\s+|\n/)){const m=/\+([1-5]) bonus to (?:your )?(?:AC|Armor Class)\b([^.]*)/.exec(s);if(!m)continue;const A=/\bif\b[^.]*\b(?:no armor|not wear(?:ing)? armor|aren't wearing armor)/i.test(m[2]),H=/\bif\b[^.]*\b(?:no shield|(?:aren't|not) using a shield|or use a shield)/i.test(m[2]);if(A||H)return{t:'plus',v:+m[1],no:A&&H?'AS':A?'A':'S'}}return null};
const isArmor=o=>/^(light|medium|heavy)$/.test(o.ac?.t);
// Things that are used up, by name. Not a ring of regeneration (which has "ration" in it), a wand of bolts or a charm against poison.
const isUsedUp=n=>/potion|scroll|elixir|philter|\boil\b|ammunition|\barrows?\b(?!-)|\bbolts?\b|\bbullets?\b|\bneedles?\b|\bdarts?\b|javelin(?! of)|\bacid\b|alchemist['’]s fire|holy water|antitoxin|(?<!against )\bpoison\b|\brations?\b/i.test(n||'')&&!/case|quiver|kit|supplies|^(?:wand|ring|rod|staff)\b/i.test(n);
const gearId=o=>o.o||o.n,itemBy=(c,id)=>c.sh.eq.find(o=>gearId(o)===id);
// An item gives its benefits only while it is equipped, and attuned if it has to be.
// Spells that change the caster's own numbers while they last.
const armored=c=>c.sh.eq.some(o=>o.w&&isArmor(o));
// Clothing that is not armor but sets the AC, such as a Robe of the Archmagi: it takes the place of the 10, and only without armor.
const robeOf=c=>armored(c)?undefined:c.sh.eq.filter(o=>o.w&&o.ac?.t==='base'&&!itemWhy(o)&&o.ac.v>10).sort((a,b)=>b.ac.v-a.ac.v)[0];
// A class feature that gives an AC without armor (c.b.ud, set when levels are picked in the app): its name and what it adds to 10 + Dexterity.
const bareAc=(c,ab)=>{const H=c.sh.eq.some(o=>o.w&&o.ac?.t==='shield');return(c.b?.ud||[]).filter(u=>!(u[2]&&H)).map(u=>[u[0],ab[u[1]]||0,u[1]]).filter(u=>u[1]>0).sort((a,b)=>b[1]-a[1])[0]};
const SPELLFX={Bless:()=>[['add',0,'save','1d4'],['add',0,'hit','1d4'],['add',0,'satk','1d4']],'Shield of Faith':()=>[['add',2,'ac']],Shield:()=>[['add',5,'ac']],Haste:()=>[['add',2,'ac'],['adv',0,'save:Dexterity']],Barkskin:()=>[['min',17,'ac']],'Mage Armor':c=>{if(shapeOf(c))return[['min',13+abMod(c,'Dexterity'),'ac']];const v=armored(c)?0:13-Math.max(robeOf(c)?.ac.v||10,10+(bareAc(c,abilNow(c))?.[1]||0));return v>0?[['add',v,'ac']]:[]}};
const fxOf=c=>[...c.con,...c.tk.on].filter(x=>Object.hasOwn(SPELLFX,x.n)),fxMods=c=>fxOf(c).filter(x=>!x.off).flatMap(x=>SPELLFX[x.n](c).map(([op,v,k,d])=>({...(d?{d}:{}),n:typeof nmOf==='function'?nmOf(x.n):x.n,op,v,to:[k],on:1})));
// A druid in a beast's shape (c.ws.on): the beast's Strength, Dexterity, Constitution, AC and speed take the place of their own, and gear gives nothing unless it still works in that shape.
const BAB={Strength:'STR',Dexterity:'DEX',Constitution:'CON'},shapeOf=c=>c.ws?.on||null,merged=c=>!!shapeOf(c)&&!shapeOf(c).g,ownSelf=c=>shapeOf(c)?{...c,ws:null}:c;
const shapeR=(()=>{let k,v;return o=>{if(k!==o.x||!v){k=o.x;v=palRead(o.x)}return v}})(),shapeAb=(c,a)=>{const o=shapeOf(c);return o&&BAB[a]?shapeR(o).ab[BAB[a]]:undefined},n1=t=>+(/[+−–-]?\s*\d+/.exec(String(t||''))||['0'])[0].replace(/\s/g,'').replace(/[−–]/,'-');
// The beast's own number for a save, skill, passive score or initiative. The better of the two counts.
function shapeNum(c,k){const o=shapeOf(c);if(!o)return;if(k==='init')return o.ini?n1(o.ini):undefined;if(k.startsWith('save:'))return shapeR(o).ab[{...BAB,Intelligence:'INT',Wisdom:'WIS',Charisma:'CHA'}[k.slice(5)]]?.[2];
 if(/^(skill|pass):/.test(k)){const n=k.replace(/^\w+:/,''),t=shapeR(o).rows.find(r=>/^skills$/i.test(r[0]))?.[1]||'',m=new RegExp(n+'\\s*([+−–-]\\s*\\d+)','i').exec(t);return m?n1(m[1])+(k.startsWith('pass:')?10:0):undefined}}
const shapeMods=c=>shapeOf(c)?.cs?[{n:shapeOf(c).cn||'Circle Forms',op:'add',v:c.abil[shapeOf(c).cs]||0,to:['save:Constitution'],on:1}]:[];
// What an item's text gives its bearer all the time: bonuses and advantage on skills, saves and initiative. With a condition ("made to climb", "against spells") or for a while, it is left to the player.
const fxMemo=new Map(),FXAB=ABIL.join('|'),FXT=new RegExp(`^(?:all |any )?(?:your )?(?:(?:(?:an? )?(?:${FXAB}) )?\\(((?:${Object.keys(SKILL).join('|')}|,| and | or )+)\\)(?: checks?| rolls?)?|((?:${FXAB})(?:(?:, and |, | and )(?:${FXAB}))*) (?:saving throws?|saves)|(ability checks)|(saving throws)|(initiative(?: rolls?| checks?)?|rolls for initiative)|(?:AC|armor class|spell attack rolls?|attack (?:and damage )?rolls?|damage rolls?))`,'i');
const fxCond=/\b(?:you can (?:use|take|expend|speak|cast)|for (?:the (?:next|duration)|\d+)|charges?|as an? (?:bonus |magic )?action|\bif\b|\bwhen(?:ever)?\b|until|while underwater|for (?:\d+|one|the next) (?:minutes?|hours?|rounds?|days?)|rage|raging|transformed|is active|chosen by|following|random|allies|within|in an appropriate|its checks|at rank|already proficient|as long as|while present|creatures?|bright light|unconscious|extra)\b/i,fxSents=x=>x.replace(/<\/(?:p|h4|tr|li)>|<br>/g,'\n').replace(/<\/t[dh]>/g,' | ').replace(/<[^>]+>/g,'').replace(/[’‘]/g,"'").replace(/([^\n])\n(?!\n|[-•|])/g,'$1 ').split(/(?<=[.!?])\s+|\n/).map(s=>s.replace(/,? (?:as long as|if) (?:you|the (?:bearer|wearer)) (?:aren't|isn't) incapacitated/i,'').replace(/\byou can use (?:it|this \w+|the \w+) as a spellcasting focus[^,]*,? ?/i,'')).filter(s=>{const b=/^\s*[-•]/.test(s);if(/:$/.test(s))fxOff=/\b(?:if you|for (?:the duration|\d+ |one )|until|action|transform|expend|charges?\b|when(?:ever)? you|creature|target)/i.test(s);else if(!b&&s.trim())fxOff=false;return!(b&&fxOff)});let fxOff=false;
function textFx(x){x=String(x||'');if(fxMemo.has(x))return fxMemo.get(x);if(fxMemo.size>400)fxMemo.clear();const R=[];
 for(const s of fxSents(x)){if(fxCond.test(s))continue;
  for(const m of s.matchAll(/\+(\d+) bonus to |\b(?:have|has|gain|gains|grants?(?: you)?|gives?(?: you)?) (dis)?advantage on /gi)){const pre=s.slice(0,m.index);if(m[1]&&!/\b(?:gains?|have|has|grants?|gives?|improves?|granting|giving)\b/i.test(pre))continue;let t=s.slice(m.index+m[0].length),T=[],q;
   while(q=FXT.exec(t)){t=t.slice(q[0].length);const K=q[1]?q[1].split(/,| and | or /).map(w=>w.trim()).filter(Boolean).map(w=>'skill:'+w):q[2]?q[2].split(/, and |, | and /).map(a=>'save:'+a.trim()):q[3]?['skill','init']:q[4]?['save']:q[5]?['init']:[];T.push(K);const j=/^(?:,? and (?:to |on )?|, )(?!you|have|gain)/i.exec(t);if(!j)break;const rest=t.slice(j[0].length);if(!FXT.test(rest))break;t=rest}
   if(/^ (?:made |you make |that |to |against |directed |on |with |about |versus )/i.test(t))T=[];if(m[2])continue;
   for(const k of T.flat())if(!R.some(r=>r.k===k&&!r.v===!m[1]))R.push({op:m[1]?'add':'adv',v:+m[1]||0,k})}}
 R.push(...textGives(x));fxMemo.set(x,R);return R}
// What else an item's text gives all the time: ability scores, speed, maximum HP, Proficiency Bonus, spell save DC and spell attacks (cl: only for these classes), and defenses (d, to).
const FXH=HARM.join('|'),FXS=STATE.filter(t=>t!=='Magical sleep').join('|'),FXC='artificer|bard|cleric|druid|monk|paladin|ranger|sorcerer|warlock|wizard',
 FXL=new RegExp(`^(?:being (?:put )?|the |magical |any )*(all damage|all other damage|${FXH}|${FXS}|disease|sleep)\\b`,'i'),
 fxWord=w=>/^all/i.test(w)?'All damage':/^sleep/i.test(w)?'Magical sleep':w[0].toUpperCase()+w.slice(1).toLowerCase(),
 fxList=t=>{const L=[];let q;while(q=FXL.exec(t)){L.push(fxWord(q[1]));t=t.slice(q[0].length);const j=/^(?: damage| conditions?)?(?:, and |, or |, | and | or )(?=(?:being |the )?(?:damage\b)?)/i.exec(t);if(!j||!FXL.test(t.slice(j[0].length)))break;t=t.slice(j[0].length)}return[L,t.replace(/^ (?:damage|conditions?)\b/i,'')]};
function textGives(x){const R=[],put=o=>{if(!R.some(r=>JSON.stringify(r)===JSON.stringify(o)))R.push(o)};
 if(/\bdraw(?:s|ing|n)? (?:a |one |any |the )?(?:number of )?cards?\b/i.test(x)&&!/while holding this deck/i.test(x))return R;for(let s of fxSents(x)){s=s.replace(/,?;? (?:if|unless) (?:it|your \w+|that score) (?:isn't|is not|is|was|wasn't)(?: already)?(?: equal to or)?(?: higher| greater| \d+ or higher| lower)?[^.;]*/i,'');if(/\|/.test(s)||fxCond.test(s.replace(/\bextra movement|\bthe following damage types:/i,'')))continue;let m;
  if(m=/\byou (?:can't|cannot) be ((?:\w+(?:, or |, | or ))*\w+)/i.exec(s)){const[L]=fxList(m[1]);if(L.length)put({d:'imm',to:L})}
  if(m=new RegExp(`\\byour (${FXAB})(?: score)? (?:is|becomes|changes to|increases to) (\\d+)\\b`,'i').exec(s))put({op:'min',v:+m[2],k:'abil:'+fxWord(m[1])});
  if(m=new RegExp(`\\byour ((?:${FXAB})(?:(?:,| and|, and) (?:${FXAB}))*)(?: scores?)?(?: each)? increases? by (\\d+)(?:,? to a maximum of (\\d+))?`,'i').exec(/bestowed|decreas/i.test(s)?'':s))for(const a of m[1].match(new RegExp(FXAB,'gi')))put({op:'add',v:+m[2],k:'abil:'+fxWord(a),...(m[3]?{cap:+m[3]}:{})});
  if(m=/\b(?:your (?:walking )?|all your )speeds? (?:is |are )?increases?d? by (\d+) feet/i.exec(s))put({op:'add',v:+m[1],k:'speed'});else if(m=/\+(\d+)-foot bonus to your (?:walking )?speed|\bgains? a (\d+)-foot bonus to (?:your )?(?:walking )?speed|\bbonus to (?:your )?(?:walking )?speed of (\d+) feet/i.exec(s))put({op:'add',v:+(m[1]||m[2]||m[3]),k:'speed'});
  else if(m=/\byour (?:walking )?speed (?:becomes|is) (\d+) feet/i.exec(s))put({op:'min',v:+m[1],k:'speed'});
  if(/\bhit point maximum increases by 1 for (?:each|every) level/i.test(s))put({op:'add',v:1,lv:1,k:'hp'});else if(m=/\byour hit point maximum increases by (\d+)\b(?! ?for)/i.exec(s))put({op:'add',v:+m[1],k:'hp'});
  if(m=/\byour proficiency bonus increases by (\d)/i.exec(s))put({op:'add',v:+m[1],k:'pb'});
  const dc=/\b(?:saving throw|save) DCs?\b/i,at=/\bspell attacks?(?: rolls?)?\b/i;
  if(m=/\byour spell save DC and spell attack bonus each increase by (\d)/i.exec(s)){put({op:'add',v:+m[1],k:'satk'});put({op:'add',v:+m[1],k:'sdc'})}
  if(!/\bki\b|focus points|monk features/i.test(s)||at.test(s))for(const c of s.matchAll(/\+(\d) bonus to ([^.;]*?)(?=\.|;|$|, and (?:your|you) |\+\d)/gi)){const C=(/\bof (?:your )?((?:\w+(?:, and |, | and ))*\w+) spells/i.exec(c[2])||/\bspells? (?:attack rolls? )?(?:for|of) (?:your )?(\w+)/i.exec(c[2])||[])[1]?.toLowerCase().match(new RegExp(`\\b(?:${FXC})\\b`,'g')),o={op:'add',v:+c[1],...(C?{cl:C}:{})};if(at.test(c[2]))put({...o,k:'satk'});if(dc.test(c[2])&&/spell/i.test(s))put({...o,k:'sdc'})}
  if(m=/\bspell sav(?:e|ing throw) DC increases by (\d)/i.exec(s))put({op:'add',v:+m[1],k:'sdc'});
  if(/\b(?:ignor|overcom|bypass|considered)/i.test(s))continue;
  if(m=/\byou take a [-−–](\d) penalty to ability checks and saving throws/i.exec(s))for(const k of['skill','init','save'])put({op:'add',v:-m[1],k});
  for(const c of s.replace(/immune to contracting any/i,'immune to').matchAll(/\b(resistan(?:ce|t)|immun(?:ity|e)|vulnerab(?:ility|le)) (?:to|against) (?:the following damage types: )?/gi)){const pre=s.slice(0,c.index);if(!/\b(?:you(?:'re| are)?|attuned to [^.]{0,40}(?:gains?|has)|grants?|granting|giving|gives?)\b/i.test(pre)||/\b(?:it|they|armor|orb|stone|object|spirits?) (?:has|have|is|are)\b/i.test(pre))continue;
   const[L,t]=fxList(s.slice(c.index+c[0].length));if(!L.length||/\binside\b/i.test(pre)||/^ (?:dealt|caused|dealt|from (?!nonmagical)|of your choice)/i.test(t))continue;const nm=/^ (?:from|dealt by) nonmagical/i.test(t);put({d:/^r/i.test(c[1])?'res':/^i/i.test(c[1])?'imm':'vul',to:L.map(w=>w+(nm?' (nonmagical)':''))})}
  for(const c of s.matchAll(/\badvantage on (?:all )?saving throws (?:you make |made )?(?:against |to (?:avoid|resist)(?: or end)? )/gi)){let t=s.slice(c.index+c[0].length);if(/^(?:spells?|magic)\b/i.test(t)){if(!/^spells? (?:or effects )?that/i.test(t))put({d:'adv',to:['Spells'+(/^spells? and (?:other )?magical effects/i.test(t)?' and magical effects':'')]});continue}const[L,r]=fxList(t);if(L.length&&!/^ (?:caused|from|by|while)/i.test(r))put({d:'adv',to:L})}}
 return R}
// The same for a feature of a class, subclass or species, which its owner has all the time. What only counts in a form, while raging or for some minutes is left out; what depends on armor says so (wr).
// Each entry: op, k, v (or am, the ability or 'pb' it follows, at least mn), or d and to for a defense, and wr.
const ACTON=/\b(?:for|lasts?|lasting) (?:the next )?(?:1|10|one|ten|\d+) (?:minutes?|hours?|rounds?|days?)\b|\bfor the duration\b|\bwhile (?:in (?:this|your|the|a) |you(?:'re| are) in |using your |under the effects? |you are using |you maintain |transformed|raging|you(?:'re| are) raging|(?:the|your)\b[^.,]*\b(?:is|are) (?:present|active|awakened|summoned)|active)|\byou can (?:adopt|assume|transform)\b|\bwhen you (?:activate|enter) your\b|\bhas the following features\b|\b(?:are|is) based on\b|\bassociated with that\b|\bthe bearer\b|\bchosen from the following\b|\bone of the (?:following )?(?:options|benefits|features|feature options|enhancements)\b|\buntil (?:the (?:end|start)|you )/i,
 WORN=[['nh',/,? ?while you (?:aren't|are not|aren't) wearing heavy armor/i],['ns',/,? ?while you (?:aren't|are not) wearing (?:any )?armor or (?:wielding|carrying|using) a shield/i],['na',/,? ?(?:while|when) you (?:aren't|are not) wearing (?:any )?armor/i],['h',/(?:while|when) (?:you(?:'re| are) )?wearing heavy armor,? ?/i],['a',/(?:while|when) you(?:'re| are) wearing (?:light, medium, or heavy |any )?armor,? ?/i]],
 CHK=(a,t)=>t?t.split(/,| and | or /).map(x=>x.trim()).filter(Boolean).map(x=>'skill:'+x):Object.keys(SKILL).filter(n=>SKILL[n]===a).map(n=>'skill:'+n);
const clsMemo=new Map();function classFx(x){x=String(x||'');if(clsMemo.has(x))return clsMemo.get(x);if(clsMemo.size>600)clsMemo.clear();
 const R=[],put=o=>{if(!R.some(r=>JSON.stringify(r)===JSON.stringify(o)))R.push(o)},A=`(${FXAB})`,mod=new RegExp(`\\b(?:gains?|have|give yourself|gives you)\\b[^.]*?\\ba bonus (?:to (.*?) )?equal to your (?:${A} modifier|(proficiency bonus))(?: \\((?:with a )?minimum(?: bonus)? of \\+?(\\d)[^)]*\\))?`,'i'),add=new RegExp(`\\b(?:you can )?add your ${A} modifier to your (${A} saving throws|saving throws|initiative(?: rolls?)?)`,'i');
 for(const p of x.replace(/<\/(?:p|li|h4|tr)>|<br>/g,'\n').replace(/<[^>]+>/g,'').replace(/[*_]/g,'').replace(/[’‘]/g,"'").split(/\n+/)){if(/\|/.test(p))continue;const own=/^(?:[-•]\s*)?(?:[A-Z][\w'’-]*(?: (?:of|the|and|in|to|[A-Z][\w'’-]*))*)\. /.test(p)||/^[-•]/.test(p);let stop=0;
  for(let s of p.split(/(?<=[.!?;])\s+/)){s=s.replace(/,? ?while (?:in|within) your Aura of Protection/i,'').replace(/^(.*?)\byou and your allies (?:in the aura )?/i,'$1you ').replace(/\byou all gain/i,'you gain').replace(/^while (?:the|your) \w+ is on your person, /i,'').replace(/,? unless you (?:have the Incapacitated condition|are incapacitated)/i,'');if(ACTON.test(s)){stop=own?1:2;break}
   if(/^if you already\b|\breactions?\b|\b(?:bonus|magic) action\b|\bexpend\b|\bagainst that\b|\b(?:while|when|if) (?:you(?:'re| are) )?(?:holding|wielding)\b|\bbloodied\b|\bchecks? (?:you make|made) to\b/i.test(s))continue;
   let wr='';for(const[k,q]of WORN)if(q.test(s)){wr=k;s=s.replace(q,'');break}const W=wr?{wr}:{};let m;
   if(m=mod.exec(s)){const am=m[2]?fxWord(m[2]):'pb',to=m[1]||'',v={op:'add',v:0,am,...(m[4]?{mn:+m[4]}:{}),...W},c=new RegExp(`\\bmake an? ${A}(?: \\(([^)]*)\\))? check`,'i').exec(s),t=new RegExp(`^${A} saving throws`,'i').exec(to),q=new RegExp(`${A}(?: \\(([^)]*)\\))? checks`,'i').exec(to);
    const K=/^saving throws/i.test(to)?['save']:t?['save:'+fxWord(t[1])]:/initiative/i.test(to)||/\broll initiative/i.test(s)&&/^(?:the roll|it)?$/i.test(to)?['init']:q?CHK(fxWord(q[1]),q[2]):c&&/^(?:the|that) (?:check|roll)$/i.test(to)?CHK(fxWord(c[1]),c[2]):[];if(K.length)put({...v,k:K})}
   else if(m=add.exec(s))put({op:'add',v:0,am:fxWord(m[1]),k:[/^initiative/i.test(m[2])?'init':m[3]?'save:'+fxWord(m[3]):'save'],...W});
   else if(m=/\b(?:gain|have) a \+(\d) bonus to (?:your )?(?:AC|armor class)\b/i.exec(s))put({op:'add',v:+m[1],k:['ac'],...W});
   else if(m=/\battune to (?:up to )?(four|five|six) magic items/i.exec(s))put({op:'add',v:{four:1,five:2,six:3}[m[1].toLowerCase()],k:['att']});
   else if(m=/\bhit point maximum increases by (?:an amount equal to )?twice your (character )?level/i.exec(s))put({hp:2});
   else if(/\byour hit point maximum increases by 1,? and it increases by 1 (?:again )?(?:every time|whenever) you gain a level/i.test(s))put({hp:1});
   else if(m=new RegExp(`\\byour base (?:armor class|AC) equals 10 plus your Dexterity and ${A} modifiers`,'i').exec(s))put({ud:fxWord(m[1])});
   else if(/\bproficien/i.test(s)&&/\b(?:gain|grant|have)\b/i.test(s)&&(m=/\bproficiency in (all|[\w, ]*?) saving throws/i.exec(s)))for(const a of/all/i.test(m[1])?ABIL:ABIL.filter(a=>new RegExp('\\b'+a+'\\b','i').test(m[1])))put({sv:a});
   else for(const f of textFx(s)){if(f.d)put({d:f.d,to:f.to,...W});else if(f.op!=='min'&&!/^(?:abil:|sdc|satk|pb|hp)/.test(f.k))put({op:f.op,v:f.v,k:[f.k],...W})}}
  if(stop===2)break}
 clsMemo.set(x,R);return R}
// Whether the armor worn fits what a feature asks for: '' when it does.
const wornWhy=(c,w)=>{if(!w)return'';const A=c.sh.eq.some(o=>o.w&&isArmor(o)),H=c.sh.eq.some(o=>o.w&&isArmor(o)&&o.ac.t==='heavy'),S=c.sh.eq.some(o=>o.w&&o.ac?.t==='shield');return w==='nh'?H?'not in heavy armor':'':w==='h'?H?'':'only in heavy armor':w==='a'?A?'':'only in armor':A?'not in armor':w==='ns'&&S?'not with a shield':''};
// The same as bonuses of the character, one list per item. One the player wrote for the item takes their place. fx is filled by learnFx.
const fxMine=(c,id,k)=>c.mods.some(m=>(m.it===id||gearId({n:m.n})===id)&&(hits(m,k)||m.to.includes(k)||/^(?:save|skill)$/.test(k)&&m.to.some(t=>t.startsWith(k)))),itemMods=c=>c.sh.eq.flatMap(o=>(o.fx||[]).filter(f=>f.op&&!/^(?:sdc|satk|pb)$/.test(f.k)&&!fxMine(c,gearId(o),f.k)).map(f=>({n:o.n,op:f.op,v:fxV(c,f),to:[f.k],on:1,it:gearId(o),au:1})));
// An increase stops at its maximum, and one for each level follows the level.
const fxV=(c,f)=>f.lv?f.v*totalLevel(c):f.cap?Math.max(0,Math.min(f.v,f.cap-(baseScore(c,f.k.slice(5))-fxIn(c,f.k)))):f.v;
// Items that raise the Proficiency Bonus, and those that raise the DC or attack of a class's spells: [name, amount, why not].
const itemPb=c=>merged(c)?0:(c.sh?.eq||[]).reduce((t,o)=>t+(itemWhy(o)?0:(o.fx||[]).filter(f=>f.k==='pb').reduce((a,f)=>a+f.v,0)),0);
const itemDc=(c,k,w)=>c.sh.eq.flatMap(o=>(o.fx||[]).filter(f=>f.k===k&&(!f.cl||f.cl.includes(w))&&!fxMine(c,gearId(o),k)).map(f=>[o.n,f.v,itemWhy(o)||(merged(c)?'not in this shape':'')]));
// Defenses an item's text gives, in the form of the player's own. One the player wrote, or the sheet lists, takes their place.
const itemDefs=c=>{const T=String(c.sh.text?.Defenses||'').toLowerCase();return c.sh.eq.flatMap(o=>(o.fx||[]).filter(f=>f.d).map(f=>({k:f.d,to:f.to.filter(t=>!(T&&f.d!=='adv'&&T.includes(t.toLowerCase().replace(/ \(.*/,'')))&&!c.defs.some(m=>m.k===f.d&&m.to.includes(t)&&(m.it===gearId(o)||!m.it)))})).filter(f=>f.to.length).map(f=>({...f,n:o.n,on:1,it:gearId(o)})))};
// Armor that is too loud to sneak in, and a Strength score too low for it.
const loudArmor=(o,x='',m='')=>isArmor(o)&&!/mithral/i.test(o.n)&&!/stealth[^.]*(?:doesn't|no longer)|(?:doesn't|does not|no) (?:impose )?disadvantage on [^.]*stealth/i.test(x)&&(o.ac.t==='heavy'||/\bscale ?mail|half[ -]?plate|\bpadded\b/i.test(o.n+' '+m));
// What the sheet's own number already counts of them (fi), so it is not added twice.
const fxIn=(c,k)=>c.sh.val[k]===undefined&&!/^(?:abil:|hp$)/.test(k)?0:Object.entries(c.sh.fi||{}).reduce((t,[id,o])=>t+(o[k]&&!fxMine(c,id,k)?o[k]:0),0);
const allMods=(c,k='')=>k.startsWith('abil:')?[...c.mods,...itemMods(c)]:[...c.mods,...itemMods(c),...fxMods(c),...shapeMods(c)];
const itemWhy=o=>!o?'not in your gear':!o.w?'not equipped':o.ra===1&&!o.at?'not attuned':'';
const why=(c,m)=>!m.on?'off':m.wr&&wornWhy(c,m.wr)?wornWhy(c,m.wr):m.it?itemWhy(itemBy(c,m.it))||(merged(c)?'not in this shape':''):'';
const live=(c,m)=>!why(c,m);
// AC from what is worn, line by line. Without armor it is 10 + Dexterity.
function gearAc(c,ab=abilNow(c)){const W=c.sh.eq.filter(o=>o.w&&o.ac),top=L=>L.sort((a,b)=>b.ac.v-a.ac.v)[0],dex=ab.Dexterity||0,A=top(W.filter(isArmor)),H=top(W.filter(o=>o.ac.t==='shield')),L=[];
 if(A){L.push([A.n,A.ac.v]);const m=A.ac.t==='light'?dex:A.ac.t==='medium'?Math.min(2,dex):0;if(m)L.push(['Dexterity'+(A.ac.t==='medium'&&dex>2?', at most 2 in medium armor':''),m])}
 else{const R=robeOf(c),U=bareAc(c,ab);if(U&&10+U[1]>(R?.ac.v||10))L.push(['No armor',10],[`${U[0]} (${U[2]})`,U[1]]);else L.push(R?[R.n,R.ac.v]:['No armor',10]);if(dex)L.push(['Dexterity',dex])}
 for(const o of W)if(o.ac.t==='base'&&o!==(A?0:robeOf(c)))L.push([`${o.n}, ${itemWhy(o)||(A?'not with armor':'another item is better')}`,0]);
 if(H){const off=itemWhy(H);L.push([H.n+(off?`, ${off}`:''),off?Math.min(2,H.ac.v):H.ac.v])}
 for(const o of W)if(o.ac.t==='plus'){const n=o.ac.no||'',off=itemWhy(o)||(A&&n.includes('A')?'not with armor':H&&!itemWhy(H)&&n.includes('S')?'not with a shield':'');L.push([o.n+(off?`, ${off}`:''),off?0:o.ac.v])}
 return{v:L.reduce((t,x)=>t+x[1],0),L}}
// Items in the free rules that raise every save. The sheet's own numbers count the ones it lists as attuned (svg).
const saveItem=n=>{const s=n.toLowerCase();return/^(potion|spell scroll|scroll)\b/.test(s)?0:/\b(ring|cloak) of protection\b|\bstone of good luck\b|\bluckstone\b|\brobe of stars\b/.test(s)?1:/\bstaff of power\b/.test(s)?2:0};
// A bonus the player wrote for the same item takes its place.
const saveMine=(c,id,n)=>c.mods.some(m=>(m.it===id||m.n===n||m.n===id)&&m.op==='add'&&m.to.some(k=>k.startsWith('save')));
const gearSaves=c=>c.sh.eq.filter(o=>saveItem(o.n)&&!saveMine(c,gearId(o),o.n)).map(o=>[o.n,saveItem(o.n),itemWhy(o.ra===undefined?{...o,ra:1}:o)||(merged(c)?'not in this shape':'')]).filter(x=>x[2]!=='not equipped');
const inSheet=eq=>eq.filter(o=>o.at&&saveItem(o.n)).map(gearId);
const saveGear=c=>gearSaves(c).reduce((t,x)=>t+(x[2]?0:x[1]),0)-(c.sh.svg||[]).reduce((t,id)=>t+(saveMine(c,id,id)?0:saveItem(id)),0);
// The parts of a save, skill, passive score or initiative, before the player's own bonuses.
function partsOf(c,k){const a=abilOf(k),p=c.sh.prof[profKey(k)]||0,L=[];if(k.startsWith('pass:'))L.push(['Base',10]);L.push([a,abMod(c,a),1]);
 if(p)L.push([{.5:'Half proficiency',1:'Proficiency',2:'Expertise, twice your proficiency'}[p]||'Proficiency',Math.floor(profBonus(c)*p),1]);
 if(k.startsWith('save:'))for(const[n,v,off]of gearSaves(c))L.push([n+(off?`, ${off}`:''),off?0:v,1]);
 return{L,v:L.reduce((t,x)=>t+x[1],0)}}
// The free rules' entry for an item, however the player's sheet writes its name. ITEMS is filled from items.json.
let ITEMS=[];
const WEAPONS=/\b(club|dagger|greatclub|handaxe|javelin|light hammer|mace|quarterstaff|sickle|spear|dart|crossbow|shortbow|longbow|sling|battleaxe|flail|glaive|greataxe|greatsword|halberd|lance|longsword|maul|morningstar|pike|rapier|scimitar|shortsword|trident|warhammer|war pick|whip|blowgun|musket|pistol|weapon|sword|axe|bow|hammer)\b/;
const plainName=n=>n.toLowerCase().replace(/[’‘]/g,"'").replace(/\s*\(.*?\)/g,'').trim().replace(/^\+\s?\d\s+/,'').replace(/,?\s*\+\s?\d.*$/,'').trim();
function srdItem(name){const n=plainName(name),get=x=>ITEMS.find(o=>!o.o&&plainName(o.n)===x),plus=/\+\s?[123]\b/.test(name);if(!n||!ITEMS.length)return;
 if(plus){if(n==='shield')return get('shield');if(/^(arrow|bolt|crossbow bolt|bullet|sling bullet|needle|ammunition)s?(, (firearm|sling))?$/.test(n))return get('ammunition');if(armorOf(n)&&!/ of /.test(n)&&armorOf(n).t!=='plus'&&!get(n))return get('armor')}
 const e=/^(armor|shield|weapon|ammunition)$/.test(n)?null:get(n);if(e)return e;
 const flip=n.replace(/^(.+), (.+)$/,'$2 $1'),like=x=>[x,x.replace(/ armor$/,''),x.replace(/s$/,''),x.replace(/ \(.*$/,'')],b=!plus&&ITEMS.find(o=>o.o&&like(o.n.toLowerCase()).some(x=>[n,flip,n.replace(/^crossbow (?=bolts?$)/,'')].includes(x)));if(b)return b;
 for(const[r,x]of[[/^luckstone$/,'stone of good luck'],[/^(potion of )?((greater|superior|supreme) )?healing( potion)?$|^potion of (greater|superior|supreme) healing$/,'potions of healing'],[/^belt of .*giant strength$/,'belt of giant strength'],[/^potion of .*giant strength$/,'potion of giant strength'],[/^ring of .*resistance$/,'ring of resistance'],[/^potion of .*resistance$/,'potion of resistance'],[/^armor of .*resistance$/,'armor of resistance'],[/ of slaying$/,'ammunition of slaying'],[/^ioun stone/,'ioun stone'],[/^spell scroll|^scroll of /,'spell scroll'],[/^mithral /,'mithral armor'],[/^adamantine /,'adamantine armor'],[/^vicious /,'vicious weapon'],[/^figurine of wondrous power/,'figurine of wondrous power']])if(r.test(n))return get(x);
 const h=ITEMS.filter(o=>{const x=plainName(o.n);return !o.o&&x.length>9&&n.includes(x)}).sort((a,b)=>b.n.length-a.n.length)[0];if(h)return h;
 return plus&&WEAPONS.test(n)&&!/ of /.test(n)?get('weapon'):undefined}
// The kinds of item on the list, and what a chosen one is called: q.v variant, q.p plus, q.b the armor or weapon it is.
const KIND=[['armor','Armor'],['weapon','Weapons'],['wondrous','Wondrous'],['potion','Potions'],['ring','Rings'],['rod','Rods'],['scroll','Scrolls'],['staff','Staffs'],['wand','Wands'],['gear','Other gear']];
const findItems=(q,t)=>{const l=x=>x.toLowerCase().replace(/[’‘]/g,"'"),W=l(q||'').split(/[\s,]+/).filter(Boolean),K=o=>o.t==='ammo'?'weapon':o.t;
 return ITEMS.filter(o=>(!t.length||t.includes(K(o)))&&W.every(w=>[o.n,...(o.v||[])].some(n=>l(n).includes(w)))).sort((a,b)=>a.n.localeCompare(b.n))};
function pickedItem(o,q){const b=o.b&&(o.b.includes(q.b)?q.b:o.b[0]),p=o.p?+q.p||1:0,v=o.v&&(o.v.includes(q.v)?q.v:o.v[0]);let n=v||o.n;
 if(o.p)n=(b||plainTitle(o.n))+`, +${p}`;else if(/^Ammunition of/.test(o.n))n=b+' of Slaying';else if(o.b?.length>1)n+=` (${b})`;
 const a=o.t==='armor'?armorOf(b):armorOf(n);return{n,ac:a?{t:a.t,v:a.v+(o.t==='armor'?p+(o.u||0):0)}:null,ra:/requires attunement/i.test(o.m)?1:0,to:/^(potion|scroll|ammo)$/.test(o.t)||/^Weapon \(Any Ammunition/.test(o.m)?'item':'eq'}}
const plainTitle=n=>n.replace(/,? \+1.*$/,'');
// "1d6 + 4" as its lowest and highest result. A plain number is both.
const rollOfText=t=>{t=String(t||'').replace(/[−–]/g,'-').trim();if(/^\d+$/.test(t))return{lo:+t,hi:+t};const m=/^(\d*)d(\d+)\s*(?:([+-])\s*(\d+))?$/i.exec(t);if(!m)return null;const n=+(m[1]||1),b=m[4]?(m[3]==='-'?-1:1)*m[4]:0;return n<1||n>20||m[2]<2||m[2]>100?null:{lo:Math.max(0,n+b),hi:Math.max(0,n*m[2]+b),dice:1}};
// The spells of an item with charges, one per line: "Cure Wounds 1-4", "Fireball 5 (level 5)".
const chargeText=L=>(L||[]).map(([n,a,b,l])=>`${n} ${a===b?a:a+'-'+b}${l?` (level ${l})`:''}`).join('\n');
// The free text for the very item the player has: of a kind with variants, only its own row, paragraph and rarity.
function itemText(n){const f=srdItem(n);if(!f)return null;let{m,x}=f,t=f.n;const RAR=/\b(?:Common|Uncommon|Rare|Very Rare|Legendary|Artifact)\b/,plus=/\+\s?(\d)/.exec(n);
 if(f.p&&plus){const q=new RegExp(`((?:Very )?[A-Z][a-z]+) \\(\\+${plus[1]}\\)`).exec(m);if(q){t=n;m=m.replace(/(?:(?:Uncommon|Rare|Very Rare|Legendary) \(\+\d\)(?:,? or |, )?)+/,q[1])}return{n:t,m,x}}
 if(!f.v)return{n:t,m,x};
 const K=f.v.map(itemKey),me=itemKey(n),same=K[0].filter(w=>K.every(k=>k.includes(w))),own=k=>k.filter(w=>!same.includes(w)),sub=(a,b)=>a.length>0&&a.every(w=>b.includes(w));
 let i=K.findIndex(k=>k.join()===me.join());if(i<0&&f.b)K.forEach((k,j)=>{if(sub(k,me)&&(i<0||k.length>K[i].length))i=j});if(i<0)return{n:t,m,x};
 // The one label that names this variant. If that is not clear, everything stays.
 const mine=own(K[i]),pick=L=>{const R=L.map(l=>own(itemKey(l))),eq=R.flatMap((k,j)=>k.join()===mine.join()?[j]:[]),A=eq.length?eq:R.flatMap((k,j)=>sub(k,mine)||sub(mine,k)?[j]:[]);return A.length===1?A[0]:-1},plain=h=>h.replace(/<[^>]+>/g,'').trim();
 t=f.v[i];let rare='';
 x=x.replace(/<table>[\s\S]*?<\/table>/g,T=>{const R=(T.match(/<tr>[\s\S]*?<\/tr>/g)||[]).map(r=>(r.match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/g)||[]));if(R.length<3)return T;const roll=/^\d*d\d+$/.test(plain(R[0][0]))?1:0,j=pick(R.slice(1).map(c=>plain(c[roll]||'')));if(j<0)return T;
  const c=R[0].findIndex(h=>plain(h)==='Rarity');if(c>=0)rare=plain(R[j+1][c]);return'<table>'+[R[0],R[j+1]].map(r=>'<tr>'+r.slice(roll).join('')+'</tr>').join('')+'</table>'});
 const B=x.match(/<(p|table|ul|ol|h\d)\b[\s\S]*?<\/\1>/g)||[],L=B.map(b=>/^<p><b>([^<]*?) \(([^)]*)\)\.<\/b>/.exec(b)),at=L.flatMap((l,j)=>l?[j]:[]);
 if(at.length===f.v.length){const j=pick(at.map(k=>L[k][1]));if(j>=0){rare=L[at[j]][2]||rare;x=B.filter((b,k)=>k<at[0]||b.startsWith('<table')||k>=at[j]&&k<(at[j+1]??B.length)).join('')}}
 if(RAR.test(rare))m=m.replace(/Rarity Varies/i,rare);return{n:t,m,x}}
// Two spellings of one item: "+1 Shield" and "Shield, +1", or "Flame Tongue Longsword" and "Flame Tongue (Longsword)". A different bonus or variant is a different item.
const itemKey=n=>n.toLowerCase().replace(/(\d)(?:st|nd|rd|th)[- ]level/,'level $1').replace(/[’‘']/g,'').replace(/\s*\+\s*(?=\d)/g,' +').replace(/[^a-z0-9+]+/g,' ').split(' ').filter(w=>w&&!/^(of|the|a|an|and|armor)$/.test(w)).map(w=>w.length>3?w.replace(/s$/,''):w).sort();
function sameItem(a,b){const A=itemKey(a),B=itemKey(b);if(!A.length||!B.length)return a===b;const flat=n=>n.toLowerCase().replace(/[^a-z0-9+]/g,'');if(A.join()===B.join()||flat(a)===flat(b))return true;
 const f=srdItem(a);if(!f||f!==srdItem(b)||f.v)return false;const plus=L=>L.filter(w=>/^\+?\d+$/.test(w)&&w[0]==='+').join();if(plus(A)!==plus(B))return false;
 return!f.b&&!f.p&&!f.o||A.every(w=>B.includes(w))||B.every(w=>A.includes(w))}
function readCharges(t){const out=[];for(const x of String(t||'').split(/[\n;]/).map(x=>x.trim()).filter(Boolean)){const m=/^(.+?)[\s:,]+(\d+)(?:\s*(?:-|–|to)\s*(\d+))?(?:\s*charges?)?(?:\s*\(level (\d)\))?$/i.exec(x),a=m&&+m[2],b=m&&+(m[3]??m[2]);
 if(!m||b<a||b>99||b-a>8)return{err:x};out.push([m[1].trim(),a,b,...(m[4]?[+m[4]]:[])])}return{L:out}}
// One suit of armor and one shield at a time.
function wear(c,o){o.w=1;for(const x of c.sh.eq)if(x!==o&&x.w&&(isArmor(o)&&isArmor(x)||o.ac?.t==='shield'&&x.ac?.t==='shield'))x.w=0}
// Clothing with an AC was not known to older versions. The sheet's own AC counted it, so for an imported robe only the explanation changes.
function robes(c){const s=c.sh;if(s.rb)return;s.rb=1;let imp;try{imp=JSON.parse(c.imp).sh}catch{}
 for(const o of s.eq){if(o.ac||o.w===undefined)continue;const a=armorOf(o.n);if(a?.t!=='base')continue;const was=gearAc(c,c.abil).v;o.ac=a;if(!imp?.eq.some(x=>gearId(x)===gearId(o))||s.acg===undefined||robeOf(c)!==o)continue;
  const now=gearAc(c,c.abil).v;s.acg=imp.val?.ac===s.val.ac?now:s.acg+now-was}}
// First look at items that have no equipped mark yet: attuned ones, weapons on the attack list, and the best armor and shield the sheet's AC allows.
function setGear(c){const s=c.sh,E=s.eq,N=E.filter(o=>o.w===undefined),low=t=>t.toLowerCase().replace(/[^a-z]/g,''),like=(a,b)=>{a=low(a);b=low(b);return a===b||a.length>5&&b.length>5&&(a.startsWith(b)||b.startsWith(a))};
 for(const m of[...c.mods,...c.defs])if(m.it===undefined){const o=E.find(o=>o.n===m.n);m.it=o?gearId(o):''}
 for(const o of N){if(o.ra===undefined)o.ra=o.at?1:needsAttune(o);if(o.ra===undefined)delete o.ra;if(!o.ac)o.ac=armorOf(o.n);if(!o.ac)delete o.ac;
  o.w=o.at||!isArmor(o)&&o.ac?.t!=='shield'&&([...c.mods,...c.defs].some(m=>m.it===gearId(o))||s.atk.some(a=>like(a.n,o.n))||c.gear.some(g=>like(g.k,o.n)))?1:0}
 for(const f of[isArmor,o=>o.ac?.t==='shield']){const robe=f===isArmor&&robeOf(c),L=N.filter(f).filter(o=>!robe||o.at).sort((a,b)=>(b.at||0)-(a.at||0)||b.ac.v-a.ac.v);for(const o of L)o.w=0;if(E.some(o=>o.w&&f(o)))continue;
  for(const o of L){o.w=1;if(o.at||s.val.ac===undefined||gearAc(c).v<=s.val.ac)break;o.w=0}}
 if(s.val.ac!==undefined&&s.acg===undefined)s.acg=gearAc(c,c.abil).v;
 if(s.at&&!s.svg){let e=s.eq;try{if(c.imp)e=JSON.parse(c.imp).sh.eq}catch{}s.svg=inSheet(e)}}
const blankSheet=()=>({score:{},prof:{},val:{},at:null,atk:[],eq:[],coin:{},feat:[],about:{},text:{}});
const statName=k=>TARGETS[k]||ROLLS[k]||k.replace(/^save:(.*)$/,'$1 save').replace(/^pass:/,'Passive ').replace(/^abil:/,'').replace(/^skill:/,'').replace(/^pb$/,'Proficiency bonus');
const abilOf=k=>k.startsWith('save:')?k.slice(5):k.startsWith('skill:')||k.startsWith('pass:')?SKILL[k.replace(/^\w+:/,'')]:k==='init'||k==='ac'?'Dexterity':null;
const profKey=k=>k.startsWith('pass:')?'skill:'+k.slice(5):k;
// Ability scores with the player's bonuses on top. c.abil and sh.score keep the plain ones.
const baseScore=(c,a)=>c.sh.score[a]??10+2*(c.abil[a]||0),fromScore=n=>Math.floor((n-10)/2),scoreOf=(c,a)=>shapeAb(c,a)?.[0]??Math.max(1,stat5(c,'abil:'+a,baseScore(c,a)).v);
const abilNow=c=>{const o={...c.abil};for(const a of ABIL)if([...(c.mods||[]),...(c.sh?.eq?itemMods(c):[])].some(m=>m.to.includes('abil:'+a))||fxIn(c,'abil:'+a))o[a]=(o[a]||0)+fromScore(scoreOf(c,a))-fromScore(baseScore(c,a));if(shapeOf(c))for(const a in BAB){const s=shapeAb(c,a);if(s)o[a]=s[1]}return o};
const abMod=(c,a)=>abilNow(c)[a]||0;
// Worked out from abilities, proficiency and level, as the rules do for someone with no armour or items.
function plainStat(c,k,abil=abilNow(c),prof=c.sh.prof,pb=profBonus(c)){
 if(k==='pb')return pb;if(k==='speed')return 30;if(k==='hp'||k==='sdc'||k==='satk')return 0;
 const m=abil[abilOf(k)]||0;if(k==='ac')return 10+m;if(k==='init')return m;
 return(k.startsWith('pass:')?10:0)+m+Math.floor(pb*(prof[profKey(k)]||0))}
// A number from the sheet keeps its extras (armour, items). Later changes to level, abilities or proficiency move it by the same amount.
function baseStat(c,k){
 const v=c.sh.val[k],a=c.sh.at,F=shapeOf(c);if(F&&k==='ac')return F.ac;if(F&&k==='speed')return n1(F.sp);if(k==='ac'){const g=gearAc(c).v;return v===undefined?g:v+g-(c.sh.acg??g)}
 const now=plainStat(c,k),sv=k.startsWith('save:');if(v===undefined||!a)return now+(sv?gearSaves(c).reduce((t,x)=>t+(x[2]?0:x[1]),0):0);return k==='speed'?v:v+now-plainStat(c,k,a.abil,a.prof,a.pb)+(sv?saveGear(c):0)}
const hits=(m,k)=>m.to.includes(k)||k.startsWith('save:')&&m.to.includes('save')||/^(skill|pass):/.test(k)&&(m.to.includes('skill')||m.to.includes(profKey(k)))||k==='conc'&&(m.to.includes('save')||m.to.includes('save:Constitution'));
// 1 for advantage, -1 for disadvantage. One of each cancels out, however many there are.
const rollOf=(c,k)=>{const on=allMods(c).filter(m=>live(c,m)&&hits(m,k));return on.some(m=>m.op==='adv')-on.some(m=>m.op==='dis')};
// Bonuses that are rolled, such as 1d8 to initiative. They are shown beside the number, never added up.
const dieRe=/^([+\-−–]?)\s*(\d{0,2})\s*d\s*(4|6|8|10|12|20)$/i,readDie=t=>{const m=dieRe.exec(String(t||'').trim());return m&&(m[2]===''||+m[2]>0)?(/[-−–]/.test(m[1])?'-':'')+(+m[2]||1)+'d'+m[3]:''};
const canDie=k=>k!=='conc'&&(k==='dmg'||rollKeys().includes(k)),dieSay=d=>d.startsWith('-')?'−'+d.slice(1):'+'+d;
const diceOf=(c,k)=>canDie(k)?allMods(c).filter(m=>m.d&&m.op==='add'&&live(c,m)&&hits(m,k)).map(m=>dieSay(m.d)):[];
// A bonus marked as already in the sheet's number is taken out of that number, so it is counted once and can be switched off.
function stat5(c,k,base=baseStat(c,k)){if(k!=='att')base-=fxIn(c,k);
 for(const m of c.mods)if(m.inc&&k!=='att'&&!(shapeOf(c)&&/^(ac|speed)$/.test(k))&&m.op==='add'&&hits(m,k))base-=m.v;
 const on=allMods(c,k).filter(m=>live(c,m)&&hits(m,k)),set=on.filter(m=>m.op==='set').at(-1),add=on.filter(m=>m.op==='add'),v=(set?set.v:base)+add.reduce((t,m)=>t+m.v,0);
 return{base,mods:on.filter(m=>/set|add|min/.test(m.op)),v:Math.max(v,shapeNum(c,k)??v,...on.filter(m=>m.op==='min').map(m=>m.v))}}
const statOf=(c,k)=>stat5(c,k).v;
const plus=n=>(n<0?'−':'+')+Math.abs(n);
// "+5" and "1d8+3 Slashing" with the active bonuses worked in.
function attackNow(c,a){
 const h=stat5(c,'hit',0).v,d=stat5(c,'dmg',0).v,x=/^\s*([+\-−])\s*(\d+)\s*$/.exec(a.hit||'');
 let hit=a.hit||'',dmg=a.dmg||'';if(x)hit=plus((x[1]==='+'?1:-1)*x[2]+h);
 if(d&&/\d/.test(dmg))dmg=dmg.replace(/^(\s*\d+d\d+)?\s*([+\-−]\s*\d+|\d+)?/,(all,dice,n)=>{const t=(n?parseInt(n.replace(/\s/g,'').replace('−','-')):0)+d;return dice?dice+(t?(t<0?'−':'+')+Math.abs(t):''):String(t)});
 if(/\d/.test(dmg)){const D=diceOf(c,'dmg').join('');if(D)dmg=dmg.replace(/^\s*\d+(?:d\d+)?(?:\s*[+\-−]\s*\d+)?/,x=>x+D)}
 return{hit,dmg}}
/* reading the exported PDF */
const headings=t=>{const out=[];let cur=null;for(const L of String(t||'').split(/\r?\n/)){const h=/^\s*===\s*(.+?)\s*===\s*$/.exec(L);if(h)out.push(cur={h:h[1],l:[]});else if(cur)cur.l.push(L);else if(L.trim())out.push(cur={h:'',l:[L]})}return out};
const title=t=>t.toLowerCase().replace(/(^|[\s(/-])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
// "* Name • PHB 59" starts a feature. Everything until the next one is its text.
function readFeatures(text){
 const out=[];for(const s of headings(text)){let cur=null;for(const L of s.l){const m=/^\s*\*\s*([^•]+?)\s*(?:•\s*(.*))?$/.exec(L);
  if(m&&m[1])out.push(cur={n:m[1].slice(0,120),g:title(s.h),x:''});else if(cur)cur.x+=L.replace(/^\s*\|\s*/,'• ').trimEnd()+'\n';else if(L.trim())out.push(cur={n:title(s.h)||'Feature',g:title(s.h),x:L.trim()+'\n'})}}
 for(const f of out)f.x=f.x.replace(/\n{3,}/g,'\n\n').trim();return out}
// A feature that says to roll and record (Portent), or that turns on an omen (Weal or Woe). d: the die, c: the choices, one: one result for all uses, k: how many.
function detectRoll(x){x=String(x||'');const m=/\brolls?\s+(?:(\d+|an?|one|two|three)\s+)?(\d*)d(\d+)s?\b[^.]{0,60}\brecord/i.exec(x);
 if(m&&+m[3]<=20)return{d:+m[3],k:+m[2]||+m[1]||{two:2,three:3}[(m[1]||'').toLowerCase()]||1};
 // A sheet prints only the one chosen last, as "Woe (Odd)".
 return/\bweal\b/i.test(x)&&/\bwoe\b/i.test(x)||/\b(weal|woe)\b[^.]{0,3}\((even|odd)\)/i.test(x)?{c:['Weal','Woe'],one:1,k:0}:null}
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
 for(const n in SKILL){const k=ks[n]||n.toLowerCase(),v=signed(F[k]);if(v!==undefined)s.val['skill:'+n]=v;const p=mark(F[k+'prof']??F[n.toLowerCase().replace(/ /g,'')+'prof']);if(p)s.prof['skill:'+n]=p}
 [['ac','ac'],['init','init'],['speed','speed'],['profbonus','pb'],['passive1','pass:Perception'],['passive2','pass:Insight'],['passive3','pass:Investigation']].forEach(([f,k])=>{const v=signed(F[f]);if(v!==undefined)s.val[k]=v});
 s.at={abil:{...ch.abil},prof:{...s.prof},pb:profBonus(ch)};
 for(const[k,v]of fields){const m=/^wpn name ?(\d*)$/.exec(k);if(m){const i=m[1]||'1';s.atk.push({n:v.slice(0,80),hit:F[`wpn${i} atkbonus`]||'',dmg:F[`wpn${i} damage`]||'',x:F[`wpn notes ${i}`]||''})}
  const e=/^eq name ?(\d+)$/.exec(k);if(e&&!ch.tk.items.some(o=>o.n===v.slice(0,40))){const q=qtyOf(F,e[1]),o=s.eq.find(o=>o.n===v);if(o)o.q+=q;else s.eq.push({n:v.slice(0,120),q,at:0})}}
 for(const[k,v]of fields)if(/^attuned name ?\d+$/.test(k)){const o=s.eq.find(o=>o.n===v);if(o)o.at=1;else s.eq.push({n:v.slice(0,120),q:1,at:1})}
 s.svg=inSheet(s.eq);
 for(const c of COINS)s.coin[c]=parseInt((F[c.toLowerCase()]||'0').replace(/,/g,''))||0;
 const all=r=>fields.filter(([k])=>r.test(k)).map(x=>x[1]).join('\n');
 s.feat=[...readFeatures(all(/^featurestraits\d*$/)),...readActions(all(/^actions\d*$/))];
 for(const k in ABOUT)if(F[k]&&F[k]!=='--')s.about[k]=F[k].slice(0,20000);
 const t={Defenses:F.defenses,'Save notes':F.savemodifiers,Senses:F.additionalsenses};for(const h of headings(F.proficiencieslang))t[title(h.h)||'Proficiencies']=h.l.join(' ').replace(/\s+/g,' ').trim();
 for(const k in t)if(t[k]?.trim())s.text[k]=t[k].trim();
 // Item bonuses to spells: how far the printed numbers are from the plain ones.
 for(const[k,v]of fields){const m=/^spellcastingclass(\d+)$/.exec(k);if(!m)continue;v.split('/').forEach((name,i)=>{const c=ch.classes.find(c=>name.toLowerCase().includes((c.src||c.id).toLowerCase()));if(!c||!castAs(c).ab)return;const col=k=>{const x=String(F[k+m[1]]??'').split('/');return x[i]??x[0]};
  const at=profBonus(ch)+(ch.abil[castAs(c).ab]||0),dc=signed(col('spellsavedc')),hit=signed(col('spellatkbonus'));
  if(dc&&Math.abs(dc-8-at)<=5&&dc!==8+at)s.val['sdc:'+c.id]=dc-8-at;if(hit!==undefined&&Math.abs(hit-at)<=5&&hit!==at)s.val['satk:'+c.id]=hit-at})}}
if(typeof module!=='undefined')module.exports={acBare,isUsedUp,readDie,diceOf,acText,detectRoll,itemText,srdItem,findItems,pickedItem,setItems:x=>{ITEMS=x},rollOfText,readCharges,chargeText,abilNow,scoreOf,partsOf,setGear,gearAc,armorOf,needsAttune,wear,ABIL,SKILL,blankSheet,baseStat,plainStat,statOf,stat5,rollOf,attackNow,readFeatures,readActions,readSheetStats};
