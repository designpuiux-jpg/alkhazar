(function(){
var d=document, w=window;

/* screenshot mode */
if(/[?&]shot=1/.test(location.search)) d.documentElement.classList.add('noanim');

/* ---------- language ---------- */
function setLang(l,push){
  d.documentElement.lang=l;
  d.documentElement.dir=(l==='ar')?'rtl':'ltr';
  try{localStorage.setItem('akz-lang',l)}catch(e){}
  d.querySelectorAll('[data-ph-ar]').forEach(function(el){el.placeholder=(l==='ar')?el.getAttribute('data-ph-ar'):el.getAttribute('data-ph-en');});
  d.querySelectorAll('option[data-ar]').forEach(function(el){if(!el.getAttribute('data-en'))el.setAttribute('data-en',el.textContent);el.textContent=(l==='ar')?el.getAttribute('data-ar'):el.getAttribute('data-en');});
  if(push){var u=new URL(location);u.searchParams.set('lang',l);history.replaceState(null,'',u);}
}
var lang='en';
try{lang=localStorage.getItem('akz-lang')||'en'}catch(e){}
var qp=new URLSearchParams(location.search).get('lang');
if(qp==='ar'||qp==='en')lang=qp;
setLang(lang,false);
var langBtn=d.getElementById('lang');
if(langBtn)langBtn.addEventListener('click',function(){setLang(d.documentElement.lang==='ar'?'en':'ar',true);});

/* ---------- nav ---------- */
var nav=d.getElementById('nav');
w.addEventListener('scroll',function(){if(nav)nav.classList.toggle('scrolled',w.scrollY>24);},{passive:true});
var burger=d.getElementById('burger'),links=d.getElementById('links');
if(burger&&links){
  function menu(open){burger.classList.toggle('x',open);links.classList.toggle('open',open);burger.setAttribute('aria-expanded',String(open));}
  burger.addEventListener('click',function(){menu(!links.classList.contains('open'));});
  links.addEventListener('click',function(e){if(e.target.closest('a'))menu(false);});
  d.addEventListener('click',function(e){if(!nav.contains(e.target))menu(false);});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&links.classList.contains('open')){menu(false);burger.focus();}});
  w.matchMedia('(max-width:999px)').addEventListener('change',function(e){if(!e.matches)menu(false);});
}

var here=location.pathname.split('/').pop()||'index.html';
d.querySelectorAll('.links a').forEach(function(a){if(a.getAttribute('href')===here)a.classList.add('on');});

/* ---------- reveal ---------- */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
d.querySelectorAll('.rv').forEach(function(el){io.observe(el);});

/* ---------- counters ---------- */
var cio=new IntersectionObserver(function(es){es.forEach(function(e){
  if(!e.isIntersecting)return;cio.unobserve(e.target);
  var el=e.target,target=+el.getAttribute('data-count'),suf=el.getAttribute('data-suffix')||'',t0=null;
  function fmt(n){return n.toLocaleString('en-US').replace(/,/g,',');}
  function step(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/1600,1),ease=1-Math.pow(1-p,3);
    el.innerHTML=fmt(Math.round(target*ease))+suf.replace('+','<span class="plus">+</span>');if(p<1)requestAnimationFrame(step);}
  if(d.documentElement.classList.contains('noanim')){el.innerHTML=fmt(target)+suf.replace('+','<span class="plus">+</span>');}else requestAnimationFrame(step);
});},{threshold:.4});
d.querySelectorAll('[data-count]').forEach(function(el){cio.observe(el);});

/* ---------- horizontal drag scroll ---------- */
d.querySelectorAll('.hscroll,.tl-scroll').forEach(function(el){
  var down=false,sx=0,sl=0,moved=false;
  el.addEventListener('pointerdown',function(e){if(e.pointerType==='touch')return;down=true;moved=false;sx=e.clientX;sl=el.scrollLeft;el.classList.add('dragging');});
  w.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>6)moved=true;el.scrollLeft=sl-dx;});
  function endDrag(){down=false;el.classList.remove('dragging');}
  w.addEventListener('pointerup',endDrag);w.addEventListener('pointercancel',endDrag);
  el.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();}},true);
});

