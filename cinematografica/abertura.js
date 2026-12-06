// Camtropic, opção cinematográfica: abertura em lavoura anual (soja, milho ou algodão).
// Voo baixo pelas linhas de plantio. Cada coleta (foto, áudio, avaliação) aparece num ponto da
// lavoura e solta um rastro até o relatório, que vai se montando. Rolando: o relatório vem para a
// frente e sai para o WhatsApp do produtor. O seletor no topo troca a cultura sem recarregar.
(function () {
  var abre = document.getElementById('abre');
  var palco = document.getElementById('palco');
  var canvas = document.getElementById('lavoura');
  if (!abre || !palco || !canvas) return;
  var ctx = canvas.getContext('2d');
  var folha = document.getElementById('folha');
  var linhasEl = document.getElementById('fv-linhas');
  var carimbo = document.getElementById('carimbo');
  var coletasEl = document.getElementById('coletas');
  var ceuDia = document.getElementById('ceu-dia');
  var texto = document.getElementById('abre-texto');
  var zap = document.getElementById('zap');
  var semSinal = document.getElementById('sem-sinal');
  var dica = document.getElementById('dica');
  var fvLocal = document.getElementById('fv-local');

  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var celular = matchMedia('(max-width: 760px)').matches;
  var DPR = Math.min(window.devicePixelRatio || 1, celular ? 1.5 : 1.75);
  var W = 0, H = 0, CX = 0, HY = 0, F = 0;

  function medir() {
    W = palco.clientWidth; H = palco.clientHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  medir();
  addEventListener('resize', medir);

  function semeado(s) { return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function tela(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function sombra(g, x, y, rx, ry, a) {
    var gr = g.createRadialGradient(x, y, 0, x, y, rx);
    gr.addColorStop(0, 'rgba(40,20,8,' + a + ')'); gr.addColorStop(1, 'rgba(40,20,8,0)');
    g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, 6.29); g.fill(); g.restore();
  }
  function brilho(cor, r) {
    var c = tela(r * 2, r * 2), g = c.getContext('2d'), gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(.25, cor.replace('A', '.95'));
    gr.addColorStop(.55, cor.replace('A', '.3'));
    gr.addColorStop(1, cor.replace('A', '0'));
    g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2); return c;
  }
  var SP = [brilho('rgba(255,184,80,A)', 32), brilho('rgba(255,250,235,A)', 32)];

  // ---------- soja: moita baixa de trifólios, luz da direita ----------
  function peSoja(semente) {
    var w = 120, h = 86, bx = 60, by = 80, c = tela(w, h), g = c.getContext('2d'), r = semeado(semente);
    sombra(g, bx, by - 2, 50, 8, .32);
    var tons = ['#1D4720', '#275C27', '#33702E', '#428536', '#55993F', '#72B04E', '#93C762'];
    var fol = [];
    for (var k = 0; k < 34; k++) {
      var dx = (r() * 2 - 1) * 44, cobre = 1 - Math.pow(dx / 46, 2);
      var y = by - 8 - r() * (16 + 44 * cobre);
      fol.push({ x: bx + dx, y: y, a: r() * 6.28, s: .8 + r() * .45 });
    }
    fol.sort(function (a, b) { return b.y - a.y; });
    fol.forEach(function (f) {
      var alto = (by - f.y) / 60, direita = (f.x - bx) / 44;
      var luz = Math.max(0, Math.min(6, Math.round(alto * 4 + direita * 1.4 + r() * 1.4)));
      for (var j = -1; j <= 1; j++) {
        var an = f.a + j * 1.05, d = 6.2 * f.s;
        var lx = f.x + Math.cos(an) * d, ly = f.y + Math.sin(an) * d * .7;
        g.fillStyle = tons[Math.max(0, luz - (j === 0 ? 0 : 1))];
        g.beginPath(); g.ellipse(lx, ly, 7.6 * f.s, 4.4 * f.s, an, 0, 6.29); g.fill();
      }
      g.strokeStyle = 'rgba(20,45,18,.35)'; g.lineWidth = .7;
      g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + Math.cos(f.a) * 9 * f.s, f.y + Math.sin(f.a) * 6 * f.s); g.stroke();
    });
    for (var q = 0; q < 7; q++) {
      g.fillStyle = 'rgba(210,240,160,' + (.18 + r() * .2).toFixed(2) + ')';
      g.beginPath(); g.ellipse(bx + r() * 40, by - 40 - r() * 26, 4 + r() * 3, 2.2, r() * 3, 0, 6.29); g.fill();
    }
    return { c: c, w: w, h: h, ax: bx, ay: by };
  }

  // ---------- milho: colmo com folhas compridas arqueadas, pendão dourado ----------
  function peMilho(semente, espiga) {
    var w = 120, h = 230, bx = 60, by = 224, c = tela(w, h), g = c.getContext('2d'), r = semeado(semente);
    sombra(g, bx, by - 2, 30, 6, .34);
    var topo = 38 + r() * 10, inclina = (r() - .5) * 8;
    function px(t) { return bx + inclina * t; }
    function py(t) { return by - (by - topo) * t; }
    g.strokeStyle = '#5E7A2C'; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(px(.5) + 1, py(.5), px(1), py(1)); g.stroke();
    var tons = ['#2F5A22', '#3C6B28', '#4B7D2E', '#5E8F36', '#77A443'];
    var n = 12;
    for (var i = 0; i < n; i++) {
      var t = .12 + i / n * .78, lado = i % 2 ? 1 : -1;
      var x0 = px(t), y0 = py(t);
      var L = (58 - t * 26) * (.85 + r() * .3);
      var ex = x0 + lado * L, ey = y0 + L * (.15 + r() * .35);
      var cx = x0 + lado * L * .45, cy = y0 - L * (.5 + r() * .2);
      var lw = 8 - t * 2.6;
      var luz = Math.min(4, Math.round(t * 3 + (lado > 0 ? 1 : 0) + r()));
      g.fillStyle = tons[luz];
      g.beginPath(); g.moveTo(x0, y0 - lw * .5);
      g.quadraticCurveTo(cx, cy - lw, ex, ey);
      g.quadraticCurveTo(cx, cy + lw * 1.2, x0, y0 + lw * .5);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,214,140,.38)'; g.lineWidth = .9;
      g.beginPath(); g.moveTo(x0, y0 - lw * .5); g.quadraticCurveTo(cx, cy - lw, ex, ey); g.stroke();
      g.strokeStyle = 'rgba(200,225,150,.35)'; g.lineWidth = .6;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
    }
    if (espiga) {
      var et = .42, ex2 = px(et) + 4, ey2 = py(et);
      g.fillStyle = '#8FA24C';
      g.beginPath(); g.ellipse(ex2 + 3, ey2, 3.6, 10, .25, 0, 6.29); g.fill();
      g.strokeStyle = '#B7864A'; g.lineWidth = .8;
      for (var s = 0; s < 4; s++) { g.beginPath(); g.moveTo(ex2 + 5, ey2 - 9); g.quadraticCurveTo(ex2 + 8, ey2 - 14, ex2 + 6 + s * 1.5, ey2 - 17); g.stroke(); }
    }
    var tx = px(1), ty = py(1);
    g.strokeStyle = '#C9A24E'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(tx, ty + 6); g.lineTo(tx, ty - 16); g.stroke();
    g.strokeStyle = '#E2C26C'; g.lineWidth = 1;
    for (var b = 0; b < 7; b++) {
      var lb = 10 + r() * 8, ab = -1.57 + (b - 3) * .32;
      var sx = tx, sy = ty - 2 - b * 1.6;
      g.beginPath(); g.moveTo(sx, sy);
      g.quadraticCurveTo(sx + Math.cos(ab) * lb * .6, sy + Math.sin(ab) * lb * .6, sx + Math.cos(ab) * lb, sy + Math.sin(ab) * lb * .4 + 4);
      g.stroke();
    }
    return { c: c, w: w, h: h, ax: bx, ay: by };
  }

  // ---------- algodão: arbusto de folhas lobadas com capulhos abertos ----------
  function capulho(g, x, y, rr) {
    sombra(g, x + 1, y + rr * .9, rr * 1.4, rr * .5, .25);
    for (var k = 0; k < 4; k++) {
      var a = k * 1.57 + .4, cx = x + Math.cos(a) * rr * .55, cy = y + Math.sin(a) * rr * .45;
      var gr = g.createRadialGradient(cx - rr * .3, cy - rr * .35, 0, cx, cy, rr);
      gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.7, '#F4F1EA'); gr.addColorStop(1, '#D9D3C6');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr * .72, 0, 6.29); g.fill();
    }
    g.fillStyle = 'rgba(105,70,40,.85)';
    for (var b = 0; b < 3; b++) { var ab = b * 2.1 + 1.1; g.beginPath(); g.ellipse(x + Math.cos(ab) * rr * 1.05, y + Math.sin(ab) * rr * .9, rr * .35, rr * .14, ab, 0, 6.29); g.fill(); }
  }
  function peAlgodao(semente) {
    var w = 110, h = 120, bx = 55, by = 114, c = tela(w, h), g = c.getContext('2d'), r = semeado(semente);
    sombra(g, bx, by - 2, 42, 8, .32);
    g.strokeStyle = '#5B4A2E'; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + 1, by - 78); g.stroke();
    g.lineWidth = 1.3;
    for (var ra = 0; ra < 6; ra++) {
      var yy = by - 20 - ra * 11, ll = 30 - ra * 3, ld = ra % 2 ? 1 : -1;
      g.beginPath(); g.moveTo(bx, yy); g.quadraticCurveTo(bx + ld * ll * .6, yy - 6, bx + ld * ll, yy - 12); g.stroke();
    }
    var tons = ['#1F3F1C', '#2A5224', '#36652C', '#467936', '#5B8E44'];
    var fol = [];
    for (var k = 0; k < 26; k++) {
      var t = r(), meia = 36 * Math.sin(Math.PI * Math.min(1, .25 + t * .85));
      fol.push({ x: bx + (r() * 2 - 1) * meia, y: by - 16 - t * 76, a: r() * 6.28, s: .8 + r() * .4 });
    }
    fol.sort(function (a, b) { return b.y - a.y; });
    fol.forEach(function (f) {
      var luz = Math.max(0, Math.min(4, Math.round((by - f.y) / 80 * 2.5 + (f.x - bx) / 36 + r())));
      g.fillStyle = tons[luz];
      for (var j = -1; j <= 1; j++) {
        var an = f.a + j * .75;
        g.beginPath(); g.ellipse(f.x + Math.cos(an) * 4 * f.s, f.y + Math.sin(an) * 3 * f.s, 7 * f.s, 3.6 * f.s, an, 0, 6.29); g.fill();
      }
    });
    var nb = 9 + Math.floor(r() * 5);
    for (var q = 0; q < nb; q++) {
      var tq = r(), mq = 30 * Math.sin(Math.PI * Math.min(1, .3 + tq * .8));
      capulho(g, bx + (r() * 2 - 1) * mq, by - 20 - tq * 70, 4.2 + r() * 1.6);
    }
    return { c: c, w: w, h: h, ax: bx, ay: by };
  }

  function nuvem(semente) {
    var w = 360, h = 140, c = tela(w, h), g = c.getContext('2d'), r = semeado(semente);
    for (var k = 0; k < 16; k++) {
      var x = 50 + r() * 260, d = Math.abs(x - 180) / 130, rr = (34 + r() * 26) * (1 - d * .55);
      var y = 98 - r() * 30 * (1 - d);
      var gr = g.createRadialGradient(x - rr * .2, y - rr * .4, 0, x, y, rr);
      gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(250,251,252,.75)'); gr.addColorStop(1, 'rgba(235,240,246,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 6.29); g.fill();
    }
    return c;
  }

  // ---------- as três culturas ----------
  var CULTURAS = {
    soja: {
      nome: 'Soja', local: 'Fazenda Boa Vista · Soja',
      ceu: ['#A8D2EA', '#DCEBEC', '#F5ECD3'], sol: [.78, .2, 'rgba(255,246,222,1)', 'rgba(255,232,186,.9)', 'rgba(255,222,160,.25)'],
      morros: ['rgba(120,160,150,.5)', 'rgba(86,128,98,.68)'], freq: 1,
      chao: ['#B8906E', '#9A5E40', '#713820'], nevoa: 'rgba(245,236,211,A)', lado: 'rgba(255,225,170,.2)',
      passoX: celular ? .3 : .26, passoZ: [.1, .15], escala: celular ? .22 : .16,
      pes: function () { return [peSoja(11), peSoja(37), peSoja(73), peSoja(101), peSoja(151), peSoja(199)]; },
      coletas: [
        ['📷', 'Foto · 07:42', 'Foto do talhão 7'],
        ['🪲', 'Percevejos · 1,2 por pano', 'Percevejos: 1,2 por pano · Atenção'],
        ['🎙', 'Áudio · 0:17', 'Nota de voz transcrita'],
        ['🍂', 'Ferrugem-asiática · 3 %', 'Ferrugem-asiática: 3 % · Atenção'],
        ['🐛', 'Lagartas · 4 por pano', 'Lagartas: 4 por pano · Abaixo'],
        ['📍', 'Ponto GPS 14', 'Mapa com 14 pontos'],
        ['✓', 'Recomendação aprovada', 'Reavaliar em 7 dias']
      ]
    },
    milho: {
      nome: 'Milho', local: 'Fazenda Boa Vista · Milho safrinha',
      ceu: ['#C5D0E2', '#F2D7B6', '#F9C98E'], sol: [.8, .1, 'rgba(255,240,205,1)', 'rgba(255,214,150,.92)', 'rgba(255,190,120,.3)'],
      morros: ['rgba(176,136,124,.42)', 'rgba(124,98,86,.6)'], freq: 1,
      chao: ['#B07F60', '#8D5236', '#5E2E19'], nevoa: 'rgba(249,212,165,A)', lado: 'rgba(255,186,104,.3)',
      passoX: celular ? .34 : .29, passoZ: [.1, .15], escala: celular ? .2 : .155,
      pes: function () { return [peMilho(11, true), peMilho(37, false), peMilho(73, true), peMilho(101, false), peMilho(151, true), peMilho(199, false)]; },
      coletas: [
        ['📷', 'Foto · 17:20', 'Foto do talhão 4'],
        ['🦗', 'Cigarrinha · 3 por planta', 'Cigarrinha-do-milho: 3 por planta · Atenção'],
        ['🎙', 'Áudio · 0:21', 'Nota de voz transcrita'],
        ['🐛', 'Lagarta-do-cartucho · 12 %', 'Lagarta-do-cartucho: 12 % das plantas'],
        ['🌽', 'Estande · 3,1 por metro', 'Estande: 3,1 plantas por metro'],
        ['📍', 'Ponto GPS 14', 'Mapa com 14 pontos'],
        ['✓', 'Recomendação aprovada', 'Reavaliar em 10 dias']
      ]
    },
    algodao: {
      nome: 'Algodão', local: 'Fazenda Boa Vista · Algodão',
      ceu: ['#7DB4DF', '#BEDBEF', '#EEF3EC'], sol: [.84, .42, 'rgba(255,255,250,1)', 'rgba(255,250,232,.85)', 'rgba(255,246,220,.2)'],
      morros: ['rgba(110,142,112,.45)', 'rgba(58,92,58,.8)'], freq: 3.2, nuvens: true,
      chao: ['#CDA887', '#B17C57', '#875034'], nevoa: 'rgba(236,242,236,A)', lado: 'rgba(255,240,205,.14)',
      passoX: celular ? .36 : .3, passoZ: [.12, .19], escala: celular ? .19 : .14,
      pes: function () { return [peAlgodao(11), peAlgodao(37), peAlgodao(73), peAlgodao(101), peAlgodao(151), peAlgodao(199)]; },
      coletas: [
        ['📷', 'Foto · 10:05', 'Foto do talhão 2'],
        ['🪲', 'Bicudo · 2 % dos botões', 'Bicudo: 2 % dos botões · Atenção'],
        ['🎙', 'Áudio · 0:14', 'Nota de voz transcrita'],
        ['🍂', 'Ramulária · 5 %', 'Ramulária: 5 % · Atenção'],
        ['☁', 'Capulhos abertos · 60 %', 'Capulhos abertos: 60 %'],
        ['📍', 'Ponto GPS 14', 'Mapa com 14 pontos'],
        ['✓', 'Recomendação aprovada', 'Reavaliar em 7 dias']
      ]
    }
  };

  // ---------- estado da cena ----------
  var ZMIN = .8, ZMAX = 14, ZSPAN = ZMAX - ZMIN;
  var C, PES, plantas, ordem, morros, nuvens, COLETAS;
  var ci, coletas = [], rastros = [], prontas, proxColeta, TE;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function montar(chave) {
    C = CULTURAS[chave] || CULTURAS.soja;
    PES = C.pes();
    plantas = [];
    for (var x = -5.4; x <= 5.4; x += C.passoX) {
      for (var z = ZMIN; z < ZMAX; z += rnd(C.passoZ[0], C.passoZ[1])) {
        plantas.push({ x: x + rnd(-.02, .02), z: z, s: rnd(.86, 1.14), k: Math.floor(Math.random() * PES.length) });
      }
    }
    ordem = plantas.slice();
    morros = [[], []];
    for (var m = 0; m <= 120; m++) {
      var f = C.freq;
      morros[0].push(Math.sin(m * .155 * f) * .5 + Math.sin(m * .41 * f + 1) * .3 + Math.sin(m * .065 * f + 2) * .7);
      morros[1].push(Math.sin(m * .23 * f + 3) * .4 + Math.sin(m * .55 * f) * .25 + Math.sin(m * .105 * f + 5) * .6);
    }
    nuvens = [];
    if (C.nuvens) for (var n = 0; n < 5; n++) nuvens.push({ c: nuvem(7 + n * 31), x: n / 5 + rnd(0, .12), y: rnd(.1, .3), s: rnd(.55, 1), v: rnd(.004, .009) });
    COLETAS = C.coletas;
    coletas.forEach(function (o) { o.el.remove(); });
    coletas = []; rastros = []; ci = 0; prontas = 0;
    linhasEl.innerHTML = ''; carimbo.classList.remove('on');
    if (fvLocal) fvLocal.textContent = C.local;
    TE = performance.now();
    proxColeta = reduz ? 1e15 : TE + 900;
    if (reduz) { COLETAS.forEach(function (c) { var li = document.createElement('li'); li.className = 'on'; li.textContent = c[2]; linhasEl.appendChild(li); }); carimbo.classList.add('on'); }
    document.querySelectorAll('[data-cultura]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cultura') === chave ? 'true' : 'false'); });
  }

  var voo = 0, vooExtra = 0;
  var mx = 0, my = 0, mxs = 0, mys = 0;
  addEventListener('pointermove', function (ev) { mx = ev.clientX / innerWidth - .5; my = ev.clientY / innerHeight - .5; }, { passive: true });
  function zWrap(z) { var r = (z - voo - vooExtra - ZMIN) % ZSPAN; if (r < 0) r += ZSPAN; return r + ZMIN; }
  function proj(x, z) { var zr = zWrap(z); return { x: CX + (x - mxs * .5) * F / zr, y: HY + (celular ? 1.15 : .6) * F / zr, zr: zr }; }

  function novaColeta() {
    if (ci >= COLETAS.length) return;
    var c = COLETAS[ci++];
    var lado = ci % 2 ? -1 : 1;
    var x = lado * (celular ? rnd(.7, 1.3) : rnd(.6, 2.2));
    var zAlvo = celular ? rnd(1.4, 2.1) : rnd(2.4, 4.6);
    var el = document.createElement('div');
    el.className = 'coleta';
    el.innerHTML = '<span class="co-txt"><i>' + c[0] + '</i><b></b></span><i class="co-haste"></i><i class="co-ponto"></i>';
    coletasEl.appendChild(el);
    var o = { x: x, z: zAlvo + voo + vooExtra, el: el, t0: performance.now(), frase: c[1], linha: c[2], digitado: 0, solto: false };
    coletas.push(o);
    requestAnimationFrame(function () { el.classList.add('on'); });
  }
  function chegou(o) {
    var li = document.createElement('li'); li.textContent = o.linha; linhasEl.appendChild(li);
    requestAnimationFrame(function () { li.classList.add('on'); });
    folha.classList.remove('bate'); void folha.offsetWidth; folha.classList.add('bate');
    prontas++;
    if (prontas === COLETAS.length) setTimeout(function () { carimbo.classList.add('on'); }, 250);
  }

  var prog = 0, progS = 0;
  function lerRolagem() {
    var r = abre.getBoundingClientRect(), total = abre.offsetHeight - innerHeight;
    prog = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
  }
  addEventListener('scroll', lerRolagem, { passive: true });
  function suave(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  var T0 = performance.now();
  document.documentElement.classList.add('abrindo');
  setTimeout(function () { document.documentElement.classList.add('titulo-on'); }, reduz ? 0 : 350);
  montar('soja');
  document.querySelectorAll('[data-cultura]').forEach(function (b) {
    b.addEventListener('click', function () { montar(b.getAttribute('data-cultura')); scrollTo(0, 0); });
  });

  var ultimo = performance.now();
  function quadro(agora) {
    var dt = Math.min(50, agora - ultimo) / 1000; ultimo = agora;
    var t = agora - T0;
    if (agora > proxColeta && ci < COLETAS.length) { novaColeta(); proxColeta = agora + (ci < 3 ? 650 : 850); }

    progS += (prog - progS) * Math.min(1, dt * 7);
    voo += dt * (reduz ? 0 : .22);
    vooExtra += (progS * 6 - vooExtra) * Math.min(1, dt * 4);
    mxs += (mx - mxs) * Math.min(1, dt * 2.5); mys += (my - mys) * Math.min(1, dt * 2.5);
    CX = W / 2 + mxs * -30;
    HY = H * ((celular ? .6 : .58) - progS * .35) + mys * -12;
    F = Math.min(W * .6, H * 1.05) * (1 + progS * .3);

    // céu
    var ceu = ctx.createLinearGradient(0, 0, 0, HY);
    ceu.addColorStop(0, C.ceu[0]); ceu.addColorStop(.65, C.ceu[1]); ceu.addColorStop(1, C.ceu[2]);
    ctx.fillStyle = ceu; ctx.fillRect(0, 0, W, HY + 2);
    var sx = W * C.sol[0] - mxs * 20, sy = HY - H * C.sol[1];
    var sol = ctx.createRadialGradient(sx, sy, 0, sx, sy, H * .55);
    sol.addColorStop(0, C.sol[2]); sol.addColorStop(.08, C.sol[3]); sol.addColorStop(.35, C.sol[4]); sol.addColorStop(1, C.sol[4].replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = sol; ctx.fillRect(0, 0, W, HY + 2);
    for (var nu = 0; nu < nuvens.length; nu++) {
      var nv = nuvens[nu];
      nv.x += nv.v * dt * (reduz ? 0 : 1); if (nv.x > 1.25) nv.x -= 1.5;
      var nw = Math.min(W * .32, 420) * nv.s, nh = nw * 140 / 360;
      ctx.globalAlpha = .92;
      ctx.drawImage(nv.c, nv.x * W - nw / 2 - mxs * 14, HY * nv.y * 2.2 - nh * .6, nw, nh);
    }
    ctx.globalAlpha = 1;
    // horizonte (morros, ou a mata do cerrado no algodão)
    for (var mm = 0; mm < 2; mm++) {
      ctx.fillStyle = C.morros[mm]; ctx.beginPath(); ctx.moveTo(0, HY + 1);
      var amp = C.freq > 1 ? (.008 - mm * .002) : (.018 - mm * .006);
      for (var pm = 0; pm <= 120; pm++) ctx.lineTo(pm / 120 * W, HY - H * (.025 + mm * -.008) * (C.freq > 1 ? .55 : 1) - morros[mm][pm] * H * amp - mxs * 6 * (mm + 1));
      ctx.lineTo(W, HY + 1); ctx.closePath(); ctx.fill();
    }
    // terra
    var chao = ctx.createLinearGradient(0, HY, 0, H);
    chao.addColorStop(0, C.chao[0]); chao.addColorStop(.25, C.chao[1]); chao.addColorStop(1, C.chao[2]);
    ctx.fillStyle = chao; ctx.fillRect(0, HY, W, H - HY);

    // plantas, do fundo para a frente
    var entrada = reduz ? 1 : suave(0, 1400, agora - TE);
    for (var i = 0; i < ordem.length; i++) ordem[i]._z = zWrap(ordem[i].z);
    ordem.sort(function (a, b) { return b._z - a._z; });
    for (var i2 = 0; i2 < ordem.length; i2++) {
      var p = ordem[i2], q = proj(p.x, p.z);
      if (q.x < -120 || q.x > W + 120 || q.y > H + 260) continue;
      var perto = suave(ZMIN, ZMIN + .35, q.zr), longe = 1 - suave(ZMAX - 3, ZMAX, q.zr);
      var a2 = perto * longe * (.35 + .65 * entrada);
      if (a2 <= .01) continue;
      var sp = PES[p.k];
      var tam = Math.max(1, p.s * F / q.zr * C.escala), esc = tam / (sp.w / 2);
      ctx.globalAlpha = a2;
      ctx.drawImage(sp.c, q.x - sp.ax * esc, q.y - sp.ay * esc, sp.w * esc, sp.h * esc);
    }
    ctx.globalAlpha = 1;
    // névoa no horizonte
    var nev = ctx.createLinearGradient(0, HY - H * .06, 0, HY + H * .16);
    nev.addColorStop(0, C.nevoa.replace('A', '0')); nev.addColorStop(.35, C.nevoa.replace('A', '.75')); nev.addColorStop(1, C.nevoa.replace('A', '0'));
    ctx.fillStyle = nev; ctx.fillRect(0, HY - H * .06, W, H * .22);
    // luz de lado
    var lado = ctx.createLinearGradient(W, 0, W * .35, H);
    lado.addColorStop(0, C.lado); lado.addColorStop(1, C.lado.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = lado; ctx.fillRect(0, 0, W, H);

    // alvo dos rastros: o relatório
    var fr = folha.getBoundingClientRect(), pr = palco.getBoundingClientRect();
    var ax = fr.left - pr.left + fr.width * .5, ay = fr.top - pr.top + fr.height * .55;

    for (var b = coletas.length - 1; b >= 0; b--) {
      var o = coletas[b], idade = agora - o.t0, qb = proj(o.x, o.z);
      var n = Math.min(o.frase.length, Math.floor(idade / 24));
      if (n !== o.digitado) { o.digitado = n; o.el.querySelector('b').textContent = o.frase.slice(0, n); }
      o.el.style.transform = 'translate3d(' + qb.x.toFixed(1) + 'px,' + qb.y.toFixed(1) + 'px,0) scale(' + Math.max(.8, Math.min(1.1, 3 / qb.zr)).toFixed(3) + ')';
      if (!o.solto && idade > o.frase.length * 24 + 260) { o.solto = true; o.el.classList.add('solta'); rastros.push({ o: o, x0: qb.x, y0: qb.y, t0: agora, dur: celular ? 1000 : 1150 }); }
      if (idade > 3200 || qb.zr < ZMIN + .2) { o.el.remove(); coletas.splice(b, 1); }
    }

    for (var r = rastros.length - 1; r >= 0; r--) {
      var rs = rastros[r], k = (agora - rs.t0) / rs.dur;
      if (k >= 1) { rastros.splice(r, 1); chegou(rs.o); continue; }
      var cxp = (rs.x0 + ax) / 2, cyp = Math.min(rs.y0, ay) - H * .15;
      var cab = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, cauda = Math.max(0, cab - .3);
      for (var j = 0; j < 20; j++) {
        var u = cauda + (cab - cauda) * (j / 19);
        var xx = (1 - u) * (1 - u) * rs.x0 + 2 * (1 - u) * u * cxp + u * u * ax;
        var yy = (1 - u) * (1 - u) * rs.y0 + 2 * (1 - u) * u * cyp + u * u * ay;
        var w = 1 + (j / 20) * (celular ? 6 : 9);
        ctx.globalAlpha = (j / 20) * .9 * (1 - progS);
        ctx.drawImage(SP[j > 17 ? 1 : 0], xx - w, yy - w, w * 2, w * 2);
      }
    }
    ctx.globalAlpha = 1;

    // rolagem: o relatório vem para a frente e sai para o WhatsApp
    texto.style.opacity = (1 - suave(.04, .26, progS)).toFixed(3);
    texto.style.transform = 'translateY(' + (-progS * 120).toFixed(1) + 'px)';
    ceuDia.style.opacity = suave(.12, .6, progS).toFixed(3);
    palco.style.setProperty('--vem', suave(.18, .55, progS).toFixed(3));
    zap.style.opacity = suave(.52, .64, progS).toFixed(3);
    zap.style.transform = 'translate(-50%,0) translateY(' + ((1 - suave(.52, .66, progS)) * 30).toFixed(1) + 'px)';
    semSinal.style.opacity = (1 - suave(.1, .3, progS)).toFixed(3);
    dica.style.opacity = t > 5200 ? (1 - suave(0, .05, progS)).toFixed(3) : 0;
    coletasEl.style.opacity = (1 - suave(.06, .25, progS)).toFixed(3);

    if (visivel) requestAnimationFrame(quadro); else rodando = false;
  }
  var visivel = true, rodando = true;
  new IntersectionObserver(function (es) {
    visivel = es[0].isIntersecting;
    if (visivel && !rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(quadro); }
  }).observe(abre);
  lerRolagem();
  requestAnimationFrame(quadro);
  if ('scrollRestoration' in history && !location.hash) { history.scrollRestoration = 'manual'; scrollTo(0, 0); }
})();
