/* WANNUCHAY · ayudas guiadas (idéntico en la web y en la app)
   1) WN.regWizard  → M7: registro en 3 pasos, con avisos claros
   2) WN.coach      → ventanas de ayuda que señalan cada botón (usado por la web) */
(function () {
  'use strict';
  const esc = WN.esc;

  /* ================= M7 · REGISTRO GUIADO ================= */
  const STEPS = [
    { t: 'Tus datos', hint: 'Con tu correo o RUT podrás ingresar después.', f: ['nombre', 'id', 'id2'] },
    { t: 'Tu contraseña', hint: 'Elige una que recuerdes. Mínimo 6 caracteres.', f: ['pass', 'pass2'] },
    { t: 'Para terminar', hint: 'Solo faltan estos datos para armar tu perfil.', f: ['dia', 'rol', 'sector', 'acepta'] }
  ];
  /* o = { fld(name,label,type,attrs), setErr(field,msg), done() } */
  WN.regWizard = function (box, o) {
    const d = { nombre: '', id: '', id2: '', pass: '', pass2: '', dia: '', mes: '', anio: '', rol: '', sector: '', acepta: false };
    let n = 0;
    const val = (k) => esc(d[k] || '');
    function read() {
      box.querySelectorAll('input,select').forEach((el) => { if (!el.name || !(el.name in d)) return; d[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
    }
    function fields() {
      if (n === 0) return o.fld('nombre', 'Tu nombre', 'text', 'autocomplete="name" placeholder="Nombre y apellido" value="' + val('nombre') + '"') +
        o.fld('id', 'Tu correo o RUT', 'text', 'autocomplete="email" placeholder="Ej: maria@correo.cl o 12.345.678-5" value="' + val('id') + '"') +
        o.fld('id2', 'Repite tu correo o RUT', 'text', 'placeholder="Escríbelo otra vez" value="' + val('id2') + '"');
      if (n === 1) return o.fld('pass', 'Contraseña', 'password', 'autocomplete="new-password" placeholder="Mínimo 6 caracteres" value="' + val('pass') + '"') +
        o.fld('pass2', 'Repite la contraseña', 'password', 'autocomplete="new-password" placeholder="Escríbela otra vez" value="' + val('pass2') + '"') +
        '<label class="check wz-show"><input type="checkbox" id="wzshow"><span>Mostrar la contraseña mientras escribo</span></label>';
      return '<div class="field" data-f="dia"><span class="lbl">Tu fecha de nacimiento</span><div class="row3"><input name="dia" type="number" min="1" max="31" inputmode="numeric" placeholder="DÍA" value="' + val('dia') + '"><input name="mes" type="number" min="1" max="12" inputmode="numeric" placeholder="MES" value="' + val('mes') + '"><input name="anio" type="number" min="1900" max="2100" inputmode="numeric" placeholder="AÑO" value="' + val('anio') + '"></div><span class="msg"></span></div>' +
        '<label class="field" data-f="rol"><span class="lbl">¿Qué eres en la comunidad?</span><select name="rol"><option value="">Elige tu rol</option>' + WN.ROLES.map((r) => '<option value="' + r[0] + '"' + (d.rol === r[0] ? ' selected' : '') + '>' + r[1] + '</option>').join('') + '</select><span class="msg"></span></label>' +
        o.fld('sector', 'Tu población o sector', 'text', 'placeholder="Ej: Villa Los Navíos, Curicó" value="' + val('sector') + '"') +
        '<div class="field" data-f="acepta"><label class="check"><input type="checkbox" name="acepta"' + (d.acepta ? ' checked' : '') + '><span>Acepto la <a href="privacidad.html" target="_blank" rel="noopener">privacidad y los términos</a>: uso personal o autorizado, sin fines ilegales ni que dañen a Wannuchay.</span></label><span class="msg"></span></div>';
    }
    function draw() {
      const s = STEPS[n], last = n === STEPS.length - 1;
      box.innerHTML = '<div class="wz-bar" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow="' + (n + 1) + '" aria-label="Paso ' + (n + 1) + ' de 3">' + STEPS.map((x, i) => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</div>' +
        '<p class="wz-step"><b>Paso ' + (n + 1) + ' de 3</b> · ' + s.t + '</p><p class="wz-hint">' + s.hint + '</p><form novalidate>' + fields() +
        '<div class="wz-btns">' + (n > 0 ? '<button type="button" class="btn btn-line" data-wz="back">← Atrás</button>' : '') + '<button type="submit" class="btn btn-teal">' + (last ? 'Crear mi cuenta' : 'Siguiente →') + '</button></div></form>';
      const f = box.querySelector('form'), show = box.querySelector('#wzshow');
      if (show) show.onchange = () => f.querySelectorAll('input[name=pass],input[name=pass2]').forEach((i) => { i.type = show.checked ? 'text' : 'password'; });
      const back = box.querySelector('[data-wz=back]'); if (back) back.onclick = () => { read(); n--; draw(); };
      f.onsubmit = (e) => { e.preventDefault(); read();
        const r = WN.regStep(n, d); if (!r.ok) return o.setErr(r.field, r.error);
        if (!last) { n++; draw(); return; }
        const all = WN.register(d); if (all.ok) return o.done();
        const k = STEPS.findIndex((x) => x.f.includes(all.field)); if (k >= 0) { n = k; draw(); } o.setErr(all.field, all.error); };
      const first = f.querySelector('input:not([type=checkbox]),select'); if (first) setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (e) { } }, 30);
    }
    draw();
  };

  /* ================= AYUDA FLOTANTE (web) ================= */
  const vis = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  /* steps = [{sel, t, d, before()?}] · opts = { onEnd(pasos) } */
  WN.coach = function (steps, opts) {
    opts = opts || {}; if (document.querySelector('.wcoach')) return false;
    const list = steps.filter((s) => vis(document.querySelector(s.sel))); if (!list.length) return false;
    const ov = document.createElement('div'); ov.className = 'wcoach'; document.body.appendChild(ov); let i = 0;
    const end = () => { ov.remove(); document.removeEventListener('keydown', key); window.removeEventListener('resize', place); if (opts.onEnd) opts.onEnd(i + 1); };
    const key = (e) => { if (e.key === 'Escape') end(); if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); next(); } if (e.key === 'ArrowLeft' && i > 0) { i--; show(); } };
    const next = () => { i++; i < list.length ? show() : end(); };
    document.addEventListener('keydown', key);
    function place() {
      const s = list[i], el = document.querySelector(s.sel); if (!el) return;
      const r = el.getBoundingClientRect(), pad = 6, x = r.left - pad, y = r.top - pad, w = r.width + pad * 2, h = r.height + pad * 2, vw = innerWidth, vh = innerHeight;
      const ring = ov.querySelector('.ring'), b = ov.querySelector('.bub'); ring.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px';
      const bw = Math.min(370, vw - 20); b.style.width = bw + 'px'; const bh = b.offsetHeight;
      const below = y + h + bh + 16 < vh - 8 && (y + h / 2) < vh * .62; let top = below ? y + h + 12 : y - bh - 12; top = Math.max(8, Math.min(vh - bh - 8, top));
      let left = x + w / 2 - bw / 2; left = Math.max(10, Math.min(vw - bw - 10, left)); b.style.left = left + 'px'; b.style.top = top + 'px';
      const ar = ov.querySelector('.arr'); ar.style.left = Math.max(16, Math.min(bw - 28, x + w / 2 - left - 8)) + 'px'; ar.className = 'arr ' + (below ? 'up' : 'down');
    }
    function show() {
      const s = list[i], el = document.querySelector(s.sel), last = i === list.length - 1;
      if (s.before) s.before(); if (!el) return next();
      const r0 = el.getBoundingClientRect(); if (r0.top < 70 || r0.bottom > innerHeight - 20) el.scrollIntoView({ block: 'center', behavior: 'instant' in document.documentElement ? 'instant' : 'auto' });
      ov.innerHTML = '<div class="ring"></div><div class="bub" role="dialog" aria-label="Ayuda"><i class="arr"></i><b>' + esc(s.t) + '</b><p>' + esc(s.d) + '</p><div class="row"><span>' + (i + 1) + ' de ' + list.length + '</span>' +
        (i > 0 ? '<button class="skip" type="button" data-c="prev">Atrás</button>' : '') + (last ? '' : '<button class="skip" type="button" data-c="skip">Omitir</button>') + '<button class="nx" type="button" data-c="next">' + (last ? 'Entendido' : 'Siguiente') + '</button></div></div>';
      ov.querySelector('[data-c=next]').onclick = next; const sk = ov.querySelector('[data-c=skip]'); if (sk) sk.onclick = end; const pv = ov.querySelector('[data-c=prev]'); if (pv) pv.onclick = () => { i--; show(); };
      place(); ov.querySelector('[data-c=next]').focus({ preventScroll: true });
    }
    window.addEventListener('resize', place); show(); return true;
  };
})();