/* ---------- products ---------- */
var grid=d.getElementById('grid');
if(grid&&w.PRODUCTS){
  var tabs=d.querySelectorAll('.tab'),q=d.getElementById('q'),empty=d.getElementById('empty'),
      introBox=d.getElementById('catIntro'),cat='all';
  function slug(c){return c.toLowerCase().replace(/[^a-z0-9]+/g,'-');}
  function render(){
    var term=(q?q.value:'').trim().toLowerCase(),out='',n=0;
    w.PRODUCTS.forEach(function(p,i){
      if(cat!=='all'&&p.cat!==cat)return;
      var hay=(p.en+' '+(p.ar||'')+' '+(p.local||'')+' '+(p.sci||'')+' '+(p.sub||'')).toLowerCase();
      if(term&&hay.indexOf(term)===-1)return;
      n++;
      var tags='';
      if(p.origin)tags+='<span class="org">'+p.origin+'</span>';
      if(p.size)tags+='<span>'+p.size+'</span>';
      if(p.sub)tags+='<span>'+p.sub+'</span>';
      out+='<article class="pc"><div class="pimg"><img loading="lazy" src="img/'+p.img+'" style="object-position:'+p.pos+';--z:'+p.z+';transform-origin:'+p.pos+'" alt=""></div><span class="pn">'+String(i+1).padStart(2,'0')+'</span>'
        +'<h3><span class="en">'+p.en+'</span><span class="ar">'+(p.ar||p.en)+'</span></h3>'
        +(p.local?'<span class="pl">'+p.local+'</span>':'')
        +(p.sci?'<span class="ps">'+p.sci+'</span>':'')
        +(tags?'<div class="pt">'+tags+'</div>':'')
        +'<a class="pq" href="contact.html?product='+encodeURIComponent(p.en)+'#quote"><span class="en">Request this product</span><span class="ar">اطلب هذا المنتج</span> &rarr;</a></article>';
    });
    grid.innerHTML=out;
    empty.style.display=n?'none':'block';
    d.querySelectorAll('.cat-intro').forEach(function(ci){ci.classList.toggle('show',ci.getAttribute('data-cat')===cat);});
    if(introBox)introBox.style.display=(cat==='all')?'none':'block';
  }
  function select(c){cat=c;tabs.forEach(function(t){t.classList.toggle('on',t.getAttribute('data-cat')===c);});render();}
  tabs.forEach(function(t){t.addEventListener('click',function(){select(t.getAttribute('data-cat'));});});
  if(q)q.addEventListener('input',render);
  var h=decodeURIComponent(location.hash.replace('#',''));
  if(h){var hit=null;tabs.forEach(function(t){if(slug(t.getAttribute('data-cat'))===h)hit=t.getAttribute('data-cat');});if(hit)select(hit);else render();}
  else render();
}

/* ---------- contact form ---------- */
var form=d.getElementById('form');
if(form){
  var prod=new URLSearchParams(location.search).get('product');
  if(prod){var tp=d.getElementById('topic');if(tp){for(var oi=0;oi<tp.options.length;oi++){if(tp.options[oi].value===prod){tp.selectedIndex=oi;break;}}}}
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var ok=d.getElementById('ok');if(ok)ok.classList.add('show');
    form.querySelector('button[type=submit]').disabled=true;
  });
}

/* ---------- lightbox ---------- */
var lbx=d.getElementById('lbx');
if(lbx){
  d.querySelectorAll('.zoom img').forEach(function(im){im.addEventListener('click',function(){lbx.querySelector('img').src=im.src;lbx.classList.add('open');});});
  lbx.addEventListener('click',function(){lbx.classList.remove('open');});
}
})();
// category hover preview (v1 mechanic)
(function(){
var pv=document.getElementById('catPreview');
if(pv){var pi=pv.querySelector('img');document.querySelectorAll('.cat-row').forEach(function(r){
  r.addEventListener('mouseenter',function(){pi.src=r.dataset.img;pv.classList.add('show')});
  r.addEventListener('mouseleave',function(){pv.classList.remove('show')});
  r.addEventListener('mousemove',function(e){pv.style.left=e.clientX+'px';pv.style.top=e.clientY+'px'})})}
})();

