{
window.MAPA=true;
const $=s=>document.querySelector(s);
const {NIVELES:NIV,ENLACES}=JSON.parse($('#mapa-datos').textContent);
const RANK={'Primer premio':0,'Premio':1,'Mención':1,'Finalista':1,'Publicación':2};
let O=[],G=null,GEO=null,VIEW='globo',S={g:[],n:[],p:'',q:'',cn:false,lee:false,y:'',ord:'r',place:'',sel:'',todas:false};
/* lleva: la lista se corre hasta la obra solo cuando se la elige, no en cada letra del buscador */
let lleva=false;
const CORTA=12,movil=matchMedia('(max-width:820px)');
/* S.place guarda uno o varios lugares (los de un grupo), separados por | */
const enLugar=k=>S.place.split('|').includes(k);

const probe=document.createElement('i');probe.hidden=true;probe.className='probe';document.body.append(probe);
const css=v=>{probe.style.color=`var(${v})`;return getComputedStyle(probe).color};
const col=r=>[css('--n1'),css('--n2'),css('--soft')][r];

const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const pl=(n,s,p)=>n+'\u00a0'+(n===1?s:p);
const NV=n=>['n1','n2','n3'][RANK[n]];
function match(o,skipPlace){
  if(S.g.length&&!S.g.includes(o.g))return false;
  if(S.n.length&&!S.n.includes(o.n))return false;
  if(S.p&&o.pais!==S.p)return false;
  if(S.cn&&!o.cn)return false;
  if(S.lee&&o.ut!=='obra')return false;
  if(S.y&&String(o.anio)!==S.y)return false;
  if(S.q&&!plain(o.t+' '+o.cer+' '+o.inst).includes(plain(S.q)))return false;
  if(!skipPlace&&S.place&&!enLugar(key(o)))return false;
  return true;
}
const key=o=>o.lat==null?'':o.lat+','+o.lon;
const where=o=>o.lugar?o.lugar+(o.lugar.includes(o.pais)?'':', '+o.pais):(o.pais==='Sin dato'?'Lugar sin dato':o.pais+' (sin ciudad declarada)');

function places(list){
  const m=new Map();
  for(const o of list){if(o.lat==null)continue;const k=key(o);
    if(!m.has(k))m.set(k,{k,lat:o.lat,lng:o.lon,name:where(o),obras:[],r:2,prec:false});
    const p=m.get(k);p.obras.push(o);p.r=Math.min(p.r,RANK[o.n]);if(o.preciso)p.prec=true;}
  return [...m.values()];
}

/* Agrupa los lugares que en pantalla quedarían encimados. dist(a,b) va en píxeles: se unen si los círculos se tocan. */
function agrupar(P,dist){
  let G=P.map(p=>({...p,m:[p]}));
  for(;;){let best=null,bd=1;
    for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){const d=dist(G[i],G[j])/(RAD(G[i])+RAD(G[j]));if(d<bd){bd=d;best=[i,j]}}
    if(!best)break;
    const [a,b]=best.map(i=>G[i]),m=[...a.m,...b.m],n=m.reduce((s,p)=>s+p.obras.length,0);
    const g={k:m.map(p=>p.k).sort().join('|'),m,obras:m.flatMap(p=>p.obras),r:Math.min(a.r,b.r),prec:true,
      lat:m.reduce((s,p)=>s+p.lat*p.obras.length,0)/n,lng:m.reduce((s,p)=>s+p.lng*p.obras.length,0)/n};
    g.name=nombre(m);
    G=G.filter(x=>x!==a&&x!==b);G.push(g)}
  return G;
}
/* Nombre de un grupo: el país si es uno solo; si no, la cantidad de países */
function nombre(m){const ps=[...new Set(m.flatMap(p=>p.obras.map(o=>o.pais)))];return `${pl(m.length,'lugar','lugares')} de ${ps.length===1?ps[0]:ps.length===2?ps.join(' y '):ps.length+' países'}`}
const grados=(a,b)=>{const r=Math.PI/180;return Math.acos(Math.min(1,Math.sin(a.lat*r)*Math.sin(b.lat*r)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.cos((a.lng-b.lng)*r)))/r};
const ancho=m=>{let d=0;for(const a of m)for(const b of m)d=Math.max(d,grados(a,b));return d};
/* Cuántos píxeles ocupa un grado en el centro del globo, según la altura de la cámara */
const pxGrado=alt=>($('#globe').clientHeight/2)/(Math.tan(25*Math.PI/180)*alt)*Math.PI/180;
let PG=[],altG=0;
function pintaGlobo(){if(!G)return;altG=G.pointOfView().altitude;const Q=agrupar(PG,(a,b)=>grados(a,b)*pxGrado(altG)*.8);
  /* La marca de Merlo se dibuja solo si no tapa el número de un sello */
  const tapa=Q.some(p=>grados(p,MERLO)*pxGrado(altG)<RAD(p)+5);
  G.htmlElementsData(tapa?Q:[...Q,MERLO]).arcStroke(Math.max(.03,.25*altG/2.4))}

