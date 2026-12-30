/* Leer en línea: filtro por género. Las dos listas (textos y libros) ya vienen escritas en la página. */
(()=>{
const $=s=>document.querySelector(s),bar=$('#bar'),libros=$('#libros'),listas=[...document.querySelectorAll('.list')].map(ul=>[ul,[...ul.children]]);
bar.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const F=b.dataset.g;
  bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  let vis=[];
  for(const [ul,todas] of listas){const v=todas.filter(li=>!F||li.dataset.g.split('|').includes(F));ul.replaceChildren(...v);vis=vis.concat(v)}
  libros.hidden=!libros.querySelector('li');
  const n=vis.reduce((s,li)=>s+ +li.dataset.n,0);
  $('#count').textContent=`${vis.length} ${vis.length===1?'publicación':'publicaciones'} · ${n} ${n===1?'obra':'obras'}`;
});
})();
