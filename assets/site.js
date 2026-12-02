(function(){
var H=document.documentElement,B=document.body;
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
if(window.FF_PREVIEW)H.classList.add('has-ffpr');

function dom(l){
  $$('[data-a]').forEach(function(e){var v=e.getAttribute('data-'+l);if(v!=null)e.setAttribute(e.getAttribute('data-a'),v)});
  $$('[data-wa]').forEach(function(a){a.href='https://wa.me/5491161271967?text='+encodeURIComponent(window.BM_WA[l])});
  $$('.idioma button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.set===l)});
  document.dispatchEvent(new Event('bmlang'));
}
window.bmDom=dom;
$$('.idioma button').forEach(function(b){b.addEventListener('click',function(){window.bmSet(b.dataset.set,true)})});
dom(H.lang);

/* menú */
var btn=document.querySelector('.menu-btn'),menu=document.getElementById('menu'),velo=document.querySelector('.velo');
function focusables(){return $$('a[href],button',menu).filter(function(e){return e.offsetParent!==null||e===document.activeElement})}
function openMenu(){B.classList.add('menu-on');btn.setAttribute('aria-expanded','true');menu.removeAttribute('inert');setTimeout(function(){var f=menu.querySelector('.sec-l a')||focusables()[0];if(f)f.focus()},30)}
function closeMenu(back){B.classList.remove('menu-on');btn.setAttribute('aria-expanded','false');menu.setAttribute('inert','');if(back!==false)btn.focus()}
if(btn&&menu){
  menu.setAttribute('inert','');
  btn.addEventListener('click',function(){B.classList.contains('menu-on')?closeMenu():openMenu()});
  velo.addEventListener('click',function(){closeMenu()});
  menu.querySelector('.menu-x').addEventListener('click',function(){closeMenu()});
  $$('a',menu).forEach(function(a){a.addEventListener('click',function(){closeMenu(false)})});
  document.addEventListener('keydown',function(e){
    if(!B.classList.contains('menu-on'))return;
    if(e.key==='Escape'){e.preventDefault();closeMenu();return}
    if(e.key==='Tab'){
      var f=focusables(),a=f[0],z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
      else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
    }
  });
}

/* flotante WhatsApp: se oculta con el hero, el cierre o el pie a la vista (y los precios en celu) */
var narrow=matchMedia('(max-width:799px)');
var fabT=$$('.hero,.sub-hero,#contacto,#precios');
if(fabT.length&&'IntersectionObserver' in window){
  var on=new Map();
  function fabUpdate(){
    var any=false;
    on.forEach(function(v,t){if(v&&!(t.id==='precios'&&!narrow.matches))any=true});
    H.classList.toggle('fab-off',any);
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){on.set(e.target,e.isIntersecting)});fabUpdate();
  },{threshold:.35});
  fabT.forEach(function(t){io.observe(t)});
  if(narrow.addEventListener)narrow.addEventListener('change',fabUpdate);
  /* celu: se esconde al scrollear hacia abajo y reaparece al subir (no tapa texto en bloques largos) */
  var ly=scrollY,dn=0;
  addEventListener('scroll',function(){
    var y=scrollY,d=y-ly;ly=y;
    if(!narrow.matches){H.classList.remove('fab-down');return}
    dn=(d>0)===(dn>0)?dn+d:d;
    if(y<80||dn<-8)H.classList.remove('fab-down');
    else if(dn>8)H.classList.add('fab-down');
  },{passive:true});
  /* pie: el botón (56 px + 20 de borde) se oculta apenas el pie llega a su altura */
  var ft=document.querySelector('footer.ft');
  if(ft)new IntersectionObserver(function(es){on.set(ft,es[0].isIntersecting);fabUpdate()},{rootMargin:'0px 0px -84px 0px',threshold:0}).observe(ft);
}

/* home: el nombre del header aparece cuando el título "Hola, soy Belu" sale de pantalla */
var bh=document.querySelector('#belen h2');
if(bh&&B.classList.contains('home')&&'IntersectionObserver' in window){
  var hdH=function(){return document.querySelector('.hd').offsetHeight};
  new IntersectionObserver(function(es){
    es.forEach(function(e){
      var past=!e.isIntersecting&&e.boundingClientRect.bottom<hdH()+2;
      B.classList.toggle('nm-on',past);
    });
  },{threshold:0}).observe(bh);
}

