/* Leer en línea: filtro por género. La lista ya viene escrita en la página. */
(()=>{
const $=s=>document.querySelector(s),bar=$('#bar'),list=$('#list'),todas=[...list.children];
bar.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const F=b.dataset.g;
  bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const vis=todas.filter(li=>!F||li.dataset.g.split('|').includes(F)),n=vis.reduce((s,li)=>s+ +li.dataset.n,0);
  $('#count').textContent=`${vis.length} ${vis.length===1?'publicación':'publicaciones'} · ${n} ${n===1?'obra':'obras'}`;
  list.replaceChildren(...vis);
});
})();
