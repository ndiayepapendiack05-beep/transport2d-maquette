(function () {
  var d = document, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu mobile
  var nav = d.querySelector('.nav'), burger = d.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });

  // formulaires (maquette : rien n'est envoyé)
  d.querySelectorAll('form.form').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); f.classList.add('sent'); });
  });

  // services : le panneau survolé s'élargit (au toucher, 1er appui = ouvrir, 2e = suivre le lien)
  d.querySelectorAll('.s3-row').forEach(function (row) {
    var ps = row.querySelectorAll('.s3-p');
    var touch = window.matchMedia('(hover: none)'), wide = window.matchMedia('(min-width: 901px)');
    function show(i) { ps.forEach(function (p, k) { p.classList.toggle('on', k === i); }); }
    ps.forEach(function (p, i) {
      p.addEventListener('mouseenter', function () { show(i); });
      p.addEventListener('focus', function () { show(i); });
      p.addEventListener('click', function (e) {
        if (touch.matches && wide.matches && !p.classList.contains('on')) { e.preventDefault(); show(i); }
      });
    });
  });

  // services : la photo suit le métier survolé
  d.querySelectorAll('.s2').forEach(function (box) {
    var links = box.querySelectorAll('.s2-list a'), figs = box.querySelectorAll('.s2-vis figure');
    function show(i) {
      links.forEach(function (l, k) { l.classList.toggle('on', k === i); });
      figs.forEach(function (f, k) { f.classList.toggle('on', k === i); });
    }
    links.forEach(function (l, i) {
      l.addEventListener('mouseenter', function () { show(i); });
      l.addEventListener('focus', function () { show(i); });
    });
  });

  // compteurs
  function count(el, delay) {
    var to = parseFloat(el.getAttribute('data-count')), t0 = null, dur = 1900;
    if (reduce) { el.textContent = to.toLocaleString('fr-FR'); return; }
    if (el._raf) cancelAnimationFrame(el._raf);
    el.textContent = '0';
    function step(t) {
      if (!t0) t0 = t + (delay || 0);
      var p = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e).toLocaleString('fr-FR');
      if (p < 1) el._raf = requestAnimationFrame(step);
    }
    el._raf = requestAnimationFrame(step);
  }

  if (!('IntersectionObserver' in window)) {
    d.querySelectorAll('[data-r]').forEach(function (el) { el.classList.add('in'); });
    d.querySelectorAll('[data-replay]').forEach(function (el) { el.classList.add('go'); });
    return;
  }

  // apparition (une seule fois)
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('in');
      if (!el.hasAttribute('data-replay')) el.querySelectorAll('[data-count]').forEach(function (c) { count(c); });
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  d.querySelectorAll('[data-r]').forEach(function (el) {
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    if (sib > 0 && sib < 6) el.style.transitionDelay = (sib * 70) + 'ms';
    io.observe(el);
  });

  // blocs chiffrés : rejoués à chaque passage
  var rp = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var el = en.target;
      if (en.isIntersecting) {
        if (el.classList.contains('go')) return;
        void el.offsetWidth;
        el.classList.add('go');
        el.querySelectorAll('[data-count]').forEach(function (c, i) { count(c, 250 + i * 120); });
      } else if (en.intersectionRatio === 0) {
        el.classList.remove('go');
      }
    });
  }, { threshold: [0, 0.35] });
  d.querySelectorAll('[data-replay]').forEach(function (el) { rp.observe(el); });
})();

/* Vision : le camion avance sur la route au rythme du défilement, les bornes s'allument */
(function () {
  var t = document.querySelector('.vtrack');
  if (!t) return;
  var lis = [].slice.call(t.querySelectorAll('.vsteps li'));
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tick = false;
  function upd() {
    tick = false;
    var r = t.getBoundingClientRect(), vh = window.innerHeight;
    var p = still ? 1 : Math.min(1, Math.max(0, (vh * 0.75 - r.top) / (r.height + vh * 0.15)));
    t.style.setProperty('--p', p.toFixed(3));
    lis.forEach(function (li) { li.classList.toggle('on', p >= parseFloat(li.getAttribute('data-at')) - 0.02); });
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  window.addEventListener('resize', upd);
  upd();
})();

/* Partenaires : inclinaison 3D + lumière qui suit le curseur */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('tilting');
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      el.style.setProperty('--ry', ((x - 0.5) * 9).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((0.5 - y) * 9).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', function () {
      el.classList.remove('tilting');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });
})();

/* Équipe : les métiers s'allument à tour de rôle (pause au survol) + photo en léger parallaxe */
(function () {
  var box = document.querySelector('.eq-roles');
  if (!box) return;
  var lis = [].slice.call(box.querySelectorAll('li')), i = 0, timer = null, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CYC = 3600;
  box.style.setProperty('--cyc', CYC + 'ms');
  function show(k) {
    i = k;
    lis.forEach(function (li, n) {
      if (n === k) { li.classList.remove('on'); void li.offsetWidth; li.classList.add('on'); }
      else li.classList.remove('on');
    });
  }
  function start() { if (still || timer) return; box.classList.add('auto'); show(i); timer = setInterval(function () { show((i + 1) % lis.length); }, CYC); }
  function stop() { clearInterval(timer); timer = null; box.classList.remove('auto'); }
  lis.forEach(function (li, n) {
    li.addEventListener('mouseenter', function () { stop(); show(n); });
  });
  box.addEventListener('mouseleave', start);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }, { threshold: 0.3 }).observe(box);
  }
  var ph = document.querySelector('.eq-ph'), tick = false;
  if (!ph || still) return;
  function upd() {
    tick = false;
    var r = ph.getBoundingClientRect(), vh = window.innerHeight;
    var p = (r.top + r.height / 2 - vh / 2) / vh;
    ph.style.setProperty('--py', (Math.max(-1, Math.min(1, p)) * -28).toFixed(1) + 'px');
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
})();

/* FAQ : la question survolée ou cliquée affiche sa réponse (accordéon sur mobile) */
(function () {
  var box = document.querySelector('.fq');
  if (!box) return;
  var bs = [].slice.call(box.querySelectorAll('.fq-b'));
  var wide = window.matchMedia('(min-width: 901px)'), hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  function show(k, toggle) {
    var b = bs[k], open = !(toggle && b.classList.contains('on'));
    bs.forEach(function (x, n) {
      var on = n === k && open, p = document.getElementById(x.getAttribute('aria-controls'));
      x.classList.toggle('on', on); x.setAttribute('aria-expanded', on ? 'true' : 'false');
      p.classList.toggle('on', on);
    });
  }
  bs.forEach(function (b, k) {
    b.addEventListener('click', function () { show(k, !wide.matches); });
    b.addEventListener('mouseenter', function () { if (wide.matches && hover.matches && !b.classList.contains('on')) show(k); });
  });
  wide.addEventListener && wide.addEventListener('change', function () {
    if (wide.matches && !bs.some(function (b) { return b.classList.contains('on'); })) show(0);
  });
})();
