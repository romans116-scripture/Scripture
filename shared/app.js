let draftSheet=null
const $=q=>document.querySelector(q),main=$('main'),shade=$('#shade'),L=localStorage
let chapter=+L.chapter||0,page=0,saved=JSON.parse(L.saved||'{}'),query='',scope='all',hits=[],patterns=[],offset=0,returnY=0
const paths=['M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21','M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6','M6 3H18V21L12 17L6 21Z','M3 7H8M12 7H21M3 17H13M17 17H21M12 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0']
const icon=i=>'<svg viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>',titles=['Read','Search','Saved','Settings']
const name=c=>B[C[c][0]]+' '+C[c][1],ref=i=>name(V[i][0])+':'+V[i][1],end=c=>C[c+1]?C[c+1][2]:V.length
const safe=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
function applyReadingPreferences(){document.body.className=L.theme||'';document.body.style.setProperty('--size',(L.size||21)+'px')}
function dismiss(){if(draftSheet){shade.replaceChildren(draftSheet);draftSheet=null;return}shade.innerHTML='';document.body.style.overflow=''}
function sheet(title,s){document.body.style.overflow='hidden';shade.innerHTML='<section><div class=row><b>'+title+'</b><button onclick="dismiss()" aria-label="Close">✕</button></div>'+s+'</section>'}
function back(){if(shade.innerHTML)dismiss();else if(page)show(0);else books()}
function show(p){
 draftSheet=null;dismiss();page=p
 $('header').innerHTML='<b style="color:var(--ac)">'+icon(0)+' &nbsp;Scripture</b><span class=eyebrow>KJV</span><button onclick="show(3)" style="font:21px Georgia">Aa</button>'
 $('nav').innerHTML=titles.map((t,i)=>'<button class="'+(i===p?'on':'')+'" onclick="show('+i+')">'+icon(i)+t+'</button>').join('')
 main.innerHTML=p?'<h1>'+titles[p]+'</h1>':''
 if(!p)read()
 if(p===1)searchPage()
 if(p===2)main.innerHTML+=Object.keys(saved).map(Number).map(i=>item(i,true)).join('')||'<p class=hint>Tap any verse while reading to bookmark it, highlight it or add a note.</p>'
 if(p===3)settings()
 window.scrollTo(0,p?0:returnY)
}
function books(){sheet('Choose a book',B.map((b,i)=>(i===0||i===39?'<p class=eyebrow>'+(i?'New':'Old')+' Testament</p>':'')+'<button class=hit onclick="chapters('+i+')">'+b+'</button>').join(''))}
function chapters(b){sheet(B[b],'<p class=eyebrow>Chapter</p><div class=grid>'+C.map(([k,n],i)=>k===b?'<button onclick="go('+i+')">'+n+'</button>':'').join('')+'</div>')}
function go(c,i,linked=false){if(!linked)trail.length=0;chapter=c;L.chapter=c;returnY=0;L.y=0;show(0);if(i!=null){let el=$('#v'+i);window.scrollTo(0,el.offsetTop-95);el.animate([{background:'#e9c96388'},{background:'transparent'}],2400)}}
function arrows(){return '<div class=row><button aria-label="Previous chapter" '+(!chapter?'disabled':'')+' onclick="go(chapter-1)">←</button><button class=pill onclick="books()">'+name(chapter)+' ⌄</button><button aria-label="Next chapter" '+(chapter===C.length-1?'disabled':'')+' onclick="go(chapter+1)">→</button></div>'}
function read(){
 let s=arrows()+'<center style="margin:34px 0"><div class=eyebrow>'+B[C[chapter][0]]+'</div><h1>Chapter '+C[chapter][1]+'</h1></center><div id=verses>'
 for(let i=C[chapter][2];i<end(chapter);i++){
 let a=saved[i]||{}
 s+='<p id=v'+i+' onclick="edit('+i+')" class="'+(a.h?'marked':'')+'"><sup>'+V[i][1]+(a.b?' ◆':'')+(a.n?' ✎':'')+'</sup>'+V[i][2]+'</p>'
 }
 main.innerHTML=trailButton()+s+'</div>'+arrows()
}
function edit(i){let a=saved[i]||{}
 sheet(ref(i),'<p>'+V[i][2]+ '</p>'+related(i)+copyButtons(i)+'<button class=copy onclick="selectVerses('+i+')">Select multiple verses</button><div class=row><label><input style="width:auto" type=checkbox id=b '+(a.b?'checked':'')+'> Bookmark</label><label><input style="width:auto" type=checkbox id=h '+(a.h?'checked':'')+'> Highlight</label></div><textarea rows=4 placeholder="Personal note"></textarea><div class=row><button onclick="dismiss()">Cancel</button><button class=pill onclick="store('+i+')">Save changes</button></div>')
 $('textarea').value=a.n||''
}
function store(i){let b=$('#b').checked,h=$('#h').checked,n=$('textarea').value.trim();if(b||h||n)saved[i]={b,h,n};else delete saved[i];L.saved=JSON.stringify(saved);dismiss();read()}
function settings(){
 main.innerHTML+='<p>Appearance</p><div class=row>'+['Light','Sepia','Dark'].map((t,i)=>'<button class="'+(document.body.className===['','paper','dark'][i]?'on':'')+'" onclick="theme('+i+')">'+t+'</button>').join('')+'</div><p>Text size</p><input type=range min=16 max=32 value="'+(L.size||21)+'" oninput="L.size=this.value;applyReadingPreferences()"><p style="font:var(--size)/1.6 Georgia">'+V[0][2]+'</p><hr><p class=hint>King James Version · 66 books · 31,102 verses<br>Text from github.com/aruljohn/Bible-kjv<br>All reading data stays on this device.</p><h3>Privacy</h3><p class=hint>Scripture works offline without accounts, ads, analytics or tracking. Bookmarks, highlights and notes are stored locally. Copy sends only your selected verses and optional reference to the system clipboard. Your keyboard or other apps with clipboard access may see that text. Scripture never reads the clipboard.</p><details><summary>Text source license</summary><pre id=license></pre></details>'
 main.insertAdjacentHTML('beforeend','<details><summary>Cross-reference credits</summary><p class=hint>OpenBible.info, 7 December 2026 · www.openbible.info/labs/cross-references/ · CC BY 4.0 · creativecommons.org/licenses/by/4.0/</p><p class=hint>Mapped to the KJV, filtered for valid ranges and nonnegative scores, deduplicated and ranked by votes. These study suggestions come from multiple sources, including the Treasury of Scripture Knowledge.</p></details>')
 main.insertAdjacentHTML('beforeend','<details><summary>Open source</summary><p>Scripture by romans116 · GPL-3.0-or-later · gnu.org/licenses/gpl-3.0.html</p><p>Contact romans116-support@proton.me for support or source code.</p></details>')
 $('#license').textContent=license
}
function theme(i){L.theme=['','paper','dark'][i];applyReadingPreferences();show(3)}
const license="MIT License\n\nCopyright (c) 2019 Arul John\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n";
function item(i,stored=false){
 let t=V[i][2]
 if(!stored&&patterns.length)t=t.replace(new RegExp(patterns.join('|'),'gi'),'<mark>$&</mark>')
 return '<button class=hit onclick="go('+V[i][0]+','+i+')"><b>'+ref(i)+'</b>'+t+(stored&&saved[i].n?'<br><small>'+safe(saved[i].n)+'</small>':'')+'</button>'
}
function searchPage(){
 main.innerHTML+='<form onsubmit="event.preventDefault();run()"><div class=row><input type=search placeholder="Word, phrase or reference" aria-label="Search Bible"><button style="margin-bottom:12px" class=pill>Find</button></div><select aria-label="Search within" onchange="scope=this.value;if(query)run()"><option value=all>Entire Bible</option><option value=ot>Old Testament</option><option value=nt>New Testament</option>'+B.map((b,i)=>'<option value="'+i+'">'+b+'</option>').join('')+'</select></form><button class=pill onclick="dictionary()">Word frequencies</button><div id=results></div>'
 $('select').value=scope;$('input').value=query
 if(query)run();else examples()
}
function examples(){$('#results').innerHTML='<p class=eyebrow>Try a search</p>'+['faith','"in the beginning"','faith AND works','faith OR belief','love NOT money','righteous*','John 3:16','Romans 8:28-39'].map(s=>'<button class=hit onclick="example(this)">'+s+'</button>').join('')}
function example(btn){$('input').value=btn.textContent;run()}
function lookup(s){
 patterns=[]
 let r=s.match(/^(.+?)\s*(\d+)(?::(\d+)(?:[-–](\d+))?)?$/)
 if(r){
 let book=r[1].trim().toLowerCase().replace(/^psalm$/,'psalms')
 let c=C.findIndex(([b,n])=>B[b].toLowerCase()===book&&n===+r[2])
 if(c<0)return []
 let first=C[c][2],lo=r[3]?+r[3]:1,hi=r[4]?+r[4]:r[3]?lo:end(c)-first
 if(!lo||first+hi>end(c)||hi<lo)return []
 return Array.from({length:hi-lo+1},(_,j)=>first+lo-1+j)
 }
 let total=new Set(),set=null,neg=false
 for(let token of s.match(/"[^"]+"|[a-z]+\*?/gi)||[]){
 if(token==='AND')continue
 if(token==='NOT'){neg=true;continue}
 if(token==='OR'){if(set)set.forEach(i=>total.add(i));set=null;continue}
 let words=token.toLowerCase().match(/[a-z]+/g)
 if(!words)continue
 let prefix=token.endsWith('*'),w=words[0],pat='\\b'+words.join('[^a-z]+')+(prefix?'[a-z]*':'')+'\\b'
 if(!neg)patterns.push(pat)
 let ids=new Set()
 if(prefix){for(let k of Object.keys(I))if(k.startsWith(w))I[k].forEach(i=>ids.add(i))}
 else if(Object.prototype.hasOwnProperty.call(I,w)){let re=new RegExp(pat,'i');for(let i of I[w])if(words.length===1||re.test(V[i][2]))ids.add(i)}
 if(!set)set=neg?new Set(V.keys()):ids
 for(let i of set)if(ids.has(i)===neg)set.delete(i)
 neg=false
 }
 if(set)set.forEach(i=>total.add(i))
 return Array.from(total).sort((a,b)=>a-b)
}
function run(){
 $('input').blur();query=$('input').value.trim()
 if(!query)return examples()
 if(query.length>180){$('#results').textContent='Use a shorter query.';return}
 hits=lookup(query).filter(inScope)
 summarize()
}

