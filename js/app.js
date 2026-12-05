/* RIDERS — landing · G31 Mendonca y Zeiguer
   Un solo archivo para las dos páginas: cada bloque se ejecuta solo si su sección existe. */
(function () {
  'use strict';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = { azul: '#1428C0', lima: '#D7ED32', rosa: '#ED8DBD', fucsia: '#DF008C', turq: '#45C6AC', blanco: '#F4F4EF', tinta: '#141416', madera: '#C8955C' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var mouse = { x: innerWidth / 2, y: innerHeight / 2, still: 0 };
  function onVisible(el, cb, opts) {
    if (!el) return;
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting, e); }); }, opts || { threshold: 0 }).observe(el);
  }

  /* ---------- cursor ---------- */
  var cur = $('#cur'), ring = $('#curRing'), rx = mouse.x, ry = mouse.y;
  addEventListener('pointermove', function (e) {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.still = 0;
    if (cur) cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)';
  }, { passive: true });
  if (ring) (function loop() {
    rx = lerp(rx, mouse.x, 0.18); ry = lerp(ry, mouse.y, 0.18);
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
    requestAnimationFrame(loop);
  })();
  document.addEventListener('pointerover', function (e) {
    if (!ring) return;
    var big = e.target.closest && e.target.closest('.zoom, .fgrid button, .tilt, .hcard img');
    ring.classList.toggle('big', !!big); ring.textContent = big ? 'VER' : '';
  });

  /* ---------- barra de recorrido + nav ---------- */
  var routeI = $('#route i'), nav = $('nav.top'), lastY = 0, hasHero = !!$('#hero');
  function onScroll() {
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (routeI) routeI.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    if (nav) {
      if (hasHero) nav.classList.toggle('solid', y > innerHeight * 0.7);
      nav.classList.toggle('hide', y > lastY && y > innerHeight);
    }
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var links = $$('nav.top ul a[href^="#"]');
  links.forEach(function (a) {
    onVisible($(a.getAttribute('href')), function (v) {
      if (v) { links.forEach(function (l) { l.classList.remove('on'); }); a.classList.add('on'); }
    }, { rootMargin: '-45% 0px -50% 0px' });
  });

  /* ---------- revelados y contadores ---------- */
  var rio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
  }, { threshold: 0.15 });
  $$('.rv').forEach(function (el) { rio.observe(el); });
  function countUp(el) {
    var to = parseFloat(el.dataset.count), pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = performance.now(), dur = RM ? 1 : 1400;
    (function step(t) {
      var k = clamp((t - t0) / dur, 0, 1); k = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + Math.round(to * k).toLocaleString('es-AR') + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(function (el) { cio.observe(el); });

  /* ---------- HERO: repartidores en una grilla a 45° ---------- */
  (function hero() {
    var cv = $('#heroCanvas'); if (!cv) return;
    var ctx = cv.getContext('2d'), W, H, riders = [], ang = -Math.PI / 4, ca = Math.cos(ang), sa = Math.sin(ang), G = 72, on = true, pause = { x: 0, y: 0, t: 0 };
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    size(); addEventListener('resize', size);
    var R = Math.ceil(Math.hypot(innerWidth, innerHeight) / 2 / G) + 1;
    function xy(u, v) { return [u * ca - v * sa + W / 2, u * sa + v * ca + H / 2]; }
    function nr() { var h = Math.random() < 0.5; return { u: (Math.floor(Math.random() * 2 * R) - R) * G, v: (Math.floor(Math.random() * 2 * R) - R) * G, d: h ? [Math.random() < 0.5 ? 1 : -1, 0] : [0, Math.random() < 0.5 ? 1 : -1], s: 0.8 + Math.random() * 1.4, tr: [], w: 0 }; }
    for (var i = 0; i < 90; i++) riders.push(nr());
    onVisible($('#hero'), function (v) { on = v; });
    function frame(t) {
      requestAnimationFrame(frame); if (!on) return;
      mouse.still++;
      var r = cv.getBoundingClientRect(), px = mouse.x - r.left, py = mouse.y - r.top;
      if (mouse.still > 25 && py > 0 && py < H) { pause.x = px; pause.y = py; pause.t = Math.min(pause.t + 0.03, 1); } else pause.t = Math.max(pause.t - 0.03, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1; ctx.beginPath();
      for (var k = -R; k <= R; k++) { var a = xy(k * G, -R * G), b = xy(k * G, R * G); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); a = xy(-R * G, k * G); b = xy(R * G, k * G); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      ctx.stroke();
      if (pause.t > 0) {
        var pr = 64 + Math.sin(t / 300) * 5;
        ctx.fillStyle = 'rgba(223,0,140,' + 0.2 * pause.t + ')'; ctx.beginPath(); ctx.arc(pause.x, pause.y, pr, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(215,237,50,' + pause.t + ')'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(pause.x, pause.y, pr, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(215,237,50,' + pause.t + ')'; ctx.font = '700 10px "Roboto Mono",monospace'; ctx.fillText('PAUSA', pause.x - 16, pause.y - pr - 8);
      }
      riders.forEach(function (q) {
        var p = xy(q.u, q.v), near = pause.t > 0.3 && Math.hypot(p[0] - pause.x, p[1] - pause.y) < 64;
        if (q.w > 0) q.w--;
        else if (near && Math.random() < 0.03) q.w = 140 + Math.random() * 200;
        else {
          q.u += q.d[0] * q.s; q.v += q.d[1] * q.s;
          if (Math.abs(q.u % G) < q.s && Math.abs(q.v % G) < q.s && Math.random() < 0.25) { q.u = Math.round(q.u / G) * G; q.v = Math.round(q.v / G) * G; q.d = q.d[0] ? [0, Math.random() < 0.5 ? 1 : -1] : [Math.random() < 0.5 ? 1 : -1, 0]; }
          if (Math.abs(q.u) > R * G || Math.abs(q.v) > R * G) { var n = nr(); q.u = n.u; q.v = n.v; q.d = n.d; q.tr = []; }
        }
        p = xy(q.u, q.v); q.tr.push(p); if (q.tr.length > 16) q.tr.shift();
        if (!RM && q.w === 0 && q.tr.length > 1) { ctx.strokeStyle = 'rgba(215,237,50,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q.tr[0][0], q.tr[0][1]); for (var j = 1; j < q.tr.length; j++) ctx.lineTo(q.tr[j][0], q.tr[j][1]); ctx.stroke(); }
        ctx.fillStyle = q.w > 0 ? C.rosa : C.lima; ctx.beginPath(); ctx.arc(p[0], p[1], q.w > 0 ? 3.5 : 2.4, 0, 7); ctx.fill();
      });
    }
    requestAnimationFrame(frame);
  })();

  /* ---------- VIDEO: aviso si todavía no está el archivo ---------- */
  (function video() {
    var box = $('#vid'); if (!box) return;
    var v = $('video', box), srcs = $$('source', v);
    if (srcs.length) srcs[srcs.length - 1].addEventListener('error', function () { box.classList.add('nofile'); });
    v.addEventListener('error', function () { box.classList.add('nofile'); });
  })();

  /* ---------- 04 · DEL CUADRO AL MÓDULO (animación con el scroll) ---------- */
  (function origen() {
    var sec = $('#origen'), svg = $('#origenSvg'); if (!sec || !svg) return;
    var A = [290, 400], B = [430, 215], Cc = [650, 195], D = [672, 262], E = [470, 410], M = [571, 336];
    var frame1 = [A, A, B, B, B, E], frame2 = [B, Cc, D, M, E, E];
    function tf(pts, ox, oy, s) { return pts.map(function (p) { return [ox + p[0] * s, oy + p[1] * s]; }); }
    var L = [[0, 89], [0, 78], [67, 11], [67, 0], [106, 0], [106, 89]], Rr = [[106, 0], [212, 0], [212, 11], [145, 78], [145, 89], [106, 89]];
    var modL = tf(L, 224, 194, 2.6), modR = tf(Rr, 224, 194, 2.6);
    var logoL = [[0, 64], [0, 32], [0, 0], [84, 0], [84, 14], [34, 64]].map(function (p) { return [p[0] + 120, p[1] + 210]; });
    var logoR = [[726, 136], [760, 136], [760, 168], [760, 200], [676, 200], [676, 186]].map(function (p) { return [p[0] + 120, p[1] + 210]; });
    function mix(a, b, k) { return a.map(function (p, i) { return [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]; }); }
    function pts(a, dx) { return a.map(function (p) { return (p[0] + (dx || 0)).toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
    function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
    function mixC(a, b, k) { var x = hex(a), y = hex(b); return 'rgb(' + x.map(function (v, i) { return Math.round(lerp(v, y[i], k)); }).join(',') + ')'; }
    // bici (detalles que no son el cuadro)
    var spokes = '';
    [[290, 400], [710, 400]].forEach(function (w) { for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; spokes += '<line x1="' + w[0] + '" y1="' + w[1] + '" x2="' + (w[0] + Math.cos(a) * 112) + '" y2="' + (w[1] + Math.sin(a) * 112) + '" pathLength="1"/>'; } });
    var bike = '<g id="oBike" fill="none" stroke="' + C.azul + '" stroke-linecap="round" stroke-linejoin="round">' +
      '<circle cx="290" cy="400" r="120" stroke-width="10" pathLength="1"/><circle cx="710" cy="400" r="120" stroke-width="10" pathLength="1"/>' +
      '<g stroke-width="1.5">' + spokes + '</g>' +
      '<line x1="672" y1="262" x2="710" y2="400" stroke-width="7" pathLength="1"/>' +
      '<line x1="430" y1="215" x2="438" y2="182" stroke-width="6" pathLength="1"/><line x1="410" y1="178" x2="470" y2="178" stroke-width="9" pathLength="1"/>' +
      '<line x1="650" y1="195" x2="660" y2="162" stroke-width="6" pathLength="1"/><line x1="645" y1="160" x2="695" y2="154" stroke-width="7" pathLength="1"/>' +
      '<circle cx="470" cy="410" r="24" stroke-width="4" pathLength="1"/><line x1="470" y1="410" x2="488" y2="448" stroke-width="5" pathLength="1"/>' +
      '</g>';
    var burst = '<g id="oBurst" stroke="' + C.fucsia + '" stroke-width="6" stroke-linecap="square" opacity="0">';
    [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0]].forEach(function (d) { var cx = 500 + d[0] * 330, cy = 310 + d[1] * 150; burst += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + d[0] * 40) + '" y2="' + (cy + d[1] * (d[1] ? 30 : 0)) + '"/>'; });
    burst += '</g>';
    var chain = '<g id="oChain" opacity="0">', cs = 0.27;
    [170, 500, 830].forEach(function (cx, i) {
      var ox = cx - 106 * 2.6 * cs, oy = 310 - 44.5 * 2.6 * cs;
      var l = tf(L, ox, oy, 2.6 * cs), r = tf(Rr, ox, oy, 2.6 * cs);
      chain += '<polygon points="' + pts(l) + '" fill="' + (i === 1 ? C.lima : C.azul) + '"/><polygon points="' + pts(r) + '" fill="' + (i === 1 ? C.azul : C.lima) + '"/>';
    });
    for (var s = 0; s < 2; s++) for (var k = 0; k < 5; k++) chain += '<rect class="slat" x="' + (s ? 586 : 256) + '" y="' + (282 + k * 12) + '" width="158" height="7" fill="' + C.madera + '" opacity="0"/>';
    chain += '<text x="500" y="420" text-anchor="middle" font-family="Roboto Mono" font-size="16" fill="' + C.tinta + '">módulo · listones · módulo · listones · módulo</text></g>';
    svg.innerHTML = bike +
      '<polygon id="oL" fill="' + C.azul + '" fill-opacity="0" stroke="' + C.azul + '" stroke-width="7" stroke-linejoin="round" pathLength="1"/>' +
      '<polygon id="oR" fill="' + C.lima + '" fill-opacity="0" stroke="' + C.azul + '" stroke-width="7" stroke-linejoin="round" pathLength="1"/>' +
      burst + chain +
      '<text id="oTxt" x="500" y="344" text-anchor="middle" font-family="Panchang, sans-serif" font-weight="700" font-size="104" textLength="600" lengthAdjust="spacingAndGlyphs" fill="#fff" opacity="0">RIDERS</text>';
    var bikeEls = $$('#oBike > *, #oBike line, #oBike circle', svg), oBike = $('#oBike', svg), oL = $('#oL', svg), oR = $('#oR', svg), oBurst = $('#oBurst', svg), oChain = $('#oChain', svg), slats = $$('.slat', svg), oTxt = $('#oTxt', svg);
    bikeEls.concat([oL, oR]).forEach(function (el) { el.setAttribute('stroke-dasharray', '1'); });
    var steps = $$('#ostep li'), bar = $('#obar');
    function draw(p) {
      var k1 = RM ? 1 : seg(p, 0, 0.12);
      bikeEls.forEach(function (el) { el.setAttribute('stroke-dashoffset', 1 - k1); });
      oL.setAttribute('stroke-dashoffset', 1 - k1); oR.setAttribute('stroke-dashoffset', 1 - k1);
      oBike.setAttribute('opacity', lerp(1, 0.1, seg(p, 0.14, 0.24)) * (1 - seg(p, 0.3, 0.4)));
      var km = ease(seg(p, 0.27, 0.42)), kf = seg(p, 0.40, 0.47);
      var out = seg(p, 0.48, 0.54), back = seg(p, 0.55, 0.61), dx = 80 * (ease(out) - ease(back));
      var kc = seg(p, 0.64, 0.71), kb = seg(p, 0.80, 0.84), kl = ease(seg(p, 0.85, 0.95));
      var shapeL = kl > 0 ? mix(modL, logoL, kl) : mix(frame1, modL, km), shapeR = kl > 0 ? mix(modR, logoR, kl) : mix(frame2, modR, km);
      oL.setAttribute('points', pts(shapeL, -dx)); oR.setAttribute('points', pts(shapeR, dx));
      oL.setAttribute('fill-opacity', kf); oR.setAttribute('fill-opacity', kf);
      oL.setAttribute('stroke-width', lerp(7, 0, kf)); oR.setAttribute('stroke-width', lerp(7, 0, kf));
      oL.setAttribute('fill', mixC(C.azul, '#ffffff', kl)); oR.setAttribute('fill', mixC(C.lima, '#ffffff', kl));
      var mainOp = p < 0.8 ? 1 - kc : kb; oL.setAttribute('opacity', mainOp); oR.setAttribute('opacity', mainOp);
      var bu = seg(p, 0.58, 0.64); oBurst.setAttribute('opacity', Math.sin(bu * Math.PI));
      oChain.setAttribute('opacity', kc * (1 - kb));
      slats.forEach(function (sl, i) { sl.setAttribute('opacity', seg(p, 0.68 + i * 0.01, 0.7 + i * 0.01)); });
      oTxt.setAttribute('opacity', seg(p, 0.92, 0.99));
      sec.classList.toggle('dark', p > 0.82);
      var idx = p < 0.13 ? 0 : p < 0.26 ? 1 : p < 0.47 ? 2 : p < 0.63 ? 3 : p < 0.82 ? 4 : 5;
      steps.forEach(function (li, i) { li.classList.toggle('on', i === idx); });
      if (bar) bar.style.width = (p * 100) + '%';
    }
    function upd() { var r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight; draw(clamp(-r.top / total, 0, 1)); }
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();

  /* ---------- 05 · SISTEMA DE PIEZAS ---------- */
  (function piezas() {
    var subsBox = $('#subs'), box = $('#piece'); if (!subsBox) return;
    var SV = {
      nodo: '<svg viewBox="0 0 600 420" aria-hidden="true"><rect width="600" height="420" fill="#ECECE6"/><g transform="translate(300 230)"><g fill="' + C.madera + '"><rect x="40" y="-28" width="220" height="56"/><rect x="-28" y="-260" width="56" height="220" opacity=".9"/><rect x="-28" y="40" width="56" height="200" transform="rotate(-45)" opacity=".8"/></g><g stroke="#8a6038" stroke-width="3"><line x1="40" y1="-14" x2="260" y2="-14"/><line x1="40" y1="0" x2="260" y2="0"/><line x1="40" y1="14" x2="260" y2="14"/></g><path d="M-40,-40 L40,-40 L40,40 L-12,40 L-40,12 Z" fill="' + C.lima + '" stroke="' + C.tinta + '" stroke-width="3"/></g><g font-family="Roboto Mono" font-size="15" fill="' + C.tinta + '"><text x="440" y="200">recto</text><text x="330" y="40">90°</text><text x="90" y="400">45°</text></g></svg>',
      tacho: '<svg viewBox="0 0 600 420" aria-hidden="true"><rect width="600" height="420" fill="#ECECE6"/><path d="M240,110 L360,110 L360,330 L240,330 Z" fill="' + C.azul + '"/><path d="M228,96 L372,96 L372,110 L228,110 Z" fill="' + C.lima + '"/><path d="M240,110 L300,170 L360,110" fill="none" stroke="#fff" stroke-width="3"/><text x="300" y="380" text-anchor="middle" font-family="Roboto Mono" font-size="15" fill="' + C.tinta + '">en desarrollo</text></svg>',
      alerta: '<svg viewBox="0 0 600 420" aria-hidden="true"><rect width="600" height="420" fill="#1B1B1F"/><path d="M60,250 Q300,190 540,250" fill="none" stroke="#888" stroke-width="14" stroke-linecap="round"/><rect x="250" y="168" width="100" height="70" rx="6" fill="' + C.azul + '"/><circle cx="300" cy="203" r="14" fill="' + C.lima + '"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle><g fill="none" stroke="' + C.lima + '" stroke-width="3"><circle cx="300" cy="203" r="60"><animate attributeName="r" values="50;120" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.4s" repeatCount="indefinite"/></circle></g><g stroke="#fff" stroke-width="3"><line x1="236" y1="178" x2="222" y2="170"><animate attributeName="x2" values="222;216;222" dur=".15s" repeatCount="indefinite"/></line><line x1="364" y1="178" x2="378" y2="170"><animate attributeName="x2" values="378;384;378" dur=".15s" repeatCount="indefinite"/></line></g><text x="300" y="370" text-anchor="middle" font-family="Roboto Mono" font-size="15" fill="#fff">vibración + luz</text></svg>'
    };
    var data = [
      { s: 'Mobiliario modular', c: C.lima, items: [
        { n: '01', t: 'Módulo de asiento', img: 'img/bancos.jpg', d: 'La unidad básica para sentarse. Se repite y se encadena para armar los recorridos de espera; admite respaldo y bandeja de guardado.', dl: [['Material', 'Listones de madera plástica sobre módulos de chapa perforada plegada'], ['Medidas', 'Tramo de 1,38 × 0,47 m · asiento a 0,47 m'], ['Color', 'Estructura azul · respaldo rosa']] },
        { n: '02', t: 'Módulo de mesa', img: 'img/union-mesa.jpg', d: 'Cuando dos módulos se juntan, la unión sube y aparece una mesa entre los bancos: para comer, apoyar el celular o encontrarse.', dl: [['Material', 'Chapa perforada plegada'], ['Función', 'Mesa compartida entre dos tramos de banco']] },
        { n: '03', t: 'Módulo de unión angular y lineal', svg: 'nodo', d: 'Nodo de chapa en L que une tramos rectos, en esquina a 90° o girados a 45°. La chapa toma el ancho y el paso de los listones: la unión se lee como parte del banco.', dl: [['Material', 'Chapa plegada'], ['Salidas', 'Recta · 90° · 45°'], ['Color', 'Lima, el color de la unión']] },
        { n: '04', t: 'Módulo de transición entre alturas', img: 'img/mesadas.jpg', d: 'Lleva el sistema de la altura de asiento a la de apoyo: mesadas altas para esperar de pie, con estantes para mochilas y cascos.', dl: [['Alturas', 'Asiento 0,47 m → apoyo 0,90 m'], ['Guardado', 'Estantes a 0,28 y 0,58 m']] },
        { n: '05', t: 'Gradas', img: 'img/gradas.jpg', d: 'Escalones para sentarse a distintas alturas y mirar la plaza. Sostienen las esperas informales y en grupo, y rematan en canteros.', dl: [['Material', 'Hormigón · canteros con vegetación'], ['Medidas', '4 niveles de ≈0,55 m · envolvente ≈6,6 × 5,1 m']] }
      ] },
      { s: 'Equipamiento complementario', c: C.turq, items: [
        { n: '06', t: 'Bicicletero', img: 'img/bicicleteros.jpg', d: 'Poste paralelo a la bici, con la rueda delantera adentro y una diagonal de color. Cada puesto registra si está libre y lo informa a la app.', dl: [['Material', 'Chapa calada de 2,5 mm sobre cuerpo de acero'], ['Medidas', 'Alturas 1,00 / 0,81 m · ejes cada 0,65 m'], ['Color', 'Fucsia']] },
        { n: '07', t: 'Bebedero', img: 'img/parklet-hidratacion.jpg', d: 'Dos versiones de la misma familia: directo, para tomar del pico, y de recarga, con el cabezal volado para que entre la botella.', dl: [['Material', 'Chapa de acero plegada · cabezal inoxidable'], ['Salida de agua', '≈1,00 m (directo) · ≈1,23 m (botellas)'], ['Color', 'Turquesa']] },
        { n: '08', t: 'Herramientero', img: 'img/reparacion2.jpg', d: 'Columna con herramientas sujetas por cable, brazos para colgar la bici e inflador. Arriba, la chapa sigue hasta la cubierta.', dl: [['Alturas de uso', 'Herramientas 0,60–1,15 m · soporte ≈1,30 m · inflador ≈0,75 m'], ['Altura total', '3,05 m']] },
        { n: '09', t: 'Tacho de residuos', svg: 'tacho', d: 'Pieza de la misma familia de chapa plegada, para mantener el espacio ordenado.', dl: [['Estado', 'En desarrollo']] },
        { n: '10', t: 'Sanitarios y sector de lavado', img: 'img/banos.jpg', d: 'Cabinas sanitarias y una bacha comunitaria con agua, sobre un deck de madera, para el cuidado personal durante la jornada.', dl: [['Componentes', 'Cabinas · bacha comunitaria · deck'], ['Color', 'Envolvente azul · bacha fucsia']] }
      ] },
      { s: 'Comunicación', c: C.rosa, items: [
        { n: '11', t: 'Señalética', img: 'img/senaletica-cartel.jpg', d: 'Carteles de la misma chapa calada que el mobiliario, con pictogramas simples y Panchang: se leen de lejos y en movimiento, e identifican nodos y comercios responsables.', dl: [['Material', 'Chapa calada plegada'], ['Tipografía', 'Panchang Bold']] }
      ] },
      { s: 'Tecnología', c: C.fucsia, items: [
        { n: '12', t: 'Dispositivo de alertas para manubrio', svg: 'alerta', d: 'Se coloca en el manubrio y traduce los avisos en vibración y luz, para no tener que mirar el celular mientras se pedalea.', dl: [['Prototipo', 'Funcional, impreso en 3D, con Arduino'], ['Señales', 'Vibración y luz']] },
        { n: '13', t: 'Aplicación RIDERS', img: 'img/app.jpg', d: 'Conecta nodos, comercios responsables y repartidores: muestra espacios cercanos, ocupación y recursos. No es una app de reparto.', dl: [['Funciones', 'Encontrar pausa · disponibilidad · comercios · avisos de la comunidad'], ['Datos', 'Prototipo con datos demostrativos']] }
      ] }
    ];
    var html = '', all = [];
    data.forEach(function (g) {
      html += '<div class="sub"><h3><i style="background:' + g.c + '"></i>' + g.s + '</h3>';
      g.items.forEach(function (it) { it.c = g.c; it.s = g.s; all.push(it); html += '<button aria-pressed="false" data-n="' + it.n + '"><b>' + it.n + '</b>' + it.t + '</button>'; });
      if (g.s === 'Equipamiento complementario') html += '<p style="font-size:12px;margin:12px 0 0;opacity:.8">Completan el equipamiento: paneles solares (3,15 m) y luminarias en Y (3,00 m).</p>';
      html += '</div>';
    });
    subsBox.innerHTML = html;
    function show(n) {
      var it = all.filter(function (x) { return x.n === n; })[0];
      $$('button', subsBox).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.n === n); });
      var media = it.svg ? SV[it.svg] : '<img src="' + it.img + '" alt="' + it.t + '">';
      box.innerHTML = '<div class="im">' + media + '</div><div class="tx"><span class="small" style="display:flex;gap:8px;align-items:center"><i style="width:12px;height:12px;background:' + it.c + ';display:inline-block"></i>' + it.s + '</span><span class="num">' + it.n + '</span><h3>' + it.t + '</h3><p style="margin:0">' + it.d + '</p><dl>' + it.dl.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl></div>';
    }
    subsBox.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) show(b.dataset.n); });
    show('01');
  })();

  /* ---------- 05.1 · CONFIGURADOR DEL MÓDULO ---------- */
  (function modulo() {
    var svg = $('#modSvg'); if (!svg) return;
    var S = 280, GY = 320, VW = 700;
    var defs = '<defs><pattern id="perf" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="' + C.azul + '"/><circle cx="5" cy="5" r="1.8" fill="#24242a"/></pattern><pattern id="perfR" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="' + C.rosa + '"/><circle cx="5" cy="5" r="1.8" fill="#24242a"/></pattern><pattern id="perfL" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="' + C.lima + '"/><circle cx="5" cy="5" r="1.8" fill="#24242a"/></pattern><pattern id="slat" width="20" height="8" patternUnits="userSpaceOnUse"><rect width="20" height="8" fill="' + C.madera + '"/><rect y="6" width="20" height="2" fill="#8a6038"/></pattern></defs>';
    var ids = ['back', 'mL', 'mR', 'mL2', 'mR2', 'tray', 'seat', 'seat2', 'mC', 'top'];
    var fills = { back: 'url(#perfR)', mL: 'url(#perf)', mR: 'url(#perf)', mL2: 'url(#perf)', mR2: 'url(#perf)', tray: C.azul, seat: 'url(#slat)', seat2: 'url(#slat)', mC: 'url(#perfL)', top: '#E8E8E2' };
    var h = defs + '<line x1="0" x2="' + VW + '" y1="' + GY + '" y2="' + GY + '" stroke="' + C.lima + '" stroke-width="2"/>';
    ids.forEach(function (id) { h += '<rect id="r_' + id + '" fill="' + fills[id] + '" x="0" y="' + GY + '" width="0" height="0"/>'; });
    h += '<line id="dimL" stroke="#fff" stroke-width="1.5"/><text id="dimT" fill="' + C.lima + '" font-family="Roboto Mono" font-size="16" font-weight="700"></text>';
    h += '<g opacity=".55" stroke="#fff" fill="none"><circle cx="40" cy="' + (GY - 172) + '" r="10"/><line x1="40" y1="' + (GY - 162) + '" x2="40" y2="' + (GY - 90) + '"/><line x1="40" y1="' + (GY - 90) + '" x2="28" y2="' + GY + '"/><line x1="40" y1="' + (GY - 90) + '" x2="52" y2="' + GY + '"/><line x1="24" y1="' + (GY - 140) + '" x2="56" y2="' + (GY - 140) + '"/></g><text x="22" y="' + (GY + 22) + '" fill="#fff" font-family="Roboto Mono" font-size="11">1,70 m</text>';
    svg.innerHTML = h;
    function R(x, y0, w, hh) { return { x: x * S, y: GY - (y0 + hh) * S, w: w * S, h: hh * S, o: 1 }; }
    function cfg(name) {
      var c = {}, Lb = 1.38, x0;
      ids.forEach(function (id) { c[id] = { x: VW / 2, y: GY, w: 0, h: 0, o: 0 }; });
      if (name === 'mesa') {
        var tot = 2.2; x0 = (VW / S - tot) / 2;
        c.mL = R(x0, 0, 0.22, 0.43); c.seat = R(x0, 0.43, 0.9, 0.04);
        c.mC = R(x0 + 0.9, 0, 0.4, 0.68); c.top = R(x0 + 0.82, 0.68, 0.56, 0.04);
        c.mR = R(x0 + tot - 0.22, 0, 0.22, 0.43); c.seat2 = R(x0 + 1.3, 0.43, 0.9, 0.04);
        c.dim = { h: 0.72, x: x0 + tot + 0.06 }; return c;
      }
      var ap = name === 'apoyo'; if (ap) Lb = 1.39; x0 = (VW / S - Lb) / 2 + 0.15;
      c.mL = R(x0, 0, 0.25, 0.43); c.mR = R(x0 + Lb - 0.25, 0, 0.25, 0.43);
      if (ap) { c.mL2 = R(x0, 0.43, 0.25, 0.43); c.mR2 = R(x0 + Lb - 0.25, 0.43, 0.25, 0.43); c.seat = R(x0, 0.86, Lb, 0.04); c.dim = { h: 0.90, x: x0 + Lb + 0.08 }; }
      else { c.seat = R(x0, 0.43, Lb, 0.04); c.dim = { h: 0.47, x: x0 + Lb + 0.08 }; }
      if (name === 'guardado') { c.tray = R(x0 + 0.25, 0.11, Lb - 0.5, 0.02); c.dim = { h: 0.13, x: x0 + Lb + 0.08 }; }
      if (name === 'respaldo') { c.back = R(x0 + 0.03, 0.47, Lb - 0.06, 0.39); c.dim = { h: 0.86, x: x0 + Lb + 0.08 }; }
      return c;
    }
    function apply(c) {
      ids.forEach(function (id) { var r = $('#r_' + id, svg), v = c[id]; r.setAttribute('x', v.x); r.setAttribute('y', v.y); r.setAttribute('width', Math.max(v.w, 0)); r.setAttribute('height', Math.max(v.h, 0)); r.setAttribute('opacity', v.o); });
      var dx = c.dim.x * S, dy = GY - c.dim.h * S, l = $('#dimL', svg), t = $('#dimT', svg);
      l.setAttribute('x1', dx); l.setAttribute('x2', dx); l.setAttribute('y1', GY); l.setAttribute('y2', dy);
      t.setAttribute('x', dx + 8); t.setAttribute('y', dy + 6); t.textContent = 'h ' + c.dim.h.toFixed(2).replace('.', ',') + ' m';
    }
    var curC = cfg('banco'), anim;
    function go(name) {
      var from = curC, to = cfg(name), t0 = performance.now(), dur = RM ? 1 : 700; cancelAnimationFrame(anim);
      (function step(t) {
        var k = ease(clamp((t - t0) / dur, 0, 1)), c = { dim: { h: lerp(from.dim.h, to.dim.h, k), x: lerp(from.dim.x, to.dim.x, k) } };
        ids.forEach(function (id) {
          var a = from[id], b = to[id], A = a.o ? a : { x: b.x, y: GY, w: b.w, h: 0, o: 0 }, B = b.o ? b : { x: a.x, y: GY, w: a.w, h: 0, o: 0 };
          c[id] = { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), w: lerp(A.w, B.w, k), h: lerp(A.h, B.h, k), o: lerp(a.o, b.o, k) };
        });
        apply(c); if (k < 1) anim = requestAnimationFrame(step); else curC = to;
      })(t0);
    }
    apply(curC);
    $$('#configurar .opts button').forEach(function (b) {
      b.addEventListener('click', function () { $$('#configurar .opts button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); go(b.dataset.m); });
    });
  })();

  /* ---------- 05.2 · recorrido horizontal ---------- */
  (function horiz() {
    var sec = $('#horiz'), track = $('#track'), bar = $('#hbar'); if (!sec) return;
    function upd() {
      if (innerWidth <= 760 || RM) return;
      var r = sec.getBoundingClientRect(), p = clamp(-r.top / (sec.offsetHeight - innerHeight), 0, 1);
      track.style.transform = 'translateX(' + (-p * (track.scrollWidth - innerWidth)) + 'px)'; bar.style.width = (p * 100) + '%';
    }
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();

  /* ---------- 06 · escalas ---------- */
  (function escalas() {
    var s = $('#wait'); if (!s) return;
    var cards = $$('.node'), out = $('#waitN');
    function upd() { var v = +s.value; out.textContent = v; var idx = cards.findIndex(function (c) { return v <= +c.dataset.max; }); cards.forEach(function (c, i) { c.classList.toggle('on', i === idx); }); }
    s.addEventListener('input', upd); upd();
  })();

  /* ---------- demanda cualitativa (mapa y curva) ---------- */
  function g(h, c, s) { var d = Math.min(Math.abs(h - c), 24 - Math.abs(h - c)); return Math.exp(-(d * d) / (2 * s * s)); }
  function demand(h) { return clamp(0.06 + 0.12 * g(h, 9, 1.2) + 0.62 * g(h, 13, 1.25) + 0.95 * g(h, 21.3, 1.5), 0, 1); }
  function online(h) { return clamp(0.12 + 0.55 * g(h, 13, 2.6) + 0.85 * g(h, 21, 3.0) + 0.25 * g(h, 17, 2.5), 0.08, 1); }
  function phase(h) { if (h < 6.5) return 'Madrugada'; if (h < 11) return 'Mañana'; if (h < 15) return 'Pico del mediodía'; if (h < 19.3) return 'Valle: la espera más larga'; if (h < 23.6) return 'Pico de la noche'; return 'Cierre'; }
  function hhmm(h) { var H = Math.floor(h), M = Math.floor((h - H) * 60); return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; }

  /* ---------- 06.1 · MAPA ---------- */
  (function map() {
    var cv = $('#mapCanvas'); if (!cv || !window.CABA) return;
    var ctx = cv.getContext('2d'), Mt = CABA.meta, MW = Mt.W, MH = Mt.H, scale = 1, ox = 0, oy = 0, W, H;
    function ll(lat, lon) { return [(lon * Mt.k - Mt.minx) * Mt.s, (-lat - Mt.miny) * Mt.s]; }
    var paths = CABA.b.map(function (b) { return { n: b.n, p: new Path2D(b.d), c: b.c }; });
    var off = document.createElement('canvas').getContext('2d');
    function inside(x, y) { for (var i = 0; i < paths.length; i++) if (off.isPointInPath(paths[i].p, x, y)) return true; return false; }
    var hubs = [['Palermo Soho', -34.5885, -58.4300, 1.4], ['Palermo Hollywood', -34.5825, -58.4370, 1.1], ['Recoleta', -34.5905, -58.3960, 1.0], ['Belgrano', -34.5625, -58.4565, 1.2], ['Núñez', -34.5460, -58.4620, 0.6], ['Villa Urquiza', -34.5730, -58.4870, 0.7], ['Villa Crespo', -34.5985, -58.4410, 0.8], ['Almagro', -34.6035, -58.4140, 0.8], ['Caballito', -34.6190, -58.4410, 1.0], ['Microcentro', -34.6040, -58.3780, 0.9], ['Flores', -34.6280, -58.4630, 0.7], ['San Telmo', -34.6210, -58.3720, 0.5], ['Colegiales', -34.5750, -58.4500, 0.5], ['Villa Devoto', -34.6010, -58.5120, 0.3]]
      .map(function (h) { var p = ll(h[1], h[2]); return { n: h[0], x: p[0], y: p[1], w: h[3], waiting: 0 }; });
    var nodes = [['Parque Centenario', -34.6064, -58.4357], ['Plaza Armenia', -34.5887, -58.4294], ['Barrancas de Belgrano', -34.5604, -58.4497], ['Parque Rivadavia', -34.6185, -58.4345], ['Plaza Las Heras', -34.5866, -58.4049], ['Plaza Lavalle', -34.6012, -58.3850], ['Parque Los Andes', -34.5869, -58.4523], ['Plaza Flores', -34.6286, -58.4637]]
      .map(function (n) { var p = ll(n[1], n[2]); return { n: n[0], x: p[0], y: p[1], t: 'v' }; })
      .concat(hubs.filter(function (h) { return h.w >= 0.7; }).map(function (h) { return { n: h.n, x: h.x + 7, y: h.y - 7, t: 'p' }; }));
    var KM = 1000 / 17.9, totalW = hubs.reduce(function (a, h) { return a + h.w; }, 0);
    function pickHub() { var r = Math.random() * totalW; for (var i = 0; i < hubs.length; i++) { r -= hubs[i].w; if (r <= 0) return hubs[i]; } return hubs[0]; }
    function nearHub(x, y) { var best = hubs[0], bd = 1e9; hubs.forEach(function (h) { var d = Math.hypot(h.x - x, h.y - y) / (0.6 + h.w); if (d < bd) { bd = d; best = h; } }); return best; }
    function jit(h) { var a = Math.random() * 6.28, r = Math.random() * 10; return [h.x + Math.cos(a) * r, h.y + Math.sin(a) * r]; }
    var N = 480, ag = [];
    for (var i = 0; i < N; i++) { var hb = pickHub(), j = jit(hb); ag.push({ id: i, st: 'wait', hub: hb, x: j[0], y: j[1], t: 0, tr: [] }); }
    function curve(a, dest, spread) { var mx = (a.x + dest[0]) / 2 + (Math.random() - 0.5) * spread, my = (a.y + dest[1]) / 2 + (Math.random() - 0.5) * spread; a.p0 = [a.x, a.y]; a.p1 = [mx, my]; a.p2 = dest; a.t = 0; a.len = Math.hypot(dest[0] - a.x, dest[1] - a.y) + 1; }
    function dispatch(a) { var dest, n = 0; do { var an = Math.random() * 6.28, d = (0.8 + Math.random() * 3.2) * KM; dest = [a.hub.x + Math.cos(an) * d, a.hub.y + Math.sin(an) * d]; n++; } while (!inside(dest[0], dest[1]) && n < 12); if (n >= 12) return; a.st = 'go'; curve(a, dest, 60); }
    function goBack(a) { a.hub = nearHub(a.x, a.y); a.st = 'back'; curve(a, jit(a.hub), 50); }
    function bez(a, t) { var u = 1 - t; return [u * u * a.p0[0] + 2 * u * t * a.p1[0] + t * t * a.p2[0], u * u * a.p0[1] + 2 * u * t * a.p1[1] + t * t * a.p2[1]]; }
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; var pad = 24; scale = Math.min((W - pad * 2) / MW, (H - pad * 2) / MH); ox = (W - MW * scale) / 2; oy = (H - MH * scale) / 2; }
    size(); addEventListener('resize', size);
    var hour = 12, playing = !RM, layers = { flow: true, wait: true, nodes: true }, vis = false, hover = null, mm = null;
    var slider = $('#hour'), clock = $('#clock'), lbl = $('#clockLbl'), playBtn = $('#play'), radN = $('#radN'), tip = $('#mapTip');
    slider.addEventListener('input', function () { hour = +slider.value; });
    function setPlay() { playBtn.setAttribute('aria-pressed', playing); playBtn.textContent = playing ? '❚❚ Pausa' : '▶ Reproducir'; }
    playBtn.addEventListener('click', function () { playing = !playing; setPlay(); }); setPlay();
    $$('.lay').forEach(function (b) { b.addEventListener('click', function () { var l = b.dataset.l; layers[l] = !layers[l]; b.setAttribute('aria-pressed', layers[l]); }); });
    onVisible(cv, function (v) { vis = v; });
    cv.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect(); mm = [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale];
      hover = null; for (var i = 0; i < paths.length; i++) if (off.isPointInPath(paths[i].p, mm[0], mm[1])) { hover = paths[i]; break; }
      tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.textContent = hover ? hover.n : ''; tip.style.opacity = hover ? 1 : 0;
    });
    cv.addEventListener('pointerleave', function () { mm = null; hover = null; tip.style.opacity = 0; });
    var sp = $('#spark'), pl = [];
    for (var hh = 0; hh <= 24; hh += 0.25) pl.push((hh / 24 * 240).toFixed(1) + ',' + (56 - demand(hh) * 50).toFixed(1));
    sp.innerHTML = '<polyline points="' + pl.join(' ') + '" fill="none" stroke="' + C.lima + '" stroke-width="2"/><line id="spk" x1="0" x2="0" y1="0" y2="60" stroke="#fff" stroke-width="1.5"/>';
    var spk = $('#spk'), labels = ['Palermo', 'Recoleta', 'Belgrano', 'Caballito', 'San Nicolás', 'Flores', 'Núñez', 'Villa Urquiza', 'Almagro', 'Boca', 'Villa Lugano', 'Villa Devoto', 'Mataderos'], last = performance.now();
    function frame(t) {
      requestAnimationFrame(frame);
      var dt = Math.min((t - last) / 1000, 0.05); last = t; if (!vis) return;
      if (playing) { hour = (hour + dt * 0.25) % 24; slider.value = hour.toFixed(1); }
      clock.textContent = hhmm(hour); lbl.textContent = phase(hour); spk.setAttribute('x1', hour / 10); spk.setAttribute('x2', hour / 10);
      spk.setAttribute('x1', hour / 24 * 240); spk.setAttribute('x2', hour / 24 * 240);
      var dem = demand(hour), onl = Math.round(N * online(hour));
      hubs.forEach(function (h) { h.waiting = 0; });
      ag.forEach(function (a) {
        a.on = a.id < onl;
        if (a.st === 'wait') { if (a.on) a.hub.waiting++; if (a.on && Math.random() < dem * 0.55 * dt) dispatch(a); }
        else { a.t += 70 * dt / a.len; var p = bez(a, Math.min(a.t, 1)); a.x = p[0]; a.y = p[1]; if (a.t >= 1) { if (a.st === 'go') goBack(a); else { a.st = 'wait'; a.tr = []; } } }
        if (a.st !== 'wait') { a.tr.push([a.x, a.y]); if (a.tr.length > 14) a.tr.shift(); }
      });
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.setTransform(DPR * scale, 0, 0, DPR * scale, DPR * ox, DPR * oy);
      paths.forEach(function (b) { ctx.fillStyle = b === hover ? 'rgba(215,237,50,0.16)' : 'rgba(255,255,255,0.035)'; ctx.fill(b.p); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 0.8 / scale; ctx.stroke(b.p); });
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.font = (9 / scale) + 'px "Roboto Mono",monospace'; ctx.textAlign = 'center';
      paths.forEach(function (b) { if (labels.indexOf(b.n) > -1) ctx.fillText(b.n.toUpperCase(), b.c[0], b.c[1]); });
      ctx.textAlign = 'left';
      if (layers.flow) ag.forEach(function (a) {
        if (!a.on || a.st === 'wait') return;
        if (a.tr.length > 1) { ctx.strokeStyle = a.st === 'go' ? 'rgba(215,237,50,0.45)' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.4 / scale; ctx.beginPath(); ctx.moveTo(a.tr[0][0], a.tr[0][1]); for (var k = 1; k < a.tr.length; k++) ctx.lineTo(a.tr[k][0], a.tr[k][1]); ctx.stroke(); }
        ctx.fillStyle = a.st === 'go' ? C.lima : '#ffffff'; ctx.beginPath(); ctx.arc(a.x, a.y, 2.2 / scale, 0, 7); ctx.fill();
      });
      if (layers.wait) {
        hubs.forEach(function (h) { if (!h.waiting) return; var r = Math.sqrt(h.waiting) * 4.2 + Math.sin(t / 400 + h.x) * 1.5; ctx.fillStyle = 'rgba(223,0,140,0.22)'; ctx.beginPath(); ctx.arc(h.x, h.y, r + 6, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(223,0,140,0.85)'; ctx.beginPath(); ctx.arc(h.x, h.y, Math.max(r * 0.45, 2.5), 0, 7); ctx.fill(); });
        ctx.fillStyle = '#fff'; ctx.font = '700 ' + (10 / scale) + 'px "Roboto Mono",monospace';
        hubs.forEach(function (h) { if (h.waiting > 14) ctx.fillText(h.n + ' · ' + h.waiting, h.x + 12, h.y + 3); });
      }
      if (layers.nodes) nodes.forEach(function (n) {
        var s = n.t === 'v' ? 11 : 7; ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = n.t === 'v' ? C.turq : C.rosa; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.strokeStyle = '#0d0f2a'; ctx.lineWidth = 1.5; ctx.strokeRect(-s / 2, -s / 2, s, s); ctx.restore();
        if (n.t === 'v') { ctx.fillStyle = C.turq; ctx.font = (9 / scale) + 'px "Roboto Mono",monospace'; ctx.fillText(n.n, n.x + 10, n.y - 8); }
      });
      if (mm) {
        var cnt = 0; ag.forEach(function (a) { if (a.on && Math.hypot(a.x - mm[0], a.y - mm[1]) < KM) cnt++; }); radN.textContent = cnt;
        ctx.strokeStyle = C.lima; ctx.lineWidth = 1.5 / scale; ctx.setLineDash([5 / scale, 5 / scale]); ctx.beginPath(); ctx.arc(mm[0], mm[1], KM, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    requestAnimationFrame(frame);
  })();

  /* ---------- 07 · modos de uso ---------- */
  (function uso() {
    var list = $('#usoList'); if (!list) return;
    var btns = $$('button', list), imgs = $$('#usoView img'), cap = $('#usoCap'), prog = $('#usoProg'), cur = 0, t0 = performance.now(), vis = false, DUR = 5200;
    var caps = ['La app RIDERS: espacios cercanos, ocupación y recursos antes de llegar.', 'Cada puesto del bicicletero informa si está libre.', 'Reparación entre pares, bajo techo y con herramientas a mano.', 'Bancos, apoyos y mesas que se encadenan: la unión hace la fuerza.', 'El parklet en la calzada, frente a los comercios, para la próxima espera corta.'];
    function set(i) { cur = i; t0 = performance.now(); btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); imgs.forEach(function (im, k) { im.classList.toggle('on', k === i); }); cap.textContent = caps[i]; }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { set(i); }); });
    onVisible($('#usoView'), function (v) { vis = v; if (v) t0 = performance.now(); }, { threshold: 0.4 });
    (function loop(t) { requestAnimationFrame(loop); if (!vis || RM) return; var k = (t - t0) / DUR; prog.style.width = Math.min(k, 1) * 100 + '%'; if (k >= 1) set((cur + 1) % btns.length); })(performance.now());
  })();

  /* ---------- tilt, fichas y visor ---------- */
  $$('.tilt').forEach(function (el) {
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.transform = 'rotateY(' + (x * 16) + 'deg) rotateX(' + (-y * 16) + 'deg) scale(1.03)'; });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });
  (function fichas() {
    var grid = $('#fgrid');
    if (grid) {
      var names = ['Módulo de bancos', 'Banco con respaldo', 'Banco con guardado', 'Apoyo', 'Apoyo con guardado', 'Bebedero directo', 'Bebedero de botellas', 'Herramientero', 'Paneles solares', 'Gradas', 'Luminaria'], h = '';
      names.forEach(function (n, i) { h += '<button aria-label="Ampliar ficha: ' + n + '"><img src="img/ficha-' + (i < 9 ? '0' : '') + (i + 1) + '.jpg" alt="Ficha técnica: ' + n + '" loading="lazy"></button>'; });
      grid.innerHTML = h;
    }
    var lb = $('#lb'); if (!lb) return;
    var lbi = $('img', lb), lastF;
    function open(src, alt) { lastF = document.activeElement; lbi.src = src; lbi.alt = alt || ''; lb.classList.add('on'); $('button', lb).focus(); }
    function close() { lb.classList.remove('on'); if (lastF) lastF.focus(); }
    document.addEventListener('click', function (e) { var b = e.target.closest('.fgrid button, .zoom'); if (b) { var im = $('img', b); open(im.src, im.alt); return; } if (e.target.closest('#lb')) close(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('on')) close(); });
  })();

  /* ================= CAPA CONCEPTUAL ================= */
  var PL = [[0, 89], [0, 78], [67, 11], [67, 0], [106, 0], [106, 89]], PR = [[106, 0], [212, 0], [212, 11], [145, 78], [145, 89], [106, 89]];
  function poly(arr, ox, oy, sc) { return arr.map(function (q) { return (ox + q[0] * sc).toFixed(1) + ',' + (oy + q[1] * sc).toFixed(1); }).join(' '); }
  function progOf(el) { var r = el.getBoundingClientRect(), tot = el.offsetHeight - innerHeight; return clamp(-r.top / (tot || 1), 0, 1); }

  /* título: el espacio entre pedidos se cierra y se vuelve RIDERS */
  (function intro() {
    var sec = $('#intro'), svg = $('#introSvg'); if (!sec || !svg) return;
    var sc = 3.2, ox = 800 - 106 * sc, oy = 380 - 44.5 * sc;
    svg.innerHTML =
      '<text id="iEntre" x="800" y="398" text-anchor="middle" dominant-baseline="middle" font-family="Panchang, sans-serif" font-weight="700" font-size="150" fill="' + C.tinta + '">ENTRE</text>' +
      '<g id="iL"><polygon points="' + poly(PL, ox, oy, sc) + '" fill="' + C.azul + '"/><text x="' + (ox + 62 * sc) + '" y="' + (oy + 62 * sc) + '" text-anchor="middle" font-family="Roboto Mono" font-weight="700" font-size="22" fill="#fff" letter-spacing="4">PEDIDO</text></g>' +
      '<g id="iR"><polygon points="' + poly(PR, ox, oy, sc) + '" fill="' + C.lima + '"/><text x="' + (ox + 160 * sc) + '" y="' + (oy + 30 * sc) + '" text-anchor="middle" font-family="Roboto Mono" font-weight="700" font-size="22" fill="' + C.tinta + '" letter-spacing="4">PEDIDO</text></g>' +
      '<text id="iUnion" x="800" y="' + (oy - 34) + '" text-anchor="middle" font-family="Roboto Mono" font-weight="700" font-size="20" letter-spacing="6" fill="' + C.fucsia + '" opacity="0">LA UNIÓN HACE LA FUERZA</text>' +
      '<text id="iRiders" x="800" y="720" text-anchor="middle" font-family="Panchang, sans-serif" font-weight="700" font-size="150" textLength="820" lengthAdjust="spacingAndGlyphs" fill="' + C.azul + '" opacity="0">RIDERS</text>' +
      '<text id="iClaim" x="800" y="790" text-anchor="middle" font-family="Roboto Mono" font-size="22" fill="' + C.tinta + '" opacity="0">Espera entre pedidos · un sistema para el tiempo que nadie diseñó</text>';
    var gL = $('#iL', svg), gR = $('#iR', svg), entre = $('#iEntre', svg), uni = $('#iUnion', svg), rid = $('#iRiders', svg), cl = $('#iClaim', svg), cue = $('#cue');
    function upd() {
      var p = RM ? 1 : progOf(sec), k = ease(seg(p, 0.02, 0.5)), dx = 720 * (1 - k);
      gL.setAttribute('transform', 'translate(' + (-dx) + ' 0)'); gR.setAttribute('transform', 'translate(' + dx + ' 0)');
      entre.setAttribute('opacity', 1 - seg(p, 0.3, 0.48)); entre.setAttribute('letter-spacing', (30 * (1 - k)).toFixed(1));
      uni.setAttribute('opacity', seg(p, 0.5, 0.58));
      var kr = ease(seg(p, 0.58, 0.8)); rid.setAttribute('opacity', kr); rid.setAttribute('transform', 'translate(0 ' + (40 * (1 - kr)) + ')');
      cl.setAttribute('opacity', seg(p, 0.72, 0.86)); cue.style.opacity = 1 - seg(p, 0, 0.1);
    }
    addEventListener('scroll', upd, { passive: true }); upd();
  })();

  /* capítulos: en cada interludio dos piezas se unen */
  (function chapters() {
    var chs = $$('.chap'); if (!chs.length) return;
    var combos = { az: [C.lima, C.rosa], li: [C.azul, C.rosa], ro: [C.azul, C.lima] };
    var items = chs.map(function (ch) {
      var svg = $('svg.join', ch), cls = ch.classList.contains('li') ? 'li' : ch.classList.contains('ro') ? 'ro' : 'az', col = combos[cls], sc = 3.4;
      var ox = 800 - 106 * sc, oy = 690 - 44.5 * sc;
      svg.innerHTML = '<polygon class="L" points="' + poly(PL, ox, oy, sc) + '" fill="' + col[0] + '"/><polygon class="R" points="' + poly(PR, ox, oy, sc) + '" fill="' + col[1] + '"/>';
      return { ch: ch, L: $('.L', svg), R: $('.R', svg) };
    });
    function upd() {
      items.forEach(function (it) {
        var r = it.ch.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        var p = RM ? 1 : progOf(it.ch), k = ease(seg(p, 0, 0.55)), dx = 1100 * (1 - k), op = 1;
        it.L.setAttribute('transform', 'translate(' + (-dx) + ' 0)'); it.R.setAttribute('transform', 'translate(' + dx + ' 0)');
        it.L.setAttribute('opacity', op); it.R.setAttribute('opacity', op);
      });
    }
    addEventListener('scroll', upd, { passive: true }); upd();
  })();

  /* cadena de navegación: el eslabón del capítulo actual queda cerrado */
  (function chainNav() {
    var nav = $('#chain'), chs = $$('.chap'); if (!nav || !chs.length) return;
    var names = ['Pausa', 'Forma', 'Sistema', 'Red', 'Identidad', 'Fuerza'], cols = [C.azul, C.lima, C.azul, C.rosa, C.azul, C.lima], sc = 0.22;
    nav.innerHTML = chs.map(function (ch, i) {
      return '<a href="#' + ch.id + '"><span>' + ['I', 'II', 'III', 'IV', 'V', 'VI'][i] + ' · ' + names[i] + '</span><svg viewBox="0 0 54 24" aria-hidden="true"><polygon class="pl" points="' + poly(PL, 3.7, 2, sc) + '" fill="' + C.azul + '"/><polygon class="pr" points="' + poly(PR, 3.7, 2, sc) + '" fill="' + (cols[i] === C.azul ? C.lima : cols[i]) + '"/></svg></a>';
    }).join('');
    var as = $$('a', nav), intro = $('#intro');
    function upd() {
      var cur = -1; chs.forEach(function (ch, i) { if (ch.getBoundingClientRect().top <= innerHeight * 0.5) cur = i; });
      as.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
      nav.classList.toggle('hidden', !intro || scrollY < intro.offsetHeight * 0.85);
    }
    addEventListener('scroll', upd, { passive: true }); upd();
  })();

  /* síntesis: el manifiesto se completa al leerlo */
  (function manif() {
    var p = $('#manif'); if (!p) return;
    var hl = ['cadena,', 'unión', 'fuerza.', 'propio:'];
    p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w' + (hl.indexOf(w) > -1 ? ' hl' : '') + '">' + w + '</span>'; }).join(' ');
    var ws = $$('.w', p);
    function upd() { var r = p.getBoundingClientRect(), k = RM ? 1 : clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1), n = Math.round(k * ws.length); ws.forEach(function (w, i) { w.classList.toggle('on', i < n); }); }
    addEventListener('scroll', upd, { passive: true }); upd();
  })();

  /* problemática: una hora de trabajo, casi todo es espera */
  (function hourLine() {
    var svg = $('#hourSvg'); if (!svg) return;
    var X = function (m) { return 40 + m / 60 * 1120; }, peds = [[9, 21], [37, 49]], s = '';
    s += '<line x1="40" x2="1160" y1="80" y2="80" stroke="#DADAD2" stroke-width="2"/>';
    s += '<rect x="40" y="62" width="1120" height="36" fill="' + C.rosa + '" opacity=".35"/>';
    peds.forEach(function (q) { s += '<rect x="' + X(q[0]) + '" y="58" width="' + (X(q[1]) - X(q[0])) + '" height="44" fill="' + C.azul + '"/><text x="' + ((X(q[0]) + X(q[1])) / 2) + '" y="85" text-anchor="middle" font-family="Roboto Mono" font-weight="700" font-size="14" fill="#fff">PEDIDO</text>'; });
    [[0, 9], [21, 37], [49, 60]].forEach(function (q) { s += '<text x="' + ((X(q[0]) + X(q[1])) / 2) + '" y="85" text-anchor="middle" font-family="Roboto Mono" font-size="13" fill="' + C.fucsia + '" font-weight="700">espera</text>'; });
    for (var m = 0; m <= 60; m += 10) s += '<text x="' + X(m) + '" y="130" text-anchor="middle" font-family="Roboto Mono" font-size="12" fill="#555">' + m + "'</text>";
    s += '<line id="hDot" x1="40" x2="40" y1="44" y2="114" stroke="' + C.tinta + '" stroke-width="3"/>';
    svg.innerHTML = s;
    var dot = $('#hDot', svg), outM = $('#hourMin'), outP = $('#hourPed'), vis = false, t0 = 0, DUR = 12000;
    onVisible(svg, function (v) { vis = v; if (v) t0 = performance.now(); }, { threshold: 0.5 });
    (function loop(t) {
      requestAnimationFrame(loop); if (!vis) return;
      var m = RM ? 60 : ((t - t0) % (DUR + 2000)) / DUR * 60; m = Math.min(m, 60);
      dot.setAttribute('x1', X(m)); dot.setAttribute('x2', X(m));
      var w = 0, n = 0; [[0, 9], [21, 37], [49, 60]].forEach(function (q) { w += clamp(m - q[0], 0, q[1] - q[0]); }); peds.forEach(function (q) { if (m >= q[1]) n++; });
      outM.textContent = (w < 10 ? '0' : '') + Math.floor(w); outP.textContent = n;
    })(performance.now());
  })();

  /* conceptos de forma, cada uno con las dos piezas */
  (function concepts() {
    var box = $('#concepts'); if (!box) return;
    var sc = 0.9, ox = 150 - 106 * sc, oy = 85 - 44.5 * sc;
    function L(fill, extra) { return '<polygon class="ap" ' + (extra || '') + ' points="' + poly(PL, ox, oy, sc) + '" fill="' + fill + '"/>'; }
    function R(fill, extra) { return '<polygon class="ap" ' + (extra || '') + ' points="' + poly(PR, ox, oy, sc) + '" fill="' + fill + '"/>'; }
    function pair(x, y, s2, a, b) { var o1 = x - 106 * s2, o2 = y - 44.5 * s2; return '<polygon points="' + poly(PL, o1, o2, s2) + '" fill="' + a + '"/><polygon points="' + poly(PR, o1, o2, s2) + '" fill="' + b + '"/>'; }
    var chainRow = ''; for (var i = 0; i < 6; i++) { var cx = 40 + i * 120; chainRow += pair(cx, 85, 0.4, C.azul, C.lima); for (var k2 = 0; k2 < 4; k2++) chainRow += '<rect x="' + (cx + 42) + '" y="' + (72 + k2 * 8) + '" width="36" height="5" fill="' + C.madera + '"/>'; }
    var cs = [
      { t: 'Unión', d: 'Dos piezas que solas no funcionan. Juntas, sostienen. Es el concepto rector: la unión hace la fuerza.', svg: L(C.azul, 'style="animation-name:unL"') + R(C.lima, 'style="animation-name:unR"') },
      { t: 'Encuentro', d: 'Cuando dos módulos se juntan aparece una mesa: el mobiliario arma el lugar de encuentro.', svg: '<g class="ap" style="animation-name:meetL">' + pair(90, 100, 0.42, C.azul, C.lima) + '</g><g class="ap" style="animation-name:meetR">' + pair(210, 100, 0.42, C.lima, C.azul) + '</g><rect x="118" y="52" width="64" height="8" fill="' + C.rosa + '"/>' },
      { t: 'Continuidad', d: 'Módulos y listones se repiten como una cadena: los bancos se leen como un recorrido continuo.', svg: '<g style="animation:slide 4s linear infinite">' + chainRow + '</g>' },
      { t: 'Envolvencia', d: 'La chapa de color abraza al acero estructural: la identidad envuelve a la estructura.', svg: '<rect x="70" y="78" width="160" height="16" fill="#9a9a9a"/><path class="ap" style="animation-name:wrap" d="M66,74 L234,74 L234,100 L222,100 L222,86 L78,86 L78,100 L66,100 Z" fill="' + C.fucsia + '"/>' },
      { t: 'Positivo / negativo', d: 'Cada pieza tiene su contraforma: lo lleno de una es el vacío de la otra, y por eso encastran.', svg: L(C.azul, 'style="animation-name:flipPN"') + R('none', 'stroke="' + C.azul + '" stroke-width="3" style="animation-name:flipPN"') + L('none', 'stroke="' + C.azul + '" stroke-width="3" style="animation-name:flipNP"') + R(C.azul, 'style="animation-name:flipNP"') },
      { t: 'Modularidad', d: 'Recto, a 45° o a 90°: un mismo nodo resuelve tramos, esquinas y giros, y el sistema crece sin cambiar de pieza.', svg: '<g class="ap" style="animation-name:rot;animation-duration:6s">' + L(C.azul) + R(C.lima) + '</g>' }
    ];
    box.innerHTML = cs.map(function (c, i) { return '<div class="concept rv' + (i % 3 ? ' d' + (i % 3) : '') + '"><svg viewBox="0 0 300 170" aria-hidden="true" style="overflow:hidden">' + c.svg + '</svg><b>' + c.t + '</b><p>' + c.d + '</p></div>'; }).join('');
    $$('.concept', box).forEach(function (el) { rio.observe(el); });
  })();

  /* ========== página de investigación ========== */
  (function calc() {
    var box = $('#dots'); if (!box) return;
    var h = ''; for (var i = 0; i < 460; i++) h += '<i></i>'; box.innerHTML = h;
    var dots = $$('i', box), timer;
    function set(n) {
      $('#calcN').textContent = n; $('#calcD').textContent = Math.round(n / 25); clearInterval(timer);
      dots.forEach(function (d) { d.classList.remove('on'); }); if (RM) { dots.forEach(function (d, i) { d.classList.toggle('on', i < n); }); return; }
      var k = 0; timer = setInterval(function () { for (var s = 0; s < 12 && k < n; s++, k++) dots[k].classList.add('on'); if (k >= n) clearInterval(timer); }, 16);
    }
    $$('.calc .opts button').forEach(function (b) { b.addEventListener('click', function () { $$('.calc .opts button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); set(+b.dataset.n); }); });
    var done = false; onVisible(box, function (v) { if (v && !done) { done = true; set(453); } }, { threshold: 0.3 });
  })();

  (function curveSec() {
    var svg = $('#curve'); if (!svg) return;
    var W = 1200, H = 380, L = 40, R = 20, T = 30, B = 50, pw = W - L - R, ph = H - T - B;
    function X(h) { return L + h / 24 * pw; } function Y(v) { return T + ph - v * ph; }
    var d = '', dOn = '';
    for (var h = 0; h <= 24.001; h += 0.1) { d += (h ? 'L' : 'M') + X(h).toFixed(1) + ',' + Y(demand(h)).toFixed(1); dOn += (h ? 'L' : 'M') + X(h).toFixed(1) + ',' + Y(online(h) * 0.95).toFixed(1); }
    var s = '<defs><linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.fucsia + '" stop-opacity=".5"/><stop offset="1" stop-color="' + C.fucsia + '" stop-opacity="0"/></linearGradient></defs>';
    s += '<rect x="' + X(15) + '" y="' + T + '" width="' + (X(19.3) - X(15)) + '" height="' + ph + '" fill="' + C.lima + '" opacity=".4"/><text x="' + ((X(15) + X(19.3)) / 2) + '" y="' + (T + ph - 12) + '" text-anchor="middle" font-family="Roboto Mono" font-size="13" font-weight="700" fill="#141416">VALLE · ESPERA LARGA</text>';
    for (var k = 0; k <= 24; k += 3) s += '<line x1="' + X(k) + '" x2="' + X(k) + '" y1="' + T + '" y2="' + (T + ph) + '" stroke="#141416" stroke-opacity=".08"/><text x="' + X(k) + '" y="' + (H - 18) + '" text-anchor="middle" font-family="Roboto Mono" font-size="13">' + (k < 10 ? '0' : '') + k + ' h</text>';
    s += '<path d="' + d + 'L' + X(24) + ',' + Y(0) + 'L' + X(0) + ',' + Y(0) + 'Z" fill="url(#gF)"/><path id="cvLine" d="' + d + '" fill="none" stroke="' + C.fucsia + '" stroke-width="4"/><path d="' + dOn + '" fill="none" stroke="' + C.azul + '" stroke-width="2" stroke-dasharray="6 6"/>';
    s += '<g font-family="Roboto Mono" font-size="12"><rect x="' + (L + 20) + '" y="' + (T + 4) + '" width="14" height="4" fill="' + C.fucsia + '"/><text x="' + (L + 40) + '" y="' + (T + 10) + '">Pedidos (demanda)</text><rect x="' + (L + 20) + '" y="' + (T + 24) + '" width="14" height="4" fill="' + C.azul + '"/><text x="' + (L + 40) + '" y="' + (T + 30) + '">Repartidores conectados</text></g>';
    s += '<g id="cvH" style="opacity:0"><line id="cvL" y1="' + T + '" y2="' + (T + ph) + '" stroke="#141416" stroke-width="1.5"/><circle id="cvC" r="8" fill="' + C.lima + '" stroke="#141416" stroke-width="2"/><rect id="cvR" width="260" height="56" fill="#141416"/><text id="cvT1" fill="' + C.lima + '" font-family="Roboto Mono" font-size="15" font-weight="700"></text><text id="cvT2" fill="#fff" font-family="Roboto Mono" font-size="12"></text></g>';
    svg.innerHTML = s;
    var line = $('#cvLine', svg), len = line.getTotalLength();
    if (!RM) { line.style.strokeDasharray = len; line.style.strokeDashoffset = len; line.style.transition = 'stroke-dashoffset 2.4s cubic-bezier(.4,0,.2,1)'; }
    onVisible(svg, function (v) { if (v) line.style.strokeDashoffset = 0; }, { threshold: 0.4 });
    var hg = $('#cvH', svg);
    svg.addEventListener('pointermove', function (e) {
      var r = svg.getBoundingClientRect(), hx = clamp(((e.clientX - r.left) / r.width * W - L) / pw * 24, 0, 23.99), v = demand(hx), y = Y(v), wt = online(hx) / Math.max(v, 0.08);
      hg.style.opacity = 1; ['x1', 'x2'].forEach(function (a) { $('#cvL', svg).setAttribute(a, X(hx)); }); $('#cvC', svg).setAttribute('cx', X(hx)); $('#cvC', svg).setAttribute('cy', y);
      var bx = X(hx) + 14 > W - 280 ? X(hx) - 274 : X(hx) + 14, by = y - 70 < T ? y + 14 : y - 70;
      $('#cvR', svg).setAttribute('x', bx); $('#cvR', svg).setAttribute('y', by);
      var t1 = $('#cvT1', svg), t2 = $('#cvT2', svg); t1.setAttribute('x', bx + 12); t1.setAttribute('y', by + 22); t1.textContent = hhmm(hx) + ' · ' + phase(hx);
      t2.setAttribute('x', bx + 12); t2.setAttribute('y', by + 44); t2.textContent = 'Demanda ' + (v > 0.6 ? 'alta' : v > 0.3 ? 'media' : 'baja') + ' · espera ' + (wt > 2.2 ? 'larga' : wt > 1.2 ? 'media' : 'corta');
    });
    svg.addEventListener('pointerleave', function () { hg.style.opacity = 0; });
  })();

  (function types() {
    var f = $('#tFijo'); if (!f) return;
    var base = '<rect width="300" height="120" fill="#fff"/>';
    for (var i = 0; i < 300; i += 30) base += '<line x1="' + i + '" x2="' + i + '" y1="0" y2="120" stroke="#141416" stroke-opacity=".06"/>';
    for (var j = 0; j < 120; j += 30) base += '<line y1="' + j + '" y2="' + j + '" x1="0" x2="300" stroke="#141416" stroke-opacity=".06"/>';
    f.innerHTML = base + '<circle cx="150" cy="60" r="10" fill="none" stroke="' + C.fucsia + '" stroke-width="2"><animate attributeName="r" values="8;34" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2s" repeatCount="indefinite"/></circle><circle cx="150" cy="60" r="7" fill="' + C.fucsia + '"/>';
    $('#tZonal').innerHTML = base + '<path d="M90,40 L210,40 L190,90 L110,85 Z" fill="none" stroke="' + C.azul + '" stroke-dasharray="4 5"/><circle r="7" fill="' + C.azul + '"><animateMotion dur="5s" repeatCount="indefinite" path="M90,40 L210,40 L190,90 L110,85 Z"/></circle>';
    $('#tMovil').innerHTML = base + '<path d="M10,100 L70,100 L70,40 L160,40 L160,80 L240,80 L240,20 L290,20" fill="none" stroke="' + C.turq + '" stroke-width="2" stroke-dasharray="4 5"/><circle r="7" fill="' + C.turq + '"><animateMotion dur="4s" repeatCount="indefinite" path="M10,100 L70,100 L70,40 L160,40 L160,80 L240,80 L240,20 L290,20"/></circle>';
  })();

  (function chat() {
    var c = $('#chat'); if (!c) return;
    var bs = $$('.bubble', c), done = false;
    onVisible(c, function (v) { if (!v || done) return; done = true; bs.forEach(function (b, i) { setTimeout(function () { b.classList.add('in'); }, RM ? 0 : 400 + i * 900); }); }, { threshold: 0.4 });
  })();
})();
