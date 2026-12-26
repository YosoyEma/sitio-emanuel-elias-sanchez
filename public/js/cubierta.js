// Visor de tapa y contratapa: clic en la imagen o en las miniaturas.
document.querySelectorAll('.cov[data-front]').forEach(c=>{
  const f=c.dataset.front,b=c.dataset.back,t=c.dataset.title,e=esc(t);
  c.innerHTML=`<button class="flip" type="button" aria-label="Ver contratapa de ${e}"><img alt="Tapa de ${e}"><span class="hint">Ver contratapa</span></button>
  <div class="thumbs" role="group" aria-label="Cubierta"><button type="button" data-s="f" aria-pressed="true"><img src="${esc(f)}" alt="">Tapa</button><button type="button" data-s="b" aria-pressed="false"><img src="${esc(b)}" alt="">Contratapa</button></div>`;
  const img=c.querySelector('.flip img'),hint=c.querySelector('.hint'),fl=c.querySelector('.flip'),tb=c.querySelectorAll('.thumbs button');
  let side='f';
  const show=s=>{side=s;img.src=s==='f'?f:b;img.alt=(s==='f'?'Tapa':'Contratapa')+' de '+t;hint.textContent=s==='f'?'Ver contratapa':'Ver tapa';fl.setAttribute('aria-label',(s==='f'?'Ver contratapa':'Ver tapa')+' de '+t);tb.forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===s))};
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const go=s=>{if(s===side)return;if(still){show(s);return}fl.classList.add('swap');setTimeout(()=>{show(s);img.decode?img.decode().catch(()=>{}).finally(()=>fl.classList.remove('swap')):fl.classList.remove('swap')},220)};
  fl.onclick=()=>go(side==='f'?'b':'f');
  tb.forEach(x=>x.onclick=()=>go(x.dataset.s));
  show('f');
});
