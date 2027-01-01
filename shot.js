// Reads spells from screenshots. The pictures are read on this device and never leave it.
const SHOT=(()=>{
const GRID=[['Level','level'],['Casting Time','castingtime'],['Range/Area','rangearea'],['Components','components'],['Duration','duration'],['School','school'],['Attack/Save','attacksave'],['Damage/Effect','damageeffect']];
const lets=t=>String(t).toLowerCase().replace(/[^a-z0-9]/g,'');
// How many letters differ, given up on early when it is more than max.
function edits(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const q=[i];let lo=i;for(let j=1;j<=b.length;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));lo=Math.min(lo,q[j])}if(lo>max)return max+1;p=q}return p[b.length]}
const alike=(a,b,k=.15)=>{a=lets(a);b=lets(b);const m=Math.floor(Math.max(a.length,b.length)*k);return!!a&&!!b&&edits(a,b,m)<=m};
const labelOf=t=>{const k=lets(t);if(k.length<5)return;const g=GRID.find(([,l])=>edits(k,l,l.length>7?2:1)<=(l.length>7?2:1));return g&&t.replace(/[^A-Za-z]/g,'').replace(/[a-z]/g,'').length>k.length*.7?g[0]:undefined};
const med=a=>a.length?[...a].sort((x,y)=>x-y)[a.length>>1]:0;
// Words with their places on the picture become lines, and lines become phrases where the gap is wide.
function linesOf(words,H){
 const W=words.filter(w=>w.t.trim()&&w.y1-w.y0>4),h=med(W.map(w=>w.y1-w.y0))||20,L=[];
 // The reader sometimes makes one word reach into the line below. Its neighbor on the same line has the right height.
 for(const w of W)if(w.y1-w.y0>h*1.3&&/[A-Za-z]{4}/.test(w.t)){const n=W.find(n=>n!==w&&/[A-Za-z]{3}/.test(n.t)&&Math.abs(n.y0-w.y0)<h*.2&&(w.y1-w.y0)>(n.y1-n.y0)*1.4&&Math.min(Math.abs(n.x0-w.x1),Math.abs(w.x0-n.x1))<h);if(n)w.y1=w.y0+n.y1-n.y0}
 for(const w of W.sort((a,b)=>a.y0+a.y1-b.y0-b.y1)){const c=(w.y0+w.y1)/2,l=L.findLast(l=>Math.abs(l.c-c)<h*.5);if(l){l.w.push(w);l.c=l.w.reduce((s,x)=>s+(x.y0+x.y1)/2,0)/l.w.length}else L.push({c,w:[w]})}
 return L.sort((a,b)=>a.c-b.c).map(l=>{l.w.sort((a,b)=>a.x0-b.x0);l.h=med(l.w.map(w=>w.y1-w.y0));l.x0=l.w[0].x0;l.top=l.c/H;l.p=[];
  for(const w of l.w){const q=l.p.at(-1),e=q?.at(-1);if(e&&w.x0-Math.max(...q.map(x=>x.x1))<h*1.6)q.push(w);else l.p.push([w])}
  l.t=l.p.map(p=>p.map(w=>w.t).join(' ')).join('   ');return l})}
