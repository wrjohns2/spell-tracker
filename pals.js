// Companions: pets and summons. The stat block is plain text, so one from the SRD, a picture or typing is all read the same way.
let BEASTS=[];
const PSEC=/^(traits|actions|bonus actions|reactions|legendary actions|mythic actions)\s*:?$/i,PROW=/^(Skills|Saving Throws|(?:Damage |Condition )?(?:Vulnerabilities|Resistances|Immunities)|Gear|Senses|Languages|CR|Challenge)\b:?\s+(.+)$/,
 PSMALL=/^(a|an|and|at|by|for|from|in|into|of|on|or|the|to|with|without|as|per|if)$/;
// "Lightning Breath (Recharge 5–6). Dexterity Saving Throw…": the name is a few words in capitals, up to the first full stop.
function palEntry(l){const m=/^([A-Z0-9][^.:!?;]{1,70}?)(\s*\([^)]*\))?[.](?=\s|$)\s*/.exec(l);if(!m)return null;const W=m[1].trim().split(/\s+/);
 return W.length<9&&W.every((w,i)=>/^["'(]?[A-Z0-9]/.test(w)||i&&PSMALL.test(w))?{n:(m[1]+(m[2]||'')).trim(),x:l.slice(m[0].length).trim()}:null}
function palRead(x){const R={ab:{},rows:[],S:[]};let s=null;
 for(const l of String(x||'').split('\n').map(l=>l.trim()).filter(Boolean)){let m;
  if(PSEC.test(l)){R.S.push(s={t:l.replace(/\s*:$/,''),E:[]});continue}
  if(!s&&(m=/^(STR|DEX|CON|INT|WIS|CHA)\s+(\d+)(?:\s+([+−–-]?\d+)(?:\s+([+−–-]?\d+))?)?$/i.exec(l))){const n=t=>+t.replace(/[−–]/,'-'),d=Math.floor((+m[2]-10)/2);R.ab[m[1].toUpperCase()]=[+m[2],m[3]?n(m[3]):d,m[4]?n(m[4]):m[3]?n(m[3]):d];continue}
  if(!s&&(m=PROW.exec(l))){R.rows.push([m[1],m[2]]);continue}
  if(!s)R.S.push(s={t:'',E:[]});
  const e=palEntry(l);if(e)s.E.push({n:e.n,P:e.x?[e.x]:[]});else if(s.E.length)s.E.at(-1).P.push(l);else s.E.push({n:'',P:[l]})}
 return R}
// What runs out: a breath that recharges on a roll, or a number of uses a day.
function palUses(x){const L=[];for(const s of palRead(x).S)for(const e of s.E){let m;const p=(/\(([^)]*)\)$/.exec(e.n)||[])[1];if(!p)continue;const n=e.n.replace(/\s*\([^)]*\)$/,'');
 if(m=/recharge\s*(\d)(?:\s*[–-]\s*(\d))?/i.exec(p))L.push({n,q:1,b:'short',s:m[1]==='6'?'back on a 6':`back on ${m[1]}–${m[2]||6}`});
 else if(m=/(\d+)\s*\/\s*day/i.exec(p))L.push({n,q:Math.min(20,+m[1]),b:'long',s:'a day'});
 else if(/recharges? after/i.test(p))L.push({n,q:1,b:/short/i.test(p)?'short':'long',s:/short/i.test(p)?'short or long rest':'long rest'})}
 return L}

