(function(){
  var html=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  html.classList.add('js');
  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  if(reduced||store.get('motion')==='off') html.classList.add('reduced');

  /* motion toggle */
  var t=document.querySelector('.mtoggle');
  if(t){
    var sync=function(){var off=html.classList.contains('reduced');t.setAttribute('aria-pressed',off?'true':'false');t.querySelector('span').textContent=off?'Motion off':'Pause motion';};
    sync();
    t.addEventListener('click',function(){
      var off=!html.classList.contains('reduced');
      html.classList.toggle('reduced',off);store.set('motion',off?'off':'on');sync();
      if(!off) document.querySelectorAll('.rv,.mask').forEach(function(n){n.classList.add('in')});
    });
  }

  /* entrance */
  var intro=document.querySelector('.intro');
  if(intro){
    var n=intro.querySelector('.intro__n'), done=false;
    var target=parseInt(intro.dataset.n||'0',10);
    if(intro.dataset.since){var s0=new Date(intro.dataset.since+'T00:00:00'), now=new Date(); target=Math.max(0,Math.round((now-s0)/86400000));}
    var fin=function(){if(done)return;done=true;intro.classList.add('done');setTimeout(function(){intro.remove()},1000)};
    if(html.classList.contains('reduced')||!n){fin();}
    else{
      var t0=performance.now(),dur=1500;
      var step=function(now){
        var p=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-p,3);
        n.textContent=Math.round(target*e).toLocaleString('en-IN');
        if(p<1) requestAnimationFrame(step); else setTimeout(fin,420);
      };
      requestAnimationFrame(step);
      setTimeout(fin,3000);
      intro.addEventListener('click',fin);
      addEventListener('keydown',function(e){if(e.key==='Escape')fin()});
    }
  }

  /* nav */
  var nav=document.querySelector('.nav'), hero=document.querySelector('.hero');
  var onScroll=function(){
    var y=scrollY, lim=hero?Math.max(120,hero.offsetHeight-90):120;
    if(nav) nav.classList.toggle('solid',y>lim);
  };
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* reveals */
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
  },{rootMargin:'0px 0px -12% 0px',threshold:.12}):null;
  var watch=function(){
    document.querySelectorAll('.rv,.mask,.band__pic,.figs,.map').forEach(function(n){
      if(n.classList.contains('in'))return;
      if(io) io.observe(n); else n.classList.add('in');
    });
  };
  watch();
  setTimeout(function(){document.querySelectorAll('.rv,.mask,.band__pic').forEach(function(n){n.classList.add('in')})},4000);

  /* counters */
  var figs=document.querySelectorAll('[data-count]');
  var runCount=function(el){
    var target=parseFloat(el.dataset.count), pre=el.dataset.pre||'', suf=el.dataset.suf||'', t0=performance.now(), dur=1400;
    if(html.classList.contains('reduced')){el.textContent=pre+target.toLocaleString('en-IN')+suf;return}
    var step=function(now){
      var p=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-p,3);
      el.textContent=pre+Math.round(target*e).toLocaleString('en-IN')+suf;
      if(p<1)requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if(figs.length){
    if('IntersectionObserver' in window){
      var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){runCount(e.target);io2.unobserve(e.target)}})},{threshold:.5});
      figs.forEach(function(f){io2.observe(f)});
    } else figs.forEach(runCount);
    setTimeout(function(){figs.forEach(function(f){if(!f.textContent||f.textContent==='0')runCount(f)})},4200);
  }

  /* scatter parallax */
  var sc=document.querySelector('.scatter');
  if(sc && !html.classList.contains('reduced')){
    var items=[].slice.call(sc.querySelectorAll('figure')).map(function(f,i){
      return {el:f,d:parseFloat(f.dataset.d||'0.08'),x:(Math.random()-.5)*10};
    });
    var raf=false;
    var move=function(){
      var y=scrollY;
      items.forEach(function(o){o.el.style.transform='translate3d('+(o.x*.4)+'px,'+(y*o.d*-1)+'px,0)'});
      raf=false;
    };
    addEventListener('scroll',function(){if(!raf){raf=true;requestAnimationFrame(move)}},{passive:true});
    move();
  }

  /* map stops */
  var map=document.querySelector('.map');
  if(map){
    var stops=[].slice.call(map.querySelectorAll('.stop')), frames=[].slice.call(map.querySelectorAll('.map__stage figure')), cap=map.querySelector('.map__cap');
    var pick=function(i){
      stops.forEach(function(s,j){s.toggleAttribute('aria-current',j===i);s.setAttribute('aria-current',j===i?'true':'false')});
      frames.forEach(function(f,j){f.classList.toggle('on',j===i)});
      if(cap&&frames[i]){cap.innerHTML='<p>'+frames[i].dataset.t+'</p><p>'+frames[i].dataset.s+'</p>'}
    };
    stops.forEach(function(s,i){
      ['mouseenter','focus','click'].forEach(function(ev){s.addEventListener(ev,function(){pick(i)})});
      s.setAttribute('tabindex','0');s.setAttribute('role','button');
    });
    pick(0);
  }

  /* year */
  document.querySelectorAll('[data-year]').forEach(function(n){n.textContent=new Date().getFullYear()});
})();
