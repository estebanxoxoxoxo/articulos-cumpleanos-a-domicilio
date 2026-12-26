(() => {
  const T = window.TIENDA;
  const P = window.PRODUCTO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const ALIAS = { 'Rosa pastel': 'Rosa', Rainbow: 'Degradado' };
  const color = (n) => T.colores[ALIAS[n] || n];

  /* ── Edad y color: se eligen una vez y acompañan toda la visita ── */
  const gusto = leer('cad-gusto', {});
  let edad = gusto.edad || T.portada.edad;
  let col = T.colores[gusto.color] ? gusto.color : T.portada.color;
  let globos = null;

  function tenir() {
    const c = color(col);
    const st = document.documentElement.style;
    st.setProperty('--fondo', c.fondo);
    st.setProperty('--tinta', c.tinta);
    $('meta[name=theme-color]').content = c.fondo;
    guardar('cad-gusto', { edad, color: col, fondo: c.fondo, tinta: c.tinta });
  }
  function refrescar() {
    $$('[data-edad-txt]').forEach((e) => (e.textContent = edad));
    $$('[data-con-edad]').forEach((e) => (e.textContent = `Con el ${edad}`));
    $$('[data-color-nombre]').forEach((e) => { const s = $('.sw input:checked'); if (s) e.textContent = s.value; });
    const g = $('.sin-gl');
    if (g) g.textContent = edad;
    tenir();
    if (globos) globos.poner(edad, color(col));
  }

  $$('[data-edad]').forEach((caja) => {
    const inp = $('input', caja);
    inp.value = edad;
    const fijar = (n) => {
      edad = Math.min(99, Math.max(10, n || 10));
      inp.value = edad;
      refrescar();
    };
    let t;
    const parar = () => clearTimeout(t);
    $$('button', caja).forEach((b) => {
      const paso = +b.dataset.paso;
      const seguir = (ms) => { t = setTimeout(() => { fijar(edad + paso); seguir(110); }, ms); };
      b.addEventListener('click', () => { if (!b.usado) fijar(edad + paso); b.usado = false; });
      b.addEventListener('pointerdown', () => { const e0 = edad; b.usado = false; seguir(450); b.fin = () => { parar(); b.usado = edad !== e0; }; });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { if (b.fin) b.fin(); b.fin = null; });
    });
    inp.addEventListener('input', () => { if (/^[1-9]\d$/.test(inp.value)) fijar(+inp.value); });
    inp.addEventListener('change', () => fijar(+inp.value));
    inp.addEventListener('focus', () => inp.select());
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
  });
  $$('.sw input').forEach((i) => {
    if ((ALIAS[i.value] || i.value) === col) i.checked = true;
    i.addEventListener('change', () => { col = ALIAS[i.value] || i.value; refrescar(); });
  });
  if ($('[data-elige]')) $('[data-elige]').addEventListener('submit', (e) => e.preventDefault());

  const lienzo = $('.hero-globos canvas') || $('.previa canvas');
  if (lienzo) {
    const hilos = $$('.hilos path');
    globos = window.Globos.montar(lienzo, hilos.length && ((pos, W, H, t) => {
      pos.forEach(([x, y, e], i) => {
        const fin = W / 2 + (i ? 10 : -6) * e * 0.4;
        const v = Math.sin(t * 0.9 + i * 2) * 9;
        hilos[i].setAttribute('d', `M${x} ${y - 4}C${x + v} ${y + (H - y) * 0.45} ${fin - v * 2} ${y + (H - y) * 0.6} ${fin} ${H + 10}`);
      });
    }));
    if (!globos) { lienzo.hidden = true; const s = $('.sin-gl'); if (s) s.hidden = false; const p = $('.previa'); if (p) p.hidden = true; }
  }
  if (P && P.colorFijo) col = P.colorFijo;
  // En una ficha sin ese color, la web toma el que está marcado
  const marcado = $('.sw input:checked');
  if (marcado) col = ALIAS[marcado.value] || marcado.value;
  refrescar();

  /* ── Catálogo ── */
  const grid = $('[data-grid]');
  if (grid) {
    const cards = $$('.card', grid);
    const mas = $('[data-mas]');
    const sinAcento = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    cards.forEach((c) => (c.busca = sinAcento(c.dataset.busca)));
    const f = { cat: '', q: '', orden: '', tope: 24 };
    const pintar = () => {
      const pal = sinAcento(f.q).split(/\s+/).filter(Boolean).map((w) => (w.length > 4 ? w.replace(/(es|s)$/, '') : w));
      const lista = cards.filter((c) => (!f.cat || c.dataset.cat === f.cat) && pal.every((w) => c.busca.includes(w)));
      if (f.orden) lista.sort((a, b) => (a.dataset.precio - b.dataset.precio) * (f.orden === 'asc' ? 1 : -1));
      cards.forEach((c) => (c.hidden = true));
      lista.forEach((c, i) => { c.hidden = i >= f.tope; grid.append(c); });
      $('[data-n]').textContent = lista.length;
      $('[data-nada]').hidden = lista.length > 0;
      mas.hidden = lista.length <= f.tope;
      $$('[data-filtro]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filtro === f.cat));
    };
    const cambiar = (x) => { Object.assign(f, { tope: 24 }, x); pintar(); };
    window.filtrar = (cat) => { $('[data-buscar]').value = ''; cambiar({ cat, q: '' }); };
    $$('[data-filtro]').forEach((b) => b.addEventListener('click', () => cambiar({ cat: b.dataset.filtro })));
    $('[data-buscar]').addEventListener('input', (e) => cambiar({ q: e.target.value, ...(e.target.value ? { cat: '' } : {}) }));
    $('[data-orden]').addEventListener('change', (e) => cambiar({ orden: e.target.value }));
    $('[data-limpiar]').addEventListener('click', () => window.filtrar(''));
    mas.addEventListener('click', () => { const n = f.tope; f.tope += 24; pintar(); const s = $$('.card:not([hidden]) a', grid)[n]; if (s) s.focus({ preventScroll: true }); });
    const previa = sessionStorage.getItem('cad-cat');
    sessionStorage.removeItem('cad-cat');
    f.cat = previa || '';
    pintar();
  }
  $$('[data-ir]').forEach((a) => a.addEventListener('click', () => { if (window.filtrar) window.filtrar(a.dataset.ir); else sessionStorage.setItem('cad-cat', a.dataset.ir); }));

  /* ── Ficha ── */
  const compra = $('[data-compra]');
  if (compra) {
    const verFoto = (f) => {
      $('[data-foto]').src = `/assets/img/p/${f}.webp`;
      $$('[data-min]').forEach((b) => b.setAttribute('aria-current', b.dataset.min === f));
    };
    $$('[data-min]').forEach((b) => b.addEventListener('click', () => verFoto(b.dataset.min)));
    const dos = P.opciones.filter((o) => o === 'numero').length === 2;
    const elegido = () => P.opciones.map((o, i) => {
      if (o === 'numero' && dos) return String(edad)[i];
      const x = $(`input[name=op${i}]:checked`, compra);
      return x ? x.value : '';
    });
    const precio = () => (P.precios && P.precios[elegido().join('|')]) || P.precio;
    const poner = () => ($('[data-precio]').textContent = eur(precio()));
    compra.addEventListener('change', (e) => {
      poner();
      if (P.fotoOpcion && e.target.type === 'radio') { const f = P.fotoOpcion[e.target.value]; if (f) verFoto(f); }
    });
    poner();
    compra.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = elegido();
      const det = [];
      P.opciones.forEach((o, i) => {
        if (o === 'numero') { if (dos) { if (i === 0) det.push(`Edad: ${edad}`); } else det.push(`Número: ${v[i]}`); }
        else det.push(`${o}: ${v[i]}`);
      });
      const tx = compra.texto && compra.texto.value.trim();
      if (tx) det.push(`${P.texto}: ${tx}`);
      const c = leer('cad-cesta', []);
      const id = P.slug + '|' + det.join('|');
      const ya = c.find((l) => l.id === id);
      if (ya) ya.n++;
      else c.push({ id, slug: P.slug, nombre: P.nombre, foto: (P.fotoOpcion && P.fotoOpcion[v[0]]) || P.foto, precio: precio(), det, n: 1 });
      guardar('cad-cesta', c);
      cesta();
      dlg.showModal();
    });
  }

  /* ── Cesta y pedido ── */
  const dlg = $('#cesta');
  const form = $('[data-pedido]');
  const suma = (c) => Math.round(c.reduce((a, l) => a + l.precio * l.n * 100, 0)) / 100;
  const el = (t, cl, tx) => { const e = document.createElement(t); if (cl) e.className = cl; if (tx != null) e.textContent = tx; return e; };
  const icono = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  function cesta() {
    const c = leer('cad-cesta', []);
    const n = c.reduce((a, l) => a + l.n, 0);
    const b = $('[data-cuenta]');
    b.textContent = n;
    b.hidden = !n;
    $('[data-vacia]').hidden = n > 0;
    form.hidden = !n;
    $('[data-total]').textContent = eur(suma(c));
    $('[data-lineas]').replaceChildren(...c.map((l, i) => {
      const li = el('li');
      const im = el('img');
      im.src = `/assets/img/p/${l.foto}-m.webp`;
      im.alt = '';
      const a = el('a', 'ln', l.nombre);
      a.href = `/p/${l.slug}/`;
      const q = el('div', 'lc');
      const mover = (d) => () => { const x = leer('cad-cesta', []); x[i].n += d; if (x[i].n < 1) x.splice(i, 1); guardar('cad-cesta', x); cesta(); };
      const me = el('button'); me.type = 'button'; me.innerHTML = icono('M5 12h14'); me.setAttribute('aria-label', 'Quitar una unidad'); me.onclick = mover(-1);
      const ma = el('button'); ma.type = 'button'; ma.innerHTML = icono('M12 5v14M5 12h14'); ma.setAttribute('aria-label', 'Añadir una unidad'); ma.onclick = mover(1);
      const qu = el('button', 'quitar', 'Eliminar'); qu.type = 'button'; qu.onclick = mover(-l.n);
      q.append(me, el('b', '', l.n), ma, qu);
      li.append(im, a, el('span', 'lp', eur(l.precio * l.n)), el('p', 'lo', l.det.join(' · ')), q);
      return li;
    }));
  }
  const dia = new Date();
  dia.setDate(dia.getDate() + T.antelacion);
  form.fecha.min = `${dia.getFullYear()}-${String(dia.getMonth() + 1).padStart(2, '0')}-${String(dia.getDate()).padStart(2, '0')}`;
  $$('[data-abrir-cesta]').forEach((b) => b.addEventListener('click', () => { cesta(); dlg.showModal(); }));
  $$('[data-cerrar]').forEach((b) => b.addEventListener('click', () => dlg.close()));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  // Solo se entrega en la zona: el aviso sale al completar el código postal
  const revisarCp = () => {
    const v = form.cp.value.trim();
    const fuera = /^\d{5}$/.test(v) && T.codigosPostales.length && !T.codigosPostales.some((z) => v.startsWith(z));
    form.cp.setCustomValidity(fuera ? `Por ahora solo entregamos en ${T.zona} (códigos postales que empiezan por ${T.codigosPostales.join(' o ')}).` : '');
    return fuera;
  };
  form.cp.addEventListener('input', () => { if (revisarCp()) form.cp.reportValidity(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const c = leer('cad-cesta', []);
    const f = new Date(form.fecha.value + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    const m = [
      `Hola, quiero hacer este pedido en ${T.marca}:`, '',
      ...c.map((l) => `• ${l.n} × ${l.nombre}${l.det.length ? ` (${l.det.join(', ')})` : ''}: ${eur(l.precio * l.n)}`), '',
      `Total: ${eur(suma(c))} (envío gratis)`, '',
      `Entrega: ${f}, ${form.franja.value.toLowerCase()}`,
      `Nombre: ${form.nombre.value}`,
      `Dirección: ${form.direccion.value}, ${form.cp.value}`,
      ...(form.nota.value.trim() ? [`Nota: ${form.nota.value.trim()}`] : []),
    ].join('\n');
    window.open(`https://wa.me/${T.whatsapp}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
  });
  cesta();
  addEventListener('storage', cesta);
})();