/* video */
var hv=document.querySelector('.hv'),v=hv&&hv.querySelector('video');
if(v&&rm){
  v.removeAttribute('autoplay');v.preload='none';v.pause();hv.classList.add('paused');
  $$('.vplay',hv).forEach(function(b){b.addEventListener('click',function(){hv.classList.remove('paused');v.play()})});
}

/* carruseles de reseñas */
var wide=matchMedia('(min-width:1000px)');
var touch=matchMedia('(hover:none)').matches||matchMedia('(pointer:coarse)').matches;
$$('.car').forEach(function(car){
  var tr=car.querySelector('.car-track'),items=$$('.car-item',tr),n=items.length;
  var num=car.querySelector('.car-n'),live=car.querySelector('.car-live'),pp=car.querySelector('.pp');
  var prev=car.querySelector('.prev'),next=car.querySelector('.next');
  var few=n<=2;
  var page=0,auto=!rm&&!touch&&!few,paused=false,manual=false,visible=false,t;
  function per(){return wide.matches?2:1}
  function pages(){return Math.ceil(n/per())}
  function maxL(){return tr.scrollWidth-tr.clientWidth}
  function left(p){return Math.min(items[Math.min(n-1,p*per())].offsetLeft-items[0].offsetLeft,maxL())}
  function cur(){
    if(maxL()<=2)return 0;
    if(tr.scrollLeft>=maxL()-2)return pages()-1;
    var w=items.length>1?(items[per()<n?per():0].offsetLeft-items[0].offsetLeft)||tr.clientWidth:tr.clientWidth;
    return Math.max(0,Math.min(pages()-1,Math.round(tr.scrollLeft/w)));
  }
  function paint(announce){
    page=cur();var P=pages();
    num.textContent=(page+1)+' / '+P;
    num.hidden=P<=1;
    prev.disabled=page<=0;next.disabled=page>=P-1;
    items.forEach(function(it,i){it.setAttribute('aria-label',(i+1)+' / '+n)});
    if(announce)live.textContent=num.textContent;
  }
  function go(p){p=Math.max(0,Math.min(pages()-1,p));tr.scrollTo({left:left(p),behavior:rm?'auto':'smooth'})}
  function stopAuto(){auto=false;clearInterval(t);if(pp)pp.hidden=true}
  function tick(){if(!auto||paused||manual||!visible||document.hidden)return;go(page>=pages()-1?0:page+1)}
  var sc;tr.addEventListener('scroll',function(){clearTimeout(sc);sc=setTimeout(function(){paint(true)},90)});
  prev.addEventListener('click',function(){stopAuto();go(page-1)});
  next.addEventListener('click',function(){stopAuto();go(page+1)});
  car.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){e.preventDefault();stopAuto();go(page+1)}
    else if(e.key==='ArrowLeft'){e.preventDefault();stopAuto();go(page-1)}
  });
  ['pointerdown','touchstart'].forEach(function(ev){tr.addEventListener(ev,stopAuto,{passive:true})});
  car.addEventListener('mouseenter',function(){paused=true});car.addEventListener('mouseleave',function(){paused=false});
  car.addEventListener('focusin',function(){paused=true});car.addEventListener('focusout',function(){paused=false});
  if(pp){
    if(!auto)pp.hidden=true;
    pp.addEventListener('click',function(){
      manual=!manual;pp.setAttribute('aria-pressed',manual);
      pp.querySelector('[data-l=es]').textContent=manual?'Reanudar':'Pausar';
      pp.querySelector('[data-l=en]').textContent=manual?'Resume':'Pause';
    });
  }
  if(auto&&'IntersectionObserver' in window){
    new IntersectionObserver(function(e){visible=e[0].isIntersecting},{threshold:.4}).observe(car);
    t=setInterval(tick,12000);
  }
  /* Leer completa (celu) */
  $$('.mas',car).forEach(function(b){
    b.addEventListener('click',function(){
      var it=b.closest('.car-item'),o=it.classList.toggle('open');
      $$('.mas',it).forEach(function(x){x.setAttribute('aria-expanded',o);x.textContent=o?x.dataset.t1:x.dataset.t0});
    });
  });
  addEventListener('resize',function(){paint(false)});
  paint(false);
});
})();

