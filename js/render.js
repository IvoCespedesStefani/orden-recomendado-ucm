// Dibujo de solapas, tarjetas, progreso, alertas y La Meta
(function (A) {
  const $ = id => document.getElementById(id);
  const C = window.UCM_DATA.config;

  function tarjeta(i) {
    const S = A.state, p = S.prefs, visto = S.checked.has(i.id);
    const abierta = !p.ocultarSinopsis || S.abiertas.has(i.id);
    const extra = p.mostrarExtra ? `<p class="extra">${i.episodes ? i.episodes + ' episodios, ' : ''}Plataforma: ${i.platform || 'Por confirmar'}</p>` : '';
    return `<article class="card ${visto ? 'visto' : ''} ${i.optional ? 'opcional' : ''}" id="card-${i.id}">
      <label class="head"><input type="checkbox" data-check="${i.id}" ${visto ? 'checked' : ''}>
        <span class="num">${i.id[0] === 'P' ? '#' + i.order : i.id}</span><h3>${i.title}</h3></label>
      <p class="meta">${i.releaseYear}, ${i.format}${i.universe !== 'UCM' ? ', ' + i.universe : ''}</p>
      <p class="badges">${i.tags.map(t => `<span>${t}</span>`).join('')}<span class="canon">${i.canon}</span><span>${i.optional ? 'Opcional' : 'Obligatoria'}</span></p>
      ${C.avisos[i.id] ? `<p class="aviso">${C.avisos[i.id]}</p>` : ''}
      ${abierta ? `<p>${i.synopsis}</p>` : `<button class="link" data-ver="${i.id}">Ver sinopsis</button>`}
      ${i.note ? `<p class="note">${i.note}</p>` : ''}${extra}</article>`;
  }

  function progreso() {
    const lista = A.state.tab === 'guia' ? [] : A.visibles(true);
    const fila = (nombre, l) => {
      const x = l.filter(i => A.state.checked.has(i.id)).length, pct = l.length ? Math.round(x / l.length * 100) : 0;
      return `<div>${nombre}: <b>${x} / ${l.length}</b> (${pct}%)<progress max="100" value="${pct}"></progress></div>`;
    };
    $('progreso').innerHTML = fila('Obligatorias', lista.filter(i => !i.optional)) + fila('Total según filtros', lista);
  }

  function guia() {
    const dl = o => '<dl>' + Object.entries(o).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('') + '</dl>';
    return `<section class="guia"><h2>Reglas generales</h2><ul>${C.reglas.map(r => `<li>${r}</li>`).join('')}</ul>
      <h2>Tags</h2>${dl(C.tags)}<h2>Estados de canon</h2>${dl(C.canon)}</section>`;
  }

  A.render = () => {
    const S = A.state, p = S.prefs, esGuia = S.tab === 'guia';
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === S.tab));
    $('controles').hidden = esGuia;
    $('siguiente').hidden = esGuia;
    $('intercalar-box').hidden = S.tab !== 'principal';
    $('warn').hidden = esGuia || p.orden === 'recomendado';
    $('aviso-plataforma').hidden = !p.mostrarExtra;
    progreso();
    if (esGuia) { $('lista').innerHTML = guia(); return; }

    const conAlertas = S.tab === 'principal' && !p.intercalar && p.orden === 'recomendado';
    let html = A.visibles().map(i => (conAlertas && C.alertas[i.id]
      ? `<div class="alerta">${C.alertas[i.id]} <button data-tab="multiverso">Ir a Multiverso</button></div>` : '') + tarjeta(i)).join('');
    if (!html) html = '<p class="vacio">No hay títulos con estos filtros. Probá “Limpiar filtros”.</p>';
    if (S.tab === 'principal') html += `<section class="lameta"><span>PRÓXIMAMENTE — LA META</span><h2>${C.meta.titulo}</h2><p>${C.meta.texto}</p></section>`;
    $('lista').innerHTML = html;
  };
})(window.UCM_APP);
