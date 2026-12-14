import {days,people,skills,cost,project} from './rules.js'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const on=(s,fn)=>$(s)?.addEventListener('click',fn)
const home='https://problematicsubjectsgame.com/'
function track(name,props={}){
  try{window.plausible?.(name,{props})}catch{}
}
function local(key,v){
 try{
  if(v===undefined)return JSON.parse(localStorage.getItem('ps-'+key))
  if(v===null)localStorage.removeItem('ps-'+key)
  else localStorage.setItem('ps-'+key,JSON.stringify(v))
 }catch{}
}
function label(el,name){
 el.title=name;el.setAttribute('aria-label',name)
}
const nav=$('#nav'),menu=$('#menu')
menu.setAttribute('aria-controls','nav')
function menuOpen(b){nav.classList.toggle('open',b);menu.setAttribute('aria-expanded',b);label(menu,b?'Close navigation':'Open navigation')}
menuOpen(false)
on('#menu',e=>{
 const open=!nav.classList.contains('open')
 menuOpen(open)
 if(open&&!e.detail)nav.querySelector('a').focus()
})
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){menuOpen(false);menu.focus()}
})
const popup=$('#popup'),install=$('#install'),prompt=$('#prompt')
let deferred,installed=matchMedia('(display-mode:standalone)').matches||navigator.standalone
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;track('PWA Install Available')})
window.addEventListener('appinstalled',()=>{installed=true;deferred=null;track('PWA Installed');prompt.hidden=true;$('#help').textContent='Installed. Open the app from your device.'})
if(installed){track('PWA Page View');try{if(!sessionStorage.getItem('ps-visit')){track('PWA Session');sessionStorage.setItem('ps-visit','1')}}catch{}}
function showDialog(share){
 const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 $('#pop-title').textContent=share?'Share this game':installed?'App installed':'Install App'
 prompt.hidden=!!(share||!deferred||installed)
 $('#help').textContent=share?'Copy the game link to share it with another adult. Your progress stays in this browser.':(installed?'Open the shortcut to return.':deferred?'Add a shortcut for your next visit.':apple?'In Safari, tap Share and choose Add to Home Screen.':'In your browser menu, choose Install app or Add to Home screen if available. You can also bookmark this page.')+' The game and videos require internet access.'
 $('#notice').textContent=''
 $('#fallback').hidden=true
 popup.showModal()
}
on('#install',()=>{track('PWA Install Click');if(!deferred)track('PWA Install Help');showDialog(false)})
on('#dismiss',()=>popup.close())
popup.addEventListener('click',e=>{if(e.target===popup){const b=popup.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popup.close()}})
on('#copy',async()=>{
 try{await navigator.clipboard.writeText(home);$('#notice').textContent='Link copied';track('PWA Link Copied')}
 catch{const f=$('#fallback');f.value=home;f.hidden=false;f.select();$('#notice').textContent='Select and copy the link above.'}
})
on('#prompt',async()=>{
 const ev=deferred;if(!ev)return
 prompt.hidden=true;deferred=null
 try{await ev.prompt();const result=await ev.userChoice;track('PWA Install Result',{outcome:result.outcome});if(result.outcome==='accepted')popup.close();else $('#notice').textContent='Installation cancelled. You can still bookmark this page.'}
 catch{$('#notice').textContent='Use the browser menu to add a shortcut.'}
})
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>track('PWA Service Worker Error'))
const player=$('#play')
if(player){
 const box=$('#mount'),loader=$('.loading'),wide=$('#expand')
 const origin=new URL(player.dataset.player).origin
 let frame,timer
 const normal=wide.innerHTML
 function expand(on){
   document.body.classList.toggle('expanded',on)
   $$('body>header,body>footer,.quick,main>.reading').forEach(el=>el.inert=on)
   wide.setAttribute('aria-pressed',on)
   label(wide,on?'Restore player':'Expand player')
   wide.innerHTML=on?normal.replace('M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5','M8 4v5H3m18 0h-5V4m0 16v-5h5M3 15h5v5'):normal
 }
 function quit(){
  clearTimeout(timer);box.replaceChildren();frame=null;loader.hidden=true
  player.classList.remove('active');expand(false);$('#launch').focus()
 }
 function message(text,failed=false){
  loader.hidden=false;loader.querySelector('strong').textContent=text;$('#retry').hidden=!failed
 }
 function launch(){
   clearTimeout(timer)
   player.classList.add('active')
   if(innerWidth<800||innerHeight<500)expand(true)
   if(!navigator.onLine){message('Connect to the internet to load the game.',true);return}
   message('Loading game…')
   frame=document.createElement('iframe')
   frame.title='Problematic Subjects · Detention'
   frame.setAttribute('scrolling','no')
   frame.allow='fullscreen; autoplay';frame.allowFullscreen=true
   frame.referrerPolicy='strict-origin-when-cross-origin'
   frame.src=player.dataset.player
   box.replaceChildren(frame)
   timer=setTimeout(()=>message('The player did not respond. Check your connection.',true),24000)
   track('Game Launch')
 }
 window.addEventListener('message',e=>{
   if(!frame||e.origin!==origin||e.source!==frame.contentWindow)return
   if(e.data==='ps:ready'){clearTimeout(timer);loader.hidden=true;frame.focus();track('Game Ready')}
   if(e.data==='ps:leave')quit()
 })
 on('#launch',launch);on('#retry',launch);on('#quit',quit)
 on('#expand',()=>expand(!document.body.classList.contains('expanded')))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.open)expand(false)})
 on('#share',async()=>{
   if(navigator.share){try{await navigator.share({title:'Problematic Subjects',url:home});return}catch(e){if(e.name==='AbortError')return}}
   showDialog(true)
 })
 document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(!a||!frame||a.origin!==location.origin)return
  if(a.pathname!=='/'){a.target='_blank';a.rel='noopener';return}
  if(a.hash==='#play'){e.preventDefault();player.scrollIntoView({block:'center'});frame.focus()}
  if(!a.hash){e.preventDefault();window.scrollTo(0,0)}
 })
 let playing
 $$('[data-video]').forEach(btn=>btn.onclick=()=>{
   if(playing)playing.frame.replaceWith(playing.button)
   const v=document.createElement('iframe')
   v.title=btn.getAttribute('aria-label');v.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
   v.allowFullscreen=true;v.referrerPolicy='strict-origin-when-cross-origin'
   v.src='https://www.youtube-nocookie.com/embed/'+btn.dataset.video+'?autoplay=1&playsinline=1'
   btn.replaceWith(v);playing={frame:v,button:btn};track('Video Open')
 })
}
if($('#roster')){
 const describe=id=>skills[id]+' · '+cost(id)+' stamina'
 function pick(i){
   const [name,best,alt]=people[i]
   $$('[data-actor]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
   $('#info').innerHTML='<h2>'+name+'</h2><div class="matches"><div><b>Wowed · +40</b><p>'+describe(best)+'</p></div><div><b>Liked · +25</b>'+alt.map(k=>'<p>'+describe(k)+'</p>').join('')+'</div></div><small>Base costs before Strength upgrades.</small>'
 }
 $$('[data-actor]').forEach((el,i)=>el.onclick=()=>{pick(i);local('actor',i)})
 const stored=local('actor');pick(Number.isInteger(stored)&&people[stored]?stored:0)
}
if($('#plan')){
 const form=$('#plan'),{points,day,visitor,left}=form.elements
 const options=(el,min,max,v)=>{el.replaceChildren();for(let i=min;i<=max;i++)el.add(new Option(String(i),String(i)));el.value=v??max}
 function update(v,l){options(visitor,1,days[day.value-1],v??1);options(left,0,days[day.value-1]-Number(visitor.value)+1,l)}
 function calculate(remember=true){
   const values={points:points.valueAsNumber,day:+day.value,visitor:+visitor.value,left:+left.value}
   const r=project(values),out=$('#forecast')
   points.setAttribute('aria-invalid',!r)
   if(!r){out.textContent='Enter a score in steps of 5. Earlier visitors can each contribute up to 40 points.';return}
   if(remember)local('plan',values)
   const msg=r.gap===0?'Target reached. Finish the week to see the ending.':r.max<500?'Even perfect matches would fall short. Try keeping more turns available.':'Average at least '+r.average+' points per turn to reach 500.'
   out.innerHTML='<strong>'+r.gap+' points to go</strong><span>'+r.turns+(r.turns===1?' turn':' turns')+' left · Ceiling of '+r.max+' points</span>'+msg
 }
 const last=local('plan')
 if(last&&project(last)){points.value=last.points;day.value=last.day;update(last.visitor,last.left)}else update()
 calculate(false)
 form.addEventListener('submit',e=>e.preventDefault())
 form.addEventListener('input',e=>{if(e.target===day)update();if(e.target===visitor)update(+visitor.value);calculate()})
 form.addEventListener('reset',()=>{local('plan',null);setTimeout(()=>{update();calculate(false)},0)})
}
