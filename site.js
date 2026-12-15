/* Hari Maya Social Welfare Trust — small, dependency-free enhancements.
   Everything degrades to a readable static page if this file never runs. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* 1. the register bar settles once the masthead is behind you */
  var bar = document.querySelector('.topbar');
  if (bar) {
    var onScroll = function () {
      bar.classList.toggle('is-stuck', window.scrollY > 60);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* 2. sections arrive as you reach them, once each */
  var reveals = document.querySelectorAll('.reveal');
  if (!hasIO || reduced) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var fired = false;
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { fired = true; e.target.classList.add('is-in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
    /* if the observer never reports anything, show the page rather than hide it */
    window.setTimeout(function () {
      if (!fired) reveals.forEach(function (el) { el.classList.add('is-in'); });
    }, 1800);
  }

  /* 3. figures count up once, from zero, when the row is reached */
  var figs = document.querySelectorAll('[data-count]');
  var runCount = function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target)) return;
    if (reduced) { el.textContent = String(target); return; }
    var start = null, dur = 900;
    var tick = function (t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    };
    requestAnimationFrame(tick);
  };
  if (figs.length) {
    if (!hasIO || reduced) { figs.forEach(runCount); }
    else {
      var fo = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { runCount(e.target); fo.unobserve(e.target); }
        });
      }, { threshold: 0.6 });
      figs.forEach(function (el) { fo.observe(el); });
    }
  }

  /* 4. the record rail fills when the record is on screen */
  var tl = document.querySelector('.tl');
  if (tl) {
    if (!hasIO || reduced) { tl.classList.add('is-in'); }
    else {
      var to = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { tl.classList.add('is-in'); to.disconnect(); }
        });
      }, { threshold: 0.25 });
      to.observe(tl);
      window.setTimeout(function () { tl.classList.add('is-in'); }, 2500);
    }
  }

  /* 5. the decision stepper: one step is live at a time */
  var steps = document.querySelectorAll('.step');
  var fill = document.querySelector('.steps__rail i');
  if (steps.length && hasIO) {
    var setOn = function (i) {
      steps.forEach(function (s, n) { s.classList.toggle('is-on', n <= i); });
      if (fill) fill.style.height = (steps.length > 1 ? (i / (steps.length - 1)) * 100 : 100) + '%';
    };
    if (reduced) { setOn(steps.length - 1); }
    else {
      var so = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) setOn(Number(e.target.getAttribute('data-step')) - 1);
        });
      }, { rootMargin: '-42% 0px -42% 0px' });
      steps.forEach(function (s) { so.observe(s); });
    }
  } else if (steps.length) { setOnAll(); }
  function setOnAll() { steps.forEach(function (s) { s.classList.add('is-on'); }); }

  /* 6. charts draw themselves once */
  var charts = document.querySelectorAll('.chart');
  if (charts.length) {
    if (!hasIO || reduced) { charts.forEach(function (c) { c.classList.add('in'); }); }
    else {
      var co = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); co.unobserve(e.target); } });
      }, { threshold: 0.25 });
      charts.forEach(function (c) { co.observe(c); });
      window.setTimeout(function () { charts.forEach(function (c) { c.classList.add('in'); }); }, 2500);
    }
  }

  /* 7. the certificate opens where it can be read */
  var opener = document.querySelector('[data-lb-open]');
  var dlg = document.getElementById('lb');
  if (opener && dlg && typeof dlg.showModal === 'function') {
    opener.addEventListener('click', function () { dlg.showModal(); });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.hasAttribute('data-lb-close')) dlg.close();
    });
  } else if (opener) {
    opener.addEventListener('click', function () {
      window.open(opener.getAttribute('data-lb-open'), '_blank', 'noopener');
    });
  }
})();
