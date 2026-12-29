// Inicialización y eventos
(function (A) {
  const $ = id => document.getElementById(id);
  const S = A.state, C = window.UCM_DATA.config;
  const update = () => { A.save(); A.render(); };

  $('tags').innerHTML = Object.keys(C.tags).map(t => `<label><input type="checkbox" value="${t}">${t}</label>`).join('');

  // Refleja el estado guardado en los controles
  function sync() {
    document.querySelectorAll('[data-f]').forEach(e => e.value = S.prefs.filtros[e.dataset.f]);
    document.querySelectorAll('#tags input').forEach(e => e.checked = S.prefs.filtros.tags.includes(e.value));
    $('toggle-sinopsis').textContent = S.prefs.ocultarSinopsis ? 'Mostrar sinopsis' : 'Ocultar sinopsis';
    document.querySelectorAll('[data-p]').forEach(e => e.type === 'checkbox' ? e.checked = S.prefs[e.dataset.p] : e.value = S.prefs[e.dataset.p]);
  }

  document.addEventListener('input', e => {
    const t = e.target, d = t.dataset;
    if (d.f) S.prefs.filtros[d.f] = t.value;
    else if (d.p) { S.prefs[d.p] = t.type === 'checkbox' ? t.checked : t.value; }
    else if (t.closest('#tags')) S.prefs.filtros.tags = [...document.querySelectorAll('#tags input:checked')].map(x => x.value);
    else if (d.check) {
      S.checked[t.checked ? 'add' : 'delete'](d.check);
      update();
      document.querySelector(`[data-check="${d.check}"]`)?.focus({ preventScroll:true });
      return;
    } else return;
    update();
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.tab) { S.tab = b.dataset.tab; A.render(); $('contenido').scrollIntoView(); }
    if (b.dataset.ver) { S.abiertas.add(b.dataset.ver); A.render(); }
  });

  $('toggle-sinopsis').onclick = () => {
    S.prefs.ocultarSinopsis = !S.prefs.ocultarSinopsis;
    S.abiertas.clear();
    sync(); update();
  };
  $('limpiar').onclick = () => { A.limpiarFiltros(); sync(); A.render(); };
  $('siguiente').onclick = () => {
    const i = A.visibles().find(x => !S.checked.has(x.id));
    if (!i) return alert('No quedan pendientes en esta vista.');
    const card = $('card-' + i.id);
    card.scrollIntoView({ behavior:'smooth', block:'center' });
    card.classList.add('destacada');
    setTimeout(() => card.classList.remove('destacada'), 2000);
  };
  $('exportar').onclick = A.exportar;
  $('importar').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try { A.importar(await file.text()); A.render(); alert('Progreso restaurado.'); }
    catch (err) { alert('Ese archivo no es un respaldo válido. No se cambió nada.'); }
    e.target.value = '';
  };
  // Reinicio en dos pasos
  $('reiniciar').onclick = () => $('modal').showModal();
  $('modal').onclose = () => {
    if ($('modal').returnValue === 'si' && confirm('Última confirmación: se borran todas las marcas.')) { A.reset(); A.render(); }
    $('modal').returnValue = '';
  };
  $('arriba').onclick = () => scrollTo({ top:0, behavior:'smooth' });
  addEventListener('scroll', () => {
    $('banner').style.opacity = Math.max(0.2, 1 - scrollY / 420);
    $('arriba').classList.toggle('on', scrollY > 400);
  }, { passive:true });

  sync();
  A.render();
})(window.UCM_APP);
