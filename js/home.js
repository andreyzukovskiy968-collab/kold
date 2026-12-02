/* ==========================================================================
   KØLD — home page: hero looks slider, manifest, pinned field test,
   inventory with animated filters, marquee, horizontal lookbook, finale.
   ========================================================================== */
(function () {
  'use strict';

  var K = window.KOLD;
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var Flip = window.Flip;
  var anim = !!gsap && !!ST && !K.reduced;
  var mm = anim ? gsap.matchMedia() : null;
  var e = K.esc;

  // Fresh visits and reloads start at the hero; Back/Forward returns the reader to their place.
  // The browser can't restore it reliably (pins add height after load), so we keep it ourselves.
  var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  var SCROLL_KEY = 'kold.scroll:' + location.pathname + location.search;
  var restoreY = null;
  if (nav.type === 'back_forward') {
    try { restoreY = Number(sessionStorage.getItem(SCROLL_KEY)) || null; } catch (err) { /* ignore */ }
  }
  window.addEventListener('pagehide', function () {
    try { sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY))); } catch (err) { /* ignore */ }
  });
  var startAtTop = !location.hash && restoreY === null;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (startAtTop) window.scrollTo(0, 0);

  K.$$('[data-barcode]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', K.barcode(el.getAttribute('data-barcode'))); });
  K.$$('.deca').forEach(function (el) { if (!el.querySelector('.deca-ring')) el.insertAdjacentHTML('beforeend', K.deca()); });

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* ── Hero: seven looks ───────────────────────────────────────────────── */
  var LOOKS = ['aurora', 'void', 'night-ops', 'whiteout', 'icefield', 'polar', 'drift'].map(K.getProduct).filter(Boolean);
  var frame = K.$('[data-hero-frame]');
  var cur = -1;
  var sel = { size: null, color: null };
  var SLIDE_SECONDS = 6.5;
  var progressTween = null;
  var heroVisible = true;

  K.$('[data-hero-total]').textContent = pad(LOOKS.length);

  function defaultSize(p) { return p.sizes.indexOf('M') > -1 ? 'M' : p.sizes[Math.min(1, p.sizes.length - 1)]; }

  function renderOptions(p) {
    sel.size = p.sizes.indexOf(sel.size) > -1 ? sel.size : defaultSize(p);
    sel.color = p.colors[0].name;
    K.$('[data-hero-sizes]').innerHTML = p.sizes.map(function (s) {
      var on = s === sel.size;
      return '<button type="button" class="opt' + (on ? ' is-on' : '') + '" data-size-opt="' + e(s) + '" aria-pressed="' + on + '">' + e(s) + '</button>';
    }).join('');
    K.$('[data-hero-colors]').innerHTML = p.colors.map(function (c, i) {
      return '<button type="button" class="opt' + (i === 0 ? ' is-on' : '') + '" data-color-opt="' + e(c.name) + '" aria-pressed="' + (i === 0) + '"><i class="opt-dot" style="--c:' + e(c.hex) + '"></i>' + e(c.name) + '</button>';
    }).join('');
  }

  function renderThumbs() {
    var html = '';
    for (var k = 1; k <= 2; k++) {
      var idx = (cur + k) % LOOKS.length;
      var p = LOOKS[idx];
      html += '<button type="button" class="thumb" data-go="' + idx + '" data-cursor="Look ' + pad(idx + 1) + '" aria-label="Show look ' + (idx + 1) + ': ' + e(p.name) + '">' +
        '<span class="ph"><img src="' + K.img(p.images[1] || p.images[0], 420) + '" alt="" loading="lazy"></span>' +
        '<span class="thumb-num mono">' + pad(idx + 1) + '</span></button>';
    }
    K.$('[data-hero-thumbs]').innerHTML = html;
  }

  function setMeta(p) {
    K.$('[data-hero-price]').textContent = K.formatPrice(p.price);
    K.$('[data-hero-name]').textContent = p.name;
    K.$('[data-hero-tagline]').textContent = p.tag;
    K.$('[data-hero-link]').href = 'product.html?id=' + encodeURIComponent(p.id);
    K.$('[data-hero-index]').textContent = pad(cur + 1);
    K.$('[data-hero-add]').setAttribute('aria-label', 'Add ' + p.name + ' to cart');
  }

  function preload(idx) {
    var p = LOOKS[idx % LOOKS.length];
    var img = new Image();
    img.src = K.img(p.images[0], 1400);
  }

  function show(idx) {
    if (idx === cur) return;
    var p = LOOKS[idx];
    var prev = frame.lastElementChild;
    frame.insertAdjacentHTML('beforeend', '<div class="hero-slide ph"><img src="' + K.img(p.images[0], 1400) + '" alt="' + e(p.name + ', ' + p.tag) + '"></div>');
    var slide = frame.lastElementChild;
    var first = cur === -1;
    cur = idx;
    if (anim && !first) {
      gsap.fromTo(slide, { clipPath: 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'expo.inOut',
        onComplete: function () { while (frame.children.length > 1) frame.removeChild(frame.firstElementChild); },
      });
      gsap.fromTo(slide.querySelector('img'), { scale: 1.28 }, { scale: 1, duration: 1.7, ease: 'expo.out' });
      if (prev) gsap.to(prev.querySelector('img'), { scale: 1.1, yPercent: -8, duration: 1.25, ease: 'expo.inOut' });
      gsap.fromTo('[data-hero-name], [data-hero-tagline], [data-hero-price]', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.25 });
    } else if (prev) {
      prev.remove();
    }
    renderOptions(p);
    renderThumbs();
    setMeta(p);
    preload(idx + 1);
    restartProgress();
  }

  function restartProgress() {
    var bar = K.$('[data-hero-progress]');
    if (!anim) return;
    if (progressTween) progressTween.kill();
    progressTween = gsap.fromTo(bar, { scaleX: 0 }, {
      scaleX: 1, duration: SLIDE_SECONDS, ease: 'none',
      onComplete: function () { show((cur + 1) % LOOKS.length); },
    });
    if (!heroVisible || document.hidden) progressTween.pause();
  }

  show(0);
  if (progressTween) progressTween.pause(); // starts after the intro

  frame.addEventListener('click', function () { show((cur + 1) % LOOKS.length); });
  K.$('.hero').addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-go],[data-size-opt],[data-color-opt],[data-hero-add]');
    if (!t) return;
    if (t.hasAttribute('data-go')) show(Number(t.getAttribute('data-go')));
    if (t.hasAttribute('data-size-opt')) {
      sel.size = t.getAttribute('data-size-opt');
      K.$$('[data-size-opt]').forEach(function (b) { var on = b === t; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    }
    if (t.hasAttribute('data-color-opt')) {
      sel.color = t.getAttribute('data-color-opt');
      K.$$('[data-color-opt]').forEach(function (b) { var on = b === t; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    }
    if (t.hasAttribute('data-hero-add')) {
      K.addToCart(LOOKS[cur].id, sel.size, sel.color);
      if (anim) gsap.fromTo(t.querySelector('.deca-ring'), { rotate: 0 }, { rotate: 144, duration: 1.2, ease: 'expo.out' });
    }
  });
  document.addEventListener('visibilitychange', function () {
    if (!progressTween) return;
    if (document.hidden) progressTween.pause(); else if (heroVisible) progressTween.resume();
  });

  /* ── Inventory ───────────────────────────────────────────────────────── */
  var grid = K.$('[data-inv-grid]');
  grid.insertAdjacentHTML('beforeend', K.products.map(K.renderCard).join(''));
  var FILTERS = [['all', 'All'], ['puffer', 'Puffers'], ['parka', 'Parkas'], ['shell', 'Shells'], ['boots', 'Boots']];
  K.$('[data-filters]').innerHTML = FILTERS.map(function (f) {
    var n = f[0] === 'all' ? K.products.length : K.products.filter(function (p) { return p.type === f[0]; }).length;
    return '<button type="button" data-set-filter="' + f[0] + '" aria-pressed="false">' + f[1] + '<sup>' + n + '</sup></button>';
  }).join('');

  function matches(el, type) {
    if (el.classList.contains('feature')) return type === 'all' || type === 'puffer';
    return type === 'all' || el.getAttribute('data-type') === type;
  }

  K.setFilter = function (type, instant) {
    if (!FILTERS.some(function (f) { return f[0] === type; })) type = 'all';
    K.$$('[data-set-filter]').forEach(function (b) {
      var on = b.getAttribute('data-set-filter') === type;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on);
    });
    var els = K.$$('.card, .feature', grid);
    var h0 = grid.offsetHeight;
    var state = !instant && anim && Flip ? Flip.getState(els) : null;
    var shown = 0;
    els.forEach(function (el) {
      var ok = matches(el, type);
      el.style.display = ok ? '' : 'none';
      if (ok && el.classList.contains('card')) shown++;
    });
    K.$('[data-inv-count]').textContent = 'Showing ' + shown + ' of ' + K.products.length;
    if (state) {
      // Cards go absolute during the Flip; keep the grid's height so the sections below don't jump.
      gsap.fromTo(grid, { height: h0 }, { height: grid.offsetHeight, duration: 0.8, ease: 'expo.inOut', clearProps: 'height' });
      Flip.from(state, {
        duration: 0.8, ease: 'expo.inOut', absolute: true, scale: true, stagger: 0.012,
        onEnter: function (els2) { return gsap.fromTo(els2, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out', delay: 0.2 }); },
        onLeave: function (els2) { return gsap.to(els2, { opacity: 0, scale: 0.9, duration: 0.35 }); },
        onComplete: function () { ST.refresh(); },
      });
    } else if (ST) {
      ST.refresh();
    }
  };

  K.$('[data-filters]').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-set-filter]');
    if (b) K.setFilter(b.getAttribute('data-set-filter'));
  });
  K.setFilter(new URLSearchParams(location.search).get('type') || 'all', true);

  /* ── Lookbook frames ─────────────────────────────────────────────────── */
  var track = K.$('[data-lb-track]');
  var looks = K.media.lookbook;
  track.innerHTML = looks.map(function (l, i) {
    return '<figure class="lb-frame"><div class="ph"><img src="' + K.img(l.src, 900) + '" alt="' + e(l.caption) + '" loading="lazy"></div>' +
      '<figcaption class="mono"><span>' + pad(i + 1) + ' / ' + pad(looks.length) + '</span><span class="mono-muted">' + e(l.caption) + '</span></figcaption></figure>';
  }).join('') +
    '<div class="lb-end"><p class="display">Every frame is in the kit</p><a class="btn btn-ghost" href="#inventory" data-filter="all" data-magnetic>Shop the collection</a></div>';

  /* ── Cold specs counters ─────────────────────────────────────────────── */
  var quiet = K.$('.quiet');
  quiet.innerHTML = quiet.textContent.split('').map(function (c) { return '<span class="ch">' + c + '</span>'; }).join('');

  function formatCount(el, v) {
    var dec = Number(el.getAttribute('data-decimals') || 0);
    var s = Math.abs(v).toFixed(dec);
    return (v < 0 ? '−' : '') + s + (el.getAttribute('data-suffix') || '');
  }
  function counterTweens(tl, at) {
    K.$$('[data-count]').forEach(function (el) {
      var target = Number(el.getAttribute('data-count'));
      var o = { v: 0 };
      var cfg = {
        v: target, duration: 0.6, ease: 'power2.out',
        onUpdate: function () { el.textContent = formatCount(el, o.v); },
      };
      if (tl) tl.to(o, cfg, at); else gsap.to(o, Object.assign(cfg, { duration: 1.6, scrollTrigger: { trigger: el, start: 'top 90%' } }));
    });
  }

  /* ── Motion ──────────────────────────────────────────────────────────── */
  K.ready(function () {
    if (!anim) {
      if (location.hash && K.$(location.hash)) K.$(location.hash).scrollIntoView();
      return;
    }

    if (startAtTop) {
      ST.clearScrollMemory('manual');
      if (K.lenis) K.lenis.scrollTo(0, { immediate: true, force: true });
    }

    // Hero intro: one orchestrated moment.
    var words = [].concat(K.split(K.$$('.hero-title .hl')[0]), K.split(K.$$('.hero-title .hl')[1]));
    var intro = gsap.timeline({ onComplete: function () { if (heroVisible && progressTween) progressTween.resume(); } });
    intro
      .from(words, { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.08 }, 0)
      .from(frame, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0)
      .from(frame.querySelector('img'), { scale: 1.4, duration: 2.2, ease: 'expo.out' }, 0.2)
      .from('.hero-tag', { opacity: 0, scale: 0.7, rotate: -24, duration: 1.6, ease: 'expo.out' }, 0.7)
      .from('.hero-meta, .hero-opts > div, .hero-add, .hero-thumbs, .hero-count, .hero-name, .hero-foot > *', {
        y: 26, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06,
      }, 0.55);

    ST.create({
      trigger: '.hero', start: 'top top', end: 'bottom top',
      onToggle: function (self) {
        heroVisible = self.isActive;
        if (!progressTween || intro.isActive()) return;
        if (self.isActive) progressTween.resume(); else progressTween.pause();
      },
    });

    // Pointer parallax on the hero
    if (window.matchMedia('(pointer: fine)').matches) {
      var tx = gsap.quickTo('.hero-tag', 'x', { duration: 1.2, ease: 'power3' });
      var ty = gsap.quickTo('.hero-tag', 'y', { duration: 1.2, ease: 'power3' });
      K.$('.hero').addEventListener('pointermove', function (ev) {
        var nx = ev.clientX / window.innerWidth - 0.5;
        var ny = ev.clientY / window.innerHeight - 0.5;
        tx(nx * -60); ty(ny * -40);
      });
    }

    mm.add('(min-width: 900px)', function () {
      // Hero exit
      gsap.to('.hero-title', { yPercent: -35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-side', { yPercent: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      // Manifest: the three frames drift apart while the words close in
      var m = gsap.timeline({ scrollTrigger: { trigger: '.manifest-stage', start: 'top 90%', end: 'bottom 15%', scrub: 1 } });
      m.fromTo('.m-left', { xPercent: 45, yPercent: 25 }, { xPercent: -30, yPercent: -15, ease: 'none' }, 0)
        .fromTo('.m-right', { xPercent: -45, yPercent: 40 }, { xPercent: 30, yPercent: -25, ease: 'none' }, 0)
        .fromTo('.m-center', { scale: 0.84 }, { scale: 1.03, ease: 'none' }, 0)
        .fromTo('.m-l', { xPercent: -14 }, { xPercent: 3, ease: 'none' }, 0)
        .fromTo('.m-r', { xPercent: 14 }, { xPercent: -3, ease: 'none' }, 0);

      // Cold: pinned field test
      var c = gsap.timeline({
        scrollTrigger: { trigger: '.cold', start: 'top top', end: '+=180%', pin: '.cold-pin', scrub: 1, anticipatePin: 1 },
      });
      c.fromTo('.cold-jacket', { scale: 0.5, rotate: -16, yPercent: 35, opacity: 0.15 }, { scale: 1, rotate: 2, yPercent: 0, opacity: 1, duration: 1, ease: 'power2.out' }, 0)
        .fromTo('.cold-title .cl', { xPercent: -8, opacity: 0.3 }, { xPercent: 0, opacity: 1, stagger: 0.08, duration: 0.8 }, 0)
        .to('.quiet .ch', { opacity: 0.08, stagger: 0.1, duration: 0.35 }, 0.6)
        .fromTo('.cold-tag', { opacity: 0, scale: 0.6, rotate: -26 }, { opacity: 0.95, scale: 1, rotate: -8, duration: 0.6 }, 0.75)
        .fromTo('.cold-specs li', { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.5 }, 0.9)
        .fromTo('.cold-cta', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5 }, 1.0)
        .fromTo('.cold-less > span', { xPercent: 25, opacity: 0 }, { xPercent: 0, opacity: 1, stagger: 0.12, duration: 0.6 }, 1.1)
        .to('.cold-jacket', { rotate: 9, scale: 1.08, duration: 0.9 }, 1.4);
      counterTweens(c, 0.9);

      // Lookbook: horizontal travel
      var pin = K.$('.lb-pin');
      var travel = function () { return Math.max(0, track.scrollWidth - pin.clientWidth); };
      var bar = K.$('.lb-progress i');
      var h = gsap.to(track, {
        x: function () { return -travel(); }, ease: 'none',
        scrollTrigger: {
          trigger: '.lookbook', start: 'top top', end: function () { return '+=' + travel(); },
          pin: pin, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (self) { bar.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')'; },
        },
      });
      K.$$('.lb-frame .ph img', track).forEach(function (img) {
        gsap.fromTo(img, { xPercent: -7 }, {
          xPercent: 7, ease: 'none',
          scrollTrigger: { trigger: img.parentNode, containerAnimation: h, start: 'left right', end: 'right left', scrub: true },
        });
      });
    });

    mm.add('(max-width: 899px)', function () {
      gsap.fromTo('.cold-jacket', { scale: 0.7, rotate: -12, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, ease: 'expo.out', duration: 1.6, scrollTrigger: { trigger: '.cold-jacket', start: 'top 85%' } });
      gsap.to('.quiet .ch', { opacity: 0.1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.cold-title', start: 'top 60%', end: 'bottom 20%', scrub: true } });
      gsap.fromTo('.cold-tag', { opacity: 0, scale: 0.6 }, { opacity: 0.95, scale: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.cold-jacket', start: 'top 60%' } });
      counterTweens(null);
    });

    // Manifest words + cold title rise in
    K.$$('.m-line > span, .final-title > span').forEach(function (el) {
      gsap.from(K.split(el), { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    gsap.fromTo('.m-img img', { yPercent: -5, scale: 1.14 }, { yPercent: 5, scale: 1.04, ease: 'none', scrollTrigger: { trigger: '.manifest-stage', start: 'top bottom', end: 'bottom top', scrub: true } });

    // Inventory: media slides up inside its cut frame
    ST.batch('.inv-grid > *', {
      start: 'top 92%', once: true,
      onEnter: function (batch) {
        batch.forEach(function (el, i) {
          var media = el.querySelector('.card-media > .ph, .feature-media');
          var img = media && media.querySelector('img');
          var info = el.querySelector('.card-info, .feature-copy');
          var d = i * 0.08;
          if (media) gsap.fromTo(media, { yPercent: 101 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', delay: d, clearProps: 'transform' });
          if (img) gsap.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.6, ease: 'expo.out', delay: d, clearProps: 'transform' });
          if (info) gsap.fromTo(info, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', delay: d + 0.2, clearProps: 'transform,opacity' });
        });
      },
    });

    // Marquee reacts to scroll speed and direction
    var mt = K.$('.marquee-track');
    var loop = gsap.to(mt, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
    loop.totalTime(loop.duration() * 200);
    ST.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) {
        var dir = self.direction;
        var boost = Math.min(8, 1 + Math.abs(self.getVelocity()) / 260);
        gsap.to(loop, {
          timeScale: dir * boost, duration: 0.25, overwrite: true,
          onComplete: function () { gsap.to(loop, { timeScale: dir, duration: 1.4, ease: 'power2.out' }); },
        });
      },
    });

    // Finale: mountain settles, tag gets sprayed left to right
    gsap.fromTo('.final-bg img', { scale: 1.28, yPercent: -5 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.fromTo('.final-tag', { clipPath: 'inset(-30% 100% -30% -10%)' }, { clipPath: 'inset(-30% -10% -30% -10%)', ease: 'none', scrollTrigger: { trigger: '.final', start: 'top 65%', end: 'center 55%', scrub: 1 } });

    // Arriving with a #hash (e.g. from a product page): jump there once pins are measured.
    // Arriving via Back or a #hash: jump once pins are measured. Late fonts/images can shift
    // layout, so repeat the jump unless the reader has already scrolled.
    var target = restoreY !== null ? restoreY : (location.hash && K.$(location.hash) ? location.hash : null);
    if (target !== null) {
      var jumpedTo = null;
      var jump = function () {
        if (jumpedTo !== null && Math.abs(window.scrollY - jumpedTo) > 2) return;
        ST.refresh();
        K.scrollTo(target, { immediate: true, offset: 0, force: true });
        jumpedTo = window.scrollY;
      };
      requestAnimationFrame(jump);
      window.addEventListener('load', function () { requestAnimationFrame(jump); });
      if (document.fonts) document.fonts.ready.then(function () { requestAnimationFrame(jump); });
    }
  });
})();