const ocultos=()=>S.g.length+[S.p,S.y,S.ord!=='r',S.cn,S.lee].filter(Boolean).length+(movil.matches?S.n.length:0);
function render(){
  try{const{g,n,p,q,cn,lee,y,ord,place,todas}=S;sessionStorage.setItem('mapa-filtros',JSON.stringify({g,n,p,q,cn,lee,y,ord,place,todas}))}catch(e){}
  const all=O.filter(o=>match(o,true)), vis=all.filter(o=>match(o));
  const P=places(all);
  PG=P;if(G){pintaGlobo();G.arcsData(P.filter(p=>Math.abs(p.lat-MERLO.lat)+Math.abs(p.lng-MERLO.lng)>1))}
  if(VIEW==='plano')drawFlat(P);
  const paises=new Set(all.filter(o=>o.pais!=='Sin dato').map(o=>o.pais));
  $('#cnt').innerHTML=`<b>${vis.length}</b> de ${O.length} obras · ${pl(P.length,'lugar','lugares')} · ${pl(paises.size,'país','países')}`;
  clearTimeout(window._cst);window._cst=setTimeout(()=>{$('#cntsr').textContent=`${vis.length} de ${O.length} obras, ${pl(P.length,'lugar','lugares')}, ${pl(paises.size,'país','países')}`},400);
  {const b=$('#cnt b');if(window.M&&b){if(window._cv==null&&M.seen('cifras:mapa'))b.textContent=vis.length;else M.tween(b,window._cv??0,vis.length,window._cv==null?1500:380);if(window._cv==null)M.mark('cifras:mapa')}window._cv=vis.length}
  const nf=ocultos();$('#fnum').textContent=nf?` (${nf})`:'';$('#flimpia').hidden=!nf&&!S.n.length&&!S.q;
  /* En el celular la lista queda debajo del globo: al buscar se ofrece ir hasta ella */
  $('#fver').hidden=!S.q||!vis.length;$('#fver').textContent=vis.length===1?'Ver la obra ↓':`Ver las ${vis.length} obras ↓`;
  const plc=$('#place'),foco=document.activeElement?.closest?.('#list button[data-id]')?.dataset.id;
  if(S.place){const m=P.filter(x=>enLugar(x.k)),p=m.length>1?{name:nombre(m)}:m[0];plc.hidden=false;plc.innerHTML=`<span>En <b>${esc(p?p.name:'')}</b></span><button type="button" id="clrp">Quitar lugar</button>`;$('#clrp').onclick=()=>{S.place='';fly(null);render();$('#list').focus({preventScroll:true})}}
  else plc.hidden=true;
  $('#reset').hidden=!S.place&&!S.sel;
  const L=$('#list'),mas=$('#mas');mas.hidden=true;
  if(!vis.length){L.innerHTML='<li class="empty">Ninguna obra coincide con estos filtros.</li>';return}
  const byR=(a,b)=>RANK[a.n]-RANK[b.n]||NIV.indexOf(a.n)-NIV.indexOf(b.n);
  vis.sort(S.ord==='a'?(a,b)=>a.t.localeCompare(b.t,'es'):S.ord==='y'?(a,b)=>(b.ff||String(b.anio)).localeCompare(a.ff||String(a.anio))||byR(a,b):byR);
  /* En el celular, la lista arranca corta */
  const corta=movil.matches&&!S.todas&&vis.length>CORTA+2&&vis.findIndex(o=>o.id===S.sel)<CORTA;
  if(corta){mas.hidden=false;mas.textContent=`Ver las ${vis.length} obras`}
  L.innerHTML=(corta?vis.slice(0,CORTA):vis).map(o=>`<li class="${o.id===S.sel?'on':''}" id="o-${o.id}">
    <button type="button" data-id="${o.id}" aria-expanded="${o.id===S.sel}">
      <span class="dot" style="background:${col(RANK[o.n])}"></span>
      <span class="t"${o.lang?` lang="${o.lang}"`:''}>${esc(o.t)}</span><span class="w${o.r.length>16?' largo':''}">${esc(o.r)}</span>
      <span class="m">${esc(o.g)} · ${esc(where(o))}</span>
    </button>${o.id===S.sel?card(o):''}</li>`).join('');
  const on=L.querySelector('li.on');if(on&&lleva)on.scrollIntoView({block:'nearest'});lleva=false;
  /* La lista se rehace: el foco del teclado vuelve a la misma obra */
  if(foco)L.querySelector(`button[data-id="${foco}"]`)?.focus({preventScroll:true});
}
function card(o){
  return `<div class="card"><h3${o.lang?` lang="${o.lang}"`:''}>${esc(o.t)}</h3>${o.frag?`<blockquote class="frag"${o.lang?` lang="${o.lang}"`:''}>${esc(o.frag).replace(/\S*—\S*/g,'<span class="raya">$&</span>')}</blockquote>`:''}<p class="k ${NV(o.n)}">${esc(o.r)}${o.ff?` · ${MESC[+o.ff.slice(5,7)-1]} ${o.ff.slice(0,4)}`:o.anio?` · ${o.anio}`:''}</p><p>${esc(o.cer)}${o.inst?` · ${esc(o.inst)}`:''}${o.part?`. ${esc(o.part)}`:''}.</p>
  <p class="where">${esc(o.g)} · ${esc(where(o))}${o.cn?(['latencia','endoparasito'].includes(o.id)?' · Firmado como Cyber Náufrago':' · Ciclo Cyber Náufrago'):''}${o.ded?' · Ubicación deducida':''}</p>
  ${o.url?`<p><a href="${esc(o.url)}" target="_blank" rel="noopener">${ENLACES[o.ut]||'Ver enlace'} ↗</a></p>`:''}${o.cert?`<p><a href="${esc(o.cert)}" target="_blank" rel="noopener">Ver el certificado ↗</a></p>`:''}<p><a href="${({'hijos-de-algo':'/libros/hijos-de-algo','inventario-de-lo-que-permanece':'/libros/inventario-de-lo-que-permanece','sector-de-solo-lectura':'/libros/sector-de-solo-lectura','siete-dias-para-no-ser-lobizon':'/libros/siete-dias-para-no-ser-lobizon'})[o.id]||'/obras/'+o.id}"><b>Página de la obra →</b></a></p></div>`;
}
function fly(p){if(VIEW==='plano'){flatTo(p);return}if(!G)return;G.pointOfView(p?{lat:p.lat,lng:p.lng,altitude:p.m&&p.m.length>1?Math.min(1.1,Math.max(.22,($('#globe').clientHeight/2)*Math.PI/180/Math.tan(25*Math.PI/180)*ancho(p.m)/260)):1.1}:{lat:3,lng:-38,altitude:1.95},matchMedia('(prefers-reduced-motion:reduce)').matches?0:1200)}
function select(id){
  S.sel=S.sel===id?'':id;lleva=true;
  const o=O.find(x=>x.id===S.sel);
  if(o&&o.lat!=null)fly({lat:o.lat,lng:o.lon});
  try{history.replaceState(null,'',S.sel?'#'+S.sel:location.pathname)}catch(e){}
  render();
}

