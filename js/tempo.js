// Hora certa e cálculo da virada. Só contas: nada aqui toca no DOM.

export const HORA = 3600e3;

// Deslocamentos fixos de propósito. O Brasil não tem horário de verão desde 2019,
// mas aparelhos com tabela de fusos antiga ainda somam 1 hora em dezembro.
export const FUSOS = [
  { id: 'noronha', nome: 'Fernando de Noronha', curto: 'Noronha', utc: -2, onde: 'Noronha e ilhas oceânicas' },
  { id: 'brasilia', nome: 'Brasília', curto: 'Brasília', utc: -3, onde: 'DF, Sul, Sudeste, Nordeste, GO, TO, PA e AP' },
  { id: 'manaus', nome: 'Manaus', curto: 'Manaus', utc: -4, onde: 'AM, MT, MS, RO e RR' },
  { id: 'acre', nome: 'Rio Branco', curto: 'Rio Branco', utc: -5, onde: 'AC e oeste do AM' },
];

export const fusoPorId = (id) => FUSOS.find((f) => f.id === id) ?? FUSOS[1];

/** Virada que interessa agora. Nas primeiras 12 h do ano, ainda é a que acabou de passar. */
export function virada(agora, utc) {
  const ano = new Date(agora + utc * HORA).getUTCFullYear();
  const inicioDoAno = Date.UTC(ano, 0, 1) - utc * HORA;
  if (agora - inicioDoAno < 12 * HORA) return { alvo: inicioDoAno, ano, passou: true };
  return { alvo: Date.UTC(ano + 1, 0, 1) - utc * HORA, ano: ano + 1, passou: false };
}

const dois = (n) => String(n).padStart(2, '0');

export function relogio(ms, utc) {
  const d = new Date(ms + utc * HORA);
  return `${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}:${dois(d.getUTCSeconds())}`;
}

/** Quanto falta. Arredonda para cima: o zero só aparece no instante exato. */
export function falta(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return { total: s, dias: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}

/**
 * Cada amostra diz: "entre t0 e t1 (relógio local), o servidor marcou algo entre de e ate".
 * Logo o deslocamento está em [de - t1, ate - t0]. Cruzar as amostras estreita o intervalo.
 */
export function cruzar(amostras) {
  let lo = -Infinity;
  let hi = Infinity;
  let melhor = null;
  for (const a of amostras) {
    const l = a.de - a.t1;
    const h = a.ate - a.t0;
    if (!melhor || h - l < melhor[1] - melhor[0]) melhor = [l, h];
    lo = Math.max(lo, l);
    hi = Math.min(hi, h);
  }
  if (!melhor) return null;
  if (lo > hi) [lo, hi] = melhor; // servidores discordaram: fica a amostra mais estreita
  return { offset: (lo + hi) / 2, margem: (hi - lo) / 2 };
}

const FONTES = [
  {
    nome: 'Akamai',
    url: 'https://time.akamai.com/?ms',
    ler: (txt) => { const v = parseFloat(txt) * 1000; return [v, v + 1]; },
  },
  {
    nome: 'Cloudflare',
    url: 'https://cloudflare.com/cdn-cgi/trace',
    ler: (txt) => { const v = parseFloat(/^ts=([\d.]+)/m.exec(txt)?.[1]) * 1000; return [v, v % 1000 ? v + 1 : v + 1000]; },
  },
];

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

export async function medir(fonte, { vezes = 7, buscar = fetch, relogioLocal = () => performance.now(), esperar = dormir } = {}) {
  const amostras = [];
  for (let i = 0; i < vezes; i++) {
    const parcial = cruzar(amostras);
    if (parcial && parcial.margem > 120) {
      // Fonte em segundos inteiros: pergunta bem na troca do segundo, onde a resposta mais ensina.
      const resto = (relogioLocal() + parcial.offset) % 1000;
      await esperar((1000 - resto) % 1000);
    }
    const corte = new AbortController();
    const prazo = setTimeout(() => corte.abort(), 4000);
    try {
      const t0 = relogioLocal();
      const r = await buscar(fonte.url, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: corte.signal });
      const t1 = relogioLocal();
      if (!r.ok) throw new Error(String(r.status));
      const [de, ate] = fonte.ler(await r.text());
      if (Number.isFinite(de)) amostras.push({ t0, t1, de, ate });
    } catch {
      if (i >= 1 && !amostras.length) break;
    } finally {
      clearTimeout(prazo);
    }
  }
  return cruzar(amostras);
}

/** Relógio da página: hora de servidor quando há rede, hora do aparelho quando não há. */
export class HoraCerta {
  constructor() {
    this.base = Date.now() - performance.now();
    this.parede = this.base;
    this.margem = null;
    this.fonte = null;
    this.emCurso = null;
  }

  agora() { return performance.now() + this.base; }

  /** Instante do relógio performance.now() em que a hora certa será `epoch`. */
  paraLocal(epoch) { return epoch - this.base; }

  /** Diferença do relógio do aparelho para a hora certa, em ms. */
  get atrasoDoAparelho() { return this.agora() - Date.now(); }

  /** performance.now() pode congelar com o aparelho dormindo; aqui isso aparece. */
  dormiu() { return Math.abs(Date.now() - performance.now() - this.parede) > 250; }

  sincronizar() {
    this.emCurso ??= this.#sincronizar().finally(() => { this.emCurso = null; });
    return this.emCurso;
  }

  async #sincronizar() {
    const parede = Date.now() - performance.now();
    if (Math.abs(parede - this.parede) > 250) this.base += parede - this.parede;
    this.parede = parede;
    for (const fonte of FONTES) {
      const r = await medir(fonte);
      if (!r) continue;
      this.base = r.offset;
      this.margem = r.margem;
      this.fonte = fonte.nome;
      return true;
    }
    return false;
  }
}

export { FONTES };
