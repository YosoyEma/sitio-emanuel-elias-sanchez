const BOOK={'hijos-de-algo':'/libros/hijos-de-algo','inventario-de-lo-que-permanece':'/libros/inventario-de-lo-que-permanece','sector-de-solo-lectura':'/libros/sector-de-solo-lectura','siete-dias-para-no-ser-lobizon':'/libros/siete-dias-para-no-ser-lobizon'};
// Salidas de libros (carga manual). mes:true = solo se conoce el mes.
const EXTRA=[
  {f:'2026-12-17',tipo:'pub',n:'Publicación',t:'Talle único',what:'Publicado en revista',p:'Revista Explorando Arte y Cultura de Latinoamérica n.º 3, «Horizontes que nos unen» (Cali, Colombia).',href:'/obras/talle-unico',out:'https://heyzine.com/flip-book/0bf09ecd19.html#page/92',outl:'Leer la obra'},
  {f:'2026-10-12',tipo:'pub',n:'Publicación',big:true,t:'Hijos de algo',what:'Sale el libro',p:'Editorial de la UAEMéx, primera edición. Se puede descargar gratis desde el repositorio institucional.',href:BOOK['hijos-de-algo'],out:'https://ri.uaemex.mx/bitstream/handle/20.500.11799/144659/Hijos%20de%20algo.pdf?sequence=1&isAllowed=y',outl:'Descargar el PDF'},
  {f:'2026-09-01',mes:true,tipo:'pub',n:'Publicación',big:true,t:'Inventario de lo que permanece',what:'Sale el libro',p:'Edición impresa de Sporting Club de les Lletres (València).',href:BOOK['inventario-de-lo-que-permanece']},
];
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const LBL={obra:'Leer la obra',publicacion:'Ver la publicación',fallo:'Ver el fallo',organizador:'Sitio del organizador'};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/(^|[\s(«])(n\.º|tomo|pp?\.) (?=[\dIVX])/g,'$1$2\u00a0');
const NV=n=>n==='Primer premio'?'n1':n==='Publicación'?'n3':'n2';
const verbo=o=>{
  if(o.ft==='seleccion')return o.r==='Revista'?'Seleccionado para la revista':'Seleccionado para la antología';
  if(o.n==='Finalista')return 'Finalista';
  return o.r;
};
let E=[],F='';
/* Los tres meses más recientes van abiertos; los demás se despliegan. ABR recuerda los que abrió quien lee. */
const ABIERTOS=3,ABR=new Set();
const guarda=()=>{try{sessionStorage.setItem('novedades',JSON.stringify({F,abr:[...ABR],y:Math.round(scrollY)}))}catch(e){}};
const cuantas=(n,s,p)=>n+'\u00a0'+(n===1?s:p);
const fila=e=>`<li class="ev ${NV(e.n)}${e.big?' big':''}">
    <span class="d"><span class="sr">${e.mes?'En el mes':'Día '+(+e.f.slice(8))}: </span><span aria-hidden="true">${e.mes?'·':+e.f.slice(8)}</span></span>
    <p class="t"><a href="${e.href}"${e.lang?` lang="${e.lang}"`:''}>${esc(e.t)}</a>${(Date.now()-new Date(e.f+"T12:00:00"))/864e5<=14&&!e.mes?' <span class="new">Nuevo</span>':''}</p>
    <p class="m"><span class="${NV(e.n)}">${esc(e.what)}</span>${e.p?` · ${esc(e.p)}`:''}${e.out?` <a class="x" href="${esc(e.out)}" target="_blank" rel="noopener">${esc(e.outl)} ↗</a>`:''}</p></li>`;
function resumen(evs){const pr=evs.filter(e=>e.tipo==='premio').length,pu=evs.length-pr;return [pr&&cuantas(pr,'premio o final','premios y finales'),pu&&cuantas(pu,'publicación','publicaciones')].filter(Boolean).join(' · ')}
function render(){
  const vis=E.filter(e=>!F||e.tipo===F);
  const groups=new Map();
  for(const e of vis){const k=e.f.slice(0,7);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e)}
  document.getElementById('feed').innerHTML=[...groups].map(([k,evs],i)=>{const mes=MES[+k.slice(5)-1],an=k.slice(0,4),pl=i>=ABIERTOS,ab=!pl||ABR.has(k);
    return `<section class="month${ab?'':' cerrado'}" data-k="${k}" data-label="${mes} de ${an}"><h2>${mes} ${an}</h2><div>${pl?`<button class="desp" type="button" aria-expanded="${ab}" aria-controls="ev-${k}"><span class="sr">${mes} de ${an}: </span>${resumen(evs)}</button>`:''}<ol id="ev-${k}"${ab?'':' hidden'}>${evs.map(fila).join('')}</ol></div></section>`}).join('');
  const t=document.getElementById('todos');t.hidden=groups.size<=ABIERTOS;estadoTodos();
  railBuild();
}
function abrir(m,si){const b=m.querySelector('.desp');if(!b)return;b.setAttribute('aria-expanded',si);m.querySelector('ol').hidden=!si;m.classList.toggle('cerrado',!si);si?ABR.add(m.dataset.k):ABR.delete(m.dataset.k);estadoTodos()}
function estadoTodos(){document.getElementById('todos').textContent=document.querySelector('#feed .cerrado')?'Abrir todos los meses':'Cerrar los meses anteriores'}
document.getElementById('feed').addEventListener('click',e=>{const b=e.target.closest('.desp');if(b){abrir(b.closest('.month'),b.getAttribute('aria-expanded')!=='true');railSpy()}});
document.getElementById('todos').onclick=()=>{const si=!!document.querySelector('#feed .cerrado');document.querySelectorAll('#feed .month').forEach(m=>abrir(m,si));railSpy()};
addEventListener('pagehide',guarda);

