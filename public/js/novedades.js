/* Novedades: filtro, meses que se despliegan, índice lateral y regreso al mismo lugar.
   El contenido ya viene escrito en la página (src/lib/plantillas.mjs). */
(()=>{
const $=s=>document.querySelector(s);
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
/* Los tres meses más recientes van abiertos; los demás se despliegan. ABR recuerda los que abrió quien lee. */
const ABIERTOS=3,ABR=new Set(),feed=$('#feed'),bar=$('#bar');
let F='';
const MS=[...feed.children].map(m=>({m,k:m.dataset.k,b:m.querySelector('.desp'),res:m.querySelector('.res'),ol:m.querySelector('ol'),evs:[...m.querySelectorAll('.ev')]}));
const cuantas=(n,s,p)=>n+'\u00a0'+(n===1?s:p);
function resumen(evs){const pr=evs.filter(e=>e.dataset.tipo==='premio').length,pu=evs.length-pr;return [pr&&cuantas(pr,'premio o final','premios y finales'),pu&&cuantas(pu,'publicación','publicaciones')].filter(Boolean).join(' · ')}
function pinta(x,ab){x.b.setAttribute('aria-expanded',ab);x.ol.hidden=!ab;x.m.classList.toggle('cerrado',!ab)}
function render(){
  const vis=MS.map(x=>({x,evs:x.evs.filter(e=>!F||e.dataset.tipo===F)})).filter(v=>v.evs.length);
  vis.forEach(({x,evs},i)=>{const pl=i>=ABIERTOS;x.ol.replaceChildren(...evs);x.res.textContent=resumen(evs);x.b.hidden=!pl;pinta(x,!pl||ABR.has(x.k))});
  feed.replaceChildren(...vis.map(v=>v.x.m));
  $('#todos').hidden=vis.length<=ABIERTOS;estadoTodos();railBuild();
}
function abrir(m,si){const x=MS.find(x=>x.m===m);if(!x||x.b.hidden)return;pinta(x,si);si?ABR.add(x.k):ABR.delete(x.k);estadoTodos()}
function estadoTodos(){$('#todos').textContent=$('#feed .cerrado')?'Abrir todos los meses':'Cerrar los meses anteriores'}
feed.addEventListener('click',e=>{const b=e.target.closest('.desp');if(b){abrir(b.closest('.month'),b.getAttribute('aria-expanded')!=='true');railSpy()}});
$('#todos').onclick=()=>{const si=!!$('#feed .cerrado');[...feed.children].forEach(m=>abrir(m,si));railSpy()};
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;F=b.dataset.k;prensados();render()});
const prensados=()=>bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===F));
addEventListener('pagehide',()=>{try{sessionStorage.setItem('novedades',JSON.stringify({F,abr:[...ABR],y:Math.round(scrollY)}))}catch(e){}});

function railBuild(){
  let y='';$('#rail').innerHTML=[...feed.children].map((m,i)=>{const id='m-'+i;m.id=id;const [mes,,an]=m.dataset.label.split(' ');const yr=an!==y?`<span class="y">${an}</span>`:'';y=an;return `${yr}<a href="#${id}" data-i="${i}">${mes.slice(0,3)}</a>`}).join('');
  railSpy();
}
function railSpy(){
  const ms=[...feed.children];if(!ms.length)return;
  let cur=0;ms.forEach((m,i)=>{if(m.getBoundingClientRect().top<innerHeight*.35)cur=i});
  document.querySelectorAll('#rail a').forEach(a=>a.setAttribute('aria-current',+a.dataset.i===cur));
  const lab=ms[cur].dataset.label.split(' '),h=document.documentElement.scrollHeight-innerHeight;
  const pct=h>0?Math.round(Math.min(1,scrollY/h)*100):0;
  $('#wtxt').innerHTML=`${lab[0].slice(0,3)} ${lab[2]} · <b>${pct}%</b>`;
  const w=$('#where'),on=scrollY>innerHeight*.8;w.classList.toggle('off',!on);w.setAttribute('aria-hidden',!on);$('#wtop').tabIndex=on?0:-1;
}
let rt=0,fin=0;addEventListener('scroll',()=>{const t=Date.now();if(t-rt>60){rt=t;railSpy()}clearTimeout(fin);fin=setTimeout(railSpy,120)},{passive:true});
$('#wtop').onclick=()=>scrollTo({top:0,behavior:quieto()});
$('#rail').onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const m=document.getElementById(a.getAttribute('href').slice(1));abrir(m,true);m.scrollIntoView({behavior:quieto()})};

/* Al volver desde una obra (atrás), los meses, el filtro y el lugar quedan como estaban */
let y=0;
if(performance.getEntriesByType('navigation')[0]?.type==='back_forward'){try{const g=JSON.parse(sessionStorage.getItem('novedades'))||{};if(['','premio','pub'].includes(g.F))F=g.F;(g.abr||[]).forEach(k=>ABR.add(k));y=+g.y||0}catch(e){}}
if(F||ABR.size){prensados();render()}else railBuild();
if(y)scrollTo({top:y,behavior:'instant'});
})();
