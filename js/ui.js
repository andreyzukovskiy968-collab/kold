/* ==========================================================================
   KØLD — shared shell: store, header/footer, cart, preloader, transitions,
   smooth scroll, temperature, snow, cursor, magnetic buttons, split text.
   Depends on: js/data.js, js/cart.js, vendor GSAP (+ScrollTrigger) and Lenis.
   ========================================================================== */
(function () {
  'use strict';

  var K = window.KOLD;
  var html = document.documentElement;
  var page = html.dataset.page || 'home';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var gsap = window.gsap;
  var hasGsap = !!gsap;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
  if (hasGsap && window.Flip) gsap.registerPlugin(window.Flip);

  K.reduced = reduced;
  K.page = page;

  /* ── Helpers ─────────────────────────────────────────────────────────── */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  K.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  K.$ = function (sel, root) { return (root || document).querySelector(sel); };
  K.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function svg(paths, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + paths + '</svg>';
  }
  K.icon = {
    bag: svg('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    arrow: svg('<path d="M7 17 17 7M8 7h9v9"/>', ' class="deca-arrow"'),
    arrowUR: svg('<path d="M7 17 17 7M8 7h9v9"/>'),
    left: svg('<path d="M20 12H4M10 6l-6 6 6 6"/>'),
    right: svg('<path d="M4 12h16M14 6l6 6-6 6"/>'),
    plus: svg('<path d="M12 6v12M6 12h12"/>'),
    minus: svg('<path d="M6 12h12"/>'),
    home: svg('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z"/>'),
    grid: svg('<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>'),
    scope: svg('<circle cx="12" cy="12" r="7.5"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/>'),
  };

  /** Regular decagon outline + arrow, the round "add" control from the references. */
  K.deca = function () {
    var pts = [];
    for (var k = 0; k < 10; k++) {
      var a = ((36 * k - 72) * Math.PI) / 180;
      pts.push((50 + 49 * Math.cos(a)).toFixed(2) + ',' + (50 + 49 * Math.sin(a)).toFixed(2));
    }
    return '<svg class="deca-ring" viewBox="0 0 100 100" aria-hidden="true"><polygon points="' + pts.join(' ') + '"/></svg>' + K.icon.arrow;
  };

  /** Deterministic barcode SVG from a string seed. */
  K.barcode = function (seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    function rnd() { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }
    var x = 0, rects = '';
    for (var b = 0; b < 46; b++) {
      var w = rnd() < 0.6 ? 1 : rnd() < 0.7 ? 2 : 3;
      rects += '<rect x="' + x + '" y="0" width="' + w + '" height="26"/>';
      x += w + (rnd() < 0.65 ? 1 : 2);
    }
    return '<svg class="barcode" viewBox="0 0 ' + x + ' 26" width="' + x + '" height="26" fill="currentColor" aria-hidden="true">' + rects + '</svg>';
  };

  /* ── Product card (used on home + product pages) ─────────────────────── */
  function cardTitle(p) {
    var c = p.colors[0].name;
    return c.toLowerCase().indexOf(p.name.toLowerCase()) === 0 ? c : p.name + ' ' + c;
  }

  K.renderCard = function (p) {
    var e = K.esc;
    var colors = p.colors.map(function (c) {
      return '<span class="swatch mono mono-muted"><i style="--c:' + e(c.hex) + '"></i>' + e(c.name) + '</span>';
    }).join('');
    var sizes = p.sizes.map(function (s) {
      return '<button type="button" data-quick-add="' + e(p.id) + '" data-size="' + e(s) + '" aria-label="Add ' + e(p.name) + ', size ' + e(s) + ', to cart">' + e(s) + '</button>';
    }).join('');
    var url = 'product.html?id=' + encodeURIComponent(p.id);
    return '' +
      '<article class="card" data-type="' + e(p.type) + '" data-id="' + e(p.id) + '">' +
        '<div class="card-media">' +
          '<a class="ph" href="' + url + '" data-cursor="View" aria-label="' + e(p.name) + ', ' + e(p.tag) + '">' +
            '<img src="' + K.img(p.images[0], 720) + '" alt="' + e(p.name) + ' ' + e(p.tag) + '" loading="lazy" decoding="async" width="720" height="960">' +
            '<img class="alt" src="' + K.img(p.images[1], 720) + '" alt="" loading="lazy" decoding="async" aria-hidden="true">' +
          '</a>' +
          '<span class="card-badge mono">[ ' + e(p.line) + ' ]</span>' +
          '<div class="quick-add"><span class="mono">Quick add</span><div class="quick-add-sizes">' + sizes + '</div></div>' +
        '</div>' +
        '<div class="card-info">' +
          '<a class="card-name" href="' + url + '">' + e(cardTitle(p)) + '</a>' +
          '<span class="mono mono-muted">' + e(p.tag) + '</span>' +
          '<div class="card-colors">' + colors + '</div>' +
          '<span class="mono card-price">' + K.formatPrice(p.price) + '</span>' +
        '</div>' +
      '</article>';
  };

  /* ── Store (cart + localStorage) ─────────────────────────────────────── */
  var storage;
  try { storage = window.localStorage; storage.getItem('x'); } catch (err) {
    var mem = {};
    storage = { getItem: function (k) { return k in mem ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); } };
  }
  var items = K.cart.prune(K.cart.load(storage), K.products);
  var listeners = [];
  function commit(next) {
    items = next;
    K.cart.save(storage, items);
    listeners.forEach(function (fn) { fn(items); });
  }
  K.store = {
    get: function () { return items.slice(); },
    add: function (item) { commit(K.cart.addItem(items, item)); },
    remove: function (key) { commit(K.cart.removeItem(items, key)); },
    setQty: function (key, qty) { commit(K.cart.setQty(items, key, qty)); },
    subscribe: function (fn) { listeners.push(fn); fn(items); },
  };

  /* ── Shell markup ────────────────────────────────────────────────────── */
  var A = K.esc(K.AUTHOR_URL);
  var AN = K.esc(K.AUTHOR_NAME);
  var home = page === 'home' ? '' : 'index.html';

  function headerHTML() {
    return '' +
      '<header class="site-header" id="site-header">' +
        '<a class="logo" href="index.html" aria-label="KØLD home">KØLD</a>' +
        '<nav class="nav mono" aria-label="Main">' +
          '<a href="' + home + '#inventory" data-filter="all">Collection</a>' +
          '<a href="' + home + '#inventory" data-filter="puffer">Puffers</a>' +
          '<a href="' + home + '#inventory" data-filter="parka">Parkas</a>' +
          '<a href="' + home + '#inventory" data-filter="boots">Boots</a>' +
          '<a href="' + home + '#lookbook">Lookbook</a>' +
        '</nav>' +
        '<div class="header-right">' +
          '<span class="temp-chip mono" aria-hidden="true">[ Visual temp: <b data-temp>−4°</b> ] <i></i></span>' +
          '<button class="icon-btn cart-btn" type="button" data-open-cart aria-label="Open cart">' + K.icon.bag + '<span class="cart-count" data-cart-count>0</span></button>' +
        '</div>' +
      '</header>';
  }

  function footerHTML() {
    var year = new Date().getFullYear();
    return '' +
      '<footer class="site-footer">' +
        '<div class="credit">' +
          '<div>' +
            '<p class="mono mono-muted">[ Concept, design &amp; development ]</p>' +
            '<h2 class="display credit-title"><a href="' + A + '" target="_blank" rel="noopener">' + AN + '</a></h2>' +
            '<p>KØLD is a fictional brand. Every screen, animation and line of code here was designed and built to show what your store could feel like.</p>' +
          '</div>' +
          '<a class="btn btn-solid" href="' + A + '" target="_blank" rel="noopener" data-magnetic>Start a project</a>' +
        '</div>' +
        '<div class="footer-grid">' +
          '<div>' +
            '<h3 class="mono">[ First access ]</h3>' +
            '<p>Drops sell out above the cloud line. Get them before anyone else.</p>' +
            '<form class="signup" novalidate><label class="sr-only" for="signup-email">Email</label><input id="signup-email" type="email" name="email" placeholder="you@domain.com" autocomplete="email"><button class="btn btn-ghost" type="submit">Subscribe</button></form>' +
            '<p class="signup-msg mono" aria-live="polite"></p>' +
          '</div>' +
          '<div><h3 class="mono">[ Shop ]</h3><ul>' +
            '<li><a href="' + home + '#inventory" data-filter="puffer">Puffers</a></li>' +
            '<li><a href="' + home + '#inventory" data-filter="parka">Parkas</a></li>' +
            '<li><a href="' + home + '#inventory" data-filter="shell">Shells</a></li>' +
            '<li><a href="' + home + '#inventory" data-filter="boots">Boots</a></li>' +
          '</ul></div>' +
          '<div><h3 class="mono">[ Brand ]</h3><ul>' +
            '<li><a href="' + home + '#manifest">Manifesto</a></li>' +
            '<li><a href="' + home + '#cold">Field test</a></li>' +
            '<li><a href="' + home + '#lookbook">Lookbook</a></li>' +
          '</ul></div>' +
          '<div><h3 class="mono">[ Credits ]</h3><ul>' +
            '<li><a href="' + A + '" target="_blank" rel="noopener">Code &amp; design: ' + AN + '</a></li>' +
            '<li><a href="https://unsplash.com" target="_blank" rel="noopener">Photos: Unsplash</a></li>' +
            '<li><span class="mono-muted">Type: Archivo, IBM Plex Mono</span></li>' +
          '</ul></div>' +
        '</div>' +
        '<div class="footer-bottom mono">' +
          '<span>© ' + year + ' KØLD concept store. Not a real brand, no real orders.</span>' +
          K.barcode('kold-footer') +
          '<button class="link-btn" type="button" data-to-top>Back to top</button>' +
        '</div>' +
      '</footer>';
  }

  function overlaysHTML() {
    return '' +
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="spray" x="-20%" y="-30%" width="140%" height="160%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="7" result="n"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
        '<feGaussianBlur in="d" stdDeviation="0.5"/></filter></svg>' +
      '<div class="drawer-scrim" data-close-cart></div>' +
      '<aside class="drawer" id="cart" role="dialog" aria-modal="true" aria-label="Cart" inert>' +
        '<div class="drawer-head"><h2 class="display drawer-title">Cart <span class="mono" data-cart-num>(0)</span></h2>' +
        '<button class="icon-btn" type="button" data-close-cart aria-label="Close cart">' + K.icon.close + '</button></div>' +
        '<div class="drawer-body" data-lenis-prevent></div>' +
        '<div class="drawer-foot">' +
          '<div class="drawer-total"><span class="mono">Subtotal</span><strong data-cart-total>$0.00</strong></div>' +
          '<p class="mono mono-muted" style="margin:0">Shipping and taxes are calculated at checkout</p>' +
          '<button class="btn btn-solid" type="button" data-checkout>Checkout</button>' +
        '</div>' +
      '</aside>' +
      '<div class="modal" id="concept" role="dialog" aria-modal="true" aria-labelledby="concept-title" inert>' +
        '<div class="modal-card">' +
          '<button class="icon-btn modal-close" type="button" data-close-modal aria-label="Close">' + K.icon.close + '</button>' +
          '<p class="mono mono-muted">[ Checkout is off: this store is a concept ]</p>' +
          '<h2 class="display" id="concept-title">Your brand<br>could be next</h2>' +
          '<p>KØLD isn’t a real store. It’s a portfolio piece by ' + AN + ': design, animation and front-end, built from scratch. Want a store that feels like this? Let’s talk.</p>' +
          '<div class="modal-actions"><a class="btn btn-dark" href="' + A + '" target="_blank" rel="noopener">Message ' + AN + '</a>' +
          '<button class="btn btn-ghost" type="button" data-close-modal>Keep browsing</button></div>' +
        '</div>' +
      '</div>' +
      '<div class="toast" role="status" aria-live="polite"><div class="ph"><img alt=""></div><span></span></div>' +
      '<nav class="tabbar" aria-label="Quick">' +
        '<a href="index.html" aria-label="Home"' + (page === 'home' ? ' class="is-active"' : '') + '>' + K.icon.home + '</a>' +
        '<a href="' + home + '#inventory" data-filter="all" aria-label="Shop"' + (page === 'product' ? ' class="is-active"' : '') + '>' + K.icon.grid + '</a>' +
        '<a href="' + home + '#lookbook" aria-label="Lookbook">' + K.icon.scope + '</a>' +
        '<button type="button" data-open-cart aria-label="Open cart">' + K.icon.bag + '<span class="cart-count" data-cart-count>0</span></button>' +
      '</nav>' +
      '<canvas id="snow" aria-hidden="true"></canvas>' +
      '<div class="grain" aria-hidden="true"></div>' +
      '<div class="cursor" aria-hidden="true"><div class="cursor-ring"></div><div class="cursor-dot"></div></div>' +
      '<div class="curtain" aria-hidden="true"><span class="display">KØLD</span></div>';
  }

  var headerSlot = document.getElementById('shell-header');
  var footerSlot = document.getElementById('shell-footer');
  if (headerSlot) headerSlot.outerHTML = headerHTML();
  if (footerSlot) footerSlot.outerHTML = footerHTML();
  document.body.insertAdjacentHTML('beforeend', overlaysHTML());

  if (window.innerWidth >= 1100) {
    document.body.insertAdjacentHTML('afterbegin',
      '<div class="backdrop" aria-hidden="true"><div class="ph"><img src="' + K.img(K.media.heroMountain, 2000) + '" alt=""></div></div>');
  }

  // Broken photos keep their frame and cold gradient instead of a broken icon.
  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') e.target.classList.add('is-broken');
  }, true);

  /* ── Cart drawer ─────────────────────────────────────────────────────── */
  var drawer = K.$('#cart');
  var drawerBody = K.$('.drawer-body', drawer);
  var drawerFoot = K.$('.drawer-foot', drawer);
  var lastCount = K.cart.count(items);
  var lastFocus = null;

  function renderCart(list) {
    var e = K.esc;
    var n = K.cart.count(list);
    K.$$('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      el.classList.toggle('has-items', n > 0);
      if (n > lastCount) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
    lastCount = n;
    K.$('[data-cart-num]', drawer).textContent = '(' + n + ')';
    K.$('[data-cart-total]', drawer).textContent = K.formatPrice(K.cart.total(list, K.products));

    var rows = list.map(function (line) {
      var p = K.getProduct(line.id);
      if (!p) return '';
      var key = K.cart.itemKey(line);
      return '' +
        '<div class="line">' +
          '<a class="ph" href="product.html?id=' + encodeURIComponent(p.id) + '"><img src="' + K.img(p.images[0], 240) + '" alt="' + e(p.name) + '" loading="lazy"></a>' +
          '<div class="line-info">' +
            '<span class="line-name">' + e(p.name) + '</span>' +
            '<span class="mono mono-muted">Size ' + e(line.size) + ' / ' + e(line.color) + '</span>' +
            '<span class="mono">' + K.formatPrice(p.price * line.qty) + '</span>' +
          '</div>' +
          '<div class="line-side">' +
            '<div class="qty"><button type="button" data-qty="-1" data-key="' + e(key) + '" aria-label="Decrease quantity">' + K.icon.minus + '</button>' +
            '<span>' + line.qty + '</span>' +
            '<button type="button" data-qty="1" data-key="' + e(key) + '" aria-label="Increase quantity">' + K.icon.plus + '</button></div>' +
            '<button class="link-btn" type="button" data-remove="' + e(key) + '">Remove</button>' +
          '</div>' +
        '</div>';
    }).join('');

    if (rows) {
      drawerBody.innerHTML = rows;
      drawerFoot.hidden = false;
    } else {
      drawerBody.innerHTML = '' +
        '<div class="cart-empty"><p class="display">Your cart<br>is empty</p>' +
        '<p class="mono mono-muted">The cold isn’t. Pick something warm.</p>' +
        '<a class="btn btn-ghost" href="' + home + '#inventory" data-filter="all" data-close-cart>Shop the collection</a></div>';
      drawerFoot.hidden = true;
    }
  }
  K.store.subscribe(renderCart);

  // While a dialog is open, everything behind it is out of reach for keyboard and screen readers.
  function setPageInert(on) {
    K.$$('.frame, .tabbar').forEach(function (el) { el.inert = on; });
  }

  K.openCart = function () {
    lastFocus = document.activeElement;
    html.classList.add('cart-open');
    drawer.inert = false;
    setPageInert(true);
    if (K.lenis) K.lenis.stop();
    setTimeout(function () { K.$('[data-close-cart].icon-btn', drawer).focus(); }, 60);
  };
  K.closeCart = function () {
    if (!html.classList.contains('cart-open')) return;
    html.classList.remove('cart-open');
    drawer.inert = true;
    setPageInert(false);
    if (K.lenis) K.lenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  var modal = K.$('#concept');
  var modalReturn = null;
  K.openConcept = function () {
    modalReturn = html.classList.contains('cart-open') ? lastFocus : document.activeElement;
    K.closeCart();
    modal.inert = false;
    modal.classList.add('is-open');
    setPageInert(true);
    if (K.lenis) K.lenis.stop();
    setTimeout(function () { K.$('.modal-close', modal).focus(); }, 60);
  };
  K.closeConcept = function () {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.inert = true;
    setPageInert(false);
    if (K.lenis) K.lenis.start();
    if (modalReturn && modalReturn.focus) modalReturn.focus();
  };

  /** After the cart list is rebuilt, put focus back where the visitor was working. */
  function refocusInCart(selector) {
    var el = (selector && drawer.querySelector(selector)) ||
      drawer.querySelector('.line [data-remove]') ||
      drawer.querySelector('.cart-empty a') ||
      drawer.querySelector('[data-close-cart].icon-btn');
    if (el) el.focus();
  }

  /* ── Toast ───────────────────────────────────────────────────────────── */
  var toastEl = K.$('.toast');
  var toastTimer;
  K.toast = function (text, imgSrc) {
    K.$('span', toastEl).textContent = text;
    var img = K.$('img', toastEl);
    img.classList.remove('is-broken');
    if (imgSrc) { img.src = imgSrc; toastEl.querySelector('.ph').style.display = ''; }
    else toastEl.querySelector('.ph').style.display = 'none';
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  };

  K.addToCart = function (id, size, color, qty) {
    var p = K.getProduct(id);
    if (!p) return;
    K.store.add({ id: id, size: size, color: color || p.colors[0].name, qty: qty || 1 });
    K.toast(p.name + ' / ' + size + ' added to cart', K.img(p.images[0], 120));
  };

  /* ── Global clicks ───────────────────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open-cart],[data-close-cart],[data-qty],[data-remove],[data-checkout],[data-close-modal],[data-quick-add],[data-to-top]');
    if (!t) return;
    if (t.hasAttribute('data-open-cart')) { K.openCart(); }
    if (t.hasAttribute('data-close-cart') && t.tagName !== 'A') { K.closeCart(); }
    if (t.hasAttribute('data-close-cart') && t.tagName === 'A') { K.closeCart(); }
    if (t.hasAttribute('data-qty')) {
      var key = t.getAttribute('data-key');
      var step = t.getAttribute('data-qty');
      var line = items.find(function (l) { return K.cart.itemKey(l) === key; });
      if (line) K.store.setQty(key, line.qty + Number(step));
      refocusInCart('[data-qty="' + step + '"][data-key="' + CSS.escape(key) + '"]');
    }
    if (t.hasAttribute('data-remove')) {
      K.store.remove(t.getAttribute('data-remove'));
      refocusInCart(null);
    }
    if (t.hasAttribute('data-checkout')) { K.openConcept(); }
    if (t.hasAttribute('data-close-modal')) { K.closeConcept(); }
    if (t.hasAttribute('data-quick-add')) {
      e.preventDefault();
      K.addToCart(t.getAttribute('data-quick-add'), t.getAttribute('data-size'));
    }
    if (t.hasAttribute('data-to-top')) {
      if (K.lenis) K.lenis.scrollTo(0, { duration: 2 }); else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }
  });
  modal.addEventListener('click', function (e) { if (e.target === modal) K.closeConcept(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (modal.classList.contains('is-open')) K.closeConcept();
    else K.closeCart();
  });

  /* ── Newsletter ──────────────────────────────────────────────────────── */
  K.$$('.signup').forEach(function (form) {
    var msg = form.nextElementSibling;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input');
      var value = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        msg.textContent = 'Enter an email like name@domain.com';
        input.focus();
        return;
      }
      msg.textContent = 'You’re on the list. Next drop lands at −40°.';
      input.value = '';
      K.toast('Subscribed: ' + value);
    });
  });

  /* ── Smooth scroll (Lenis) ───────────────────────────────────────────── */
  if (!reduced && window.Lenis && hasGsap) {
    K.lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    if (window.ScrollTrigger) K.lenis.on('scroll', window.ScrollTrigger.update);
    gsap.ticker.add(function (time) { K.lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  K.scrollTo = function (target, opts) {
    var el = typeof target === 'string' ? K.$(target) : target;
    if (!el && typeof target !== 'number') return;
    if (K.lenis) K.lenis.scrollTo(el || target, Object.assign({ offset: -40, duration: 1.6 }, opts || {}));
    else {
      var top = typeof target === 'number' ? target : el.getBoundingClientRect().top + window.scrollY - 40;
      window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  /* ── Header state + temperature + snow intensity ─────────────────────── */
  var header = K.$('#site-header');
  var tempEl = K.$('[data-temp]');
  var lastY = window.scrollY;
  var snowLevel = 0.25;
  var scrollDelta = 0;
  K.temperature = -4;

  function onScroll() {
    var y = window.scrollY;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, y / max));
    var t = Math.round(-4 - 36 * p);
    if (t !== K.temperature || !tempEl.textContent) {
      K.temperature = t;
      tempEl.textContent = '−' + Math.abs(t) + '°';
    }
    html.style.setProperty('--temp-p', p.toFixed(3));
    snowLevel = 0.22 + 0.78 * p;
    scrollDelta += y - lastY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 30);
      var hide = y > lastY && y > 500 && !html.classList.contains('cart-open');
      if (Math.abs(y - lastY) > 4) header.classList.toggle('is-hidden', hide);
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Snow ────────────────────────────────────────────────────────────── */
  (function snow() {
    var canvas = document.getElementById('snow');
    if (!canvas || reduced) { if (canvas) canvas.remove(); return; }
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, flakes = [];
    var MAX = window.innerWidth < 700 ? 70 : 150;
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function flake(top) {
      var r = Math.random() * 1.9 + 0.5;
      return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: r, vy: 0.25 + r * 0.32, ph: Math.random() * 6.28, a: 0.35 + Math.random() * 0.5 };
    }
    resize();
    for (var i = 0; i < MAX; i++) flakes.push(flake(false));
    window.addEventListener('resize', resize);
    var running = true;
    var rafId = 0;
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      cancelAnimationFrame(rafId);
      if (running) rafId = requestAnimationFrame(tick);
    });
    var t = 0;
    function tick() {
      if (!running) return;
      t += 0.01;
      ctx.clearRect(0, 0, W, H);
      var active = Math.floor(MAX * snowLevel);
      var push = scrollDelta * 0.12;
      scrollDelta *= 0.8;
      for (var j = 0; j < active; j++) {
        var f = flakes[j];
        f.y += f.vy * (1 + snowLevel * 0.8) - push * f.r * 0.35;
        f.x += Math.sin(t + f.ph) * 0.35 + 0.15;
        if (f.y > H + 10) { flakes[j] = flake(true); continue; }
        if (f.y < -20) f.y = H + 5;
        if (f.x > W + 10) f.x = -10;
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = '#f2f6fa';
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  })();

  /* ── Cursor + magnetic ───────────────────────────────────────────────── */
  if (finePointer && !reduced && hasGsap) {
    html.classList.add('cursor-on');
    var cursor = K.$('.cursor');
    var dot = K.$('.cursor-dot', cursor);
    var ring = K.$('.cursor-ring', cursor);
    var dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
    var dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
    var rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
    var ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
    window.addEventListener('pointermove', function (e) { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var el = e.target.closest('[data-cursor]');
      if (el) { ring.textContent = el.getAttribute('data-cursor'); cursor.classList.add('has-label'); }
    });
    document.addEventListener('pointerout', function (e) {
      var el = e.target.closest('[data-cursor]');
      if (el && !el.contains(e.relatedTarget)) cursor.classList.remove('has-label');
    });
  }

  K.magnetize = function (root) {
    if (!finePointer || reduced || !hasGsap) return;
    K.$$('[data-magnetic]', root).forEach(function (el) {
      if (el._mag) return;
      el._mag = true;
      var strength = Number(el.getAttribute('data-magnetic')) || 0.3;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength, duration: 0.6, ease: 'power3' });
      });
      el.addEventListener('pointerleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' });
      });
    });
  };

  /* ── Split text ──────────────────────────────────────────────────────── */
  K.split = function (el) {
    if (el._words) return el._words;
    var words = [];
    function wrap(node) {
      var outer = document.createElement('span');
      outer.className = 'w';
      var inner = document.createElement('span');
      outer.appendChild(inner);
      words.push(inner);
      return { outer: outer, inner: inner };
    }
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = wrap();
          w.inner.textContent = part;
          frag.appendChild(w.outer);
        });
        el.replaceChild(frag, node);
      } else if (node.nodeType === 1 && node.tagName !== 'BR') {
        var w = wrap();
        el.replaceChild(w.outer, node);
        w.inner.appendChild(node);
      }
    });
    el._words = words;
    return words;
  };

  /* ── Ready queue (runs after the preloader / curtain) ────────────────── */
  var readyQueue = [];
  var isReady = false;
  K.ready = function (fn) {
    if (isReady) fn({ lenis: K.lenis, reduced: reduced });
    else readyQueue.push(fn);
  };
  function fireReady() {
    if (isReady) return;
    isReady = true;
    html.classList.remove('is-preload', 'is-curtain');
    readyQueue.forEach(function (fn) { fn({ lenis: K.lenis, reduced: reduced }); });
    readyQueue = [];
    autoReveal();
    K.magnetize(document);
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  function autoReveal() {
    if (!hasGsap || reduced || !window.ScrollTrigger) {
      K.$$('[data-reveal]').forEach(function (el) { el.removeAttribute('data-reveal'); });
      return;
    }
    K.$$('[data-split="auto"]').forEach(function (el) {
      gsap.from(K.split(el), {
        yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.045,
        scrollTrigger: { trigger: el, start: 'top 88%' },
      });
    });
    K.$$('[data-reveal]').forEach(function (el) {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 1.1, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 90%' },
        onComplete: function () { el.removeAttribute('data-reveal'); el.style.transform = ''; },
      });
    });
  }

  function fontsReady() {
    var timeout = new Promise(function (r) { setTimeout(r, 2500); });
    return Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), timeout]);
  }

  /* ── Preloader / curtain in ──────────────────────────────────────────── */
  var curtain = K.$('.curtain');
  var seen = false;
  var viaCurtain = false;
  try {
    seen = !!sessionStorage.getItem('kold.seen');
    viaCurtain = !!sessionStorage.getItem('kold.curtain');
    sessionStorage.removeItem('kold.curtain');
    sessionStorage.setItem('kold.seen', '1');
  } catch (err) { /* private mode */ }

  function runPreloader() {
    document.body.insertAdjacentHTML('beforeend', '' +
      '<div class="preloader" aria-hidden="true">' +
        '<div class="preloader-row mono"><span>KØLD / Arctic 01</span><span>[ Calibrating for cold ]</span></div>' +
        '<div class="display preloader-temp"><span data-pre-num>0</span><sup>°</sup></div>' +
        '<div><div class="preloader-row mono"><span>Outerwear for altitude and silence</span><span data-pre-pct>000%</span></div>' +
        '<div class="preloader-bar"><i></i></div></div>' +
      '</div>');
    var pre = K.$('.preloader');
    html.classList.remove('is-preload');
    if (K.lenis) K.lenis.stop();
    var num = K.$('[data-pre-num]', pre);
    var pct = K.$('[data-pre-pct]', pre);
    var state = { v: 0 };
    var tl = gsap.timeline();
    tl.to(state, {
      v: 1, duration: 1.9, ease: 'power2.inOut',
      onUpdate: function () {
        var t = Math.round(state.v * 40);
        num.textContent = t === 0 ? '0' : '−' + t;
        pct.textContent = String(Math.round(state.v * 100)).padStart(3, '0') + '%';
      },
    });
    tl.to(K.$('.preloader-bar i', pre), { scaleX: 1, duration: 1.9, ease: 'power2.inOut' }, 0);
    tl.add(function () { fontsReady().then(function () { if (K.lenis) K.lenis.start(); fireReady(); }); }, '+=0.15');
    tl.to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '+=0.05');
    tl.add(function () { pre.remove(); });
  }

  function runCurtainOut() {
    gsap.set(curtain, { visibility: 'visible', clipPath: 'inset(0 0 0 0)' });
    html.classList.remove('is-curtain');
    fontsReady().then(function () {
      fireReady();
      gsap.to(curtain, {
        clipPath: 'inset(0 0 100% 0)', duration: 0.95, ease: 'expo.inOut', delay: 0.05,
        onComplete: function () { gsap.set(curtain, { visibility: 'hidden', clipPath: 'inset(100% 0 0 0)' }); },
      });
    });
  }

  if (reduced || !hasGsap) {
    html.classList.remove('is-preload', 'is-curtain');
    fontsReady().then(fireReady);
  } else if (viaCurtain) {
    runCurtainOut();
  } else if (page === 'home' && !seen) {
    runPreloader();
  } else {
    html.classList.remove('is-preload', 'is-curtain');
    fontsReady().then(fireReady);
  }

  /* ── Page transitions + in-page anchors ──────────────────────────────── */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin && location.protocol !== 'file:') return;
    if (url.protocol !== location.protocol) return;
    var samePage = url.pathname === location.pathname && url.search === location.search;
    if (samePage && url.hash) {
      e.preventDefault();
      K.closeCart();
      var filter = a.getAttribute('data-filter');
      if (filter && K.setFilter) K.setFilter(filter);
      K.scrollTo(url.hash === '#top' ? 0 : url.hash);
      return;
    }
    if (samePage && !url.hash) { e.preventDefault(); K.scrollTo(0); return; }
    e.preventDefault();
    var filterParam = a.getAttribute('data-filter');
    if (filterParam && filterParam !== 'all') url.searchParams.set('type', filterParam);
    go(url.href);
  });

  function go(href) {
    if (reduced || !hasGsap) { location.href = href; return; }
    try { sessionStorage.setItem('kold.curtain', '1'); } catch (err) { /* ignore */ }
    K.closeCart();
    gsap.set(curtain, { visibility: 'visible' });
    gsap.fromTo(curtain, { clipPath: 'inset(100% 0 0 0)' }, {
      clipPath: 'inset(0% 0 0 0)', duration: 0.75, ease: 'expo.inOut',
      onComplete: function () { location.href = href; },
    });
  }
  K.go = go;

  window.addEventListener('pageshow', function (e) {
    if (e.persisted && hasGsap) gsap.set(curtain, { visibility: 'hidden', clipPath: 'inset(100% 0 0 0)' });
  });

  /* ── Backdrop parallax ───────────────────────────────────────────────── */
  if (hasGsap && window.ScrollTrigger && !reduced && K.$('.backdrop')) {
    gsap.to('.backdrop .ph', {
      yPercent: -8, ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true },
    });
  }

  window.addEventListener('load', function () { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); });
})();
