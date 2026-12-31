import { CORES, MAR, faixas, prepararTela } from './calcadao.js';
import { contexto, desenharAntes, desenharFesta, desenharFogos, desenharNaCrista, solta } from './cenas.js';
import { falta, relogio } from './tempo.js';
import { lembrado, lembrar } from './guardar.js';

const $ = (id) => document.getElementById(id);
const ONDAS = ['Primeira onda', 'Segunda onda', 'Terceira onda', 'Quarta onda', 'Quinta onda', 'Sexta onda', 'Sétima onda, pula!'];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
/** Branco ou azul-marinho, o que tiver mais contraste com a cor. */
export function tintaSobre(cor) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(cor.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.2 ? '#FFFFFF' : MAR;
}

/** Escreve dígitos em casas fixas, mexendo só no que mudou. */
export function escreverDigitos(el, texto) {
  if (el.dataset.texto === texto) return;
  el.dataset.texto = texto;
  while (el.children.length > texto.length) el.lastChild.remove();
  while (el.children.length < texto.length) el.append(document.createElement('span'));
  [...texto].forEach((c, i) => {
    const s = el.children[i];
    if (s.textContent !== c) s.textContent = c;
    s.className = c === ':' ? 'ponto' : '';
  });
}

export class Palco {
  constructor({ hora, som, aoCompartilhar, aoFechar }) {
    Object.assign(this, { hora, som, aoFechar });
    this.el = $('palco');
    this.tela = $('palco-tela');
    this.aberto = false;
    this.qualidade = lembrado('qualidade') ?? 1;
    this.lentos = 0;
    $('sair').onclick = () => this.fechar();
    $('cheia').onclick = () => this.#cheia();
    $('palco-compartilhar').onclick = () => aoCompartilhar();
    $('ajustar').onclick = () => {
      const p = $('painel-ajuste');
      p.hidden = !p.hidden;
      $('ajustar').setAttribute('aria-expanded', String(!p.hidden));
    };
    for (const b of this.el.querySelectorAll('[data-ajuste]')) {
      b.onclick = () => {
        som.ajuste = Math.max(-500, Math.min(800, som.ajuste + Number(b.dataset.ajuste)));
        lembrar('ajuste', som.ajuste);
        this.#mostrarAjuste();
      };
    }
    this.#mostrarAjuste();
    this.el.addEventListener('pointermove', () => this.#acordar());
    this.el.addEventListener('pointerdown', () => { this.#acordar(); this.#religar(); });
    document.addEventListener('keydown', (e) => {
      if (!this.aberto) return;
      this.#acordar();
      if (e.key === 'Escape' && !document.fullscreenElement) this.fechar();
      if (e.key === 'Tab') this.#prenderFoco(e);
    });
    document.addEventListener('visibilitychange', () => {
      if (!this.aberto || document.hidden) return;
      this.#manterAcesa();
      this.hora.sincronizar();
      this.#religar();
    });
    addEventListener('beforeunload', (e) => { if (this.aberto && !this.cena.ensaio && this.resta() > -600) e.preventDefault(); });
  }

  /** cena: { nome, fundo, visual, bpm, alvo, ano, utc, lugar, ensaio } */
  abrir(cena) {
    this.cena = cena;
    this.tocador = null;
    this.preparando = null;
    this.aberto = true;
    // O ensaio conta pelo relógio local, para um acerto de hora no meio não mexer nele.
    this.localFixo = cena.ensaio ? performance.now() + cena.ensaio * 1000 : null;
    this.cores = [...CORES.filter((c) => c !== cena.fundo), cena.fundo].slice(-7);
    this.el.hidden = false;
    this.el.classList.remove('em-festa', 'com-video');
    $('palco-video').hidden = true;
    $('site').inert = true;
    document.body.style.overflow = 'hidden';
    $('sair').focus({ preventScroll: true });
    this.avisar('');
    this.#manterAcesa();
    this.#acordar();
    this.ritmo = setInterval(() => this.#conferir(), 300);
    this.ultimaHora = performance.now();
    cancelAnimationFrame(this.quadro);
    const pintar = () => { if (this.aberto) { this.pintar(); this.quadro = requestAnimationFrame(pintar); } };
    pintar();
  }

  localAlvo() { return this.localFixo ?? this.hora.paraLocal(this.cena.alvo); }
  resta() { return (this.localAlvo() - performance.now()) / 1000; }

  /** O ensaio só começa a contar quando a música fica pronta. */
  recomecar() { if (this.cena.ensaio) this.localFixo = performance.now() + this.cena.ensaio * 1000; }

  tocar(tocador) {
    this.tocador = tocador;
    tocador.agendar(this.localAlvo());
  }

  avisar(texto) { if ($('palco-aviso').textContent !== texto) $('palco-aviso').textContent = texto; this.avisoFixo = texto; }

  lugarDoVideo() {
    this.el.classList.add('com-video');
    $('palco-video').hidden = false;
    return $('palco-video');
  }

  /** O vídeo não entrou a tempo: outra música assume a contagem. */
  trocar(nome, tocador) {
    this.preparando?.parar();
    this.preparando = null;
    this.cena.nome = nome;
    this.el.classList.remove('com-video');
    $('palco-video').hidden = true;
    this.avisar(`O vídeo não entrou a tempo. ${nome} solta o drop.`);
    setTimeout(() => { if (this.tocador === tocador) this.avisar(''); }, 4000);
    this.tocar(tocador);
  }

  fechar() {
    if (!this.aberto) return;
    this.aberto = false;
    clearInterval(this.ritmo);
    clearTimeout(this.sono);
    clearTimeout(this.zero);
    this.zero = null;
    this.preparando?.parar();
    this.tocador?.parar();
    this.tocador = this.preparando = null;
    this.trava?.release().catch(() => {});
    this.trava = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    this.el.hidden = true;
    $('site').inert = false;
    document.body.style.overflow = '';
    this.aoFechar?.();
  }

  #conferir() {
    if (!this.aberto) return;
    const r = this.resta();
    const agora = performance.now();
    // Janela coberta recebe poucos quadros por segundo. A virada não pode esperar o próximo.
    if (r > 0 && r < 1.3 && !this.zero) this.zero = setTimeout(() => { this.zero = null; if (this.aberto) this.pintar(); }, r * 1000 + 1);
    if (!this.cena.ensaio && r > 15 && (this.hora.dormiu() || agora - this.ultimaHora > (this.hora.margem === null ? 15e3 : 120e3))) {
      this.ultimaHora = agora;
      this.hora.sincronizar();
    }
    if (!this.tocador) return;
    const alvo = this.localAlvo();
    if ((r > 4 || r < -60) && Math.abs(alvo - this.tocador.localDrop) > 5) this.tocador.localDrop = alvo;
    if (this.tocador.player) {
      this.tocador.conferir();
      this.#aviso(this.tocador.aviso);
    } else if (this.som.ctx.state === 'running') {
      this.tocador.conferir();
      this.#aviso('');
    } else {
      this.#aviso('O aparelho pausou o som. Toque na tela para voltar.');
    }
  }

  #aviso(texto) { if (!this.avisoFixo && $('palco-aviso').textContent !== texto) $('palco-aviso').textContent = texto; }

  #religar() {
    if (!this.som.ctx || this.som.ctx.state === 'running') return;
    this.som.ligar().then((ok) => { if (ok && this.tocador && !this.tocador.player) this.tocador.agendar(this.localAlvo()); });
  }

  async #manterAcesa() {
    try { this.trava = await navigator.wakeLock?.request('screen'); } catch { /* sem suporte ou bateria fraca */ }
  }

  #acordar() {
    this.el.classList.remove('quieto');
    clearTimeout(this.sono);
    this.sono = setTimeout(() => { if ($('painel-ajuste').hidden) this.el.classList.add('quieto'); }, 5000);
  }