// fish bubbles: subtle rising bubbles on dark/blue sections
(function(){
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var d=document;
d.querySelectorAll('.hx,.worlds4,.cta6,.footer').forEach(function(sec){
  var n=window.innerWidth<700?9:18, box=d.createElement('div');
  box.className='bubbles';box.setAttribute('aria-hidden','true');
  for(var i=0;i<n;i++){
    var b=d.createElement('i'),s=6+Math.random()*26;
    b.style.cssText='left:'+(Math.random()*100)+'%;width:'+s+'px;height:'+s+'px;animation-duration:'+(9+Math.random()*12)+'s;animation-delay:-'+(Math.random()*20)+'s;--sx:'+((Math.random()*60-30))+'px;opacity:'+(.18+Math.random()*.3);
    box.appendChild(b);
  }
  sec.insertBefore(box,sec.firstChild);
});
})();

(function(){var h=document.querySelector('.hero12');if(!h||matchMedia('(hover:none)').matches)return;
var a=h.querySelectorAll('.arch');h.addEventListener('mousemove',function(e){var r=h.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
a.forEach(function(el,i){var k=(i+1)*9;el.style.setProperty('--mx',(x*k)+'px');el.style.setProperty('--my',(y*k)+'px')})})})();

(function(){var sw=document.getElementById('hswitch');if(!sw)return;
function set(n){document.body.classList.remove('h1','h2','h3');document.body.classList.add('h'+n);sw.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.h==n)});
try{localStorage.setItem('hero',n)}catch(e){}var u=new URL(location.href);u.searchParams.set('hero',n);history.replaceState(null,'',u)}
var m=/[?&]hero=([123])/.exec(location.search),n=m?m[1]:'1';set(n);
sw.addEventListener('click',function(e){var b=e.target.closest('button');if(b)set(b.dataset.h)});
var pn=document.querySelectorAll('.hx1 .pn'),cur=0,auto=setInterval(function(){cur=(cur+1)%pn.length;act(cur)},3600);
function act(i){pn.forEach(function(p,k){p.classList.toggle('on',k==i)})}
pn.forEach(function(p,i){p.addEventListener('mouseenter',function(){clearInterval(auto);cur=i;act(i)});p.addEventListener('click',function(){clearInterval(auto);cur=i;act(i)})});
})();

(function(){var L=document.querySelectorAll('.loc9[data-pin]');if(!L.length)return;
function on(k,v){document.querySelectorAll('.pl9[data-pin="'+k+'"]').forEach(function(e){e.classList.toggle('on',v)});document.querySelectorAll('.loc9[data-pin="'+k+'"]').forEach(function(e){e.classList.toggle('on',v)})}
L.forEach(function(l){var k=l.getAttribute('data-pin');l.addEventListener('mouseenter',function(){on(k,true)});l.addEventListener('mouseleave',function(){on(k,false)})});
document.querySelectorAll('.pl9[data-pin]').forEach(function(p){var k=p.getAttribute('data-pin');p.addEventListener('mouseenter',function(){on(k,true)});p.addEventListener('mouseleave',function(){on(k,false)})});
})();

(function(){var c=document.getElementById('cmp');if(!c)return;var r=c.querySelector('input');
function s(){c.style.setProperty('--split',r.value+'%')}
r.addEventListener('input',s);r.addEventListener('change',s);s();})();

/* v39 heroS interaction */
(function(){var h=document.getElementById('heroS');if(!h)return;
h.addEventListener('mousemove',function(e){var r=h.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
h.style.setProperty('--mx',x*100+'%');h.style.setProperty('--my',y*100+'%');
var g=document.getElementById('hsRing');g.style.setProperty('--rx',(0.5-x)*50+'px');g.style.setProperty('--ry',(0.5-y)*34+'px');});
h.addEventListener('click',function(e){if(e.target.closest('a,button'))return;var r=h.getBoundingClientRect(),d=document.createElement('i');d.className='hs-ripple';d.style.left=(e.clientX-r.left)+'px';d.style.top=(e.clientY-r.top)+'px';h.appendChild(d);setTimeout(function(){d.remove()},1400);});
})();

