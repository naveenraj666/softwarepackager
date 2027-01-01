// "On this page" on lessons: open beside the text on wide screens, folded on small ones, and marks the section you are reading.
(()=>{const d=document.querySelector('.otp details');if(!d)return;
const wide=matchMedia('(min-width:1100px)');const set=()=>{d.open=wide.matches};set();wide.addEventListener('change',set);
const links=[...d.querySelectorAll('a')],map=new Map(links.map(a=>[a.hash.slice(1),a]));
if(!('IntersectionObserver'in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.removeAttribute('aria-current'));map.get(e.target.id)?.setAttribute('aria-current','true')}}),{rootMargin:'0px 0px -70% 0px'});
map.forEach((a,id)=>{const h=document.getElementById(id);if(h)io.observe(h)});
links.forEach(a=>a.addEventListener('click',()=>{if(!wide.matches)d.open=false}));})();
