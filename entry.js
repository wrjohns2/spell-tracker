// Database entries other than spells: read from pictures or copied text, and by name from a copied list page.
const ENTRY=(()=>{
const LEG=/^(?:legacy|learn more|legacy\W+this doesn.?t.*|this doesn.?t reflect.*)$/i,UA=/unearthed arcana|playtest/i,
 BOOK=/handbook|(?:basic|free|core) rules|guide to|\bguide$|cauldron|treasury of|presents:|forge of|unleashed|eberron|ravenloft|dragonlance|planescape|spelljammer|greyhawk|dark sun|forgotten realms|d&d beyond|^d&d|book of|lorwyn|strixhaven|curriculum|companion$|descent into|tomb of|odysseys|acquisitions inc|witchlight|saltmarsh|strahd|van richten|mordenkainen|volo.s|unearthed arcana|playtest|^project_|plane shift|sword coast|homebrew|icewind|exandria|wildemount|expansion$|sourcebook|character options/i,
 UI=/^(?:source|sources|notes?|name|tags?|type|feature|features|proficiencies|attunement|filter.*|show advanced.*|reset all.*|next|prev(?:ious)?|\d+|view .* details.*|home|image)$/i,
 RAR='(?:very rare|uncommon|common|rare|legendary|artifact|unknown rarity|rarity varies|varies)';
const up=t=>t.replace(/^./,x=>x.toUpperCase()),names=(t,L)=>L.map(a=>[new RegExp('\\b'+a+'\\b','i').exec(t)?.index??-1,a]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),abil=t=>names(t,ABIL),skil=t=>names(t,Object.keys(SKILL));
const lines=raw=>String(raw||'').replace(/\r/g,'').replace(/[\u2018\u2019]/g,"'").replace(/\u00a0/g,' ').split('\n');
// Where a page ends: comments, tags and the book it is from.
const TAIL=/^(?:comments\b.*|tags\s*:.*|(?:item|feat|background) tags\s*:.*|notes\s*:.*|to post a comment.*|posts quoted.*|find us on social.*|our terms of service.*|view details.*|.{3,60}, pg\.? ?\d+.*|(?:player's handbook|basic rules|free rules)[ (\d)]*)$/i;
const cut=L=>{const i=L.findIndex((t,i)=>i&&TAIL.test(t));return i<0?L:L.slice(0,i)};
const gear=t=>{const o={};for(const m of String(t||'').matchAll(/\(([A-C])\)\s*(.*?)(?=;?\s*(?:or\s*)?\([A-C]\)|$)/gs))o[m[1]]=m[2].replace(/[;,.\s]+$/,'').replace(/\s+/g,' ');return o};
// The value behind a label: on its line, or on the next one.
const labels=(L,T)=>{const o={},at=[];L.forEach((t,i)=>{for(const[k,r]of T){const m=new RegExp('^\\W*(?:'+r+')\\s*[:.\\t ]?\\s*(.*)$','i').exec(t);if(m&&o[k]===undefined){let v=m[1].replace(/^\W+(?=[\w(])/,m=>m.includes('(')?'(':'').trim(),j=i+1;
  // A value that wraps goes on until the next label or a whole sentence.
  if(!v&&L[j])v=L[j++];while(L[j]&&/(?:[,;(]|\b(?:or|and|Choose [\w, ]*:?))$/.test(v)&&!T.some(([,q])=>new RegExp('^\\W*(?:'+q+')\\b','i').test(L[j])))v+=' '+L[j++];
  o[k]=v.trim();at.push(i,j-1);return}}});return{o,first:at.length?Math.min(...at):-1,last:at.length?Math.max(...at):-1}};
// The name stands above the facts. Pictures bring it along, since it is the largest line there.
const short=t=>t&&t.length<=60&&/[A-Za-z]{2}/.test(t)&&!/[.,;:!?]$/.test(t)&&!UI.test(t)&&!LEG.test(t)&&!BOOK.test(t)&&!/^(?:make|create|browse|add) |\brules$| image$|[>|]/i.test(t);
const above=(L,i)=>{for(let j=i-1;j>=0;j--)if(short(L[j]))return L[j];return''};
const FKIND=/^\W*(origin|general|fighting style|epic boon)(?:\s+feat)?\b\W*(?:\(?\s*prerequisites?\s*:?\s*(.*?)\)?)?[^\w+]*$/i,IKIND=/^\W*(wondrous item|weapon|armor|potion|ring|rod|staff|wand|scroll|adventuring gear)\b.*$/i;
const LVL=/^\W*(?:level (\d{1,2})|(\d{1,2})(?:st|nd|rd|th)[- ]level)\s*[:.–—-]?\s+([A-Z].{1,70}?)\s*$/i;
// Features under "Level 3: Name" headings. What stands in a table of spells by level goes to the list of prepared ones.
function levels(L){const F=[],S=[];let t=0;for(const l of L){const m=LVL.exec(l);if(m&&!/[.;]$/.test(m[3])){F.push([+(m[1]||m[2]),m[3],'']);t=0;continue}
  if(/level\b.*\bspells?\W*$/i.test(l)&&l.length<50){t=1;continue}const q=t&&/^(\d{1,2})(?:st|nd|rd|th)?[\s:|]+([A-Z].*)$/.exec(l);if(q)S.push(q[1]+': '+q[2].trim());else t=t&&/^(\d{1,2}(st|nd|rd|th)?|spells?|[\w ]*level)$/i.test(l)?t:0;
  if(F.length){const f=F.at(-1);f[2]+=(f[2]?'\n\n':'')+l}}return{F,S}}
const READ={
 feat(L,T){const d={},k=L.findIndex(t=>FKIND.test(t)),p=L.findIndex(t=>/^\W*prerequisites?\s*:/i.test(t)),i=k>=0?k:p;
  if(k>=0){let t=L[k],e=k;while(/\([^)]*$/.test(t)&&L[e+1]&&e<k+3)t+=' '+L[++e];const m=FKIND.exec(t)||FKIND.exec(L[k]);d.k=m[1].replace(/\b[a-z]/gi,(x,j)=>x.toUpperCase()).replace(/(?<=\w)\w+/g,x=>x.toLowerCase());d.req=(m[2]||'').replace(/[)\s]+$/,'').trim();L=[...L.slice(0,k),...L.slice(e+1)]}
  else if(p>=0){d.req=L[p].replace(/^\W*prerequisites?\s*:\s*/i,'');L=[...L.slice(0,p),...L.slice(p+1)]}
  d.n=T||(i>0?above(L,i):short(L[0])?L[0]:'');const at=i>=0?i:d.n?L.indexOf(d.n)+1:0,B=cut(['',...L.slice(at)]).filter(t=>t&&!LEG.test(t)&&t!==d.n);d.x=B.join('\n\n');
  const m=/increase (.{0,140}?)\bscores? (?:of your choice )?by 1\b/i.exec(d.x.replace(/\s+/g,' '));if(m){const A=abil(m[1]);d.inc=A.length?A:[...ABIL]}return d},
 item(L,T){const d={},i=L.findIndex(t=>IKIND.test(t)&&t.length<160);if(i>=0){let t=L[i],e=i;while(/\([^)]*$/.test(t)&&L[e+1]&&e<i+3)t+=' '+L[++e];d.m=up(t.replace(/\s+/g,' ').replace(/^\W+/,'').trim());d.n=T||above(L,i);d.x=cut(['',...L.slice(e+1)]).filter(t=>t&&!LEG.test(t)).join('\n\n')}
  else{d.n=T||(short(L[0])?L[0]:'');d.x=cut(['',...L]).filter(t=>t&&t!==d.n).join('\n\n')}return d},
 bg(L,T){const{o,first}=labels(L,[['ab','ability scores?'],['ft','feat'],['sk','skill proficienc(?:y|ies)'],['tl','tool proficienc(?:y|ies)'],['ln','languages?'],['eq','equipment'],['fx','feature']]),d={n:T||(first>0?above(L,first):short(L[0])&&first?L[0]:'')};
  if(o.ab)d.ab=abil(o.ab).slice(0,3);if(o.ft)d.feat=o.ft.replace(/\s*\(see .*$/i,'').replace(/\W+$/,x=>x.startsWith(')')?')':'').trim();if(o.sk)d.sk=skil(o.sk).slice(0,2);if(o.tl)d.tool=o.tl.replace(/\s*\(see .*?\)/gi,'').replace(/\.$/,'');if(o.eq){const E=gear(o.eq);if(Object.keys(E).length)d.eq=E}const x=L.slice(0,Math.max(0,first)).filter(t=>t.length>50&&!LEG.test(t)&&!BOOK.test(t)).join('\n\n');if(x)d.x=x;return d},
 species(L,T){const{o,first,last}=labels(L,[['ty','creature type\\s*:'],['sz','size\\s*[:.]'],['sp','(?:walking )?speed\\s*[:.]']]),h=L.find(t=>/^.{2,40} traits$/i.test(t)),d={n:T&&T.replace(/ (?:species details|traits)$/i,'')||h?.replace(/ traits$/i,'').replace(/^.*\bspecies /i,'')||(first>0?above(L,first):'')};
  if(o.sz)d.size=(/medium/i.test(o.sz)&&/small/i.test(o.sz)?'Medium or Small':/small/i.test(o.sz)?'Small':/medium/i.test(o.sz)?'Medium':'');if(!d.size)delete d.size;if(/\d/.test(o.sp||''))d.speed=+/\d+/.exec(o.sp)[0];
  const F=[],B=cut(['',...L.slice(last+1)]).filter(Boolean);B.forEach((t,i)=>{let m;
   if(/^(?:as an? .{2,40}, you have|you have) (?:these|the following)/i.test(t)&&!F.length)return;
   if(m=/^\W{0,2}([A-Z][\w']*(?: (?:[A-Z(][\w')-]*|of|the|and|or|in|to|with|a)){0,5})[.:]\s+(?=[A-Z“"•])(.+)$/s.exec(t))F.push([m[1],m[2]]);
   else if(short(t)&&t.length<45&&/^[A-Z]/.test(t)&&!/\t|\d/.test(t)&&B[i+1]&&(B[i+1].length>60||/[.!]$/.test(B[i+1]))&&(!F.length||F.at(-1)[1]))F.push([t,'']);
   else if(F.length){const f=F.at(-1);f[1]+=(f[1]?'\n\n':'')+t}});if(F.length)d.f=F;return d},
 class(L,T){const{o,first}=labels(L,[['pri','primary abilit(?:y|ies)'],['hd','hit (?:point )?di(?:e|ce)'],['save','sav(?:es|ing throw proficienc(?:y|ies)|ing throws)'],['sk','skill proficienc(?:y|ies)|skills'],['wp','weapon proficienc(?:y|ies)|weapons'],['ar','armor training|armor(?: proficienc(?:y|ies))?'],['eq','starting equipment']]),c=L.map(t=>/^core (.{2,30}) traits$/i.exec(t)?.[1]).find(Boolean),d={n:c||T||(first>0?above(L,first):'')};
  if(o.pri){const A=abil(o.pri);if(A.length)d.pri=A.join(/\bor\b/i.test(o.pri)?' or ':' and ')}const h=/d\s?(6|8|10|12)\b/i.exec(o.hd||'');if(h)d.hd=+h[1];if(o.save)d.save=abil(o.save).slice(0,2);
  if(o.sk){const q=/choose (?:any )?(\d|two|three|four)/i.exec(o.sk);if(q)d.skn=+q[1]||{two:2,three:3,four:4}[q[1].toLowerCase()];d.sk=skil(o.sk)}if(o.wp)d.wp=o.wp.replace(/\.$/,'');if(o.ar)d.ar=/^none/i.test(o.ar)?'':o.ar.replace(/\.$/,'');if(o.eq){const E=gear(o.eq);if(Object.keys(E).length)d.eq=E}
  // The features end where the lists of options, spells and subclasses start.
  const at=L.findIndex(t=>LVL.test(t)),end=L.findIndex((t,i)=>i>at&&/^(?:[\w' ]+ )?(?:subclasses|spell list|invocation options|metamagic options|spells)$/i.test(t)),f=at<0?[]:levels(cut(['',...L.slice(at,end<0?undefined:end)]).filter(Boolean)).F;
  if(f.length){d.f=f;const s=f.find(f=>/ subclass$/i.test(f[1]));if(s)d.sl=s[0]}return d},
 sub(L,T){const h=L.findLastIndex(t=>/^(?:[\w' ]+ )?subclass(?:es)?$/i.test(t)&&!LVL.test(t)),A=L.slice(h+1),at=A.findIndex(t=>LVL.test(t)),q=levels(cut(['',...A.slice(Math.max(0,at))]).filter(Boolean)),d={n:T||(at>0?A.slice(0,at).find(short)||'':'')};
  if(at>=0)d.f=q.F;if(q.S.length)d.alw=q.S.join('\n');const c=Object.keys(CLASSES).find(k=>new RegExp('\\b'+k+'\\b(?: subclass| level)','i').test(L.join('\n')));if(c)d.cls=c;return d}};
// What the text says about an entry of that kind. Only what was found is given.
function read(kind,raw,title=''){const L=(Array.isArray(raw)?raw:lines(tabbed(String(raw||'').replace(/\r/g,'')))).map(t=>t.replace(/[ \t]+/g,' ').trim()).filter(Boolean),d=READ[kind](L,title);d.n=String(d.n||'').replace(/\s*\(?legacy\)?$/i,'').trim().slice(0,60);
 for(const k of Object.keys(d))if(d[k]===''||d[k]===undefined||Array.isArray(d[k])&&!d[k].length)delete d[k];return d}
// ---- a list of names, copied from a web page ----
function list(kind,raw){let L=lines(raw).flatMap(t=>t.split('\t')).map(t=>t.replace(/\s+/g,' ').trim()).filter(Boolean);const O=[],put=(n,s,old,d)=>{n=n.replace(/\s*\(?legacy\)?$/i,'').trim();if(n&&n.length<=60&&!UA.test(s)&&!UA.test(n))O.push({n,s,old:old?1:0,d})};
 if(kind==='sub')for(const t of L){const n=t.replace(/^[\s•*·\d.)-]+/,'');if(short(n)&&!LVL.test(n))put(n,'',0,{})}
 else if(kind==='species'||kind==='class'){const A=L.map((t,i)=>{const m=/^view (.+?) details$/i.exec(t);return m&&[i,m[1]]}).filter(Boolean);let from=0;
  for(const[i,n]of A){const B=L.slice(from,i),j=B.findLastIndex(t=>t.toLowerCase()===n.toLowerCase()),C=B.slice(j+1);from=i+1;const s=C.find(t=>BOOK.test(t)&&t.length<70)||'',old=C.some(t=>LEG.test(t));
   if(kind==='class'){const q=READ.class(C,n);put(n,s,old,{pri:q.pri,hd:q.hd,save:q.save})}
   else{const k=C.findIndex(t=>/ traits\b/i.test(t)),t=k<0?'':C.slice(k).join(' ').replace(/^.*? traits\W*/i,'');put(n,s,old,{f:t.split(/,\s*/).map(x=>x.trim()).filter(x=>x&&x.length<60&&!/^(?:ability score increases?|age|alignment|size|speed|languages?|creature type)$/i.test(x)).map(x=>[x,''])})}}}
 else if(kind==='item'){const R=new RegExp('^(.*?)\\s*\\b('+RAR+')$','i');for(let i=0;i<L.length;i++){const m=R.exec(L[i]);if(!m)continue;let j=i+1,old=0;while(L[j]&&LEG.test(L[j])){old=1;j++}const t=IKIND.exec(L[j]||'');if(!t||L[j].length>90)continue;let n=m[1],b=i-1;if(!n){while(b>=0&&LEG.test(L[b])){old=1;b--}n=L[b]||''}if(!n||UI.test(n))continue;
   const a=L.slice(j+1,j+4).find(x=>/^(?:required|[—–-]+)/i.test(x));put(n,'',old,{m:`${up(L[j])}, ${m[2].toLowerCase()}${/^req/i.test(a||'')?' (requires attunement)':''}`});i=j}}
 else{const head=L.findLastIndex(t=>/^reset all filters$/i.test(t));L=L.slice(head+1);const S=[];
  L.forEach((t,i)=>{if(!(BOOK.test(t)&&t.length<70&&!/[.]$/.test(t)||kind==='bg'&&/^(?:feat|feature|ability)\s*:/i.test(L[i+1]||'')&&i))return;let j=i-1,old=0;while(j>=0&&LEG.test(L[j])){old=1;j--}const n=L[j];if(!n||UI.test(n)||BOOK.test(n)||n.length>60||S.length&&j<=S.at(-1).i)return;S.push({i,n,s:t,old,j})});
  S.forEach((r,k)=>{const C=L.slice(r.i+1,S[k+1]?.j??Math.min(L.length,r.i+8)),old=r.old||C.some(t=>LEG.test(t));
   if(kind==='bg'){const f=C.find(t=>/^feat\s*:/i.test(t)),s=C.find(t=>!/:/.test(t)&&skil(t).length);put(r.n,r.s,old,{...(f?{feat:f.replace(/^feat\s*:\s*/i,'')}:{}),sk:s?skil(s).slice(0,2):[]})}
   else{const g=C.join(', '),k=['Epic Boon','Fighting Style','Origin','General'].find(k=>new RegExp('(?:^|, )'+k+'(?:,|$)','i').test(g))||'General',q=C.map(t=>/^prerequisites?\s*:\s*(.*)$/i.exec(t)?.[1]).find(Boolean);put(r.n,r.s,old,{k,...(q?{req:q}:{})})}})}
 // One that stands there twice, in its old and its new version, is one entry: the new one.
 const B=new Map();for(const o of O){const k=o.n.toLowerCase().replace(/[^a-z0-9+]/g,''),w=B.get(k);if(!w||w.old&&!o.old)B.set(k,o)}return[...B.values()]}
return{read,list,gear}})();
if(typeof module!=='undefined')module.exports=ENTRY;