function chips(box,arr){
  $(box).addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const v=b.dataset.v,a=S[arr],i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);b.setAttribute('aria-pressed',i<0);render()});
}

const MERLO={lat:-34.66,lng:-58.73,merlo:true,k:'merlo'};
const RAD=p=>p.obras.length>1?8.5+Math.sqrt(p.obras.length)*1.7:p.r===0?10:8;
function stampInner(p,cx,cy,k=1){const R=RAD(p)*k,c=col(p.r),on=!!S.place&&p.k.split('|').some(enLugar),n=p.obras.length;return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${css('--bg')}" fill-opacity="${n>1?.88:.6}" stroke="${c}" stroke-width="${(on?2.6:1.5)*k}"${p.prec?'':` stroke-dasharray="${3*k} ${2.4*k}"`}/>${n>1?`<text x="${cx}" y="${cy+4*k}" text-anchor="middle" font-family="var(--mono)" font-size="${11.5*k}" fill="${c}">${n}</text>`:`<circle cx="${cx}" cy="${cy}" r="${(p.r===0?3:2.2)*k}" fill="${c}"/>`}${on?`<circle class="pl" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c}" stroke-width="${1.2*k}"/>`:''}`}
const lbl=p=>`${p.name}: ${p.obras.length} ${p.obras.length>1?'obras':'obra'}`;
function pick(p){if(G)G.controls().autoRotate=false;S.place=p.k;S.todas=false;S.sel=p.obras.length===1?p.obras[0].id:'';lleva=true;
  /* Los sellos se dibujan de nuevo: el foco pasa a «Quitar lugar», justo antes de las obras de ese lugar */
  const enSello=document.activeElement?.closest?.('.st,.stamp');fly(p);render();if(enSello)$('#clrp')?.focus({preventScroll:true})}
