/* WANNUCHAY · app móvil */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const { esc, toast } = WN;
  const screen = $('#screen'), topbar = $('#topbar'), tabbar = $('#tabbar');
  let map = null, mapState = { sel: null, pos: null, line: null };
  const ui = { tab: 'inicio', q: '', gq: '' };

  const IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M3.5 19c.5-3.2 2.6-5 5.5-5s5 1.8 5.5 5M15 15c3 0 5 1.4 5.5 4"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M21 3L3 10.5l7 3 3 7z"/><path d="M10 13.5L21 3"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>',
    mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-6.5 8-6.5s7 2 8 6.5"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="5.6" y="5.6" width="1.8" height="1.8" fill="currentColor" stroke="none"/><rect x="16.6" y="5.6" width="1.8" height="1.8" fill="currentColor" stroke="none"/><rect x="5.6" y="16.6" width="1.8" height="1.8" fill="currentColor" stroke="none"/><path d="M14 14h3v3h-3zM20 14v3M17 20h4M14 20h0"/></svg>',
  };

  /* ============ TAMAÑO DEL TEXTO (ajuste por testeo: textos más grandes para adultos) ============ */
  const SIZES = [0.9, 1, 1.12, 1.25, 1.4], SIZE_LABELS = ['Pequeño', 'Normal', 'Grande', 'Muy grande', 'Máximo'];
  let sizeIdx = (() => { const v = WN.get('wn_tx', 1); return Number.isInteger(v) && v >= 0 && v < SIZES.length ? v : 1; })();
  function applySize() { document.documentElement.style.fontSize = (16 * SIZES[sizeIdx]) + 'px'; }
  applySize();
  function sizeModal() {
    modal('<h2>Tamaño del texto</h2><p class="sub">Elige cómo prefieres leer.</p><div class="szrow"><button id="szm" aria-label="Achicar texto"><span>A</span>−</button><div class="szdots" id="szd"></div><button id="szp" aria-label="Agrandar texto"><span>A</span>+</button></div><p class="szlab" id="szl"></p><p class="szprev">Así se verá el texto en toda la app.</p>' +
      '<button class="btn btn-line block" id="szr" style="color:var(--teal)">Volver al tamaño normal</button><p style="text-align:center;margin:.8rem 0 0"><button class="link" id="szh">Ver de nuevo los mensajes de ayuda</button></p>', (w, close) => {
      const paint = () => { $('#szd', w).innerHTML = SIZES.map((x, i) => '<i class="' + (i === sizeIdx ? 'on' : '') + '"></i>').join(''); $('#szl', w).textContent = SIZE_LABELS[sizeIdx]; $('#szm', w).disabled = sizeIdx === 0; $('#szp', w).disabled = sizeIdx === SIZES.length - 1; };
      const set = (i) => { sizeIdx = Math.max(0, Math.min(SIZES.length - 1, i)); WN.set('wn_tx', sizeIdx); applySize(); paint(); WN.track('texto_tamano', { n: sizeIdx }); };
      $('#szm', w).onclick = () => set(sizeIdx - 1); $('#szp', w).onclick = () => set(sizeIdx + 1); $('#szr', w).onclick = () => set(1);
      $('#szh', w).onclick = () => { close(); if (screen.hidden) return; tour.done = {}; location.hash = '#inicio'; setTimeout(() => startTour(/mapa/.test(location.hash) ? 'mapa' : 'inicio', true), 450); }; paint(); });
  }
  const AA = '<span class="aa-i"><b>A</b><small>A</small></span>';

  /* ============ AYUDA FLOTANTE (1.ª y 2.ª vez que se abre la app) ============ */
  const launch = (() => { const n = (parseInt(WN.get('wn_app_launch', 0), 10) || 0) + 1; WN.set('wn_app_launch', n); return n; })();
  const tour = { active: launch <= 2, done: {} };
  const TOURS = {
    inicio: [
      { sel: '[data-go="perfil"]', t: 'Tu perfil', d: 'Aquí ves tus datos, tus puntos y todas tus entregas.' },
      { sel: '#aa', t: 'Tamaño del texto', d: 'Toca aquí para hacer las letras más grandes o más chicas.' },
      { sel: '[data-go="notifs"]', t: 'Avisos', d: 'Aquí llegan las novedades de tu comunidad.' },
      { sel: '.stabs', t: 'Tres pestañas', d: 'Inicio: lo que publican tus vecinos. Guías: aprende a compostar. Seguidos: las personas que sigues.' },
      { sel: '.tabbar a[href="#mapa"]', t: 'Mapa', d: 'Encuentra el punto de acopio más cercano a tu casa.' },
      { sel: '.tabqr', t: 'Escanear QR', d: 'Cuando dejes tus restos en un punto de acopio, toca este botón y registra tu entrega. Ganas 20 puntos.' },
      { sel: '.tabbar a[href="#grupos"]', t: 'Grupos y chat', d: 'Únete a grupos de tu sector y conversa con tus vecinos.' }
    ],
    mapa: [
      { sel: '#mq', t: 'Busca tu sector', d: 'Escribe el nombre de una población o de un punto de acopio.' },
      { sel: '#lst', t: 'Lista de puntos', d: 'Mira todos los puntos de acopio. Los abiertos aparecen primero, y siempre hay uno de respaldo.' },
      { sel: '#loc', t: 'Mi ubicación', d: 'Te muestra el punto de acopio más cercano a donde estás.' },
      { sel: '#chip', t: 'Tus puntos', d: 'Toca aquí para saber dónde canjear tus puntos.' },
      { sel: '#qr', t: 'Escanear QR', d: 'Toca este botón cuando estés en el punto de acopio para registrar tu entrega.' }
    ]
  };
  function maybeTour(name) { const k = name === 'mapa' ? 'mapa' : (!name || name === 'inicio') ? 'inicio' : null; if (k && tour.active && !tour.done[k]) setTimeout(() => startTour(k, false), 500); }
  function startTour(k, force) {
    if (!force && tour.done[k]) return; if (screen.hidden || $('.coach') || $('.wn-modal')) return;
    const steps = TOURS[k].filter((s) => $(s.sel)); if (!steps.length) return;
    const root = $('#shell'), ov = document.createElement('div'); ov.className = 'coach'; root.appendChild(ov); let i = 0;
    const end = () => { tour.done[k] = true; ov.remove(); document.removeEventListener('keydown', onKey); WN.track('ayuda_' + k, { paso: i + 1 }); };
    const onKey = (e) => { if (e.key === 'Escape') end(); }; document.addEventListener('keydown', onKey);
    const show = () => {
      const s = steps[i], el = $(s.sel); if (!el) { i++; return i < steps.length ? show() : end(); }
      const sr = root.getBoundingClientRect(), r = el.getBoundingClientRect(), pad = 6, x = r.left - sr.left - pad, y = r.top - sr.top - pad, w = r.width + pad * 2, h = r.height + pad * 2, last = i === steps.length - 1;
      ov.innerHTML = '<div class="ring" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"></div><div class="bub" role="dialog" aria-label="Ayuda"><i class="arr"></i><b>' + esc(s.t) + '</b><p>' + esc(s.d) + '</p><div class="row"><span>' + (i + 1) + ' de ' + steps.length + '</span>' + (last ? '' : '<button class="skip" type="button">Omitir</button>') + '<button class="nx" type="button">' + (last ? 'Entendido' : 'Siguiente') + '</button></div></div>';
      const b = $('.bub', ov), bw = Math.min(290, sr.width - 20); b.style.width = bw + 'px'; const bh = b.offsetHeight;
      const below = y + h + bh + 16 < sr.height - 8 && (y + h / 2) < sr.height * .6; let top = below ? y + h + 12 : y - bh - 12; top = Math.max(8, Math.min(sr.height - bh - 8, top));
      let left = x + w / 2 - bw / 2; left = Math.max(10, Math.min(sr.width - bw - 10, left)); b.style.left = left + 'px'; b.style.top = top + 'px';
      const ar = $('.arr', b); ar.style.left = Math.max(16, Math.min(bw - 28, x + w / 2 - left - 8)) + 'px'; ar.className = 'arr ' + (below ? 'up' : 'down');
      $('.nx', b).onclick = () => { i++; i < steps.length ? show() : end(); }; const sk = $('.skip', b); if (sk) sk.onclick = end; $('.nx', b).focus();
    };
    show();
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-qr]')) scanModal(); const a = e.target.closest('#aa, [data-aa]'); if (a) sizeModal(); });

  /* ============ ARRANQUE: carga → ingreso → app ============ */
  window.addEventListener('load', () => setTimeout(() => { $('#splash').classList.add('hide'); setTimeout(() => $('#splash').remove(), 700); WN.current() ? enter() : showAuth('register'); }, 2300));
  function enter() { $('#auth').hidden = true; topbar.hidden = tabbar.hidden = screen.hidden = false; route(); }

  /* ============ INGRESO / REGISTRO / RECUPERAR ============ */
  const fld = (n, label, type, attrs) => '<label class="field" data-f="' + n + '"><span class="lbl">' + label + '</span><input name="' + n + '" type="' + (type || 'text') + '" ' + (attrs || '') + '><span class="msg"></span></label>';
  function setErr(box, f, msg) { $$('.field.err', box).forEach((x) => x.classList.remove('err')); const el = $('[data-f="' + f + '"]', box); if (!el) return false; el.classList.add('err'); $('.msg', el).textContent = msg; const i = $('input,select', el); if (i) i.focus(); return false; }
  function showAuth(mode, pre) { const a = $('#auth'); a.hidden = false; topbar.hidden = tabbar.hidden = screen.hidden = true; authView(mode || 'login', pre || {}); }
  function authView(mode, pre) {
    const a = $('#auth'); a.scrollTop = 0; pre = pre || {}; setTimeout(() => { if (!$('.aa-auth', a)) a.insertAdjacentHTML('beforeend', '<button class="aa-auth" data-aa aria-label="Tamaño del texto">' + AA + '</button>'); }, 0);
    const head = (back) => (back ? '<button class="back-btn" data-m="login" aria-label="Volver">←</button>' : '') + '<div class="logo2">WANNUCHAY</div><p class="lema">Lo que uno desecha, otro lo cosecha</p>';
    const tabs = (m) => '<div class="tabs"><button class="' + (m === 'login' ? 'on' : '') + '" data-m="login">Ingresar</button><button class="' + (m === 'register' ? 'on' : '') + '" data-m="register">Registrarse</button></div>';
    if (mode === 'login') {
      a.innerHTML = head() + '<h2>Bienvenido a Wannuchay</h2><p class="sub">Ingresa tu usuario y contraseña para iniciar sesión.</p>' + tabs('login') + '<div id="fm" class="form-msg bad" hidden></div><form novalidate>' +
        fld('id', 'Correo o RUT', 'text', 'autocomplete="username" placeholder="Ingresa tu correo o tu RUT" value="' + esc(pre.id || '') + '"') + fld('pass', 'Contraseña', 'password', 'autocomplete="current-password" placeholder="Contraseña"') +
        '<p style="margin:-.3rem 0 .9rem"><button type="button" class="link" data-m="f1">¿Olvidaste tu contraseña?</button></p><button class="btn btn-teal block" type="submit">Iniciar sesión</button><button class="btn btn-line block" type="button" data-m="register" style="margin-top:.5rem">Registrarse</button></form>' +
        '<div class="sep">Puedes continuar con</div><div class="social"><button class="btn" data-soc="google">G&nbsp; Iniciar sesión con Google</button><button class="btn" data-soc="facebook">f&nbsp; Iniciar sesión con Facebook</button><button class="btn" data-soc="guest">👤&nbsp; Ingresar como invitado</button></div>';
      const f = $('form', a); f.onsubmit = (e) => { e.preventDefault(); const r = WN.login(f.id.value, f.pass.value); if (r.ok) { enter(); location.hash = '#inicio'; return; }
        if (r.field) setErr(a, r.field, r.error); else { const m = $('#fm'); m.textContent = r.error; m.hidden = false; } };
    } else if (mode === 'register') {
      a.innerHTML = head(true) + '<h2>Crea tu cuenta</h2><p class="sub">Son 3 pasos cortos. Así sumas puntos y registras tus entregas.</p>' + tabs('register') + '<div id="wiz"></div>';
      WN.regWizard($('#wiz', a), { fld, setErr: (f, m) => setErr(a, f, m), done: () => { enter(); location.hash = '#inicio'; toast('¡Bienvenida/o! Te regalamos 50 puntos 🌱'); } });
    } else if (mode === 'f1') {
      a.innerHTML = head(true) + '<h2>Recupera tu contraseña</h2><p class="sub">Escribe tu correo o RUT y te damos un código de 6 dígitos.</p><form novalidate>' + fld('id', 'Correo o RUT', 'text', 'placeholder="Ingresa tu correo o tu RUT" value="' + esc(pre.id || '') + '"') + '<button class="btn btn-teal block" type="submit">Enviar código</button></form>';
      const f = $('form', a); f.onsubmit = (e) => { e.preventDefault(); const r = WN.requestReset(f.id.value); if (!r.ok) return setErr(a, 'id', r.error);
        toast('<b>Código de prueba: ' + r.code + '</b><br><small>En la versión final llegará a tu correo.</small>', { html: true, sticky: true }); authView('f2', { id: f.id.value }); };
    } else if (mode === 'f2') {
      a.innerHTML = head(true) + '<h2>Escribe el código</h2><p class="sub">Ingresa los 6 dígitos del aviso en pantalla (versión de prueba).</p><form novalidate>' + fld('code', 'Código de 6 dígitos', 'text', 'inputmode="numeric" maxlength="6" placeholder="000000"') + '<button class="btn btn-teal block" type="submit">Verificar código</button><p><button type="button" class="link" data-m="f1">Pedir otro código</button></p></form>';
      const f = $('form', a); f.onsubmit = (e) => { e.preventDefault(); const r = WN.checkReset(pre.id, f.code.value); if (!r.ok) return setErr(a, 'code', r.error); authView('f3', { id: pre.id, code: f.code.value }); };
    } else if (mode === 'f3') {
      a.innerHTML = head(true) + '<h2>Crea tu nueva contraseña</h2><p class="sub">Mínimo 6 caracteres.</p><form novalidate>' + fld('pass', 'Nueva contraseña', 'password', 'autocomplete="new-password"') + fld('pass2', 'Repetir contraseña', 'password', 'autocomplete="new-password"') + '<button class="btn btn-teal block" type="submit">Guardar contraseña</button></form>';
      const f = $('form', a); f.onsubmit = (e) => { e.preventDefault(); const r = WN.resetPassword(pre.id, pre.code, f.pass.value, f.pass2.value); if (!r.ok) return setErr(a, f.pass.value.length < 6 ? 'pass' : 'pass2', r.error); toast('Contraseña actualizada. Ya puedes ingresar.'); authView('login', { id: pre.id }); };
    }
  }
  $('#auth').addEventListener('click', (e) => {
    const m = e.target.closest('[data-m]'); if (m) { const i = $('input[name=id]', $('#auth')); authView(m.dataset.m, { id: i && i.value }); return; }
    const s = e.target.closest('[data-soc]'); if (!s) return;
    if (s.dataset.soc === 'guest') WN.loginGuest(); else { WN.loginDemoSocial(s.dataset.soc); toast('Ingreso de demostración: aún no está conectado a Google/Facebook reales.'); }
    enter(); location.hash = '#inicio';
  });

  /* ============ MODAL / helpers ============ */
  function modal(html, mount) {
    const w = document.createElement('div'); w.className = 'wn-modal'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.innerHTML = '<div class="box"><button class="x" aria-label="Cerrar">×</button>' + html + '</div>'; $('#modal-root').appendChild(w);
    const close = () => w.remove(); $('.x', w).onclick = close; w.addEventListener('mousedown', (e) => { if (e.target === w) close(); });
    if (mount) mount(w, close); return close;
  }
  const isG = () => { const u = WN.current(); return !u || u.guest; };
  function needAccount(msg) { modal('<h2>Necesitas una cuenta</h2><p class="sub">' + esc(msg) + '</p><button class="btn btn-teal block" id="na">Crear cuenta o ingresar</button><p style="text-align:center"><button class="link" id="nb">Seguir como invitado</button></p>', (w, close) => { $('#na', w).onclick = () => { close(); WN.logout(); showAuth('register'); }; $('#nb', w).onclick = close; }); }
  const firstName = (u) => (u.guest ? 'invitado' : (u.nombre || '').split(' ')[0]);

  /* ============ DATOS DEL FORO (ejemplo + lo que publica la persona) ============ */
  const SEED_POSTS = [
    { id: 's1', autor: 'Antonia G.', titulo: 'Lindas fotos', texto: 'Hermosa foto de mi hermoso balcón con mi compostera.', icono: '🪴', likes: 14, com: 2, ts: Date.now() - 3 * 3600e3 },
    { id: 's2', autor: 'Luis M.', titulo: 'Mi huerto', texto: 'Les comparto imágenes de mi huerto: he usado tierra compostada hecha por mí mismo. ¡Saludos!', icono: '🥬', likes: 23, com: 5, ts: Date.now() - 20 * 3600e3 },
    { id: 's3', autor: 'Florcita 1313', titulo: 'Primera cosecha', texto: 'Hola vecinos, hoy pude probar el compost con la guía publicada en el sitio. Les comparto mi avance.', icono: '🌱', likes: 10, com: 1, ts: Date.now() - 2 * 86400e3 }
  ];
  const posts = () => (WN.get('wn_posts', []) || []).concat(SEED_POSTS).sort((a, b) => b.ts - a.ts);
  const likes = () => WN.get('wn_likes', {}); const follows = () => WN.get('wn_follow', []);
  const SEED_GROUPS = [
    { id: 'compost', nombre: 'Grupo Compost', desc: 'Este es un espacio abierto para aprender a transformar nuestros residuos orgánicos en tierra fértil. No importa si vives en departamento, casa o con patio.', miembros: 128 },
    { id: 'guias', nombre: 'Grupo guías ecológicas y sustentables', desc: 'Compartimos guías, recetas con cáscaras y tallos, y trucos para que nada se pierda en la cocina.', miembros: 96 },
    { id: 'bombero', nombre: 'Grupo vecinal Bombero Garrido', desc: 'Avisos y dudas de las familias del sector. ¡Coordinemos los días de entrega al punto de acopio!', miembros: 54 },
    { id: 'feria', nombre: 'Feria Felicur · avisos', desc: 'Novedades de la feria, fruta apartada para compost y eventos de la comunidad.', miembros: 71 }
  ];
  const uid = () => { const s = WN.session(); return s && !s.guest ? s.id : null; };
  const myGroups = () => (WN.get('wn_groups', {})[uid()] || []);
  const chats = () => WN.get('wn_chats', {});
  function pushChat(id, from, text) { const c = chats(); (c[id] = c[id] || []).push({ from, text, ts: Date.now() }); WN.set('wn_chats', c); }
  function seedChats() { const c = chats(); if (!c.lombitoro) { c.lombitoro = [{ from: 'Lombitoro', text: 'Bienvenida/o a la app de Wannuchay. Aquí podrás compartir y aprender sobre compost y puntos de acopio cercanos. Cualquier consulta me puedes escribir y con gusto te ayudo. 🪱', ts: Date.now() }]; WN.set('wn_chats', c); } }

  /* ============ ROUTER ============ */
  function route() {
    if (screen.hidden) return;
    const h = (location.hash || '#inicio').replace(/^#\/?/, ''), [name, arg] = h.split('/');
    if (map) { try { map.remove(); } catch (e) { } map = null; }
    document.body.classList.remove('print-guide'); screen.className = 'screen'; screen.innerHTML = ''; screen.onclick = null;
    const r = { inicio, mapa, grupos, chat, perfil, guia, crear, notifs, entregas, guardados, chatview: () => chatView(arg) }[name] || inicio;
    const deep = ['guia', 'crear', 'notifs', 'entregas', 'guardados', 'chatview'].includes(name);
    paintBars(name, deep, arg); r(arg); screen.scrollTop = 0; syncFab(); maybeTour(name);
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('wn:points', () => { if (screen.hidden) return; const pts = WN.fmt((WN.current() || {}).points || 0); const c = $('.chip-pts'); if (c) c.textContent = '🏆 Puntos ' + pts; const sp = $('.strip .pts'); if (sp) sp.textContent = pts; });
  /* Botón «Publicar»: fijo sobre la barra inferior; no se mueve cuando se sube o se baja */
  function syncFab() {
    let f = $('#pubfab');
    if (!f) { f = document.createElement('button'); f.id = 'pubfab'; f.className = 'fab'; f.type = 'button'; f.setAttribute('data-go', 'crear'); f.textContent = '＋ Publicar'; $('#shell').appendChild(f); }
    const name = (location.hash || '#inicio').replace(/^#\/?/, '').split('/')[0] || 'inicio';
    f.hidden = screen.hidden || name !== 'inicio' || ui.tab === 'guias';
    f.style.bottom = (tabbar.offsetHeight + 14) + 'px';
  }
  function unread() { return WN.get('wn_notif_seen', 0) < 1; }
  function paintBars(name, deep, arg) {
    const u = WN.current() || { guest: true, nombre: 'Invitado' };
    const title = { guia: 'Guía', crear: 'Nueva publicación', notifs: 'Notificaciones', entregas: 'Tus entregas', guardados: 'Guardados', chatview: 'Chat' }[name];
    topbar.innerHTML = deep ? '<button class="ib back" id="tb" aria-label="Volver">←</button><div class="hi"><b>' + title + '</b></div><button class="ib aa" id="aa" aria-label="Tamaño del texto">' + AA + '</button>' :
      '<button class="ib" data-go="perfil" aria-label="Mi perfil">' + (u.guest ? IC.user : WN.avatarHTML(u)) + '</button><div class="hi"><small>Bienvenid@</small><b>' + esc(firstName(u)) + '</b></div><button class="ib aa" id="aa" aria-label="Tamaño del texto">' + AA + '</button><button class="ib" data-go="notifs" aria-label="Notificaciones">' + IC.bell + (unread() ? '<span class="dot"></span>' : '') + '</button>';
    const tb = $('#tb'); if (tb) tb.onclick = () => (history.length > 1 ? history.back() : (location.hash = '#inicio'));
    const nav = [['inicio', 'Inicio', IC.home], ['mapa', 'Mapa', IC.pin], ['grupos', 'Grupos', IC.people], ['chat', 'Chat', IC.send]];
    const cur = { guia: 'inicio', crear: 'inicio', chatview: 'chat', perfil: '', notifs: '', entregas: '', guardados: '' }[name]; const on = cur === undefined ? name : cur;
    const tabA = (n) => '<a href="#' + n[0] + '" class="' + (n[0] === on ? 'on' : '') + '" aria-label="' + n[1] + '">' + n[2] + '<span>' + n[1] + '</span>' + '</a>';
    tabbar.innerHTML = nav.slice(0, 2).map(tabA).join('') + '<button class="tabqr" data-qr aria-label="Escanear QR para registrar una entrega">' + IC.qr + '<span>Escanear QR</span></button>' + nav.slice(2).map(tabA).join('');
  }
  document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) location.hash = '#' + g.dataset.go; });

  /* ============ INICIO (Seguidos / Inicio / Guías) ============ */
  function postHTML(p) {
    const lk = likes(), on = !!lk[p.id], n = p.likes + (on ? 1 : 0), u = WN.current(), saved = u && !u.guest && (u.saved || []).includes('post:' + p.id), fol = follows().includes(p.autor);
    return '<article class="post" data-id="' + p.id + '"><div class="hd"><span class="wn-avatar ini">' + esc(WN.initials(p.autor)) + '</span><b>' + esc(p.autor) + '<small>' + WN.ago(p.ts) + '</small></b>' + (p.mio ? '' : '<button data-act="fol" data-a="' + esc(p.autor) + '" class="' + (fol ? 'on' : '') + '">' + (fol ? 'Siguiendo' : 'Seguir') + '</button>') + '</div><h3>' + esc(p.titulo) + '</h3><div class="img">' + (p.img ? '<img src="' + p.img + '" alt="Imagen de la publicación">' : p.icono || '🌿') + '</div><p>' + esc(p.texto) + '</p><div class="ft"><div class="l"><button data-act="like" class="' + (on ? 'on' : '') + '" aria-label="Me gusta">' + IC.heart + '<span>' + n + '</span></button><button aria-label="Comentarios" data-act="com">' + IC.send.replace('<svg', '<svg style="width:19px;height:19px"') + '<span>' + p.com + '</span></button></div><div class="r"><button class="sv ' + (saved ? 'on' : '') + '" data-act="save" aria-label="Guardar">' + IC.mark + '</button></div></div></article>';
  }
  function inicio() {
    const draw = () => {
      const gu = isG(), us = WN.current() || {};
      let h = (gu ? '<div class="strip"><div><b>Estás como invitado</b><span>Crea tu cuenta para sumar puntos.</span></div><button class="btn btn-orange sm" id="sg">Crear cuenta</button></div>' : '<div class="strip"><div><small>Tus puntos</small><b class="pts">' + WN.fmt(us.points || 0) + '</b></div><button class="btn btn-orange" data-qr>' + IC.qr + ' Escanear QR</button></div>') + '<input class="search" id="q" type="search" placeholder="Buscar" value="' + esc(ui.q) + '" aria-label="Buscar"><div class="stabs" role="tablist">' + ['seguidos', 'inicio', 'guias'].map((t) => '<button role="tab" data-t="' + t + '" class="' + (ui.tab === t ? 'on' : '') + '">' + { seguidos: 'Seguidos', inicio: 'Inicio', guias: 'Guías' }[t] + '</button>').join('') + '</div>';
      const q = ui.q.trim().toLowerCase();
      if (ui.tab === 'guias') { const l = WN.GUIDES.filter((g) => !q || g.titulo.toLowerCase().includes(q)); h += l.length ? l.map((g) => '<a class="gcard-app" href="#guia/' + g.id + '"><div class="in"><small>Infografía · lectura de ' + g.mins + ' min</small><h3>' + esc(g.titulo) + '</h3><span class="btn btn-rust sm">Leer guía</span></div></a>').join('') : '<div class="empty">No encontramos guías con esa palabra.</div>'; }
      else {
        let l = posts().filter((p) => !q || (p.titulo + p.texto + p.autor).toLowerCase().includes(q));
        if (ui.tab === 'seguidos') { l = l.filter((p) => follows().includes(p.autor) || p.mio); h += l.length ? '' : '<div class="empty">Aún no sigues a nadie. Ve a <b>Inicio</b> y toca “Seguir” en las personas de tu comunidad.</div>'; }
        else h += '<p class="canje">Canjea tus puntos en el <a href="../index.html#tienda">sitio web de Wannuchay</a>.</p>';
        const lim = ui.more ? 99 : 3; h += l.slice(0, lim).map(postHTML).join('') + (l.length > lim ? '<button class="btn btn-line block more-btn" id="more" style="color:var(--teal)">Ver más publicaciones (' + (l.length - lim) + ')</button>' : '');
      }
      screen.innerHTML = h; syncFab();
      const sg = $('#sg'); if (sg) sg.onclick = () => { WN.logout(); showAuth('register'); }; const mo = $('#more'); if (mo) mo.onclick = () => { ui.more = true; draw(); };
      const q2 = $('#q'); q2.oninput = (e) => { ui.q = e.target.value; const pos = e.target.selectionStart; draw(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
      $$('.stabs button').forEach((b) => b.onclick = () => { ui.tab = b.dataset.t; draw(); });
    };
    draw();
    screen.onclick = (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, id = (b.closest('.post') || {}).dataset && b.closest('.post').dataset.id;
      if (isG()) return needAccount('Para interactuar con la comunidad necesitas una cuenta.');
      if (a === 'like') { const lk = likes(); lk[id] = !lk[id]; WN.set('wn_likes', lk); draw(); }
      if (a === 'fol') { let f = follows(); const n = b.dataset.a; f = f.includes(n) ? f.filter((x) => x !== n) : f.concat(n); WN.set('wn_follow', f); draw(); }
      if (a === 'save') { const on = WN.toggleSaved('post:' + id); toast(on ? 'Publicación guardada.' : 'Quitada de guardados.'); draw(); }
      if (a === 'com') toast('Los comentarios llegan en la próxima versión.');
    };
  }

  /* ============ CREAR PUBLICACIÓN ============ */
  function crear() {
    if (isG()) { screen.innerHTML = '<div class="empty">Para publicar necesitas una cuenta.<br><br><button class="btn btn-teal sm" id="cg">Crear cuenta</button></div>'; $('#cg').onclick = () => { WN.logout(); showAuth('register'); }; return; }
    screen.innerHTML = '<form id="pf" novalidate><label class="field" data-f="t"><span class="lbl">Título</span><input name="t" maxlength="60" placeholder="Escribe aquí…"><span class="msg"></span></label><label class="field" data-f="d"><span class="lbl">Descripción</span><textarea name="d" maxlength="500" placeholder="Escribe aquí…"></textarea><span class="msg"></span></label>' +
      '<div class="photo-edit"><span id="pv" class="post" style="margin:0;padding:0;width:84px;height:84px;display:grid;place-items:center;font-size:1.8rem;overflow:hidden">🖼️</span><div class="btns"><label class="btn btn-line sm" for="file" style="color:var(--ink)">Subir archivo</label><input id="file" type="file" accept="image/*"><small style="color:var(--muted)">Opcional · foto JPG o PNG</small></div></div><button class="btn btn-orange" style="float:right" type="submit">Crear</button></form>';
    let img = null; const f = $('#pf');
    $('#file').onchange = async (e) => { try { img = await WN.compressImage(e.target.files[0], 700); $('#pv').innerHTML = '<img src="' + img + '" alt="" style="width:100%;height:100%;object-fit:cover">'; } catch (er) { toast(er.message); } };
    f.onsubmit = (e) => { e.preventDefault(); if (f.t.value.trim().length < 3) return setErr(screen, 't', 'Escribe un título.'); if (f.d.value.trim().length < 5) return setErr(screen, 'd', 'Cuéntanos un poco más.');
      const u = WN.current(), l = WN.get('wn_posts', []) || []; l.push({ id: 'u' + Date.now(), autor: u.nombre, mio: true, titulo: f.t.value.trim(), texto: f.d.value.trim(), img, icono: '🌿', likes: 0, com: 0, ts: Date.now() }); if (!WN.set('wn_posts', l)) return;
      WN.addPoints(3, 'foro', 'Publicación en el foro', f.t.value.trim()); WN.track('post_creado'); ui.tab = 'inicio'; toast('¡Publicado! +3 puntos por participar 🌱'); location.hash = '#inicio'; };
  }

  /* ============ GUÍA ============ */
  function guia(id) {
    const g = WN.GUIDES.find((x) => x.id === id); if (!g) { screen.innerHTML = '<div class="empty">No encontramos esa guía.</div>'; return; }
    const u = WN.current(), read = u && !u.guest && (u.guidesRead || []).includes(g.id);
    screen.innerHTML = '<article id="g"><h1 class="g-title">' + esc(g.head || g.titulo) + '</h1><p class="g-lead">' + esc(g.intro) + '</p><img class="g-img" src="assets/guia-ilustracion.jpg" alt="Ilustración de compostaje"><h2 class="g-h">Reglas de oro</h2><div class="g-box"><ul>' + g.reglas.map((r) => '<li>' + esc(r) + '</li>').join('') + '</ul></div>' +
      (g.si ? '<h2 class="g-h">1. ¿Qué puedo echar?</h2><div class="g-teal"><b>Sí</b><ul>' + g.si.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div><div class="g-teal"><b>No</b><ul>' + g.no.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : '') +
      '<h2 class="g-h">' + (g.si ? '2. ' : '') + 'Cómo empezar</h2>' + g.pasos.map((p, i) => '<div class="g-step"><div class="n">' + (i + 1) + '</div><div class="b"><h4>' + esc(p[0]) + '</h4><p>' + esc(p[1]) + '</p></div></div>').join('') +
      '<div class="g-teal" style="margin-top:1rem"><b>Para que sea seguro</b><ul>' + g.seguro.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
      (g.espacio ? '<h2 class="g-h">¿Y si no tengo espacio?</h2>' + g.espacio.map((x) => '<div class="g-box" style="margin-bottom:.5rem"><b>' + esc(x[0]) + '</b><br>' + esc(x[1]) + '</div>').join('') : '') +
      '<div class="g-ret no-print"><b>Tu compost vuelve a la tierra</b><span>Si no compostas en casa, deja tus restos en un punto de acopio.</span><div class="acts"><button class="btn btn-rust sm" data-g="dl">Descargar guía</button><a class="btn btn-dark sm" href="#mapa">Puntos de acopio</a></div></div>' +
      '<div class="g-ret no-print" id="useful"><b>¿Te sirvió esta guía?</b><span>' + (read ? 'Ya sumaste tus +5 puntos' : '+5 puntos por leerla') + '</span><div class="acts"><button class="btn btn-rust sm" data-g="yes">Sí, me sirvió</button><button class="btn btn-dark sm" data-g="no">Me faltó algo</button></div></div></article>';
    $('#g').onclick = (e) => { const b = e.target.closest('[data-g]'); if (!b) return; const a = b.dataset.g;
      if (a === 'dl') { if (!isG()) WN.pushList('guidesDownloaded', g.id); toast(isG() ? 'Aquí tienes el texto de la guía para copiar.' : 'Guía guardada en tu perfil.'); { const gt = document.getElementById('top') || document.getElementById('g'); WN.showText(g.titulo, gt ? gt.innerText : g.titulo); } }
      if (a === 'yes') { if (isG()) { WN.track('guia_feedback'); return needAccount('Para sumar tus +5 puntos necesitas una cuenta. ¡Gracias por leer!'); }
        if (!(WN.current().guidesRead || []).includes(g.id)) { WN.pushList('guidesRead', g.id); WN.addPoints(5, 'guia', 'Guía leída: ' + g.titulo.replace(/[¿?]/g, ''), 'Lectura completa'); toast('¡Gracias! Sumaste +5 puntos 🌱'); } else toast('¡Gracias! Ya habías sumado los puntos.');
        $('#useful span').textContent = 'Ya sumaste tus +5 puntos'; WN.track('guia_feedback', { r: 'si' }); }
      if (a === 'no') modal('<h2>¡Gracias por avisarnos!</h2><p class="sub">Vamos a mejorar esta guía. ¿Qué te faltó?</p><label class="field"><textarea id="fbt" placeholder="Escribe tu comentario"></textarea></label><button class="btn btn-teal block" id="fbs">Enviar comentario</button>', (w, close) => { $('#fbs', w).onclick = () => { const t = $('#fbt', w).value.trim(); if (t) { const l = WN.get('wn_feedback', []); l.push({ guia: g.id, texto: t, ts: Date.now() }); WN.set('wn_feedback', l); } close(); toast('Gracias, así mejoramos Wannuchay.'); WN.track('guia_feedback', { r: 'falto' }); }; }); };
  }

  /* ============ MAPA ============ */
  function mapa() {
    screen.className = 'screen flush'; const u = WN.current() || {};
    screen.innerHTML = '<div class="mapbox"><div id="map" aria-label="Mapa de puntos de acopio"></div><div class="mapui"><input id="mq" type="search" placeholder="Buscar punto de acopio o sector" aria-label="Buscar punto"></div><button class="chip-pts" id="chip">🏆 Puntos ' + WN.fmt(u.points || 0) + '</button><div class="tip" id="tip" hidden>Los puntos recolectados se pueden canjear en el <a href="../index.html#tienda">sitio web oficial de Wannuchay</a>.</div><button class="listfab" id="lst">📋 Lista de puntos</button><button class="locfab" id="loc" aria-label="Usar mi ubicación">📍</button><button class="qrfab" id="qr" aria-label="Escanear QR">' + IC.qr + '<span>Escanear QR</span></button><div class="sheetp" id="sp" hidden></div></div>';
    $('#chip').onclick = () => { $('#tip').hidden = !$('#tip').hidden; };
    if (typeof L === 'undefined') { $('#map').innerHTML = '<div class="empty" style="margin:1rem">No se pudo cargar el mapa. Revisa tu conexión.</div>'; }
    else {
      map = L.map('map', { zoomControl: false }).setView([-34.9835, -71.24], 14);
      (WN.baseGrid() || L.layerGroup()).addTo(map); WN.baseTiles().addTo(map);
      map._m = {}; WN.POINTS.forEach((p) => { const m = L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [30, 30], iconAnchor: [8, 30] }), title: p.nombre }).addTo(map); m.on('click', () => selPoint(p.id)); map._m[p.id] = m; });
      setTimeout(() => { try { if (map._container && map._container.isConnected) map.invalidateSize(); } catch (e) { } }, 200);
    }
    $('#mq').oninput = (e) => { const q = e.target.value.trim().toLowerCase(); if (!q) return; const p = WN.POINTS.find((x) => (x.nombre + ' ' + x.dir).toLowerCase().includes(q)); if (p) selPoint(p.id, true); };
    $('#loc').onclick = () => { if (!navigator.geolocation) return toast('Tu teléfono no permite ubicación.'); toast('Buscando tu ubicación…');
      navigator.geolocation.getCurrentPosition((pos) => { mapState.pos = [pos.coords.latitude, pos.coords.longitude]; if (map) L.marker(mapState.pos, { icon: L.divIcon({ className: '', html: '<div class="pin me"></div>', iconSize: [18, 18] }) }).addTo(map); const n = WN.ranked(mapState.pos)[0]; selPoint(n.id, true); toast('Punto abierto más cercano: ' + n.nombre + ' (' + n.km.toFixed(1) + ' km)'); }, () => toast('No pudimos obtener tu ubicación. Busca tu sector arriba o abre «Lista de puntos».'), { timeout: 9000 }); };
    $('#lst').onclick = pointsList;
    $('#qr').onclick = scanModal;
    $('#sp').onclick = (e) => { const b = e.target.closest('[data-act]'); if (!b) return; const p = WN.POINTS.find((x) => x.id === mapState.sel) || {};
      if (b.dataset.act === 'route') { WN.track('acopio_comollegar', { id: p.id }); window.open(WN.routeURL(p), '_blank', 'noopener'); }
      if (b.dataset.act === 'scan') scanModal(p.id);
      if (b.dataset.act === 'close') { $('#sp').hidden = true; mapState.sel = null; if (map) Object.keys(map._m).forEach((k) => { const el = map._m[k].getElement(); if (el) el.firstChild.classList.remove('on'); }); return; }
      if (b.dataset.act === 'alt') selPoint(b.dataset.id, true);
      if (b.dataset.act === 'list') pointsList(); };
  }
  /* M6 · ruta simple: sin línea recta confusa; distancia, minutos a pie y un solo botón. Si el punto está cerrado, se ofrece uno de respaldo. */
  function selPoint(id, fly) {
    const pos = mapState.pos, p = WN.ranked(pos).find((x) => x.id === id); mapState.sel = id;
    if (map) { Object.keys(map._m).forEach((k) => { const el = map._m[k].getElement(); if (el) el.firstChild.classList.toggle('on', k === id); }); if (fly) map.setView([p.lat, p.lng], 16); if (mapState.line) { map.removeLayer(mapState.line); mapState.line = null; } }
    const alt = !p.info.open ? WN.backups(id, pos).find((x) => x.info.open) : null;
    const s = $('#sp'); s.hidden = false;
    s.innerHTML = '<button class="sp-x" data-act="close" aria-label="Cerrar y volver al mapa">×</button><b>' + esc(p.nombre) + '</b><p><span class="' + (p.info.open ? 'badge-open' : 'badge-closed') + '">' + esc(p.info.text) + '</span></p><p>' + esc(p.dir) + '</p>' +
      (p.km != null ? '<p class="walk">🚶 A ' + WN.walkMin(p.km) + ' min caminando (' + p.km.toFixed(1) + ' km)</p>' : '<p>Toca 📍 para saber cuánto falta.</p>') + '<p>♻️ ' + esc(p.residuos) + '</p>' +
      (alt ? '<div class="alt-box"><b>Punto de respaldo abierto:</b> ' + esc(alt.nombre) + (alt.km != null ? ' · ' + alt.km.toFixed(1) + ' km' : '') + '<br><button class="link" data-act="alt" data-id="' + alt.id + '">Ir a ese punto</button></div>' : '') +
      '<div class="acts"><button class="btn btn-teal sm" data-act="route">Cómo llegar</button><button class="btn btn-line sm" style="color:var(--rust)" data-act="scan">Registrar entrega</button></div><p style="margin-top:.3rem"><button class="link" data-act="list">Ver otros puntos</button></p>';
  }
  /* M6 · lista de respaldo: todos los puntos, abiertos primero */
  function pointsList() {
    const pos = mapState.pos, rows = WN.ranked(pos);
    modal('<h2>Puntos de acopio</h2><p class="sub">' + (pos ? 'Ordenados por cercanía; primero los que están abiertos.' : 'Primero los que están abiertos. Toca 📍 en el mapa para ver cuánto falta.') + '</p><ul class="bk-list">' +
      rows.map((p) => '<li><div><b>' + esc(p.nombre) + '</b><small>' + (p.km != null ? '🚶 ' + WN.walkMin(p.km) + ' min · ' + p.km.toFixed(1) + ' km · ' : '') + '<span class="' + (p.info.open ? 'badge-open' : 'badge-closed') + '">' + (p.info.open ? 'Abierto' : 'Cerrado') + '</span></small><small>' + esc(p.info.text) + '</small></div><button class="btn btn-teal sm" data-pick="' + p.id + '">Ver</button></li>').join('') + '</ul>',
      (w, close) => { w.addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (!b) return; close(); selPoint(b.dataset.pick, true); }); });
  }
  function scanModal(pid) {
    if (isG()) return needAccount('Para registrar entregas y sumar puntos necesitas una cuenta.');
    modal('<div class="scan"><h2>Escanear QR del punto</h2><p class="sub">Registra lo que dejaste en el punto de acopio.</p><ol class="scan-steps"><li><b>1</b><span>Ve al punto de acopio.</span></li><li><b>2</b><span>Apunta la cámara al código QR del punto.</span></li><li><b>3</b><span>Anota los kilos y toca «Registrar entrega».</span></li></ol><div class="view"><i></i></div><p class="scan-note">En esta versión de prueba el escaneo se simula: elige el punto aquí abajo. Si no puedes escanear, también sirve elegirlo a mano.</p>' +
      '<label class="field"><span class="lbl">Punto de acopio (elegir a mano)</span><select id="sp2">' + WN.POINTS.map((p) => '<option value="' + p.id + '"' + (p.id === pid ? ' selected' : '') + '>' + esc(p.nombre) + '</option>').join('') + '</select></label><label class="field"><span class="lbl">Kilos entregados</span><input id="kg" type="number" min="0.1" max="30" step="0.1" value="1.5" inputmode="decimal"><span class="msg"></span></label><button class="btn btn-teal block" id="scn">Registrar entrega</button></div>', (w, close) => {
      $('#scn', w).onclick = () => { const kg = parseFloat($('#kg', w).value); if (!(kg > 0 && kg <= 30)) { const f = $('#kg', w).parentNode; f.classList.add('err'); $('.msg', f).textContent = 'Escribe un peso entre 0,1 y 30 kg.'; return; }
        const p = WN.POINTS.find((x) => x.id === $('#sp2', w).value); WN.addPoints(20, 'entrega', p.nombre, kg.toString().replace('.', ',') + ' kg', { kg }); WN.track('entrega_qr', { id: p.id });
        $('.scan', w).innerHTML = '<div class="ok">🌱</div><h2>¡Entrega registrada!</h2><p class="sub">Tu aporte de esta semana ya está en camino a convertirse en abono.<br><b>+20 puntos</b> · ' + kg.toString().replace('.', ',') + ' kg en ' + esc(p.nombre) + '</p><button class="btn btn-teal block" id="okk">Genial</button>'; $('#okk', w).onclick = close; }; });
  }

  /* ============ GRUPOS ============ */
  function grupos() {
    const draw = () => {
      const q = ui.gq.trim().toLowerCase(), mine = myGroups();
      screen.innerHTML = '<input class="search" id="gq" type="search" placeholder="Buscar grupos (ej: compostaje)" value="' + esc(ui.gq) + '" aria-label="Buscar grupos">' +
        (SEED_GROUPS.filter((g) => !q || (g.nombre + g.desc).toLowerCase().includes(q)).map((g) => '<article class="group"><h3>' + esc(g.nombre.toUpperCase()) + '</h3><p>' + esc(g.desc) + '</p><div class="gs"><span>👥 ' + (g.miembros + (mine.includes(g.id) ? 1 : 0)) + ' miembros</span><button data-g="' + g.id + '" class="' + (mine.includes(g.id) ? 'on' : '') + '">' + (mine.includes(g.id) ? 'Miembro ✓' : 'Unirme') + '</button></div></article>').join('') || '<div class="empty">No hay grupos con ese nombre.</div>');
      const i = $('#gq'); i.oninput = (e) => { ui.gq = e.target.value; const p = e.target.selectionStart; draw(); const n = $('#gq'); n.focus(); n.setSelectionRange(p, p); };
      $$('.group button').forEach((b) => b.onclick = () => { if (isG()) return needAccount('Para unirte a grupos necesitas una cuenta.'); const all = WN.get('wn_groups', {}), l = all[uid()] || [], id = b.dataset.g;
        all[uid()] = l.includes(id) ? l.filter((x) => x !== id) : l.concat(id); WN.set('wn_groups', all);
        if (!l.includes(id)) { const g = SEED_GROUPS.find((x) => x.id === id), c = chats(); if (!c[id]) { pushChat(id, g.nombre, '¡Bienvenida/o al grupo! Presenta tu sector y cuéntanos qué te gustaría aprender.'); } toast('Te uniste a ' + g.nombre + '. Lo verás en Chat.'); } draw(); });
    }; draw();
  }

  /* ============ CHAT ============ */
  function chat() {
    seedChats(); const c = chats(), mine = myGroups(), rows = [{ id: 'lombitoro', nombre: 'Lombitoro', ic: '🪱' }].concat(SEED_GROUPS.filter((g) => mine.includes(g.id)).map((g) => ({ id: g.id, nombre: g.nombre, ic: '👥' })));
    screen.innerHTML = '<h2 style="font-family:var(--f-title);color:var(--brown);margin:.2rem 0 .4rem;font-size:1.1rem">Chat</h2>' + rows.map((r) => { const m = (c[r.id] || []).slice(-1)[0]; return '<a class="chatrow" href="#chatview/' + r.id + '"><div class="av">' + r.ic + '</div><div><b>' + esc(r.nombre) + '</b><span>' + esc(m ? m.text : 'Sin mensajes') + '</span></div>' + (r.id === 'lombitoro' && !WN.get('wn_lomb_read', false) ? '<i class="un"></i>' : '') + '</a>'; }).join('') +
      (mine.length ? '' : '<div class="empty" style="margin-top:1rem">Únete a un grupo en <a href="#grupos">Grupos</a> para chatear con tus vecinos.</div>');
  }
  function chatView(id) {
    seedChats(); screen.className = 'screen'; const g = SEED_GROUPS.find((x) => x.id === id), title = id === 'lombitoro' ? 'Lombitoro' : g ? g.nombre : 'Chat'; $('.hi b', topbar).textContent = title; if (id === 'lombitoro') WN.set('wn_lomb_read', true);
    const draw = () => { const l = chats()[id] || [], me = (WN.current() || {}).nombre;
      screen.innerHTML = '<div class="msgs">' + l.map((m) => '<div class="msg ' + (m.from === me ? 'me' : '') + '"><small>' + esc(m.from === me ? 'Tú' : m.from) + ' · ' + WN.ago(m.ts) + '</small>' + esc(m.text) + '</div>').join('') + '</div><form class="composer" id="cm"><input id="ct" placeholder="Escribe un mensaje" aria-label="Mensaje" autocomplete="off"><button aria-label="Enviar">➤</button></form>'; screen.scrollTop = screen.scrollHeight;
      $('#cm').onsubmit = (e) => { e.preventDefault(); const t = $('#ct').value.trim(); if (!t) return; if (isG()) return needAccount('Para escribir en el chat necesitas una cuenta.'); pushChat(id, me, t);
        if (id === 'lombitoro') setTimeout(() => { pushChat('lombitoro', 'Lombitoro', 'Gracias por escribirme 🪱 Por ahora soy un asistente de ejemplo: revisa las guías en Inicio → Guías o busca un punto de acopio en el Mapa.'); if (/#chatview\/lombitoro/.test(location.hash)) draw(); }, 900); draw(); }; };
    draw();
  }

  /* ============ NOTIFICACIONES ============ */
  function notifs() { WN.set('wn_notif_seen', 1); screen.innerHTML = [['🌱', 'Bienvenida/o a Wannuchay', 'Te regalamos 50 puntos por unirte.'], ['📍', 'Nuevo punto de acopio', 'Revisa el mapa: hay puntos en Plaza de Armas, INACAP y la feria.']].map((n) => '<div class="notif"><i>' + n[0] + '</i><div><b>' + n[1] + '</b><span>' + n[2] + '</span></div></div>').join(''); }

  /* ============ PERFIL ============ */
  function perfil() {
    const u = WN.current();
    if (!u || u.guest) { screen.innerHTML = '<div class="empty" style="margin-top:2rem"><img src="assets/nina.png" alt="" style="height:120px;margin:0 auto .6rem"><b>Tu perfil te espera</b><br>Entraste como invitado. Crea tu cuenta para guardar puntos, entregas y guías.<br><br><button class="btn btn-teal sm" id="gc">Crear cuenta o ingresar</button></div>'; $('#gc').onclick = () => { WN.logout(); showAuth('register'); }; return; }
    const mis = posts().filter((p) => p.mio).length, sec = /curic/i.test(u.sector) ? u.sector : u.sector + ', Curicó', act = (u.activity || []).slice(0, 3);
    screen.innerHTML = '<div class="pbanner">' + WN.avatarHTML(u, 'xl') + '<h1>' + esc(u.nombre) + '</h1><span class="role">' + esc(WN.roleName(u.rol)) + '</span><p>' + esc(sec) + '</p><p>' + esc(WN.joined(u.joined)) + '</p><button class="btn btn-white sm" id="ep" style="margin-top:.6rem">Editar perfil</button></div>' +
      '<div class="pstats"><div><b>' + mis + '</b>Posts</div><div><b>' + follows().length + '</b>Siguiendo</div><div><b>' + WN.fmt(u.points || 0) + '</b>Puntos</div></div>' +
      '<div class="card"><h2>Tus últimas entregas <span class="pb">' + WN.fmt(u.points || 0) + ' pts</span></h2>' + (act.length ? act.map((a) => '<div class="act"><b>' + esc(a.titulo) + '</b><span>' + WN.ago(a.ts) + (a.detalle ? ' · ' + esc(a.detalle) : '') + '</span><em class="' + (a.pts < 0 ? 'neg' : '') + '">' + (a.pts > 0 ? '+' : '') + a.pts + ' pts</em></div>').join('') : '<div class="act"><span>Aún no hay movimientos.</span></div>') + '<p style="margin:.6rem 0 0"><a href="#entregas" style="font-size:.8rem;font-weight:700">Ver todo →</a></p></div>' +
      '<div class="card list-links"><a href="#guardados">Guardados <span>›</span></a><a href="privacidad.html">Privacidad y términos <span>›</span></a><button id="ex">Descargar mis datos <span>⬇</span></button><button id="lo">Cerrar sesión <span>›</span></button><button class="danger" id="del">Eliminar mi cuenta <span>🗑</span></button></div>';
    $('#ep').onclick = () => editProfile(u);
    $('#ex').onclick = () => { WN.download('mis-datos-wannuchay.json', JSON.stringify(WN.exportData(), null, 2)); toast('Descargamos una copia de tus datos.'); };
    $('#lo').onclick = () => { WN.logout(); location.hash = ''; showAuth('login'); };
    $('#del').onclick = () => modal('<h2>¿Eliminar tu cuenta?</h2><p class="sub">Se borran tu perfil, puntos y guías. No se puede deshacer. Escribe <b>ELIMINAR</b> para confirmar.</p><label class="field"><input id="dc" autocomplete="off" placeholder="ELIMINAR"></label><button class="btn btn-danger block" id="dg" disabled>Eliminar definitivamente</button>', (w, close) => {
      $('#dc', w).oninput = (e) => { $('#dg', w).disabled = e.target.value.trim().toUpperCase() !== 'ELIMINAR'; }; $('#dg', w).onclick = () => { WN.deleteAccount(); close(); toast('Tu cuenta fue eliminada.'); location.hash = ''; showAuth('login'); }; });
  }
  function editProfile(u) {
    modal('<h2>Editar perfil</h2><form id="pf" novalidate><div class="photo-edit"><span id="pv">' + WN.avatarHTML(u, 'xl') + '</span><div class="btns"><label class="btn btn-teal sm" for="pfile">Cambiar foto</label><input id="pfile" type="file" accept="image/*"><button type="button" class="link" id="prm">Quitar foto</button></div></div>' +
      '<label class="field" data-f="nombre"><span class="lbl">Nombre</span><input name="nombre" value="' + esc(u.nombre) + '"><span class="msg"></span></label><label class="field"><span class="lbl">Rol en la comunidad</span><select name="rol">' + WN.ROLES.map((r) => '<option value="' + r[0] + '"' + (u.rol === r[0] ? ' selected' : '') + '>' + r[1] + '</option>').join('') + '</select></label>' +
      '<label class="field" data-f="sector"><span class="lbl">Sector o población</span><input name="sector" value="' + esc(u.sector) + '"><span class="msg"></span></label><button class="btn btn-teal block" type="submit">Guardar cambios</button></form>', (w, close) => {
      let photo = u.photo; const f = $('#pf', w), pv = () => { $('#pv', w).innerHTML = WN.avatarHTML({ nombre: f.nombre.value || u.nombre, photo }, 'xl'); };
      $('#pfile', w).onchange = async (e) => { try { photo = await WN.compressImage(e.target.files[0], 320); pv(); } catch (er) { toast(er.message); } }; $('#prm', w).onclick = () => { photo = null; pv(); };
      f.onsubmit = (e) => { e.preventDefault(); if (f.nombre.value.trim().length < 2) return setErr(w, 'nombre', 'Escribe tu nombre.'); if (f.sector.value.trim().length < 2) return setErr(w, 'sector', 'Escribe tu sector.');
        WN.update({ nombre: f.nombre.value.trim(), rol: f.rol.value, sector: f.sector.value.trim(), photo }); WN.track('perfil_editado'); close(); toast('Perfil actualizado.'); route(); }; });
  }
  function entregas() { const u = WN.current(); const l = u && !u.guest ? u.activity || [] : []; screen.innerHTML = '<div class="card">' + (l.length ? l.map((a) => '<div class="act"><b>' + esc(a.titulo) + '</b><span>' + WN.ago(a.ts) + (a.detalle ? ' · ' + esc(a.detalle) : '') + '</span><em class="' + (a.pts < 0 ? 'neg' : '') + '">' + (a.pts > 0 ? '+' : '') + a.pts + ' pts</em></div>').join('') : '<div class="act"><span>Aún no hay movimientos. Registra una entrega con el botón QR del mapa.</span></div>') + '</div>'; }
  function guardados() {
    const u = WN.current(), sv = u && !u.guest ? u.saved || [] : [], gs = sv.filter((x) => !x.startsWith('post:')).map((id) => WN.GUIDES.find((g) => g.id === id)).filter(Boolean), ps = posts().filter((p) => sv.includes('post:' + p.id));
    screen.innerHTML = (gs.length || ps.length ? gs.map((g) => '<a class="gcard-app" href="#guia/' + g.id + '"><div class="in"><small>Infografía · lectura de ' + g.mins + ' min</small><h3>' + esc(g.titulo) + '</h3></div></a>').join('') + ps.map(postHTML).join('') : '<div class="empty">Aún no guardas nada. Toca el marcador en una publicación para verla aquí.</div>');
  }
})();
