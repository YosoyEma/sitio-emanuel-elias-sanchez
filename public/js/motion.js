/* Micro movimientos del sitio. Todo se apaga si el sistema pide reducir el movimiento. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ease=t=>1-Math.pow(1-t,3);
const fmt=n=>n.toLocaleString('es-AR');

/* Cifras que suben desde cero (o desde el valor anterior) */
function tween(el,from,to,ms=900){
  if(still||from===to){el.textContent=fmt(to);return}
  const t0=performance.now();
  const step=t=>{const k=Math.min(1,(t-t0)/ms);el.textContent=fmt(Math.round(from+(to-from)*ease(k)));if(k<1)requestAnimationFrame(step)};
  el.textContent=fmt(from);requestAnimationFrame(step);
  setTimeout(()=>{el.textContent=fmt(to);el.style.width=''},ms+120);
}
const TTL=6*3600e3;
function seen(key){try{const t=+localStorage.getItem('visto:'+key);return t&&Date.now()-t<TTL}catch(e){return false}}
function mark(key){try{localStorage.setItem('visto:'+key,Date.now())}catch(e){}}
const PAGE=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';
/* Mientras la cifra sube ocupa el ancho del número final: los rótulos de al lado no se corren */
const reserva=(el,v)=>{const t=el.textContent;el.style.width='';el.textContent=fmt(v);const w=el.getBoundingClientRect().width;el.style.width=w+'px';el.textContent=t};
const num=el=>parseInt(String(el.textContent).replace(/\D/g,''),10);

/* Aparición suave al entrar en pantalla */
const REVEAL='.block,.book,.pick,.arc>li,.list>li,.month,.ev,.news li,.facts,.toc,.body section';
const COUNT='#nums b,.nums b';
const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>{
  for(const e of es){if(!e.isIntersecting)continue;const el=e.target;io.unobserve(el);
    if(el.matches(COUNT)){const to=+el.dataset.to;reserva(el,to);tween(el,0,to,1700)}
    else{const d=+el.dataset.d||0;setTimeout(()=>el.classList.add('rv-in'),d)}}
},{rootMargin:'0px 0px -8% 0px',threshold:.08}):null;

/* inicial: lo que ya está a la vista al cargar la página no se oculta para volver a aparecer */
function scan(root,inicial){
  if(!io||still)return;
  const kids=root.matches?.(REVEAL)?[root]:[];
  root.querySelectorAll?.(REVEAL).forEach(x=>kids.push(x));
  let i=0;
  for(const el of kids){if(el.dataset.rv)continue;el.dataset.rv=1;
    const r=el.getBoundingClientRect();if(r.top<innerHeight*.92&&r.bottom>0&&inicial)continue;
    el.classList.add('rv');el.dataset.d=Math.min(i++,6)*45;io.observe(el)}
  if(kids.length)setTimeout(safety,1500);
  root.querySelectorAll?.(COUNT).forEach(el=>{if(el.dataset.to)return;const v=num(el);if(!isFinite(v))return;el.dataset.to=v;
    /* El lector de pantalla lee el valor final, no la cuenta */
    const sr=document.createElement('span');sr.className='sr';sr.textContent=fmt(v)+' ';el.before(sr);el.setAttribute('aria-hidden','true');if(still||seen('cifras:'+PAGE))return;
    setTimeout(()=>mark('cifras:'+PAGE),2500);
    const r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){setTimeout(()=>{reserva(el,v);tween(el,0,v,1700)},150)}else{reserva(el,v);el.textContent='0';io.observe(el)}});
}

/* Enlaces que abren otra pestaña: flecha visible y aviso para el lector de pantalla. Los de las páginas ya vienen escritos
   (src/middleware.js); acá se completan los que arma el Mapa */
function ext(root){
  const ls=root.matches?.('a[target=_blank]')?[root]:[];root.querySelectorAll?.('a[target=_blank]').forEach(a=>ls.push(a));
  for(const a of ls){if('ext' in a.dataset)continue;a.dataset.ext=1;
    const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);const tn=[];while(w.nextNode())tn.push(w.currentNode);
    let has=false;for(const t of tn){if(!t.textContent.includes('↗'))continue;has=true;
      const parts=t.textContent.split('↗');const f=document.createDocumentFragment();
      parts.forEach((p,i)=>{if(p)f.append(p);if(i<parts.length-1){const s=document.createElement('span');s.className='xa';s.setAttribute('aria-hidden','true');s.textContent='↗';f.append(s)}});
      t.replaceWith(f)}
    if(!has){const s=document.createElement('span');s.className='xa';s.setAttribute('aria-hidden','true');s.textContent=' ↗';a.append(s)}
    const sr=document.createElement('span');sr.className='sr';sr.textContent=' (se abre en otra pestaña)';a.append(sr);
    if(!/noopener/.test(a.rel))a.rel=(a.rel+' noopener').trim();}
}
new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(n=>{if(n.nodeType===1){scan(n);ext(n)}})}).observe(document.body,{childList:true,subtree:true});
/* «Nuevo»: hasta dos semanas después de la fecha */
document.querySelectorAll('.new[data-f]').forEach(s=>{if((Date.now()-new Date(s.dataset.f+'T12:00:00'))/864e5<=14)s.hidden=false});
scan(document.body,true);ext(document.body);
/* Red de seguridad: nada queda oculto si el observador no llega a dispararse */
function safety(){document.querySelectorAll('.rv:not(.rv-in)').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)el.classList.add('rv-in')})}
setTimeout(safety,1800);setTimeout(safety,3600);addEventListener('scroll',()=>setTimeout(safety,700),{passive:true});


/* Al imprimir o guardar como PDF, las cifras van completas aunque no se haya bajado hasta ellas */
addEventListener('beforeprint',()=>document.querySelectorAll('[data-to]').forEach(el=>{el.textContent=fmt(+el.dataset.to)}));

/* Barra de lectura: cuánto falta para bajar. El índice de Novedades usa el mismo valor (--prog): se guarda solo ahí,
   porque en la raíz obliga a recalcular los estilos de toda la página en cada paso */
const rail=document.querySelector('.rail');
const bar=document.createElement('div');bar.className='prog';bar.setAttribute('aria-hidden','true');document.body.append(bar);
let tick=false;const upd=()=>{tick=false;const h=document.documentElement.scrollHeight-innerHeight;const p=h>innerHeight*.3?Math.min(1,Math.max(0,scrollY/h)):0;bar.style.transform=`scaleX(${p})`;bar.hidden=h<=innerHeight*.3;rail?.style.setProperty('--prog',p)};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}clearTimeout(upd.t);upd.t=setTimeout(upd,100)},{passive:true});addEventListener('resize',upd);new ResizeObserver(upd).observe(document.body);upd();


/* Menú plegable en el celular */
const nav=document.querySelector('.nav'),nt=nav?.querySelector('.nav-t');
if(nt){const close=()=>{nav.classList.remove('open');nt.setAttribute('aria-expanded','false')};
  nt.addEventListener('click',()=>{const o=!nav.classList.contains('open');nav.classList.toggle('open',o);nt.setAttribute('aria-expanded',o)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();nt.focus()}});
  nav.querySelectorAll('ul a').forEach(a=>a.addEventListener('click',close));}

/* Si el script del Mapa no llega, se avisa y quedan la lista y sus enlaces */
if(document.querySelector('#stage'))addEventListener('load',()=>{if(!window.MAPA)document.body.classList.add('sin-mapa')});

window.M={tween,still,seen,mark};
})();
