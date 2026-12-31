// "Traga a sua música": link do YouTube ou arquivo, e a marcação do drop.
import { TocadorAudio, criarPlayer } from './tocadores.js';
import { acharDrop, envelopes } from './som/achar-drop.js';
import { guardarArquivo } from './guardar.js';
import { MAR, prepararTela } from './calcadao.js';

const $ = (id) => document.getElementById(id);

/** Aceita links de vídeo, encurtados, Shorts, YouTube Music, ou só o código. */
export function lerLink(texto) {
  const s = texto.trim();
  if (/^[\w-]{11}$/.test(s)) return { video: s, inicio: 0 };
  let u;
  try { u = new URL(/^https?:/i.test(s) ? s : `https://${s}`); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let video = null;
  if (host === 'youtu.be') video = u.pathname.slice(1, 12);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') video = u.searchParams.get('v') ?? /^\/(?:shorts|embed|live)\/([\w-]{11})/.exec(u.pathname)?.[1];
  if (!video || !/^[\w-]{11}$/.test(video)) return null;
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(u.searchParams.get('t') ?? '');
  return { video, inicio: m ? (m[1] | 0) * 3600 + (m[2] | 0) * 60 + (m[3] | 0) : 0 };
}

export const minutos = (s) => {
  const d = Math.round(s * 10);
  return `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, '0')},${d % 10}`;
};

export async function abrirArquivo(som, blob) {
  const dados = await blob.arrayBuffer();
  const ctx = som.ctx ?? new OfflineAudioContext(2, 44100, 44100);
  return ctx.decodeAudioData(dados);
}

export function montarSua({ som, aoUsar, aoTocar }) {
  let atual = null; // { tipo, nome, drop, dur, player | buffer, blob, tocador }
  const aviso = (t) => { $('sua-aviso').textContent = t; };

  function parar() {
    atual?.tocador?.parar();
    if (atual) atual.tocador = null;
    try { atual?.player?.pauseVideo(); } catch { /* player saiu */ }
    $('conferir').textContent = 'Ouvir o ponto';
  }

  function largar() {
    parar();
    try { atual?.player?.destroy(); } catch { /* já saiu */ }
    atual = null;
    $('marcador').hidden = true;
  }

  function mudar(drop) {
    if (!atual) return;
    parar();
    atual.drop = Math.max(0, Math.min((atual.dur || 36000) - 1, Math.round(drop * 100) / 100));
    mostrar();
  }

  function mostrar() {
    $('marcador').hidden = false;
    $('marcador-nome').textContent = atual.nome;
    $('marcador-drop').textContent = minutos(atual.drop);
    $('marcador-video').hidden = atual.tipo !== 'youtube';
    $('marcar').hidden = atual.tipo !== 'youtube';
    $('marcador-onda').hidden = atual.tipo !== 'arquivo';
    if (atual.tipo === 'arquivo') desenhar();
  }

  function desenhar() {
    const c = $('marcador-onda');
    const { g, w, h } = prepararTela(c);
    const { tudo } = atual.env;
    const max = tudo.reduce((a, b) => Math.max(a, b), 1e-6);
    const xDrop = (atual.drop / atual.dur) * w;
    g.clearRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {
      const a = Math.floor((x / w) * tudo.length);
      const b = Math.max(a + 1, Math.floor(((x + 4) / w) * tudo.length));
      let v = 0;
      for (let i = a; i < b; i++) v = Math.max(v, tudo[i]);
      const alto = Math.max(3, (v / max) * (h - 12));
      g.fillStyle = x < xDrop ? '#8d9ac0' : '#1457FF';
      g.fillRect(x, (h - alto) / 2, 3, alto);
    }
    g.fillStyle = MAR;
    g.fillRect(xDrop - 2, 0, 4, h);
    g.beginPath();
    g.arc(xDrop, 8, 8, 0, 7);
    g.fill();
    c.setAttribute('aria-valuemin', '0');
    c.setAttribute('aria-valuemax', String(Math.round(atual.dur)));
    c.setAttribute('aria-valuenow', atual.drop.toFixed(1));
    c.setAttribute('aria-valuetext', minutos(atual.drop));
  }

  $('form-link').onsubmit = async (e) => {
    e.preventDefault();
    const lido = lerLink($('link').value);
    if (!lido) { aviso('Esse link não parece ser de um vídeo do YouTube. Copie o endereço direto do vídeo e cole aqui.'); return; }
    aoTocar?.();
    largar();
    aviso('Abrindo o vídeo…');
    const lugar = $('marcador-video');
    $('marcador').hidden = false;
    lugar.hidden = false;
    try {
      const player = await criarPlayer(lugar, lido.video, { aoFalhar: (err) => { aviso(err.message); $('marcador').hidden = true; } });
      atual = { tipo: 'youtube', video: lido.video, player, drop: lido.inicio || 30, dur: player.getDuration(), nome: player.getVideoData?.().title || 'Música do YouTube' };
      mostrar();
      aviso('Dê o play e aperte “O drop é agora” no momento exato. Depois ajuste com −0,1 e +0,1.');
    } catch (err) {
      $('marcador').hidden = true;
      aviso(err.message);
    }
  };

  $('arquivo').onchange = async ({ target }) => {
    const blob = target.files[0];
    if (!blob) return;
    aoTocar?.();
    largar();
    aviso('Procurando o drop…');
    try {
      await som.ligar();
      const buffer = await abrirArquivo(som, blob);
      const canais = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
      const drop = acharDrop(canais, buffer.sampleRate);
      atual = { tipo: 'arquivo', blob, buffer, dur: buffer.duration, drop: drop ?? 0, env: envelopes(canais, buffer.sampleRate), nome: blob.name.replace(/\.[^.]+$/, '') };
      mostrar();
      aviso(drop === null ? 'A música é curta demais para achar o drop. Arraste o marcador até ele.' : 'Este é o drop mais provável. Ouça o ponto e arraste o marcador se não for ele.');
    } catch {
      aviso('Não deu para abrir este arquivo. Tente um MP3, M4A ou WAV.');
    }
  };

  const onda = $('marcador-onda');
  const daPosicao = (e) => { const r = onda.getBoundingClientRect(); mudar(((e.clientX - r.left) / r.width) * atual.dur); };
  onda.onpointerdown = (e) => { onda.setPointerCapture(e.pointerId); daPosicao(e); };
  onda.onpointermove = (e) => { if (onda.hasPointerCapture(e.pointerId)) daPosicao(e); };
  onda.onkeydown = (e) => {
    const d = { ArrowLeft: -0.1, ArrowDown: -0.1, ArrowRight: 0.1, ArrowUp: 0.1, PageDown: -5, PageUp: 5 }[e.key];
    if (d) { e.preventDefault(); mudar(atual.drop + d); }
  };
  addEventListener('resize', () => { if (atual?.tipo === 'arquivo') desenhar(); });

  for (const b of document.querySelectorAll('[data-passo]')) b.onclick = () => mudar(atual.drop + Number(b.dataset.passo));
  $('marcar').onclick = () => {
    const t = atual.player.getCurrentTime();
    atual.dur = atual.player.getDuration();
    mudar(t);
    aviso(`Drop marcado em ${minutos(atual.drop)}. Ouça o ponto para conferir.`);
  };
  $('conferir').onclick = async () => {
    if (atual.tocador) { parar(); return; }
    aoTocar?.();
    if (atual.tipo === 'youtube') {
      atual.dur = atual.player.getDuration();
      atual.player.seekTo(Math.max(0, atual.drop - 3), true);
      atual.player.playVideo();
      aviso('O vídeo começa 3 segundos antes do ponto marcado.');
      return;
    }
    await som.ligar();
    const t = new TocadorAudio(som, atual.buffer, atual.drop);
    atual.tocador = t;
    t.agendar(performance.now() + Math.min(3, atual.drop) * 1000 + 100);
    $('conferir').textContent = 'Parar';
    setTimeout(() => { if (atual?.tocador === t) parar(); }, 9000);
  };
  $('usar').onclick = async () => {
    const { tipo, nome, drop, video, blob, buffer } = atual;
    parar();
    if (tipo === 'arquivo') await guardarArquivo({ nome, drop, blob });
    aoUsar(tipo === 'youtube' ? { tipo, video, drop, nome } : { tipo, nome, drop, buffer });
  };

  return { parar };
}
