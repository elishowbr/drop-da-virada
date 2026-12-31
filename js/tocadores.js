// Tudo que faz som. Os dois tocadores (áudio e YouTube) têm o mesmo contrato:
//   agendar(localDrop)  o drop deve ser ouvido quando performance.now() === localDrop
//   conferir()          chamado algumas vezes por segundo, corrige desvios
//   parar()

import { dropDe, fimDe } from './musicas.js';

export class Som {
  constructor() {
    this.ctx = null;
    this.ajuste = 0; // ms para adiantar o som (caixa Bluetooth)
    this.prontas = new Map();
    this.pedidos = 0;
    this.leituras = [];
  }

  /** Precisa ser chamado dentro de um toque ou clique. */
  async ligar() {
    if (!this.ctx) {
      // Sem isto, a chave de silencioso do iPhone cala o Web Audio.
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      this.ctx = new (window.AudioContext ?? window.webkitAudioContext)({ latencyHint: 'playback' });
      this.saida = this.ctx.createGain();
      this.analise = this.ctx.createAnalyser();
      this.analise.fftSize = 1024;
      this.analise.smoothingTimeConstant = 0.5;
      this.espectro = new Uint8Array(this.analise.frequencyBinCount);
      this.saida.connect(this.analise).connect(this.ctx.destination);
    }
    if (this.ctx.state !== 'running') {
      this.leituras = [];
      await Promise.race([this.ctx.resume(), new Promise((r) => setTimeout(r, 1500))]);
    }
    return this.ctx.state === 'running';
  }

  /** Em que instante do AudioContext um som precisa começar para ser ouvido em `local`. */
  instante(local) {
    const { ctx } = this;
    const agora = performance.now();
    const atraso = ctx.outputLatency || ctx.baseLatency || 0;
    let dif = ctx.currentTime - atraso - agora / 1000;
    const o = ctx.getOutputTimestamp?.();
    if (o?.contextTime > 0 && o.performanceTime > 0) {
      const d = o.contextTime - o.performanceTime / 1000;
      if (Math.abs(d - dif) < 0.5) dif = d;
    }
    // A leitura oscila alguns milissegundos; a mediana das últimas acalma.
    this.leituras.push(dif);
    if (this.leituras.length > 9) this.leituras.shift();
    const meio = [...this.leituras].sort((a, b) => a - b)[this.leituras.length >> 1];
    return local / 1000 + meio;
  }

  /** Energia do grave e do resto, de 0 a 1. */
  nivel() {
    if (!this.ctx) return { grave: 0, resto: 0 };
    this.analise.getByteFrequencyData(this.espectro);
    const e = this.espectro;
    let r = 0;
    for (let i = 8; i < 120; i++) r += e[i];
    return { grave: Math.max(0, ((e[1] + e[2]) / 510 - 0.55) / 0.45), resto: r / 112 / 255 };
  }

  /** Sintetiza a faixa (alguns segundos na primeira vez) e guarda as duas últimas. */
  async faixa(musica) {
    if (this.prontas.has(musica.id)) return this.prontas.get(musica.id);
    const promessa = this.#compor(musica);
    this.prontas.set(musica.id, promessa);
    promessa.catch(() => this.prontas.delete(musica.id));
    for (const id of this.prontas.keys()) if (this.prontas.size > 2) this.prontas.delete(id);
    return promessa;
  }

  async #compor(musica) {
    const sr = 44100;
    let f;
    try {
      this.operario ??= new Worker(new URL('./som/operario.js', import.meta.url), { type: 'module' });
      const pedido = ++this.pedidos;
      f = await new Promise((ok, falhou) => {
        const ouvir = ({ data }) => {
          if (data.pedido !== pedido) return;
          soltar();
          if (data.erro) falhou(new Error(data.erro)); else ok(data);
        };
        const quebrou = () => { soltar(); falhou(new Error('worker')); };
        const soltar = () => { this.operario.removeEventListener('message', ouvir); this.operario.removeEventListener('error', quebrou); };
        this.operario.addEventListener('message', ouvir);
        this.operario.addEventListener('error', quebrou);
        this.operario.postMessage({ id: musica.id, sr, pedido });
      });
    } catch {
      this.operario = null;
      const { compor } = await import('./som/compor.js');
      f = compor(musica.id, sr);
    }
    const buffer = new AudioBuffer({ length: f.esquerda.length, numberOfChannels: 2, sampleRate: sr });
    buffer.copyToChannel(f.esquerda, 0);
    buffer.copyToChannel(f.direita, 1);
    return buffer;
  }
}

/** Toca um AudioBuffer com o drop cravado num instante. */
export class TocadorAudio {
  constructor(som, buffer, drop, volta = null) {
    Object.assign(this, { som, buffer, drop, volta });
    this.fonte = null;
    this.localDrop = null;
  }

  static async daOnda(som, musica) {
    return new TocadorAudio(som, await som.faixa(musica), dropDe(musica), [dropDe(musica), fimDe(musica)]);
  }