// The four creatures of the free rules whose numbers follow the spell's level. Each is written out at the chosen level.
// q: level, atk: spell attack, dc: save DC, m: spellcasting modifier, va: the chosen form.
const PS=n=>n<0?'-'+-n:'+'+n,PALS=[
 {n:'Animated Object',s:'Animate Objects',l:5,con:1,t:'Construct',vl:'Size',v:['Medium or smaller','Large','Huge'],b:({q,atk,m,va})=>{const i=['Medium or smaller','Large','Huge'].indexOf(va);return{m:`${i?va:'Medium or Smaller'} Construct, Unaligned`,ac:15,hp:[10,20,40][i],sp:'30 ft.',ini:'+0 (10)',
  x:`STR 16 +3 +3\nDEX 10 +0 +0\nCON 10 +0 +0\nINT 3 -4 -4\nWIS 3 -4 -4\nCHA 1 -5 -5\nImmunities Poison, Psychic; Charmed, Exhaustion, Frightened, Paralyzed, Poisoned\nSenses Blindsight 30 ft.; Passive Perception 6\nLanguages Understands the languages you know\nActions\nSlam. Melee Attack Roll: ${PS(atk)}, reach 5 ft. Hit: ${[`${q-4}d4 ${pm(3)}`,`${q-3}d6 ${pm(3+m)}`,`${q-3}d12 ${pm(3+m)}`][i]} Force damage.`}}},
 {n:'Otherworldly Steed',s:'Find Steed',l:2,t:'Celestial Fey Fiend',vl:'Kind',v:['Celestial','Fey','Fiend'],b:({q,atk,dc,va})=>({m:`Large ${va}, Neutral`,ac:10+q,hp:5+10*q,sp:'60 ft.'+(q>3?', Fly 60 ft.':''),ini:'+1 (11)',
  x:`STR 18 +4 +4\nDEX 12 +1 +1\nCON 14 +2 +2\nINT 6 -2 -2\nWIS 12 +1 +1\nCHA 8 -1 -1\nSenses Passive Perception 11\nLanguages Telepathy 1 mile (works only with you)\nTraits\nLife Bond. When you regain Hit Points from a level 1+ spell, the steed regains the same number of Hit Points if you're within 5 feet of it.\nActions\nOtherworldly Slam. Melee Attack Roll: ${PS(atk)}, reach 5 ft. Hit: 1d8 + ${q} ${{Celestial:'Radiant',Fey:'Psychic',Fiend:'Necrotic'}[va]} damage.\nBonus Actions\n`+{Fiend:`Fell Glare (Recharges after a Long Rest). Wisdom Saving Throw: DC ${dc}, one creature within 60 feet the steed can see. Failure: The target has the Frightened condition until the end of your next turn.`,Fey:'Fey Step (Recharges after a Long Rest). The steed teleports, along with its rider, to an unoccupied space of your choice up to 60 feet away from itself.',Celestial:`Healing Touch (Recharges after a Long Rest). One creature within 5 feet of the steed regains a number of Hit Points equal to 2d8 + ${q}.`}[va]})},
 {n:'Giant Insect',s:'Giant Insect',l:4,con:1,t:'Beast',vl:'Kind',v:['Centipede','Spider','Wasp'],b:({q,atk,dc,va})=>({nm:'Giant '+va,m:'Large Beast, Unaligned',ac:11+q,hp:30+10*(q-4),sp:'40 ft., Climb 40 ft.'+(va==='Wasp'?', Fly 40 ft.':''),ini:'+1 (11)',
  x:`STR 17 +3 +3\nDEX 13 +1 +1\nCON 15 +2 +2\nINT 4 -3 -3\nWIS 14 +2 +2\nCHA 3 -4 -4\nSenses Darkvision 60 ft.; Passive Perception 12\nLanguages Understands the languages you know\nTraits\nSpider Climb. The insect can climb difficult surfaces, including along ceilings, without needing to make an ability check.\nActions\nMultiattack. The insect makes ${q>>1} attacks.\nPoison Jab. Melee Attack Roll: ${PS(atk)}, reach 10 ft. Hit: 1d6 + ${3+q} Piercing damage plus 1d4 Poison damage.`+(va==='Spider'?`\nWeb Bolt. Ranged Attack Roll: ${PS(atk)}, range 60 ft. Hit: 1d10 + ${3+q} Bludgeoning damage, and the target's Speed is reduced to 0 until the start of the insect's next turn.`:'')+(va==='Centipede'?`\nBonus Actions\nVenomous Spew. Constitution Saving Throw: DC ${dc}, one creature the insect can see within 10 feet. Failure: The target has the Poisoned condition until the start of the insect's next turn.`:'')})},
 {n:'Draconic Spirit',s:'Summon Dragon',l:5,con:1,t:'Dragon',b:({q,atk,dc})=>({m:'Large Dragon, Neutral',ac:14+q,hp:50+10*(q-5),sp:'30 ft., Fly 60 ft., Swim 30 ft.',ini:'+2 (12)',
  x:`STR 19 +4 +4\nDEX 14 +2 +2\nCON 17 +3 +3\nINT 10 +0 +0\nWIS 14 +2 +2\nCHA 14 +2 +2\nResistances Acid, Cold, Fire, Lightning, Poison\nImmunities Charmed, Frightened, Poisoned\nSenses Blindsight 30 ft., Darkvision 60 ft.; Passive Perception 12\nLanguages Draconic, understands the languages you know\nTraits\nShared Resistances. When you summon the spirit, choose one of its Resistances. You have Resistance to the chosen damage type until the spell ends.\nActions\nMultiattack. The spirit makes ${q>>1} Rend attacks, and it uses Breath Weapon.\nRend. Melee Attack Roll: ${PS(atk)}, reach 10 feet. Hit: 1d6 + ${4+q} Piercing damage.\nBreath Weapon. Dexterity Saving Throw: DC ${dc}, each creature in a 30-foot Cone. Failure: 2d6 damage of a type this spirit has Resistance to (your choice when you cast the spell). Success: Half damage.`})}];