applyReadingPreferences();returnY=+L.y||0;show(0)
window.addEventListener('scroll',()=>{if(!page&&!shade.innerHTML){returnY=scrollY;L.y=scrollY}})

function copyButtons(i){
 const multiple=i===undefined
 const ids=multiple?'selectedIds()':'['+i+']'
 return '<button class="pill copy" onclick="copyPassage('+ids+',false)">Copy '+(multiple?'verses':'verse')+'</button>'+
        '<button class="pill copy" onclick="copyPassage('+ids+',true)">Copy with reference</button>'
}
function selectedIds(){
 return Array.from(document.querySelectorAll('#choices input:checked'),el=>Number(el.value))
}
function updateCount(){
 const count=selectedIds().length
 $('.multi b').textContent=count+' selected'
 document.querySelectorAll('.multi .copy').forEach(btn=>btn.disabled=!count)
}
function selectVerses(i){
 draftSheet=shade.firstElementChild
 const c=V[i][0]
 let rows=''
 for(let j=C[c][2];j<end(c);j++){
  rows+='<label class=choice><input type=checkbox onchange="updateCount()" value="'+j+'" '+(i===j?'checked':'')+'><span><sup>'+V[j][1]+'</sup>'+V[j][2]+'</span></label>'
 }
 sheet('Select verses','<div id=choices>'+rows+'</div><div>'+copyButtons()+'</div>')
 $('section').className='multi'
 updateCount()
 $('#choices input:checked').scrollIntoView({block:'center'})
}
function passage(ids,withReference){
 const text=ids.map(i=>V[i][2]).join('\n')
 if(!withReference)return text
 const ranges=[]
 for(let j=0;j<ids.length;j++){
  const first=V[ids[j]][1]
  while(ids[j+1]===ids[j]+1)j++
  const last=V[ids[j]][1]
  ranges.push(first===last?String(first):first+'–'+last)
 }
 return text+'\n\n— '+name(V[ids[0]][0])+':'+ranges.join(', ')+' (KJV)'
}
let notice
async function copyPassage(ids,withReference){
 if(!ids.length)return
 const text=passage(ids,withReference)
 try{
  if(location.href==='file:///android_asset/index.html'){
   if(window.prompt('scripture.copy',text)!=='ok')throw Error()
  }else if(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.copyVerse){
   await window.webkit.messageHandlers.copyVerse.postMessage(text)
  }else await navigator.clipboard.writeText(text)
  if($('#choices'))dismiss()
  $('#status').textContent='Copied to clipboard'
 }catch(e){
  $('#status').textContent='Could not copy. Please try again.'
 }
 clearTimeout(notice)
 notice=setTimeout(()=>$('#status').textContent='',1800)
}
