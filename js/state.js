// Estado global, persistencia y respaldo
window.UCM_APP = window.UCM_APP || {};
(function (A) {
  const KEY = 'ucm-orden-v1';
  const filtros = () => ({ q:'', tags:[], canon:'', relevancia:'', formato:'', visto:'' });
  const prefs = () => ({ ocultarSinopsis:false, mostrarExtra:false, intercalar:false, orden:'recomendado', filtros:filtros() });
  const S = A.state = { tab:'principal', checked:new Set(), abiertas:new Set(), prefs:prefs() };

  try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {};
    S.checked = new Set(d.checkedIds || []);
    Object.assign(S.prefs, d.preferences);
    S.prefs.filtros = Object.assign(filtros(), S.prefs.filtros);
  } catch (e) { console.warn('No se pudo leer el progreso', e); }

  A.save = () => {
    try { localStorage.setItem(KEY, JSON.stringify({ checkedIds:[...S.checked], preferences:S.prefs })); }
    catch (e) { console.warn('No se pudo guardar', e); }
  };
  A.limpiarFiltros = () => { S.prefs.filtros = filtros(); A.save(); };
  A.reset = () => { S.checked.clear(); A.save(); };

  A.exportar = () => {
    const a = document.createElement('a');
    const data = { app:'ucm', fecha:new Date().toISOString(), checkedIds:[...S.checked] };
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type:'application/json' }));
    a.download = 'progreso-ucm-' + data.fecha.slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  // Lanza un error si el archivo no tiene el formato esperado
  A.importar = texto => {
    const d = JSON.parse(texto);
    if (!d || !Array.isArray(d.checkedIds) || !d.checkedIds.every(i => /^[PMLD]\d+$/.test(i))) throw new Error('formato');
    S.checked = new Set(d.checkedIds);
    A.save();
  };
})(window.UCM_APP);
