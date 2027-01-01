// The small switch finder demo on the home page: types an app name, then shows the commands. Still for reduced motion.
(()=>{const box=document.getElementById('demo'),t=document.getElementById('dtyped');if(!box||!t)return;
if(matchMedia('(prefers-reduced-motion:reduce)').matches){box.classList.add('show');return}
box.classList.add('anim');const word='7-Zip';let run=false;
const play=async()=>{if(run)return;run=true;const w=ms=>new Promise(r=>setTimeout(r,ms));
 for(;;){box.classList.remove('show');t.textContent='';await w(700);
  for(const c of word){t.textContent+=c;await w(140)}
  await w(350);box.classList.add('show');await w(5200)}};
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();play()}});io.observe(box)}else play();})();
