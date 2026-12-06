// Camtropic, opção cinematográfica: tudo depois da abertura.
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function suave(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  var temGsap = window.gsap && window.ScrollTrigger;
  if (temGsap) gsap.registerPlugin(ScrollTrigger);

  // ---------- rolagem macia ----------
  var lenis = null;
  if (window.Lenis && !reduz) {
    lenis = new Lenis({ duration: .75, smoothWheel: true, wheelMultiplier: 1.15 });
    if (temGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
    else (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var alvo = document.querySelector(a.getAttribute('href')); if (!alvo) return;
      ev.preventDefault();
      if (lenis) lenis.scrollTo(alvo, { offset: -10 }); else alvo.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // ---------- topo e barra de progresso ----------
  var topo = $('#topo'), barra = $('#progresso');
  function noRolar() {
    topo.classList.toggle('rolou', scrollY > 20);
    var max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0).toFixed(4) + ')';
  }
  addEventListener('scroll', noRolar, { passive: true }); noRolar();

  // ---------- cena da visita: 4 telas conforme a rolagem ----------
  var visita = $('#visita'), passos = $$('#passos li'), telas = $$('.cel-tela .tela'), trilho = $('#trilho');
  var cron = $('#cron'), gPontos = $('#pontos-mapa'), etapa = -1, segs = 0;
  var PONTOS = [[45, 60, 'a'], [80, 95, 'm'], [130, 50, 'b'], [150, 120, 'm'], [60, 150, 'b'], [110, 170, 'a'], [95, 130, 'm'], [160, 80, 'b'], [35, 110, 'm'], [125, 95, 'b'], [70, 185, 'm'], [145, 160, 'b'], [100, 40, 'b'], [55, 85, 'a']];
  PONTOS.forEach(function (p, i) {
    var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', 7);
    c.setAttribute('class', 'pm pm-' + p[2]); c.style.setProperty('--i', i);
    gPontos.appendChild(c);
  });
  function mostraEtapa(n) {
    if (n === etapa) return; etapa = n;
    passos.forEach(function (li, i) { li.classList.toggle('on', i === n); li.classList.toggle('feito', i < n); });
    telas.forEach(function (t, i) { t.classList.toggle('on', i === n); });
  }
  function cenaVisita() {
    var r = visita.getBoundingClientRect(), total = visita.offsetHeight - innerHeight;
    var k = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
    mostraEtapa(Math.min(3, Math.floor(k * 4)));
    trilho.style.transform = 'scaleY(' + k.toFixed(3) + ')';
    var km = suave(.25, .48, k), n = Math.round(km * PONTOS.length);
    Array.prototype.forEach.call(gPontos.children, function (c, i) { c.classList.toggle('on', i < n); });
  }
  addEventListener('scroll', cenaVisita, { passive: true }); cenaVisita();
  setInterval(function () { if (etapa === 0) { segs = (segs + 1) % 60; cron.textContent = '0:' + (segs < 10 ? '0' : '') + segs; } }, 1000);

  // ---------- manifesto: palavras acendem ----------
  var man = $('#manifesto');
  if (man) {
    var quentes = ['Word.', 'lavoura,', 'sinal,', 'noite.'];
    man.innerHTML = man.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="w' + (quentes.indexOf(w) >= 0 ? ' quente' : '') + '">' + w + '</span>';
    }).join(' ');
    var ws = $$('#manifesto .w');
    var acende = function () {
      var r = man.getBoundingClientRect();
      var k = (innerHeight * .85 - r.top) / (r.height + innerHeight * .3);
      var n = Math.round(Math.max(0, Math.min(1, k)) * ws.length);
      for (var i = 0; i < ws.length; i++) ws[i].classList.toggle('on', i < n);
    };
    addEventListener('scroll', acende, { passive: true }); acende();
  }

  // ---------- números que contam ----------
  $$('[data-conta]').forEach(function (el) {
    var alvo = +el.getAttribute('data-conta');
    if (reduz || !('IntersectionObserver' in window)) return;
    el.textContent = '0';
    var io2 = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io2.disconnect();
      var t0 = performance.now();
      (function passo(t) { var k = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(alvo * e).toLocaleString('pt-BR'); if (k < 1) requestAnimationFrame(passo); })(t0);
    }, { threshold: .6 });
    io2.observe(el);
  });

  // ---------- faixa que rola ----------
  var ITENS = ['Agrofit com bula', 'Praga pela foto', 'Calagem CFSEMG e IAC', 'Regulagem de máquinas', 'Agenda por voz', 'Diário', 'Despesas e RDV', 'Clima', 'Cotações', 'Excel com dados brutos', 'QR de conferência', 'Portal do gestor', 'Coleta guiada', 'Croqui sorteado', 'Recomendação com prazo'];
  var faixa = $('#faixa');
  if (faixa) { var h = ITENS.map(function (t) { return '<span>' + t + '</span>'; }).join(''); faixa.innerHTML = h + h; }

  // ---------- títulos que sobem palavra por palavra ----------
  function divide(el) {
    var n = 0, w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nos = [];
    while (w.nextNode()) nos.push(w.currentNode);
    nos.forEach(function (no) {
      var frag = document.createDocumentFragment();
      no.textContent.split(/(\s+)/).forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
        var pal = document.createElement('span'); pal.className = 'pal';
        var i = document.createElement('i'); i.style.setProperty('--i', n++); i.textContent = p;
        pal.appendChild(i); frag.appendChild(pal);
      });
      no.parentNode.replaceChild(frag, no);
    });
    el.classList.add('dividido');
  }
  if (!reduz) $$('.secao h2, .contato h2').forEach(divide);

  // ---------- revelar ao rolar ----------
  var revelaveis = $$('.dividido, .cartao, .depos figure, .pessoas figure, .plano, .numeros li, details, .contato-caixa, .beta-linha, .selos li, .ad-c, .pq-c, .extras li');
  if ('IntersectionObserver' in window && !reduz) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    revelaveis.forEach(function (el) {
      el.classList.add('revela');
      var irmaos = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = (irmaos % 4) * 90 + 'ms';
      io.observe(el);
    });
  } else revelaveis.forEach(function (el) { el.classList.add('visto'); });

  // ---------- parallax nos prints ----------
  if (temGsap && !reduz) {
    $$('.cartao .mk > *').forEach(function (img) {
      gsap.fromTo(img, { yPercent: 5 }, { yPercent: -3, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo('.contato-caixa', { '--sobe': 0 }, { '--sobe': 1, ease: 'none', scrollTrigger: { trigger: '.contato', start: 'top bottom', end: 'center center', scrub: true } });
  }

  // ---------- cartões 3D com holofote ----------
  if (mouse) {
    $$('.cartao, .plano').forEach(function (c) {
      c.addEventListener('pointermove', function (ev) {
        var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
        c.style.setProperty('--ty', (x * 8).toFixed(2) + 'deg'); c.style.setProperty('--tx', (y * -7).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); c.style.setProperty('--my', (ev.clientY - r.top) + 'px');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); c.style.setProperty('--mx', '-999px'); });
    });
  }

  // ---------- perguntas abrem macio ----------
  $$('details').forEach(function (d) {
    var sum = d.querySelector('summary'), corpo = d.querySelector('p');
    var wrap = document.createElement('div'); wrap.className = 'faq-corpo'; d.insertBefore(wrap, corpo); wrap.appendChild(corpo);
    sum.addEventListener('click', function (ev) {
      if (reduz) return;
      ev.preventDefault();
      if (d.open) {
        var h = wrap.offsetHeight;
        wrap.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        var alt = wrap.offsetHeight;
        wrap.animate([{ height: '0px', opacity: 0 }, { height: alt + 'px', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    });
  });

  // ---------- cursor e botões magnéticos ----------
  if (mouse && !reduz) {
    var cur = $('#cursor'), cx = -100, cy = -100, tx = -100, ty = -100;
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', function () { cur.classList.remove('on'); });
    (function seg() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; requestAnimationFrame(seg); })();
    $$('a, button, summary, input, .cartao').forEach(function (el) {
      el.addEventListener('pointerenter', function () { cur.classList.add('grande'); });
      el.addEventListener('pointerleave', function () { cur.classList.remove('grande'); });
    });
    $$('.botao').forEach(function (b) {
      b.addEventListener('pointermove', function (ev) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((ev.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px,' + ((ev.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }
  addEventListener('load', function () { if (temGsap) ScrollTrigger.refresh(); });
})();