// The clock at the top of the phone and the address bar at the bottom.
const phoneBar=l=>l.top<.07&&/^\W*\d{1,2}[:.]\d\d\b/.test(l.t)||/^\W*(?:www\.)?(?:dndbeyond\.com|D&D ?BEYOND)\W*$/i.test(l.t);
const dice=t=>t.replace(/\bdé(?![A-Za-z])/g,'d6').replace(/\b(\d+d\d+)é/g,'$1').replace(/\b([\dlI|]{1,2})d([\dOoéSslI|]{1,3})(?![A-Za-z])/g,(m,a,b)=>{const f=x=>x.replace(/[lI|]/g,'1').replace(/[Oo]/g,'0').replace(/é/g,'6').replace(/[Ss]/g,'8');const n=f(a),s=f(b);return/^(4|6|8|10|12|20|100)$/.test(s)?n+'d'+s:m});
const DUR=/\b(\d+ ?(?:minute|hour|round|day)s?|instant\w*|until dispelled.*|special)\b.*/i;
// A picked-out field, without the symbols that the reader turns into stray characters.
function field(k,v,gap){v=v.replace(/\s+/g,' ').trim();let m;
 if(k==='Duration'){if(m=DUR.exec(v)){const con=/conc/i.test(v)||m.index>0||gap;return(con?'Concentration, up to ':'')+m[0].replace(/^up to /i,'')}return v}
 // The ritual symbol is a small R on a book, which comes out as a stray letter or an @.
 if(k==='Casting Time')return(m=/^(.*\b(?:action|reaction|minutes?|hours?)\b)[\s([]*(?:[A-Za-z0-9]{1,2}|[@®©&])\W*$/i.exec(v))&&!/ritual/i.test(v)?m[1]+' (Ritual)':v;
 if(k==='Level')return(m=/^\W*\D? ?(st|sl|nd|rd)\b/i.exec(v))?{s:'1st',n:'2nd',r:'3rd'}[m[1][0].toLowerCase()]:(m=/\b(\d)\s?(?:st|nd|rd|th)/i.exec(v))?m[0].replace(' ',''):/cantrip/i.test(v)?'Cantrip':v;
 if(k==='Range/Area'){m=/^\W*(self|touch|sight|unlimited|special|[\d,]+ ?(?:ft|feet|miles?)\.?)/i.exec(v);if(!m)return v;const a=/\(([\d,]+)[ -]?(ft|feet|foot|miles?)/i.exec(v);return m[1]+(a?` (${a[1]} ${/^mile/i.test(a[2])?a[2]:'ft.'} area)`:'')}
 if(k==='Components')v=v.replace(/(^|[\s,.])[§$](?=[\s,.])/g,'$1S');
 if(k==='Components')return(m=/^\W*(?:[^\WVSM]{1,2}\W+)?([VSM](?:[\s,.]*[VSM])*)(?![A-Za-z])(.*)$/.exec(v))?[...new Set(m[1].match(/[VSM]/g))].join(', ')+(/\(.*\)/.exec(m[2])?' '+/\(.*\)/.exec(m[2])[0]:''):/^(?:\W{1,3}|[\\|/\W]*[VvYy]{1,2}[\W%]{0,3}|\\\S{0,3})$/.test(v)?'V':/[VSM]/.test(v)?v:'';
 if(k==='Attack/Save')return(m=/\b(STR|DEX|CON|INT|WIS|CHA)\b.*/i.exec(v))?m[0]:v;
 if(k==='School')return SCHOOLS.split('|').find(x=>v.split(' ').some(w=>alike(w,x)))||v;
 return v}
const INLINE=/^\W*(Casting Time|Range(?:\/Area)?|Components?|Duration|Attack\/Save|School|Level)\s*:\s*(.*)$/i;
const RANK=new RegExp('(?:\\bLevel (\\d)\\b|\\b(\\d) ?(?:st|nd|rd|th)[ -]*Level\\b)','i'),SCH=new RegExp('\\b('+SCHOOLS+')\\b','i');
const rank=t=>{if(t.length>90)return;const s=SCH.exec(t),l=RANK.exec(t);return s&&(l||/\bcantrip\b/i.test(t))?(l?`Level ${l[1]||l[2]} ${s[1]}`:`${s[1]} Cantrip`)+(/\([^)]*\)/.exec(t)?.[0]?' '+/\([^)]*\)/.exec(t)[0]:'')+(/ritual/i.test(t)&&!/\(.*ritual/i.test(t)?' (Ritual)':''):undefined};
// "Available For:" can wrap, which puts the first classes right after "Available".
const END=/^\W*(view details|tags\s*:|available for|available\W*$|available\W+(?:artificer|bard|cleric|druid|monk|paladin|ranger|sorcerer|warlock|wizard)\b|spell tags|player'?s handbook|basic rules|free rules)/i;
// One picture: its spell heading, when it has one, and the lines below it.
function readPage(words,H){
 const L=linesOf(words,H).filter(l=>!phoneBar(l)),F={},used=new Set();let first=L.length,last=-1;
 const mark=i=>{used.add(i);first=Math.min(first,i);last=Math.max(last,i)};
 for(let i=0;i<L.length;i++){const l=L[i],t=l.t.replace(/\s+/g,' ');
  if(END.test(t))break;
  const cols=l.p.map(p=>({k:labelOf(p.map(w=>w.t).join(' ')),x:p[0].x0}));
  if(cols.some(c=>c.k)&&cols.filter(c=>c.k).length>=cols.length/2){const C=cols.filter(c=>c.k);mark(i);let y=l,j=i+1;
   for(;j<L.length;j++){const n=L[j];if(n.p.some(p=>labelOf(p.map(w=>w.t).join(' ')))||n.c-y.c>l.h*(j===i+1?4.5:2.6)||j>i+3)break;
    // A line across the whole width after the first row of values is the start of the description.
    if(j>i+1&&n.p.length===1&&n.p[0].length>5)break;
    for(const w of n.w){const c=C.findLast(c=>w.x0>=c.x-l.h)||C[0];(c.v??=[]).push(w)}mark(j);y=n}
   for(const c of C)if(c.v&&!F[c.k])F[c.k]=field(c.k,c.v.map(w=>w.t).join(' '),c.v[0].x0-c.x>l.h);
   i=j-1;continue}
  const m=INLINE.exec(t);
  if(m){const k=GRID.find(([g])=>g.toLowerCase().startsWith(m[1].toLowerCase().replace(/s$/,'')))[0];let v=m[2],j=i;mark(i);
   while(L[j+1]&&/\([^)]*$/.test(v)&&j<i+4&&!INLINE.test(L[j+1].t))v+=' '+L[++j].t,mark(j);
   F[k]??=field(k,v);i=j;continue}
  const r=rank(t);if(r&&!F.rank){F.rank=r;mark(i)}}
 const head=Object.keys(F).length>1,name=head?nameAt(L,first,F['Damage/Effect']):[];
 return{F,head,name,L:L.filter((l,i)=>head?i>last:true)}}
// What else stands in the row of a list: the range, the kind of attack and the damage or effect, perhaps with a stray letter for its symbol.
const NOTNAME=/^(?:\S{1,2} )?(touch|self|sight|special|unlimited|melee|ranged|round|acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder|healing|buff|debuff|control|utility|summoning|warding|detection|movement|damage|combat|social|deception|communication|exploration|foreknowledge|teleportation|shapechanging|environment|charmed|frightened|temporary hit points)$/i;
// Every phrase above the heading that could be the name, likeliest first.
function nameAt(L,first,eff=''){const out=[];
 L.slice(0,first).forEach((l,i,A)=>{l.p.forEach((p,pi)=>{
   // "Psychic (...)" is the damage in the row of a list, not a name that was cut off.
   if(/\([^A-Za-z)]*(?:\.|…)[^A-Za-z]*$/.test(p.map(q=>q.t).join(' ')))return;
   let w=[...p];const clean=()=>{const x=w.map(q=>q.t),cut=/(?:\.\s?\.|…)\s*\W*$/.test(x.join(' '));while(x.length>1&&!/[A-Za-z]{2}|^[A-Za-z]'/.test(x.at(-1))&&!(cut&&/^[A-Za-z]/.test(x.at(-1))))x.pop();while(x.length>1&&!/[A-Za-z]{2}/.test(x[0]))x.shift();return x.filter(t=>/[A-Za-z0-9&]/.test(t)).join(' ').replace(/[^A-Za-z)]+$/,'').replace(/\s*\(?legacy\)?$/i,'')+(cut?'…':'')};
   let t=clean();const h=med(p.map(q=>q.y1-q.y0));
   // The level stands left of the name in the row of a list, and "Cantrip" there is not a name.
   if(/(?:^|\s)\S*antrip\W*$/i.test(t)||alike(t.split(' ').at(-1),'cantrip',.3))return;
   // A time is no name, but a name can hold the word "minute" or "hour".
   if(!/[A-Za-z]{3}/.test(t)||t.length>60||/[VSM]\W{0,2}, ?[VSM]\b/.test(t)||/^\W*\d|\b(ft|save|attack|action)\b\.?|(?:^\W*(?:\S{1,3} )?|\b(?:\d+|one|to \S{1,3}) )(?:minute|hour)s?\b|\(\W*\)?$|\.\.\.|[,:]\s*$|^\W*(?:d ?& ?d\W*)?beyond\W*…?$/i.test(t)||SCH.test(t)||labelOf(t))return;
   const b=A[i+1],on=b&&pi<2&&b.c-l.c<h*2.6&&!labelOf(b.t)&&SCH.test(b.t)?1:0;out.push({t,h,y:l.c,x:p[0].x0,on});
   const n=A[i+1];if(n&&pi===0&&n.c-l.c<h*2.4&&Math.abs(n.p[0][0].x0-p[0].x0)<h&&Math.abs(med(n.p[0].map(q=>q.y1-q.y0))-h)<h*.3){w=[...p,...n.p[0]];t=clean();if(t.length<60&&!SCH.test(t))out.push({t,h:h*1.01,y:n.c,x:p[0].x0})}})});
 for(let i=out.length;i--;)if(NOTNAME.test(out[i].t)||lets(out[i].t).length<4&&out.some(o=>lets(o.t).length>3&&!NOTNAME.test(o.t)))out.splice(i,1);
 // The effect at the right end of a row can be a word that is also the name of a spell. The name stands left of it.
 for(let i=out.length;i--;){const o=out[i];if((/^(creation|foresight)$/i.test(o.t)||alike(o.t,eff.replace(/^(?:\W|\S{1,2} )+|\(.*/g,'')))&&out.some(n=>n!==o&&n.x<o.x-o.h*3&&Math.abs(n.y-o.y)<o.h*3&&lets(n.t).length>3&&!NOTNAME.test(n.t)))out.splice(i,1)}
 const top=Math.max(0,...out.map(o=>o.h));for(const o of out)if(/…$/.test(o.t))o.on=o.h>top*.82&&lets(o.t).length>4?1:0;return out.sort((a,b)=>(b.on||0)-(a.on||0)||(b.h>top*.82)-(a.h>top*.82)||b.h-a.h>top*.18&&1||b.y-a.y>top&&1||a.x-b.x).map(o=>o.t)}
// Where the second picture carries on from the first: the longest run of lines that both show.
function overlap(A,B){let best=null;for(let i=0;i<A.length;i++)for(let j=0;j<B.length;j++){let n=0,s=0;while(A[i+n]&&B[j+n]&&alike(A[i+n].t,B[j+n].t)){s+=lets(A[i+n].t).length;n++}if(s>=14&&(!best||s>best.s))best={i:i+n,j:j+n,s,n}}return best}
// Three or more lines with the same wide gaps are a table. Each row becomes one line, with " | " between its cells.
function tables(L){for(let i=0;i<L.length-2;i++){const k=L[i].p?.length,R=L[i+1];if(L[i].row||!(k>1)||R.p?.length!==k||END.test(L[i].t))continue;
  const X=R.p.map(p=>p[0].x0),near=(x,c)=>Math.abs(x-X[c])<R.h*1.5,txt=p=>p.map(w=>w.t).join(' ').replace(/\|/g,'I').trim(),rows=[[L[i],L[i].p.map(txt)]],more=[];let j=i+1;
  for(;j<L.length;j++){const l=L[j];if(END.test(l.t))break;if(l.p.length===k&&l.p.every((p,c)=>!c||near(p[0].x0,c)))rows.push([l,l.p.map(txt)]);
   else{const C=l.p.map(p=>X.findIndex((x,c)=>c&&near(p[0].x0,c)));if(l.p.length<k&&j>i+1&&C.every(c=>c>0)){const q=rows.at(-1)[1];l.p.forEach((p,n)=>q[C[n]]+=' '+txt(p));more.push(l)}else break}}
  if(rows.length<3)continue;
  // The die above its numbers can lose its figure, as in "ds" for d8.
  {const N=+rows.at(-1)[1][0];if([4,6,8,10,12,20,100].includes(N)&&/^\d?d\S{1,2}$/i.test(rows[0][1][0])&&rows.length===N+1)rows[0][1][0]='d'+N}
  // A thin 1 in a column of numbers is easily taken for a letter.
  rows.forEach(([l,C],n)=>{if(/^[lI]$/.test(C[0])&&rows[n+1]?.[1][0]==='2')C[0]='1';l.row=dice(C.join(' | '))});for(const l of more)l.row='';if(L[j])L[j].past=1;i=j-1}return L}
function bodyOf(L){tables(L);
 const P=[];let end=L.findIndex(l=>END.test(l.t));if(end<0)end=L.length;const B=L.slice(0,end),step=(l,i)=>l.first?0:l.from?l.c-l.from.c:l.c-B[i-1].c,gaps=B.slice(1).map((l,i)=>l.row===undefined&&!l.past?step(l,i+1):0).filter(g=>g>0),up=[...gaps].sort((a,b)=>a-b),mid=up[Math.floor(up.length*.3)]||0,pitch=up.length&&up.length<8&&up[0]*1.35<mid&&up[0]>med(B.map(l=>l.h))*1.2?up[0]:mid;
 B.forEach((l,i)=>{if(l.row!==undefined){if(l.row)P.push(l.row);return}const dot=/^\s*(?:[«»•◦·]|[¢©e*-](?=\s+[A-Z][a-z]+ [a-z]))\s+(?=[A-Z])/,t=l.t.replace(dot,'• ').replace(/\s+/g,' ').trim();if(!/[A-Za-z0-9]{2}/.test(t))return;const p=B[i-1],b=/^\W{0,2}(Using a Higher|At Higher Level|Cantrip Upgrade)/i.test(t);
  if(!P.length||b||l.past||/^• /.test(t)||i&&step(l,i)>pitch*1.25)P.push(t);else P[P.length-1]+=(/[a-z]-$/.test(P.at(-1))?'':' ')+t});
 while(end<L.length&&P.length>1&&lets(P.at(-1)).length<4)P.pop();
 return[...P.flatMap(p=>{const m=/^(.*\S)\s+(\*\s?-\s?\(.{3,200}\)\W*)$/.exec(p);return m?[m[1],m[2]]:[p]}).map(p=>{const m=/^\W{0,4}\((.{3,200})\)\W*$/.exec(p);return m?`* - (${m[1]})`:dice(p)}),...(end<L.length?['Tags: '+L.slice(end).map(l=>l.t.replace(/\s+/g,' ')).join(' ')]:[])]}
// All the pictures: a heading starts a spell, and a picture with no heading carries one on. Known names repair a misread one.
function shotSpells(pages,known=[],level=()=>undefined){
 const G=[],lost=[],nameFor=p=>p.name.map(n=>/…$/.test(n)?whole(n,p):known.find(k=>alike(k,n))).find(Boolean)||p.name[0]||'';
 // A name cut off with dots is completed when just one known spell starts that way, at that level if several do.
 const whole=(n,p)=>{const a=lets(n);if(a.length<4)return;let L=[...new Set(known.filter(k=>lets(k).length>=a.length&&(lets(k).startsWith(a)||a.length>7&&alike(lets(k).slice(0,a.length),a,.12))))];const l=+(/\d/.exec(p.F.Level||p.F.rank||'')?.[0]||0);if(L.length>1)L=L.filter(k=>level(k)===l);return L.length===1?L[0]:undefined};
 const full=p=>(p.F.Level||p.F.rank)&&p.F['Casting Time']&&nameFor(p);
 const join=(g,p,o)=>{g.L=[...g.L.slice(0,o.i),...p.L.slice(o.j).map((l,i)=>i?l:{...l,first:0,from:p.L[o.j-1]})];g.F={...p.F,...g.F};if(p.sb)g.sb??=p.sb};
 const start=(p,at)=>G.push({name:nameFor(p),F:p.F,L:p.L,at,note:[],...(p.sb?{sb:p.sb}:{})});
 const best=p=>{let b=null;for(const g of G){const o=overlap(g.L,p.L);if(o&&(!b||o.s>b.o.s))b={g,o}}return b};
 // Pictures that show a whole heading come first. The same spell twice is one spell.
 let left=[];
 pages.forEach((p,at)=>{if(!p.head||!full(p))return left.push(at);
  const n=nameFor(p),b=best(p),g=G.find(g=>alike(g.name,n))||(b&&b.o.s>=110&&b.o.n>2?b.g:null);if(!g)return start(p,at);
  const o=overlap(g.L,p.L);if(o)join(g,p,o);else if(p.L.length>g.L.length)g.L=p.L});
 // Then the rest, each joined where its text carries on. One may only fit after another has.
 for(let moved=true;moved&&left.length;){moved=false;for(const at of left){const b=best(pages[at]);if(b){join(b.g,pages[at],b.o);left=left.filter(x=>x!==at);moved=true;break}}}
 for(const at of left){const p=pages[at],g=G.filter(g=>g.at<at).sort((a,b)=>b.at-a.at)[0]||(p.sb&&G.length===1?G[0]:undefined);
  if(p.head&&nameFor(p)&&Object.keys(p.F).length>2)start(p,at);
  else if(!p.head&&g&&p.sb){const tail=p.L.findIndex(l=>l.c>p.low||/^\W*\*?\s?[-~]\s?\(/.test(l.t)||END.test(l.t)),had=g.L.some(l=>END.test(l.t));g.sb=p.sb;if(!had&&tail>=0)g.L=[...g.L,...p.L.slice(tail).map((l,i)=>i?l:{...l,first:1})]}
  else if(!p.head&&g&&p.L.length&&!g.L.some(l=>END.test(l.t))){g.L=[...g.L,...p.L.map((l,i)=>i?l:{...l,first:1})];g.note.push('Two pictures did not share a line of text, so check for a gap in the description.')}
  else lost.push(at)}
 return{lost,spells:G.map(g=>{blockIn(g);const F=g.F,has=g.L.some(l=>END.test(l.t)),t=[g.name,...(F.rank?[F.rank]:[]),...GRID.filter(([k])=>F[k]&&!(F.rank&&(k==='Level'||k==='School'))).map(([k])=>k+': '+F[k]),...bodyOf(g.L)].join('\n');
  const q=readSpell(t);if(!q.err){if(g.sb){q.draft.sb=g.sb;q.note.unshift(`The stat block of ${g.sb.split('\n')[0]} was read too. Check its numbers at the bottom of this page.`)}q.note=q.note.filter(x=>!/^Check Conc/.test(x));q.note.unshift('Read from a picture. Check the numbers against the original.',...g.note);if(!q.draft.k)q.note.push('The components could not be read, so type them in.');if(!has&&!/[.!)*]\s*$/.test(q.draft.up||q.draft.x))q.note.push('The text stops in the middle of a sentence. Add a picture of the rest, or type it in.')}
  return{name:g.name,q,t}})}}
// Pictures that go on from one another: each is joined where its text carries on, whichever came first.
function joined(P){let gap=0;let L=P.shift();while(P.length){let k=P.findIndex(p=>overlap(L,p));const o=k>=0&&overlap(L,P[k]);if(!o){k=0;gap=1}const p=P.splice(k,1)[0];
  if(!o)L=[...L,...p.map((l,i)=>i?l:{...l,first:1})];
  else if(o.i>=o.j)L=[...L.slice(0,o.i),...p.slice(o.j).map((l,i)=>i?l:{...l,first:0,from:p[o.j-1]})];
  else L=[...p.slice(0,o.j),...L.slice(o.i).map((l,i)=>i?l:{...l,first:0,from:L[o.i-1]})]}return{L,gap}}
// The text of one item from its pictures, without the buttons and figures around it.
const META=/^\W*(weight|cost|source|properties|damage(?: type)?|attack type|reach|range|proficient|armor class|ac|stealth|strength|quantity|mastery)\s*:/i,SMALL=/^\W*(in equipment|equipped|unequipped|attuned|unattuned|customize|in backpack|carried)\W*$/i,KIND=/^\W*(wondrous item|weapon|armor|potion|ring|rod|staff|wand|scroll|adventuring gear|tool)\b/i;
function itemText(pages){
 let P=pages.filter(L=>L.length),gap=0;if(!P.length)return{n:'',x:''};
 const first=P.findIndex(L=>L.slice(0,25).some(l=>META.test(l.t)||SMALL.test(l.t)||KIND.test(l.t)));if(first>0)P.unshift(...P.splice(first,1));
 let L;({L,gap}=joined(P));
 let last=-1;L.forEach((l,i)=>{if(META.test(l.t)||SMALL.test(l.t))last=i});
 const k=L.findIndex((l,i)=>i<12&&KIND.test(l.t)),kind=[];if(k>=0){let j=k;kind.push(L[j].t);while(/\([^)]*$/.test(kind.join(' '))&&j<k+3&&L[j+1])kind.push(L[++j].t);last=Math.max(last,j)}
 const top=L.slice(0,k>=0?k:last>=0?Math.min(last,2):1).filter(l=>/[A-Za-z]{3}/.test(l.t)&&!SMALL.test(l.t)&&!META.test(l.t)),name=(k>=0||last>=0?top:[]).map(l=>l.p[0].map(w=>w.t).filter(w=>/[A-Za-z]{2}/.test(w)).join(' ')).join(' ').replace(/^(?:[a-z]\S*\s+)+(?=[A-Z])/,'').trim();
 return{n:name.slice(0,120),gap,x:[kind.join(' ').replace(/\s+/g,' '),...bodyOf(L.slice(last+1)).filter(t=>!/^Tags: /.test(t))].filter(Boolean).join('\n\n')}}
// A page from a book can have two columns. Then the left one is read first.
function columns(W){
 const w=W.filter(o=>/[A-Za-z0-9]/.test(o.t));if(w.length<60)return[W];
 const lo=Math.min(...w.map(o=>o.x0)),hi=Math.max(...w.map(o=>o.x1)),n=120,at=x=>Math.floor((x-lo)/(hi-lo+1)*n),C=Array(n).fill(0);for(const o of w)for(let i=at(o.x0);i<=at(o.x1);i++)C[i]++;
 let best=null;for(let i=Math.floor(n*.3);i<n*.7;i++){let j=i;while(j<n*.75&&C[j]<=w.length*.004)j++;if(j>i){const u=(hi-lo)/n,e=lo+j*u,k=w.filter(o=>o.x0>e-u&&o.x0<e+u*1.6).length;if(!best||k>best.k||k===best.k&&j-i>best.w)best={k,w:j-i,x:lo+(i+j)/2*u}};if(j>i)i=j}
 if(!best)return[W];const side=o=>(o.x0+o.x1)/2<best.x,L=W.filter(side),R=W.filter(o=>!side(o));return Math.min(L.length,R.length)<w.length*.15?[W]:[L,R]}
const SMALLW=/^(of|the|a|an|and|or|in|on|to|for|with|from|by|at)$/i;
const titled=t=>/[a-z]{3}/.test(t.replace(/\b[a-z]+\b/g,m=>SMALLW.test(m)?'':m))?t:t.toLowerCase().split(' ').map((w,i)=>i&&SMALLW.test(w)?w:w.replace(/[a-z]/,c=>c.toUpperCase())).join(' ');
const HEAD=/^(?:\W|[a-z]{1,2} )*level\s+(\d{1,2})\s*[:.;]\s*([A-Za-z].{2,60})$/i,ONLYCLASS=/^\W*(artificer|barbarian|bard|cleric|druid|fighter|monk|paladin|ranger|rogue|sorcerer|warlock|wizard)\W*$/i,KINDS=/\b(patron|domain|circle|college|oath|path|way|warrior|school|order|sorcery|bloodline|soul|knight|trickster|conclave)\b/i;
// A page about anything else: its name, which is the largest line above the facts, and its text with one paragraph to a line.
const FACT=/^\W*(?:ability scores?\s*:|feat\s*:|(?:skill|tool|weapon|armor|saving throw) (?:proficienc|training)|equipment\s*:|languages?\s*:|creature type|size\s*[:.]|(?:walking )?speed\s*[:.]|primary abilit|hit (?:point )?di|starting equipment|prerequisites?\s*:|(?:origin|general|fighting style|epic boon) feat\b|core .* traits|level \d+\s*:)/i,CRUMB=/[>›»|]|^\W*(?:home|image|comments)\b|\brules$|^(?:create|browse|make) /i;
function pageText(pages){
 const P=pages.map(({words,H})=>columns(words).flatMap((W,i)=>linesOf(W,H).filter(l=>/[A-Za-z0-9]/.test(l.t)&&!phoneBar(l)).map((l,j)=>i&&!j?{...l,first:1}:l))).filter(L=>L.length);if(!P.length)return{title:'',L:[],gap:0};
 const first=P.findIndex(L=>L.slice(0,25).some(l=>FACT.test(l.t)||KIND.test(l.t)));if(first>0)P.unshift(...P.splice(first,1));const{L,gap}=joined(P);
 let k=L.findIndex(l=>FACT.test(l.t)||KIND.test(l.t)&&l.t.length<160);const body=med(L.map(l=>l.h)),top=L.slice(0,k<0?1:k).filter(l=>/[A-Za-z]{3}/.test(l.t)&&l.t.length<70&&!CRUMB.test(l.t)&&!/[.,;]$/.test(l.t.trim())),big=Math.max(0,...top.map(l=>l.h));
 const T=big>body*1.25||top.length===1?top.filter(l=>l.h>big*.85):[],i=T.length?L.indexOf(T[0]):-1,name=T.slice(0,T[1]&&T[1].c-T[0].c<T[0].h*2.2?2:1).map(l=>l.p[0].map(w=>w.t).filter(w=>/[A-Za-z]{2}|^[aA&]$|^\+\d/.test(w)).join(' ')).join(' ');
 // Facts, headings and the words that start a trait each begin a paragraph of their own.
 const edge=Math.max(...L.map(l=>l.w.at(-1).x1)),G=L.slice(1).map((l,j)=>l.first||l.from||L[j].w.at(-1).x1<edge*.8?0:l.c-L[j].c).filter(g=>g>0&&g<body*3.2),pitch=G.length?[...G].sort((a,b)=>a-b)[Math.floor(G.length*.4)]:body*2.05;
 tables(L.slice(i+1));const S=[];let cur=null,was=0;L.slice(i+1).forEach((l,j,A)=>{const t=l.t.trim(),hd=l.h>body*1.12&&t.length<60||/^\W*(?:comments|tags)\b/i.test(t),p=A[j-1],end=p&&/[.!?:)]["”’]?\s*$/.test(p.t),run=end&&/^\W{0,2}[A-Z][\w'’]*(?: (?:[A-Z(][\w'’)-]*|of|the|and|to|with)){0,4}\. [A-Z]/.test(t);if(!cur||hd||was||l.row!==undefined||l.past||run||p&&!l.first&&!l.from&&l.c-p.c>pitch*1.24||FACT.test(t)||KIND.test(t)&&t.length<60)S.push(cur=[]);cur.push(l);was=hd||cur.length<4&&/^\W*(?:origin|general|fighting style|epic boon) feat\b/i.test(cur[0].t)&&!/\([^)]*$/.test(cur.map(l=>l.t).join(' '))});
 return{title:titled(name.replace(/^\W+|[^\w)+!?]+$/g,'')),gap,L:S.flatMap(A=>bodyOf(A.map((l,i)=>i?l:{...l,first:1})))}}
// A subclass from the pages of a book: its name, its features under "Level 3: Name" headings, and the spells it always prepares.
function subText(pages){
 const L=pages.flatMap(({words,H})=>columns(words).flatMap(W=>{const l=linesOf(W,H).filter(l=>/[A-Za-z0-9]{2}|^\W*\d/.test(l.t)&&!phoneBar(l)),left=med(l.map(x=>x.x0).filter(x=>x<Math.min(...l.map(y=>y.x0))+(l[0]?.h||20)*6));const gaps=l.slice(1).map((x,i)=>x.c-l[i].c).filter(g=>g>0),pitch=med(gaps)||40;for(const x of l){x.left=left;x.pitch=pitch;x.t=x.t.replace(/\s+/g,' ').trim()}return l}));
 const at=L.findIndex(l=>HEAD.test(l.t)),top=L.slice(0,at<0?0:at),up=t=>{const a=t.replace(/[^A-Za-z]/g,'');return a.length>3&&a.replace(/[A-Z]/g,'').length<a.length*.2};
 const ci=top.findLastIndex(l=>ONLYCLASS.test(l.t)),ok=l=>l&&l.t.length<50&&/[A-Za-z]{3}/.test(l.t)&&!/[.,;]$/.test(l.t),nm=(ci>=0&&ok(top[ci+1])?top[ci+1]:null)||top.filter(l=>ok(l)&&KINDS.test(l.t)).sort((a,b)=>b.h-a.h)[0];
 const F=[],S=[];let f=null,table=0,names=0,prev=null,rows=[],cells=[];
 // The level can stand beside the middle of its spells, so each line goes to the nearest one, or stays with the line it carries on from.
 const tail=f=>{if(table&&f&&rows.length){let q=null;for(const c of cells){if(!q||!/[,-]\W*$/.test(q.last))q=rows.reduce((a,b)=>Math.abs(b.y-c.y)<Math.abs(a.y-c.y)?b:a);q.t.push(c.t);q.last=c.t}
  const K=rows.filter(r=>r.t.length&&r.lv<=20).map(r=>[r.lv,r.t.reduce((a,b)=>a+(/[,-]\W*$/.test(a)?' ':', ')+b)]);S.push(...K);if(K.length)f.P.push(K.map(([a,t])=>`Level ${a}: ${t}`).join('\n'))}rows=[];cells=[]};
 for(let i=Math.max(0,at);at>=0&&i<L.length;i++){const l=L[i],m=HEAD.exec(l.t);
  if(m){tail(f);table=0;let n=m[2];if(up(n)&&L[i+1]&&up(L[i+1].t)&&!HEAD.test(L[i+1].t)&&Math.abs(L[i+1].c-l.c)<l.h*2.2&&L[i+1].t.length<40)n+=' '+L[++i].t;F.push(f={lv:+m[1],n:titled(n.replace(/[^A-Za-z)!?]+$/,'')),P:[]});prev=null;continue}
  if(/^\W*(?:[a-z]+ )?level\W+(?:[a-z]+ )?spells?(?: prepared)?\W*$/i.test(l.t)){table=1;names=l.w.findLast(w=>/spell/i.test(w.t)).x0;const q=f.P.at(-1);if(q&&/spells\W*$/i.test(q)&&q.length<60)f.P.pop();prev=null;continue}
  if(table){const num=w=>/^\W*\d{1,2}(st|nd|rd|th)?\W*$/i.test(w.t);
   if(l.w.every(w=>w.x0>=names-l.h||num(w))){const a=l.w.find(w=>w.x0<names-l.h),t=l.w.filter(w=>w.x0>=names-l.h).map(w=>w.t).join(' ');if(a)rows.push({lv:+/\d+/.exec(a.t)[0],y:(a.y0+a.y1)/2,t:[]});if(t)cells.push({t,y:l.c});continue}
   tail(f);table=0;prev=null}
  const t=dice(l.t.replace(/^[‘'|]\s*(?=[A-Z])/,'')),end=!prev||/[.!?:)”"]$/.test(prev.t);
  if(!f.P.length||!prev||end&&(l.x0-l.left>l.h*.5||l.c-prev.c>l.pitch*1.25||up(l.t)))f.P.push(t);else f.P[f.P.length-1]=/[a-z]-$/.test(f.P.at(-1))?f.P.at(-1).slice(0,-1)+t:f.P.at(-1)+' '+t;
  prev=l}
 tail(f);
 return{n:nm?titled(nm.t.replace(/^\W+|\W+$/g,'')):'',cls:ci>=0?ONLYCLASS.exec(top[ci].t)[1].toLowerCase():'',spells:S.map(([lv,t])=>[lv,t.split(/[,;]/).map(x=>x.replace(/^\W+|[^A-Za-z)]+$/g,'').trim()).filter(x=>x.length>2)]),feats:F.map(f=>({lv:f.lv,n:f.n,x:f.P.join('\n\n')}))}}
// Ability scores: "STR 21 +5 +5", with the score, and the save when it is believable.
const ABIL=['STR','DEX','CON','INT','WIS','CHA'];
function scores(all,ab={}){const num=t=>+t.replace(/[−–—]/,'-');for(const x of all.matchAll(/\b(STR|DEX|CON|INT|WIS|CHA)[a-z]*\W{0,3}(\d{1,2})\b(?:[ (|]*([+−–—-]\d{1,2})[ )|]*([+−–—-]\d{1,2})?)?/gi)){const k=x[1].toUpperCase();if(!ab[k])ab[k]=[+x[2],x[4]&&Math.abs(num(x[4])-Math.floor((x[2]-10)/2))<13?num(x[4]):null]}return ab}
const scoreRow=(k,[n,save])=>{const sg=n=>(n<0?'-':'+')+Math.abs(n),mo=Math.floor((n-10)/2);return`${k} ${n} ${sg(mo)} ${sg(save??mo)}`};
// A stat block, from a screen or a page with two columns. The lines of one entry are joined, and each new entry starts a line.
function palText(pages){return palLines(pages.flatMap(({words,H})=>columns(words).flatMap(W=>linesOf(W,H).filter(l=>/[A-Za-z0-9]/.test(l.t)&&!phoneBar(l)))))}
function palLines(G){
 // A drawn rule can come out as a row of dashes with a stray letter.
 const L=G.filter(l=>/[A-Za-z]{3}|\d/.test(l.t)||!/[—–_=~]/.test(l.t)).map(l=>({h:l.h,t:dice(l.t.replace(/[’‘]/g,"'").replace(/''/g,"'").replace(/[“”]/g,'"').replace(/^[\s|*•·~_-]+(?=[A-Za-z])/,'').replace(/\s+/g,' ').trim()).replace(/^([A-Z][A-Za-z' ]{2,40}),(?= (?:[A-Z][a-z]+ Saving Throw|Melee|Ranged)\b)/,'$1.')})).filter(l=>l.t);
 const R={n:'',m:'',ac:'',hp:'',sp:'',ini:'',x:'',acx:'',hpx:''},all=L.map(l=>l.t).join('\n'),SIZE=/^(?:tiny|small|medium|large|huge|gargantuan)\b.*\b(?:aberration|beast|celestial|construct|dragon|elemental|fey|fiend|giant|humanoid|monstrosity|ooze|plant|undead)/i;let m;
 if(m=/\b(?:AC|Armor Class)\W{0,3}(\d{1,2})\b/i.exec(all))R.ac=m[1];if(m=/\b(?:HP|Hit Points)\W{0,3}(\d{1,4})\b/.exec(all))R.hp=m[1];if(m=/\bInitiative\W{0,2}([+-]?\d+(?: ?\(\d+\))?)/i.exec(all))R.ini=m[1].replace(/^(?=\d)/,'+');
 const s=L.findIndex(l=>SIZE.test(l.t));if(s>=0)R.m=L[s].t;
 const nm=L.slice(0,s>=0?s:4).filter(l=>/[A-Za-z]{3}/.test(l.t)&&l.t.length<60&&!/^(AC|HP|Speed|Armor|Hit)\b/.test(l.t)).sort((a,b)=>b.h-a.h)[0];if(nm)R.n=titled(nm.t.replace(/^\W+|[^A-Za-z)]+$/g,''));
 // Ability scores: "STR 21 +5 +5", or six names with six scores under them.
 const A=ABIL,ab=scores(all);
 if(Object.keys(ab).length<4&&(m=/STR\W+DEX\W+CON\W+INT\W+WIS\W+CHA\W*\n([^\n]*)/i.exec(all))){const N=[...m[1].matchAll(/(\d{1,2})\s*\(/g)].map(x=>+x[1]);if(N.length===6)A.forEach((k,i)=>{ab[k]=[N[i],null]})}
 const X=A.filter(k=>ab[k]).map(k=>scoreRow(k,ab[k]));
 const SEC=/^(traits|actions|bonus actions|reactions|legendary actions)\W*$/i,ROW=/^(Skills|Vulnerabilities|Resistances|Immunities|Gear|Senses|Languages|CR|Challenge|Saving Throws|Damage \w+|Condition \w+)\b/,DROP=/^(?:\(?\d{1,2} ?\([+−–-]?\d+\)?\W*$|(?:(?:STR|DEX|CON|INT|WIS|CHA)\b\W*)+$|(?:AC|Armor Class|HP|Hit Points|Initiative)\b|(?:MOD\W*|SAVE\W*)+$|(?:(?:STR|DEX|CON|INT|WIS|CHA)\W*\d))/i;
 let on='';const O=[];for(const{t}of L.slice(s>=0?s+1:0)){
  if(/^Speed\b/i.test(t)){R.sp=t.replace(/^Speed\W*/i,'');on='sp';continue}
  {const a=/^(AC|Armor Class|HP|Hit Points)\b\W*(.*?)(?:\s+Initiative\b.*)?$/i.exec(t);if(a&&/\d/.test(a[2])){on=/^a/i.test(a[1])?'acx':'hpx';if(!R[on]){R[on]=a[2];continue}}}
  if((on==='acx'||on==='hpx')&&!DROP.test(t)&&!SEC.test(t)&&!ROW.test(t)&&(/\([^)]*$|[+]\W*$/.test(R[on])||/^[a-z+(]/.test(t))){R[on]+=' '+t;continue}
  if(DROP.test(t)||/^STR\W+DEX/i.test(t)||/^(?:\W*\d+\W*\([+−–-]?\d+\)){3,}/.test(t)){on='';continue}
  if(SEC.test(t)){O.push(titled(t.replace(/\W+$/,'')));on='';continue}
  if(ROW.test(t)){O.push(t);on='x';continue}
  const e=palEntry(t);if(e&&(on!=='x'||/[.!?:)"]$/.test(O.at(-1))||/^(?:CR|Challenge|Languages)\b/.test(O.at(-1)))){O.push(t);on='x';continue}
  if(on==='sp'){R.sp+=' '+t;continue}
  if(on==='x'){O[O.length-1]=/\b(foot|mile|\d+)-$/.test(O.at(-1))?O.at(-1)+t:/[a-z]-$/.test(O.at(-1))?O.at(-1).slice(0,-1)+t:O.at(-1)+' '+t;continue}
  if(O.length){O.push(t);on='x'}}
 R.sp=R.sp.replace(/(\bft\.(?:\s*\([^)]*\))?)\s+[a-z]{1,4}$/,'$1').replace(/^(?!fly|swim|climb|burrow|walk)[A-Za-z]{1,4}\W+(?=\d)/i,'').replace(/\bft(?=,)/g,'ft.');R.x=[...X,...O].join('\n');return R}
// How often a feature can be used, when its text says so.
function usesIn(x){const t=String(x).replace(/\s+/g,' ').replace(/’/g,"'");let m,q='';
 if(m=/number of times equal to (?:your |half your )?(proficiency bonus|(?:strength|dexterity|constitution|intelligence|wisdom|charisma) modifier)/i.exec(t))q=m[1].toLowerCase().replace(' modifier','');
 else if(m=/\b(twice|two times|three times|four times|\d+ times)\b[^.]{0,80}\b(rest|before|until)\b|\buse this feature (twice|three times)/i.exec(t)){const w=(m[1]||m[3]).toLowerCase();q=String({twice:2,'two times':2,'three times':3,'four times':4}[w]||parseInt(w))}
 else if(/(can't|cannot|can not) (use|do so|cast)[^.]{0,60}again until|used only once|\bonce per (short|long)|\bonce[^.]{0,40}(until|before) you finish/i.test(t))q='1';
 if(!q)return null;const R=[...t.matchAll(/[^.]*?\b(short or long|short or a long|short|long) rests?\b[^.]*/gi)],b=R.find(r=>/until|regain|recover|per\b/i.test(r[0]))||R[0];return{q,back:b?/^short/i.test(b[1])?'short':'long':'long'}}
// ---- the reader itself, loaded only when it is first needed
let engine=null,heard=null;const tell=f=>{heard=f},stop=()=>{const e=engine;engine=null;heard=null;e?.then(w=>w.terminate()).catch(()=>{})};
function reader(){
 return engine??=(async()=>{const at=new URL('ocr7/',document.baseURI).href;
  if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=at+'tesseract.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  const w=await Tesseract.createWorker('eng',1,{workerPath:at+'worker.min.js',corePath:at+'tesseract-core-simd-lstm.wasm.js',langPath:at,workerBlobURL:false,cacheMethod:'none',logger:m=>heard?.(m),errorHandler:()=>{}});
  await w.setParameters({tessedit_pageseg_mode:'3'});return w})().catch(e=>{engine=null;throw e})}
// The ritual symbol is solid and small, and the reader often skips it. So the picture itself is looked at, right after the casting time under its label.
function bookMark(W,x,c){for(const a of W){if(!/^(?:action|reaction|minutes?|hours?)$/i.test(a.t))continue;const h=a.y1-a.y0,near=(u,v)=>Math.abs((u.y0+u.y1)/2-(v.y0+v.y1)/2)<h*.6,one=W.find(o=>/^[\dIl|]{1,2}$/.test(o.t)&&near(o,a)&&o.x0<a.x0&&a.x0-o.x1<h*6);
  if(!one||!W.some(o=>/^casting$/i.test(o.t)&&Math.abs(o.x0-one.x0)<h*1.2&&a.y0-o.y1>0&&a.y0-o.y1<h*4))continue;
  const X=Math.round(a.x1+h*.25),Y=Math.round(a.y0-h*.2),w=Math.round(h*2),t=Math.round(h*1.5);if(X+w>c.width||Y<0||Y+t>c.height||W.some(o=>near(o,a)&&o.x1>X&&o.x0<X+w))continue;
  const d=x.getImageData(X,Y,w,t).data,L=[];for(let i=0;i<d.length;i+=4)L.push(d[i]*.3+d[i+1]*.59+d[i+2]*.11);const bg=med(L),ink=L.filter(v=>Math.abs(v-bg)>90).length;
  if(ink>h*h*.22){W.push({t:'®',x0:X,x1:X+Math.round(h),y0:a.y0,y1:a.y1});return}}}
// One picture of a spell. What is missing at first is looked for again at other sizes, because the reader can skip a whole label.
const NEED=['Level','Casting Time','Range/Area','Components','Duration'];
// The stat block of what a spell summons stands in a frame below the description. It is taken out and read by itself.
function blockOf(r){const L=linesOf(r.words,r.H),z=BLOCK;
 const s=L.findIndex((l,i)=>i&&z.test(l.t)&&L.slice(i+1,i+7).some(x=>/^\W*(AC|Armor Class)\b/.test(x.t)));if(s<0)return;
 let e=L.findIndex((l,i)=>i>s&&(END.test(l.t)||AFTER.test(l.t)));if(e<0)e=L.length;
 // The text of the spell can go on below the frame. It starts further left than the block, or runs across the gap between the block's two columns.
 const w0=l=>l.w.find(w=>/[A-Za-z0-9]{2}/.test(w.t))?.x0??1e9,near=(a,b,k)=>Math.abs(a.c-b.c)<(a.h||20)*k;
 // The name stands right above the size, unless a line of the right column falls between them.
 let a=[1,2,3].map(k=>s-k).find(i=>i>=0&&Math.abs(w0(L[i])-w0(L[s]))<L[s].h*.7&&near(L[i],L[s],4))??s-1;const left=Math.min(w0(L[s]),w0(L[a]));while(a&&w0(L[a-1])>left+L[s].h*8&&w0(L[a-1])<1e9&&near(L[a-1],L[a],1.3))a--;
 const h=med(L.slice(s,e).flatMap(l=>l.w.map(w=>w.y1-w.y0)))||20,sec=L.slice(s,e).flatMap(l=>l.w.filter((w,i)=>i&&/^(?:CR|Traits|Actions)$/.test(w.t)&&w.x0-l.w[i-1].x1>h*1.5)).map(w=>w.x0),gut=sec.length?Math.min(...sec):0;
 {const k=L.findIndex((l,i)=>i>s+3&&i<e&&(w0(l)<left-h*.4||gut&&l.w.some(w=>w.x0<gut-h*.9&&w.x1>gut-h*.4)));if(k>0)e=k}
 const B=new Set(L.slice(a,e).flatMap(l=>l.w));
 // A plain block that runs to the edge of the picture goes on in the next one. It is taken out once the pictures are joined.
 if(e===L.length&&columns([...B]).length===1)return;
 const q=palText([{words:[...B],H:r.H}]);if(!q.hp||!q.n)return;
 r.words=r.words.filter(w=>!B.has(w));r.low=L[e-1].c;
 // Where the table of ability scores stands, in case some of it was skipped.
 {const T=[...B].filter(w=>/^(STR|DEX|CON|INT|WIS|CHA)$/.test(w.t)),R=T.filter(w=>/^(INT|WIS|CHA)$/.test(w.t)),x0=left-h;if(T.length){const right=gut?gut-h*.5:Math.max(...[...B].map(w=>w.x1))+h,first=Math.min(...T.map(w=>w.x0)),two=R.length&&Math.min(...R.map(w=>w.x0))-first>h*4?Math.min(...R.map(w=>w.x0)):0;r.table={h,y0:Math.min(...T.map(w=>w.y0))-h*3.2,y1:Math.max(...T.map(w=>w.y1))+h*3.2,X:two?[[x0,two-h],[two-h,right]]:[[x0,(x0+right)/2],[(x0+right)/2,right],[x0,right]]}}}
 return blockText(q)}
const BLOCK=/^\W*(?:tiny|small|medium|large|huge|gargantuan)\b.*\b(?:aberration|beast|celestial|construct|dragon|elemental|fey|fiend|giant|humanoid|monstrosity|ooze|plant|undead)/i,AFTER=/^\W*\*?\s?[-~]\s?\(|^\W*(?:Using a Higher|At Higher Level)/i;
const blockText=q=>[q.n,q.m,'AC '+(q.acx||q.ac),'HP '+(q.hpx||q.hp),...(q.sp?['Speed '+q.sp]:[]),...(q.ini?['Initiative '+q.ini]:[]),q.x].filter(Boolean).join('\n');
// The same from the joined lines of several pictures, for a block printed as plain text.
function blockIn(g){const L=g.L,s=L.findIndex((l,i)=>i&&BLOCK.test(l.t)&&L.slice(i+1,i+7).some(x=>/^\W*(AC|Armor Class)\b/.test(x.t)));if(g.sb||s<0)return;let e=L.findIndex((l,i)=>i>s&&(END.test(l.t)||AFTER.test(l.t)));if(e<0)e=L.length;
 const q=palLines(L.slice(s-1,e));if(!q.hp||!q.n)return;g.sb=blockText(q);g.L=[...L.slice(0,s-1),...L.slice(e).map((l,i)=>i?l:{...l,first:1})]}
// The reader can skip rows of the small table with the scores, so what is missing is looked for again, enlarged.
async function fillScores(r,sb){const has=()=>ABIL.filter(k=>new RegExp('^'+k+' \\d','m').test(sb));if(!sb||!r.table||has().length===6)return sb;const t=r.table,ab={};
 for(const k of[1,1.4,.75])for(const[a,b]of t.X){if(new Set([...has(),...Object.keys(ab)]).size===6)break;const q=await r.part(Math.max(0,a),t.y0,b,t.y1,t.h*k,1);scores(linesOf(q.words,q.H).map(l=>l.t.replace(/\s+/g,' ')).join('\n'),ab)}
 const L=sb.split('\n'),old=Object.fromEntries(L.filter(l=>/^(STR|DEX|CON|INT|WIS|CHA) \d/.test(l)).map(l=>[l.slice(0,3),l])),rest=L.filter(l=>!Object.values(old).includes(l)),at=rest.findLastIndex((l,i)=>i<7&&/^(AC|HP|Speed|Initiative) /.test(l))+1;
 rest.splice(at,0,...ABIL.filter(k=>old[k]||ab[k]).map(k=>old[k]||scoreRow(k,ab[k])));return rest.join('\n')}
async function spellPage(w,file){const r=await shotWords(w,file),sb=await fillScores(r,blockOf(r)),P=Object.assign(readPage(r.words,r.H),sb?{sb,low:r.low}:{}),av=r.words.findLast(o=>/^available$/i.test(o.t)),grid=Object.keys(P.F).filter(k=>GRID.some(([g])=>g===k)).length>2,lack=()=>[...NEED.filter(k=>!P.F[k]&&!(k==='Level'&&P.F.rank)),...(lets(P.name[0]||'').length<4?['name']:[])];
 // The boxes with the classes are read once more, enlarged: the reader often skips some. What both readings find counts.
 if(av){const h=av.y1-av.y0,W=Math.max(...r.words.map(o=>o.x1)),q=await r.part(0,av.y0-h*1.5,W+h,Math.min(r.H,av.y1+h*7),h),l=P.L.at(-1)||{c:av.y0,h,top:1};P.L.push({w:[],p:[],x0:0,h,top:1,c:l.c+h*3,t:'Available for: '+q.words.map(o=>o.t).join(' ')})}
 if(!P.head||!grid)return P;
 // The heading above the grid is read once more, enlarged: a short row with small gray text below the name is easily misread as one line.
 {const c=r.words.find(o=>labelOf(o.t)==='Level')||r.words.find(o=>/^casting$/i.test(o.t)),h=c&&c.y1-c.y0;if(c&&c.y0>h*2.5){const y=Math.max(0,c.y0-h*14),W=Math.max(...r.words.map(o=>o.x1))+h,at=async k=>{const q=await r.part(0,y,W,c.y0-h*.6,h*k),top=q.words.map(o=>({...o,x0:o.x0/q.z,x1:o.x1/q.z,y0:o.y0/q.z+y,y1:o.y1/q.z+y})),Q=readPage([...top,...r.words.filter(o=>(o.y0+o.y1)/2>=c.y0-h*.6)],r.H);return{top,N:Q.head&&lets(Q.name[0]||'').length>3?Q.name:[]}},A=await at(1),top=A.top,R=[A.N,P.name];
  // Two readings that differ are settled by more, at other sizes: the name that is read most often wins.
  if(lets(A.N[0]||'')!==lets(P.name[0]||''))for(const k of[.7,1.3])R.push((await at(k)).N);
  const V=R.filter(N=>N.length),votes=N=>V.filter(M=>lets(M[0])===lets(N[0])).length+(/^[A-Z]/.test(N[0])?1:0);if(V.length){const w=V.reduce((a,b)=>votes(b)>votes(a)?b:a);P.name=[...new Set([...w,...V.flat()])]}
  // "Conjuration • V, S, M" under the name has the components a second time.
  const m=new RegExp('\\b(?:'+SCHOOLS+')\\W+([VSM](?:[\\s,.]*[VSM])*)(?![A-Za-z])','i').exec(linesOf(top,r.H).map(l=>l.t).join('\n')),n=t=>(String(t||'').split('(')[0].match(/[VSM]/g)||[]).length;if(m&&n(m[1])>n(P.F.Components))P.F.Components=[...new Set(m[1].match(/[VSM]/g))].join(', ')+(/\(.*\)/.exec(P.F.Components||'')?' '+/\(.*\)/.exec(P.F.Components)[0]:'')}}
 for(const k of[1.3,.8,1.6]){if(!lack().length)break;const q=await r.again(k),Q=readPage(q.words,q.H);if(!Q.head)continue;for(const k of NEED)P.F[k]??=Q.F[k];if(lets(P.name[0]||'').length<4&&lets(Q.name[0]||'').length>3)P.name=[...Q.name,...P.name]}
 // The level stands left of the casting time, by itself. Else the row of the list above has it.
 if(!P.F.Level&&!P.F.rank){const c=r.words.find(o=>/^casting$/i.test(o.t)),h=c&&c.y1-c.y0,ord=W=>W.map(o=>field('Level',o.t)).find(t=>/^\d(st|nd|rd|th)$|^Cantrip$/.test(t));
  if(c&&c.x0>h*3)P.F.Level=ord((await r.part(0,c.y0-h,c.x0-h*.5,c.y0+h*4,h)).words)||ord(r.words.filter(o=>o.y1<c.y0&&/^(\d(st|nd|rd|th)|cantrip)$/i.test(o.t)))}
 for(const k of NEED)if(P.F[k]===undefined)delete P.F[k];return P}
// The reader sometimes cuts a word in two and gives the letters at the cut twice: "Minut" and "inute".
function whole1(W){for(let i=0;i<W.length;i++){const a=W[i],h=a.y1-a.y0;if(!/[A-Za-z]$/.test(a.t))continue;
  const k=W.findIndex(b=>b!==a&&/^[a-z]/.test(b.t)&&Math.abs(a.y0+a.y1-b.y0-b.y1)<h&&b.x0>a.x0&&b.x1>a.x1&&(b.x0<a.x1?same(a.t,b.t):/^[B-HJ-Z]$/.test(a.t)&&b.x0-a.x1<h*.2));if(k<0)continue;
  const b=W[k];a.t+=b.t.slice(b.x0<a.x1?same(a.t,b.t):0);a.x1=b.x1;a.y0=Math.min(a.y0,b.y0);a.y1=Math.max(a.y1,b.y1);W.splice(k,1);i=Math.max(-1,i-2)}}
// How many letters at the end of one are also the start of the other.
const same=(a,b)=>{let n=Math.min(a.length,b.length);while(n&&a.slice(-n)!==b.slice(0,n))n--;return n};
async function shotWords(w,file){
 const url=URL.createObjectURL(file),im=new Image();
 try{im.src=url;await im.decode()}catch{throw Object.assign(Error(),{friendly:'One of these files could not be opened as a picture.'})}finally{URL.revokeObjectURL(url)}
 const go=async(z,B={x:0,y:0,w:im.naturalWidth,h:im.naturalHeight},plain)=>{const c=document.createElement('canvas');c.width=Math.round(B.w*z);c.height=Math.round(B.h*z);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,B.x,B.y,B.w,B.h,0,0,c.width,c.height);
  // A small table on colored stripes is taken for a drawing. In black and white, and read as one block, it is text.
  if(plain){const I=x.getImageData(0,0,c.width,c.height),d=I.data,Y=i=>d[i]*.3+d[i+1]*.59+d[i+2]*.11,S=[];for(let i=0;i<d.length;i+=400)S.push(Y(i));const bg=med(S);for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=Math.abs(Y(i)-bg)>95?0:255;x.putImageData(I,0,0);await w.setParameters({tessedit_pageseg_mode:'6'})}
  let d;try{d=(await w.recognize(c,{},{text:false,blocks:true})).data}finally{if(plain)await w.setParameters({tessedit_pageseg_mode:'3'})}const H=c.height,words=(d.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines.flatMap(l=>l.words))).map(o=>({t:o.text,x0:o.bbox.x0,y0:o.bbox.y0,x1:o.bbox.x1,y1:o.bbox.y1}));
  whole1(words);bookMark(words,x,c);c.width=c.height=0;return{H,words}};
 const area=im.naturalWidth*im.naturalHeight,fit=Math.min(1,Math.sqrt(12e6/area));let used=fit,r=await go(fit);
 // Small text reads better enlarged.
 const h=med(r.words.map(o=>o.y1-o.y0));if(h&&h<17){const z=Math.min(3,28/h,Math.sqrt(12e6/area));if(z>1.2)r=await go(used=z)}
 r.again=k=>go(Math.min(used*k,Math.sqrt(12e6/area)));r.part=async(x0,y0,x1,y1,h,plain)=>{const z=Math.min(4,used*34/h);return Object.assign(await go(z,{x:x0/used,y:Math.max(0,y0)/used,w:(x1-x0)/used,h:(y1-Math.max(0,y0))/used},plain),{z:z/used})};return r}
return{alike,pageText,itemText,subText,palText,usesIn,lines:(w,H)=>linesOf(w,H).filter(l=>!phoneBar(l)),readPage,spellPage,shotSpells,shotWords,reader,tell,stop,dice}})();