const pm=n=>n<0?'- '+-n:'+ '+n;
// The free rules have this one as a horse that is faster.
PALS.push({n:'Phantom Steed',s:'Phantom Steed',l:3,t:'Beast',b:()=>{const b=BEASTS.find(b=>b[0]==='Riding Horse');return{m:'Large Beast, Unaligned',ac:b?b[2]:11,ini:b?b[3]:'',hp:b?b[4]:13,sp:'100 ft.',x:b?b[7]:''}}});
// A stat block that came with a spell of the player's own. It is kept as it was printed, with words such as "the spell's level", and worked out when it is needed.
const SBSIZE=/^(?:tiny|small|medium|large|huge|gargantuan)\b/i,SBCUT=/[;,]\s*(?![^()]*\))/;
function sbRead(t){const L=String(t||'').replace(/[’‘]/g,"'").split('\n').map(x=>x.trim()).filter(Boolean),o={n:L.shift()||'',m:'',ac:'',hp:'',sp:'',ini:'',x:''},X=[];let m;
 for(const l of L)if(!o.m&&!X.length&&SBSIZE.test(l))o.m=l;else if(!o.ac&&(m=/^(?:AC|Armor Class)\b\W*(.+)$/i.exec(l)))o.ac=m[1];else if(!o.hp&&(m=/^(?:HP|Hit Points)\b\W*(.+)$/.exec(l)))o.hp=m[1];else if(!o.sp&&(m=/^Speed\b\W*(.+)$/i.exec(l)))o.sp=m[1];else if(!o.ini&&(m=/^Initiative\b\W*?([+−-]?\d.*)$/i.exec(l)))o.ini=m[1];else X.push(l);
 o.x=X.join('\n');return o.n&&/\d/.test(o.hp)?o:null}
