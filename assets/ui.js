// Small page helpers: the phone menu, the light and dark switch, and the reading progress on lessons.
(()=>{
const root=document.documentElement,btn=document.querySelector('.menu'),nav=document.getElementById('mainnav');
if(btn&&nav){
 btn.hidden=false;
 const set=o=>{btn.setAttribute('aria-expanded',o);nav.classList.toggle('open',o);root.classList.toggle('menu-open',o)};
 btn.addEventListener('click',()=>set(btn.getAttribute('aria-expanded')!=='true'));
 addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);btn.focus()}});
 matchMedia('(min-width:1241px)').addEventListener('change',e=>{if(e.matches)set(false)});
}
const th=document.querySelector('.theme');
if(th){
 th.hidden=false;
 const cur=()=>root.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
 const label=()=>{const d=cur()==='dark';th.setAttribute('aria-pressed',d);th.setAttribute('aria-label',d?'Switch to light mode':'Switch to dark mode')};
 th.addEventListener('click',()=>{const n=cur()==='dark'?'light':'dark';root.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}label()});
 label();
}
const bar=document.querySelector('.progress span'),art=document.querySelector('.lesson article');
if(bar&&art){
 let busy=false;
 const upd=()=>{busy=false;const r=art.getBoundingClientRect(),h=r.height-innerHeight;bar.style.transform=`scaleX(${Math.min(1,Math.max(0,h>0?-r.top/h:1))})`};
 addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(upd)}},{passive:true});upd();
 const otp=document.querySelector('.otp details');
 if(otp&&innerWidth<1100)otp.open=false;
 const links=[...document.querySelectorAll('.otp a')],map=new Map(links.map(a=>[a.hash.slice(1),a]));
 if('IntersectionObserver'in window&&links.length){
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.removeAttribute('aria-current'));map.get(e.target.id)?.setAttribute('aria-current','true')}})},{rootMargin:'0px 0px -70% 0px'});
  map.forEach((a,id)=>{const h=document.getElementById(id);if(h)io.observe(h)});
 }
}
})();
