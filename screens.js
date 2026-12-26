const panel=$('panel'),paths={notice:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4ZM10 20q2 3 4 0',

eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
people:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20q0-6 7-6t7 6M16 5q5 3 0 6m2 3q4 1 4 6',
help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3h.01',
game:'M3 5h5l5 7-5 7H3l5-7zm12 0h6l-5 7 5 7h-6l-4-5',
cash:'M4 7l13-4a1 1 0 0 1 1 1v3M4 7h15q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2m16 4h-5a2.5 2.5 0 0 0 0 5h5M17 13.5h.1',
history:'M3 9a9 9 0 1 1 .4 7M3 4v5h5m4-2v5l3.5 2',
profile:'M16 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 19q0-5 8-5t8 5q0 1-2 1H6q-2 0-2-1',
share:'M9 8V4h11v11h-4M4 9h11v11H4z',
shield:'M12 2l8 4v6q-1 7-8 10-7-3-8-10V6zM8 12l3 3 5-6',
next:'M9 5l7 7-7 7',back:'M19 12H4m6-7-7 7 7 7',
sound:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4'
}
const artUri=svg=>'data:image/svg+xml,'+encodeURIComponent(svg)
const artImg=(src,cls='art')=>'<img alt="" class="'+cls+'" src="'+src+'">'
const faces=['Flamme','Azur','Kiwi','Prune','Corail','Givre','Moka','Menthe','Soleil'].map((name,i)=>{
const c=['#ff862b','#2aa7ff','#9bcc31','#b678ff','#ff4646','#c1d8e7','#b47952','#30dcb3','#ffcf40'][i]
const ears=['M14 41Q4 21 10 10L36 26M86 41Q96 21 90 10L64 26','M12 41Q17 22 5 8Q31 12 36 26M88 41Q83 22 95 8Q69 12 64 26','M42 20Q24 10 48 4L59 22'][i%3]
const eyes=i===2||i===7?[50]:[32,68]
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="c" cx=".43" cy=".3" r=".7"><stop stop-color="#fff" stop-opacity=".46"/><stop offset=".48" stop-color="${c}"/><stop offset="1" stop-color="#100a18" stop-opacity=".76"/></radialGradient></defs><g fill="${c}" stroke="#090c12" stroke-width="4" stroke-linejoin="round"><path d="${ears}"/><ellipse cx="50" cy="55" rx="45" ry="41"/></g><ellipse cx="50" cy="55" rx="43" ry="39" fill="url(#c)"/><path d="M25 33Q45 10 76 32Q49 21 25 33" fill="white" opacity=".45"/>${eyes.map(x=>`<g transform="translate(${x} 51) scale(${eyes.length===1?1.39:1})"><ellipse rx="16" ry="18" fill="#fff9ec" stroke="#251922" stroke-width="3"/><circle r="12" fill="#121827"/><circle r="9" fill="none" stroke="${c}" stroke-width="3"/><circle cx="-4" cy="-5" r="4" fill="white"/><circle cx="4" cy="4" r="1.7" fill="white"/></g>`).join('')}${i%3===1?'<path d="M17 31L45 40M83 31L55 40" stroke="#14141b" stroke-width="6" stroke-linecap="round"/>':''}<path d="${i%2?'M39 75Q51 79 62 73Q55 87 39 75':'M37 74Q50 79 63 74Q52 94 37 74'}" fill="#301319" stroke="#1a0e15" stroke-width="2" stroke-linejoin="round"/><path d="M46 80Q51 77 55 80Q51 84 46 80" fill="#ff8279"/></svg>`
return {name,src:artUri(svg)}
})
const faceKey=()=>'bxFace:'+pseudo.textContent.toLowerCase()
const chosenFace=()=>faces[Number(localStorage.getItem(faceKey()))]||faces[0]
function paintFace(){
const img=artImg(chosenFace().src,'mascot')
avatar.innerHTML=img

}
const artPaths={
cash:'<path d="M5 16L34 5v25H5Z" fill="#fff1dc"/><rect x="4" y="13" width="38" height="28" rx="5"/><rect x="23" y="21" width="21" height="12" rx="5" fill="#fff1dc"/><circle cx="30" cy="27" r="2"/>',
history:'<path d="M10 6h26v33l-5-3-5 3-5-3-5 3-6-3Z" fill="#fff4e9"/><path d="M16 14h14M16 21h8"/><circle cx="33" cy="32" r="11"/><path d="M33 26v7l5 2" fill="none" stroke="#fff4df"/>',
sound:'<path d="M5 20h7L24 9v31L12 29H5Z"/><path d="M31 16q9 8 0 16m6-22q14 14 0 28" fill="none" stroke="#fff1db" stroke-width="4"/>',
people:'<rect x="7" y="20" width="34" height="22" rx="3"/><path d="M24 17C-5 16 15-6 24 17C33-6 53 16 24 17M4 16h40v9H4ZM20 16h8v26h-8Z" fill="#fff4df"/>',
shield:'<path d="M24 4L42 11Q42 36 24 44Q6 36 6 11Z"/><path d="M15 23l7 7 11-13" stroke="#fff4df" fill="none" stroke-width="5"/>',
help:'<circle cx="24" cy="24" r="19" fill="#fff4df"/><path d="M16 19a8 8 0 1 1 10 8v2m0 6h.1" fill="none" stroke-width="4"/>'
}
const art={}
for(const [k,v] of Object.entries(artPaths))art[k]=artUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="#dd814e" stroke="#ffaf77" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+v+'</svg>')

function transactionMark(k){
 const incoming=k==='deposit'
 return '<svg class="moneyMark" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 14v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" opacity=".68"/><path d="'+(incoming?'M12 3v12m-4.5-4.5L12 15l4.5-4.5':'M12 15V3m-4.5 4.5L12 3l4.5 4.5')+'"/></svg>'
}
const icon=k=>k==='deposit'||k==='withdraw'?transactionMark(k):art[k]?artImg(art[k]):lineIcon(k)
const lineIcon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const eyeButton=document.createElement('button')
eyeButton.id='gameEye'
wallet.after(eyeButton)
function bindEye(b){
 b.innerHTML=icon('eye')
 b.classList.toggle('masked',discreet)
 b.setAttribute('aria-label',discreet?'Afficher le solde':'Masquer le solde')
 b.onclick=()=>{discreet=!discreet;localStorage.setItem('bxMask',discreet?'1':'0');showBalance();bindEye(eyeButton);if(panel.open&&currentView==='cash')page('cash')}
}
bindEye(eyeButton)
document.querySelectorAll('.transfers button').forEach(b=>b.insertAdjacentHTML('afterbegin',transactionMark(b.dataset.page)))
let currentView='',ticket=0,records
const link=(k,n,g=k)=>'<button class="item" data-page="'+k+'">'+lineIcon(g)+'<span>'+n+'</span>'+icon('next')+'</button>'
const item=(a,b)=>'<div class="item"><span>'+a+'</span><b>'+b+'</b></div>'
const btn=(n,k,style='primary')=>'<button class="'+style+'" data-page="'+k+'">'+n+'</button>'
const date=n=>new Date(n).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Africa/Ouagadougou'})
const amountNet=n=>'<b class="'+(n>0?'positive':'negative')+'">'+(n>0?'+':'')+fmt(n)+'</b>'
const logRows=arr=>arr.length?arr.map((a,i)=>'<button class="item" data-page="detail'+records.indexOf(a)+'"><span>Fil '+names[a.wire]+'<div class="hint">'+date(a.cycle*24000+20000)+'</div></span>'+amountNet(a.pay-a.stake)+icon('next')+'</button>').join(''):'<div class="item">Aucune partie enregistrée.</div>'
const stack=h=>'<div class="stack">'+h+'</div>'
const sheet=document.createElement('div')
sheet.className='sheet'
panel.append(sheet)
const header=(t,content,back='game')=>{sheet.innerHTML='<header><button aria-label="Retour" data-page="'+back+'">'+icon('back')+'</button><h2>'+t+'</h2></header>'+content;sheet.scrollTop=0;if(!reduceFX)sheet.animate([{opacity:.45,transform:'translateY(13px) scale(.985)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.25,1)'})}
$('dock').innerHTML=Object.entries({game:'Jeu',cash:'Portefeuille',history:'Historique',sound:'Sons et effets',profile:'Compte'}).map(([k,n])=>'<button data-page="'+k+'">'+lineIcon(k)+'<span>'+n+'</span></button>').join('')
const rail=$('dock')
const tabsGlass=[...rail.querySelectorAll('button')]
rail.setAttribute('role','navigation')
rail.setAttribute('aria-label','Navigation principale')
const bead=document.createElement('i')
bead.setAttribute('aria-hidden','true')
rail.append(bead)
let navTimer,held=null,dragged=false,navX=0
const middle=b=>b.offsetLeft+b.offsetWidth/2
const nearest=x=>tabsGlass.reduce((b,a)=>Math.abs(middle(a)-x)<Math.abs(middle(b)-x)?a:b)
function flowTo(x,instant=false){
 const prev=navX
 navX=x
 const target=nearest(x)
 tabsGlass.forEach(b=>b.classList.toggle('lit',b===target))
 bead.style.left=x+'px'
 bead.getAnimations().forEach(a=>a.cancel())
 if(!instant&&!reduceFX&&prev){
 const delta=prev-x
 const stretch=1+Math.min(.7,Math.abs(delta)/150)
 bead.animate([{transform:'translateX('+delta+'px)'},{transform:'translateX('+delta*.47+'px) scale('+stretch+',.82)',offset:.34},{transform:'translateX('+(-delta*.035)+'px) scale(.94,1.06)',offset:.75},{transform:'none'}],{duration:330,easing:'cubic-bezier(.26,.65,.36,1)'})
 }
}
const gameHome=rail.parentNode
function activeTab(){
 const k=panel.open?currentView:'game'
 return ['deposit','withdraw','cash'].includes(k)?'cash':
 k==='history'||k.startsWith('detail')?'history':
 k==='prefs'?'sound':k==='game'||k==='rules'?'game':'profile'
}
function alignNav(instant=false){
 const key=activeTab()
 for(const b of tabsGlass){
  if(b.dataset.page===key)b.setAttribute('aria-current','page')
  else b.removeAttribute('aria-current')
 }
 const x=middle(tabsGlass.find(b=>b.dataset.page===key))
 if(x!==navX||instant)flowTo(x,instant)
}
function returnHome(){clearTimeout(navTimer);alignNav()}
new ResizeObserver(()=>alignNav(true)).observe(rail)
alignNav(true)
function navigateGlass(b){
 clearTimeout(navTimer)
 const k=b.dataset.page
 if(navX!==middle(b))flowTo(middle(b))
 const open=()=>page(k)
 if(reduceFX||k==='game')open()
 else navTimer=setTimeout(open,dragged?45:90)
}
rail.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 clearTimeout(navTimer)
 held={id:e.pointerId,x:e.clientX}
 dragged=false
 rail.setPointerCapture(e.pointerId)
 rail.classList.add('pressed')
 flowTo(middle(nearest(e.clientX-rail.getBoundingClientRect().left)))
})
rail.addEventListener('pointermove',e=>{
 if(held?.id!==e.pointerId)return
 if(Math.abs(e.clientX-held.x)>5)dragged=true
 if(dragged)flowTo(Math.max(middle(tabsGlass[0]),Math.min(middle(tabsGlass[4]),e.clientX-rail.getBoundingClientRect().left)),true)
})
rail.addEventListener('pointerup',e=>{
 if(held?.id!==e.pointerId)return
 held=null
 rail.classList.remove('pressed')
 const r=rail.getBoundingClientRect()
 if(e.clientY<r.top-20||e.clientY>r.bottom+20)returnHome()
 else navigateGlass(nearest(e.clientX-r.left))
})
rail.addEventListener('pointercancel',()=>{held=null;rail.classList.remove('pressed');returnHome()})
rail.addEventListener('click',e=>{
 e.stopPropagation()
 const b=e.target.closest('button')
 if(!e.detail&&b)navigateGlass(b)
})

document.addEventListener('click',e=>{const k=e.target.closest('[data-page]')?.dataset.page;if(k){e.preventDefault();page(k)}})
wallet.onclick=()=>page('cash');account.onclick=()=>page('profile')
panel.onclose=()=>{if(panel.open)return;ticket++;currentView='';gameHome.append(rail);returnHome();sync()}
async function page(k){
 if(k==='game'){panel.close();window.scrollTo({top:0,behavior:'smooth'});return}
 const soundFromNav=k==='sound';if(soundFromNav)k='prefs'
 panel.dataset.view=k;currentView=k;let id=++ticket
 if(!panel.open){panel.append(rail);panel.showModal()}
 alignNav()
 let name=pseudo.textContent
 if(k==='ranking'){
 header('Classement mondial','<p>Chargement du classement…</p>','profile')
 try{
 const data=await api('/ranking')
 if(id!==ticket)return
 renderRanking(data,name,id)
 }catch{
 if(id===ticket)header('Classement mondial','<p>Classement indisponible sur ce serveur.</p>'+(location.port==='4319'?'<a class="item" href="http://127.0.0.1:4320/">Ouvrir la nouvelle version ↗</a>':'')+btn('Réessayer','ranking','secondary'),'profile')
 }
 return
}
if(k==='profile'){
 header('Mon profil','<section class="crest"><svg class="silhouette" viewBox="0 0 354 174" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rim" x2="1" y2=".6"><stop stop-color="#ebf6ff" stop-opacity=".76"/><stop offset=".47" stop-color="#aac4e5" stop-opacity=".18"/><stop offset="1" stop-color="#92eafa" stop-opacity=".66"/></linearGradient><linearGradient id="smoke" x2=".9" y2=".5"><stop stop-color="#536783" stop-opacity=".52"/><stop offset=".58" stop-color="#283449" stop-opacity=".64"/><stop offset="1" stop-color="#51372f" stop-opacity=".62"/></linearGradient><radialGradient id="flare" cx="1" cy=".89" r=".6"><stop stop-color="#ff8e44" stop-opacity=".27"/><stop offset="1" stop-color="#ff996c" stop-opacity="0"/></radialGradient><path id="wing" d="M30 4H193C228 4 214 50 239 84C269 125 327 93 346 113Q353 120 353 137V144Q353 173 323 173H32Q1 173 1 142V35Q1 4 30 4Z"/></defs><defs><clipPath id="mount"><use href="#wing"/></clipPath></defs><g clip-path="url(#mount)"><defs><linearGradient id="polar" x1="0" y1="0" x2="0.2" y2="1"><stop stop-color="#091733"/><stop offset=".42" stop-color="#215880"/><stop offset=".69" stop-color="#8edbdc"/><stop offset="1" stop-color="#346795"/></linearGradient><linearGradient id="shade"><stop stop-color="#050e20" stop-opacity=".93"/><stop offset=".31" stop-color="#050e20" stop-opacity=".49"/><stop offset=".67" stop-color="#09182b" stop-opacity=".05"/></linearGradient><radialGradient id="halo"><stop stop-color="#d8ffff" stop-opacity=".8"/><stop offset="1" stop-color="#93fdff" stop-opacity="0"/></radialGradient><linearGradient id="frost" x2="0" y2="1"><stop stop-color="#031024" stop-opacity="0"/><stop offset="1" stop-color="#020b1c" stop-opacity=".82"/></linearGradient></defs><rect width="354" height="174" fill="url(#polar)"/><circle cx="170" cy="45" r="55" fill="url(#halo)"/><circle cx="170" cy="45" r="11" fill="#edffff"/><circle cx="25" cy="40" r="0.3" fill="#dafbff" opacity="0.8"/><circle cx="180" cy="4" r="0.3" fill="#dafbff" opacity="0.8"/><circle cx="56" cy="71" r="0.7" fill="#dafbff" opacity="0.7"/><circle cx="301" cy="59" r="0.7" fill="#dafbff" opacity="0.6"/><circle cx="89" cy="13" r="0.6" fill="#dafbff" opacity="0.6"/><circle cx="272" cy="26" r="0.5" fill="#dafbff" opacity="1.0"/><circle cx="219" cy="64" r="0.8" fill="#dafbff" opacity="0.9"/><circle cx="74" cy="75" r="0.3" fill="#dafbff" opacity="0.5"/><circle cx="210" cy="31" r="0.6" fill="#dafbff" opacity="0.5"/><circle cx="91" cy="42" r="0.7" fill="#dafbff" opacity="0.8"/><circle cx="176" cy="37" r="1.0" fill="#dafbff" opacity="0.8"/><circle cx="193" cy="53" r="0.4" fill="#dafbff" opacity="0.5"/><circle cx="31" cy="92" r="0.9" fill="#dafbff" opacity="0.4"/><circle cx="244" cy="36" r="0.7" fill="#dafbff" opacity="0.6"/><circle cx="116" cy="7" r="0.4" fill="#dafbff" opacity="0.6"/><circle cx="252" cy="15" r="0.6" fill="#dafbff" opacity="1.0"/><circle cx="37" cy="39" r="0.9" fill="#dafbff" opacity="0.8"/><circle cx="334" cy="59" r="0.7" fill="#dafbff" opacity="0.5"/><circle cx="144" cy="51" r="0.9" fill="#dafbff" opacity="0.8"/><circle cx="132" cy="86" r="0.7" fill="#dafbff" opacity="0.8"/><circle cx="62" cy="25" r="0.7" fill="#dafbff" opacity="0.6"/><circle cx="91" cy="90" r="1.0" fill="#dafbff" opacity="0.8"/><circle cx="343" cy="70" r="0.6" fill="#dafbff" opacity="0.4"/><circle cx="200" cy="88" r="0.7" fill="#dafbff" opacity="0.8"/><circle cx="133" cy="2" r="0.6" fill="#dafbff" opacity="0.6"/><circle cx="200" cy="95" r="1.0" fill="#dafbff" opacity="0.9"/><circle cx="229" cy="51" r="0.7" fill="#dafbff" opacity="0.9"/><circle cx="4" cy="3" r="0.3" fill="#dafbff" opacity="0.6"/><circle cx="347" cy="88" r="0.7" fill="#dafbff" opacity="1.0"/><circle cx="255" cy="80" r="0.4" fill="#dafbff" opacity="0.4"/><circle cx="78" cy="83" r="0.9" fill="#dafbff" opacity="0.7"/><circle cx="55" cy="39" r="0.5" fill="#dafbff" opacity="0.7"/><circle cx="268" cy="84" r="0.7" fill="#dafbff" opacity="0.5"/><circle cx="126" cy="20" r="0.3" fill="#dafbff" opacity="0.4"/><circle cx="45" cy="89" r="0.6" fill="#dafbff" opacity="1.0"/><circle cx="180" cy="27" r="0.5" fill="#dafbff" opacity="0.7"/><circle cx="226" cy="28" r="0.8" fill="#dafbff" opacity="0.4"/><circle cx="237" cy="19" r="0.3" fill="#dafbff" opacity="0.9"/><circle cx="266" cy="22" r="0.3" fill="#dafbff" opacity="0.8"/><circle cx="322" cy="9" r="1.0" fill="#dafbff" opacity="0.8"/><circle cx="84" cy="4" r="0.8" fill="#dafbff" opacity="0.6"/><circle cx="98" cy="95" r="0.3" fill="#dafbff" opacity="0.6"/><circle cx="197" cy="91" r="0.3" fill="#dafbff" opacity="0.4"/><circle cx="31" cy="23" r="0.5" fill="#dafbff" opacity="0.6"/><circle cx="127" cy="19" r="0.7" fill="#dafbff" opacity="0.5"/><circle cx="104" cy="8" r="0.3" fill="#dafbff" opacity="0.6"/><circle cx="148" cy="62" r="0.9" fill="#dafbff" opacity="0.8"/><circle cx="49" cy="70" r="0.7" fill="#dafbff" opacity="0.8"/><circle cx="5" cy="27" r="0.9" fill="#dafbff" opacity="0.9"/><circle cx="45" cy="18" r="0.4" fill="#dafbff" opacity="0.6"/><circle cx="326" cy="36" r="0.6" fill="#dafbff" opacity="0.9"/><circle cx="277" cy="22" r="0.7" fill="#dafbff" opacity="0.5"/><circle cx="69" cy="46" r="0.9" fill="#dafbff" opacity="0.7"/><circle cx="314" cy="48" r="0.3" fill="#dafbff" opacity="1.0"/><circle cx="19" cy="88" r="0.6" fill="#dafbff" opacity="0.9"/><circle cx="345" cy="17" r="1.0" fill="#dafbff" opacity="0.4"/><circle cx="13" cy="6" r="0.5" fill="#dafbff" opacity="0.7"/><circle cx="76" cy="71" r="0.6" fill="#dafbff" opacity="0.7"/><circle cx="13" cy="8" r="0.8" fill="#dafbff" opacity="0.9"/><circle cx="341" cy="48" r="0.3" fill="#dafbff" opacity="0.7"/><circle cx="153" cy="50" r="0.6" fill="#dafbff" opacity="0.6"/><circle cx="89" cy="53" r="0.4" fill="#dafbff" opacity="0.5"/><circle cx="101" cy="67" r="0.7" fill="#dafbff" opacity="0.7"/><circle cx="6" cy="50" r="0.6" fill="#dafbff" opacity="0.8"/><circle cx="239" cy="51" r="0.4" fill="#dafbff" opacity="0.5"/><circle cx="117" cy="71" r="0.4" fill="#dafbff" opacity="0.6"/><circle cx="257" cy="58" r="0.6" fill="#dafbff" opacity="0.6"/><circle cx="186" cy="49" r="0.8" fill="#dafbff" opacity="0.9"/><circle cx="75" cy="21" r="0.7" fill="#dafbff" opacity="0.7"/><circle cx="231" cy="25" r="0.5" fill="#dafbff" opacity="0.4"/><circle cx="102" cy="55" r="0.3" fill="#dafbff" opacity="1.0"/><circle cx="76" cy="74" r="0.5" fill="#dafbff" opacity="0.5"/><circle cx="143" cy="26" r="0.8" fill="#dafbff" opacity="0.6"/><circle cx="262" cy="84" r="0.9" fill="#dafbff" opacity="1.0"/><circle cx="332" cy="59" r="0.7" fill="#dafbff" opacity="0.5"/><circle cx="244" cy="44" r="0.3" fill="#dafbff" opacity="0.7"/><circle cx="210" cy="29" r="0.7" fill="#dafbff" opacity="0.9"/><circle cx="104" cy="62" r="0.5" fill="#dafbff" opacity="0.6"/><circle cx="27" cy="32" r="0.6" fill="#dafbff" opacity="0.7"/><circle cx="148" cy="3" r="0.5" fill="#dafbff" opacity="0.6"/><circle cx="131" cy="6" r="0.4" fill="#dafbff" opacity="0.7"/><circle cx="36" cy="53" r="0.7" fill="#dafbff" opacity="0.6"/><circle cx="96" cy="74" r="0.9" fill="#dafbff" opacity="1.0"/><circle cx="217" cy="71" r="0.7" fill="#dafbff" opacity="0.8"/><circle cx="295" cy="20" r="0.9" fill="#dafbff" opacity="0.6"/><circle cx="266" cy="42" r="1.0" fill="#dafbff" opacity="0.4"/><circle cx="76" cy="2" r="0.8" fill="#dafbff" opacity="0.4"/><circle cx="51" cy="40" r="0.6" fill="#dafbff" opacity="0.4"/><circle cx="18" cy="60" r="0.8" fill="#dafbff" opacity="0.7"/><circle cx="284" cy="31" r="0.4" fill="#dafbff" opacity="0.9"/><circle cx="168" cy="79" r="0.9" fill="#dafbff" opacity="0.4"/><circle cx="188" cy="54" r="0.9" fill="#dafbff" opacity="0.8"/><circle cx="310" cy="65" r="0.3" fill="#dafbff" opacity="1.0"/><circle cx="72" cy="28" r="0.4" fill="#dafbff" opacity="0.6"/><circle cx="291" cy="66" r="0.6" fill="#dafbff" opacity="0.4"/><path fill="#497597" d="M0 175L0 95 6 93 13 90 20 87 27 84 34 83 41 83 48 80 55 77 61 76 68 73 75 72 82 71 89 71 96 69 103 70 110 72 111 72 113 73 115 75 117 75 119 77 121 79 123 80 125 81 126 82 128 83 130 84 132 85 134 86 136 86 138 87 140 88 141 86 142 85 143 84 145 83 146 82 147 81 148 79 150 79 151 77 152 76 153 75 155 75 156 73 157 72 158 70 160 70 161 70 163 70 165 70 167 71 168 71 170 72 172 73 174 74 175 75 177 75 179 76 181 77 182 79 184 80 186 81 188 83 190 80 192 77 194 74 196 72 198 70 200 68 202 65 205 63 207 61 209 59 211 57 213 55 215 53 217 51 219 49 222 47 225 51 228 54 231 58 234 61 237 65 240 70 243 73 246 77 249 80 252 84 255 87 258 89 261 92 264 94 267 97 271 101 274 98 277 97 280 95 283 94 286 94 290 93 293 92 296 92 299 89 302 88 306 87 309 85 312 83 315 81 318 79 322 77 324 78 326 80 328 82 330 83 332 86 335 89 337 90 339 92 341 94 343 96 346 97 348 99 350 101 352 103 354 104L357 175Z"/><path fill="#b9eef6" opacity="0.8" d="M75 72L83 71l-30 30 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M82 71L90 71l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M89 71L97 69l-28 28 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M96 69L104 70l-6 6 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M103 70L111 72l-9 9 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M110 72L112 72l-7 7 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M111 72L114 73l-3 3 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M113 73L116 75l-1 1 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M115 75L118 75l-6 6 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M117 75L120 77l-6 6 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M119 77L122 79l-8 8 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M121 79L124 80l-2 2 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M123 80L126 81l-3 3 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M125 81L127 82l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M126 82L129 83l-1 1 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M128 83L131 84l-3 3 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M130 84L133 85l-8 8 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M132 85L135 86l-2 2 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M134 86L137 86l-9 9 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M136 86L139 87l-2 2 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M138 87L141 88l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M140 88L142 86l-32 32 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M141 86L143 85l-22 22 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M142 85L144 84l-29 29 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M143 84L146 83l-19 19 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M145 83L147 82l-8 8 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M146 82L148 81l-18 18 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M147 81L149 79l-6 6 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M148 79L151 79l-8 8 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M150 79L152 77l-22 22 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M151 77L153 76l-20 20 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M152 76L154 75l-23 23 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M153 75L156 75l-1 1 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M155 75L157 73l-17 17 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M156 73L158 72l-31 31 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M157 72L159 70l-28 28 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M158 70L161 70l-4 4 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M160 70L162 70l-7 7 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M161 70L164 70l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M163 70L166 70l-4 4 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M165 70L168 71l-4 4 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M167 71L169 71l-1 1 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M168 71L171 72l-9 9 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M170 72L173 73l-9 9 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M172 73L175 74l-6 6 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M174 74L176 75l-2 2 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M175 75L178 75l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M177 75L180 76l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M179 76L182 77l-4 4 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M181 77L183 79l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M182 79L185 80l-6 6 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M184 80L187 81l-2 2 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M186 81L189 83l-1 1 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M188 83L191 80l-22 22 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M190 80L193 77l-9 9 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M192 77L195 74l-16 16 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M194 74L197 72l-23 23 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M196 72L199 70l-32 32 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M198 70L201 68l-24 24 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M200 68L203 65l-7 7 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M202 65L206 63l-16 16 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M205 63L208 61l-15 15 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M207 61L210 59l-8 8 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M209 59L212 57l-33 33 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M211 57L214 55l-14 14 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M213 55L216 53l-29 29 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M215 53L218 51l-12 12 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M217 51L220 49l-30 30 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M219 49L223 47l-30 30 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M222 47L226 51l-2 2 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M225 51L229 54l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M228 54L232 58l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M231 58L235 61l-3 3 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M234 61L238 65l-9 9 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M237 65L241 70l-7 7 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M240 70L244 73l-8 8 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M243 73L247 77l-4 4 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M246 77L250 80l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M249 80L253 84l-2 2 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M252 84L256 87l-1 1 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M255 87L259 89l-4 4 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M258 89L262 92l-1 1 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M261 92L265 94l-1 1 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M264 94L268 97l-2 2 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M267 97L272 101l-9 9 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M271 101L275 98l-17 17 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M274 98L278 97l-27 27 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M277 97L281 95l-33 33 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M280 95L284 94l-13 13 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M283 94L287 94l-3 3 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M286 94L291 93l-8 8 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M290 93L294 92l-20 20 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M293 92L297 92l-9 9 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M296 92L300 89l-29 29 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M299 89L303 88l-13 13 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M302 88L307 87l-30 30 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M306 87L310 85l-33 33 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M309 85L313 83l-33 33 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M312 83L316 81l-19 19 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M315 81L319 79l-33 33 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M318 79L323 77l-28 28 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M322 77L325 78l-5 5 5 -9Z"/><path fill="#b9eef6" opacity="0.4" d="M324 78L327 80l-1 1 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M326 80L329 82l-8 8 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M328 82L331 83l-3 3 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M330 83L333 86l-4 4 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M332 86L336 89l-7 7 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M335 89L338 90l-7 7 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M337 90L340 92l-7 7 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M339 92L342 94l-4 4 5 -9Z"/><path fill="#b9eef6" opacity="0.9" d="M341 94L344 96l-6 6 5 -9Z"/><path fill="#b9eef6" opacity="0.6" d="M343 96L347 97l-3 3 5 -9Z"/><path fill="#b9eef6" opacity="0.5" d="M346 97L349 99l-6 6 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M348 99L351 101l-2 2 5 -9Z"/><path fill="#b9eef6" opacity="0.8" d="M350 101L353 103l-8 8 5 -9Z"/><path fill="#b9eef6" opacity="0.7" d="M352 103L355 104l-6 6 5 -9Z"/><path fill="#173859" d="M0 175L0 120 5 119 11 117 16 117 22 117 28 115 33 114 39 112 45 111 50 110 56 106 61 105 67 103 73 100 78 96 84 93 90 91 92 91 95 90 98 91 100 90 103 92 106 92 108 93 111 93 114 94 116 95 119 97 122 98 124 99 127 101 130 101 133 102 136 100 140 99 144 97 147 95 151 93 155 91 158 87 162 85 166 82 169 80 173 79 177 78 180 75 184 72 188 70 192 68 193 70 195 71 196 73 198 74 199 76 201 78 202 79 204 81 205 82 207 84 208 85 210 87 211 88 213 90 214 92 216 94 217 92 218 92 220 91 221 90 222 89 224 88 225 88 227 87 228 86 229 86 231 85 232 84 233 83 235 82 236 81 238 80 240 81 242 84 245 86 247 89 250 91 252 93 255 97 257 99 259 101 262 104 264 105 267 107 269 109 272 111 274 112 277 115 280 113 283 112 286 110 289 110 292 108 295 107 298 107 301 106 304 104 307 101 310 99 313 98 316 97 319 95 322 93 325 92 327 92 329 92 331 93 333 94 335 95 337 95 339 96 341 98 343 99 345 100 347 101 349 101 351 102 353 103 355 103L357 175Z"/><path fill="#92cde3" opacity="0.9" d="M78 96L85 93l-20 20 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M84 93L91 91l-15 15 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M90 91L93 91l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M92 91L96 90l-26 26 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M95 90L99 91l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M98 91L101 90l-32 32 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M100 90L104 92l-5 5 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M103 92L107 92l-2 2 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M106 92L109 93l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M108 93L112 93l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M111 93L115 94l-3 3 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M114 94L117 95l-5 5 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M116 95L120 97l-2 2 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M119 97L123 98l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M122 98L125 99l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M124 99L128 101l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M127 101L131 101l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M130 101L134 102l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M133 102L137 100l-32 32 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M136 100L141 99l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M140 99L145 97l-20 20 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M144 97L148 95l-23 23 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M147 95L152 93l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M151 93L156 91l-16 16 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M155 91L159 87l-21 21 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M158 87L163 85l-6 6 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M162 85L167 82l-19 19 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M166 82L170 80l-22 22 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M169 80L174 79l-10 10 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M173 79L178 78l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M177 78L181 75l-28 28 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M180 75L185 72l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M184 72L189 70l-11 11 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M188 70L193 68l-31 31 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M192 68L194 70l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M193 70L196 71l-5 5 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M195 71L197 73l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M196 73L199 74l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M198 74L200 76l-3 3 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M199 76L202 78l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M201 78L203 79l-6 6 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M202 79L205 81l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M204 81L206 82l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M205 82L208 84l-6 6 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M207 84L209 85l-3 3 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M208 85L211 87l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M210 87L212 88l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M211 88L214 90l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M213 90L215 92l-3 3 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M214 92L217 94l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M216 94L218 92l-29 29 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M217 92L219 92l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M218 92L221 91l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M220 91L222 90l-28 28 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M221 90L223 89l-12 12 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M222 89L225 88l-19 19 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M224 88L226 88l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M225 88L228 87l-22 22 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M227 87L229 86l-11 11 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M228 86L230 86l-2 2 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M229 86L232 85l-8 8 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M231 85L233 84l-14 14 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M232 84L234 83l-6 6 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M233 83L236 82l-15 15 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M235 82L237 81l-19 19 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M236 81L239 80l-17 17 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M238 80L241 81l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M240 81L243 84l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M242 84L246 86l-5 5 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M245 86L248 89l-3 3 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M247 89L251 91l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M250 91L253 93l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M252 93L256 97l-8 8 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M255 97L258 99l-3 3 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M257 99L260 101l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M259 101L263 104l-6 6 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M262 104L265 105l-6 6 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M264 105L268 107l-7 7 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M267 107L270 109l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M269 109L273 111l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M272 111L275 112l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M274 112L278 115l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M277 115L281 113l-8 8 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M280 113L284 112l-13 13 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M283 112L287 110l-18 18 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M286 110L290 110l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M289 110L293 108l-17 17 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M292 108L296 107l-8 8 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M295 107L299 107l-2 2 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M298 107L302 106l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M301 106L305 104l-18 18 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M304 104L308 101l-23 23 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M307 101L311 99l-31 31 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M310 99L314 98l-24 24 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M313 98L317 97l-10 10 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M316 97L320 95l-16 16 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M319 95L323 93l-19 19 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M322 93L326 92l-25 25 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M325 92L328 92l-3 3 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M327 92L330 92l-8 8 5 -9Z"/><path fill="#92cde3" opacity="0.6" d="M329 92L332 93l-5 5 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M331 93L334 94l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M333 94L336 95l-5 5 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M335 95L338 95l-3 3 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M337 95L340 96l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M339 96L342 98l-4 4 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M341 98L344 99l-9 9 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M343 99L346 100l-2 2 5 -9Z"/><path fill="#92cde3" opacity="0.5" d="M345 100L348 101l-2 2 5 -9Z"/><path fill="#92cde3" opacity="0.7" d="M347 101L350 101l-1 1 5 -9Z"/><path fill="#92cde3" opacity="0.9" d="M349 101L352 102l-2 2 5 -9Z"/><path fill="#92cde3" opacity="0.8" d="M351 102L354 103l-5 5 5 -9Z"/><path fill="#92cde3" opacity="0.4" d="M353 103L356 103l-4 4 5 -9Z"/><path fill="#0d2743" d="M0 175L0 126 5 126 11 127 16 127 22 125 28 125 33 126 39 127 45 128 50 128 56 128 61 129 67 130 73 131 78 131 84 132 90 131 94 130 98 129 102 129 106 128 110 127 114 127 118 126 122 125 126 124 130 123 134 122 138 120 142 119 146 118 150 118 155 118 156 118 158 118 160 119 162 119 164 120 165 121 167 121 169 122 171 122 173 122 174 122 176 122 178 122 180 122 182 122 184 123 186 122 189 120 192 119 194 118 197 117 200 116 202 115 205 115 208 115 210 113 213 112 216 110 218 108 221 106 224 105 227 104 228 105 230 106 232 108 234 109 235 110 237 111 239 112 241 113 242 114 244 115 246 116 248 118 249 119 251 120 253 121 255 123 257 122 260 120 262 119 265 118 267 118 270 118 272 117 275 116 278 116 280 115 283 114 285 114 288 113 290 112 293 111 296 110 299 110 303 112 307 114 310 115 314 116 318 117 321 118 325 120 329 121 332 123 336 124 340 125 343 127 347 130 351 130L357 175Z"/><path fill="#42759b" opacity="0.5" d="M78 131L85 132l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M84 132L91 131l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M90 131L95 130l-16 16 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M94 130L99 129l-8 8 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M98 129L103 129l-2 2 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M102 129L107 128l-32 32 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M106 128L111 127l-22 22 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M110 127L115 127l-7 7 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M114 127L119 126l-20 20 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M118 126L123 125l-13 13 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M122 125L127 124l-30 30 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M126 124L131 123l-31 31 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M130 123L135 122l-8 8 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M134 122L139 120l-23 23 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M138 120L143 119l-30 30 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M142 119L147 118l-17 17 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M146 118L151 118l-8 8 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M150 118L156 118l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M155 118L157 118l-2 2 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M156 118L159 118l-7 7 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M158 118L161 119l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M160 119L163 119l-8 8 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M162 119L165 120l-8 8 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M164 120L166 121l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M165 121L168 121l-9 9 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M167 121L170 122l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M169 122L172 122l-9 9 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M171 122L174 122l-5 5 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M173 122L175 122l-5 5 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M174 122L177 122l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M176 122L179 122l-9 9 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M178 122L181 122l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M180 122L183 122l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M182 122L185 123l-2 2 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M184 123L187 122l-9 9 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M186 122L190 120l-28 28 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M189 120L193 119l-17 17 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M192 119L195 118l-9 9 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M194 118L198 117l-14 14 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M197 117L201 116l-23 23 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M200 116L203 115l-16 16 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M202 115L206 115l-2 2 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M205 115L209 115l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M208 115L211 113l-29 29 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M210 113L214 112l-7 7 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M213 112L217 110l-25 25 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M216 110L219 108l-33 33 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M218 108L222 106l-24 24 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M221 106L225 105l-13 13 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M224 105L228 104l-18 18 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M227 104L229 105l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M228 105L231 106l-8 8 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M230 106L233 108l-5 5 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M232 108L235 109l-4 4 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M234 109L236 110l-7 7 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M235 110L238 111l-5 5 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M237 111L240 112l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M239 112L242 113l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M241 113L243 114l-4 4 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M242 114L245 115l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M244 115L247 116l-5 5 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M246 116L249 118l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M248 118L250 119l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M249 119L252 120l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M251 120L254 121l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M253 121L256 123l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M255 123L258 122l-26 26 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M257 122L261 120l-21 21 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M260 120L263 119l-19 19 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M262 119L266 118l-8 8 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M265 118L268 118l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M267 118L271 118l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M270 118L273 117l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M272 117L276 116l-23 23 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M275 116L279 116l-7 7 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M278 116L281 115l-9 9 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M280 115L284 114l-13 13 5 -9Z"/><path fill="#42759b" opacity="0.5" d="M283 114L286 114l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M285 114L289 113l-32 32 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M288 113L291 112l-17 17 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M290 112L294 111l-17 17 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M293 111L297 110l-18 18 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M296 110L300 110l-7 7 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M299 110L304 112l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.9" d="M303 112L308 114l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M307 114L311 115l-7 7 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M310 115L315 116l-4 4 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M314 116L319 117l-5 5 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M318 117L322 118l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M321 118L326 120l-9 9 5 -9Z"/><path fill="#42759b" opacity="0.7" d="M325 120L330 121l-2 2 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M329 121L333 123l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M332 123L337 124l-6 6 5 -9Z"/><path fill="#42759b" opacity="0.6" d="M336 124L341 125l-3 3 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M340 125L344 127l-5 5 5 -9Z"/><path fill="#42759b" opacity="0.8" d="M343 127L348 130l-1 1 5 -9Z"/><path fill="#42759b" opacity="0.4" d="M347 130L352 130l-5 5 5 -9Z"/><path fill="#081c32" d="M65 111l-5 24h9Z"/><path fill="#081c32" d="M339 111l-7 33h13Z"/><path fill="#081c32" d="M234 123l-5 22h8Z"/><path fill="#081c32" d="M124 111l-6 26h10Z"/><path fill="#081c32" d="M108 105l-6 30h12Z"/><path fill="#081c32" d="M353 110l-5 25h10Z"/><path fill="#081c32" d="M255 118l-4 19h7Z"/><path fill="#081c32" d="M61 113l-8 36h14Z"/><path fill="#081c32" d="M83 111l-7 32h12Z"/><path fill="#081c32" d="M331 115l-7 35h14Z"/><path fill="#081c32" d="M58 114l-7 32h12Z"/><path fill="#081c32" d="M303 118l-6 26h10Z"/><path fill="#081c32" d="M125 121l-4 19h7Z"/><path fill="#081c32" d="M257 122l-4 16h6Z"/><path fill="#081c32" d="M306 101l-7 34h13Z"/><path fill="#081c32" d="M79 107l-8 36h14Z"/><path fill="#081c32" d="M182 128l-2 10h4Z"/><path fill="#081c32" d="M348 107l-8 37h14Z"/><path fill="#081c32" d="M284 109l-6 28h11Z"/><path fill="#081c32" d="M304 115l-4 20h8Z"/><path fill="#081c32" d="M337 112l-6 29h11Z"/><path fill="#081c32" d="M247 133l-4 16h6Z"/><path fill="#081c32" d="M233 137l-3 13h5Z"/><path fill="#081c32" d="M226 128l-5 21h8Z"/><path fill="#081c32" d="M343 106l-6 30h12Z"/><path fill="#081c32" d="M12 110l-7 33h13Z"/><path fill="#081c32" d="M40 104l-7 33h13Z"/><path fill="#081c32" d="M169 117l-4 18h7Z"/><path fill="#081c32" d="M270 123l-4 19h7Z"/><path fill="#081c32" d="M19 98l-9 44h17Z"/><path fill="#081c32" d="M134 126l-4 19h7Z"/><path fill="#081c32" d="M335 104l-7 34h13Z"/><path fill="#081c32" d="M154 121l-4 19h7Z"/><path fill="#081c32" d="M262 111l-7 31h12Z"/><path fill="#081c32" d="M215 127l-2 9h3Z"/><path fill="#081c32" d="M229 115l-5 23h9Z"/><path fill="#081c32" d="M81 109l-6 27h10Z"/><path fill="#081c32" d="M329 116l-7 31h12Z"/><path fill="#081c32" d="M315 106l-8 36h14Z"/><path fill="#081c32" d="M269 122l-4 20h8Z"/><path fill="#081c32" d="M246 134l-4 16h6Z"/><path fill="#081c32" d="M298 107l-7 35h14Z"/><path fill="#081c32" d="M66 101l-7 35h14Z"/><path fill="#081c32" d="M58 115l-6 28h11Z"/><path fill="#081c32" d="M196 125l-2 10h4Z"/><path fill="#081c32" d="M44 115l-7 35h14Z"/><path fill="#081c32" d="M127 120l-4 16h6Z"/><path fill="#081c32" d="M73 120l-4 19h7Z"/><path fill="#081c32" d="M288 108l-7 32h12Z"/><path fill="#081c32" d="M123 119l-5 23h9Z"/><path fill="#081c32" d="M66 115l-6 28h11Z"/><path fill="#081c32" d="M232 123l-3 15h6Z"/><path fill="#081c32" d="M107 114l-5 25h10Z"/><path fill="#081c32" d="M332 101l-8 37h14Z"/><path fill="#081c32" d="M3 96l-10 46h18Z"/><path fill="#081c32" d="M289 123l-4 17h6Z"/><path fill="#081c32" d="M152 124l-3 13h5Z"/><path fill="#081c32" d="M211 130l-3 14h5Z"/><path fill="#081c32" d="M332 107l-7 35h14Z"/><path fill="#081c32" d="M55 102l-7 35h14Z"/><path fill="#081c32" d="M109 118l-6 29h11Z"/><path fill="#081c32" d="M258 109l-6 28h11Z"/><path fill="#081c32" d="M327 104l-8 36h14Z"/><path fill="#081c32" d="M336 109l-8 37h14Z"/><path fill="#081c32" d="M354 111l-8 38h15Z"/><path fill="#081c32" d="M164 108l-7 31h12Z"/><path fill="#081c32" d="M317 109l-6 28h11Z"/><path fill="#081c32" d="M239 114l-5 25h10Z"/><path fill="#081c32" d="M259 114l-5 24h9Z"/><path fill="#081c32" d="M275 110l-5 25h10Z"/><path fill="#081c32" d="M282 112l-7 31h12Z"/><path fill="#081c32" d="M343 118l-6 28h11Z"/><path fill="#081c32" d="M134 114l-5 23h9Z"/><path fill="#081c32" d="M286 129l-4 18h7Z"/><path fill="#081c32" d="M53 115l-6 29h11Z"/><path fill="#081c32" d="M209 114l-5 22h8Z"/><path fill="#081c32" d="M91 126l-5 21h8Z"/><path fill="#081c32" d="M134 120l-4 16h6Z"/><path fill="#081c32" d="M221 114l-5 25h10Z"/><path fill="#081c32" d="M71 120l-5 25h10Z"/><path fill="#081c32" d="M247 115l-5 23h9Z"/><path fill="#081c32" d="M250 112l-6 30h12Z"/><path fill="#081c32" d="M344 113l-7 32h12Z"/><path fill="#081c32" d="M7 105l-8 39h15Z"/><path fill="#081c32" d="M297 127l-5 21h8Z"/><path fill="#081c32" d="M27 119l-5 24h9Z"/><path d="M0 136 Q200 151 354 133V175H0Z" fill="#102941"/><rect y="97" width="354" height="77" fill="url(#frost)"/><rect width="354" height="174" fill="url(#shade)"/><circle class="dust" cx="160" cy="-3" r="0.82" fill="#f1ffff" opacity=".72" style="animation-duration:11s;animation-delay:-5.75s"/><circle class="dust" cx="123" cy="-3" r="0.57" fill="#f1ffff" opacity=".72" style="animation-duration:11s;animation-delay:-6.59s"/><circle class="dust" cx="174" cy="-3" r="1.34" fill="#f1ffff" opacity=".72" style="animation-duration:5s;animation-delay:-2.66s"/><circle class="dust" cx="237" cy="-3" r="0.88" fill="#f1ffff" opacity=".72" style="animation-duration:7s;animation-delay:-9.92s"/><circle class="dust" cx="167" cy="-3" r="0.73" fill="#f1ffff" opacity=".72" style="animation-duration:5s;animation-delay:-9.95s"/><circle class="dust" cx="306" cy="-3" r="0.77" fill="#f1ffff" opacity=".72" style="animation-duration:9s;animation-delay:-2.32s"/><circle class="dust" cx="179" cy="-3" r="0.80" fill="#f1ffff" opacity=".72" style="animation-duration:10s;animation-delay:-1.04s"/><circle class="dust" cx="255" cy="-3" r="0.85" fill="#f1ffff" opacity=".72" style="animation-duration:11s;animation-delay:-6.07s"/><circle class="dust" cx="145" cy="-3" r="0.76" fill="#f1ffff" opacity=".72" style="animation-duration:9s;animation-delay:-1.07s"/><circle class="dust" cx="339" cy="-3" r="1.36" fill="#f1ffff" opacity=".72" style="animation-duration:9s;animation-delay:-0.09s"/><circle class="dust" cx="174" cy="-3" r="1.10" fill="#f1ffff" opacity=".72" style="animation-duration:9s;animation-delay:-10.18s"/><circle class="dust" cx="230" cy="-3" r="0.70" fill="#f1ffff" opacity=".72" style="animation-duration:11s;animation-delay:-7.19s"/><circle class="dust" cx="210" cy="-3" r="0.97" fill="#f1ffff" opacity=".72" style="animation-duration:8s;animation-delay:-3.66s"/><circle class="dust" cx="308" cy="-3" r="1.34" fill="#f1ffff" opacity=".72" style="animation-duration:6s;animation-delay:-0.56s"/><circle class="dust" cx="260" cy="-3" r="1.55" fill="#f1ffff" opacity=".72" style="animation-duration:12s;animation-delay:-8.41s"/><circle class="dust" cx="137" cy="-3" r="1.55" fill="#f1ffff" opacity=".72" style="animation-duration:8s;animation-delay:-0.80s"/><circle class="dust" cx="333" cy="-3" r="0.71" fill="#f1ffff" opacity=".72" style="animation-duration:12s;animation-delay:-3.32s"/><circle class="dust" cx="191" cy="-3" r="0.96" fill="#f1ffff" opacity=".72" style="animation-duration:10s;animation-delay:-7.61s"/><circle class="dust" cx="150" cy="-3" r="1.45" fill="#f1ffff" opacity=".72" style="animation-duration:6s;animation-delay:-10.07s"/><circle class="dust" cx="281" cy="-3" r="0.74" fill="#f1ffff" opacity=".72" style="animation-duration:8s;animation-delay:-1.47s"/><circle class="dust" cx="339" cy="-3" r="0.69" fill="#f1ffff" opacity=".72" style="animation-duration:12s;animation-delay:-0.31s"/><circle class="dust" cx="191" cy="-3" r="1.23" fill="#f1ffff" opacity=".72" style="animation-duration:9s;animation-delay:-8.82s"/><circle class="dust" cx="183" cy="-3" r="0.52" fill="#f1ffff" opacity=".72" style="animation-duration:9s;animation-delay:-3.86s"/><circle class="dust" cx="139" cy="-3" r="1.31" fill="#f1ffff" opacity=".72" style="animation-duration:11s;animation-delay:-10.34s"/><circle class="dust" cx="322" cy="-3" r="1.15" fill="#f1ffff" opacity=".72" style="animation-duration:6s;animation-delay:-3.52s"/><circle class="dust" cx="149" cy="-3" r="1.44" fill="#f1ffff" opacity=".72" style="animation-duration:9s;animation-delay:-1.64s"/><circle class="dust" cx="197" cy="-3" r="1.13" fill="#f1ffff" opacity=".72" style="animation-duration:7s;animation-delay:-3.98s"/><circle class="dust" cx="102" cy="-3" r="0.88" fill="#f1ffff" opacity=".72" style="animation-duration:12s;animation-delay:-2.03s"/><circle class="dust" cx="300" cy="-3" r="1.34" fill="#f1ffff" opacity=".72" style="animation-duration:9s;animation-delay:-6.86s"/><circle class="dust" cx="212" cy="-3" r="1.53" fill="#f1ffff" opacity=".72" style="animation-duration:11s;animation-delay:-11.00s"/><circle class="dust" cx="129" cy="-3" r="0.56" fill="#f1ffff" opacity=".72" style="animation-duration:5s;animation-delay:-8.85s"/></g><use href="#wing" fill="none" stroke="url(#rim)" stroke-width="1.2"/></svg><div class="crestName"><b>'+name+'</b><a href="#classement" data-page="ranking">Profil public <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></a></div><button id="editFace" aria-label="Modifier mon avatar">'+artImg(chosenFace().src,'mascot')+'<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4"/></svg></span></button><button class="crestFunds" data-page="cash"><span>Solde disponible<b id="accountSum">'+visibleSum(total)+' FCFA</b></span><i>'+lineIcon('next')+'</i></button></section>'+'<h3>Mon espace</h3>'+stack(link('cash','Portefeuille')+link('history','Historique des parties')+link('partners','Parrainage','people'))+'<h3>Préférences</h3>'+stack(link('inbox','Notifications','notice')+link('security','Sécurité du compte','shield')+link('prefs','Son et animation','sound')+link('break','Pause de jeu','shield')+link('help','Aide et règles','help'))+'<button class="danger" id="signout">Se déconnecter</button>')
 $('editFace').onclick=()=>page('faces')
 $('signout').onclick=logout.onclick;return
 }
 if(k==='inbox'){
 header('Notifications','<p>Chargement…</p>','profile')
 const result=await api('/messages')
 if(result.active&&navigator.serviceWorker){
 const reg=await navigator.serviceWorker.getRegistration()
 if(reg)reg.update().catch(()=>{})
 result.active=!!(reg&&await reg.pushManager.getSubscription())
 }
 if(id!==ticket)return
 localStorage.setItem('seen:'+name,result.messages[0]?.id||0)
 $('bell').classList.remove('unread')
 const safe=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 header('Notifications','<button class="secondary" id="pushSwitch">'+(result.active?'Désactiver les alertes':'Activer sur cet appareil')+'</button>'+(result.active?'<button class="secondary" id="testPush">Tester sur ce téléphone</button>':'')+'<p id="pushStatus"></p>'+stack(result.messages.map(m=>'<div class="item"><span>'+safe(m.body)+'<div class="hint">'+date(m.stamp)+(m.delivery==='Notification affichée par le navigateur'?' · Affichage confirmé':'')+'</div></span></div>').join('')||'<div class="item">Aucun message.</div>'),'profile')
 const toggle=$('pushSwitch')
 if($('testPush'))$('testPush').onclick=async e=>{
 const button=e.currentTarget;button.disabled=true
 try{
 const r=await api('/push-test',{})
 if(id===ticket)$('pushStatus').textContent=r.delivery?.includes('accepté')?'Envoi accepté. Vérifie la notification sur ton téléphone.':'Envoi non confirmé. Vérifie les permissions ou réactive les alertes.'
  if(r.testId&&r.delivery?.includes('accepté')){
 for(const delay of [1200,2500,5000,9000]){
 await new Promise(resolve=>setTimeout(resolve,delay))
 if(id!==ticket)return
 const data=await api('/messages')
 if(id!==ticket)return
 if(data.messages?.some(m=>m.id===r.testId&&m.delivery==='Notification affichée par le navigateur')){
 $('pushStatus').textContent='Affichage confirmé par le navigateur de cet appareil.';return
 }
 }
 $('pushStatus').textContent='Envoi accepté, affichage non confirmé. Vérifie les autorisations du téléphone.'
 }
 }catch{if(id===ticket)$('pushStatus').textContent='Test indisponible. Réessaie dans une minute.'}
 finally{button.disabled=false}
 }
 if(!result.key||!window.PushManager||!navigator.serviceWorker||!window.Notification){
 toggle.disabled=true;$('pushStatus').textContent='Sur iPhone, ajoute BLAST X à l’écran d’accueil puis ouvre son icône. Sinon, vérifie la compatibilité du navigateur.'
 }
 toggle.onclick=async()=>{
 toggle.disabled=true
 try{
 if(!result.active&&await Notification.requestPermission()!=='granted')throw Error()
 await navigator.serviceWorker.register('/push.js')
 const reg=await navigator.serviceWorker.ready
 const sub=await reg.pushManager.getSubscription()
 if(result.active){const off=await api('/subscribe',{off:true});if(!off.ok)throw Error();if(sub)await sub.unsubscribe()}
 else{
 const key=Uint8Array.from(atob(result.key.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const r=await api('/subscribe',{sub:sub||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})})
 if(!r.ok)throw Error()
 }
 if(id===ticket)page('inbox')
 }catch{if(id===ticket){toggle.disabled=false;$('pushStatus').textContent='Vérifie les autorisations de notification et la connexion.'}}
 }
 return
}
if(k==='security'){
 header('Sécurité du compte','<div class="card"><h3>Code de secours</h3><p>Crée un code personnel pour réinitialiser ton mot de passe. Chaque nouveau code remplace le précédent.</p><form id="safeForm"><label>Mot de passe actuel<input type="password" autocomplete="current-password" id="currentPass" minlength="10" maxlength="128" required></label><button class="primary">Générer un code</button></form><p role="status" id="safeNote"></p></div><p>Si tu oublies ton mot de passe sans avoir conservé un code, la récupération sera impossible.</p>','profile')
 $('safeForm').onsubmit=async e=>{
 e.preventDefault()
 const f=e.currentTarget,button=f.querySelector('button')
 button.disabled=true
 try{
 const a=await api('/backup',{pw:$('currentPass').value})
 if(id!==ticket)return
 f.remove()
 $('safeNote').textContent='Conserve ce code dans un endroit sûr. Il ne sera affiché qu’une fois.'
 const out=document.createElement('code');out.textContent=a.code;$('safeNote').append(out)
 }catch{if(id===ticket){button.disabled=false;$('safeNote').textContent='Vérifie ton mot de passe ou réessaie plus tard.'}}
 };return
}
if(k==='faces'){
 header('Mon avatar','<div class="faces">'+faces.map((f,i)=>'<button aria-pressed="'+(chosenFace()===f)+'" data-face="'+i+'">'+artImg(f.src,'mascot')+f.name+'</button>').join('')+'</div><p>Ton avatar est lié à ton compte et apparaît si tu participes au classement.</p>','profile')
 panel.querySelectorAll('[data-face]').forEach(b=>b.onclick=async()=>{try{await api('/portrait',{face:Number(b.dataset.face)});localStorage.setItem(faceKey(),b.dataset.face);paintFace();if(id===ticket)page('profile')}catch{sheet.querySelector('p').textContent='Enregistrement impossible. Réessaie.'}});return
 }
 if(k==='help'||k==='rules'){header('Aide et règles','<h3>Comment jouer ?</h3>'+Array.from(info.querySelectorAll('p')).map(e=>e.outerHTML).join('')+'<h3>Et si je quitte la page ?</h3><p>Le dernier choix confirmé reste engagé. Le résultat sera inscrit à la prochaine consultation, même après déconnexion.</p><h3>Confidentialité</h3><p>Ton profil public affiche ton pseudo et tes initiales. Le classement affiche tes gains uniquement si tu choisis d’y figurer. Les comptes restent sur le serveur local.</p>',k==='rules'?'game':'profile');return}
 if(k==='prefs'){
 if(soundFromNav)panel.dataset.audioBack='game';else if(!panel.querySelector('#audioSwitch'))panel.dataset.audioBack='profile'
 header('Son et animation',stack('<button class="item" id="audioSwitch">Effets sonores<b>'+(active?'Activés':'Coupés')+'</b></button><button class="item" id="motionSwitch">Mouvements réduits<b>'+(reduceFX?'Oui':'Non')+'</b></button>')+'<h3>Voir un effet</h3><div class="pair">'+btn('Désamorçage','ok','secondary')+btn('Explosion','fail')+'</div><p>Aperçu sonore sans mise. Accessible quand aucun fil n’est engagé.</p>',panel.dataset.audioBack)
 panel.querySelectorAll('[data-page=ok],[data-page=fail]').forEach(b=>b.disabled=selected>=0||previewing);$('audioSwitch').onclick=()=>{sound.click();page('prefs')}
 $('motionSwitch').onclick=()=>{reduceFX=!reduceFX;localStorage.setItem('bxReduced',reduceFX?'1':'0');document.querySelectorAll('.snowfall').forEach(el=>el.hidden=reduceFX);scene?.reduce(reduceFX);page('prefs')};return
 }
 if(k==='fail'||k==='ok'){if(selected>=0||previewing){page('prefs');return}panel.close();preview(k==='ok');return}
 if(k.startsWith('detail')){
 let r=records[+k.slice(6)];if(!r)return
 header('Détail de la partie','<div class="card"><small>'+date(24000*r.cycle+20000)+'</small><div class="sum">'+amountNet(r.pay-r.stake)+'</div>'+(r.solo?'Partie solo':r.refunded?'Manche remboursée':r.pay===r.stake?'Solde inchangé':r.pay>r.stake?'Désamorçage réussi':'Bouclier activé')+'</div><h3>Décompte</h3>'+stack(item('Fil choisi',names[r.wire])+item('Mise',fmt(r.stake))+item('Montant reçu',fmt(r.pay))+item('Solde après la partie',visibleSum(r.balance)+' F'))+'<p>Les montants incluent la restitution éventuelle de la mise.</p>','history');return
 }
 header('Chargement…','')
 let a
 try{a=await api('/history')}catch{header('Indisponible','<p>Impossible de charger tes informations.</p>');return}
 if(id!==ticket)return
 records=a.history
 if(k==='cash'){
 header('Portefeuille','<div class="card funds"><div class="fundTitle">'+icon('cash')+'Solde disponible<button id="privacy" aria-label="Masquer le solde"><svg viewBox="0 0 24 24"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div><div class="sum"><span id="amount">'+visibleSum(a.balance-(a.held||0))+'</span> <em>FCFA</em></div><div class="pair">'+btn(icon('deposit')+'Dépôt','deposit')+btn(icon('withdraw')+'Retrait','withdraw','secondary')+'</div></div><p>Crédits de test · Aucun transfert d’argent réel.</p><h3>Activité de jeu</h3><button class="stats" data-page="history"><span>Parties<b>'+a.summary.games+'</b></span><span>Total misé<b>'+fmt(a.summary.volume)+'</b></span><span>Bilan net'+amountNet(a.summary.net)+'</span></button><h3>Derniers mouvements</h3>'+stack((records.length?logRows(records.slice(0,4)):'<div class="empty">'+icon('history')+'Tes résultats apparaîtront ici après ta première partie.</div>')+link('history','Tout consulter')))
 if(a.pending?.length){
 const waiting=document.createElement('section')
 waiting.innerHTML='<h3>Suivi SasPay</h3>'
 for(const t of a.pending){
 const [kind,amount]=JSON.parse(t.params)
 const button=document.createElement('button')
 button.className='secondary'
 button.textContent=kind+' · '+fmt(amount)+(t.status==='MISMATCH'?' · Écart à contrôler':' · Vérifier')
 button.disabled=t.status==='MISMATCH'
 button.onclick=async()=>{
 button.disabled=true
 try{
 const r=await api('/request',{ref:t.ref,provider:'SasPay sandbox',resume:true})
 if(id!==ticket)return
 if(r.pending){button.textContent=kind+' · '+fmt(amount)+' · Toujours en attente';button.disabled=false}
 else if(r.error){button.textContent=r.error;button.disabled=false}else page('cash')
 }catch{button.textContent='Réessayer';button.disabled=false}
 }
 waiting.append(button)
 if(t.status==='PENDING'&&waiting.children.length===1)setTimeout(()=>{if(id===ticket&&!button.disabled)button.click()},900)
 }
 sheet.querySelector('.funds').after(waiting)
 }
 if(a.requests?.length){
 const section=document.createElement('section')
 section.innerHTML='<h3>Demandes de test</h3>'+stack(a.requests.map(t=>'<div class="item"><span>'+t.kind+' · n° '+t.id+'<div class="hint">'+date(t.created)+' · '+t.status+'</div></span><b>'+fmt(t.amount)+'</b></div>').join(''))
 sheet.querySelector('.funds').after(section)
 }
 bindEye($('privacy'))
 }else if(k==='deposit'||k==='withdraw'){
 const dep=k==='deposit',label=dep?'Dépôt':'Retrait'
 const limit=dep?10000000:a.balance-(a.held||0)
 header(label,`<form id="transfer"><div class="card send"><div class="available">${icon('cash')} Solde disponible <b>${visibleSum(a.balance-(a.held||0))} FCFA</b></div>
 <label for="sum">${dep?'Montant à déposer':'Montant à retirer'}</label><div class="number"><input id="sum" type="number" inputmode="numeric" min="1" max="${limit}" required value="${limit?Math.min(1000,limit):''}" placeholder="0"><em>FCFA</em></div>
 <div class="quick">${[1000,2500,5000,10000].map(n=>'<button type="button" data-value="'+n+'" '+(n>limit?'disabled':'')+'>'+money(n)+'</button>').join('')}</div></div>
 <h3>${dep?'Mode de dépôt':'Mode de retrait'}</h3><div class="stack" id="provider">${(a.sasTest?['SasPay sandbox','Lomopay']:['SaaS Pay','Lomopay']).map((n,i)=>'<label><span>' +n[0]+'</span>'+(n==='SaaS Pay'?'SasPay · simulation':n)+'<input name="network" type="radio" value="'+n+'" '+(i?'':'checked')+'></label>').join('')}</div>
 <p class="notice">${icon('shield')} Simulation uniquement. Aucun transfert d’argent réel.</p><button class="primary" ${limit?'':'disabled'}>Voir le récapitulatif ${icon('next')}</button></form>`,'cash')
 const paint=()=>panel.querySelectorAll('[data-value]').forEach(b=>b.classList.toggle('pick',+b.dataset.value===+$('sum').value))
 panel.querySelectorAll('[data-value]').forEach(b=>b.onclick=()=>{$('sum').value=b.dataset.value;paint()})
 $('sum').oninput=paint;paint()
 $('transfer').onsubmit=e=>{
 e.preventDefault()
 const amount=+$('sum').value,provider=$('transfer').elements.network.value
 const sandbox=provider==='SasPay sandbox'
 header(label+' · Crédits de test',(sandbox?'<label>Réseau de test<select id="sasNet"><option value="moov_bf">Moov BF</option><option value="orange_bf">Orange BF</option></select></label><label>Scénario<select id="sasCase"><option value="0">Succès</option><option value="1">Échec</option><option value="2">Solde insuffisant</option><option value="9">En attente</option></select></label><p>Sandbox · 500 à 50 000 crédits · numéro fictif</p>':'')+stack(item('Prestataire simulé',provider)+item('Montant',fmt(amount))+item('Solde projeté',visibleSum(a.balance+(dep?amount:-amount))+' F'))+'<p id="noticeTx">Le solde de test change après confirmation. Aucun transfert d’argent réel.</p><button id="confirmTx" class="primary">Confirmer la simulation</button>','cash')
 const ref=crypto.randomUUID();$('confirmTx').onclick=async e=>{
 const button=e.currentTarget;button.disabled=true
 try{
 if(sandbox){$('sasNet').disabled=true;$('sasCase').disabled=true}
 const result=await api('/request',{kind:label,amount,provider,ref,network:$('sasNet')?.value,scenario:$('sasCase')?.value})
 if(ticket!==id)return
 if(result.pending){button.disabled=false;button.textContent='Vérifier le statut'}
 if(result.error){$('noticeTx').textContent=result.error;return}
 sync();header('Opération confirmée','<p>'+label+' de '+fmt(amount)+' en crédits de test · n° '+result.id+'</p>'+btn('Voir le portefeuille','cash'),'cash')
 }catch{if(ticket===id)$('noticeTx').textContent='Vérifie tes demandes dans le portefeuille avant de recommencer.'}
 }
 }
 }else if(k==='history'){
 header('Historique des parties','<div class="card funds"><div class="fundTitle">'+icon('history')+'Bilan net</div><div class="sum">'+amountNet(a.summary.net)+'</div><div class="available">'+a.summary.games+(a.summary.games===1?' partie':' parties')+'<b>'+fmt(a.summary.volume)+' misés</b></div></div><div class="tabs">'+['Toutes','Gains','Pertes'].map((n,i)=>'<button data-filter="'+i+'">'+n+'</button>').join('')+'</div><div id="results"></div><p>100 dernières parties au maximum · Heure de Ouagadougou</p>')
 const tabs=[...panel.querySelectorAll('[data-filter]')]
 function filter(i){
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const rows=records.filter(r=>!i||(i===1?r.pay>r.stake:r.pay<r.stake))
 $('results').innerHTML=stack(rows.length?logRows(rows):'<div class="empty">'+icon('history')+(i?'Aucune partie pour ce filtre.':'Aucune partie enregistrée.')+'</div>')
 }
 tabs.forEach((b,i)=>b.onclick=()=>filter(i));filter(0)
 }else if(k==='partners'){
 header('Parrainage','<div class="card"><small>MON CODE</small><div class="sum letter">'+name+'</div><button class="primary" id="copy">Copier mon lien</button></div><p id="copyStatus">Le lien préremplit ton code à l’inscription.</p>'+stack(item('Inscriptions avec ce code',a.invited)+item('Participations hors remboursements',a.referral.entries)+item('Frais de plateforme associés',fmt(a.referral.fees)))+'<h3>Confidentialité</h3><p>Aucune donnée individuelle des filleuls n’est affichée. Ces frais ne sont pas des gains du parrain. Taux non défini, aucune commission acquise ni payable.</p>','profile')
 $('copy').onclick=async()=>{let url=location.origin+'/access?ref='+encodeURIComponent(name);try{await navigator.clipboard.writeText(url);$('copyStatus').textContent='Lien copié.'}catch{$('copyStatus').textContent=url}}
 }else if(k==='break'){
 header('Pause de jeu',a.until>Date.now()?'<p>Pause active jusqu’au '+date(a.until)+' (Ouagadougou).</p>':'<p>Cette pause empêche tout nouveau choix sur ton compte. Elle ne peut pas être écourtée.</p><form id="pauseForm"><label>DURÉE<select id="hours"><option value="1">1 heure</option><option value="24">24 heures</option><option value="168">7 jours</option></select></label><label style="display:flex;align-items:center;gap:10px"><input type="checkbox" style="width:auto" required>Je confirme la durée de ma pause.</label><button class="primary">Activer la pause</button></form><p id="pauseNotice"></p>','profile')
 if($('pauseForm'))$('pauseForm').onsubmit=async e=>{e.preventDefault();let r=await fetch('/pause',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({hours:+$('hours').value})});if(r.ok){sync();page(k)}else $('pauseNotice').textContent=(await r.json()).error}
 }
}

window.addEventListener('ledgerchange',()=>{if(panel.open&&['cash','history'].includes(currentView))page(currentView);if($('accountSum'))queueMicrotask(()=>$('accountSum')&&($('accountSum').textContent=visibleSum(total)+' FCFA'))})
function renderRanking(data,name,id,mode='net'){
 const trophy='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 5h14v7c0 12-14 12-14 0ZM9 7H4q0 9 6 9m13-9h5q0 9-6 9M16 21v5m-6 1h12M14 11l2-2 2 2-2 2Z"/></svg>'
 const row=(r,i)=>'<div class="rankRow'+(name===r.name?' mine':'')+'"><span class="position">'+r.place+'</span>'+artImg(faces[r.face||0].src,'rankPic')+'<b>'+r.name+'</b><strong>+'+money(r.gain)+' <em>F</em></strong></div>'
 const list=data[mode]
 const best=mode==='best'
 const copy=best?'Plus grand gain sur une partie, mise déduite.':'Total reçu moins toutes les mises, pertes incluses.'
 const rank=data.ranks?.[mode]
 const personal='<div class="myPlace">'+artImg(chosenFace().src,'rankPic')+'<span>Mon rang</span><b>'+(rank?'N° '+money(rank):data.joined?'Aucune partie':'Hors classement')+'</b></div>'
 const podium='<div class="podium">'+[1,0,2].map(i=>{
 const r=list[i]
 return '<div class="step step'+i+'">'+(r?artImg(faces[r.face||0].src,'champ')+'<b>'+r.name+'</b><small>+'+money(r.gain)+' F</small>':'')+'<div>'+(r?r.place:'—')+'</div></div>'
 }).join('')+'</div>'
 const line=personal+(list.length?podium+(list.length>3?'<div class="stack standings">'+list.slice(3).map(row).join('')+'</div>':''):'<div class="stack empty">'+trophy+'Aucun gain positif publié pour le moment.</div>')
 const member='<div class="stack consent"><button role="switch" aria-checked="'+data.joined+'" id="joinRank">Figurer au classement<i></i></button><p>Les autres joueurs verront ton avatar, ton pseudo et tes gains positifs. Ton solde reste privé.</p></div>'
 header('Classement mondial','<div class="tabs rankTabs"><button data-mode="net" aria-pressed="'+!best+'">Gains nets</button><button data-mode="best" aria-pressed="'+best+'">Meilleure partie</button></div><div class="rankTitle">'+trophy+'<div><b>'+(best?'Records individuels':'Gains cumulés')+'</b><small>Top 50 · Toutes périodes · FCFA</small></div></div><p>'+copy+'</p>'+line+member+'<a class="item" href="/u/'+name+'">Voir ma fiche publique ↗</a>','profile')
 sheet.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>renderRanking(data,name,id,b.dataset.mode))
 const sw=$('joinRank')
 sw.onclick=async()=>{
  sw.disabled=true
  sheet.querySelectorAll('[data-mode]').forEach(b=>b.disabled=true)
  try{
   const updated=await api('/ranking',{joined:!data.joined})
   if(id===ticket)renderRanking(updated,name,id,mode)
  }catch{
   if(id===ticket){sw.disabled=false;sheet.querySelectorAll('[data-mode]').forEach(b=>b.disabled=false);sw.nextElementSibling.textContent='Modification non confirmée. Réessaie.'}
  }
 }
}

if(location.hash==='#inbox')window.addEventListener('load',()=>page('inbox'))