// The forms to choose from: whatever the block marks as "(Fey Only)", and what the spell itself says to choose.
const onlyIn=t=>t.split(';').pop().split(/,|\band\b|\bor\b/).map(x=>x.trim()).filter(x=>/^[A-Z][A-Za-z' -]{2,30}$/.test(x)&&!/^Recharge/.test(x));
function sbForms(t,say=''){const F=[],add=x=>{if(!F.some(y=>y.toLowerCase()===x.toLowerCase()))F.push(x)};
 const m=/\bchoose(?: [a-z' ]+:?)? ((?:[A-Z]\w*(?: [A-Z]\w*)*(?:, or |, | or )){1,6}[A-Z]\w*(?: [A-Z]\w*)*)/.exec(String(say).replace(/<[^>]*>/g,' '));if(m)m[1].split(/, or |, | or /).forEach(add);
 const G=[...String(t).matchAll(/\(([^()]*?)\s+only\b[^()]*\)/gi)].flatMap(m=>onlyIn(m[1]));if(!G.every(x=>F.some(y=>y.toLowerCase()===x.toLowerCase())))F.length=0;G.forEach(add);return F.length>1?F:[]}
// Words that stand for the player's own numbers: lv is the level in the class it belongs to (or in all), pb the Proficiency Bonus, ab the ability modifiers.
const SBN={two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10},SBLV="your (?:[A-Z][a-z]+ )?level\\b(?! (?:spell|slot))";
function sbOwn(t,{lv,pb,ab}){const A='Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma',val=w=>/^prof/i.test(w)?pb:ab?.[w[0].toUpperCase()+w.slice(1).toLowerCase()],P='(Proficiency Bonus|(?:'+A+') modifier)';
 if(lv)t=t.replace(new RegExp('\\b(two|three|four|five|six|seven|eight|nine|ten|\\d+) times '+SBLV,'gi'),(m,n)=>(SBN[n.toLowerCase()]||+n)*lv).replace(new RegExp('\\bhalf '+SBLV+'(?: \\(round(?:ed)? down\\))?','gi'),lv>>1).replace(new RegExp('^((?:HP|AC)\\b.*?)'+SBLV,'gim'),(m,a)=>a+lv);
 // "1d8 + 2 plus your Wisdom modifier" becomes one sum.
 return t.replace(new RegExp('([+-]?(?:\\d+d\\d+|\\d+)(?:\\s*\\+\\s*(?:\\d+d\\d+|\\d+))*)\\s*(?:\\+|plus)\\s*your '+P,'gi'),(m,a,w)=>{const v=val(w.replace(/ modifier$/i,''));if(v===undefined)return m;const s=/^[+-]/.test(a),L=a.split('+').map(x=>x.trim()).filter(Boolean),D=L.filter(x=>/d/.test(x)),n=L.filter(x=>!/d/.test(x)).reduce((x,y)=>x+ +y,0)+v;return s?(n<0?'-'+-n:'+'+n):D.length?D.join(' + ')+(n>0?' + '+n:n<0?' - '+-n:''):String(n)})
  .replace(new RegExp('(^|[^+\\w] ?)your Proficiency Bonus \\+ (\\d+)(?= to hit)','gi'),(m,a,n)=>pb?a+'+'+(pb+ +n):m).replace(new RegExp('^((?:HP|AC)\\b.*?)your '+P,'gim'),(m,a,w)=>a+(val(w.replace(/ modifier$/i,''))??'your '+w))}
// What a block needs to be worked out: the spell's level, or the player's own numbers.
const sbSpell=t=>/spell'?s level|level of the spell|spell (?:slot )?level/i.test(t),sbMine=t=>new RegExp(SBLV,'i').test(t)||/your (?:Proficiency Bonus|\w+ modifier|spell attack modifier|spell save DC)/i.test(t);
// One form at one level, with the caster's own numbers in it.
function sbAt(t,F,{q,atk,dc,l=1,va,...me}){const o=sbRead(sbOwn(String(t).replace(/[’‘]/g,"'").replace(/\s*\([^()]*Hit Dice[^()]*\)/gi,''),me).replace(/the level of the spell/gi,"the spell's level")),ONLY=/\s*\(([^()]*?)\s+only\)/i,has=w=>onlyIn(w).some(x=>x.toLowerCase()===String(va).toLowerCase());
 const one=x=>{const m=ONLY.exec(x);if(!m||!onlyIn(m[1]).length)return x;if(!has(m[1]))return null;const r=m[1].includes(';')?m[1].split(';').slice(0,-1).join(';').trim():'';return x.replace(ONLY,r?` (${r})`:'')};
 const num=x=>{x=x.replace(/(\d+)\s*\(([^()]*?)\s+only\)/gi,(m,n,w)=>has(w)||!onlyIn(w).length?n:'').replace(/\((?![^)]*spell)[^)]*\)/g,'').replace(/(\d+) (?:for each|per) (?:spell )?(?:slot )?level(?: above (\d+))?/gi,(m,n,a)=>n*Math.max(0,q-(a||0))).replace(/(?:the )?spell'?s level/gi,q);return(x.match(/-?\d+/g)||[]).reduce((a,b)=>a+ +b,0)};
 const sum=x=>x.replace(/((?:\d+d\d+|\d+)(?:\s*\+\s*\d+)*)\s*(?:\+|plus)\s*the spell'?s level/gi,(m,a)=>{const P=a.split('+').map(y=>y.trim()),D=P.filter(y=>/d/.test(y)),n=P.filter(y=>!/d/.test(y)).reduce((a,b)=>a+ +b,0)+q;return[...D,n].join(' + ')})
  .replace(/Bonus equals your spell attack modifier/gi,PS(atk)).replace(/\+?\s*your spell attack modifier/gi,' '+PS(atk)).replace(/saving throw against your spell save DC/gi,'saving throw against DC '+dc).replace(/(?:DC equals |DC |equal to )?your spell save DC/gi,'DC '+dc)
  .replace(/a number of ((?:[\w'-]+ ){0,4}\w+?)s equal to half (?:this|the) spell'?s level(?: \(round(?:ed)? down\))?/gi,(m,w)=>{const n=Math.max(1,q>>1);return`${n} ${w}${n>1?'s':''}`}).replace(/half (?:this|the) spell'?s level(?: \(round(?:ed)? down\))?/gi,q>>1).replace(/(?:this|the) spell'?s level/gi,q);
 // "Cold (Water only) or Fire (Ember only) damage": the word for this form.
 const word=x=>x.replace(/[A-Z]\w+ \([^()]+ only\)(?:(?:, or |, | or )[A-Z]\w+ \([^()]+ only\))+/gi,m=>{const L=[...m.matchAll(/([A-Z]\w+) \(([^()]+) only\)/gi)];return(L.find(y=>has(y[2]))||[0,m])[1]});
 const X=[];for(let x of o.x.split('\n')){if(PROW.test(x)){const m=PROW.exec(x),P=m[2].split(/;\s*(?![^()]*\))/).flatMap(y=>(y.match(/\bonly\)/gi)||[]).length===1&&/ and [^,]*\bonly\)$/i.test(y)?[y]:y.split(SBCUT)).map(one).filter(Boolean);if(P.length)X.push(m[1]+' '+(ONLY.test(x)?P.join(', '):m[2]));continue}
  const e=palEntry(x);if(e){const k=ONLY.exec(e.n);if(k&&onlyIn(k[1]).length){if(!has(k[1]))continue;const r=(/\(([^()]*?)[;,]?\s*[^();,]*only\)/i.exec(e.n)||[])[1]||'';x=e.n.replace(ONLY,r.trim()?` (${r.trim()})`:'')+'. '+e.x}else if(F.some(f=>f===e.n)&&e.n!==va)continue}
  X.push(sum(va?word(x):x))}
 const S=X.filter((x,i)=>!PSEC.test(x)||X[i+1]&&!PSEC.test(X[i+1]));
 return{n:o.n,m:o.m,ac:num(o.ac)||10,hp:num(o.hp)||1,hd:(/^\d+ \((\d+d\d+[^()]*)\)$/.exec(o.hp)||[])[1]||'',sp:o.sp.split(SBCUT).map(one).filter(Boolean).join(', '),ini:o.ini,x:S.join('\n'),...(va?{k:va}:{})}}
// A backup is a file, so everything in it is checked.
function cleanPals(L){const T=(v,n)=>typeof v==='string'?v.slice(0,n):'',N=(v,a,b,z)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.max(a,Math.min(b,Math.trunc(+v))):z,C=COND.map(x=>x[0]);
 return(Array.isArray(L)?L:[]).slice(0,60).filter(p=>p&&typeof p.n==='string'&&p.n).map((p,i)=>{const hp=N(p.hp,1,9999,1);return{id:i+1,n:T(p.n,60),k:T(p.k,60),m:T(p.m,120),ac:N(p.ac,0,99,10),hp,hd:T(p.hd,40),sp:T(p.sp,200),ini:T(p.ini,40),x:T(p.x,30000),...(typeof p.s==='string'&&p.s?{s:T(p.s,200),...(p.w?{w:1}:{})}:{}),...(typeof p.it==='string'&&p.it?{it:T(p.it,200)}:{}),...(p.by&&typeof p.by.n==='string'&&p.by.n?{by:{n:T(p.by.n,60),...(typeof p.by.va==='string'?{va:T(p.by.va,60)}:{})}}:{}),
  M:(Array.isArray(p.M)&&p.M.length?p.M:[{}]).slice(0,30).map(o=>({h:N(o?.h,0,hp,hp),c:(Array.isArray(o?.c)?o.c:[]).filter(x=>C.includes(x)),u:Object.fromEntries(Object.entries(o?.u&&typeof o.u==='object'?o.u:{}).slice(0,40).map(([k,n])=>[T(k,100),N(n,0,20,0)]))}))}})}
if(typeof module!=='undefined')module.exports={palRead,palUses,palEntry,sbRead,sbForms,sbAt,sbOwn,sbSpell,sbMine};
