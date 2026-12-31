// Companions: pets and summons. The stat block is plain text, so one from the SRD, a picture or typing is all read the same way.
let BEASTS=[];
const PSEC=/^(traits|actions|bonus actions|reactions|legendary actions)\s*:?$/i,PROW=/^(Skills|Vulnerabilities|Resistances|Immunities|Gear|Senses|Languages|CR|Challenge)\b:?\s+(.+)$/,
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
// A backup is a file, so everything in it is checked.
function cleanPals(L){const T=(v,n)=>typeof v==='string'?v.slice(0,n):'',N=(v,a,b,z)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.max(a,Math.min(b,Math.trunc(+v))):z,C=COND.map(x=>x[0]);
 return(Array.isArray(L)?L:[]).slice(0,60).filter(p=>p&&typeof p.n==='string'&&p.n).map((p,i)=>{const hp=N(p.hp,1,9999,1);return{id:i+1,n:T(p.n,60),k:T(p.k,60),m:T(p.m,120),ac:N(p.ac,0,99,10),hp,hd:T(p.hd,40),sp:T(p.sp,200),ini:T(p.ini,40),x:T(p.x,30000),...(typeof p.s==='string'&&p.s?{s:T(p.s,200),...(p.w?{w:1}:{})}:{}),
  M:(Array.isArray(p.M)&&p.M.length?p.M:[{}]).slice(0,30).map(o=>({h:N(o?.h,0,hp,hp),c:(Array.isArray(o?.c)?o.c:[]).filter(x=>C.includes(x)),u:Object.fromEntries(Object.entries(o?.u&&typeof o.u==='object'?o.u:{}).slice(0,40).map(([k,n])=>[T(k,100),N(n,0,20,0)]))}))}})}
if(typeof module!=='undefined')module.exports={palRead,palUses,palEntry};
