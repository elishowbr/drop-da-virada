// "Traga a sua música": a playlist, com links do YouTube e arquivos, e a marcação do drop de cada uma.
import { TocadorAudio, criarPlayer } from './tocadores.js';
import { acharDrop, envelopes } from './som/achar-drop.js';
import { apagarArquivo, arquivoGuardado, guardarArquivo, lembrado, lembrar } from './guardar.js';
import { MAR, prepararTela } from './calcadao.js';
import { LIMITE, juntarLista, lerLinks, listaValida, minutos } from './playlist.js';

const $ = (id) => document.getElementById(id);
const SEM_NOME = 'Música do YouTube';
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const quantas = (n, uma, varias) => (n === 1 ? `1 ${uma}` : `${n} ${varias}`);

export async function abrirArquivo(som, blob) {
  const dados = await blob.arrayBuffer();
  const ctx = som.ctx ?? new OfflineAudioContext(2, 44100, 44100);
  return ctx.decodeAudioData(dados);
}

const canaisDe = (buffer) => Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));

/**
 * aoUsar(escolha)      a pessoa escolheu a música da virada
 * aoMudar(item, saiu)  nome, drop ou presença de uma música mudou
 * entra(drop)          a que horas a música começa, ou null se a virada já passou
 */
export function montarSua({ som, aoUsar, aoTocar, aoMudar, entra }) {
  let itens = listaValida(lembrado('playlist')); // { id, tipo, video?, nome, drop, dur }
  let aberta = null; // { item, player | buffer + env, tocador, erro }
  let daVirada = null; // id
  const linhas = new Map();
  const blobs = new Map(); // arquivos desta visita, caso o aparelho não deixe guardar
  const aviso = (t) => { $('sua-aviso').textContent = t; };

  // ---------- Guardar ----------

  let espera = null;
  function descarregar() {
    if (!espera) return;
    const { item, prazo } = espera;
    clearTimeout(prazo);
    espera = null;
    lembrar('playlist', itens);
    aoMudar(item, false);
  }
  /** Arrastar o marcador muda o drop dezenas de vezes por segundo; só o fim do gesto interessa ao resto do site. */
  function salvar(item) {
    if (espera && espera.item !== item) descarregar();
    clearTimeout(espera?.prazo);
    espera = { item, prazo: setTimeout(descarregar, 300) };
  }

  // ---------- Lista ----------

  function criar(tag, classe, texto = '') {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    el.textContent = texto;
    return el;
  }

  function novaLinha(item) {
    const li = criar('li', 'classico');
    const label = criar('label');
    const radio = criar('input');
    radio.type = 'radio';
    radio.name = 'playlist';
    radio.value = item.id;
    radio.onchange = () => { aviso(''); abrir(item); $('marcador').scrollIntoView({ block: 'nearest' }); };
    const nome = criar('strong');
    const ponto = criar('span', 'hora');
    const selo = criar('b', 'selo', 'Toca na virada');
    const direita = criar('span', 'ponto-do-drop');
    direita.append(ponto, selo);
    label.append(radio, nome, criar('span', 'origem', item.tipo === 'youtube' ? `youtu.be/${item.video}` : 'Arquivo do aparelho'), direita);
    const tirar = criar('button', 'botao', 'Remover');
    tirar.type = 'button';
    tirar.onclick = () => remover(item);
    li.append(label, tirar);
    return { li, radio, nome, ponto, selo, tirar };
  }

  function escreverLinha(item) {
    const l = linhas.get(item.id);
    if (!l) return;
    l.nome.textContent = item.nome;
    l.ponto.textContent = item.drop === null ? 'Falta marcar o drop' : `Drop em ${minutos(item.drop)}`;
    l.selo.hidden = item.id !== daVirada;
    l.radio.checked = aberta?.item === item;
    l.tirar.setAttribute('aria-label', `Remover ${item.nome} da playlist`);
  }

  function desenharLista() {
    for (const [id, l] of linhas) if (!itens.some((i) => i.id === id)) { l.li.remove(); linhas.delete(id); }
    for (const item of itens) {
      if (!linhas.has(item.id)) {
        linhas.set(item.id, novaLinha(item));
        $('playlist').append(linhas.get(item.id).li);
      }
      escreverLinha(item);
    }
    $('playlist').hidden = !itens.length;
    $('playlist-vazia').hidden = !!itens.length;
    $('playlist-total').textContent = itens.length ? quantas(itens.length, 'música', 'músicas') : '';
  }

  function renomear(item, nome) {
    if (!nome || item.nome === nome || !itens.includes(item)) return;
    item.nome = nome.slice(0, 80);
    escreverLinha(item);
    if (aberta?.item === item) mostrar();
    salvar(item);
  }

  /** O título vem do próprio YouTube. Sem resposta, fica o nome genérico até o vídeo abrir. */
  async function buscarNome(item) {
    try {
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${item.video}`)}`, { credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (r.ok && item.nome === SEM_NOME) renomear(item, (await r.json()).title);
    } catch { /* fica o nome genérico */ }
  }

  const doVideo = ({ video, drop }) => ({ id: novoId(), tipo: 'youtube', video, nome: SEM_NOME, drop, dur: null });

  function juntar(novos) {
    itens.push(...novos);
    lembrar('playlist', itens);
    desenharLista();
    aoMudar(novos[0], false);
  }

  function remover(item) {
    descarregar();
    const k = itens.indexOf(item);
    if (aberta?.item === item) fechar();
    itens = itens.filter((i) => i !== item);
    blobs.delete(item.id);
    if (item.tipo === 'arquivo') apagarArquivo(item.id);
    lembrar('playlist', itens);
    desenharLista();
    aviso(`${item.nome} saiu da playlist.`);
    const vizinha = itens[Math.min(k, itens.length - 1)];
    (vizinha ? linhas.get(vizinha.id).tirar : $('links')).focus({ preventScroll: true });
    aoMudar(item, true);
  }

  // ---------- Adicionar ----------

  $('form-links').onsubmit = (e) => {
    e.preventDefault();
    const { links, sobra } = lerLinks($('links').value);
    if (!links.length) {
      aviso(sobra ? 'Não achei vídeo do YouTube aí. Copie o endereço direto do vídeo e cole aqui.' : 'Cole pelo menos um link do YouTube.');
      return;
    }
    const novos = [];
    for (const { video, inicio } of links) {
      if ([...itens, ...novos].some((i) => i.video === video)) continue;
      novos.push(doVideo({ video, drop: inicio || null }));
    }
    const cabem = novos.slice(0, Math.max(0, LIMITE - itens.length));
    const frases = [];
    if (cabem.length) frases.push(`${quantas(cabem.length, 'música entrou', 'músicas entraram')} na playlist.`);
    if (cabem.length < novos.length) frases.push(`A playlist vai até ${LIMITE} músicas.`);
    if (!novos.length) frases.push(links.length === 1 ? 'Essa música já está na playlist.' : 'Essas músicas já estão na playlist.');
    if (sobra) frases.push('O que sobrou no campo não é link de vídeo do YouTube.');
    $('links').value = sobra;
    aviso(frases.join(' '));
    if (!cabem.length) return;
    juntar(cabem);
    cabem.forEach(buscarNome);
    if (!aberta) abrir(cabem[0]);
  };

  $('arquivo').onchange = async ({ target }) => {
    const arquivos = [...target.files];
    if (!arquivos.length) return;
    target.disabled = true;
    aoTocar?.();
    parar();
    som.ligar(); // aproveita o toque: "Ouvir o ponto" vai precisar do som
    let entraram = 0;
    let efemeros = 0;
    const recusados = [];
    for (const blob of arquivos) {
      const nome = blob.name.replace(/\.[^.]+$/, '');
      if (itens.length >= LIMITE) { recusados.push(nome); continue; }
      aviso(`Procurando o drop de ${nome}…`);
      try {
        const buffer = await abrirArquivo(som, blob);
        const canais = canaisDe(buffer);
        const item = { id: novoId(), tipo: 'arquivo', nome: nome.slice(0, 80), drop: acharDrop(canais, buffer.sampleRate), dur: buffer.duration };
        blobs.set(item.id, blob);
        if (await guardarArquivo(item.id, { nome, blob }) === null) efemeros++;
        juntar([item]);
        entraram++;
        if (!aberta) abrir(item, { buffer, env: envelopes(canais, buffer.sampleRate) });
      } catch { recusados.push(nome); }
    }
    target.value = '';
    target.disabled = false;
    const frases = [];
    if (entraram) frases.push(`${quantas(entraram, 'arquivo entrou', 'arquivos entraram')} na playlist, com o drop mais provável marcado. Ouça o ponto para conferir.`);
    if (efemeros) frases.push('Este navegador não deixou guardar: não feche a página até a virada.');
    if (recusados.length) frases.push(itens.length >= LIMITE ? `A playlist vai até ${LIMITE} músicas.` : `Não deu para abrir ${recusados.join(', ')}. Tente um MP3, M4A ou WAV.`);
    aviso(frases.join(' '));
  };

  // ---------- Marcador ----------

  function parar() {
    aberta?.tocador?.parar();
    if (aberta) aberta.tocador = null;
    try { aberta?.player?.pauseVideo(); } catch { /* player saiu */ }
    $('conferir').textContent = 'Ouvir o ponto';
  }

  function fechar() {
    parar();
    try { aberta?.player?.destroy(); } catch { /* já saiu */ }
    const antes = aberta?.item;
    aberta = null;
    $('marcador-video').replaceChildren();
    $('marcador').hidden = true;
    if (antes) escreverLinha(antes);
  }

  const blobDe = async (id) => blobs.get(id) ?? (await arquivoGuardado(id))?.blob ?? null;

  async function abrir(item, dados = {}) {
    aoTocar?.();
    descarregar();
    fechar();
    const minha = { item, ...dados };
    const valendo = () => aberta === minha;
    const falhou = (erro) => { if (valendo()) { parar(); minha.erro = erro.message; mostrar(); } };
    aberta = minha;
    escreverLinha(item);
    mostrar();
    try {
      if (item.tipo === 'youtube') {
        const medir = () => {
          const dur = minha.player?.getDuration?.();
          if (dur && dur !== item.dur) { item.dur = dur; if (valendo()) mostrar(); }
        };
        const player = await criarPlayer($('marcador-video'), item.video, { aoMudar: medir, aoFalhar: falhou });
        if (!valendo()) { try { player.destroy(); } catch { /* já saiu */ } return; }
        minha.player = player;
        // A duração às vezes só chega um pouco depois do player, sem aviso.
        const insistir = () => { medir(); if (valendo() && !item.dur && !minha.erro) setTimeout(insistir, 500); };
        insistir();
        if (item.nome === SEM_NOME) renomear(item, player.getVideoData?.().title);
      } else if (!minha.buffer) {
        const blob = await blobDe(item.id);
        if (!blob) throw new Error('Este arquivo não está mais neste aparelho. Remova da playlist e escolha de novo.');
        const buffer = await abrirArquivo(som, blob);
        if (!valendo()) return;
        minha.buffer = buffer;
        minha.env = envelopes(canaisDe(buffer), buffer.sampleRate);
      }
      if (valendo()) mostrar();
    } catch (erro) { falhou(erro); }
  }

  function frase() {
    const { item, erro, player, buffer } = aberta;
    if (erro) return erro;
    if (!player && !buffer) return item.tipo === 'youtube' ? 'Abrindo o vídeo…' : 'Abrindo o arquivo…';
    if (item.drop === null) return item.tipo === 'youtube' ? 'Dê o play e aperte “O drop é agora” no momento exato, ou arraste o marcador.' : 'A música é curta demais para achar o drop. Arraste o marcador até ele.';
    const hora = entra(item.drop);
    return hora ? `Para o drop bater à meia-noite, ela entra às ${hora}.` : 'Ouça o ponto e ajuste se precisar.';
  }

  function mostrar() {
    const { item, erro, player, buffer, env } = aberta;
    const video = item.tipo === 'youtube';
    const sem = item.drop === null;
    $('marcador').hidden = false;
    $('marcador-nome').textContent = `Onde é o drop de ${item.nome}?`;
    $('marcador-drop').textContent = sem ? '–:––' : minutos(item.drop);
    $('marcador-frase').textContent = frase();
    $('marcador-video').hidden = !video;
    $('marcador-onda').hidden = video || !env;
    const trilho = $('marcador-trilho');
    trilho.hidden = !video;
    trilho.disabled = !player || !item.dur || !!erro;
    trilho.max = String(item.dur || 1);
    trilho.value = String(item.drop ?? 0);
    trilho.style.setProperty('--pct', `${item.dur ? ((item.drop ?? 0) / item.dur) * 100 : 0}%`);
    trilho.setAttribute('aria-valuetext', sem ? 'Sem drop marcado' : minutos(item.drop));
    for (const b of document.querySelectorAll('[data-passo]')) b.disabled = sem || !!erro;
    $('marcar').hidden = !video;
    $('marcar').disabled = !player || !!erro;
    $('conferir').disabled = sem || !!erro || !(player || buffer);
    $('usar').disabled = sem || !!erro;
    $('usar').textContent = item.id === daVirada ? 'Toca na virada ✓' : 'Usar na virada';
    if (!video && env) desenharOnda();
  }

  function desenharOnda() {
    const c = $('marcador-onda');
    const { g, w, h } = prepararTela(c);
    const { item, env: { tudo } } = aberta;
    const drop = item.drop ?? 0;
    const max = tudo.reduce((a, b) => Math.max(a, b), 1e-6);
    const xDrop = (drop / item.dur) * w;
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
    c.setAttribute('aria-valuemax', String(Math.round(item.dur)));
    c.setAttribute('aria-valuenow', drop.toFixed(1));
    c.setAttribute('aria-valuetext', minutos(drop));
  }

  function mudar(drop) {
    if (!aberta) return;
    const { item } = aberta;
    parar();
    item.drop = Math.max(0, Math.min((item.dur || 36000) - 1, Math.round(drop * 100) / 100));
    mostrar();
    escreverLinha(item);
    salvar(item);
  }

  const onda = $('marcador-onda');
  const daPosicao = (e) => { const r = onda.getBoundingClientRect(); mudar(((e.clientX - r.left) / r.width) * aberta.item.dur); };
  onda.onpointerdown = (e) => { onda.setPointerCapture(e.pointerId); daPosicao(e); };
  onda.onpointermove = (e) => { if (onda.hasPointerCapture(e.pointerId)) daPosicao(e); };
  onda.onkeydown = (e) => {
    const d = { ArrowLeft: -0.1, ArrowDown: -0.1, ArrowRight: 0.1, ArrowUp: 0.1, PageDown: -5, PageUp: 5 }[e.key];
    if (d) { e.preventDefault(); mudar((aberta.item.drop ?? 0) + d); }
  };
  addEventListener('resize', () => { if (aberta?.env) desenharOnda(); });

  $('marcador-trilho').oninput = ({ target }) => mudar(Number(target.value));
  for (const b of document.querySelectorAll('[data-passo]')) b.onclick = () => mudar((aberta.item.drop ?? 0) + Number(b.dataset.passo));
  $('marcar').onclick = () => {
    mudar(aberta.player.getCurrentTime());
    aviso(`Drop marcado em ${minutos(aberta.item.drop)}. Ouça o ponto para conferir.`);
  };
  $('conferir').onclick = async () => {
    if (aberta.tocador) { parar(); return; }
    aoTocar?.();
    const minha = aberta;
    const { item } = minha;
    if (item.tipo === 'youtube') {
      minha.player.seekTo(Math.max(0, item.drop - 3), true);
      minha.player.playVideo();
      aviso('O vídeo começa 3 segundos antes do ponto marcado.');
      return;
    }
    await som.ligar();
    if (aberta !== minha) return;
    const t = new TocadorAudio(som, minha.buffer, item.drop);
    minha.tocador = t;
    t.agendar(performance.now() + Math.min(3, item.drop) * 1000 + 100);
    $('conferir').textContent = 'Parar';
    setTimeout(() => { if (minha.tocador === t && aberta === minha) parar(); }, 9000);
  };
  $('usar').onclick = () => {
    parar();
    descarregar();
    aoUsar(paraVirada(aberta.item, aberta.buffer));
  };

  const paraVirada = (item, buffer) => (item.tipo === 'youtube'
    ? { tipo: 'youtube', item: item.id, video: item.video, nome: item.nome, drop: item.drop }
    : { tipo: 'arquivo', item: item.id, nome: item.nome, drop: item.drop, buffer });

  desenharLista();
  for (const i of itens) if (i.nome === SEM_NOME) buscarNome(i);

  return {
    parar() { parar(); descarregar(); },
    itens: () => itens,
    blobDe,
    /** Playlist que chegou num link. */
    receber(recebidos) {
      const antes = new Set(itens.map((i) => i.id));
      itens = juntarLista(itens, recebidos, doVideo);
      // Quem mudou de drop virou outro objeto: as linhas antigas apontariam para o que saiu da lista.
      for (const l of linhas.values()) l.li.remove();
      linhas.clear();
      lembrar('playlist', itens);
      desenharLista();
      for (const i of itens) if (!antes.has(i.id)) buscarNome(i);
    },
    /** A música da virada que veio no link, se ela estiver na playlist. */
    daPlaylist(video, drop, nome) {
      const item = itens.find((i) => i.video === video && i.drop !== null && Math.abs(i.drop - drop) < 0.01);
      if (!item) return null;
      if (item.nome === SEM_NOME && nome) { item.nome = nome; lembrar('playlist', itens); }
      return paraVirada(item);
    },
    /** Reflete no quadro quem toca na virada e a que horas entra. */
    atualizar(id) {
      daVirada = id ?? null;
      itens.forEach(escreverLinha);
      if (aberta) mostrar();
    },
  };
}
