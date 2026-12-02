/* KØLD — product data. Browser: window.KOLD · Node: module.exports
 * Photos: Unsplash (free license), stored in img/<id>.jpg. To use your own photo,
 * put a local path like "img/aurora-1.jpg" (or a full URL) instead of the id. */
(function (root) {
  'use strict';

  var KOLD = (typeof window !== 'undefined' && window.KOLD) || {};

  /* ── Author credit shown in the footer — replace with your name and contact ── */
  KOLD.AUTHOR_NAME = 'Andrey';
  KOLD.AUTHOR_URL = 'https://t.me/andrey_zhukovsky15';

  /** Local image path for a photo id; full URLs and paths pass through unchanged. */
  KOLD.img = function (src) {
    if (/^(https?:)?\/\/|\//.test(src) || /\.(jpe?g|png|webp|avif)$/i.test(src)) return src;
    return 'img/' + src + '.jpg';
  };

  KOLD.media = {
    heroMountain: '1477468572316-36979010099d',
    finalMountain: '1493767147706-462e7ec5ef11',
    peakBw: '1559208722-abb22e0e918e',
    mannequin: '1715607526764-dfb4d591d958',
    lookbook: [
      { src: '1764938375448-82c63f4c85f2', caption: 'Whiteout / Field test 07' },
      { src: '1611747582190-feff22542ba1', caption: 'Icefield / Treeline' },
      { src: '1795588351763-a9dd1758460d', caption: 'Summit / Inverted' },
      { src: '1793383827703-e4e0c980cda8', caption: 'Night Ops / 02:40 AM' },
      { src: '1704989983343-21476626a16a', caption: 'Drift / Silence' },
      { src: '1768944484224-c63960cbdcbd', caption: 'Summit / Wind −32°' },
      { src: '1611025504703-8c143abe6996', caption: 'Icefield / Long form' },
      { src: '1769689388217-c3c8fec7099d', caption: 'Void / Gloss study' },
    ],
  };

  KOLD.products = [
    {
      id: 'aurora', name: 'Aurora', line: 'Arctic 01', type: 'puffer', tag: 'Insulated puffer jacket',
      price: 899.99,
      colors: [{ name: 'Polar White', hex: '#eef2f6' }, { name: 'Glacier Blue', hex: '#9fb8d0' }],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      images: ['1643308002103-f5323c0afa01', '1643308003721-aa0440f10c9b', '1643308002958-6fc02613aa5c'],
      desc: 'Our flagship. A high-loft box-baffle puffer engineered for still, dry cold. Oversized through the body, cut to layer over everything you own, built to disappear when the temperature drops.',
      specs: { temp: '−30°C', fill: '850 FP responsibly sourced down', weight: '1.18 kg', shell: '20D ripstop nylon, DWR' },
    },
    {
      id: 'void', name: 'Void', line: 'Arctic 01', type: 'puffer', tag: 'High-gloss puffer jacket',
      price: 1149.0,
      colors: [{ name: 'Void Black', hex: '#14181d' }, { name: 'Silver', hex: '#b9c3cc' }],
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['1769689388217-c3c8fec7099d', '1769689387719-f11faac08cbe', '1769689387692-82b45df49791', '1769689387681-42b8a41fa2de'],
      desc: 'A liquid-gloss shell that sheds snow on contact. Stand collar, storm hood stowed inside, two-way zip. Reflects the city at night; reflects the sun on a glacier.',
      specs: { temp: '−25°C', fill: '800 FP down', weight: '1.05 kg', shell: 'Laminated gloss nylon' },
    },
    {
      id: 'night-ops', name: 'Night Ops', line: 'Cold Ops', type: 'puffer', tag: 'Hooded puffer jacket',
      price: 999.99,
      colors: [{ name: 'Deep Navy', hex: '#1c2a3d' }, { name: 'Black', hex: '#0f1216' }],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      images: ['1793383827659-415ed619a366', '1793383827703-e4e0c980cda8', '1793383827591-04f5cbd6ef0f', '1793383828034-7cc59606dc6f'],
      desc: 'Built for the hours nobody else is outside. Matte face fabric, fixed insulated hood and a low-visibility profile for the long night shift above the cloud line.',
      specs: { temp: '−28°C', fill: '800 FP down', weight: '1.10 kg', shell: 'Matte 40D nylon, DWR' },
    },
    {
      id: 'polar', name: 'Polar', line: 'Arctic 01', type: 'puffer', tag: 'Cloud puffer jacket',
      price: 849.99,
      colors: [{ name: 'Cloud White', hex: '#f1f3f5' }, { name: 'Frost Grey', hex: '#c5ced6' }],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      images: ['1678884399113-0a2b079a31f5', '1762288179307-80587b5ea4c2'],
      desc: 'Soft volume, zero weight. A cropped cloud silhouette with channel quilting and a high, wind-blocking collar.',
      specs: { temp: '−20°C', fill: '750 FP down', weight: '0.92 kg', shell: 'Brushed 30D nylon' },
    },
    {
      id: 'whiteout', name: 'Whiteout', line: 'Cold Ops', type: 'shell', tag: 'Ops shell jacket',
      price: 1299.0,
      colors: [{ name: 'Arctic Black', hex: '#161a1f' }, { name: 'Snow', hex: '#e9edf1' }],
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['1764938375528-befc15f76047', '1764938375448-82c63f4c85f2', '1764938375897-3aa45c85e34e'],
      desc: 'A three-layer hard shell for zero-visibility days. Taped seams, helmet-compatible hood, pit zips and a face-guard collar that meets your goggles.',
      specs: { temp: 'Shell / layer', fill: 'None — layering system', weight: '0.64 kg', shell: '3L waterproof membrane 28k/28k' },
    },
    {
      id: 'icefield', name: 'Icefield', line: 'Expedition', type: 'parka', tag: 'Expedition parka',
      price: 1399.0,
      colors: [{ name: 'Snow', hex: '#eef1f4' }, { name: 'Ice Blue', hex: '#a7bfd6' }],
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['1611747582190-feff22542ba1', '1612853594888-035446aace68'],
      desc: 'Our warmest piece. A below-knee expedition parka with a tunnel hood, internal harness straps and enough fill to sleep in.',
      specs: { temp: '−45°C', fill: '900 FP down', weight: '1.65 kg', shell: '2L windproof nylon' },
    },
    {
      id: 'drift', name: 'Drift', line: 'Expedition', type: 'parka', tag: 'Hooded down parka',
      price: 1099.0,
      colors: [{ name: 'Fog', hex: '#b9c1c8' }, { name: 'Graphite', hex: '#3b434b' }],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      images: ['1767257586789-3b5d09748311', '1666087463500-170368bb7a4b'],
      desc: 'Mid-length, oversized, quiet. A hooded down parka for drifting between basecamp and the city without changing anything.',
      specs: { temp: '−32°C', fill: '850 FP down', weight: '1.40 kg', shell: 'Recycled 40D nylon' },
    },
    {
      id: 'summit', name: 'Summit', line: 'Alpine', type: 'shell', tag: 'Alpine shell jacket',
      price: 749.99,
      colors: [{ name: 'Glacier', hex: '#8fa9c2' }, { name: 'Ember', hex: '#7a4b35' }],
      sizes: ['S', 'M', 'L', 'XL'],
      images: ['1768944484224-c63960cbdcbd', '1795588351763-a9dd1758460d'],
      desc: 'Fast and light for the last 500 metres. Stretch-woven alpine shell with a fitted hood, a transceiver chest pocket and nothing you do not need.',
      specs: { temp: 'Shell / layer', fill: 'None — layering system', weight: '0.48 kg', shell: '3L stretch membrane 20k/20k' },
    },
    {
      id: 'tundra', name: 'Tundra', line: 'Footwear', type: 'boots', tag: 'Insulated snow boot',
      price: 459.99,
      colors: [{ name: 'Ice Blue', hex: '#a9c3db' }, { name: 'Black', hex: '#111418' }],
      sizes: ['40', '41', '42', '43', '44', '45'],
      images: ['1768699143835-15217d5d5a57', '1613662083544-555669c31a3c'],
      desc: 'A puffer for your feet. Quilted insulated upper, sealed lower and a deep-lug sole that holds on packed ice.',
      specs: { temp: '−35°C', fill: '400 g synthetic insulation', weight: '1.30 kg / pair', shell: 'Waterproof nylon + rubber' },
    },
    {
      id: 'basecamp', name: 'Basecamp', line: 'Footwear', type: 'boots', tag: 'Leather mountain boot',
      price: 389.99,
      colors: [{ name: 'Tobacco', hex: '#6a4a33' }, { name: 'Slate', hex: '#4a5560' }],
      sizes: ['40', '41', '42', '43', '44', '45'],
      images: ['1520718458542-6208153eb61a', '1768155376869-c07db06f2c47'],
      desc: 'Full-grain leather, shearling lining, built to be resoled. The boot you will still be wearing in 2040.',
      specs: { temp: '−25°C', fill: 'Shearling lining', weight: '1.55 kg / pair', shell: 'Waxed full-grain leather' },
    },
  ];

  KOLD.getProduct = function (id) {
    return KOLD.products.find(function (p) { return p.id === id; });
  };

  var priceFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  KOLD.formatPrice = function (n) { return priceFormat.format(n); };

  if (typeof module !== 'undefined' && module.exports) module.exports = KOLD;
  else root.KOLD = KOLD;
})(typeof window !== 'undefined' ? window : this);