function railBuild(){
  const ms=[...document.querySelectorAll('#feed .month')];
  let y='';document.getElementById('rail').innerHTML=ms.map((m,i)=>{const id='m-'+i;m.id=id;const [mes,,an]=m.dataset.label.split(' ');const yr=an!==y?`<span class="y">${an}</span>`:'';y=an;return `${yr}<a href="#${id}" data-i="${i}">${mes.slice(0,3)}</a>`}).join('');
  railSpy();
}
function railSpy(){
  const ms=[...document.querySelectorAll('#feed .month')];if(!ms.length)return;
  let cur=0;ms.forEach((m,i)=>{if(m.getBoundingClientRect().top<innerHeight*.35)cur=i});
  document.querySelectorAll('#rail a').forEach(a=>a.setAttribute('aria-current',+a.dataset.i===cur));
  const lab=ms[cur].dataset.label.split(' ');const h=document.documentElement.scrollHeight-innerHeight;
  const pct=h>0?Math.round(Math.min(1,scrollY/h)*100):0;
  document.getElementById('wtxt').innerHTML=`${lab[0].slice(0,3)} ${lab[2]} · <b>${pct}%</b>`;
  const w=document.getElementById('where');const on=scrollY>innerHeight*.8;w.classList.toggle('off',!on);w.setAttribute('aria-hidden',!on);document.getElementById('wtop').tabIndex=on?0:-1;
}
let rt=0;addEventListener('scroll',()=>{const t=Date.now();if(t-rt>60){rt=t;railSpy()}clearTimeout(railSpy.t);railSpy.t=setTimeout(railSpy,120)},{passive:true});
document.getElementById('wtop').onclick=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
document.getElementById('rail').onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const m=document.getElementById(a.getAttribute('href').slice(1));abrir(m,true);m.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
fetch('/obras.json').then(r=>r.json()).then(O=>{
  E=O.filter(o=>o.ff).map(o=>({f:o.ff,tipo:o.ft==='seleccion'?'pub':'premio',big:!!BOOK[o.id]&&o.n==='Primer premio',t:o.t,n:o.n,lang:o.lang,what:verbo(o),
    p:`${o.cer}${o.inst&&o.n!=='Publicación'?`, ${o.inst}`:''} · ${o.lugar?o.lugar+', ':''}${o.pais==='Sin dato'?'lugar sin dato':o.pais}`,href:BOOK[o.id]||`/obras/${o.id}`,out:o.url,outl:LBL[o.ut]||'Ver enlace'}))
    .concat(EXTRA).sort((a,b)=>b.f.localeCompare(a.f)||(b.big-a.big));
  /* Al volver desde una obra (atrás), los meses, el filtro y el lugar quedan como estaban */
  let y=0;if(performance.getEntriesByType('navigation')[0]?.type==='back_forward'){try{const g=JSON.parse(sessionStorage.getItem('novedades'))||{};if(['','premio','pub'].includes(g.F))F=g.F;(g.abr||[]).forEach(k=>ABR.add(k));y=+g.y||0}catch(e){}}
  const bar=document.getElementById('bar');
  const opts=[['','Todo'],['premio','Premios y finales'],['pub','Publicaciones']];
  bar.innerHTML=opts.map(([k,t])=>`<button type="button" data-k="${k}" aria-pressed="${k===F}">${t}</button>`).join('');
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;F=b.dataset.k;bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
  const sin=O.filter(o=>!o.ff).length;
  document.getElementById('lead').textContent=`De lo más reciente a lo más antiguo. ${E.length} novedades desde ${MES[+E[E.length-1].f.slice(5,7)-1]} de ${E[E.length-1].f.slice(0,4)}. ${sin} obras de la base no tienen fecha y por eso no aparecen acá; están en el mapa.`;
  render();
  if(y)scrollTo({top:y,behavior:'instant'});
}).catch(()=>{});