let FZ=null;
function drawFlat(P){
  const el=$('#flat');if(!window.d3||!d3.geoEqualEarth||!GEO){el.innerHTML='';return}
  const cw=Math.max(el.clientWidth,1),ch=Math.max(el.clientHeight,1),W=960,H=Math.round(W*Math.min(1.1,Math.max(.5,ch/cw))),k=Math.min(2.8,Math.max(1.6,W/cw*.95));
  if(!FZ||FZ.W!==W||FZ.H!==H)FZ={W,H,x:0,y:0,w:W,h:H};
  const pts={type:'MultiPoint',coordinates:O.filter(o=>o.lat!=null).map(o=>[o.lon,o.lat])};
  const pr=d3.geoEqualEarth().fitExtent([[40*k,40*k],[W-40*k,H-40*k]],pts),path=d3.geoPath(pr);
  FZ.pr=pr;
  FZ.P=P;FZ.k=k;
  const NS=' vector-effect="non-scaling-stroke"';
  const arcs=P.map((p,i)=>`<path class="ar" style="--d:${Math.min(i,40)*25}ms" d="${path({type:'LineString',coordinates:[[MERLO.lng,MERLO.lat],[p.lng,p.lat]]})}" fill="none" stroke="var(--arc)" stroke-width="1"${NS}/>`).join('');
  const[mx,my]=pr([MERLO.lng,MERLO.lat]);const mm=`<g class="mm" data-x="${mx.toFixed(1)}" data-y="${my.toFixed(1)}" aria-hidden="true"><rect x="${-3*k}" y="${-3*k}" width="${6*k}" height="${6*k}" fill="var(--ink)"/><text x="${-25*k}" y="${4*k}" text-anchor="end" font-family="var(--mono)" font-size="${12*k}" letter-spacing=".05em" fill="var(--ink)">MERLO</text></g>`;
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Mapa plano, proyección Equal Earth. Se puede acercar con Ctrl y la rueda del mouse, con dos dedos o con los botones más y menos."><path d="${path(d3.geoGraticule10())}" fill="none" stroke="var(--line)" stroke-width=".6"${NS}/><path d="${path(GEO)}" fill="none" stroke="var(--land)" stroke-width=".9"${NS}/>${arcs}${mm}<g id="sellos"></g></svg>`;
  sellosFlat();
}
/* Escala de los sellos según el acercamiento */
const escFZ=()=>Math.pow(FZ.w/FZ.W,.85);
function sellosFlat(){
  const cap=$('#sellos');if(!cap||!FZ||!FZ.P)return;const k=FZ.k;FZ.zg=FZ.w;
  const Q=agrupar(FZ.P.map(p=>{const[x,y]=FZ.pr([p.lng,p.lat]);return{...p,x,y}}),(a,b)=>{const[p,q]=[a,b].map(g=>g.m.length>1?FZ.pr([g.lng,g.lat]):[g.x,g.y]);return Math.hypot(p[0]-q[0],p[1]-q[1])/(k*escFZ())});
  FZ.Q=Q;
  /* El nombre de Merlo va del lado libre; si no hay, no se muestra */
  const tm=$('#flat .mm text'),e=k*escFZ(),[mx,my]=FZ.pr([MERLO.lng,MERLO.lat]);
  const libre=s=>!Q.some(p=>{const[x,y]=FZ.pr([p.lng,p.lat]),dx=(x-mx)/e*s,dy=(y-my)/e,R=RAD(p);return dx>-R+20&&dx<R+72&&Math.abs(dy)<R+7});
  const lado=[-1,1].find(libre);tm.style.display=lado?'':'none';if(lado){tm.setAttribute('x',25*k*lado);tm.setAttribute('text-anchor',lado<0?'end':'start')}
  $('#flat .mm rect').style.display=Q.some(p=>{const[x,y]=FZ.pr([p.lng,p.lat]);return Math.hypot(x-mx,y-my)/e<RAD(p)+3})?'none':'';
  cap.innerHTML=[...Q].sort((a,b)=>RAD(b)-RAD(a)).map(p=>{const[x,y]=FZ.pr([p.lng,p.lat]);return `<g class="st" data-k="${esc(p.k)}" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" role="button" tabindex="0" aria-label="${esc(lbl(p))}"><title>${esc(lbl(p))}</title>${stampInner(p,0,0,k)}</g>`}).join('');
  applyFZ();
}
/* Al terminar el gesto (no durante), se vuelve a agrupar */
function reagrupa(){clearTimeout(reagrupa.t);reagrupa.t=setTimeout(()=>{if(!FZ||reagrupa.ocupado?.())return;if(Math.abs(FZ.w/FZ.zg-1)>.08)sellosFlat()},160)}
function applyFZ(){
  const svg=$('#flat svg');if(!svg||!FZ)return;
  svg.setAttribute('viewBox',`${FZ.x.toFixed(2)} ${FZ.y.toFixed(2)} ${FZ.w.toFixed(2)} ${FZ.h.toFixed(2)}`);
  const s=escFZ();
  svg.querySelectorAll('.st,.mm').forEach(g=>g.setAttribute('transform',`translate(${g.dataset.x} ${g.dataset.y}) scale(${s.toFixed(4)})`));
  const z=FZ.W/FZ.w;const zi=$('#zin'),zo=$('#zout');if(zi){zi.setAttribute('aria-disabled',z>=11.9);zo.setAttribute('aria-disabled',z<=1.01)}
}
function clampFZ(){FZ.x=Math.min(Math.max(FZ.x,0),FZ.W-FZ.w);FZ.y=Math.min(Math.max(FZ.y,0),FZ.H-FZ.h)}
function zoomAt(f,cx,cy){
  if(!FZ)return;if(cx==null){cx=FZ.x+FZ.w/2;cy=FZ.y+FZ.h/2}
  const nw=Math.min(FZ.W,Math.max(FZ.W/12,FZ.w/f)),r=nw/FZ.w;
  FZ.x=cx-(cx-FZ.x)*r;FZ.y=cy-(cy-FZ.y)*r;FZ.w=nw;FZ.h=FZ.h*r;clampFZ();applyFZ();reagrupa();
}
function flatTo(p,z=4){
  if(!FZ||!FZ.pr)return;
  if(p&&p.m&&p.m.length>1){const q=p.m.map(a=>FZ.pr([a.lng,a.lat])),dx=Math.max(...q.map(a=>a[0]))-Math.min(...q.map(a=>a[0])),dy=Math.max(...q.map(a=>a[1]))-Math.min(...q.map(a=>a[1]));z=Math.min(12,Math.max(2,Math.min(FZ.W/(dx*2+1),FZ.H/(dy*2+1))))}
  if(!p){FZ.x=0;FZ.y=0;FZ.w=FZ.W;FZ.h=FZ.H;sellosFlat();return}
  const[x,y]=FZ.pr([p.lng,p.lat]);const w=FZ.W/z,h=FZ.H/z;FZ.x=x-w/2;FZ.y=y-h/2;FZ.w=w;FZ.h=h;clampFZ();sellosFlat();
}
function svgPt(svg,cx,cy){const m=svg.getScreenCTM();if(!m)return null;const pt=svg.createSVGPoint();pt.x=cx;pt.y=cy;return pt.matrixTransform(m.inverse())}
function flatGestures(){
  const el=$('#flat');let ptrs=new Map(),last=null,moved=0;
  /* Un dedo hacia arriba o abajo baja la página (touch-action, en mapa.astro); con dos, se mueve y se acerca el mapa */
  el.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});reagrupa.ocupado=()=>ptrs.size>0;
  /* La rueda baja la página; con Ctrl (o Cmd), acerca el mapa */
  el.addEventListener('wheel',e=>{const svg=el.querySelector('svg');if(!svg||!(e.ctrlKey||e.metaKey))return;e.preventDefault();const p=svgPt(svg,e.clientX,e.clientY);if(p)zoomAt(e.deltaY<0?1.2:1/1.2,p.x,p.y)},{passive:false});
  el.addEventListener('pointerdown',e=>{if(e.button>0)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;last=null;});
  el.addEventListener('pointermove',e=>{
    if(!ptrs.has(e.pointerId))return;const svg=el.querySelector('svg');if(!svg)return;
    const prev=ptrs.get(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const rect=svg.getBoundingClientRect();const u=Math.max(FZ.w/rect.width,FZ.h/rect.height);
    if(ptrs.size===1){const dx=e.clientX-prev.x,dy=e.clientY-prev.y;moved+=Math.abs(dx)+Math.abs(dy);if(moved>4){el.setPointerCapture(e.pointerId);FZ.x-=dx*u;FZ.y-=dy*u;clampFZ();applyFZ()}}
    else if(ptrs.size===2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(last){FZ.x-=(e.clientX-prev.x)/2*u;FZ.y-=(e.clientY-prev.y)/2*u;clampFZ();const c=svgPt(svg,(a.x+b.x)/2,(a.y+b.y)/2);if(c)zoomAt(d/last,c.x,c.y)}last=d;moved=99}
  });
  const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)last=null;if(!ptrs.size)reagrupa()};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('click',e=>{if(moved>4){e.stopPropagation();e.preventDefault();moved=0}},true);
  el.addEventListener('dblclick',e=>{const svg=el.querySelector('svg');const p=svg&&svgPt(svg,e.clientX,e.clientY);if(p)zoomAt(2,p.x,p.y)});
  $('#zin').onclick=()=>zoomAt(1.6);$('#zout').onclick=()=>zoomAt(1/1.6);$('#zfit').onclick=()=>flatTo(null);
}
function setView(v){
  VIEW=v;try{localStorage.setItem('mapa-vista',v)}catch(e){}
  $('#globe').hidden=v!=='globo';$('#flat').hidden=v!=='plano';$('#stage').classList.toggle('plano',v==='plano');
  document.querySelectorAll('#view button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
  if(v==='globo'){if(!G)initGlobe();else{G.resumeAnimation();const el=$('#globe');G.width(el.clientWidth).height(el.clientHeight)}}
  render();
}
function tint(){const m=G.globeMaterial();m.color.set('#000');if(m.emissive)m.emissive.set(css('--globe'));m.shininess=0}
function initGlobe(){
  if(!window.Globe)return;
  const el=$('#globe');
  G=Globe()(el).backgroundColor('rgba(0,0,0,0)').showAtmosphere(false).showGraticules(true)
   .htmlLat('lat').htmlLng('lng').htmlAltitude(0.006)
   .htmlElement(p=>{if(p.merlo){const m=document.createElement('span');m.className='merlo';m.title='Merlo, Buenos Aires: desde acá salen los arcos';return m}const R=RAD(p),Wd=Math.ceil(2*R+6),b=document.createElement('button');b.type='button';b.className='stamp';b.title=lbl(p);b.setAttribute('aria-label',lbl(p));
     b.innerHTML=`<svg width="${Wd}" height="${Wd}" viewBox="0 0 ${Wd} ${Wd}" aria-hidden="true">${stampInner(p,Wd/2,Wd/2)}</svg>`;b.onclick=e=>{e.stopPropagation();pick(p)};return b});
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  G.arcStartLat(()=>MERLO.lat).arcStartLng(()=>MERLO.lng).arcEndLat('lat').arcEndLng('lng').arcColor(()=>css('--arc')).arcStroke(0.25).arcAltitudeAutoScale(0.32)
   .arcDashLength(still?1:0.35).arcDashGap(still?0:0.65).arcDashAnimateTime(still?0:9000).arcsTransitionDuration(0);
  tint();
  const ro=new ResizeObserver(()=>G.width(el.clientWidth).height(el.clientHeight));ro.observe(el);
  if(GEO)G.polygonsData(GEO.features).polygonAltitude(0.003).polygonCapColor(()=>'rgba(0,0,0,0)').polygonSideColor(()=>'rgba(0,0,0,0)').polygonStrokeColor(()=>css('--land'));
  G.controls().autoRotate=!matchMedia('(prefers-reduced-motion:reduce)').matches;G.controls().autoRotateSpeed=0.35;
  el.addEventListener('pointerdown',()=>G.controls().autoRotate=false,{once:true});
  /* Pellizco con un dedo sobre un sello: el sello le pasa ese dedo al globo, para que se acerque el globo y no la página */
  const dedos=new Map(),lienzo=G.renderer().domElement;
  el.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch')return;
    dedos.set(e.pointerId,e.target!==lienzo&&e);
    if(dedos.size<2)return;
    dedos.forEach((d,id)=>{if(d){dedos.set(id,false);lienzo.dispatchEvent(new PointerEvent('pointerdown',d))}});
  },true);
  ['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>dedos.delete(e.pointerId),true));
  /* Al acercar o alejar, los grupos se arman de nuevo */
  let tz=0;G.onZoom(()=>{if(tz)return;tz=setTimeout(()=>{tz=0;if(Math.abs(G.pointOfView().altitude/altG-1)>.08)pintaGlobo()},140)});
  fly(null);
  /* Si el globo no se ve (la lista en pantalla o el mapa plano elegido), deja de dibujarse; sigue apenas antes de volver a verse */
  new IntersectionObserver(es=>{es.at(-1).isIntersecting?G.resumeAnimation():G.pauseAnimation()},{rootMargin:'200px'}).observe(el);
}

