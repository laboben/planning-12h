/* Planning 12h — utilitaires partagés sans dépendance à l'état de l'application. */
(function (global) {
  'use strict';
  const utils = {
    esc: s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
    fmt: h => { const m=Math.round(Math.abs(h)*60); return (h<0&&m?'−':'')+Math.floor(m/60)+' h '+String(m%60).padStart(2,'0'); },
    arr: x => Math.round(x*100)/100,
    eur: x => x.toLocaleString('fr-FR',{style:'currency',currency:'EUR'}),
    monthKey: (y,m) => String(y)+'-'+String(m+1).padStart(2,'0'),
    fmtDate: d => new Date(d+'T12:00:00').toLocaleDateString('fr-FR')
  };
  global.P12Utils = Object.freeze(utils);
})(window);