  get antes() { return this.drop; }

  agendar(localDrop) {
    this.localDrop = localDrop;
    this.#soltar(0.03);
    const { ctx, saida } = this.som;
    const zero = this.som.instante(localDrop - this.som.ajuste) - this.drop;
    const cedo = ctx.currentTime + 0.06;
    let quando = Math.max(zero, cedo);
    let pos = quando - zero;
    if (this.volta && pos >= this.volta[1]) pos = this.volta[0] + ((pos - this.volta[0]) % (this.volta[1] - this.volta[0]));
    this.zero = zero;
    if (pos >= this.buffer.duration) return;
    const fonte = ctx.createBufferSource();
    fonte.buffer = this.buffer;
    if (this.volta) {
      fonte.loop = true;
      [fonte.loopStart, fonte.loopEnd] = this.volta;
    }
    const ganho = ctx.createGain();
    if (pos > 0.01) {
      ganho.gain.setValueAtTime(0, quando);
      ganho.gain.linearRampToValueAtTime(1, quando + 0.04);
    }
    fonte.connect(ganho).connect(saida);
    fonte.start(quando, pos);
    this.fonte = { fonte, ganho };
  }

  conferir() {
    if (this.localDrop === null || !this.fonte) return 0;
    const certo = this.som.instante(this.localDrop - this.som.ajuste) - this.drop;
    const desvio = certo - this.zero;
    const falta = (this.localDrop - performance.now()) / 1000;
    // Longe do drop corrige qualquer coisa; em cima dele, só um erro que daria para ouvir.
    const tolera = falta > 4 ? 0.015 : falta > -0.5 ? 0.07 : 1;
    if (Math.abs(desvio) > tolera) this.agendar(this.localDrop);
    return desvio;
  }

  nivel() { return this.som.nivel(); }

  parar(some = 0.25) {
    this.localDrop = null;
    this.#soltar(some);
  }

  #soltar(some) {
    if (!this.fonte) return;
    const { fonte, ganho } = this.fonte;
    const t = this.som.ctx.currentTime;
    ganho.gain.cancelScheduledValues(t);
    ganho.gain.setValueAtTime(ganho.gain.value, t);
    ganho.gain.linearRampToValueAtTime(0, t + some);
    fonte.stop(t + some + 0.01);
    this.fonte = null;
  }
}

export const AVISO_ANUNCIO = 'O YouTube está passando um anúncio. Toque em Pular quando aparecer.';

let apiYouTube = null;
export function carregarYouTube() {
  apiYouTube ??= new Promise((ok, falhou) => {
    if (window.YT?.Player) { ok(window.YT); return; }
    window.onYouTubeIframeAPIReady = () => ok(window.YT);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { apiYouTube = null; falhou(new Error('Sem conexão com o YouTube. Verifique a internet e tente de novo.')); };
    document.head.append(s);
  });
  return apiYouTube;
}

const ERROS_YOUTUBE = {
  2: 'Este link do YouTube não é válido.',
  5: 'O YouTube não conseguiu tocar este vídeo aqui.',
  100: 'Este vídeo foi removido ou é privado.',
  101: 'O dono deste vídeo não deixa tocar fora do YouTube. Escolha outra versão da música.',
  150: 'O dono deste vídeo não deixa tocar fora do YouTube. Escolha outra versão da música.',
  153: 'O YouTube recusou tocar este vídeo aqui. Escolha outra versão da música.',
};

export function criarPlayer(lugar, video, { aoMudar, aoFalhar, controles = 1 } = {}) {
  return carregarYouTube().then((YT) => new Promise((ok, falhou) => {
    const alvo = document.createElement('div');
    lugar.replaceChildren(alvo);
    const p = new YT.Player(alvo, {
      videoId: video, width: '100%', height: '100%',
      playerVars: { playsinline: 1, controls: controles, rel: 0, origin: location.origin },
      events: {
        onReady: () => ok(p),
        onStateChange: (e) => aoMudar?.(e.data),
        onError: (e) => {
          const erro = new Error(ERROS_YOUTUBE[e.data] ?? 'O YouTube não conseguiu tocar este vídeo.');
          aoFalhar?.(erro);
          falhou(erro);
        },
      },
    });
  }));
}

/** Persegue a posição certa do vídeo; aprende quanto o seek atrasa e compensa. */
export class TocadorYouTube {
  constructor(som, video, drop, lugar, aoFalhar) {
    Object.assign(this, { som, video, drop, lugar, aoFalhar });
    this.localDrop = null;
    this.guia = 0.15;
    this.ultimoSeek = -Infinity;
    this.estado = -1;
    this.travado = false;
    this.pronto = false;
    this.parouEm = null; // desde quando deveria estar tocando e não está
    this.anuncio = false;
    this.anuncioAte = 0;
    this.ultimaPos = 0;
  }

  get antes() { return this.drop; }