/* Pone los controles según el estado */
function controles(){[['#fg','g'],['#fn','n']].forEach(([b,k])=>$(b).querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',S[k].includes(c.dataset.v))));
  $('#fp').value=S.p;$('#fq').value=S.q;$('#fy').value=S.y;$('#fo').value=S.ord;$('#fc').setAttribute('aria-pressed',S.cn);$('#fl').setAttribute('aria-pressed',S.lee)}
function boot(){
  /* La leyenda reserva su alto: ni el mapa ni el globo quedan debajo */
  new ResizeObserver(()=>$('#stage').style.setProperty('--leg',($('#legend').offsetHeight+20)+'px')).observe($('#legend'));
  $('#fmas').onclick=()=>{const si=$('#fmas').getAttribute('aria-expanded')!=='true';$('#fmas').setAttribute('aria-expanded',si);$('#filt').classList.toggle('abierto',si);$('#fpanel').hidden=!si};
  $('#flimpia').onclick=()=>{Object.assign(S,{g:[],n:[],p:'',q:'',cn:false,lee:false,y:'',ord:'r',place:'',todas:false});controles();render()};
  $('#mas').onclick=()=>{const i=CORTA;S.todas=true;render();$('#list').children[i]?.querySelector('button').focus({preventScroll:true})};
  movil.addEventListener('change',render);
  chips('#fg','g');chips('#fn','n');
  $('#list').tabIndex=-1;
  S.q=$('#fq').value.trim(); /* lo que se haya escrito mientras el mapa cargaba */
  $('#fver').onclick=()=>{$('#fq').blur();$('#side').scrollIntoView();$('#list').focus({preventScroll:true})};
  $('#fq').onkeydown=e=>{if(e.key==='Enter'&&movil.matches&&!$('#fver').hidden)$('#fver').click()};
  $('#fp').onchange=e=>{S.p=e.target.value;S.place='';render()};
  $('#fq').oninput=e=>{S.q=e.target.value.trim();render()};
  $('#fc').onclick=e=>{S.cn=!S.cn;e.target.setAttribute('aria-pressed',S.cn);render()};
  $('#fl').onclick=e=>{S.lee=!S.lee;e.target.setAttribute('aria-pressed',S.lee);render()};
  $('#fy').onchange=e=>{S.y=e.target.value;render()};
  $('#fo').onchange=e=>{S.ord=e.target.value;render()};
  /* Al volver desde una obra (atrás), los filtros quedan como estaban */
  if(performance.getEntriesByType('navigation')[0]?.type==='back_forward'){try{Object.assign(S,JSON.parse(sessionStorage.getItem('mapa-filtros'))||{})}catch(e){}
    controles()}
  /* /mapa?pais=España llega con el país ya elegido (enlaces del Inicio) */
  const qp=new URLSearchParams(location.search).get('pais');if(qp&&!S.p&&O.some(o=>o.pais===qp)){S.p=qp;controles()}
  $('#list').onclick=e=>{const b=e.target.closest('button[data-id]');if(b)select(b.dataset.id)};
  $('#reset').onclick=()=>{S.place='';S.sel='';fly(null);render();$('#view [aria-pressed=true]').focus({preventScroll:true})};
  document.getElementById('view').onclick=e=>{const b=e.target.closest('button');if(b)setView(b.dataset.v)};
  $('#flat').onclick=e=>{const g=e.target.closest('.st');if(g){const p=FZ.Q.find(x=>x.k===g.dataset.k);if(p)pick(p)}};
  $('#flat').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.st')){e.preventDefault();e.target.closest('.st').dispatchEvent(new MouseEvent('click',{bubbles:true}))}};
  let v='';try{v=localStorage.getItem('mapa-vista')||''}catch(e){}
  const qv=new URLSearchParams(location.search).get('vista');if(qv==='plano'||qv==='globo')v=qv;
  if(!window.Globe)v='plano';
  VIEW=v||'globo';
  $('#globe').hidden=VIEW!=='globo';$('#flat').hidden=VIEW!=='plano';$('#stage').classList.toggle('plano',VIEW==='plano');flatGestures();document.querySelectorAll('#view button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===VIEW));
  /* Sin gráficos 3D en el equipo, el globo no se puede armar: queda el mapa plano */
  if(VIEW==='globo')try{initGlobe()}catch(e){G=null;window.Globe=null;$('#view').hidden=true;setView('plano')}
  const h=location.hash.slice(1);if(h&&O.some(o=>o.id===h))select(h);else render();
  addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h!==S.sel&&O.some(o=>o.id===h))select(h)});
}

const MESC=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
Promise.all([fetch('/obras.json').then(r=>r.json()),fetch('/paises.json').then(r=>r.json()).catch(()=>null)]).then(([d,g])=>{O=d;GEO=g;boot()}).catch(()=>document.body.classList.add('sin-mapa')); /* Si los datos no cargan, se avisa y queda la lista que ya viene escrita en la página */
}