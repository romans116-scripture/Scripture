// All verse indices use the canonical ordering in text.js.
const trail=[]
const bookOf=i=>C[V[i][0]][0]
function inScope(i){
 const b=bookOf(i)
 return scope==='all'||(scope==='ot'?b<39:scope==='nt'?b>=39:b===Number(scope))
}
function trailButton(){
 return trail.length?'<button id=trail class=pill onclick="returnToSource()">← Back to '+ref(trail[trail.length-1])+'</button>':''
}
function returnToSource(){
 const i=trail.pop()
 go(V[i][0],i,true)
}
function follow(source,target){
 const note=$('textarea')
 if(note&&note.value!==((saved[source]||{}).n||'')&&!confirm('Discard the unsaved note and open this passage?'))return
 trail.push(source)
 go(V[target][0],target,true)
}
function related(i){
 const count=links[i].length/2
 if(!count)return '<small>No cross-references listed for this verse.</small>'
 return '<details class=study ontoggle="if(this.open)renderLinks('+i+',this)"><summary>Cross-references · '+count+'</summary><small>Ranked by OpenBible.info votes</small><div></div></details>'
}
function renderLinks(i,box){
 const list=box.querySelector('div')
 if(list.childElementCount)return
 const ids=links[i]
 for(let n=0;n<ids.length;n+=2){
  const a=ids[n],b=ids[n+1]
  const suffix=a===b?'':'–'+(V[a][0]===V[b][0]?V[b][1]:ref(b))
  list.insertAdjacentHTML('beforeend','<div class=related><b>'+ref(a)+suffix+'</b><p>'+V[a][2]+'</p>'+
   (a<b?'<details ontoggle="if(this.open)expandRange(this,'+a+','+b+')"><summary>Read full passage</summary></details>':'')+
   '<button class=pill onclick="follow('+i+','+a+')">Open '+ref(a)+' →</button></div>')
 }
}
function expandRange(box,a,b){
 if(box.childElementCount>1)return
 for(let j=a+1;j<=b;j++)box.insertAdjacentHTML('beforeend','<p><sup>'+ref(j)+'</sup>'+V[j][2]+'</p>')
}
const fmt=n=>n.toLocaleString()
let words=[],wordScope=null
function refreshWords(){
 if(wordScope===scope)return
 const counts=new Map()
 for(let i=0;i<V.length;i++){
  if(!inScope(i))continue
  for(const word of V[i][2].toLowerCase().match(/[a-z]+/g)||[]){
   let row=counts.get(word)
   if(!row){row={word,count:0,verses:0,last:-1};counts.set(word,row)}
   row.count++
   if(row.last!==i){row.verses++;row.last=i}
  }
 }
 words=Array.from(counts.values())
 wordScope=scope
}
function dictionary(){
 refreshWords()
 sheet('Word frequencies','<p class=hint>'+safe($('select').selectedOptions[0].textContent)+' · Tap a word to find its verses.</p>'+
 '<input id=prefix type=search placeholder="Starts with…" oninput="filterWords()">'+
 '<div class=row><select id=sort aria-label="Sort words" onchange="filterWords()"><option>Most frequent</option><option>Least frequent</option><option>A to Z</option></select>'+
 '<select id=minimum aria-label="Minimum occurrences" onchange="filterWords()">'+[1,2,5,10,50,100,500].map(n=>'<option value='+n+'>'+n+'+ uses</option>').join('')+'</select></div>'+
 '<small id=total></small><div id=dictionary></div>')
 filterWords()
}
let filtered=[]
function filterWords(){
 const prefix=$('#prefix').value.toLowerCase().trim(),min=Number($('#minimum').value)
 const direction=[-1,1,0][$('#sort').selectedIndex]
 filtered=words.filter(r=>r.word.startsWith(prefix)&&r.count>=min)
 filtered.sort((a,b)=>direction*(a.count-b.count)||a.word.localeCompare(b.word))
 $('#total').textContent=fmt(filtered.length)+' words · '+fmt(filtered.reduce((n,r)=>n+r.count,0))+' occurrences'
 $('#dictionary').innerHTML=''
 wordPage(0)
 $('#dictionary').scrollTop=0
}
function wordPage(start){
 $('#nextWords')?.remove()
 $('#dictionary').insertAdjacentHTML('beforeend',filtered.slice(start,start+60).map((r,j)=>
  '<button class=stat onclick="wordSearch('+(j+start)+')"><b>'+r.word+'</b><small>'+fmt(r.count)+' uses · '+fmt(r.verses)+' verses</small></button>').join('')+
 (filtered.length>start+60?'<button id=nextWords onclick="wordPage('+(start+60)+')">More words</button>':''))
}
function wordSearch(j){
 const word=filtered[j].word
 dismiss()
 $('input').value=word
 run()
 window.scrollTo(0,0)
}
let groups,visibleHits
function summarize(){
 groups=new Map()
 const re=patterns.length?new RegExp(patterns.join('|'),'gi'):null
 let total=0
 for(const i of hits){
  const book=bookOf(i)
  if(!groups.has(book))groups.set(book,{ids:[],count:0})
  const row=groups.get(book)
  row.ids.push(i)
  const count=re?(V[i][2].match(re)||[]).length:0
  row.count+=count
  total+=count
 }
 const max=Math.max(1,...Array.from(groups.values(),r=>r.ids.length))
 const stats=(n,v)=> (re?fmt(n)+' occurrences · ':'')+fmt(v)+(v===1?' verse':' verses')
 $('#results').innerHTML='<p><b>'+stats(total,hits.length)+'</b></p>'+
 (hits.length?'<details class=study id=groups><summary>By book · '+groups.size+'</summary>'+
 Array.from(groups,([b,r])=>'<button style="--share:'+100*r.ids.length/max+'%" onclick="bookHits('+b+')">'+B[b]+'<small>'+stats(r.count,r.ids.length)+'</small></button>').join('')+'</details>':'<small>Try another search or a wider book filter.</small>')+
 '<div id=activeBook></div><div id=list></div><button id=more class=pill onclick="more()">Show more</button>'
 bookHits()
}
function bookHits(b){
 if($('#groups'))$('#groups').open=false
 visibleHits=b===undefined?hits:groups.get(b).ids
 $('#activeBook').innerHTML=b===undefined?'':'<button class=pill onclick="bookHits()">'+B[b]+' · '+visibleHits.length+' ×</button>'
 offset=0
 $('#list').innerHTML=''
 more()
}
function more(){
 $('#list').insertAdjacentHTML('beforeend',visibleHits.slice(offset,offset+40).map(i=>item(i)).join(''))
 offset+=40
 $('#more').hidden=offset>=visibleHits.length
}
