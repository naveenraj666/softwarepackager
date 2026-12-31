// Search and filters on the interview questions page. Without JavaScript, all questions still show.
{
const $=i=>document.getElementById(i),qs=[...document.querySelectorAll('.qs details')],pick={topic:'',level:''};
$('find').hidden=$('sets').hidden=false;
const show=()=>{const words=$('q').value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;
 for(const d of qs){const text=d.textContent.toLowerCase(),ok=(!pick.topic||d.parentElement.dataset.topic===pick.topic)&&(!pick.level||d.dataset.level===pick.level)&&words.every(w=>text.includes(w));d.hidden=!ok;n+=ok}
 for(const s of document.querySelectorAll('.qs'))s.hidden=!s.querySelector('details:not([hidden])');
 for(const b of $('sets').querySelectorAll('button'))b.setAttribute('aria-pressed',pick[b.dataset.k]===b.dataset.v);
 $('count').textContent=n?n+(n===1?' question':' questions'):'No question matches. Try another word or choose all levels.';
 try{sessionStorage.setItem('interview',JSON.stringify({...pick,q:$('q').value}))}catch{}};
$('sets').addEventListener('click',e=>{const b=e.target.closest('button');if(b){pick[b.dataset.k]=b.dataset.v;show()}});
$('q').addEventListener('input',show);
$('all').addEventListener('click',()=>{const on=$('all').getAttribute('aria-pressed')!=='true';$('all').setAttribute('aria-pressed',on);$('all').textContent=on?'Hide all answers':'Show all answers';qs.forEach(d=>d.open=on)});
try{const s=JSON.parse(sessionStorage.getItem('interview'));if(s){pick.topic=s.topic||'';pick.level=s.level||'';$('q').value=s.q||''}}catch{}
show();
}
