// Intercalado, filtros combinables y orden
(function (A) {
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function base() {
    const D = window.UCM_DATA, S = A.state;
    if (S.tab !== 'principal' || !S.prefs.intercalar) return D[S.tab] || [];
    return D.principal.flatMap(p => [...D.multiverso.filter(m => m.insertBefore === p.id), p]);
  }

  // ignorarVisto: la barra de progreso cuenta vistas y pendientes
  A.visibles = ignorarVisto => {
    const S = A.state, f = S.prefs.filtros;
    const lista = base().filter(i =>
      (!f.q || norm(i.title).includes(norm(f.q))) &&
      (!f.tags.length || f.tags.some(t => i.tags.includes(t))) &&   // lógica OR
      (!f.canon || i.canon === f.canon) &&
      (!f.formato || i.format === f.formato) &&
      (!f.relevancia || i.optional === (f.relevancia === 'opcionales')) &&
      (ignorarVisto || !f.visto || S.checked.has(i.id) === (f.visto === 'vistas')));
    // sort es estable: dentro de cada grupo se respeta el orden recomendado
    if (S.prefs.orden === 'estreno') lista.sort((a, b) => a.releaseYear - b.releaseYear);
    if (S.prefs.orden === 'obligatorias') lista.sort((a, b) => a.optional - b.optional);
    return lista;
  };
})(window.UCM_APP);
