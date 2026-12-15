(function(){
  var html=document.documentElement, store={g:function(k){try{return localStorage.getItem(k)}catch(e){return null}},s:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||store.g('motion')==='off';
  if(reduced) html.classList.add('reduced');
  var t=document.querySelector('.toggle');
  if(t){var sync=function(){var off=html.classList.contains('reduced');t.textContent=off?'Motion off':'Pause motion';t.setAttribute('aria-pressed',off?'true':'false')};sync();
    t.addEventListener('click',function(){var off=!html.classList.contains('reduced');html.classList.toggle('reduced',off);store.s('motion',off?'off':'on');sync();apply(true)});}

  /* split words */
  document.querySelectorAll('[data-split]').forEach(function(el){
    var parts=el.innerHTML.split(/(\s+)/);
    el.innerHTML=parts.map(function(p){return /^\s+$/.test(p)?p:'<span class="w">'+p+'</span>'}).join('');
  });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');
      e.target.querySelectorAll('.w').forEach(function(w,i){w.style.transitionDelay=(i*55)+'ms'});io.unobserve(e.target)}})},{threshold:.2});
    document.querySelectorAll('[data-split]').forEach(function(n){io.observe(n)});
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io2.unobserve(e.target)}})},{threshold:.35});
    document.querySelectorAll('.panel').forEach(function(n){io2.observe(n)});
    setTimeout(function(){document.querySelectorAll('[data-split]').forEach(function(n){n.classList.add('in')})},3500);
  } else document.querySelectorAll('[data-split]').forEach(function(n){n.classList.add('in')});

  /* cursor */
  var cur=document.querySelector('.cur');
  if(cur&&matchMedia('(hover:hover)').matches){
    var cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy;
    addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY});
    (function loop(){cx+=(tx-cx)*.18;cy+=(ty-cy)*.18;cur.style.transform='translate('+cx+'px,'+cy+'px) translate(-50%,-50%)';requestAnimationFrame(loop)})();
    document.querySelectorAll('[data-cursor],a').forEach(function(el){
      var label=el.getAttribute('data-cursor')||'';
      el.addEventListener('pointerenter',function(){cur.classList.add('on');cur.querySelector('span').textContent=label});
      el.addEventListener('pointerleave',function(){cur.classList.remove('on')});
    });
  }

  /* scroll engine */
  var marqs=[].slice.call(document.querySelectorAll('.marq__t'));
  var pins=[].slice.call(document.querySelectorAll('[data-pin]')).map(function(sec){
    var stick=sec.querySelector('.pin__stick'), track=sec.querySelector('.pin__track'), bar=sec.querySelector('.pin__bar i');
    var w=track.scrollWidth-innerWidth; sec.style.height=(100+ (w/innerHeight)*100)+'vh';
    return {sec:sec,stick:stick,track:track,bar:bar,dist:Math.max(0,w)};
  });
  var scales=[].slice.call(document.querySelectorAll('[data-scale]'));
  var figs=[].slice.call(document.querySelectorAll('[data-fig]'));
  var bg=document.querySelector('.hero__bg img');
  function apply(force){
    var y=scrollY, vh=innerHeight, off=html.classList.contains('reduced')?0:1;
    marqs.forEach(function(m,i){m.style.transform='translate3d('+(-y*(i?0.18:0.34)*off)+'px,0,0)'});
    pins.forEach(function(p){
      var top=p.sec.offsetTop, h=p.sec.offsetHeight-vh;
      var pr=Math.min(1,Math.max(0,(y-top)/Math.max(1,h)));
      p.track.style.transform='translate3d('+(-pr*p.dist*off)+'px,0,0)';
      if(p.bar) p.bar.style.width=(pr*100)+'%';
    });
    scales.forEach(function(s){
      var r=s.getBoundingClientRect(), pr=1-Math.min(1,Math.max(0,(r.top+r.height*.5)/vh));
      s.style.transform='scale('+(1+pr*0.14*off)+') translateY('+(-pr*14*off)+'px)';
    });
    figs.forEach(function(f){
      var r=f.getBoundingClientRect(), pr=1-Math.min(1,Math.max(0,(vh-r.top)/(vh*0.9)));
      f.style.transform='translateY('+((1-pr)*40*off)+'px)'; f.style.opacity=html.classList.contains('reduced')?1:(0.25+pr*0.75);
    });
    if(bg) bg.style.transform='scale('+(1.06+y*0.0006*off)+') translateY('+(y*0.06*off)+'px)';
  }
  var raf=false;
  addEventListener('scroll',function(){if(!raf){raf=true;requestAnimationFrame(function(){apply();raf=false})}},{passive:true});
  addEventListener('resize',function(){apply(true)});
  apply(true);
  document.querySelectorAll('[data-year]').forEach(function(n){n.textContent=new Date().getFullYear()});
})();
