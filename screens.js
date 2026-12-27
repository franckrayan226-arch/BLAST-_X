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
 const sign=incoming?'M15 15h7m-3.5-3.5v7':'M15 15h7'
 return '<svg class="moneyMark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M11 19H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v1M2 9h18M6 15h3"/><path d="'+sign+'"/></svg>'
}
const icon=k=>k==='deposit'||k==='withdraw'?transactionMark(k):art[k]?artImg(art[k]):lineIcon(k)
const lineIcon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const eyeButton=document.createElement('button')
eyeButton.id='gameEye'
wallet.after(eyeButton)
function bindEye(b){
 if(b===eyeButton){
 const line=discreet?'M3 10Q12 20 21 10M5.6 12.4l-1.8 2.4M12 15v2.8M18.4 12.4l1.8 2.4':'M2 12Q12 -.5 22 12Q12 24.5 2 12Z'
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+line+'"/>'+(discreet?'':'<circle cx="12" cy="12" r="2.7"/>')+'</svg>'
 }else b.innerHTML=icon('eye')
 b.classList.toggle('masked',discreet&&b!==eyeButton)
 b.setAttribute('aria-label',discreet?'Afficher le solde':'Masquer le solde')
 b.onclick=()=>{discreet=!discreet;localStorage.setItem('bxMask',discreet?'1':'0');showBalance();bindEye(eyeButton);if(panel.open&&currentView==='cash')page('cash')}
}
bindEye(eyeButton)
document.querySelectorAll('#homeFolio .transfers button').forEach(button=>{
 const deposit=button.dataset.page==='deposit'
 const id=deposit?'iceIn':'iceOut'
 const [light,mid,deep]=deposit?['#d9ffff','#5adbea','#1681ae']:['#fff4dc','#ffbb82','#df693e']
 button.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" viewBox="0 0 40 40" fill="none">
 <defs>
 <linearGradient id="${id}Body" x1="0" y1="0" x2=".86" y2="1">
 <stop stop-color="${light}"/><stop offset=".43" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
 <linearGradient id="${id}Edge" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="white"/><stop offset=".6" stop-color="${light}" stop-opacity=".22"/><stop offset="1" stop-color="${light}"/></linearGradient>
 </defs>
 <g transform="rotate(${deposit?-12:12} 20 20)">
 <rect x="5" y="6.5" width="30" height="30" rx="10" fill="${deep}" stroke="${mid}" stroke-width=".65"/>
 <rect x="5" y="4" width="30" height="30" rx="10" fill="url(#${id}Body)" stroke="url(#${id}Edge)" stroke-width="1.1"/>
 <path d="M6 17Q6 5 16 5H24Q30 5 32 9Q14 10 6 24Z" fill="white" opacity=".24"/>
 <path d="M9 10Q11 6 17 6H21" stroke="white" stroke-opacity=".85" stroke-linecap="round"/>
 <path d="M23 32Q32 32 33 24" stroke="${light}" stroke-opacity=".65" stroke-linecap="round"/>
 </g>
 <path class="iceSign" d="M13.5 19.5h13${deposit?'M20 13v13':''}" stroke="#102941" stroke-width="3.1" stroke-linecap="round"/>
 </svg>`)
})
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
 return ['deposit','withdraw','cash','transactions'].includes(k)?'cash':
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
 const info=await api('/history').catch(()=>null)
 if(id!==ticket)return
 header('Mon profil',`<section class="mountain"><div class="summit"></div><button id="editFace" aria-label="Modifier mon avatar">${artImg(chosenFace().src,'mascot')}<span><svg viewBox="0 0 24 24"><path d="M4 16 16 4l4 4-12 12-5 1zM14 6l4 4"/></svg></span></button><div class="who"><strong>${name}</strong><button data-page="ranking">Profil public ↗</button></div><div class="metrics"><span><b>${info?Number(info.summary.games).toLocaleString('fr-FR'):'—'}</b>Parties</span><span><b>${info?visibleSum(info.summary.volume):'—'}</b>Mises · F</span><span><b>${info?visibleSum(info.summary.net):'—'}</b>Bilan · F</span></div><button class="purse" data-page="cash">Portefeuille <b>${visibleSum(info?info.balance-info.held:total)} F →</b></button></section>`+'<h3>Mon espace</h3>'+stack(link('transactions','Transactions','cash')+link('history','Historique des parties')+link('partners','Parrainage','people'))+'<h3>Préférences</h3>'+stack(link('inbox','Notifications','notice')+link('security','Sécurité du compte','shield')+link('prefs','Son et animation','sound')+link('break','Pause de jeu','shield')+link('help','Aide et règles','help'))+'<button class="danger" id="signout">Se déconnecter</button>')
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
 header('Sécurité du compte','<button class="secondary" id="disconnectOthers">Fermer mes autres sessions</button><p role="status" id="sessionsNote"></p><div class="card"><h3>Code de secours</h3><p>Crée un code personnel pour réinitialiser ton mot de passe. Chaque nouveau code remplace le précédent.</p><form id="safeForm"><label>Mot de passe actuel<input type="password" autocomplete="current-password" id="currentPass" minlength="10" maxlength="128" required></label><button class="primary">Générer un code</button></form><p role="status" id="safeNote"></p></div><p>Conserve ton code de secours. Vérifie aussi ton adresse e-mail avant de perdre ton téléphone.</p>','profile')
 const card=document.createElement('section')
 card.className='card'
 card.innerHTML='<h3>Double vérification des retraits</h3><p>Utilise une application comme Google Authenticator. Garde une copie privée de la clé. Le code de secours du compte ne remplace pas ce second facteur.</p><div id="setupStep"><input id="factorPw" type="password" autocomplete="current-password" placeholder="Mot de passe"><button class="secondary" id="setupStart">Configurer</button></div><p role="status" id="setupNote"></p>'
 $('disconnectOthers').before(card)
 const recovery=document.createElement('section')
 recovery.className='card'
 recovery.innerHTML='<h3>Adresse de secours</h3><p>Vérifie ton adresse avant de perdre ton téléphone. Après une récupération, les retraits sont suspendus 24 h.</p><select id="emailAction"><option value="bind">Associer mon adresse</option><option value="factor">J’ai perdu mon téléphone et mon code</option></select><input type="email" id="recoveryMail" placeholder="Adresse e-mail"><button class="secondary" id="getPin">Envoyer le code</button><input inputmode="numeric" id="verifyPin" maxlength="10" placeholder="Code e-mail · 10 chiffres"><input type="password" id="verifyPassword" autocomplete="current-password" placeholder="Mot de passe actuel"><input inputmode="numeric" id="verifyTotp" maxlength="6" placeholder="Authenticator si activé"><button class="primary" id="bindMail">Vérifier mon adresse</button><p id="mailNote" role="status"></p>'
 card.before(recovery)
 $('emailAction').onchange=()=>{
 const reset=$('emailAction').value==='factor'
 $('verifyPin').value='';$('verifyTotp').hidden=reset
 $('bindMail').textContent=reset?'Réinitialiser la sécurité des retraits':'Vérifier mon adresse'
 }
 async function emailAction(send){
 const purpose=$('emailAction').value,email=$('recoveryMail').value
 const data=send?{purpose,email}:{email,password:$('verifyPassword').value,otp:$('verifyTotp').value,mailCode:$('verifyPin').value,bindEmail:purpose==='bind',recover:purpose==='factor'}
 if(!send){$('verifyPassword').value=$('verifyPin').value=$('verifyTotp').value=''}
 try{
 const r=await api(send?'/email-code':'/factor',data)
 if(id!==ticket)return
 $('mailNote').textContent=r.error||r.notice||(purpose==='bind'?'Adresse vérifiée.':'Réinitialisation terminée. Configure à nouveau Authenticator.')
 if(r.ok&&purpose==='factor')page('security')
 }catch{if(id===ticket)$('mailNote').textContent='Service indisponible.'}
 }
 $('getPin').onclick=()=>emailAction(true)
 $('bindMail').onclick=()=>emailAction(false)
 const showRescue=r=>{
 const step=$('setupStep')
 step.innerHTML='<p>Double vérification active. Conserve ces deux codes séparément, dont un sur papier hors du téléphone. Utiliser un code invalide les deux. Ils remplacent les anciens et ne seront affichés qu’une fois.</p><code style="display:block;overflow-wrap:anywhere;user-select:all"></code><button class="secondary">Je l’ai conservé</button>'
 step.querySelector('code').textContent=r.rescue
 if(r.spare){
 const spare=step.querySelector('code').cloneNode(false)
 spare.textContent=r.spare
 step.querySelector('code').after(spare)
 }
 step.querySelector('button').onclick=()=>page('security')
 }
 api('/history').then(h=>{
 if(id!==ticket||!h.factor)return
 $('setupStep').innerHTML='<p>Activée ✓</p><button class="secondary" id="rotateFactor">Créer un code de secours</button><button class="secondary" id="lostFactor">Téléphone perdu ?</button><div id="rescueForm"></div>'
 function form(recover){
 $('rescueForm').innerHTML='<p>'+(recover?'Utilise un des codes de secours des retraits. Les deux seront annulés et les retraits suspendus 24 h. Les autres sessions seront fermées et il faudra configurer ton nouveau téléphone.':'Remplace le code précédent avec ton mot de passe et un code Authenticator.')+'</p><input type="password" id="rescuePassword" placeholder="Mot de passe" autocomplete="current-password"><input id="rescueValue" placeholder="'+(recover?'Code de secours des retraits':'Code Authenticator')+'" autocomplete="off"><button class="primary" id="confirmRescue">'+(recover?'Réinitialiser la double vérification':'Créer mon code')+'</button>'
 $('confirmRescue').onclick=async()=>{
 const password=$('rescuePassword').value,value=$('rescueValue').value.trim()
 $('rescuePassword').value=$('rescueValue').value=''
 try{
 const r=await api('/factor',{password,...(recover?{recover:true,rescue:value}:{rotate:true,otp:value})})
 if(id!==ticket)return
 $('setupNote').textContent=r.error||''
 if(r.rescue)showRescue(r)
 else if(r.ok)page('security')
 }catch{if(id===ticket)$('setupNote').textContent='Réessaie plus tard.'}
 }
 }
 $('rotateFactor').onclick=()=>form(false)
 $('lostFactor').onclick=()=>form(true)
 }).catch(()=>{})
 $('setupStart').onclick=async()=>{
 const perform=async payload=>{
 try{
 const r=await api('/factor',payload)
 if(id!==ticket)return
 $('setupNote').textContent=r.error||''
 if(r.error)return
 if(r.rescue){showRescue(r);return}
 $('setupStep').innerHTML='<p>Scanne ce QR ou saisis la clé dans ton application. Confirme dans les 10 minutes.</p><img alt="QR privé" style="width:180px;max-width:100%"><code style="display:block;overflow-wrap:anywhere"></code><input autocomplete="one-time-code" inputmode="numeric" maxlength="6" placeholder="Code à 6 chiffres" id="setupOtp"><button class="primary" id="setupFinish">Activer</button>'
 card.querySelector('img').src=r.qr;card.querySelector('code').textContent=r.secret
 $('setupFinish').onclick=()=>perform({activate:true,otp:$('setupOtp').value.trim()})
 }catch{if(id===ticket)$('setupNote').textContent='Configuration indisponible.'}
 }
 const password=$('factorPw').value;$('factorPw').value=''
 await perform({password})
 }
 $('disconnectOthers').onclick=async()=>{
 try{await api('/revoke-others',{});if(id===ticket)$('sessionsNote').textContent='Tes autres sessions sont fermées.'}
 catch{if(id===ticket)$('sessionsNote').textContent='Réessaie plus tard.'}
 }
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
 if(k==='help'||k==='rules')return showManual(k)
 if(k==='prefs'){
 if(soundFromNav)panel.dataset.audioBack='game';else if(!panel.querySelector('#audioSwitch'))panel.dataset.audioBack='profile'
 header('Son et animation',stack('<button class="item" id="audioSwitch">Effets sonores<b>'+(active?'Activés':'Coupés')+'</b></button><button class="item" id="motionSwitch">Mouvements réduits<b>'+(reduceFX?'Oui':'Non')+'</b></button>')+'<h3>Voir un effet</h3><div class="pair">'+btn('Désamorçage','ok','secondary')+btn('Explosion','fail')+'</div><p>Aperçu sonore sans mise. Accessible quand aucun fil n’est engagé.</p>',panel.dataset.audioBack)
 panel.querySelectorAll('[data-page=ok],[data-page=fail]').forEach(b=>b.disabled=selected>=0||previewing);$('audioSwitch').onclick=()=>{sound.click();page('prefs')}
 $('motionSwitch').onclick=()=>{reduceFX=!reduceFX;localStorage.setItem('bxReduced',reduceFX?'1':'0');document.querySelectorAll('.snowfall').forEach(el=>el.hidden=reduceFX);scene?.reduce(reduceFX);page('prefs')};return
 }
 if(k==='fail'||k==='ok'){if(selected>=0||previewing){page('prefs');return}panel.close();preview(k==='ok');return}
 if(k.startsWith('detail')){
 let r=records[+k.slice(6)];if(!r)return
 header('Détail de la partie','<div class="card"><small>'+date(24000*r.cycle+20000)+'</small><div class="sum">'+amountNet(r.pay-r.stake)+'</div>'+(r.solo?'Partie solo':r.pay===r.stake?'Solde inchangé':r.pay>r.stake?'Désamorçage réussi':'Bouclier activé')+'</div><h3>Décompte</h3>'+stack(item('Fil choisi',names[r.wire])+item('Mise',fmt(r.stake))+item('Montant reçu',fmt(r.pay))+item('Solde après la partie',visibleSum(r.balance)+' F'))+'<p>Les montants reçus incluent la mise.</p>','history');return
 }
 header('Chargement…','')
 let a
 try{a=await api('/history')}catch{header('Indisponible','<p>Impossible de charger tes informations.</p>');return}
 if(id!==ticket)return
 records=a.history
 const networkName=n=>n==='orange_bf'?'Orange Money BF':'Moov Money BF'
 const mark=n=>'<img class="carrier" alt="" src="/'+(n==='orange_bf'?'orange-bf.svg':'moov-bf.png')+'">'
 const transferRows=list=>list.map(t=>{
 const dep=t.kind==='Dépôt',net=t.network||(t.provider==='Orange Money BF'?'orange_bf':t.provider==='Moov Money BF'?'moov_bf':'')
 return `<details class="movement"><summary><i>${net?mark(net):transactionMark(dep?'deposit':'withdraw')}</i><span>${t.kind}<small>${net?networkName(net):t.provider} · ${date(t.created).slice(0,10)}</small></span><b>${dep?'+':'−'}${visibleSum(t.amount)} F</b></summary><p>N° ${t.id} · ${t.status} · ${date(t.created)} · Test</p></details>`
 }).join('')||'<p class="blank">Aucun mouvement pour le moment.</p>'
 if(k==='transactions'){
 header('Transactions','<div class="ledgerTabs">'+['Tout','Dépôts','Retraits'].map((l,i)=>'<button aria-pressed="'+!i+'">'+l+'</button>').join('')+'</div><div id="txList">'+transferRows(a.requests)+'</div>','cash')
 const tabs=sheet.querySelectorAll('.ledgerTabs button')
 tabs.forEach((el,i)=>el.onclick=()=>{tabs.forEach(x=>x.setAttribute('aria-pressed',String(x===el)));$('txList').innerHTML=transferRows(a.requests.filter(t=>!i||t.kind===(i===1?'Dépôt':'Retrait')))})
 return
 }
 if(k==='cash'){
 header('Portefeuille',`<section class="funds winterFunds"><button id="privacy" aria-label="Masquer le solde"></button>Solde disponible<strong><span id="amount">${visibleSum(a.balance-a.held)}</span> <em>FCFA</em></strong><small>@${name} · Crédits de test</small></section>
 <div class="shortcuts">${[['deposit','Dépôt'],['withdraw','Retrait'],['history','Parties'],['profile','Profil']].map(([k,t])=>'<button data-page="'+k+'"><i>'+(k==='deposit'||k==='withdraw'?transactionMark(k):lineIcon(k==='profile'?'people':k))+'</i>'+t+'</button>').join('')}</div>
 <div class="ledgerTitle">Transactions<button data-page="transactions">Tout voir</button></div>${transferRows(a.requests.slice(0,5))}`)
 if(a.pending?.length){
 const waiting=document.createElement('section')
 waiting.innerHTML='<h3>Suivi SasPay</h3>'
 for(const t of a.pending){
 const [kind,amount]=JSON.parse(t.params)
 const button=document.createElement('button')
 button.className='secondary'
 button.textContent=kind+' · '+fmt(amount)+(t.status==='MISMATCH'?' · Écart à contrôler':' · Vérifier')
 button.disabled=t.status==='MISMATCH'
 let round=0,timer
 function schedule(){
 clearTimeout(timer)
 if(round<4)timer=setTimeout(()=>{if(id===ticket&&!button.disabled)button.click()},[3500,8500,16000,30000][round++]+waiting.children.length*400)
 }
 button.onclick=async()=>{
 button.disabled=true
 try{
 const r=await api('/request',{ref:t.ref,provider:a.livePay?'SasPay Live':'SasPay sandbox',resume:true})
 if(id!==ticket)return
 if(r.pending){button.textContent=kind+' · '+fmt(amount)+' · Toujours en attente';button.disabled=false;schedule()}
 else if(r.error){button.textContent=r.error;button.disabled=false;sync()}else {sync();page('cash')}
 }catch{button.textContent='Réessayer';button.disabled=false}
 }
 waiting.append(button)
 if(t.status==='PENDING'||t.status==='SUCCESS')schedule()
 }
 sheet.querySelector('.funds').after(waiting)
 }
 bindEye($('privacy'))
 }else if(k==='deposit'||k==='withdraw'){
 const dep=k==='deposit',label=dep?'Dépôt':'Retrait'
 const preview=!!a.paymentsClosed||(!dep&&(a.paused||!a.factor))
 const reason=a.paymentsClosed?'Paiements suspendus':a.paused?'Retraits suspendus':'Double vérification requise'
 const min=1000,limit=dep||preview?50000:Math.min(50000,a.balance-Number(a.held||0))
 const sandbox=!preview&&a.sasTest,ref=crypto.randomUUID()
 header(label,`<form id="transfer"> ${preview?'<p role="status">'+reason+' · Vérification uniquement. Aucun transfert ne sera envoyé.</p>'+(!dep&&!a.factor?'<button type="button" class="secondary" data-page="security">Sécurité du compte</button>':''):''}<div class="card send"><div class="available">${icon('cash')} Solde disponible <b>${visibleSum(a.balance-a.held)} FCFA</b></div>
 <label for="sum">${dep?'Montant à déposer':'Montant à retirer'}</label><div class="number"><input id="sum" type="number" inputmode="numeric" min="${min}" max="${limit}" required value="${limit>=min?min:''}" placeholder="0"><em>FCFA</em></div>
 <small>Minimum ${sandbox?"SasPay ":""}${money(min)} FCFA · Maximum 50 000 FCFA</small>
 <div class="quick">${[1000,2500,5000,10000].map(n=>'<button type="button" data-value="'+n+'" '+(n>limit?'disabled':'')+'>'+money(n)+'</button>').join('')}</div></div>
 <h3>Réseau mobile</h3><div class="carriers">${['orange_bf','moov_bf'].map(n=>'<label><input type="radio" name="network" required value="'+n+'">'+mark(n)+'<span>'+networkName(n)+'</span></label>').join('')}</div>
  ${preview||a.livePay?`<div class="card send"><label for="livePhone">${dep?'Numéro à débiter':'Numéro à créditer'}</label><div class="number"><em>+226</em><input id="livePhone" type="tel" inputmode="tel" autocomplete="tel-national" maxlength="22" required placeholder="XX XX XX XX" aria-describedby="phoneHint"></div><small id="phoneHint">8 chiffres · Burkina Faso</small><p id="recapMobile" aria-live="polite"></p></div>`:''}
 ${!dep&&!preview?`<div class="txCheck"><input autocomplete="username" value="${name}" hidden><label>Mot de passe<input id="txPassword" type="password" autocomplete="current-password" maxlength="128" required></label><label>Authenticator<input id="txOtp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6 chiffres" pattern="[0-9]{6}" required></label></div>`:''}
 ${sandbox?'<details><summary>Scénario Sandbox</summary><select id="sasCase"><option value="0">Succès</option><option value="1">Échec</option><option value="2">Solde insuffisant</option><option value="9">En attente</option></select></details>':''}
 <p id="noticeTx" role="status">${preview?'':limit<min?'Solde insuffisant.':a.livePay?'Vérifie le numéro et le montant avant de confirmer.':'Simulation · Aucun transfert réel.'}</p><button id="confirmTx" class="primary" ${limit<min?'disabled':''}></button></form>`,'cash')
 const form=$('transfer'),button=$('confirmTx')
 const paint=()=>{
 panel.querySelectorAll('[data-value]').forEach(b=>b.classList.toggle('pick',+b.dataset.value===+$('sum').value))
 const net=form.elements.network.value
 const mobile=$('livePhone')
 if(mobile){
 const digits=mobile.value.replace(/[\s-]/g,'').replace(/^(?:\+226|00226)(?=\d{8}$)/,'')
 const valid=/^\d{8}$/.test(digits)
 mobile.setCustomValidity(valid?'':'Saisis les 8 chiffres du numéro burkinabè.')
 mobile.dataset.local=valid?digits:''
 $('recapMobile').textContent=net&&valid&&$('sum').validity.valid?networkName(net)+' · +226 '+digits.match(/../g).join(' ')+' · '+fmt(+$('sum').value)+' FCFA':''
 }
 if(preview){button.disabled=true;button.textContent=reason;return}
 button.textContent=(dep?'Déposer':'Retirer')+($('sum').validity.valid?' '+fmt(+$('sum').value):'')+(net?' · '+(net==='orange_bf'?'Orange':'Moov'):'')
 }
 panel.querySelectorAll('[data-value]').forEach(b=>b.onclick=()=>{$('sum').value=b.dataset.value;paint()})
 form.oninput=paint;form.onchange=paint;paint()
 form.onsubmit=async e=>{
 e.preventDefault()
 if(preview||button.disabled)return
 const amount=+$('sum').value,network=form.elements.network.value,provider=a.livePay?'SasPay Live':sandbox?'SasPay sandbox':networkName(network)
 button.disabled=true
 try{
 const password=$('txPassword')?.value
 if(!dep&&!password){$('txPassword').focus();button.disabled=false;return}
 const otp=$('txOtp')?.value.trim()
 if(!dep&&!/^\d{6}$/.test(otp)){$('txOtp').focus();button.disabled=false;return}
 if(!dep){$('txPassword').value='';$('txOtp').value=''}
 const scenario=$('sasCase')?.value;form.querySelectorAll('input,select,button').forEach(el=>el.disabled=true)
 let result=await api('/request',{kind:label,amount,provider,ref,network,password,otp,scenario,phone:$('livePhone')?.dataset.local})
 for(const ms of [2500,5000,10000,20000]){
 if(ticket!==id)return
 if(!result.pending||(!sandbox&&!a.livePay))break
 $('noticeTx').textContent='Confirmation SasPay en attente. '+(dep?'':'Montant réservé. ')+'Vérification automatique…'
 button.textContent='Vérification…'
 await new Promise(resolve=>setTimeout(resolve,ms))
 if(ticket!==id)return
 result=await api('/request',{ref,provider,resume:true})
 }
 if(ticket!==id)return
 if(result.pending){button.type='button';button.disabled=false;button.textContent='Suivre dans le portefeuille';button.onclick=()=>page('cash')}
 if(result.error||!result.id){
 $('noticeTx').textContent=result.error||'Confirmation indisponible. Consulte le portefeuille.'
 if(result.retryPassword){form.querySelectorAll('input,select,button').forEach(el=>el.disabled=false);$('txPassword').focus();return}
 if(!result.pending){button.type='button';button.textContent='Voir le portefeuille';button.disabled=false;button.onclick=()=>page('cash')}
 sync();return
 }
 const fresh=await api('/history')
 if(ticket!==id)return
 if(!fresh.requests.some(t=>t.ref===ref))throw Error('Missing entry')
 total=fresh.balance-fresh.held;showBalance()
 header('Opération confirmée','<p>'+label+' de '+fmt(amount)+' FCFA · n° '+result.id+'</p><p>Solde disponible · '+visibleSum(total)+' FCFA</p>'+btn('Voir le portefeuille','cash'),'cash')
 }catch{if(ticket===id)$('noticeTx').textContent='Vérifie tes demandes dans le portefeuille avant de recommencer.'}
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
 header('Parrainage','<div class="card"><small>MON CODE</small><div class="sum letter">'+name+'</div><button class="primary" id="copy">Copier mon lien</button></div><p id="copyStatus">Le lien préremplit ton code à l’inscription.</p>'+stack(item('Inscriptions avec ce code',a.invited)+item('Participations comptées',a.referral.entries)+item('Frais de plateforme associés',fmt(a.referral.fees)))+'<h3>Confidentialité</h3><p>Aucune donnée individuelle des filleuls n’est affichée. Ces frais ne sont pas des gains du parrain. Taux non défini, aucune commission acquise ni payable.</p>','profile')
 $('copy').onclick=async()=>{let url=location.origin+'/access?ref='+encodeURIComponent(name);try{await navigator.clipboard.writeText(url);$('copyStatus').textContent='Lien copié.'}catch{$('copyStatus').textContent=url}}
 }else if(k==='break'){
 header('Pause de jeu',a.until>Date.now()?'<p>Pause active jusqu’au '+date(a.until)+' (Ouagadougou).</p>':'<p>Cette pause empêche tout nouveau choix sur ton compte. Elle ne peut pas être écourtée.</p><form id="pauseForm"><label>DURÉE<select id="hours"><option value="1">1 heure</option><option value="24">24 heures</option><option value="168">7 jours</option></select></label><label style="display:flex;align-items:center;gap:10px"><input type="checkbox" style="width:auto" required>Je confirme la durée de ma pause.</label><button class="primary">Activer la pause</button></form><p id="pauseNotice"></p>','profile')
 if($('pauseForm'))$('pauseForm').onsubmit=async e=>{e.preventDefault();let r=await fetch('/pause',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({hours:+$('hours').value})});if(r.ok){sync();page(k)}else $('pauseNotice').textContent=(await r.json()).error}
 }
}

window.addEventListener('ledgerchange',()=>{if(panel.open&&['cash','history','transactions','profile'].includes(currentView))page(currentView);if($('accountSum'))queueMicrotask(()=>$('accountSum')&&($('accountSum').textContent=visibleSum(total)+' FCFA'))})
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

function showManual(k,step=0){
 const arrow='<path d="M0 0h28m-7-7 7 7-7 7" fill="none" stroke="#ffb478" stroke-width="2.5" stroke-linecap="round"/>'
 const line=(x,y)=>'<g transform="translate('+x+' '+y+')">'+arrow+'</g>'
 const box=(x,y,w,text,lit=false)=>`<rect x="${x}" y="${y}" width="${w}" height="38" rx="12" fill="${lit?'#ffb57e':'#213e60'}"/><text x="${x+w/2}" y="${y+24}" fill="${lit?'#112138':'#f6faff'}">${text}</text>`
 const steps=[
 ['La mise','Choisis ton montant',box(8,37,48,'−')+line(64,56)+box(101,37,98,'1 000 F',true)+line(207,56)+box(244,37,48,'+') ,
 'Choisis un montant proposé ou utilise les boutons − et +. Tu peux miser de <b>500 à 50 000 crédits</b>, par pas de 500.',
 'Choisir le montant seul ne débite rien. Dans cette version, les crédits de test n’ont aucune valeur monétaire.'],
 ['Les fils','Touche un seul fil',['#ff6354','#ffca49','#fbfdff','#62aaff','#64e6a7'].map((c,i)=>`<path d="M${26+i*43} 12v22q0 14 -8 24t-8 29" stroke="${c}" fill="none" stroke-width="9" stroke-linecap="round"/>`).join('')+'<circle cx="147" cy="64" r="17" fill="none" stroke="#fff" stroke-dasharray="4 3"/><path d="M227 84Q208 55 173 64l9-9m-9 9 11 6" fill="none" stroke="#ffb478" stroke-width="3"/><text x="251" y="100">Toucher</text>',
 'Pendant les <b>15 secondes</b> de choix, touche un fil pour engager ta mise. Vérifie qu’il est sélectionné. Touche-le à nouveau pour annuler ou choisis une autre couleur avant la fermeture.',
 'Le dernier choix confirmé reste engagé même si tu quittes le jeu. Sans fil sélectionné, aucun débit. La couleur et tes pertes passées ne changent pas tes chances.'],
 ['Le chrono','Une manche en 24 secondes',box(4,22,84,'15 s',true)+line(95,41)+box(130,22,60,'5 s')+line(197,41)+box(232,22,64,'4 s')+'<text x="46" y="85">Choix</text><text x="160" y="85">Calcul</text><text x="264" y="85">Résultat</text>',
 'Le même chrono tourne pour tous. Si tu arrives en cours de manche, il te reste le temps indiqué sur la bombe. À zéro, les choix sont verrouillés.',
 'Le calcul dure 5 secondes, puis le résultat apparaît pendant 4 secondes. Si les choix sont fermés, attends la prochaine manche. Tu retrouves tes résultats dans Historique.'],
 ['À plusieurs','Gagne jusqu’à ×3 ta mise',box(4,37,98,'1 000 F')+line(112,56)+box(151,37,145,'Jusqu’à 3 000 F',true),
 'Avec plusieurs joueurs, tu peux gagner <b>jusqu’à ×3 ta mise</b>.',
 'Le montant reçu dépend de la manche. Tu retrouves chaque résultat dans Historique.'],
 ['En solo','Gagne jusqu’à ×1,5 ta mise',box(4,37,96,'1 000 F')+line(109,56)+box(148,37,148,'Jusqu’à 1 500 F',true),
 'Quand tu joues seul, tu peux gagner <b>jusqu’à ×1,5 ta mise</b>.',
 'Le montant reçu dépend de la manche. Pour faire une pause, va dans Compte → Pause de jeu.']
 ]
 const [label,title,graphic,copy,note]=steps[step]
 header('Comment ça marche ?',`<section class="bxManual"><div class="bxSteps">${steps.map((s,i)=>`<button aria-label="Étape ${i+1} · ${s[0]}" aria-current="${i===step?'step':'false'}">${i+1}</button>`).join('')}</div><article aria-live="polite"><strong>${label} · ${step+1}/5</strong><h3 tabindex="-1">${title}</h3><svg aria-hidden="true" viewBox="0 0 300 112">${graphic}</svg><p>${copy}</p><p>${note}</p></article><div class="bxActions">${step?'<button>Précédent</button>':''}<button>${step===4?'Terminer':'Suivant →'}</button></div></section>`,k==='rules'?'game':'profile')
 const el=sheet.querySelector('.bxManual')
 el.querySelectorAll('.bxSteps button').forEach((b,i)=>b.onclick=()=>showManual(k,i))
 if(step)el.querySelector('.bxActions button').onclick=()=>showManual(k,step-1)
 el.querySelector('.bxActions button:last-child').onclick=()=>step===4?page(k==='rules'?'game':'profile'):showManual(k,step+1)
 el.querySelector('h3').focus({preventScroll:true})
}
if(document.querySelector('main[data-intro]')){
 const intro=()=>{
 if(panel.open)return
 const guide=document.getElementById('guide'),d=document.createElement('dialog')
 d.id='bxIntro';d.setAttribute('aria-labelledby','introTitle')
 d.innerHTML='<button autofocus aria-label="Ouvrir le guide">'+guide.innerHTML+'</button><aside><svg viewBox="0 0 76 46" aria-hidden="true"><path d="M3 43Q60 43 64 4L52 15M64 4 72 19"/></svg><h2 id="introTitle">Comment ça marche ?</h2><p>Découvre les fils, le chrono et les gains en cinq étapes. Retrouve ce guide à tout moment avec le « ? ».</p><button>Voir le guide</button><button>Passer</button></aside>'
 document.body.append(d)
 function place(){
 const r=guide.getBoundingClientRect()
 d.style.setProperty('--x',r.left+r.width/2+'px')
 d.style.setProperty('--y',r.top+r.height/2+'px')
 }
 d.onclose=()=>{window.removeEventListener('resize',place);d.remove();guide.focus({preventScroll:true})}
 d.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{d.close();if(i!==2)page('rules')})
 place();window.addEventListener('resize',place);d.showModal()
 }
 const loader=document.getElementById('loading')
 if(loader){const observer=new MutationObserver(()=>{if(!loader.isConnected){observer.disconnect();intro()}});observer.observe(loader.parentNode,{childList:true})}else intro()
}

// Settling snow is visual only. Native controls keep their own pointer events.
;(()=>{
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d')
 if(!ctx)return
 layer.setAttribute('aria-hidden','true')
 layer.id='drifts'
 // Anchored to the page, not the viewport, so the deposits scroll with the board.
 layer.style.cssText='position:absolute;left:0;top:0;pointer-events:none;z-index:4'
 document.body.append(layer)
 const surfaces=[document.querySelector('.board'),...document.querySelectorAll('#presets button')].map((node,i)=>({node,i,depth:.32+Math.random()*.25}))
 const folio=document.getElementById('homeFolio')
 if(folio){
 // Keep the corners clear and leave a gap for the glint on the glass.
 for(const [start,end,bottom] of [[.065,.49,false],[.53,.93,false],[.09,.31,true],[.66,.91,true]]){
 surfaces.push({node:folio,i:surfaces.length,start,end,bottom,depth:bottom?.4:.65})
 }
 }
 const particles=[],flakes=[],motion=matchMedia('(prefers-reduced-motion: reduce)')
 let last=0,dirty=true,width=0,height=0
 const invalidate=()=>dirty=true
 addEventListener('resize',invalidate)
 const observer=new ResizeObserver(invalidate)
 observer.observe(document.querySelector('main'));surfaces.forEach(s=>observer.observe(s.node))
 function layout(){
 const scale=Math.min(devicePixelRatio,1.6)
 width=innerWidth;height=Math.max(innerHeight,document.documentElement.scrollHeight)
 layer.style.width=width+'px';layer.style.height=height+'px'
 layer.width=Math.round(width*scale);layer.height=Math.round(height*scale);ctx.setTransform(scale,0,0,scale,0,0)
 for(const s of surfaces){
 const r=s.node.getBoundingClientRect()
 if(s.node===folio){
 s.x=r.left+scrollX+r.width*s.start
 s.y=scrollY+(s.bottom?r.bottom-1:r.top+1)
 s.w=r.width*(s.end-s.start)
 continue
 }
 s.x=r.left+scrollX+r.width*(s.i?.075:.064);s.y=r.top+scrollY+(s.i?2:r.height*.136);s.w=r.width*(s.i?.85:.872)
 }
 dirty=false
 }
 function shed(s){
 if(layer.hidden||s.depth<.04)return
 for(let i=0;i<(s.node===folio?Math.ceil(s.w/5):s.i?16:42);i++)particles.push({x:s.x+Math.random()*s.w,y:s.y-3,vx:Math.random()*120-60,vy:-Math.random()*85,r:1+Math.random()*3*s.depth,t:0})
 s.depth=0
 }
 document.addEventListener('pointerdown',ev=>{
 if(layer.hidden||panel.open)return
 if(dirty)layout()
 const x=ev.clientX+scrollX,y=ev.clientY+scrollY
 for(const s of surfaces)if(s.node.contains(ev.target)||(x>=s.x&&x<=s.x+s.w&&Math.abs(y-s.y)<12))shed(s)
 },{passive:true,capture:true})
 function cap(s){
 const h=s.depth*(s.node===folio?(s.bottom?4:8):s.i?7:11)
 if(h<.3)return
 const g=ctx.createLinearGradient(0,s.y-h,0,s.y+3)
 g.addColorStop(0,'#fff');g.addColorStop(.6,'#e5f4ff');g.addColorStop(1,'#94badb')
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(s.x,s.y)
 for(let x=0;x<=s.w;x+=1.5){
 const edge=Math.min(1,x/9,(s.w-x)/9)
 ctx.lineTo(s.x+x,s.y-h*edge*(.67+.17*Math.sin(x*.104+s.i)+.11*Math.cos(x*.25)+.05*Math.cos(x*.55)))
 }
 ctx.lineTo(s.x+s.w,s.y)
 for(let x=s.w;x>=0;x-=2)ctx.lineTo(s.x+x,s.y+h*.19*(1+Math.sin(x*.16+s.i)))
 ctx.closePath();ctx.fill()
 }
 function frame(time){
 if(document.hidden||panel.open||reduceFX||motion.matches||document.getElementById('loading')){
 layer.hidden=true;last=0;return
 }
 layer.hidden=false
 if(dirty)layout()
 const dt=last?Math.min(.1,(time-last)/1000):0;last=time
 ctx.clearRect(0,0,width,height)
 for(const s of surfaces){
 if(!s.i&&s.node.classList.contains('burn')){shed(s);continue}
 if(s.depth<1&&Math.random()<dt*2.5)flakes.push({s,x:Math.random(),y:-Math.random()*48-14,v:42+Math.random()*38})
 cap(s)
 }
 ctx.fillStyle='#f8fcff'
 for(let i=flakes.length-1;i>=0;i--){
 const f=flakes[i],s=f.s;f.y+=dt*f.v
 if(f.y>=-4*s.depth){s.depth=Math.min(1,s.depth+.042);flakes.splice(i,1);continue}
 ctx.beginPath();ctx.arc(s.x+s.w*f.x+Math.sin(f.y/11)*2,s.y+f.y,1.35,0,7);ctx.fill()
 }
 for(let i=particles.length-1;i>=0;i--){
 const p=particles[i];p.t+=dt
 if(p.t>=.76){particles.splice(i,1);continue}
 p.x+=p.vx*dt;p.vy+=560*dt;p.y+=p.vy*dt
 ctx.globalAlpha=1-(p.t/.76)**2;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()
 }
 ctx.globalAlpha=1
 }
 setInterval(()=>frame(performance.now()),40)
})()

;(()=>{
 const badge=document.createElement('span')
 badge.id='walletTrend'
 wallet.append(badge)
 let data=null,version=0
 function paint(){
 badge.dataset.sign='flat'
 if(discreet){badge.textContent='••••';badge.removeAttribute('title');return}
 if(!data){badge.textContent='— · 24 h';return}
 const n=Number(data.delta),base=Number(data.balance)-n
 const pct=base>0?Math.abs(n)*100/base:0
 const change=base>0?(pct>0&&pct<.01?'< 0,01':pct.toLocaleString('fr-FR',{maximumFractionDigits:2}))+' %':money(Math.abs(n))+' F'
 badge.dataset.sign=n>0?'up':n<0?'down':'flat'
 badge.textContent=(n>0?'↗ +'+change:n<0?'↘ −'+change:'→ 0 %')+' · 24 h'
 badge.title='Variation sur 24 h, parties et opérations validées comprises'
 }
 async function update(){
 const id=++version
 if(discreet){data=null;paint();return}
 try{const d=await api('/wallet-trend');if(id===version)data=d}catch{if(id===version)data=null}
 paint()
 }
 paint()
 window.addEventListener('ledgerchange',update)
 eyeButton.addEventListener('click',()=>queueMicrotask(update))
 setInterval(()=>{if(!document.hidden&&!discreet)update()},60000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()})
 if(window.lastPosted!=null)update()
})()
