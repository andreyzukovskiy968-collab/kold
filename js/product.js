/* ==========================================================================
   KØLD — product page: gallery, colour/size choice, add / buy now, tabs,
   recommendations and previous / next product.
   ========================================================================== */
(function () {
  'use strict';

  var K = window.KOLD;
  var gsap = window.gsap;
  var anim = !!gsap && !K.reduced;
  var e = K.esc;
  var root = K.$('#product');

  var requested = new URLSearchParams(location.search).get('id');
  var p = K.getProduct(requested) || K.products[0];
  var n = K.products.length;
  var idx = K.products.indexOf(p);
  var prev = K.products[(idx - 1 + n) % n];
  var next = K.products[(idx + 1) % n];
  var TYPE = { puffer: 'Puffers', parka: 'Parkas', shell: 'Shells', boots: 'Boots' };
  var isBoots = p.type === 'boots';

  document.title = 'KØLD — ' + p.name + ', ' + p.tag;

  function pad(x) { return x < 10 ? '0' + x : String(x); }
  function url(id) { return 'product.html?id=' + encodeURIComponent(id); }

  var related = K.products
    .filter(function (q) { return q.id !== p.id; })
    .sort(function (a, b) { return (b.type === p.type) - (a.type === p.type); })
    .slice(0, 3);

  var specs = [
    ['Comfort rating', p.specs.temp],
    ['Insulation', p.specs.fill],
    ['Weight', p.specs.weight],
    ['Outer', p.specs.shell],
    ['Fit', isBoots ? 'True to size, EU sizing' : 'Oversized, built to layer'],
    ['Care', isBoots ? 'Brush dry, wax twice a season' : 'Wash cold, tumble dry low with two clean tennis balls'],
  ];

  root.innerHTML = '' +
    '<div class="pdp-top mono">' +
      '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Shop</a><span aria-hidden="true">/</span>' +
      '<a href="index.html#inventory" data-filter="' + e(p.type) + '">' + TYPE[p.type] + '</a><span aria-hidden="true">/</span>' +
      '<span aria-current="page">' + e(p.name) + '</span></nav>' +
      '<div class="pdp-steps"><a class="icon-btn" href="' + url(prev.id) + '" aria-label="Previous product: ' + e(prev.name) + '">' + K.icon.left + '</a>' +
      '<span>' + pad(idx + 1) + ' / ' + pad(n) + '</span>' +
      '<a class="icon-btn" href="' + url(next.id) + '" aria-label="Next product: ' + e(next.name) + '">' + K.icon.right + '</a></div>' +
    '</div>' +

    '<div class="pdp-grid">' +
      '<div class="pdp-thumbs">' + p.images.map(function (src, i) {
        return '<button type="button" class="pdp-thumb' + (i === 0 ? ' is-on' : '') + '" data-show="' + i + '" aria-label="Show image ' + (i + 1) + '"><span class="ph"><img src="' + K.img(src, 240) + '" alt=""></span></button>';
      }).join('') + '</div>' +

      '<div class="pdp-stage">' +
        '<div class="pdp-main" data-cursor="Zoom" tabindex="0" aria-label="' + e(p.name) + ' photos" role="region">' + p.images.map(function (src, i) {
          return '<div class="pdp-slide ph"><img src="' + K.img(src, 1500) + '" alt="' + e(p.name + ', ' + p.tag + ', photo ' + (i + 1)) + '"' + (i ? ' loading="lazy"' : '') + '></div>';
        }).join('') + '</div>' +
        '<div class="tag pdp-tag" aria-hidden="true">KØLD</div>' +
        '<span class="pdp-index mono" data-index>01 / ' + pad(p.images.length) + '</span>' +
        '<div class="pdp-arrows"><button class="icon-btn" type="button" data-step="-1" aria-label="Previous photo">' + K.icon.left + '</button>' +
        '<button class="icon-btn" type="button" data-step="1" aria-label="Next photo">' + K.icon.right + '</button></div>' +
        '<div class="pdp-dots" aria-hidden="true">' + p.images.map(function (_, i) { return '<i' + (i === 0 ? ' class="is-on"' : '') + '></i>'; }).join('') + '</div>' +
      '</div>' +

      '<div class="pdp-info">' +
        '<div>' +
          '<p class="mono mono-muted" style="margin:0">[ ' + e(p.line) + ' ] [ ' + TYPE[p.type] + ' ]</p>' +
          '<h1 class="display pdp-title">' + e(p.name) + '<sup class="tm">™</sup></h1>' +
          '<p class="pdp-tagline mono">' + e(p.tag) + '</p>' +
        '</div>' +
        '<p class="pdp-price">' + K.formatPrice(p.price) + '</p>' +
        '<div class="pdp-opt">' +
          '<div class="pdp-opt-head mono"><span>Colour</span><span data-color-name>' + e(p.colors[0].name) + '</span></div>' +
          '<div class="swatches" role="radiogroup" aria-label="Colour">' + p.colors.map(function (c, i) {
            return '<button type="button" class="sw" role="radio" aria-checked="' + (i === 0) + '" aria-label="' + e(c.name) + '" data-color="' + e(c.name) + '" style="--c:' + e(c.hex) + '"><i></i></button>';
          }).join('') + '</div>' +
        '</div>' +
        '<div class="pdp-opt">' +
          '<div class="pdp-opt-head mono"><span>Size</span><span class="mono-muted">' + (isBoots ? 'EU sizes' : 'Oversized: size down for a closer fit') + '</span></div>' +
          '<div class="sizes" role="radiogroup" aria-label="Size">' + p.sizes.map(function (s) {
            return '<button type="button" class="size" role="radio" aria-checked="false" data-size="' + e(s) + '">' + e(s) + '</button>';
          }).join('') + '</div>' +
          '<p class="size-msg mono" aria-live="polite"></p>' +
        '</div>' +
        '<div class="pdp-actions"><button class="btn btn-ghost" type="button" data-add data-magnetic="0.15">Add to cart</button>' +
        '<button class="btn btn-solid" type="button" data-buy data-magnetic="0.15">Buy now</button></div>' +
        '<ul class="pdp-perks mono"><li>Free shipping over $500</li><li>30-day returns</li><li>Free repairs for life</li></ul>' +
        '<div class="tabs">' +
          '<div class="tablist" role="tablist" aria-label="Product details">' +
            '<button class="tab" role="tab" id="t-about" aria-controls="p-about" aria-selected="true">About</button>' +
            '<button class="tab" role="tab" id="t-specs" aria-controls="p-specs" aria-selected="false" tabindex="-1">Specs</button>' +
            '<button class="tab" role="tab" id="t-ship" aria-controls="p-ship" aria-selected="false" tabindex="-1">Delivery</button>' +
            '<span class="tab-ink" aria-hidden="true"></span>' +
          '</div>' +
          '<div class="tabpanel" role="tabpanel" id="p-about" aria-labelledby="t-about"><p>' + e(p.desc) + '</p></div>' +
          '<div class="tabpanel" role="tabpanel" id="p-specs" aria-labelledby="t-specs" hidden><table class="spec-table"><tbody>' +
            specs.map(function (r) { return '<tr><th scope="row">' + e(r[0]) + '</th><td>' + e(r[1]) + '</td></tr>'; }).join('') +
          '</tbody></table></div>' +
          '<div class="tabpanel" role="tabpanel" id="p-ship" aria-labelledby="t-ship" hidden>' +
            '<p>Ships in 2–4 working days from our cold-storage warehouse in Tromsø. Free carbon-neutral shipping on orders over $500.</p>' +
            '<p>Returns are free for 30 days. Repairs are free for life: send it back, we fix it.</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<section class="pdp-more" aria-labelledby="more-title">' +
      '<div class="pdp-more-head"><h2 class="display" id="more-title" data-split="auto">You may also like</h2>' +
      '<a class="link-btn" href="index.html#inventory" data-filter="all">View all</a></div>' +
      '<div class="pdp-more-grid">' + related.map(K.renderCard).join('') + '</div>' +
    '</section>' +

    '<nav class="pdp-pager" aria-label="More products">' +
      '<a class="pager-prev" href="' + url(prev.id) + '"><span class="mono mono-muted">Previous</span><span class="display">' + e(prev.name) + '</span></a>' +
      '<a class="pager-next" href="' + url(next.id) + '"><span class="mono mono-muted">Next</span><span class="display">' + e(next.name) + '</span></a>' +
    '</nav>' +

    '<div class="buybar">' +
      '<button class="icon-btn" type="button" data-open-cart aria-label="Open cart">' + K.icon.bag + '<span class="cart-count" data-cart-count>0</span></button>' +
      '<button class="btn btn-ghost" type="button" data-add>Add to cart</button>' +
      '<button class="btn btn-solid" type="button" data-buy>Buy now</button>' +
    '</div>';

  // The buy bar has its own badge; sync it once (later changes are handled by ui.js).
  var count = K.cart.count(K.store.get());
  K.$$('[data-cart-count]').forEach(function (el) { el.textContent = count; el.classList.toggle('has-items', count > 0); });

  /* ── Gallery ─────────────────────────────────────────────────────────── */
  var main = K.$('.pdp-main', root);
  var slides = K.$$('.pdp-slide', main);
  var current = 0;

  function goTo(i) {
    current = (i + slides.length) % slides.length;
    main.scrollTo({ left: current * main.clientWidth, behavior: K.reduced ? 'auto' : 'smooth' });
    mark();
  }
  function mark() {
    K.$('[data-index]', root).textContent = pad(current + 1) + ' / ' + pad(slides.length);
    K.$$('.pdp-thumb', root).forEach(function (t, i) { t.classList.toggle('is-on', i === current); });
    K.$$('.pdp-dots i', root).forEach(function (d, i) { d.classList.toggle('is-on', i === current); });
  }
  var scrollTimer;
  main.addEventListener('scroll', function () {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function () {
      var i = Math.round(main.scrollLeft / main.clientWidth);
      if (i !== current) { current = i; mark(); }
    }, 60);
  }, { passive: true });
  main.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowRight') { ev.preventDefault(); goTo(current + 1); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); goTo(current - 1); }
  });

  // Hover zoom (fine pointers only)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    main.addEventListener('pointerenter', function () { main.classList.add('is-zoom'); });
    main.addEventListener('pointerleave', function () { main.classList.remove('is-zoom'); });
    main.addEventListener('pointermove', function (ev) {
      var r = main.getBoundingClientRect();
      var img = slides[current].querySelector('img');
      img.style.transformOrigin = ((ev.clientX - r.left) / r.width * 100).toFixed(1) + '% ' + ((ev.clientY - r.top) / r.height * 100).toFixed(1) + '%';
    });
  }

  /* ── Choices + actions ───────────────────────────────────────────────── */
  var choice = { color: p.colors[0].name, size: null };
  var sizesEl = K.$('.sizes', root);
  var msg = K.$('.size-msg', root);

  function needSize() {
    sizesEl.classList.remove('needs-size');
    void sizesEl.offsetWidth;
    sizesEl.classList.add('needs-size');
    msg.textContent = 'Choose a size first';
    if (window.innerWidth < 900) K.scrollTo(sizesEl, { offset: -140 });
    K.$('.size', sizesEl).focus({ preventScroll: true });
  }
  function add() {
    if (!choice.size) { needSize(); return false; }
    K.addToCart(p.id, choice.size, choice.color);
    return true;
  }

  root.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-show],[data-step],[data-color],[data-size],[data-add],[data-buy],.tab');
    if (!t) return;
    if (t.hasAttribute('data-show')) goTo(Number(t.getAttribute('data-show')));
    if (t.hasAttribute('data-step')) goTo(current + Number(t.getAttribute('data-step')));
    if (t.classList.contains('sw')) {
      choice.color = t.getAttribute('data-color');
      K.$$('.sw', root).forEach(function (b) { b.setAttribute('aria-checked', b === t); });
      K.$('[data-color-name]', root).textContent = choice.color;
    }
    if (t.classList.contains('size')) {
      choice.size = t.getAttribute('data-size');
      K.$$('.size', root).forEach(function (b) { b.setAttribute('aria-checked', b === t); });
      sizesEl.classList.remove('needs-size');
      msg.textContent = '';
    }
    if (t.hasAttribute('data-add')) add();
    if (t.hasAttribute('data-buy')) { if (add()) K.openCart(); }
    if (t.classList.contains('tab')) selectTab(t);
  });

  /* ── Tabs ────────────────────────────────────────────────────────────── */
  var tabs = K.$$('.tab', root);
  var ink = K.$('.tab-ink', root);
  function moveInk(t) { ink.style.width = t.offsetWidth + 'px'; ink.style.transform = 'translateX(' + t.offsetLeft + 'px)'; }
  function selectTab(t) {
    tabs.forEach(function (b) {
      var on = b === t;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      K.$('#' + b.getAttribute('aria-controls')).hidden = !on;
    });
    moveInk(t);
  }
  K.$('.tablist', root).addEventListener('keydown', function (ev) {
    var i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      ev.preventDefault();
      var t = tabs[(i + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      t.focus();
      selectTab(t);
    }
  });
  window.addEventListener('resize', function () { moveInk(K.$('.tab[aria-selected="true"]', root)); });

  /* ── Motion ──────────────────────────────────────────────────────────── */
  K.ready(function () {
    moveInk(tabs[0]);
    if (!anim) return;
    var tl = gsap.timeline();
    tl.from(K.split(K.$('.pdp-title', root)), { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.06 }, 0)
      .fromTo('.pdp-stage', { clipPath: 'inset(100% -12% 0% -12%)' }, { clipPath: 'inset(-12% -12% -12% -12%)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
      .from(slides[0].querySelector('img'), { scale: 1.35, duration: 2, ease: 'expo.out' }, 0.15)
      .from('.pdp-tag', { opacity: 0, scale: 0.7, rotate: -26, duration: 1.4, ease: 'expo.out' }, 0.6)
      .from('.pdp-thumb, .pdp-top, .pdp-info > *', { y: 22, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.05, clearProps: 'transform,opacity' }, 0.35);
    if (window.ScrollTrigger) {
      gsap.from('.pdp-pager .display', {
        yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1,
        scrollTrigger: { trigger: '.pdp-pager', start: 'top 90%' },
      });
    }
  });
})();
