// Ponte entre a apresentação e o controle no celular, sem servidor próprio.
//
// O aperto de mão passa pelo ntfy.sh (público, sem conta): o celular manda uma
// oferta WebRTC e a apresentação responde. Depois disso os dois conversam direto,
// por um canal de dados WebRTC, sem limite de mensagens. Se o canal direto não
// abrir (rede que isola aparelhos, por exemplo), os comandos e o estado passam
// pelo ntfy.sh, que limita a 250 mensagens por dia e 60 pedidos a cada 5 minutos
// por IP: por isso o estado só sai quando muda.
//
// O canal é um nome sorteado (topico), que vai no QR depois do # e nunca chega
// ao servidor da página.
(function (global) {
  'use strict';
  const NTFY = 'https://ntfy.sh';
  const ICE = [{ urls: 'stun:stun.l.google.com:19302' }];
  const LIMITE_NOTA = 2400; // a mensagem do ntfy.sh tem de caber em 4.096 bytes

  function sortearTopico() {
    const b = new Uint8Array(12); crypto.getRandomValues(b);
    return 'trailup-' + [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  }

  async function publicar(topico, obj, aoLimite) {
    try {
      const r = await fetch(`${NTFY}/${topico}`, { method: 'POST', body: JSON.stringify(obj), headers: { Cache: 'no', Firebase: 'no' } });
      if (r.status === 429 && aoLimite) aoLimite();
      return r.ok;
    } catch (e) { return false; }
  }

  function assinar(topico, aoReceber, aoStatus) {
    let es = null, fechado = false;
    const abrir = () => {
      if (fechado) return;
      es = new EventSource(`${NTFY}/${topico}/sse`);
      es.onopen = () => aoStatus && aoStatus(true);
      es.onmessage = e => {
        try { const d = JSON.parse(e.data); if (d.event === 'message' && d.message) aoReceber(JSON.parse(d.message)); } catch (err) {}
      };
      es.onerror = () => aoStatus && aoStatus(false);
    };
    abrir();
    return { fechar() { fechado = true; if (es) es.close(); } };
  }

  // espera o ICE terminar (sem trickle: uma mensagem só com todos os candidatos)
  function esperarIce(pc, ms) {
    if (pc.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise(ok => {
      const t = setTimeout(ok, ms);
      pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } });
    });
  }

  const assinatura = e => JSON.stringify({ ...e, video: e.video ? { ...e.video, tempo: 0 } : null });

  // ---------------- lado da apresentação ----------------
  function deck({ topico, aoComando, aoConexoes, aoLimite }) {
    const pares = new Map(); // id → { pc, dc, relay }
    let ultimo = null, ultimoRelay = '', timerRelay = null;

    const contar = () => {
      let n = 0; pares.forEach(p => { if ((p.dc && p.dc.readyState === 'open') || p.relay) n++; });
      aoConexoes && aoConexoes(n);
    };

    const sub = assinar(topico + '-d', async m => {
      if (m.tipo === 'oferta' && m.id && m.sdp) {
        const velho = pares.get(m.id); if (velho && velho.pc) velho.pc.close();
        const pc = new RTCPeerConnection({ iceServers: ICE }), par = { pc, dc: null, relay: false };
        pares.set(m.id, par);
        pc.ondatachannel = ev => {
          par.dc = ev.channel;
          par.dc.onopen = () => { contar(); if (ultimo) par.dc.send(JSON.stringify({ tipo: 'estado', ...ultimo })); };
          par.dc.onclose = () => { contar(); };
          par.dc.onmessage = e2 => { try { const c = JSON.parse(e2.data); if (c.tipo === 'cmd') aoComando(c); } catch (err) {} };
        };
        pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) contar(); };
        try {
          await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp });
          await pc.setLocalDescription(await pc.createAnswer());
          await esperarIce(pc, 2500);
          publicar(topico + '-c', { tipo: 'resposta', id: m.id, sdp: pc.localDescription.sdp }, aoLimite);
        } catch (e) {}
      } else if (m.tipo === 'relay' && m.id) {
        // o canal direto não abriu: este celular passa a receber o estado pelo ntfy.sh
        const par = pares.get(m.id) || { pc: null, dc: null };
        par.relay = true; pares.set(m.id, par); contar();
        ultimoRelay = ''; enviarRelay();
      } else if (m.tipo === 'cmd') {
        aoComando(m);
      }
    });

    function enviarRelay() {
      clearTimeout(timerRelay);
      timerRelay = setTimeout(() => {
        if (!ultimo || ![...pares.values()].some(p => p.relay)) return;
        const e = { ...ultimo, nota: (ultimo.nota || '').slice(0, LIMITE_NOTA) };
        const a = assinatura(e);
        if (a === ultimoRelay) return; // só o tempo do vídeo mudou: não gasta mensagem
        ultimoRelay = a;
        publicar(topico + '-c', { tipo: 'estado', ...e }, aoLimite);
      }, 700);
    }

    return {
      fechar() { sub.fechar(); clearTimeout(timerRelay); pares.forEach(p => { try { p.pc && p.pc.close(); } catch (e) {} }); pares.clear(); contar(); },
      enviarEstado(e) {
        ultimo = e;
        const msg = JSON.stringify({ tipo: 'estado', ...e });
        pares.forEach(p => { if (p.dc && p.dc.readyState === 'open') p.dc.send(msg); });
        enviarRelay();
      },
    };
  }

  // ---------------- lado do celular ----------------
  function controle({ topico, aoEstado, aoStatus, aoLimite }) {
    let pc = null, dc = null, id = null, relay = false, timer = null, tentativas = 0;

    assinar(topico + '-c', async m => {
      if (m.tipo === 'resposta' && m.id === id && pc && !pc.currentRemoteDescription) {
        try { await pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); } catch (e) {}
      } else if (m.tipo === 'estado') {
        aoEstado(m);
      }
    });

    async function conectar() {
      clearTimeout(timer);
      if (pc) try { pc.close(); } catch (e) {}
      relay = false; tentativas++;
      id = Math.random().toString(36).slice(2, 10);
      aoStatus('conectando', 'Conectando à apresentação…');
      pc = new RTCPeerConnection({ iceServers: ICE });
      dc = pc.createDataChannel('trailup');
      dc.onopen = () => { clearTimeout(timer); tentativas = 0; aoStatus('direto', 'Conectado à apresentação'); };
      dc.onclose = () => { if (!relay) { aoStatus('caiu', 'Conexão perdida. Reconectando…'); timer = setTimeout(conectar, 1500); } };
      dc.onmessage = e => { try { const m = JSON.parse(e.data); if (m.tipo === 'estado') aoEstado(m); } catch (err) {} };
      await pc.setLocalDescription(await pc.createOffer());
      await esperarIce(pc, 2500);
      const ok = await publicar(topico + '-d', { tipo: 'oferta', id, sdp: pc.localDescription.sdp }, aoLimite);
      if (!ok) { aoStatus('erro', 'Sem internet no celular, ou o retransmissor recusou.'); timer = setTimeout(conectar, 8000); return; }
      // sem canal direto em 10 s: passa a usar o ntfy.sh para tudo
      timer = setTimeout(() => {
        if (dc && dc.readyState === 'open') return;
        relay = true;
        publicar(topico + '-d', { tipo: 'relay', id }, aoLimite);
        aoStatus('relay', 'Conectado pela internet (modo lento). Se nada mudar, confira se a apresentação está aberta.');
      }, 10000);
    }
    conectar();

    return {
      mandar(cmd, extra) {
        const c = { tipo: 'cmd', cmd, ...(extra || {}) };
        if (dc && dc.readyState === 'open') { dc.send(JSON.stringify(c)); return Promise.resolve(true); }
        return publicar(topico + '-d', c, aoLimite);
      },
      reconectar() { tentativas = 0; conectar(); },
    };
  }

  global.PonteTrailUp = { sortearTopico, deck, controle };
})(window);
