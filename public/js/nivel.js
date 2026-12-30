/* Cyber Náufrago, «El nivel»: el agua sube por una regla del margen a medida que se recorren los registros.
   Sigue a la página: si nadie se mueve, no se mueve. Con «reducir movimiento», sube de a una marca. */
(()=>{
const li=[...document.querySelectorAll('#arc>li')],N=li.length;if(!N)return;
const pide=matchMedia('(prefers-reduced-motion:reduce)');
const regla=document.createElement('div');regla.className='regla';regla.setAttribute('aria-hidden','true');
regla.innerHTML='<div class="esc">'+li.map((_,i)=>`<i style="bottom:${i/N*100}%"></i>`).join('')+'<i style="top:0"></i></div><div class="agua"></div><div class="sup"><b></b></div>';
document.body.append(regla);
const agua=regla.querySelector('.agua'),sup=regla.querySelector('.sup'),num=regla.querySelector('b');
let Y=[],fin=0,alto=0,pant=0,ult=-1,pedido=false;
/* Las medidas se toman al cargar y cuando cambia el tamaño, no en cada paso */
function mide(){Y=li.map(x=>x.getBoundingClientRect().top+scrollY);fin=li[N-1].getBoundingClientRect().bottom+scrollY;alto=regla.offsetHeight;pant=innerHeight;pinta()}
function pinta(){
  pedido=false;const y=scrollY+pant*.4;regla.classList.toggle('ve',y>=Y[0]&&y<=fin+pant*.3);
  let i=0;while(i<N-1&&y>=Y[i+1])i++;
  const b=i<N-1?Y[i+1]:fin,p=(i+(pide.matches?1:Math.min(1,Math.max(0,(y-Y[i])/(b-Y[i])))))/N;
  agua.style.transform=`scaleY(${p})`;sup.style.transform=`translateY(${(1-p)*alto}px)`;
  if(i!==ult){ult=i;num.textContent=String(i+1).padStart(2,'0')}
}
addEventListener('scroll',()=>{if(!pedido){pedido=true;requestAnimationFrame(pinta)}},{passive:true});
addEventListener('resize',mide);new ResizeObserver(mide).observe(document.body);mide();
})();
