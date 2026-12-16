/* ============================================================
   WANNUCHAY · núcleo compartido (web + app)
   Cuentas, puntos, datos de ejemplo y utilidades.
   IMPORTANTE: todo se guarda en localStorage del navegador (versión de prueba).
   Si web y app se publican en el MISMO dominio, comparten cuentas y puntos.
   Para producción hay que reemplazar esto por un servidor (Firebase / Supabase).
   ============================================================ */
(function () {
  'use strict';
  const LS = window.localStorage;
  const K = { users: 'wn_users', session: 'wn_session', tests: 'wn_tests', state: 'wn_test_state', reset: 'wn_reset' };

  const get = (k, d) => { try { const v = LS.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const set = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('No se pudo guardar: el almacenamiento está lleno.'); return false; } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // hash de ejemplo (NO es seguro: solo para la versión de prueba sin servidor)
  function hash(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  /* ---------- toast ---------- */
  function toast(msg, opts) {
    opts = opts || {};
    let box = document.getElementById('wn-toasts');
    if (!box) { box = document.createElement('div'); box.id = 'wn-toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'wn-toast' + (opts.sticky ? ' sticky' : '');
    t.innerHTML = '<span>' + (opts.html ? msg : esc(msg)) + '</span>' + (opts.sticky ? '<button aria-label="Cerrar">×</button>' : '');
    box.appendChild(t);
    const rm = () => { t.classList.add('out'); setTimeout(() => t.remove(), 300); };
    if (opts.sticky) t.querySelector('button').onclick = rm; else setTimeout(rm, opts.ms || 3200);
    return rm;
  }

  /* ---------- datos de ejemplo ---------- */
  const ROLES = [
    ['familia', 'Familia curicana'], ['feriante', 'Feriante'], ['manipuladora', 'Manipuladora de alimentos'],
    ['agricultor', 'Agricultor'], ['institucion', 'Institución municipal']
  ];
  const roleName = (id) => (ROLES.find((r) => r[0] === id) || ['', 'Familia curicana'])[1];

  // Ubicaciones y horarios de EJEMPLO: reemplazar por los puntos reales.
  const POINTS = [
    { id: 'plaza', nombre: 'Plaza de Armas', dir: 'Centro de Curicó', lat: -34.98547, lng: -71.23930, horario: 'Lun a Sáb · 9:00 a 18:00', residuos: 'Cáscaras, restos de frutas y verduras, borra de café', estado: 'Abierto' },
    { id: 'inacap', nombre: 'Sede INACAP Curicó', dir: 'Campus INACAP, Curicó', lat: -34.98110, lng: -71.25010, horario: 'Lun a Vie · 8:30 a 20:00', residuos: 'Restos de frutas y verduras, cáscaras de huevo', estado: 'Abierto' },
    { id: 'municipalidad', nombre: 'Municipalidad de Curicó', dir: 'Frente a Plaza de Armas', lat: -34.98570, lng: -71.23880, horario: 'Lun a Vie · 9:00 a 17:00', residuos: 'Restos de frutas y verduras, hojas secas', estado: 'Abierto' },
    { id: 'feria', nombre: 'Feria Felicur', dir: 'Sector feria libre', lat: -34.98250, lng: -71.22900, horario: 'Mié y Sáb · 8:00 a 14:00', residuos: 'Fruta y verdura apartada, cáscaras', estado: 'Abierto' },
    { id: 'circunvalacion', nombre: 'Plaza Avenida Circunvalación', dir: 'Av. Circunvalación', lat: -34.97690, lng: -71.24330, horario: 'Todos los días · 10:00 a 19:00', residuos: 'Restos de frutas y verduras', estado: 'Abierto' },
    { id: 'navios', nombre: 'Villa Los Navíos', dir: 'Sede vecinal', lat: -34.96850, lng: -71.25230, horario: 'Sáb y Dom · 10:00 a 14:00', residuos: 'Restos de frutas y verduras, borra de café', estado: 'Por temporada' }
  ];

  const PRODUCTS = [
    { id: 'stickers', nombre: 'Pack de stickers', puntos: 40, icon: '🌱', bg: '#CFE8B5' },
    { id: 'llavero', nombre: 'Llavero de gusano', puntos: 80, icon: '🪱', bg: '#FFC9D6' },
    { id: 'lapices', nombre: 'Lápices orgánicos', puntos: 120, icon: '✏️', bg: '#E8D2B0' },
    { id: 'libreta', nombre: 'Libreta orgánica', puntos: 300, icon: '📓', bg: '#F2B79B' },
    { id: 'delantal', nombre: 'Delantal', puntos: 450, icon: '🧑‍🍳', bg: '#D9BC98' },
    { id: 'kit', nombre: 'Kit compostero de balcón', precio: 15000, icon: '🪴', bg: '#E8B89A' },
    { id: 'recetario', nombre: 'Recetario de cáscaras y tallos', precio: 25000, icon: '📖', bg: '#F3E3C5' },
    { id: 'bolsa', nombre: 'Bolsa de tela para la feria', precio: 2500, icon: '👜', bg: '#E9E1CF' },
    { id: 'bolsas2', nombre: 'Paquete de 2 bolsas de lona con cierre', precio: 22000, icon: '🛍️', bg: '#E2D5BA' },
    { id: 'frascos', nombre: 'Frascos herméticos para guardar alimentos', precio: 5000, icon: '🫙', bg: '#DDE7E4' },
    { id: 'compost', nombre: 'Compost casero, bolsa de 5 kg', precio: 3000, icon: '🌿', bg: '#CBB79A' }
  ];

  const G = (id, titulo, mins, pop, intro, reglas, pasos, seguro) => ({ id, titulo, mins, pop, intro, reglas, pasos, seguro });
  const GUIDES = [
    {
      id: 'compostar', titulo: '¿Quieres aprender a compostar desde casa?', head: 'Aprende a compostar en casa, de forma segura.', mins: 2, pop: true,
      intro: 'Compostar no tiene por qué dar olor, moscas ni trabajo extra. Con unas pocas reglas simples, tus restos de cocina se vuelven abono de forma limpia, incluso si vives en una casa con patio chico o en un departamento.',
      reglas: ['Solo restos de frutas y verduras: nada de carne, lácteos ni aceites.', 'Siempre mezcla lo húmedo con lo seco.', 'Tapa y cubre: así no entran moscas ni se escapan olores.', 'Lávate las manos después de manipularlo.'],
      si: ['Cáscaras y restos de frutas y verduras', 'Borra de café y bolsitas de té sin plástico', 'Cáscaras de huevo molidas', 'Hojas secas, cartón y papel sin tinta'],
      no: ['Carnes, pescados y huesos', 'Lácteos y comida cocinada con grasa', 'Aceites', 'Excremento de mascotas'],
      pasos: [
        ['Elige un contenedor con tapa', 'Puede ser un compostero cerrado o un tarro de plástico con tapa y agujeros pequeños para que entre aire.'],
        ['Ponlo en un lugar con sombra', 'Lejos de la ventana de la cocina y del sol directo. El calor fuerte aumenta olores y moscas.'],
        ['Haz capas: húmedo y seco', 'Por cada capa de restos de cocina (húmedo), agrega una de hojas secas, cartón o papel (seco). Es el secreto para que no huela.'],
        ['Cubre siempre lo nuevo', 'Después de agregar restos, tápalos con una capa de material seco. Así no atraen moscas.'],
        ['Revisa la humedad y mezcla', 'Debe sentirse húmedo como una esponja bien exprimida. Revuelve una vez por semana para que le llegue aire.'],
        ['Espera a que madure', 'Cuando esté oscuro, suelto y con olor a tierra de bosque, está listo. Suele tardar varios meses.']
      ],
      seguro: ['Usa guantes o lávate bien las manos después de manipularlo.', 'Mantén el contenedor tapado, sobre todo si hay niños o mascotas.', 'Usa solo compost maduro en tus plantas. Si aún huele fuerte o se ven restos, déjalo más tiempo.', 'Si notas moho de colores raros o un olor muy fuerte, no lo uses y revisa la tabla de abajo.'],
      espacio: [['Compostero de balcón', 'Un contenedor cerrado pequeño, pensado para departamentos.'], ['Lombricompostaje', 'Lombrices que transforman tus restos. Requiere un poco más de cuidado.'], ['Punto de acopio', 'Deja tus restos cerca de casa y nosotros los llevamos al campo.']]
    },
    G('conservar', 'Conserva frutas y verduras por más tiempo', 2, true, 'Gran parte de lo que botamos se echa a perder por cómo lo guardamos. Con unos hábitos simples, tu compra dura más y ahorras dinero.',
      ['No laves antes de guardar: la humedad acelera el deterioro.', 'Separa las frutas que maduran rápido (plátano, manzana) del resto.', 'Los tomates y las paltas maduran mejor fuera del refrigerador.'],
      [['Ordena al llegar', 'Separa lo que vas a comer pronto de lo que puede esperar.'], ['Guarda con aire', 'Las verduras de hoja duran más en una bolsa ventilada o con un paño seco.'], ['Usa el cajón del refri', 'Es el lugar más húmedo y estable para verduras.'], ['Revisa cada 2 días', 'Saca lo que empieza a echarse a perder y úsalo primero.']],
      ['Si algo tiene moho, no lo comas. Compostable solo si es fruta o verdura.']),
    G('cascaras', 'Cáscaras y tallos: recetas para aprovecharlos', 2, true, 'Muchas cáscaras y tallos se pueden comer. Es comida rica que hoy termina en la basura.',
      ['Lava muy bien antes de usar cáscaras.', 'Prefiere productos sin cera o lávalos con cepillo.', 'Prueba primero en sopas, cremas o salteados.'],
      [['Tallos de brócoli y coliflor', 'Pélalos y córtalos en trozos: sirven para cremas y salteados.'], ['Cáscaras de zapallo o papa', 'Hornéalas con un poco de aceite y sal hasta que queden crujientes.'], ['Hojas de zanahoria o betarraga', 'Se pueden usar en pesto, sopas o ensaladas si están frescas.'], ['Caldo con restos', 'Guarda puntas y cáscaras limpias en el congelador y haz caldo.']],
      ['No uses partes con moho, golpes grandes o mal olor.']),
    G('separar', 'Separa tus residuos orgánicos sin malos olores', 2, true, 'Separar en casa es más fácil de lo que parece. El truco es controlar la humedad y tapar bien.',
      ['Un recipiente con tapa para lo orgánico.', 'Vacíalo cada 2 o 3 días.', 'Una capa de papel o cartón al fondo absorbe humedad.'],
      [['Elige el recipiente', 'Un balde o tarro con tapa que quepa bajo el lavaplatos o en el balcón.'], ['Forra el fondo', 'Pon papel de cocina o cartón: absorbe líquidos y evita el olor.'], ['Escurre antes de echar', 'Saca el exceso de agua de los restos.'], ['Llévalo al acopio', 'Escanea el QR del punto más cercano y suma puntos.']],
      ['Lava el recipiente con agua y vinagre cada vez que lo vacíes.']),
    G('lombri', 'Lombricompostaje en departamento', 3, false, 'Las lombrices transforman tus restos en abono rico, sin mucho espacio.',
      ['Solo restos de frutas y verduras en trozos pequeños.', 'Evita cítricos y cebolla en grandes cantidades.', 'Mantén humedad pareja, sin charcos.'],
      [['Arma la caja', 'Un contenedor con tapa, agujeros de aire y una bandeja debajo.'], ['Prepara la cama', 'Papel o cartón humedecido y un poco de tierra.'], ['Agrega las lombrices', 'Usa lombriz roja californiana.'], ['Alimenta de a poco', 'Pon pequeñas cantidades y espera a que las coman.']],
      ['Mantén la caja a la sombra, entre 15 y 25 °C.']),
    G('compra', 'Planifica tu compra y ahorra', 2, false, 'Una de cada cuatro personas compra más comida de la que necesita. Planificar baja la cuenta.',
      ['Revisa tu despensa antes de salir.', 'Haz una lista simple por comidas de la semana.', 'Compra frutas y verduras de temporada.'],
      [['Mira qué tienes', 'Abre refrigerador y despensa y anota lo que ya hay.'], ['Planea 4 o 5 comidas', 'No hace falta planear todo: deja espacio para improvisar.'], ['Haz la lista', 'Anota solo lo que falta.'], ['Compra lo justo', 'Si algo está barato, piensa si alcanzas a consumirlo.']],
      ['Congelar lo que sobra es mejor que botarlo.']),
    G('feas', 'Las verduras “feas” también sirven', 2, false, 'Torcidas, con manchas o chicas: tienen el mismo sabor y valor. En la feria suelen ser más baratas.',
      ['La forma no cambia el sabor.', 'Pregunta en la feria por fruta “apartada”.', 'Úsalas en cremas, salsas y jugos.'],
      [['Revisa que estén firmes', 'Que no tengan moho ni mal olor.'], ['Lava y corta lo golpeado', 'Quita solo la parte dañada.'], ['Cocina o congela', 'Hazlas puré, salsa o sopa.']],
      ['Si tienes dudas, no la consumas.']),
    G('moscas', 'Cómo evitar moscas y malos olores', 2, true, 'El miedo a las moscas frena a muchas familias. Con tapa y capas secas, el problema casi desaparece.',
      ['Tapa siempre.', 'Cubre con material seco.', 'No dejes restos más de 3 días.'],
      [['Tapa bien', 'Que no queden rendijas.'], ['Agrega material seco', 'Hojas, cartón o aserrín.'], ['Limpia el recipiente', 'Con agua y un poco de vinagre.'], ['Entrega seguido', 'Lleva tus restos al acopio cada semana.']],
      ['Si hay larvas, cubre con una capa gruesa de material seco y reduce la humedad.']),
    G('congelar', 'Congela sobras de forma segura', 2, false, 'El congelador es tu mejor aliado para que nada se pierda.',
      ['Enfría antes de congelar.', 'Rotula con fecha.', 'Descongela en el refrigerador.'],
      [['Porciona', 'En porciones pequeñas para sacar solo lo necesario.'], ['Usa envases cerrados', 'Frascos o bolsas con cierre.'], ['Escribe la fecha', 'Con cinta y plumón.'], ['No vuelvas a congelar', 'Lo descongelado se consume.']],
      ['Consume lo congelado dentro de 3 meses para mejor calidad.']),
    G('acopio', 'Cómo usar un punto de acopio', 1, true, 'Si no puedes compostar en casa, igual participas: deja tus restos en un punto de acopio cerca.',
      ['Lleva solo restos de frutas y verduras.', 'Entrégalos en un envase con tapa.', 'Escanea el QR del punto para sumar puntos.'],
      [['Encuentra tu punto', 'Mira el mapa y elige el más cercano.'], ['Lleva tus restos', 'Escurridos y en un envase cerrado.'], ['Escanea el QR', 'En la app, para registrar tu entrega.'], ['Mira la cosecha', 'Tu aporte llega como abono al campo.']],
      ['Respeta los horarios de cada punto.']),
    G('huerto', 'Usa tu compost en el huerto', 3, false, 'El compost maduro mejora la tierra de macetas y huertos.',
      ['Debe estar oscuro y con olor a tierra.', 'Mezcla una parte de compost con tres de tierra.', 'No lo uses puro en plantas pequeñas.'],
      [['Revisa que esté maduro', 'Sin restos reconocibles ni mal olor.'], ['Tamiza', 'Saca trozos grandes y devuélvelos al compostero.'], ['Mezcla con tierra', 'Para macetas o almácigos.'], ['Riega', 'Y observa cómo crecen tus plantas.']],
      ['Lávate las manos después de manipular tierra o compost.']),
    G('fechas', 'Fecha de vencimiento o consumo preferente', 2, false, 'No es lo mismo. Entenderlo evita botar comida buena.',
      ['“Consumir antes de” es de seguridad: respétala.', '“Consumo preferente” habla de calidad.', 'Confía en vista, olfato y sentido común.'],
      [['Lee la etiqueta', 'Identifica cuál de las dos fechas tiene.'], ['Revisa el producto', 'Aspecto, olor y envase.'], ['Usa primero lo que vence antes', 'Ponlo adelante en el refri.']],
      ['En lácteos, carnes y comidas preparadas, no te arriesgues.']),
    G('feria', 'Cómo comprar en la feria sin desperdiciar', 2, false, 'Comprar en la feria es una gran idea. Llevar lo justo y guardarlo bien hace la diferencia.',
      ['Lleva bolsa de tela y una lista corta.', 'Compra para 4 o 5 días.', 'Pregunta qué está de temporada.'],
      [['Haz una vuelta de reconocimiento', 'Mira precios antes de comprar.'], ['Compra lo justo', 'Mejor volver a la feria que botar.'], ['Guarda al llegar', 'Separa lo que se come primero.']],
      ['Deja los restos de tu compra en el punto de acopio de la feria.'])
  ];

  /* ---------- estadísticas simuladas (se actualizan cada hora) ---------- */
  function stats() {
    const h = Math.max(0, Math.floor((Date.now() - Date.UTC(2026, 10, 21)) / 3600000));
    return { kg: 1250 + h * 3, familias: 350 + Math.floor(h / 6), puntos: 12, compost: 840 + h * 2 };
  }

  /* ---------- RUT ---------- */
  const cleanRut = (r) => String(r || '').replace(/[^0-9kK]/g, '').toUpperCase();
  function validRut(r) {
    r = cleanRut(r); if (r.length < 7 || r.length > 9) return false;
    const body = r.slice(0, -1), dv = r.slice(-1); let s = 0, m = 2;
    for (let i = body.length - 1; i >= 0; i--) { s += +body[i] * m; m = m === 7 ? 2 : m + 1; }
    const e = 11 - (s % 11), c = e === 11 ? '0' : e === 10 ? 'K' : String(e);
    return c === dv;
  }
  function fmtRut(r) { r = cleanRut(r); if (r.length < 2) return r; return r.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + r.slice(-1); }
  const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  const normId = (s) => { s = String(s || '').trim(); return isEmail(s) ? s.toLowerCase() : (validRut(s) ? cleanRut(s) : s.toLowerCase()); };

  /* ---------- cuentas ---------- */
  const users = () => get(K.users, {});
  const saveUsers = (u) => set(K.users, u);
  function session() { return get(K.session, null); }
  function current() {
    const s = session(); if (!s) return null;
    if (s.guest) return { guest: true, nombre: 'Invitado', rol: 'familia', sector: '', points: 0, activity: [], guidesDownloaded: [], guidesRead: [], saved: [] };
    const u = users()[s.id]; return u ? Object.assign({ id: s.id }, u) : null;
  }
  function writeUser(id, fn) { const all = users(); if (!all[id]) return null; fn(all[id]); saveUsers(all); return all[id]; }

  function register(d) {
    const id = normId(d.id), id2 = normId(d.id2);
    if (!id) return { ok: false, field: 'id', error: 'Escribe tu correo o tu RUT.' };
    if (!isEmail(id) && !validRut(id)) return { ok: false, field: 'id', error: 'Ese correo o RUT no parece válido.' };
    if (id !== id2) return { ok: false, field: 'id2', error: 'El correo o RUT no coincide.' };
    if (users()[id]) return { ok: false, field: 'id', error: 'Ya existe una cuenta con ese correo o RUT. Prueba iniciar sesión.' };
    if (!d.nombre || d.nombre.trim().length < 2) return { ok: false, field: 'nombre', error: 'Escribe tu nombre.' };
    if (!d.pass || d.pass.length < 6) return { ok: false, field: 'pass', error: 'La contraseña debe tener al menos 6 caracteres.' };
    if (d.pass !== d.pass2) return { ok: false, field: 'pass2', error: 'Las contraseñas no coinciden.' };
    const dd = +d.dia, mm = +d.mes, aa = +d.anio, bd = new Date(aa, mm - 1, dd);
    if (!dd || !mm || !aa || bd.getFullYear() !== aa || bd.getMonth() !== mm - 1 || bd.getDate() !== dd || bd > new Date())
      return { ok: false, field: 'dia', error: 'Revisa tu fecha de nacimiento.' };
    const age = (Date.now() - bd.getTime()) / 31557600000;
    if (age < 14) return { ok: false, field: 'dia', error: 'Para registrarte necesitas tener 14 años o contar con autorización de un adulto.' };
    if (!d.rol) return { ok: false, field: 'rol', error: 'Elige tu rol en la comunidad.' };
    if (!d.sector || d.sector.trim().length < 2) return { ok: false, field: 'sector', error: 'Escribe tu sector o población.' };
    if (!d.acepta) return { ok: false, field: 'acepta', error: 'Debes aceptar la privacidad y los términos para registrarte.' };
    const all = users();
    all[id] = { passHash: hash(d.pass), nombre: d.nombre.trim(), rol: d.rol, sector: d.sector.trim(), birth: { d: dd, m: mm, a: aa }, photo: null, points: 50, joined: new Date().toISOString(), activity: [{ tipo: 'bono', titulo: 'Bienvenida a Wannuchay', detalle: 'Regalo por unirte', pts: 50, ts: Date.now() }], guidesRead: [], guidesDownloaded: [], saved: [], redeemed: [], acceptedAt: new Date().toISOString() };
    saveUsers(all); set(K.session, { id });
    track('registro'); return { ok: true };
  }
  function login(idRaw, pass) {
    const id = normId(idRaw); if (!id || !pass) return { ok: false, error: 'Escribe tu correo o RUT y tu contraseña.' };
    const u = users()[id];
    if (!u) return { ok: false, field: 'id', error: 'Ese correo o RUT no existe. Revisa si lo escribiste bien o regístrate.' };
    if (u.passHash !== hash(pass)) return { ok: false, field: 'pass', error: 'La contraseña es incorrecta.' };
    set(K.session, { id }); return { ok: true };
  }
  const loginDemoSocial = (prov) => { // sin cuentas externas: crea/usa una cuenta de demostración
    const id = prov + '.demo@wannuchay.test', all = users();
    if (!all[id]) { all[id] = { passHash: hash('demo-' + prov), nombre: 'Vecina ' + (prov === 'google' ? 'Google' : 'Facebook'), rol: 'familia', sector: 'Curicó', birth: { d: 1, m: 1, a: 1990 }, photo: null, points: 50, joined: new Date().toISOString(), activity: [{ tipo: 'bono', titulo: 'Bienvenida a Wannuchay', detalle: 'Regalo por unirte', pts: 50, ts: Date.now() }], guidesRead: [], guidesDownloaded: [], saved: [], redeemed: [], acceptedAt: new Date().toISOString() }; saveUsers(all); }
    set(K.session, { id }); return { ok: true };
  };
  const loginGuest = () => { set(K.session, { guest: true }); return { ok: true }; };
  const logout = () => { try { LS.removeItem(K.session); } catch (e) { } };
  const isGuest = () => { const s = session(); return !!(s && s.guest); };

  function update(fields) { const s = session(); if (!s || s.guest) return null; return writeUser(s.id, (u) => Object.assign(u, fields)); }
  function addPoints(n, tipo, titulo, detalle, extra) {
    const s = session(); if (!s || s.guest) return false;
    writeUser(s.id, (u) => { u.points = (u.points || 0) + n; (u.activity = u.activity || []).unshift(Object.assign({ tipo, titulo, detalle: detalle || '', pts: n, ts: Date.now() }, extra || {})); u.activity = u.activity.slice(0, 60); });
    window.dispatchEvent(new CustomEvent('wn:points')); return true;
  }
  function spendPoints(n, titulo) {
    const u = current(); if (!u || u.guest || (u.points || 0) < n) return false;
    writeUser(u.id, (x) => { x.points -= n; x.activity.unshift({ tipo: 'canje', titulo, detalle: 'Canje de premio', pts: -n, ts: Date.now() }); });
    window.dispatchEvent(new CustomEvent('wn:points')); return true;
  }
  function pushList(key, val) { const s = session(); if (!s || s.guest) return; writeUser(s.id, (u) => { u[key] = u[key] || []; if (!u[key].includes(val)) u[key].push(val); }); }
  function toggleSaved(id) { const s = session(); if (!s || s.guest) return null; let on; writeUser(s.id, (u) => { u.saved = u.saved || []; const i = u.saved.indexOf(id); if (i >= 0) { u.saved.splice(i, 1); on = false; } else { u.saved.push(id); on = true; } }); return on; }

  function exportData() {
    const u = current(); if (!u || u.guest) return null;
    const c = JSON.parse(JSON.stringify(u)); delete c.passHash; delete c.photo;
    c.exportadoEl = new Date().toISOString(); c.nota = 'Datos de tu cuenta Wannuchay (versión de prueba).';
    return c;
  }
  function download(name, text, mime) {
    try { showText(name, text); } catch (e) { }
    const b = new Blob([text], { type: mime || 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- adaptaciones para la versión publicada ---------- */
  function showText(title, text) {
    const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:99999;display:grid;place-items:center;padding:14px';
    o.innerHTML = '<div style="background:#fff;color:#222;border-radius:14px;padding:18px;width:100%;max-width:520px;max-height:90vh;display:flex;flex-direction:column;gap:10px;font:14px Inter,sans-serif"><b>' + esc(title) + '</b><p style="margin:0;font-size:12px;color:#555">Si el navegador no descargó el archivo, copia el texto desde aquí.</p><textarea readonly style="flex:1;min-height:200px;font:12px monospace;padding:8px"></textarea><div style="display:flex;gap:8px;justify-content:flex-end"><button data-c style="padding:8px 14px;border:0;border-radius:8px;background:#A0430F;color:#fff">Copiar</button><button data-x style="padding:8px 14px;border:1px solid #999;border-radius:8px;background:#fff">Cerrar</button></div></div>';
    o.querySelector('textarea').value = text; document.body.appendChild(o);
    o.querySelector('[data-x]').onclick = () => o.remove();
    o.querySelector('[data-c]').onclick = () => { const t = o.querySelector('textarea'); t.select(); try { navigator.clipboard.writeText(text).then(() => toast('Texto copiado'), () => document.execCommand('copy')); } catch (e) { try { document.execCommand('copy'); } catch (_) { } } };
  }
  function baseGrid() {
    if (typeof L === 'undefined') return null;
    const G = L.GridLayer.extend({ createTile(c) { const t = document.createElement('canvas'); t.width = t.height = 256; const x = t.getContext('2d'); x.fillStyle = '#e9e5da'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff';
      for (let i = (160 - (c.x * 256) % 160) % 160; i < 256; i += 160) x.fillRect(i, 0, 9, 256);
      for (let j = (192 - (c.y * 256) % 192) % 192; j < 256; j += 192) x.fillRect(0, j, 256, 9);
      x.fillStyle = '#d6e4cb'; for (let i = (320 - (c.x * 256) % 320) % 320 + 30; i < 256; i += 320) x.fillRect(i, 40, 70, 70); return t; } });
    return new G({ attribution: 'Mapa de referencia sin conexión', maxZoom: 19 });
  }
  // Mapa base: CARTO (datos de OpenStreetMap). El servidor tile.openstreetmap.org bloquea (403) las páginas sin referencia, como las vistas dentro de un visor.
  const baseTiles = () => L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 19, errorTileUrl: OSM_BLANK, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>' });
  const OSM_BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href') || '';
    const inFrame = window.parent !== window;
    if (/(^|\/)app\/index\.html/.test(h) && !/\/app\//.test(location.pathname)) { e.preventDefault(); openApp(); }
    else if (/^\.\.\/index\.html/.test(h) && inFrame) { e.preventDefault(); parent.postMessage({ wn: 'web', hash: h.split('#')[1] || '' }, '*'); }
  });
  function openApp() {
    if (document.getElementById('wn-appov')) return;
    const o = document.createElement('div'); o.id = 'wn-appov'; o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:99998;display:grid;place-items:center;padding:10px';
    o.innerHTML = '<div style="position:relative;width:410px;max-width:100%;height:min(860px,96vh)"><button aria-label="Cerrar app" style="position:absolute;right:-6px;top:-6px;z-index:2;width:34px;height:34px;border-radius:50%;border:0;background:#fff;font-size:18px;cursor:pointer">×</button><iframe src="app/index.html" title="App Wannuchay" style="width:100%;height:100%;border:0;border-radius:26px;background:#fff"></iframe></div>';
    o.querySelector('button').onclick = () => o.remove(); o.onclick = (e) => { if (e.target === o) o.remove(); };
    document.body.appendChild(o);
  }
  window.addEventListener('message', (e) => { if (e.data && e.data.wn === 'web') { const o = document.getElementById('wn-appov'); if (o) o.remove(); location.hash = e.data.hash ? '#' + e.data.hash : '#inicio'; } });
  function deleteAccount() { const s = session(); if (!s || s.guest) return false; const all = users(); delete all[s.id]; saveUsers(all); logout(); return true; }

  /* ---------- recuperar contraseña (código de 6 dígitos) ---------- */
  function requestReset(idRaw) {
    const id = normId(idRaw);
    if (!users()[id]) return { ok: false, error: 'No encontramos una cuenta con ese correo o RUT.' };
    const code = String(Math.floor(100000 + Math.random() * 900000));
    try { sessionStorage.setItem(K.reset, JSON.stringify({ id, code, exp: Date.now() + 10 * 60000, tries: 0 })); } catch (e) { }
    return { ok: true, code };
  }
  function checkReset(idRaw, code) {
    let r; try { r = JSON.parse(sessionStorage.getItem(K.reset) || 'null'); } catch (e) { }
    if (!r || r.id !== normId(idRaw)) return { ok: false, error: 'Pide un código nuevo.' };
    if (Date.now() > r.exp) return { ok: false, error: 'El código venció. Pide uno nuevo.' };
    if (++r.tries > 5) { sessionStorage.removeItem(K.reset); return { ok: false, error: 'Demasiados intentos. Pide un código nuevo.' }; }
    sessionStorage.setItem(K.reset, JSON.stringify(r));
    if (String(code).trim() !== r.code) return { ok: false, error: 'El código no es correcto.' };
    return { ok: true };
  }
  function resetPassword(idRaw, code, pass, pass2) {
    const c = checkReset(idRaw, code); if (!c.ok) return c;
    if (!pass || pass.length < 6) return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
    if (pass !== pass2) return { ok: false, error: 'Las contraseñas no coinciden.' };
    writeUser(normId(idRaw), (u) => { u.passHash = hash(pass); }); sessionStorage.removeItem(K.reset); return { ok: true };
  }

  /* ---------- utilidades ---------- */
  const initials = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?';
  function avatarHTML(u, cls) {
    cls = cls || '';
    if (u && u.photo) return '<span class="wn-avatar ' + cls + '"><img src="' + u.photo + '" alt="Foto de perfil"></span>';
    return '<span class="wn-avatar ini ' + cls + '" aria-label="Avatar con iniciales">' + esc(initials(u && u.nombre)) + '</span>';
  }
  function compressImage(file, max) {
    max = max || 320;
    return new Promise((res, rej) => {
      if (!file || !/^image\//.test(file.type)) return rej(new Error('Elige una imagen (JPG o PNG).'));
      const r = new FileReader();
      r.onerror = () => rej(new Error('No se pudo leer la imagen.'));
      r.onload = () => { const i = new Image(); i.onerror = () => rej(new Error('Imagen no válida.')); i.onload = () => {
        const s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas');
        c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.82)); }; i.src = r.result; };
      r.readAsDataURL(file);
    });
  }
  const dist = (a, b, c, d) => { const R = 6371, t = (x) => x * Math.PI / 180, dl = t(c - a), dg = t(d - b), q = Math.sin(dl / 2) ** 2 + Math.cos(t(a)) * Math.cos(t(c)) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(q)); };
  const routeURL = (p) => 'https://www.google.com/maps/dir/?api=1&destination=' + p.lat + ',' + p.lng + '&travelmode=walking';
  const fmt = (n) => Number(n).toLocaleString('es-CL');
  const money = (n) => '$' + fmt(n);
  const ago = (ts) => { const m = Math.floor((Date.now() - ts) / 60000); if (m < 1) return 'Ahora'; if (m < 60) return 'Hace ' + m + ' min'; const h = Math.floor(m / 60); if (h < 24) return 'Hace ' + h + ' h'; const d = Math.floor(h / 24); return d === 1 ? 'Ayer' : 'Hace ' + d + ' días'; };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const joined = (iso) => { const d = new Date(iso); return 'Se unió en ' + MESES[d.getMonth()] + ' ' + d.getFullYear(); };

  /* ---------- eventos para las misiones de testeo ---------- */
  function track(evt, data) { window.dispatchEvent(new CustomEvent('wn:track', { detail: { evt, data: data || {}, ts: Date.now() } })); }

  /* ---------- misiones (se muestran en "Misiones de testeo") ---------- */
  const MISSIONS = {
    web: [
      { id: 'w1', evt: 'acopio_comollegar', titulo: 'Encuentra un punto de acopio cerca de tu casa y mira cómo llegar', fin: 'Termina cuando abre “Cómo llegar”.', dim: 'funcional' },
      { id: 'w2', evt: 'guia_feedback', titulo: 'Lee una guía hasta el final y cuéntanos si te sirvió', fin: 'Termina cuando responde “¿Te sirvió esta guía?”.', dim: 'formal' },
      { id: 'w3', evt: 'canje', titulo: 'Canjea con tus puntos el premio que más te guste', fin: 'Termina cuando confirma los datos de entrega.', dim: 'funcional' }
    ],
    app: [
      { id: 'a1', evt: 'entrega_qr', titulo: 'Registra una entrega escaneando el QR de un punto de acopio', fin: 'Termina cuando aparece “Entrega registrada”.', dim: 'funcional' },
      { id: 'a2', evt: 'post_creado', titulo: 'Publica algo en el foro de la comunidad', fin: 'Termina cuando su publicación aparece en el Inicio.', dim: 'funcional' },
      { id: 'a3', evt: 'guia_feedback', titulo: 'Lee una guía hasta el final y cuéntanos si te sirvió', fin: 'Termina cuando responde “¿Te sirvió esta guía?”.', dim: 'formal' }
    ]
  };

  /* ===== M6: horarios, tiempo caminando y puntos de respaldo ===== */
  const DIAS = { lun: 1, mar: 2, mie: 3, 'mié': 3, jue: 4, vie: 5, sab: 6, 'sáb': 6, dom: 0 };
  const DIAS_N = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  // Lee textos como "Lun a Sáb · 9:00 a 18:00" o "Mié y Sáb · 8:00 a 14:00"
  function parseHorario(txt) {
    const m = String(txt || '').match(/^(.*?)·\s*(\d{1,2}):(\d{2})\s*a\s*(\d{1,2}):(\d{2})/); if (!m) return null;
    const dias = m[1].toLowerCase().replace(/[.]/g, '').trim(); if (/todos/.test(dias)) return { dias: [0, 1, 2, 3, 4, 5, 6], ini: +m[2] * 60 + +m[3], fin: +m[4] * 60 + +m[5] };
    const ks = dias.split(/\s+(?:a|y)\s+/).map((s) => DIAS[s.slice(0, 3)]);
    let set = []; if (/\sa\s/.test(dias) && ks.length === 2) { for (let d = ks[0]; ; d = (d + 1) % 7) { set.push(d); if (d === ks[1]) break; } } else set = ks;
    return { dias: set, ini: +m[2] * 60 + +m[3], fin: +m[4] * 60 + +m[5] };
  }
  function openInfo(p, now) {
    now = now || new Date(); const h = parseHorario(p.horario); if (!h) return { open: true, text: 'Revisa el horario' };
    const min = now.getHours() * 60 + now.getMinutes(), d = now.getDay();
    if (h.dias.includes(d) && min >= h.ini && min < h.fin) return { open: true, text: 'Abierto ahora · cierra a las ' + fmtH(h.fin) };
    for (let k = 0; k < 8; k++) { const dd = (d + k) % 7; if (h.dias.includes(dd) && (k > 0 || min < h.ini)) return { open: false, text: 'Cerrado ahora · abre ' + (k === 0 ? 'hoy' : k === 1 ? 'mañana' : 'el ' + DIAS_N[dd]) + ' a las ' + fmtH(h.ini) }; }
    return { open: false, text: 'Cerrado ahora' };
  }
  const fmtH = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  const walkMin = (km) => Math.max(1, Math.round(km * 13)); // ~4,6 km/h
  // Lista ordenada: primero los abiertos y más cercanos. pos = [lat, lng] o null
  function ranked(pos) {
    return POINTS.map((p) => Object.assign({ km: pos ? dist(pos[0], pos[1], p.lat, p.lng) : null, info: openInfo(p) }, p))
      .sort((a, b) => (b.info.open - a.info.open) || ((a.km == null ? 0 : a.km) - (b.km == null ? 0 : b.km)));
  }
  // Puntos de respaldo: los 3 mejores distintos al elegido
  const backups = (id, pos) => ranked(pos).filter((p) => p.id !== id).slice(0, 3);

  /* ===== M7: validación por pasos del registro ===== */
  function regStep(step, d) {
    const bad = (field, error) => ({ ok: false, field, error });
    if (step === 0) {
      if (!d.nombre || d.nombre.trim().length < 2) return bad('nombre', 'Escribe tu nombre. Por ejemplo: María Soto.');
      const id = normId(d.id), id2 = normId(d.id2);
      if (!id) return bad('id', 'Escribe tu correo (ej: maria@correo.cl) o tu RUT (ej: 12.345.678-5).');
      if (!isEmail(id) && !validRut(id)) return bad('id', 'No se entiende ese correo o RUT. Revisa que tenga @ y punto, o que el RUT lleve su guion y dígito final.');
      if (id !== id2) return bad('id2', 'Los dos no son iguales. Vuelve a escribirlo igual que arriba.');
      if (users()[id]) return bad('id', 'Ya existe una cuenta con ese correo o RUT. Prueba con «Ingresar».');
    }
    if (step === 1) {
      if (!d.pass || d.pass.length < 6) return bad('pass', 'Usa al menos 6 caracteres. Te faltan ' + (6 - (d.pass || '').length) + '.');
      if (d.pass !== d.pass2) return bad('pass2', 'Las contraseñas no son iguales. Escríbela de nuevo.');
    }
    if (step === 2) {
      const dd = +d.dia, mm = +d.mes, aa = +d.anio, bd = new Date(aa, mm - 1, dd);
      if (!dd || !mm || !aa || bd.getFullYear() !== aa || bd.getMonth() !== mm - 1 || bd.getDate() !== dd || bd > new Date()) return bad('dia', 'Revisa la fecha: día (1 a 31), mes (1 a 12) y año con 4 números.');
      if ((Date.now() - bd.getTime()) / 31557600000 < 14) return bad('dia', 'Para registrarte necesitas tener 14 años o contar con autorización de un adulto.');
      if (!d.rol) return bad('rol', 'Elige la opción que más se parece a ti.');
      if (!d.sector || d.sector.trim().length < 2) return bad('sector', 'Escribe el nombre de tu población o sector.');
      if (!d.acepta) return bad('acepta', 'Marca la casilla para aceptar la privacidad y los términos.');
    }
    return { ok: true };
  }

  window.WN = { K, get, set, esc, toast, ROLES, roleName, POINTS, PRODUCTS, GUIDES, MISSIONS, stats, validRut, fmtRut, cleanRut, isEmail, normId,
    users, current, session, register, login, loginDemoSocial, loginGuest, logout, isGuest, update, addPoints, spendPoints, pushList, toggleSaved,
    exportData, download, showText, baseGrid, baseTiles, OSM_BLANK, openApp, deleteAccount, requestReset, checkReset, resetPassword, initials, avatarHTML, compressImage, dist, routeURL, fmt, money, ago, joined, track, parseHorario, openInfo, walkMin, ranked, backups, regStep };
})();
