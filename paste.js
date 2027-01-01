// Turns the copied text of one spell into the fields of the spell form. Nothing leaves the page.
const LABELS='Level|Casting Time|Range/Area|Range|Components|Component|Duration|School|Attack/Save|Damage/Effect';
const SCHOOLS='Abjuration|Conjuration|Divination|Enchantment|Evocation|Illusion|Necromancy|Transmutation';
const HIGHER=/(?:Using a Higher-Level Spell Slot|At Higher Levels|Cantrip Upgrade)\s*[.:]*\s*/i;
const WORDS={one:1,a:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12};
const upper=t=>t.replace(/(^|\s)([a-z])/g,(m,a,b)=>a+b.toUpperCase());
// "20-footwide" and "20- foot" are slips of the page or of the reader.
const footed=t=>String(t||'').replace(/(\d+)-\s+foot\b/g,'$1-foot').replace(/(\d+-foot)(?=(?:long|high|wide|tall|deep|thick)\b)/g,'$1-');
// Some books end a spell with a remark by a character, and the name under it. It is not part of the rules.
function unquote(P){const a=P.at(-1),b=P.at(-2);return P.length>2&&/^[-~]?\s*[A-Z][\w'.-]+(?: [A-Z][\w'.-]+){0,3}$/.test(a)&&/^(?:\W|I\b)|\b(?:I'm|I've|I|my|me)\b/.test(b)&&!/\b(?:spell slot|saving throw|damage|Hit Points?)\b/i.test(b)?P.slice(0,-2):P}
const GROWS=/^(?:this|the) (?:spell|cantrip)(?:'s)?\b.*\b(?:5th level|level 5|levels 5)\b/i;
const TRIGGER=/^\s*\*?\s?-?\s?(which you take [^\n<]+?)\.?\s*$/;
// A table copied from a web page has tabs between its cells.
const tabbed=t=>String(t||'').replace(/(?:^[^\t\n]{0,80}(?:\t[^\t\n]+)+(?:\n|$)){3,}/gm,m=>m.replace(/ *\t */g,' | '));
function readSpell(raw){
 const note=[],F={};
 let t=tabbed(raw.replace(/\r/g,'')).replace(/[’‘]/g,"'").replace(/[\u00a0\t]/g,' ').replace(/[−–]/g,'-').replace(/[*_]{2,}/g,'');
 t=t.replace(new RegExp('([^\\n])\\s+(?=(?:Casting Time|Range|Components?|Duration):)','g'),'$1\n');
 const L=t.split('\n').map(x=>x.replace(/^#+\s*/,'').trim()),lab=new RegExp('^('+LABELS+')\\s*:?\\s*(.*)$','i');
 const ord=/^(\d)(?:st|nd|rd|th)?$|^cantrip$/i;
 let last=-1,first=-1;
 // "Level 3 Conjuration (Warlock)" or "Evocation Cantrip (Wizard)"
 L.forEach((x,i)=>{const m=new RegExp('^Level (\\d)[ -]+('+SCHOOLS+')(?:\\s*\\(([^)]*)\\))?','i').exec(x)||new RegExp('^(\\d)(?:st|nd|rd|th)[ -]level ('+SCHOOLS+')(?:\\s*\\(([^)]*)\\))?','i').exec(x),c=new RegExp('^('+SCHOOLS+') Cantrip(?:\\s*\\(([^)]*)\\))?','i').exec(x);
  if(F.level===undefined&&(m||c)){F.level=m?+m[1]:0;F.school=m?m[2]:c[1];F.classes=(m?m[3]:c[2])||'';if(/ritual/i.test(F.classes))F.rit=1;last=Math.max(last,i);if(first<0)first=i}});
 for(let i=0;i<L.length;i++){const m=lab.exec(L[i]);if(!m)continue;const k=m[1].toLowerCase().replace('/area','').replace(/^component$/,'components');
  if(k in F&&k!=='level')continue;
  let v=m[2],at=i;
  if(k==='level'&&(F.level!==undefined||v&&!ord.test(v)))continue;
  // A label run into a sentence is spell text, not a heading.
  if(v&&!L[i].slice(m[1].length).trim().startsWith(':')&&k!=='level')continue;
  if(!v){at=i+1;while(at<L.length&&!L[at])at++;if(at>=L.length||lab.test(L[at])&&!lab.exec(L[at])[2])continue;v=L[at];
   // The concentration mark can sit on a line of its own.
   if(k==='duration'&&/^(c|concentration)$/i.test(v)){let n=at+1;while(n<L.length&&!L[n])n++;v='Concentration, up to '+(L[n]||'').toLowerCase();at=n}}
  if(k==='level'){if(!ord.test(v))continue;F.level=parseInt(v)||0}else F[k]=v;
  if(first<0)first=i;last=Math.max(last,at);i=at}
 if(last<0)return{err:'This does not look like a spell. Copy from the name down to the end of the description.'};
 const nameOk=x=>x&&!ord.test(x)&&!lab.test(x)&&!/^(concentration|ritual|c|r|legacy)$/i.test(x)&&/[a-z]/i.test(x)&&x.length<60;
 const name=(L.slice(0,first).find(nameOk)||'').replace(/\s*\(?(legacy)\)?$/i,'').trim();
 // The description runs until the page furniture.
 let body=L.slice(last+1);const end=body.findIndex(x=>/^(view details( page)?|tags:?|available for:?|spell tags:?|spell lists?\.?|source:?|(player's handbook|basic rules|free rules)\b.*)$/i.test(x)||/^(tags|available for|spell tags):/i.test(x));
 const tail=body.slice(end<0?body.length:end).join(' ');if(end>=0)body=body.slice(0,end);
 let mat='';body=body.filter(x=>{const m=/^\*\s*-?\s*\((.+)\)$/.exec(x),w=TRIGGER.exec(x);if(m)mat=m[1];if(w&&/^\W*(?:1 )?reaction/i.test(F['casting time']||''))F.trig=w[1];return!m&&!F.trig||!m&&!w});body=unquote(body.filter(x=>x)).map(footed);
 const parts=body.join('\n').split(HIGHER);let text=parts[0].trim(),up=parts.slice(1).join(' ').trim();
 // Older books end a cantrip with its growth, without a heading.
 if(!F.level&&!up){const P=text.split(/\n+/);if(P.length>1&&GROWS.test(P.at(-1))){up=P.pop();text=P.join('\n')}}
 const clean=v=>(v||'').replace(/\s*\*+/g,'').trim(),flat=text.replace(/\n+/g,' '),hi=up.replace(/\n+/g,' ');
 const l=F.level;if(l===undefined)note.push('The level was not found.');
 let k=clean(F.components);if(mat){if(k&&!/M\b/.test(k))k+=', M';if(/M$/.test(k))k+=` (${mat})`}
 let d=clean(F.duration);const con=/concentration/i.test(d);if(con&&!/up to/i.test(d))d='Concentration, up to '+d.replace(/concentration,?\s*/i,'').toLowerCase();
 if(d&&!con&&!/instant/i.test(d)&&F.school&&'attack/save'in F)note.push('Check Concentration: a copy from a web page can lose its symbol.');
 const ct=clean(F['casting time']),rit=F.rit||/ritual/i.test(ct)?1:0;
 const known=Object.keys(CLASSES).filter(c=>CLASSES[c].prep),where=(F.classes||'')+' '+tail,c=known.filter(x=>new RegExp('\\b'+x+'\\b','i').test(where));
 if(!c.length)note.push('No class was found, so pick who can use it.');
 const AB={strength:'STR',dexterity:'DEX',constitution:'CON',intelligence:'INT',wisdom:'WIS',charisma:'CHA'};
 const sv=/\b(STR|DEX|CON|INT|WIS|CHA)\b/i.exec(F['attack/save']||''),st=/\b(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw\b/i.exec(flat),at=/\b(ranged|melee) spell attack/i.exec(flat)||/\b(ranged|melee)\b/i.exec(F['attack/save']||'');
 const a=[at?upper(at[1].toLowerCase())+' attack':'',sv?sv[1].toUpperCase()+' save':st&&!/^\W*none\b/i.test(F['attack/save']||'')?AB[st[1].toLowerCase()]+' save':''].filter(Boolean).join(' / ');
 const rows=l===0?cantripRows(flat,hi):l?upcastRows(flat,hi,l):[];
 if(up&&!rows.length)note.push('The higher-level text was kept, but no figures could be worked out from it.');
 if(l===0&&up&&rows.length&&!rows[0][2])note.push('Its figures at levels 5, 11 and 17 were not found. Add them if the dice change.');
 if(rows.pair)note.push('Two rolls of this cantrip grow. The figures show the one it has from level 1, and the text has the other.');
 if(rows.guess)note.push('Check the upcast figures: this spell has more than one roll that grows.');
 if(!text)note.push('No description was found.');
 return{note,tail:where,draft:{n:name,l:l??1,c,t:clean(ct.replace(/\s*(or|\()?\s*ritual\)?/i,'').replace(/^1 (?=(bonus )?action|reaction)/i,''))+(F.trig&&!/,/.test(ct)?', '+F.trig:''),r:clean(F.range),d,k,con:con?1:0,rit,a,s:upper((F.school||'').toLowerCase()),rows:[...rows],x:text,up}}}
// A whole list of spells, copied from a web page. Each row has "School \u2022 V, S, M" under the name, the level above it, and a few facts after it.
function readList(raw){
 const MARK=new RegExp('\\b('+SCHOOLS+')[ ]*\\n?[ ]*[\u2022\u00b7\u2219\u25cf][ ]*\\n?[ ]*([VSM](?:,[ ]*[VSM])*)(?![A-Za-z])','gi'),ORDS=/^(?:cantrip|[1-9](?:st|nd|rd|th))\b/i;
 const L=String(raw||'').replace(/\r/g,'').replace(/[\u2019\u2018]/g,"'").replace(/[\u00a0\t]/g,m=>m==='\t'?'\n':' ').replace(MARK,(m,s,k)=>`\n\u00a7${s}|${k}\n`).split('\n').map(x=>x.trim()).filter(Boolean),O=[];
 const flag=/^(?:concentration|ritual|legacy|learn more|this doesn't reflect.*|c|r|[+\u2212-]|image.*|view details.*)$/i,lvOf=x=>/^c/i.test(x)?0:parseInt(x);let head=null,from=0;
 L.forEach((x,i)=>{const h=/^(?:(cantrips?)|(?:level ([1-9]))|([1-9])(?:st|nd|rd|th)[ -]level)(?: spells?)?$/i.exec(x);if(h)head=h[1]?0:+(h[2]||h[3]);
  if(x[0]!=='\u00a7')return;const[s,k]=x.slice(1).split('|'),F={};let n='',l=null;
  for(let j=i-1;j>=from&&j>i-10;j--){let y=L[j];if(!n){F.con||=/\bconcentration$/i.test(y);F.rit||=/\britual$/i.test(y);F.old||=/\blegacy$|^this doesn't/i.test(y);if(flag.test(y))continue;
    for(let p;p!==y;)p=y,y=y.replace(/\s+(?:concentration|ritual|legacy)$/i,'');const a=ORDS.exec(y);if(a&&y.length>a[0].length+2){l=lvOf(a[0]);y=y.slice(a[0].length).trim()}if(!/[a-z]{2}/i.test(y)||y.length>60||ORDS.test(y))break;n=y;if(l!==null)break;continue}
   if(ORDS.test(y)&&y.length<8){l=lvOf(y);break}if(!flag.test(y))break}
  from=i+1;l??=head;if(!n||l===null)return;
  const A=[];for(let j=i+1;j<L.length&&j<i+9&&L[j][0]!=='\u00a7'&&!(ORDS.test(L[j])&&L[j].length<8);j++)A.push(L[j]);
  const T=/^(?:\d+ )?(?:(?:bonus )?action|reaction|minutes?|hours?)\b/i,t=A.findIndex(y=>T.test(y)),d=t<0?'':A[t+1]||'',r=t<0?'':A[t+2]||'',at=A.slice(t+3).find(y=>/^(?:melee|ranged)$|^(?:str|dex|con|int|wis|cha)\b/i.test(y))||'',g=/^(.*?)\s*\((\d+)\s*(ft|miles?)/.exec(r);
  O.push({n,l,s:upper(s.toLowerCase()),k:k.match(/[VSM]/gi).join(', ').toUpperCase(),t:t<0?'':A[t].replace(/^1 (?=(?:bonus )?action|reaction)/i,''),d:F.con&&d?'Concentration, up to '+d:d,r:g?`${g[1]} (${g[2]} ${g[3]==='ft'?'ft.':g[3]} area)`:r,a:/^[mr]/i.test(at)&&!/^(?:str|dex|con|int|wis|cha)/i.test(at)?upper(at.toLowerCase())+' attack':at?at.slice(0,3).toUpperCase()+' save':'',con:F.con?1:0,rit:F.rit?1:0,...(F.old?{old:1}:{})})});
 // A spell that stands there twice, in its old and its new version, is one spell: the new one.
 const B=new Map();for(const o of O){const k=o.n.toLowerCase().replace(/[^a-z0-9]/g,''),w=B.get(k);if(!w||w.old&&!o.old)B.set(k,o)}
 return[...B.values()].map(({old,...o})=>o)}
// Every dice roll in the description, with what it is for.
// Older texts write damage types and hit points in small letters.
const caps=t=>t.replace(/\b(acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder)(?=(?:,? (?:or|and) \w+)? damage\b)/g,x=>upper(x)).replace(/\b(temporary )?hit points\b/g,x=>upper(x));
function rolls(t){const out=[];t=caps(t);
 for(const m of t.matchAll(/(\d+d\d+)(\s*\+\s*\d+)?(?:\s+(?:extra\s+)?([A-Z][a-z]+(?:,? (?:or|and) [A-Z][a-z]+)?))?\s+(damage|Temporary Hit Points|Hit Points)/g))out.push({i:m.index,b:m[1]+(m[2]||'').replace(/\s*\+\s*/,' + '),lab:m[3]&&m[4]==='damage'?m[3]:m[4]==='damage'?'Damage':m[3]==='Temporary'?'Temporary Hit Points':m[4]});
 for(const m of t.matchAll(/([A-Z][a-z]+)? ?(damage|Hit Points) equal to (\d+d\d+)( plus your spellcasting ability modifier)?/g))out.push({i:m.index,b:m[3]+(m[4]?' + mod':''),lab:m[2]==='damage'?m[1]||'Damage':/Temporary/.test(m[1]||'')?'Temporary Hit Points':'Healing'});
 // In the order of the text: the first is the spell's own damage, which is the one that grows.
 out.sort((a,b)=>a.i-b.i);const seen=new Set();return out.filter(r=>{const k=r.b+r.lab;return!seen.has(k)&&seen.add(k)})}
function upcastRows(t,h,l){t=caps(t);h=caps(h);
 const rs=rolls(t);let m,out=[];
 if(m=/increases? by (\d+d\d+) for (?:each|every) (?:spell )?slot level above/i.exec(h)){const before=h.slice(0,m.index);
  if(/ or /i.test(before)&&/your choice/i.test(before))out=[...rs.map(r=>[r.lab,r.b,'']),['Extra dice, your choice','',m[1]]];
  else{const all=/\b(both|all|each|and)\b/i.test(before),named=rs.filter(r=>r.lab!=='Damage'&&new RegExp('\\b'+r.lab.split(' ')[0]+'\\b','i').test(before));
   const every=/\b(both|all)\b/i.test(before)||/healing and damage|damage and healing/i.test(before);
   const hit=every?rs:named.length?named:/healing|hit points/i.test(before)&&rs.some(r=>/Healing|Hit Points/.test(r.lab))?rs.filter(r=>/Healing|Hit Points/.test(r.lab)):all?rs:rs.slice(0,1);
   out=rs.map(r=>[r.lab,r.b,hit.includes(r)?m[1]:'']);if(!rs.length)out=[['Extra dice','',m[1]]];out.guess=rs.length>1&&!all&&!named.length||(h.match(/\d+d\d+/g)||[]).length>1}}
 else if(m=/increases? by (\d+) (?:feet )?for (?:each|every) (?:spell )?slot level above/i.exec(h)){
  for(const x of t.matchAll(/\b(\d+) (Temporary Hit Points|Hit Points|(?:[A-Z][a-z]+ )?damage)/g))if(new RegExp(x[2].split(' ')[0],'i').test(h)&&!out.some(o=>o[0]===upper(x[2])))out.push([upper(x[2]),x[1],m[1]])}
 else if(m=/(?:target|affect|choose) (?:up to )?(\w+) additional \w+ for (?:each|every) (?:spell )?slot level above/i.exec(h)){const n=/up to (\w+) (?:\w+ )?(?:creatures|targets|humanoids|beasts)/i.exec(t)||/\b(?:choose|target) up to (two|three|four|five|six|seven|eight|nine|ten)\b/i.exec(t);out=[['Targets',String(n&&WORDS[n[1].toLowerCase()]||1),String(WORDS[m[1].toLowerCase()]||1)]]}
 // Two amounts that grow side by side in one sentence, each by its own step.
 else if(/^for (?:each|every) (?:spell )?slot level above/i.test(h)){for(const g of h.matchAll(/increases? by (\d+)(d\d+)?/gi)){if(g[2]){const r=rs.find(r=>r.b.includes(g[2])&&!out.some(o=>o[0]===r.lab));if(r)out.push([r.lab,r.b,g[1]+g[2]])}else if(m=/\b(\d+) (Temporary Hit Points|Hit Points)/.exec(t))out.push([m[2],m[1],g[1]])}}
 // More uses, not bigger dice.
 else if(rs.length&&(!h||/\bone additional time\b/i.test(h)&&!/\d+d\d+/.test(h)))out=rs.map(r=>[r.lab,r.b,'']);
 else if(!h&&(m=/\b(\d+) (Temporary Hit Points)/.exec(t)))out=[[m[2],m[1],'']];
 const g=out.guess;out=out.slice(0,3);out.guess=g;return out}
// Some cantrips have two dice that grow side by side: "levels 5 (2d8 or 2d12)".
function cantripRows(t,h){const m=/5(?:th level)?,? \(([^(),]+)\),? 11(?:th level)?,? \(([^(),]+)\),? and 17(?:th level)?,? \(([^(),]+)\)/i.exec(h),R=rolls(t),r=R[0],both=!m&&/5th level[^]*?increases to (\d+d\d+)[^]*?11th level \(\w+ and (\d+d\d+)\)[^]*?17th level \(\w+ and (\d+d\d+)\)/i.exec(h),two=m&&/^\w+ or (\d+)(d\d+)$/.exec(m[1].trim()),o=two&&R.find(x=>x!==r&&x.b==='1'+two[2]);
 // Two rolls that grow, where only the second is there from the start.
 if(r&&both)return Object.assign([[r.lab,r.b,both.slice(1).join(', ')]],{pair:1});
 return r?[[r.lab,o?r.b+' or '+o.b:r.b,m?m.slice(1).map(x=>x.trim()).join(', '):'']]:[]}
if(typeof module!=='undefined')module.exports={readSpell,readList,upcastRows,unquote,footed};
