/* Fichas de obra: enlace de volver y visor de tapas y páginas. */
/* El enlace de volver lleva a la sección de la que se vino; entre fichas se recuerda la primera */
{const b=document.querySelector('.back');if(b){const S={'/':'Volver al inicio','/libros':'Volver a Publicaciones','/libros/sector-de-solo-lectura':'Volver a Sector de sólo lectura','/leer':'Volver a Leer en línea','/novedades':'Volver a Novedades','/cyber-naufrago':'Volver a Cyber Náufrago','/autor':'Volver a Autor','/notas':'Volver a Notas','/prensa':'Volver a Prensa','/mapa':'Volver al mapa de obra'};
let ref='';try{const u=new URL(document.referrer);if(u.origin===location.origin)ref=u.pathname.replace(/\.html$/,'').replace(/^\/index$/,'/')}catch(e){}
let from=S[ref]?ref:'';try{if(from)sessionStorage.setItem('volver',from);else if(ref.startsWith('/obras/'))from=sessionStorage.getItem('volver')||'';else sessionStorage.removeItem('volver')}catch(e){}
if(S[from]){b.parentElement.hidden=false;b.textContent='← '+S[from];if(from!=='/mapa')b.setAttribute('href',from==='/libros'&&document.querySelector('.imp')?'/libros#'+document.querySelector('.imp').dataset.sec:from)}
/* Volver atrás de verdad conserva los filtros y el lugar de la página */
if(S[ref]&&history.length>1)b.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();history.back()})}}
/* Visor de tapas y páginas: se abre encima, se cierra con Esc, la X o tocando afuera */
{const ls=[...document.querySelectorAll('a[data-lb]')];if(ls.length&&window.HTMLDialogElement){
const d=document.createElement('dialog');d.className='lb';d.setAttribute('aria-label','Visor de imágenes');
d.innerHTML='<div class="lb-f"><img alt=""></div><button class="x" type="button">Cerrar ✕</button><button class="pv" type="button" aria-label="Anterior">←</button><button class="nx" type="button" aria-label="Siguiente">→</button><p class="cap" aria-live="polite"></p>';
document.body.appendChild(d);const im=d.querySelector('img'),cap=d.querySelector('.cap'),pv=d.querySelector('.pv'),nx=d.querySelector('.nx');let i=0,back=null;
const show=n=>{i=(n+ls.length)%ls.length;const a=ls[i];im.src=a.getAttribute('href');im.alt=a.dataset.lb;cap.textContent=a.dataset.lb+(ls.length>1?' · '+(i+1)+' de '+ls.length:'');pv.hidden=nx.hidden=ls.length<2};
const abre=n=>{back=ls[n];show(n);d.showModal();d.querySelector('.x').focus()};
ls.forEach((a,n)=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();abre(n);history.pushState({visor:n},'')}));
/* «Atrás» cierra el visor y deja la ficha donde estaba */
addEventListener('popstate',e=>{const n=e.state?.visor;if(n==null){if(d.open)d.close()}else if(!d.open&&ls[n])abre(n)});
if(history.state?.visor!=null)history.replaceState(null,'');
pv.onclick=()=>show(i-1);nx.onclick=()=>show(i+1);d.querySelector('.x').onclick=()=>d.close();
d.addEventListener('click',e=>{if(e.target===d||e.target.classList.contains('lb-f'))d.close()});
d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(i-1)}else if(e.key==='ArrowRight'){e.preventDefault();show(i+1)}});
let x0=null;d.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});d.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)show(i+(dx<0?1:-1));x0=null});
d.addEventListener('close',()=>{im.removeAttribute('src');if(back)back.focus({preventScroll:true});if(history.state?.visor!=null)history.back()});}}