  #cheia() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else (this.el.requestFullscreen ?? this.el.webkitRequestFullscreen)?.call(this.el)?.catch?.(() => {});
  }

  #prenderFoco(e) {
    const f = [...this.el.querySelectorAll('button, iframe')].filter((b) => b.offsetParent);
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }

  #mostrarAjuste() {
    const a = this.som.ajuste;
    $('valor-ajuste').textContent = a === 0 ? 'Música sem ajuste' : `Música ${Math.abs(a)} ms ${a > 0 ? 'adiantada' : 'atrasada'}`;
  }

  pintar() {
    if (!this.tocador) this.recomecar();
    const r = this.resta();
    const { cena } = this;
    const nivel = this.tocador?.nivel() ?? { grave: 0, resto: 0 };
    this.grave = Math.max(nivel.grave, (this.grave ?? 0) * 0.86);
    this.#fundo(r);
    this.#numero(r);
    const rel = cena.ensaio ? 'Ensaio' : relogio(this.hora.agora(), cena.utc);
    if ($('palco-relogio').textContent !== rel) $('palco-relogio').textContent = rel;
  }

  /** Aparelho que não acompanha passa a desenhar menos coisas, e lembra disso na próxima vez. */
  #medirRitmo() {
    const agora = performance.now();
    const dt = agora - (this.quadroEm ?? agora);
    this.quadroEm = agora;
    if (dt <= 0 || dt > 250) return;
    this.lentos = Math.max(0, this.lentos + (dt > 26 ? 1 : -0.6));
    if (this.lentos < 24 || this.qualidade <= 0.3) return;
    this.lentos = 0;
    this.qualidade = Math.max(0.3, this.qualidade - 0.25);
    lembrar('qualidade', this.qualidade);
  }

  #numero(r) {
    const el = $('palco-numero');
    const { cena } = this;
    const f = falta(r * 1000);
    const festa = r <= 0;
    el.classList.toggle('festa', festa);
    el.classList.toggle('final', !festa && f.total <= 10);
    el.classList.toggle('dezena', f.total === 10);
    this.el.classList.toggle('em-festa', festa);
    const dois = (n) => String(n).padStart(2, '0');
    let texto;
    if (festa) texto = String(cena.ano);
    else if (f.total <= 60) texto = String(f.total);
    else if (f.total < 3600) texto = `${dois(f.m)}:${dois(f.s)}`;
    else texto = `${dois(f.h + f.dias * 24)}:${dois(f.m)}:${dois(f.s)}`;
    if (el.dataset.texto !== texto) document.title = festa ? `Feliz ${cena.ano}!` : `${texto} para ${cena.ano}`;
    escreverDigitos(el, texto);
    el.classList.toggle('minuto', !festa && f.total <= 60 && f.total > 10);
    let abre = 100;
    if (festa) abre = calmo.matches ? 110 : 84 + 56 * this.grave;
    else if (f.total <= 10) abre = calmo.matches ? 110 : 58 + 92 * solta(1 - (r - (f.total - 1)));
    el.style.setProperty('--abre', `${abre.toFixed(1)}%`);

    let legenda;
    if (festa) legenda = cena.ensaio ? 'Ensaio completo. À meia-noite é para valer!' : `Feliz ano novo, ${cena.lugar}!`;
    else if (f.total <= 7) legenda = ONDAS[7 - f.total];
    else if (this.tocador && r > this.tocador.antes + 1) legenda = `${cena.nome} entra às ${relogio(cena.alvo - this.tocador.antes * 1000, cena.utc)}`;
    else if (f.total <= 60) legenda = f.total <= 10 ? 'Prepare as sete ondas' : `segundos para ${cena.ano}, com ${cena.nome}`;
    else legenda = `para ${cena.ano}, com ${cena.nome}`;
    if ($('palco-legenda').textContent !== legenda) $('palco-legenda').textContent = legenda;
  }

  #fundo(r) {
    this.#medirRitmo();
    const { g, w, h } = prepararTela(this.tela, 1 + this.qualidade);
    const t = performance.now() / 1000;
    const { cena, cores, grave } = this;
    let topo = cena.fundo;
    const tocando = this.tocador && r < this.tocador.antes;
    const batida = (-r * cena.bpm) / 60;
    const c = contexto({
      g, w, h, t, r, cor: cena.fundo, q: this.qualidade,
      b: calmo.matches ? batida * 0.12 : batida,
      pulso: tocando && !calmo.matches ? Math.exp(-(((batida % 1) + 1) % 1) * 3.2) : 0,
      grave: calmo.matches ? 0 : grave,
      calma: calmo.matches ? 0.15 : 1,
      forca: r > 60 ? 0.2 : 0.2 + (0.8 * (60 - r)) / 48,
      abre: solta(-r / 0.5),
    });
    if (r > 7) {
      g.fillStyle = cena.fundo;
      g.fillRect(0, 0, w, h);
      // No último minuto a maré sobe. Pouco antes da primeira onda, o mar recua.
      const recuo = solta((12 - r) / 2);
      if (recuo < 1) {
        g.save();
        g.translate(0, h * 1.1 * recuo * recuo);
        desenharAntes(c, cena.visual);
        g.restore();
      }
      const mare = solta((67 - r) / 60) * (1 - recuo) - recuo * 0.75;
      const amp = Math.min(h * 0.05, 34) * (0.55 + Math.max(0, mare) * 0.9 + (calmo.matches ? 0 : grave * 0.7));
      faixas(g, w, h, { topo: h * (0.81 - 0.09 * mare) + amp, amp, comp: Math.max(220, w / 5), fase: calmo.matches ? 0 : t * 0.9, grossura: Math.max(20, h * 0.042), cores: [MAR, '#FFFFFF'] });
    } else if (r > 0) {
      // Sete segundos, sete ondas: uma cor cobre a tela a cada segundo.
      const n = Math.ceil(r);
      const k = 7 - n;
      const sobe = calmo.matches ? 1 : solta((n - r) / 0.6);
      const amp = Math.min(60, h * 0.07);
      g.fillStyle = k ? cores[k - 1] : cena.fundo;
      g.fillRect(0, 0, w, h);
      const y = (h + amp * 2) * (1 - sobe) - amp;
      const onda = { topo: y - amp, amp, comp: Math.max(260, w / 3), fase: t * 5 + k };
      faixas(g, w, h, { ...onda, grossura: h * 3, cores: [cores[k]] });
      if (sobe < 0.98) desenharNaCrista(c, cena.visual, { ...onda, cor: cores[(k + 1) % 7] });
      topo = sobe > 0.5 ? cores[k] : k ? cores[k - 1] : cena.fundo;
    } else {
      desenharFesta(c, cena.visual);
      desenharFogos(c);
      const clarao = Math.max(0, 1 + r / 0.45);
      if (clarao) { g.fillStyle = `rgba(255,255,255,${clarao})`; g.fillRect(0, 0, w, h); }
    }
    if (this.topoAtual !== topo) {
      this.topoAtual = topo;
      this.el.style.setProperty('--pf', topo);
      this.el.style.setProperty('--pt', tintaSobre(topo));
    }
  }
}
