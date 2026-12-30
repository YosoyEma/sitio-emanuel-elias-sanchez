/* Primera página de la visita: la pieza de la E del logo se corre una vez (.primera, en estilo.css) */
try{if(!sessionStorage.getItem('visita')){sessionStorage.setItem('visita','1');document.documentElement.classList.add('primera')}}catch(e){}
