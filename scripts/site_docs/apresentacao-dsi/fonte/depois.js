// ---------- DSI: guias de apresentação (depois do motor do TCC) ----------
// Cada slide diz quem fala (data-quem, vale até o próximo que mudar) e quanto tempo tem (data-seg).
// O apresentador mostra quem fala, quem vem depois, o alvo do slide e se o grupo está no ritmo.
const GUIA = slides.map((s, i) => ({ quem: '', seg: +(s.dataset.seg || 0), i }));
{
  let quem = '';
  GUIA.forEach((g, i) => { if (slides[i].dataset.quem) quem = slides[i].dataset.quem; g.quem = quem; });
  let soma = 0; GUIA.forEach(g => { g.inicio = soma; soma += g.seg; g.fim = soma; });
}
const TOTAL_PREVISTO = GUIA.reduce((a, g) => a + g.seg, 0);
const mmssG = s => `${s < 0 ? '−' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s) % 60)).padStart(2, '0')}`;
const duracaoG = s => s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ' ' + (s % 60) + ' s' : ''}` : `${s} s`;
function proximaFala(i) { for (let k = i + 1; k < N; k++) if (GUIA[k].quem !== GUIA[i].quem) return GUIA[k]; return null; }
function cabecaGuia(i) {
  const g = GUIA[i]; if (!g || (!g.quem && !g.seg)) return '';
  const prox = proximaFala(i), passa = prox && prox.i === i + 1;
  return `[${g.quem ? 'Fala: ' + g.quem : 'Sem fala'}${g.seg ? ' · ' + duracaoG(g.seg) : ''}${passa ? ' · ao fim, passa para ' + prox.quem : ''}]\n`;
}
// as notas (barra, celular e apresentador) começam pelo guia
const notaOriginal = notaDe;
notaDe = i => cabecaGuia(i) + notaOriginal(i);

function decorrido() { return Math.floor((acumulado + (t0 ? performance.now() - t0 : 0)) / 1000); }
function montarGuiaAp() {
  const lado = document.getElementById('ap-lado'); if (!lado) return;
  const el = document.createElement('div'); el.id = 'ap-guia';
  el.innerHTML = `<div class="g-quem"><div class="rot">Fala agora</div><b id="g-quem">–</b></div>
    <div class="g-alvo"><div class="rot">Alvo do slide</div><b id="g-alvo">–</b></div>
    <div class="g-ritmo"><div class="rot">Ritmo</div><b id="g-ritmo">–</b></div>
    <div class="g-prox" id="g-prox"></div>`;
  lado.insertBefore(el, document.getElementById('ap-relogios').nextSibling);
  setInterval(atualizarGuiaAp, 500);
}
function atualizarGuiaAp() {
  const g = GUIA[atual]; if (!g || !document.getElementById('ap-guia')) return;
  document.getElementById('g-quem').textContent = g.quem || '—';
  document.getElementById('g-alvo').textContent = g.seg ? mmssG(g.seg) : '—';
  const r = document.getElementById('g-ritmo'), d = decorrido();
  if (!t0 && !acumulado) { r.textContent = `total ${mmssG(TOTAL_PREVISTO)}`; r.className = ''; }
  else {
    // no ritmo enquanto o tempo gasto cabe na janela prevista deste slide
    const folga = d < g.inicio ? g.inicio - d : d > g.fim ? g.fim - d : 0;
    r.textContent = folga === 0 ? 'no ritmo' : folga > 0 ? `adiantado ${mmssG(folga)}` : `atrasado ${mmssG(-folga)}`;
    r.className = folga < -45 ? 'atrasado' : folga < 0 ? 'atento' : 'ok';
  }
  const prox = proximaFala(atual), p = document.getElementById('g-prox');
  p.textContent = prox ? `Próxima fala: ${prox.quem}, no slide ${prox.i + 1}` + (prox.i === atual + 1 ? ' · passe a palavra ao avançar' : '') : 'Último bloco: perguntas';
  p.classList.toggle('passa', !!prox && prox.i === atual + 1);
}
const desenharApOriginal = desenharAp;
desenharAp = function () { desenharApOriginal(); atualizarGuiaAp(); };
if (ehAp) { montarGuiaAp(); desenharAp(); } else atualizarUI();

// ---------- slide de domínio individual: cada tema abre o treino já filtrado ----------
palco.addEventListener('click', e => {
  const b = e.target.closest('[data-treino-tema]'); if (!b) return;
  e.stopPropagation();
  if (!BANCA.length) return;
  treino.tema = b.dataset.treinoTema; montarFila(); treino.on = false;
  acaoTreino('abrir');
}, true);

// ---------- links que abrem o sistema ao vivo (demo) sem disparar o clique do palco ----------
palco.addEventListener('click', e => { if (e.target.closest('a[href]')) e.stopPropagation(); }, true);

// atalhos novos na ajuda
{
  const aj = document.querySelector('#ajuda div');
  if (aj) aj.insertAdjacentHTML('beforeend', `<br><kbd>G</kbd>roteiro de falas e tempos`);
}
// ---------- roteiro de falas (tecla G): quem fala o quê e quanto tempo ----------
function montarRoteiro() {
  const el = document.createElement('div'); el.id = 'roteiro'; el.className = 'ui';
  const linhas = []; let ultimo = null;
  GUIA.forEach((g, i) => {
    if (!g.seg) return;
    if (!ultimo || ultimo.quem !== g.quem) { ultimo = { quem: g.quem, de: i, ate: i, seg: 0, inicio: g.inicio }; linhas.push(ultimo); }
    ultimo.ate = i; ultimo.seg += g.seg;
  });
  el.innerHTML = `<div class="rt-caixa"><h4>Roteiro de falas · ${mmssG(TOTAL_PREVISTO)} previstos</h4>
    <table><thead><tr><th>Começa em</th><th>Quem fala</th><th>Slides</th><th>Assunto</th><th>Tempo</th></tr></thead><tbody>${linhas.map(l =>
      `<tr data-i="${l.de}"><td>${mmssG(l.inicio)}</td><td><b>${esc(l.quem || '—')}</b></td><td>${l.de + 1}${l.ate > l.de ? '–' + (l.ate + 1) : ''}</td><td>${esc(tituloDe(l.de))}${l.ate > l.de ? ' …' : ''}</td><td>${duracaoG(l.seg)}</td></tr>`).join('')}</tbody></table>
    <p>Clique numa linha para ir ao slide. <kbd>G</kbd> ou <kbd>Esc</kbd> fecha.</p></div>`;
  el.addEventListener('click', e => { const tr = e.target.closest('tr[data-i]'); if (tr) { comando('ir', { i: +tr.dataset.i }); } el.classList.remove('on'); });
  document.body.append(el);
}
montarRoteiro();
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input, textarea')) return;
  if ((e.key === 'g' || e.key === 'G') && !(ehAp ? treinoAp : treino.on)) document.getElementById('roteiro').classList.toggle('on');
  else if (e.key === 'Escape') document.getElementById('roteiro').classList.remove('on');
});

// o controle do celular mostra "Onde:" e o nome do treino deste deck
const estadoTreinoOriginal = estadoTreino;
estadoTreino = () => { const e = estadoTreinoOriginal(); return e ? { ...e, ondeRot: 'Onde:' } : e; };

// vídeo com versão clara e escura: a fonte acompanha o tema, sem perder o ponto nem parar o que toca
(() => {
  const trocar = () => {
    const t = document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro';
    document.querySelectorAll('video[data-src-claro]').forEach(v => {
      const s = v.dataset[t === 'claro' ? 'srcClaro' : 'srcEscuro'];
      if (v.getAttribute('src') === s) return;
      const tocando = !v.paused, tempo = v.currentTime;
      v.setAttribute('src', s); v.load();
      if (tempo) v.addEventListener('loadedmetadata', () => { v.currentTime = tempo; if (tocando) v.play().catch(() => {}); }, { once: true });
    });
  };
  new MutationObserver(trocar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
  trocar();
})();
