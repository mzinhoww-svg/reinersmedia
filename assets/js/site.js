/* Reiners Media, script único do site. Sem dependências. */
(function () {
  'use strict';

  /* ---------- Configuração ---------- */
  var CONFIG = {
    whatsapp: '5565999207108',
    youtube: 'https://www.youtube.com/@saladedecisao',
    // TODO: preencher com o appId do rastreador de visitantes do Apollo (painel do Apollo > Website Visitors).
    apolloAppId: '',
    // TODO: preencher com o ID de medição do GA4 (G-XXXXXXX) se for usar GA4.
    ga4Id: '',
    // TODO: confirmar quantas vagas de Fundador ainda restam. null = não mostra a contagem; 0 = esgotado.
    vagasFundador: null,
    // TODO: depoimentos só com autorização por escrito. Formato: {texto:'', nome:'', cargo:''}
    depoimentos: [],
    // TODO: ID do vídeo do trailer da Sala de Decisão no YouTube (ex.: 'dQw4w9WgXcQ').
    trailerYoutubeId: '',
    // Episódios publicados da Sala de Decisão. Formato: {titulo:'', convidado:'', cargo:'', data:'jan/2027', link:''}
    episodios: []
  };
  window.REINERS_CONFIG = CONFIG;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var waLink = function (msg) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- Medição ---------- */
  // Eventos vão para o dataLayer (local). Só saem do navegador se o visitante aceitar
  // os cookies e houver um serviço configurado (GA4).
  window.dataLayer = window.dataLayer || [];
  function track(name, params) {
    params = params || {};
    window.dataLayer.push(Object.assign({ event: name }, params));
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
  }
  window.reinersTrack = track;

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me/') !== -1) {
      track('whatsapp_click', { produto: a.dataset.produto || 'geral', secao: a.dataset.secao || 'geral', pagina: location.pathname });
    } else if (href.indexOf('youtube.com') !== -1) {
      track('youtube_click', { secao: a.dataset.secao || 'geral', pagina: location.pathname });
    }
  });

  /* ---------- Consentimento (LGPD) ---------- */
  var CONSENT_KEY = 'rm-consent';
  function getConsent() { try { return localStorage.getItem(CONSENT_KEY); } catch (err) { return null; } }
  function setConsent(v) { try { localStorage.setItem(CONSENT_KEY, v); } catch (err) { /* modo privado */ } }

  function loadApollo() {
    // Rastreador de visitantes do Apollo: identifica a empresa pelo IP. Só depois do aceite.
    if (!CONFIG.apolloAppId) return; // TODO: definir CONFIG.apolloAppId
    var n = Math.random().toString(36).substring(7);
    var o = document.createElement('script');
    o.src = 'https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache=' + n;
    o.async = true; o.defer = true;
    o.onload = function () { window.trackingFunctions.onLoad({ appId: CONFIG.apolloAppId }); };
    document.head.appendChild(o);
  }

  function loadAnalytics() {
    if (!CONFIG.ga4Id) return; // TODO: definir CONFIG.ga4Id
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.ga4Id);
    document.head.appendChild(s);
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.ga4Id, { anonymize_ip: true });
  }

  var loaded = false;
  function onAccepted() {
    if (loaded) return;
    loaded = true;
    loadAnalytics();
    // TODO: descomentar a linha abaixo quando CONFIG.apolloAppId estiver preenchido.
    // loadApollo();
  }
  window.reinersLoadApollo = loadApollo;

  function showConsentBar() {
    if ($('.consent')) return;
    var bar = document.createElement('div');
    bar.className = 'consent dark';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Aviso de cookies');
    bar.innerHTML =
      '<p>Usamos medição de audiência e um identificador de empresas visitantes (Apollo) só se você aceitar. ' +
      'Sem aceite, nada disso carrega. <a class="link" href="/privacidade/">Política de privacidade</a></p>' +
      '<div class="cta"><button type="button" class="btn ghost" data-consent="accepted">Aceitar</button>' +
      '<button type="button" class="btn ghost" data-consent="rejected">Recusar</button></div>';
    document.body.appendChild(bar);
    document.body.classList.add('has-consent-bar');
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]');
      if (!b) return;
      var v = b.dataset.consent;
      setConsent(v);
      bar.remove();
      document.body.classList.remove('has-consent-bar');
      if (v === 'accepted') onAccepted();
    });
  }

  var consent = getConsent();
  if (consent === 'accepted') onAccepted();
  else if (consent !== 'rejected') showConsentBar();

  $$('[data-open-consent]').forEach(function (b) {
    b.addEventListener('click', function () {
      try { localStorage.removeItem(CONSENT_KEY); } catch (err) { /* nada */ }
      showConsentBar();
      var first = $('.consent button');
      if (first) first.focus();
    });
  });

  /* ---------- Menu ---------- */
  var menuBtn = $('#menuBtn'), nav = $('#nav');
  if (menuBtn && nav) {
    var closeMenu = function () {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = 'Menu';
    };
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Fechar' : 'Menu';
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); }
    });
  }

  /* ---------- Vídeo do topo ---------- */
  var vid = $('#heroVid'), vb = $('#vidBtn');
  if (vid && vb) {
    var saveData = navigator.connection && navigator.connection.saveData;
    var sync = function () {
      var p = vid.paused;
      vb.textContent = p ? 'Tocar vídeo' : 'Pausar vídeo';
      vb.setAttribute('aria-pressed', String(!p));
    };
    if (!reduced && !saveData) {
      var pr = vid.play();
      if (pr && pr.catch) pr.catch(function () { sync(); });
    }
    vid.addEventListener('play', sync);
    vid.addEventListener('pause', sync);
    vb.addEventListener('click', function () {
      if (vid.paused) { var q = vid.play(); if (q && q.catch) q.catch(function () {}); } else vid.pause();
    });
    sync();
  }

  /* ---------- Carrossel de cenários ---------- */
  $$('[data-scroller]').forEach(function (sc) {
    var root = sc.closest('section') || document;
    var move = function (d) {
      var f = sc.querySelector('figure');
      if (!f) return;
      sc.scrollBy({ left: d * (f.getBoundingClientRect().width + 16), behavior: reduced ? 'auto' : 'smooth' });
    };
    var prev = $('[data-prev]', root), next = $('[data-next]', root);
    if (prev) prev.addEventListener('click', function () { move(-1); });
    if (next) next.addEventListener('click', function () { move(1); });
    sc.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    });
  });

  /* ---------- Botão flutuante some perto do contato ---------- */
  var waFloat = $('#waFloat'), contact = $('#contato') || $('#briefing');
  if (waFloat && contact && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { waFloat.classList.toggle('hide', en.isIntersecting); });
    }, { threshold: 0.15 }).observe(contact);
  }

  /* ---------- Formulários que montam a mensagem do WhatsApp ---------- */
  function fieldValue(el) {
    if (el.type === 'radio') {
      var c = el.form.querySelector('input[name="' + el.name + '"]:checked');
      return c ? c.value : '';
    }
    return (el.value || '').trim();
  }
  function validate(el) {
    var v = fieldValue(el);
    var msg = '';
    if (el.hasAttribute('required') && !v) msg = el.dataset.msg || 'Preencha este campo.';
    else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Confira o e-mail, ex.: nome@empresa.com.br.';
    else if (v && el.type === 'tel' && v.replace(/\D/g, '').length < 10) msg = 'Informe o WhatsApp com DDD, ex.: (65) 99999-0000.';
    else if (v && el.type === 'number' && (isNaN(Number(v)) || Number(v) < 0)) msg = 'Use só números.';
    else if (v && el.type === 'date' && el.dataset.after) {
      var start = el.form.querySelector('#' + el.dataset.after);
      if (start && start.value && v < start.value) msg = 'A data final vem depois da inicial.';
    }
    var errId = (el.type === 'radio' ? el.name : el.id) + '-err';
    var err = document.getElementById(errId);
    var targets = el.type === 'radio' ? $$('input[name="' + el.name + '"]', el.form) : [el];
    targets.forEach(function (t) {
      t.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) t.setAttribute('aria-describedby', errId);
    });
    if (err) err.textContent = msg;
    return !msg;
  }

  $$('form[data-wa-form]').forEach(function (form) {
    var fields = $$('input,select,textarea', form).filter(function (el) { return el.name; });
    var btn = $('button[type=submit]', form), status = $('.status', form);
    var btnText = btn.textContent;
    fields.forEach(function (el) {
      el.addEventListener('blur', function () { if (el.type !== 'radio') validate(el); });
      el.addEventListener('change', function () { if (el.type === 'radio') validate(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      var ok = true, firstBad = null;
      var checked = {};
      fields.forEach(function (el) {
        if (el.type === 'radio') { if (checked[el.name]) return; checked[el.name] = 1; }
        if (!validate(el)) { ok = false; if (!firstBad) firstBad = el; }
      });
      if (!ok) {
        status.textContent = 'Falta preencher os campos marcados.';
        firstBad.focus();
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Enviando…';
      var lines = [form.dataset.waIntro || 'Olá, vim pelo site da Reiners Media.'];
      var done = {};
      fields.forEach(function (el) {
        var key = el.type === 'radio' ? el.name : el.id;
        if (done[key]) return; done[key] = 1;
        var v = fieldValue(el);
        if (!v) return;
        var label = el.dataset.label || (el.labels && el.labels[0] ? el.labels[0].textContent.replace('*', '').trim() : el.name);
        lines.push(label + ': ' + v);
      });
      var url = waLink(lines.join('\n'));
      track('form_submit', { form: form.dataset.waForm, pagina: location.pathname });
      var win = window.open(url, '_blank', 'noopener');
      status.innerHTML = '';
      status.append((form.dataset.done || 'Abrimos o WhatsApp com a sua mensagem.') + ' Se não abriu, ');
      var a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'toque aqui';
      a.dataset.produto = form.dataset.waForm; a.dataset.secao = 'formulario';
      status.append(a, '.');
      if (!win) a.focus();
      setTimeout(function () { btn.disabled = false; btn.textContent = btnText; }, 6000);
    });
  });

  /* ---------- Reiners Solo: vagas de Fundador e depoimentos ---------- */
  var fund = $('#fundadores');
  if (fund) {
    var vagas = CONFIG.vagasFundador;
    if (vagas === 0) {
      $('#fundadores-aberto').hidden = true;
      $('#fundadores-esgotado').hidden = false;
      $$('[data-preco-solo]').forEach(function (el) { el.textContent = 'R$ 790'; });
      $$('[data-solo-sub]').forEach(function (el) { el.textContent = 'Vagas de Fundador esgotadas.'; });
    } else if (typeof vagas === 'number') {
      var vv = $('#vagas-restantes');
      vv.hidden = false;
      vv.textContent = vagas === 1 ? 'Resta 1 vaga.' : 'Restam ' + vagas + ' vagas.';
    }
  }
  var dep = $('#depoimentos');
  if (dep && CONFIG.depoimentos.length) {
    $('#depoimentos-lista').innerHTML = CONFIG.depoimentos.map(function (d) {
      return '<figure class="card"><blockquote class="big-quote">“' + esc(d.texto) + '”</blockquote>' +
        '<figcaption>' + esc(d.nome) + (d.cargo ? ', ' + esc(d.cargo) : '') + '</figcaption></figure>';
    }).join('');
    dep.hidden = false;
  }
  if ($('.sticky-cta')) document.body.classList.add('has-sticky');

  /* ---------- Sala de Decisão: episódios e trailer ---------- */
  var epList = $('#episodios-lista');
  if (epList && CONFIG.episodios.length) {
    epList.innerHTML = CONFIG.episodios.map(function (e) {
      return '<li><span><a class="link" href="' + esc(e.link) + '" data-secao="episodios">' + esc(e.titulo) + '</a><br>' +
        '<span class="muted">' + esc(e.convidado) + (e.cargo ? ', ' + esc(e.cargo) : '') + '</span></span>' +
        '<small class="muted">' + esc(e.data) + '</small></li>';
    }).join('');
    epList.hidden = false;
    var empty = $('#episodios-vazio');
    if (empty) empty.hidden = true;
  }
  var trailer = $('#trailer');
  if (trailer && CONFIG.trailerYoutubeId) {
    var id = CONFIG.trailerYoutubeId;
    trailer.hidden = false;
    var fb = $('.yt-facade', trailer);
    fb.style.backgroundImage = 'url(https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg)';
    fb.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.className = 'yt-frame';
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1';
      f.title = 'Trailer da Sala de Decisão';
      f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      fb.replaceWith(f);
      track('youtube_click', { secao: 'trailer', pagina: location.pathname });
    });
  }
})();