/* v80: centered eyebrows get the wavy line on both sides */
(function(){function f(){document.querySelectorAll('.kick').forEach(function(k){var cs=getComputedStyle(k),p=getComputedStyle(k.parentElement);if(cs.display==='none')return;if(cs.justifyContent==='center'||p.textAlign==='center'||cs.textAlign==='center'&&cs.display==='flex')k.classList.add('kc');});}
if(document.readyState!=='loading')f();else document.addEventListener('DOMContentLoaded',f);window.addEventListener('load',f);})();

/* v83: brand-styled dropdowns for form selects */
(function(){
function build(sel){
  if(sel.dataset.cs)return;sel.dataset.cs='1';
  var wrap=document.createElement('div');wrap.className='cs';
  var btn=document.createElement('button');btn.type='button';btn.className='cs-btn';btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');
  var list=document.createElement('ul');list.className='cs-list';list.setAttribute('role','listbox');list.hidden=true;
  sel.parentNode.insertBefore(wrap,sel);wrap.appendChild(sel);wrap.appendChild(btn);wrap.appendChild(list);
  sel.classList.add('cs-native');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
  var items=[],active=-1;
  function label(){var o=sel.options[sel.selectedIndex];btn.textContent=o?o.textContent:'';btn.classList.toggle('cs-ph',!sel.value);}
  function fill(){
    list.innerHTML='';items=[];
    var kids=sel.children;
    function add(o){var li=document.createElement('li');li.className='cs-opt';li.setAttribute('role','option');li.textContent=o.textContent;li.dataset.i=o.index;if(o.index===sel.selectedIndex){li.classList.add('on');li.setAttribute('aria-selected','true');}li.addEventListener('mousedown',function(e){e.preventDefault();pick(o.index);});list.appendChild(li);items.push(li);}
    for(var i=0;i<kids.length;i++){var k=kids[i];
      if(k.tagName==='OPTGROUP'){var g=document.createElement('li');g.className='cs-grp';g.textContent=k.label;g.setAttribute('role','presentation');list.appendChild(g);for(var j=0;j<k.children.length;j++)add(k.children[j]);}
      else add(k);}
  }
  function open(){fill();list.hidden=false;wrap.classList.add('open');btn.setAttribute('aria-expanded','true');var on=list.querySelector('.on');active=items.indexOf(on);if(on)list.scrollTop=Math.max(0,on.offsetTop-70);}
  function close(){list.hidden=true;wrap.classList.remove('open');btn.setAttribute('aria-expanded','false');}
  function pick(i){sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}));label();close();btn.focus();}
  function mark(n){if(!items.length)return;active=Math.max(0,Math.min(items.length-1,n));items.forEach(function(li){li.classList.remove('hl');});var li=items[active];li.classList.add('hl');if(li.offsetTop<list.scrollTop)list.scrollTop=li.offsetTop-40;else if(li.offsetTop+li.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=li.offsetTop+li.offsetHeight-list.clientHeight+10;}
  btn.addEventListener('click',function(){if(list.hidden)open();else close();});
  btn.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(list.hidden){open();}mark(active+(e.key==='ArrowDown'?1:-1));}
    else if((e.key==='Enter'||e.key===' ')&&!list.hidden){e.preventDefault();if(active>=0)pick(+items[active].dataset.i);else close();}
    else if(e.key==='Escape'){close();}
  });
  document.addEventListener('click',function(e){if(!wrap.contains(e.target))close();});
  sel.addEventListener('change',label);
  new MutationObserver(label).observe(sel,{childList:true,subtree:true,characterData:true});
  var form=sel.form;if(form)form.addEventListener('reset',function(){setTimeout(label,0);});
  label();setTimeout(label,300);window.addEventListener('load',label);
}
function init(){document.querySelectorAll('.form select').forEach(build);}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
})();
