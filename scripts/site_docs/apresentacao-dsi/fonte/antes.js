// ---------- DSI: antes do motor do TCC ----------
// MAPA da trilha de progresso: cada slide com data-secao abre uma parada.
// Faixa dos três blocos no alto de cada slide de conteúdo (onde estamos na fala).
(function () {
  const secoes = [...document.querySelectorAll('#palco > section')];
  window.MAPA_DSI = secoes.filter(s => s.dataset.secao).map(s => ({ nome: s.dataset.secao, id: s.id }));
  const BLOCOS = [['1', 'Produto'], ['2', 'Processo'], ['3', 'Uso de IA']];
  secoes.forEach(s => {
    const b = s.dataset.bloco; if (!b || s.classList.contains('marca')) return;
    const faixa = document.createElement('div'); faixa.className = 'blocos'; faixa.setAttribute('aria-hidden', 'true');
    faixa.innerHTML = BLOCOS.map(([n, nome]) => `<span class="${n === b ? 'aqui' : +n < +b ? 'feito' : ''}" data-b="${n}"><i>${n}</i>${nome}</span>`).join('');
    s.prepend(faixa);
  });
})();
// ?tema=escuro ou ?tema=claro já abre no tema pedido (útil para testar no projetor da sala)
{ const t = new URLSearchParams(location.search).get('tema'); if (t === 'claro' || t === 'escuro') try { localStorage.setItem('trailup-dsi-tema-v1', t); } catch (e) {} }
