(function(){
var d=document.querySelector('.mazo');if(!d)return;
var c=[].slice.call(d.querySelectorAll('.copia')),n=c.length,o=c.map(function(_,i){return i}),
rm=matchMedia('(prefers-reduced-motion:reduce)').matches,
num=d.querySelector('.mz-n'),live=d.querySelector('.mz-live'),busy,sx,dx,t0,drag;
function top(){return c[o[0]]}
function paint(){
 o.forEach(function(i,k){var e=c[i];e.style.zIndex=n-k;e.classList.toggle('top',!k);e.setAttribute('aria-hidden',k?'true':'false')});
 var t=c[o[0]],s=t.querySelector('[data-l="'+document.documentElement.lang+'"]');
 num.textContent=(o[0]+1)+' / '+n;
 live.textContent=num.textContent+' '+(s?s.textContent:'');
}
function reset(e){e.style.removeProperty('--dx');e.style.removeProperty('--dr')}
function next(){
 if(busy)return;var t=top();
 if(rm){reset(t);o.push(o.shift());return paint()}
 busy=1;t.style.transition='transform .34s cubic-bezier(.5,0,.8,.5),opacity .3s';
 t.style.setProperty('--dx',(dx<0?-1:1)*innerWidth*.8+'px');t.style.setProperty('--dr',(dx<0?-1:1)*26+'deg');t.style.opacity=0;
 setTimeout(function(){
  t.style.transition='none';reset(t);o.push(o.shift());paint();
  requestAnimationFrame(function(){t.style.transition='opacity .35s';t.style.opacity='';busy=0;
   setTimeout(function(){t.style.transition=''},400)})},340);
}
function prev(){if(busy)return;o.unshift(o.pop());paint()}
d.addEventListener('pointerdown',function(e){
 var t=top();if(busy||!t.contains(e.target))return;
 drag=1;sx=e.clientX;dx=0;t0=e.timeStamp;t.setPointerCapture(e.pointerId);t.classList.add('drag')});
d.addEventListener('pointermove',function(e){
 if(!drag)return;dx=e.clientX-sx;var t=top();
 t.style.setProperty('--dx',dx+'px');t.style.setProperty('--dr',dx/14+'deg')});
function up(e){
 if(!drag)return;drag=0;var t=top(),v=Math.abs(dx)/(e.timeStamp-t0||1);
 t.classList.remove('drag');
 if(e.type!=='pointercancel'&&(Math.abs(dx)>90||(v>.6&&Math.abs(dx)>25)||Math.abs(dx)<6))next();
 else{t.style.removeProperty('--dx');t.style.removeProperty('--dr')}
}
d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up);
d.querySelector('.mz-next').addEventListener('click',function(){dx=-1;next()});
d.addEventListener('keydown',function(e){
 if(e.key==='ArrowRight'){e.preventDefault();dx=-1;next()}
 else if(e.key==='ArrowLeft'){e.preventDefault();prev()}});
document.addEventListener('bmlang',paint);
paint();
var AUTO=3000,tm,vis=!('IntersectionObserver' in window),hov=0,hold=0;
function stop(){clearInterval(tm);tm=0}
function go(){stop();if(rm||!vis||hov||hold||document.hidden)return;tm=setInterval(function(){if(!busy&&!drag){dx=-1;next()}},AUTO)}
d.addEventListener('mouseenter',function(){hov=1;stop()});
d.addEventListener('mouseleave',function(){hov=0;go()});
d.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'){hold=1;stop()}});
function rel(e){if(e.pointerType!=='mouse'){hold=0}go()}
d.addEventListener('pointerup',rel);d.addEventListener('pointercancel',rel);
d.addEventListener('click',function(e){if(e.target.closest('.mz-next'))go()});
d.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft')go()});
document.addEventListener('visibilitychange',go);
if(!rm&&'IntersectionObserver' in window)new IntersectionObserver(function(a){vis=a[0].isIntersecting;go()},{threshold:.35}).observe(d);
else go();
function deal(){d.classList.add('dealt');if(!rm){d.classList.add('dealing');setTimeout(function(){d.classList.remove('dealing')},1300)}}
if(rm||!('IntersectionObserver' in window))deal();
else new IntersectionObserver(function(a,io){if(a[0].isIntersecting){io.disconnect();deal()}},{threshold:.35}).observe(d);
})();
