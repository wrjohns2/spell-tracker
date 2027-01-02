// A browser gives a web app only a few megabytes of its simple storage. Added spells and database entries can need more,
// so a large library is kept in the browser's database instead, and the characters stay where they were.
window.KEEP=(()=>{
 const wait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('No answer')),ms))]);
 // Opened anew each time: a phone may drop a connection while the app is in the background.
 const run=(mode,f)=>wait(new Promise((ok,no)=>{const o=indexedDB.open('spell-tracker-big',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onerror=()=>no(o.error);
  o.onsuccess=()=>{const d=o.result;try{const t=d.transaction('kv',mode),r=f(t.objectStore('kv'));t.oncomplete=()=>{d.close();ok(r.result)};t.onabort=t.onerror=()=>{d.close();no(t.error||r.error)}}catch(e){d.close();no(e)}}}),15e3);
 return{get:()=>run('readonly',s=>s.get('lib')),put:x=>run('readwrite',s=>s.put(x,'lib'))}})();
(async()=>{const src=document.currentScript?.dataset.app||'app.js';let big=false;try{big=(localStorage.getItem('spell-tracker-app')||'').startsWith('{"ext":')}catch{}
 const go=()=>{const s=document.createElement('script');s.src=src;document.body.append(s)};
 if(!big)return go();
 for(let i=0;;i++)try{window.KEPT=await KEEP.get()||null;return go()}catch{if(i>1)break}
 // Starting without the library would save over it, so the app waits instead.
 document.querySelector('.scr').innerHTML='<div style="padding:20px"><p>Your saved spells and database could not be read just now. Nothing is lost. Close the app fully and open it again.</p><button class="btn go" onclick="location.reload()">Try again</button></div>'})();
