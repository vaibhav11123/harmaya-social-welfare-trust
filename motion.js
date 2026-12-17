(function(){
  var html=document.documentElement, st={g:function(k){try{return localStorage.getItem(k)}catch(e){return null}},s:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||st.g('motion')==='off';
  if(reduced) html.classList.add('reduced');
  var t=document.querySelector('.toggle');
  if(t){var sync=function(){var off=html.classList.contains('reduced');t.textContent=off?'Motion off':'Pause motion';t.setAttribute('aria-pressed',off?'true':'false')};sync();
    t.addEventListener('click',function(){var off=!html.classList.contains('reduced');html.classList.toggle('reduced',off);st.s('motion',off?'off':'on');sync();measure();apply(true)});}

  /* reveals */
  document.querySelectorAll('[data-split]').forEach(function(el){
    el.innerHTML=el.innerHTML.split(/(\s+)/).map(function(p){return /^\s+$/.test(p)?p:'<span class="w">'+p+'</span>'}).join('');
  });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');
      e.target.querySelectorAll('.w').forEach(function(w,i){w.style.transitionDelay=(i*55)+'ms'});io.unobserve(e.target)}})},{threshold:.2});
    document.querySelectorAll('[data-split]').forEach(function(n){io.observe(n)});
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io2.unobserve(e.target)}})},{threshold:.3});
    document.querySelectorAll('.panel').forEach(function(n){io2.observe(n)});
    setTimeout(function(){document.querySelectorAll('[data-split]').forEach(function(n){n.classList.add('in')})},3500);
  } else document.querySelectorAll('[data-split]').forEach(function(n){n.classList.add('in')});

  /* cursor: single rAF, transform only, skipped until the pointer moves */
  var cur=document.querySelector('.cur'), moved=false;
  if(cur&&matchMedia('(hover:hover)').matches){
    var cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy;
    addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;moved=true},{passive:true});
    (function loop(){
      if(moved){cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;cur.style.transform='translate3d('+cx+'px,'+cy+'px,0) translate(-50%,-50%)';
        if(Math.abs(tx-cx)<.4&&Math.abs(ty-cy)<.4)moved=false;}
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('[data-cursor],a').forEach(function(el){
      var lab=el.getAttribute('data-cursor')||'';
      el.addEventListener('pointerenter',function(){cur.classList.add('on');cur.querySelector('span').textContent=lab});
      el.addEventListener('pointerleave',function(){cur.classList.remove('on')});
    });
  }

  /* cached layout: measured on load + resize only */
  var marqs=[].slice.call(document.querySelectorAll('.marq__t'));
  var rules=[],drifts=[],spins=[];
  var pins=[], scales=[], figs=[];
  function measure(){
    var mobile=innerWidth<=700;
    pins=[].slice.call(document.querySelectorAll('[data-pin]')).map(function(sec){
      var track=sec.querySelector('.pin__track'), bar=sec.querySelector('.pin__bar i');
      if(mobile){sec.style.height='';return {top:sec.offsetTop,h:sec.offsetHeight,dist:0,track:track,bar:bar};}
      var dist=Math.max(0,track.scrollWidth-innerWidth);
      sec.style.height=(100+(dist/innerHeight)*100)+'vh';
      return {top:sec.offsetTop,h:sec.offsetHeight,dist:dist,track:track,bar:bar};
    });
    scales=[].slice.call(document.querySelectorAll('[data-scale]')).map(function(el){
      return {el:el,top:el.getBoundingClientRect().top+scrollY,h:el.offsetHeight};
    });
    figs=[].slice.call(document.querySelectorAll('[data-fig]')).map(function(el){
      var box=el.parentElement; return {el:box,top:box.getBoundingClientRect().top+scrollY};
    });

    rules=[].slice.call(document.querySelectorAll('[data-rule]')).map(function(el){
      var r=el.getBoundingClientRect();return {el:el,top:r.top+scrollY};});
    drifts=[].slice.call(document.querySelectorAll('[data-drift]')).map(function(el){
      var r=el.getBoundingClientRect();return {el:el,top:r.top+scrollY,h:el.offsetHeight,d:parseFloat(el.getAttribute('data-drift'))||0.1};});
    spins=[].slice.call(document.querySelectorAll('[data-spin]')).map(function(el){
      var r=el.getBoundingClientRect();return {el:el,top:r.top+scrollY,h:el.offsetHeight,a:parseFloat(el.getAttribute('data-spin'))||6};});
  }
  function apply(force){
    var vh=innerHeight, y=scrollY, off=html.classList.contains('reduced')?0:1;
    for(var i=0;i<marqs.length;i++){marqs[i].style.transform='translate3d('+(-y*(i?0.18:0.34)*off)+'px,0,0)';}
    for(var j=0;j<pins.length;j++){var p=pins[j], pr=Math.min(1,Math.max(0,(y-p.top)/Math.max(1,p.h-vh)));
      if(p.dist>0)p.track.style.transform='translate3d('+(-pr*p.dist*off)+'px,0,0)'; if(p.bar)p.bar.style.width=(pr*100)+'%';}
    for(var k=0;k<scales.length;k++){var s=scales[k], r=1-Math.min(1,Math.max(0,(s.top-y+s.h*.5-vh)/vh));
      s.el.style.transform='scale('+(1+r*0.12*off)+')';}
    for(var m=0;m<figs.length;m++){var f=figs[m], pr2=1-Math.min(1,Math.max(0,(vh-(f.top-y))/(vh*0.9)));
      f.el.style.transform='translate3d(0,'+((1-pr2)*40*off)+'px,0)';
      f.el.style.opacity=html.classList.contains('reduced')?1:(0.25+pr2*0.75);}

    for(var q1=0;q1<rules.length;q1++){var ru=rules[q1];
      if(html.classList.contains('reduced')){ru.el.style.transform='none';continue;}
      var pq=Math.min(1,Math.max(0,(vh-(ru.top-y))/(vh*0.55)));
      ru.el.style.transform='scaleX('+(0.06+pq*0.94).toFixed(3)+')';}
    for(var q2=0;q2<drifts.length;q2++){var dr=drifts[q2], pd=(y+vh-dr.top)/(vh+dr.h);
      dr.el.style.transform='translate3d(0,'+((0.5-pd)*dr.d*240*off).toFixed(2)+'px,0)';}
    for(var q3=0;q3<spins.length;q3++){var sp=spins[q3], ps=(y+vh-sp.top)/(vh+sp.h);
      sp.el.style.transform='rotate('+((0.5-ps)*sp.a*off).toFixed(2)+'deg)';}
  }
  var raf=false;
  addEventListener('scroll',function(){if(!raf){raf=true;requestAnimationFrame(function(){apply();raf=false})}},{passive:true});
  var rt=null;
  addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){measure();apply(true)},150)});
  measure(); apply(true);
  addEventListener('load',function(){measure();apply(true)});
  document.querySelectorAll('[data-year]').forEach(function(n){n.textContent=new Date().getFullYear()});
})();
