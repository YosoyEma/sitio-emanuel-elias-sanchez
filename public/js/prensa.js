/* Prensa: cuenta las palabras de cada semblanza y la copia. */
document.querySelectorAll('.bio').forEach(a=>{
  const p=a.querySelector('p'),t=p.textContent.trim();
  a.querySelector('.wc').textContent=t.split(/\s+/).length+' palabras';
  const b=a.querySelector('.cp');
  b.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(t);b.textContent='Copiado'}
    catch(e){const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Seleccionado'}
    setTimeout(()=>b.textContent='Copiar',1800);
  });
});
