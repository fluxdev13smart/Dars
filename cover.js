/* Dars — generated Islamic-geometry covers.
   Every cover is drawn from code: a tiled eight-point-star lattice, a framed medallion
   with a rotating star ring, and Arabic-Indic numerals. Colours come from the course. */
(function (g) {
  'use strict';

  var GOLD = '#e3c27c', GOLD2 = '#f6e4b0';

  var PALETTES = [
    { n: 'emerald',  c1: '#1b7466', c2: '#052622', ac: '#6fe0c2' },
    { n: 'lapis',    c1: '#2a58a8', c2: '#081a40', ac: '#9cc4ff' },
    { n: 'ruby',     c1: '#962f4c', c2: '#2a0a16', ac: '#ffa9bd' },
    { n: 'amethyst', c1: '#6540a3', c2: '#1a0c35', ac: '#d2b6ff' },
    { n: 'bronze',   c1: '#a8702f', c2: '#321d09', ac: '#ffd896' },
    { n: 'teal',     c1: '#1f8793', c2: '#06232a', ac: '#96eef5' },
    { n: 'olive',    c1: '#667f35', c2: '#18220d', ac: '#d6ec9a' }
  ];

  function hash(s) {
    s = String(s);
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function pal(seed) { return PALETTES[hash(seed) % PALETTES.length]; }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function arDigits(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }

  function pt(cx, cy, r, a) { return (cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2); }

  // alternating outer/inner radius star with n points
  function star(cx, cy, R, r, n, rot) {
    var p = [];
    for (var i = 0; i < n * 2; i++) p.push(pt(cx, cy, i % 2 ? r : R, (rot || 0) + Math.PI * i / n - Math.PI / 2));
    return p.join(' ');
  }
  // regular polygon
  function ngon(cx, cy, R, n, rot) {
    var p = [];
    for (var i = 0; i < n; i++) p.push(pt(cx, cy, R, (rot || 0) + 2 * Math.PI * i / n - Math.PI / 2));
    return p.join(' ');
  }

  var counter = 0;

  /* o: { seed, kind:'track'|'book', num, title, mini } */
  function svg(o, extra) {
    extra = extra || {};
    var p = pal(o.seed), id = 'k' + (counter++), book = o.kind === 'book';
    var num = o.num || 0;
    var n = [16, 12, 14, 10][num % 4];
    var cx = 200, cy = book ? 196 : 190;
    var out = [];

    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"' +
      (extra.size ? ' width="' + extra.size + '" height="' + extra.size + '"' : '') +
      ' role="img" aria-hidden="true">');
    out.push('<defs>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p.c1 + '"/><stop offset="1" stop-color="' + p.c2 + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g" cx="50%" cy="46%" r="55%"><stop offset="0" stop-color="' + p.ac + '" stop-opacity=".34"/><stop offset="1" stop-color="' + p.ac + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'f" cx="50%" cy="46%" r="62%"><stop offset="0" stop-color="' + p.c2 + '" stop-opacity=".78"/><stop offset=".55" stop-color="' + p.c2 + '" stop-opacity=".25"/><stop offset="1" stop-color="' + p.c2 + '" stop-opacity="0"/></radialGradient>' +
      '<pattern id="' + id + 'p" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(' + ((num % 2) * 0) + ')">' +
        '<g fill="none" stroke="' + GOLD + '" stroke-opacity=".24" stroke-width="1">' +
          '<rect x="8" y="8" width="40" height="40"/>' +
          '<rect x="8" y="8" width="40" height="40" transform="rotate(45 28 28)"/>' +
          '<circle cx="28" cy="28" r="9"/>' +
        '</g>' +
      '</pattern>' +
    '</defs>');

    out.push('<rect width="400" height="400" fill="url(#' + id + 'b)"/>');
    if (!o.mini) out.push('<rect width="400" height="400" fill="url(#' + id + 'p)"/>');
    out.push('<rect width="400" height="400" fill="url(#' + id + 'f)"/>');
    out.push('<rect width="400" height="400" fill="url(#' + id + 'g)"/>');

    // frame
    out.push('<rect x="14" y="14" width="372" height="372" rx="26" fill="none" stroke="' + GOLD + '" stroke-opacity=".8" stroke-width="1.6"/>');
    out.push('<rect x="25" y="25" width="350" height="350" rx="18" fill="none" stroke="' + GOLD + '" stroke-opacity=".32" stroke-width="1"/>');
    [[40, 40], [360, 40], [40, 360], [360, 360]].forEach(function (c) {
      out.push('<polygon points="' + star(c[0], c[1], 9, 4.2, 8, 0) + '" fill="' + GOLD + '" fill-opacity=".85"/>');
    });

    // finial at the top
    out.push('<polygon points="' + star(200, 50, 13, 6, 8, Math.PI / 8) + '" fill="none" stroke="' + GOLD2 + '" stroke-opacity=".85" stroke-width="1.3"/>');
    out.push('<circle cx="200" cy="50" r="2.4" fill="' + GOLD2 + '"/>');

    // medallion
    out.push('<g transform="translate(' + cx + ' ' + cy + ') scale(.94) translate(' + (-cx) + ' ' + (-cy) + ')">');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="128" fill="' + p.c2 + '" fill-opacity=".74" stroke="' + GOLD + '" stroke-width="1.6"/>');
    out.push('<g class="rot" style="transform-origin:' + cx + 'px ' + cy + 'px">');
    out.push('<polygon points="' + star(cx, cy, 121, 99, n, 0) + '" fill="none" stroke="' + GOLD + '" stroke-opacity=".75" stroke-width="1.2"/>');
    out.push('<polygon points="' + ngon(cx, cy, 94, 4, 0) + '" fill="' + p.ac + '" fill-opacity=".09" stroke="' + GOLD + '" stroke-opacity=".9" stroke-width="1.3"/>');
    out.push('<polygon points="' + ngon(cx, cy, 94, 4, Math.PI / 4) + '" fill="' + p.ac + '" fill-opacity=".09" stroke="' + GOLD + '" stroke-opacity=".9" stroke-width="1.3"/>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="75" fill="none" stroke="' + GOLD + '" stroke-opacity=".5" stroke-width="1.2" stroke-dasharray="2 7" stroke-linecap="round"/>');
    out.push('</g>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="60" fill="' + p.c1 + '" stroke="' + GOLD2 + '" stroke-opacity=".9" stroke-width="1.4"/>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="54" fill="none" stroke="' + GOLD + '" stroke-opacity=".4" stroke-width="1"/>');
    out.push('</g>');

    var serif = "'Aref Ruqaa','Noto Naskh Arabic','Amiri',serif";
    if (book) {
      out.push('<text x="' + cx + '" y="' + (cy + 12) + '" text-anchor="middle" font-family="' + serif + '" font-size="36" fill="' + GOLD2 + '">العربية</text>');
      var title = String(o.title || '').trim();
      if (title.length > 24) title = title.slice(0, 23) + '…';
      out.push('<line x1="96" y1="338" x2="150" y2="338" stroke="' + GOLD + '" stroke-opacity=".5"/>');
      out.push('<line x1="250" y1="338" x2="304" y2="338" stroke="' + GOLD + '" stroke-opacity=".5"/>');
      out.push('<circle cx="200" cy="338" r="3" fill="' + GOLD + '"/>');
      if (title) out.push('<text x="200" y="368" text-anchor="middle" font-family="Figtree,Vazirmatn,system-ui,sans-serif" font-weight="600" font-size="22" fill="' + GOLD2 + '">' + esc(title) + '</text>');
    } else {
      var label = arDigits(o.num == null ? 1 : o.num);
      var fs = label.length > 2 ? 44 : label.length > 1 ? 58 : 70;
      out.push('<text x="' + cx + '" y="' + (cy + fs * 0.32) + '" text-anchor="middle" font-family="' + serif + '" font-size="' + fs + '" fill="' + GOLD2 + '">' + label + '</text>');
      out.push('<line x1="96" y1="346" x2="150" y2="346" stroke="' + GOLD + '" stroke-opacity=".5"/>');
      out.push('<line x1="250" y1="346" x2="304" y2="346" stroke="' + GOLD + '" stroke-opacity=".5"/>');
      out.push('<text x="200" y="356" text-anchor="middle" font-family="' + serif + '" font-size="34" fill="' + GOLD2 + '">درس</text>');
    }
    out.push('</svg>');
    return out.join('');
  }

  var urlCache = {};
  function url(o) {
    var k = [o.seed, o.kind, o.num, o.title, o.mini ? 1 : 0].join('|');
    if (urlCache[k]) return urlCache[k];
    if (typeof Blob === 'undefined') return '';
    var u = URL.createObjectURL(new Blob([svg(o)], { type: 'image/svg+xml;charset=utf-8' }));
    urlCache[k] = u;
    return u;
  }

  var pngCache = {};
  function png(o, size) {
    size = size || 512;
    var k = [o.seed, o.kind, o.num, size].join('|');
    if (pngCache[k]) return pngCache[k];
    pngCache[k] = new Promise(function (resolve, reject) {
      var s = svg({ seed: o.seed, kind: o.kind, num: o.num, title: o.title, mini: true }, { size: size });
      var u = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml;charset=utf-8' }));
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas');
        c.width = c.height = size;
        c.getContext('2d').drawImage(img, 0, 0, size, size);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? resolve(URL.createObjectURL(b)) : reject(new Error('png')); }, 'image/png');
      };
      img.onerror = function () { URL.revokeObjectURL(u); reject(new Error('img')); };
      img.src = u;
    });
    return pngCache[k];
  }

  /* App icon. maskable = full-bleed with a smaller medallion inside the safe zone. */
  function iconSVG(maskable) {
    var p = PALETTES[0], cx = 256, cy = 256, k = maskable ? 0.64 : 0.82;
    var out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">'];
    out.push('<defs><radialGradient id="a" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#17463f"/><stop offset="1" stop-color="#071315"/></radialGradient>' +
      '<radialGradient id="b" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + p.ac + '" stop-opacity=".32"/><stop offset="1" stop-color="' + p.ac + '" stop-opacity="0"/></radialGradient></defs>');
    out.push('<rect width="512" height="512"' + (maskable ? '' : ' rx="112"') + ' fill="url(#a)"/>');
    out.push('<rect width="512" height="512" fill="url(#b)"/>');
    out.push('<g transform="translate(' + cx + ' ' + cy + ') scale(' + k + ') translate(' + (-cx) + ' ' + (-cy) + ')">');
    out.push('<circle cx="256" cy="256" r="196" fill="#06201d" fill-opacity=".7" stroke="' + GOLD + '" stroke-width="5"/>');
    out.push('<polygon points="' + star(256, 256, 186, 150, 16, 0) + '" fill="none" stroke="' + GOLD + '" stroke-opacity=".85" stroke-width="4"/>');
    out.push('<polygon points="' + ngon(256, 256, 144, 4, 0) + '" fill="' + p.ac + '" fill-opacity=".12" stroke="' + GOLD2 + '" stroke-width="5"/>');
    out.push('<polygon points="' + ngon(256, 256, 144, 4, Math.PI / 4) + '" fill="' + p.ac + '" fill-opacity=".12" stroke="' + GOLD2 + '" stroke-width="5"/>');
    out.push('<circle cx="256" cy="256" r="84" fill="' + p.c1 + '" stroke="' + GOLD2 + '" stroke-width="5"/>');
    out.push('<text x="256" y="288" text-anchor="middle" font-family="Noto Naskh Arabic,Amiri,serif" font-size="96" fill="' + GOLD2 + '">درس</text>');
    out.push('</g></svg>');
    return out.join('');
  }

  g.Cover = { svg: svg, url: url, png: png, iconSVG: iconSVG, arDigits: arDigits, pal: pal };
})(typeof window !== 'undefined' ? window : globalThis);
