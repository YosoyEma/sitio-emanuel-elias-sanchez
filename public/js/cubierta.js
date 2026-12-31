// Visor de tapa y contratapa: clic en la imagen o en las miniaturas.
document.querySelectorAll('.cov[data-front]').forEach(c=>{
  const f=c.dataset.front,b=c.dataset.back,t=c.dataset.title,e=esc(t);
  /* La de 520 px alcanza para el celular y las miniaturas (tools/tapas/livianas.py) */
  const ss=s=>`${s.replace('.webp','-520.webp')} 520w, ${s} 760w`,at=(s,w)=>`src="${esc(s)}" srcset="${esc(ss(s))}" sizes="${w}"`;
  c.innerHTML=`<button class="flip" type="button" aria-label="Ver contratapa de ${e}"><img alt="Tapa de ${e}"><span class="hint">Ver contratapa</span></button>
  <div class="thumbs" role="group" aria-label="Cubierta"><button type="button" data-s="f" aria-pressed="true"><img ${at(f,'84px')} alt="">Tapa</button><button type="button" data-s="b" aria-pressed="false"><img ${at(b,'84px')} alt="">Contratapa</button></div>`;
  const img=c.querySelector('.flip img'),hint=c.querySelector('.hint'),fl=c.querySelector('.flip'),tb=c.querySelectorAll('.thumbs button');
  let side='f';img.sizes='(max-width:600px) 150px, 340px';
  const show=s=>{side=s;img.srcset=ss(s==='f'?f:b);img.src=s==='f'?f:b;img.alt=(s==='f'?'Tapa':'Contratapa')+' de '+t;hint.textContent=s==='f'?'Ver contratapa':'Ver tapa';fl.setAttribute('aria-label',(s==='f'?'Ver contratapa':'Ver tapa')+' de '+t);tb.forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===s))};
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const go=s=>{if(s===side)return;if(still){show(s);return}fl.classList.add('swap');setTimeout(()=>{show(s);img.decode?img.decode().catch(()=>{}).finally(()=>fl.classList.remove('swap')):fl.classList.remove('swap')},220)};
  fl.onclick=()=>go(side==='f'?'b':'f');
  tb.forEach(x=>x.onclick=()=>go(x.dataset.s));
  show('f');
});