  async preparar() {
    const player = await criarPlayer(this.lugar, this.video, {
      aoMudar: (e) => { this.estado = e; },
      aoFalhar: (e) => { this.erro = e; this.aoFalhar?.(e); },
    });
    if (this.morto) { player.destroy(); return this; }
    this.player = player;
    // Toca mudo um instante: carrega o vídeo, deixa os anúncios passarem e libera o play automático de mais tarde.
    player.mute();
    player.playVideo();
    let limite = performance.now() + 6000;
    while (this.estado !== 1 && !this.erro && performance.now() < limite) {
      await new Promise((r) => setTimeout(r, 100));
      if (this.morto) return this;
      if (this.#olharAnuncio()) limite = performance.now() + 6000;
    }
    if (this.erro) throw this.erro;
    this.travado = this.estado !== 1;
    player.pauseVideo();
    player.seekTo(0, true);
    player.unMute();
    player.setVolume(100);
    this.pronto = true;
    return this;
  }

  /** Durante um anúncio o player se diz "não iniciado", mas a posição anda. Pausar ali só adiaria o anúncio. */
  #olharAnuncio() {
    const agora = performance.now();
    const pos = this.player.getCurrentTime() || 0;
    if (this.estado !== -1) this.anuncioAte = 0;
    else if (pos > this.ultimaPos && pos - this.ultimaPos < 3) this.anuncioAte = agora + 4000;
    this.ultimaPos = pos;
    const tem = agora < this.anuncioAte;
    if (tem !== this.anuncio) {
      this.anuncio = tem;
      this.aoAnuncio?.(tem);
    }
    return tem;
  }

  get aviso() {
    if (this.anuncio) return AVISO_ANUNCIO;
    if (!this.travado) return '';
    return this.estado === 3 ? 'O vídeo está demorando para carregar. Confira a internet.' : 'Toque no vídeo para liberar o som.';
  }

  /** Deveria estar tocando, ou pronto para tocar, e não está. */
  emRisco() {
    if (this.erro || !this.pronto) return true;
    if (this.parouEm !== null) return performance.now() - this.parouEm > 2000;
    return this.travado;
  }

  agendar(localDrop) {
    this.localDrop = localDrop;
    this.comecou = null;
    this.parouEm = null;
    this.conferir();
  }

  /** Posição em que o vídeo deveria estar agora, em segundos. */
  posicao() { return (performance.now() - (this.localDrop - this.som.ajuste)) / 1000 + this.drop; }

  conferir() {
    if (this.localDrop === null || !this.player?.getCurrentTime) return 0;
    this.#olharAnuncio();
    const agora = performance.now();
    const certo = this.posicao();
    if (certo < -0.02) {
      // Alguém tocou no vídeo para liberar o som: segura até a hora de entrar.
      if (this.estado === 1) {
        this.travado = false;
        this.player.pauseVideo();
        this.player.seekTo(0, true);
      }
      return 0;
    }
    if (certo > (this.player.getDuration() || Infinity) - 0.5) return 0;
    if (!this.comecou) {
      this.comecou = this.parouEm = agora;
      if (this.anuncio) return 0;
      this.#pular(certo > 0.6 ? certo : 0);
      this.player.playVideo();
      return 0;
    }
    if (this.estado !== 1) {
      this.parouEm ??= agora;
      if (agora - this.parouEm > 2500) {
        this.travado = true;
        if (this.estado !== 3 && !this.anuncio) this.player.playVideo();
      }
      return 0;
    }
    this.travado = false;
    this.parouEm = null;
    if (agora - this.ultimoSeek < 1600) return 0;
    const erro = this.player.getCurrentTime() - certo;
    const falta = this.drop - certo;
    const tolera = falta > 3 ? 0.09 : falta > -1 ? 0.35 : 2;
    if (Math.abs(erro) > tolera) {
      if (this.pulou && Math.abs(erro) < 2) this.guia = Math.min(1.5, Math.max(-0.2, this.guia - erro * 0.7));
      this.#pular(certo);
    }
    return erro;
  }

  #pular(pos) {
    this.ultimoSeek = performance.now();
    this.pulou = pos > 0;
    this.player.seekTo(pos ? pos + this.guia : 0, true);
  }

  /** O som do YouTube é fechado para a página; a tela pulsa por conta própria depois do drop. */
  nivel() {
    if (this.localDrop === null || this.estado !== 1) return { grave: 0, resto: 0 };
    const s = this.posicao() - this.drop;
    const batida = (s * (this.bpm ?? 126)) / 60;
    const pulso = Math.exp(-((batida % 1 + 1) % 1) * 3.2);
    return s >= 0 ? { grave: pulso, resto: 0.6 } : { grave: 0.15, resto: 0.3 };
  }

  parar() {
    if (this.morto) return;
    this.morto = true;
    this.localDrop = null;
    try { this.player?.stopVideo(); this.player?.destroy(); } catch { /* já saiu */ }
    this.lugar.replaceChildren();
    this.player = null;
  }
}