/* reseñas en cards: Leer completa (todos los anchos; el botón solo aparece si el texto se recorta) */
(function(){
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function rgMeasure(p){
  var b=p.nextElementSibling,it=p.closest('.rg-item');
  if(!b||!b.classList.contains('mas')||it.classList.contains('open')||!p.offsetParent)return;
  var h=p.offsetHeight;
  it.classList.add('open');var full=p.offsetHeight;it.classList.remove('open');
  b.classList.toggle('can',full>h+1);
}
$$('.rg-item .txt.cl').forEach(function(p){
  if(window.ResizeObserver)new ResizeObserver(function(){rgMeasure(p)}).observe(p);
  rgMeasure(p);
});
function rgAll(){$$('.rg-item .txt.cl').forEach(rgMeasure)}
addEventListener('load',rgAll);addEventListener('resize',rgAll);document.addEventListener('bmlang',rgAll);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(rgAll);
$$('.rg-item .mas').forEach(function(b){
  b.addEventListener('click',function(){
    var it=b.closest('.rg-item'),o=it.classList.toggle('open');
    $$('.mas',it).forEach(function(x){x.setAttribute('aria-expanded',o);x.textContent=o?x.dataset.t1:x.dataset.t0});
  });
});
})();

/* header inteligente: se esconde al bajar y reaparece al subir; arriba de todo siempre visible.
   En Revisión interna se corre debajo del banner del equipo (#ff-ct-banner). */
(function(){
  var hd=document.querySelector('.hd');if(!hd)return;
  var root=document.documentElement;
  function off(){var b=document.getElementById('ff-ct-banner');var h=b&&getComputedStyle(b).display!=='none'?b.getBoundingClientRect().bottom:0;root.style.setProperty('--hd-top',Math.max(0,Math.round(h))+'px')}
  off();addEventListener('resize',off);addEventListener('load',off);setTimeout(off,600);setTimeout(off,2000);
  var ly=scrollY,acc=0;
  addEventListener('scroll',function(){
    var y=scrollY,d=y-ly;ly=y;
    if(document.body.classList.contains('menu-on')){hd.classList.remove('hd-up');return}
    acc=(d>0)===(acc>0)?acc+d:d;
    if(y<=hd.offsetHeight+10||acc<-6)hd.classList.remove('hd-up');
    else if(acc>12)hd.classList.add('hd-up');
  },{passive:true});
  var mb=document.querySelector('.menu-btn');if(mb)mb.addEventListener('click',function(){hd.classList.remove('hd-up')});
})();

/* reseñas en celu: puntos + «n / total» del carrusel horizontal (<800px) */
(function(){
var mq=matchMedia('(max-width:799px)');
[].slice.call(document.querySelectorAll('.rgrid')).forEach(function(g){
  var its=[].slice.call(g.querySelectorAll('.rg-item')),n=its.length;if(n<2)return;
  var dots=document.createElement('div');dots.className='rg-dots';dots.setAttribute('role','group');
  dots.setAttribute('aria-label','Elegir reseña');
  var cnt=document.createElement('p');cnt.className='rg-count';cnt.setAttribute('aria-live','polite');
  var bs=its.map(function(it,i){
    var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Reseña '+(i+1)+' de '+n);
    b.addEventListener('click',function(){g.scrollTo({left:it.offsetLeft-g.offsetLeft,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
    dots.appendChild(b);return b});
  g.insertAdjacentElement('afterend',cnt);g.insertAdjacentElement('afterend',dots);
  var cur=-1;
  function upd(){
    if(!mq.matches)return;
    var i=Math.max(0,Math.min(n-1,Math.round(g.scrollLeft/(g.clientWidth||1))));
    if(g.scrollLeft+g.clientWidth>=g.scrollWidth-2)i=n-1;
    if(i===cur)return;cur=i;
    bs.forEach(function(b,k){if(k===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    cnt.textContent=(i+1)+' / '+n;
  }
  g.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});
  addEventListener('resize',function(){cur=-1;upd()});
  upd();
});
})();
