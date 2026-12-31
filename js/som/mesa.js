// Mesa de som: sintetizadores e mixagem em JavaScript puro, escrevendo direto em Float32Array.
// Roda dentro de um Worker no navegador e no Node durante os testes.

const TAU = Math.PI * 2;
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

function sorteio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Serra com polyBLEP, para os agudos não chiarem. */
function serra(ph, dt) {
  let v = 2 * ph - 1;
  if (ph < dt) { const x = ph / dt; v -= x + x - x * x - 1; }
  else if (ph > 1 - dt) { const x = (ph - 1) / dt; v -= x * x + x + x + 1; }
  return v;
}

const PASSO = 32; // amostras entre atualizações de filtro e envelope lento

export class Mesa {
  constructor(sr, segundos, semente = 7) {
    this.sr = sr;
    this.n = Math.ceil(sr * segundos);
    this.L = new Float32Array(this.n);
    this.R = new Float32Array(this.n);
    this.S = new Float32Array(this.n); // mandada de reverb
    this.duck = new Float32Array((this.n >> 6) + 2).fill(1);
    this.rnd = sorteio(semente);
    this.ruido = new Float32Array(1 << 17);
    for (let i = 0; i < this.ruido.length; i++) this.ruido[i] = this.rnd() * 2 - 1;
  }

  /** O volume do resto da música abaixa a cada bumbo e volta: é o que faz tudo "respirar". */
  bombear(tempos, fundo = 0.75, volta = 0.22) {
    const passo = 64 / this.sr;
    for (const t of tempos) {
      const i0 = Math.max(0, Math.floor(t / passo));
      const i1 = Math.min(this.duck.length, i0 + Math.ceil((volta * 1.6) / passo));
      for (let i = i0; i < i1; i++) {
        const x = Math.min(1, ((i - i0) * passo) / volta);
        const g = 1 - fundo * (1 - x) ** 1.8;
        if (g < this.duck[i]) this.duck[i] = g;
      }
    }
  }

  bumbo(t, { vel = 1, f1 = 47, f0 = 210, queda = 0.032, dur = 0.34, clique = 0.35, sujeira = 1.6 } = {}) {
    const { sr, L, R, ruido } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor(dur * 1.5 * sr));
    const norma = 1 / Math.tanh(sujeira);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      ph += (f1 + (f0 - f1) * Math.exp(-s / queda)) / sr;
      const env = s < dur * 0.35 ? 1 : Math.exp(-(s - dur * 0.35) / (dur * 0.28));
      let v = Math.tanh(Math.sin(TAU * ph) * sujeira * env) * norma;
      v += ruido[i & 131071] * clique * Math.exp(-s / 0.0022);
      if (n - i < 200) v *= (n - i) / 200;
      v *= vel;
      L[i0 + i] += v;
      R[i0 + i] += v;
    }
  }

  /** Ruído filtrado: chimbal, caixa, palma, ganzá. */
  sopro(t, { vel = 0.3, dur = 0.05, f = 8000, q = 0.7, modo = 'hp', pan = 0, manda = 0, ataque = 0.0005 } = {}) {
    const { sr, L, R, S, ruido } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor(dur * 6 * sr));
    const g = Math.tan(Math.PI * Math.min(0.45, f / sr));
    const k = 1 / q;
    const a1 = 1 / (1 + g * (g + k));
    let z1 = 0;
    let z2 = 0;
    const gl = vel * Math.min(1, 1 - pan);
    const gr = vel * Math.min(1, 1 + pan);
    let r = Math.floor(this.rnd() * 131072);
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      const x = ruido[r++ & 131071];
      const v3 = x - z2;
      const v1 = a1 * z1 + a1 * g * v3;
      const v2 = z2 + g * v1;
      z1 = 2 * v1 - z1;
      z2 = 2 * v2 - z2;
      const y = modo === 'hp' ? x - k * v1 - v2 : modo === 'bp' ? v1 * k : v2;
      const o = y * (s < ataque ? s / ataque : Math.exp(-(s - ataque) / dur));
      L[i0 + i] += o * gl;
      R[i0 + i] += o * gr;
      if (manda) S[i0 + i] += o * vel * manda;
    }
  }

  palma(t, { vel = 0.5, manda = 0.35, f = 1500 } = {}) {
    for (const [d, v] of [[0, 0.6], [0.011, 0.7], [0.022, 1]]) {
      this.sopro(t + d, { vel: vel * v, dur: d === 0.022 ? 0.075 : 0.008, f, q: 0.9, modo: 'bp', manda, pan: d * 12 - 0.12 });
    }
    this.sopro(t + 0.022, { vel: vel * 0.35, dur: 0.05, f: 5200, modo: 'hp', manda });
  }

  caixa(t, { vel = 0.6, tom = 190, dur = 0.09, manda = 0.22 } = {}) {
    this.tambor(t, { f: tom, sobe: 1.7, dur: 0.07, vel: vel * 0.75 });
    this.sopro(t, { vel: vel * 0.75, dur, f: 1900, q: 0.6, modo: 'hp', manda });
  }

  /** Pele afinada: conga, surdo, tamborim, tom. */
  tambor(t, { f = 180, sobe = 1.5, dur = 0.12, vel = 0.5, pan = 0, manda = 0.05, estalo = 0.15 } = {}) {
    const { sr, L, R, S, ruido } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor(dur * 6 * sr));
    const gl = vel * Math.min(1, 1 - pan);
    const gr = vel * Math.min(1, 1 + pan);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      ph += (f * (1 + (sobe - 1) * Math.exp(-s / 0.018))) / sr;
      let v = Math.sin(TAU * ph) * Math.exp(-s / dur) + ruido[(i + 777) & 131071] * estalo * Math.exp(-s / 0.004);
      if (i < 24) v *= i / 24;
      L[i0 + i] += v * gl;
      R[i0 + i] += v * gr;
      S[i0 + i] += v * vel * manda;
    }
  }

  agogo(t, { grave = false, vel = 0.14, pan = 0.3 } = {}) {
    const { sr, L, R, S } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor(0.42 * sr));
    const f = grave ? 660 : 990;
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      const v = (Math.sin(TAU * f * s) + 0.6 * Math.sin(TAU * f * 1.504 * s) + 0.35 * Math.sin(TAU * f * 2.71 * s)) * Math.exp(-s / 0.075) * vel;
      L[i0 + i] += v * (1 - pan);
      R[i0 + i] += v * (1 + pan);
      S[i0 + i] += v * 0.25;
    }
  }

  /**
   * Naipe de serras desafinadas, em estéreo. Serve de colchão, acorde, melodia e dedilhado.
   * corte/abre: filtro parte de corte + abre e assenta em corte com o decaimento `fecha`.
   */
  serras(t, dur, notas, {
    vel = 0.2, vozes = 5, desafina = 0.14, corte = 4000, corteFim = corte, abre = 0, fecha = 0.12, q = 0.8,
    a = 0.004, d = 0.1, s: sust = 0.8, r = 0.08, manda = 0.2, bombeia = 1, oitava = 0, desliza = 0, quadrada = false,
  } = {}) {
    const { sr, L, R, S, duck } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor((dur + r) * sr));
    if (n <= 0) return;
    const osc = [];
    for (const m of notas) {
      for (let v = 0; v < vozes; v++) {
        const x = vozes === 1 ? 0 : (v / (vozes - 1)) * 2 - 1;
        osc.push({ ph: this.rnd(), dt: hz(m + x * desafina) / sr, gl: 0.5 - x * 0.42, gr: 0.5 + x * 0.42 });
        if (oitava && v === (vozes >> 1)) osc.push({ ph: this.rnd(), dt: hz(m - 12) / sr, gl: oitava * 0.5, gr: oitava * 0.5 });
      }
    }
    const no = osc.length;
    const ph = new Float64Array(osc.map((o) => o.ph));
    const dt = new Float64Array(osc.map((o) => o.dt));
    const gl = new Float64Array(osc.map((o) => o.gl));
    const gr = new Float64Array(osc.map((o) => o.gr));
    const ganho = (vel * 1.5) / Math.sqrt(notas.length * vozes);
    const k = 1 / q;
    let l1 = 0; let l2 = 0; let r1 = 0; let r2 = 0;
    let g = 0; let a1 = 0; let env = 0; let envAlvo = 0; let dEnv = 0; let tom = 1;
    for (let i = 0; i < n; i++) {
      if (i % PASSO === 0) {
        const s = i / sr;
        const p = Math.min(1, s / dur);
        const f = corte * (corteFim / corte) ** p + abre * Math.exp(-s / fecha);
        g = Math.tan(Math.PI * Math.min(0.42, f / sr));
        a1 = 1 / (1 + g * (g + k));
        const s2 = (i + PASSO) / sr;
        envAlvo = s2 < a ? s2 / a : sust + (1 - sust) * Math.exp(-(s2 - a) / d);
        if (s2 > dur) envAlvo *= Math.max(0, 1 - (s2 - dur) / r) ** 2;
        dEnv = (envAlvo - env) / PASSO;
        if (desliza) tom = 2 ** ((-desliza * Math.exp(-s / 0.035)) / 12);
      }
      env += dEnv;
      let xl = 0;
      let xr = 0;
      for (let o = 0; o < no; o++) {
        const inc = dt[o] * tom;
        let pp = ph[o] + inc;
        if (pp >= 1) pp -= 1;
        ph[o] = pp;
        let v = serra(pp, inc);
        if (quadrada) { let p2 = pp + 0.5; if (p2 >= 1) p2 -= 1; v = (v - serra(p2, inc)) * 0.7; }
        xl += v * gl[o];
        xr += v * gr[o];
      }
      let v3 = xl - l2; let v1 = a1 * l1 + a1 * g * v3; let v2 = l2 + g * v1;
      l1 = 2 * v1 - l1; l2 = 2 * v2 - l2; xl = v2;
      v3 = xr - r2; v1 = a1 * r1 + a1 * g * v3; v2 = r2 + g * v1;
      r1 = 2 * v1 - r1; r2 = 2 * v2 - r2; xr = v2;
      const j = i0 + i;
      const e = env * ganho * (bombeia ? 1 - bombeia * (1 - duck[j >> 6]) : 1);
      L[j] += xl * e;
      R[j] += xr * e;
      S[j] += (xl + xr) * 0.5 * e * manda;
    }
  }

  /** Dedilhado curto com ecos em colcheia pontuada. */
  dedo(t, midi, { vel = 0.2, eco = 0, ecos = 3, corte = 900, abre = 5000, dur = 0.12, ...resto } = {}) {
    for (let e = 0; e <= (eco ? ecos : 0); e++) {
      const v = vel * 0.48 ** e;
      this.serras(t + e * eco, dur, [midi], { vozes: 3, desafina: 0.09, d: 0.09, s: 0.15, r: 0.12, manda: 0.45, ...resto, vel: v, corte, abre: abre * 0.75 ** e, fecha: 0.07 });
    }
  }

  /** Piano elétrico somando harmônicos. */
  piano(t, dur, notas, { vel = 0.3, brilho = 1, manda = 0.25, bombeia = 0.6 } = {}) {
    const { sr, L, R, S, duck } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor((dur + 0.18) * sr));
    const g = vel / Math.sqrt(notas.length);
    notas.forEach((m, idx) => {
      const pan = notas.length > 1 ? (idx / (notas.length - 1) - 0.5) * 0.6 : 0;
      for (let h = 1; h <= 7; h++) {
        const f = hz(m) * h * (1 + 0.0004 * h * h);
        if (f > sr * 0.42) break;
        const amp = (g * brilho ** (h - 1)) / h ** 1.15;
        const dec = Math.exp(-1 / (sr * (0.9 / (1 + h * 0.55))));
        const w = TAU * f / sr;
        const c = 2 * Math.cos(w);
        let y1 = 0;
        let y2 = -Math.sin(w);
        let e = amp;
        for (let i = 0; i < n; i++) {
          const y = c * y1 - y2;
          y2 = y1;
          y1 = y;
          e *= dec;
          const s = i / sr;
          let v = y * e;
          if (i < 60) v *= i / 60;
          if (s > dur) v *= Math.max(0, 1 - (s - dur) / 0.18);
          const j = i0 + i;
          v *= 1 - bombeia * (1 - duck[j >> 6]);
          L[j] += v * (1 - pan);
          R[j] += v * (1 + pan);
          S[j] += v * manda;
        }
      }
    });
  }

  /** Grave mono. tipo: 'sub', 'serra', 'reese' (serras brigando) ou 'boca' (filtro que abre e fecha). */
  grave(t, dur, midi, { vel = 0.5, tipo = 'serra', corte = 500, abre = 1400, fecha = 0.09, q = 1.2, desliza = 0, sub = 0.6, sujeira = 1.5, bombeia = 1, lfo = 0, cai = 0 } = {}) {
    const { sr, L, R, duck } = this;
    const i0 = Math.round(t * sr);
    const r = 0.03;
    const n = Math.min(this.n - i0, Math.floor((dur + r) * sr));
    const vozes = tipo === 'reese' ? [-0.22, 0, 0.19] : tipo === 'sub' ? [] : [-0.05, 0.05];
    const ph = vozes.map(() => this.rnd());
    const norma = 1 / Math.tanh(sujeira);
    const k = 1 / q;
    let ps = 0; let z1 = 0; let z2 = 0; let g = 0; let a1 = 0; let tom = 1;
    const base = hz(midi);
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      if (i % PASSO === 0) {
        if (desliza) tom = 2 ** ((desliza * Math.exp(-s / 0.028)) / 12);
        let f = corte + abre * Math.exp(-s / fecha);
        if (tipo === 'boca') f = corte + abre * Math.sin(Math.PI * Math.min(1, s / Math.max(0.05, dur))) ** 1.5;
        if (lfo) f *= 1 + 0.75 * Math.sin(TAU * lfo * (t + s));
        g = Math.tan(Math.PI * Math.min(0.42, f / sr));
        a1 = 1 / (1 + g * (g + k));
      }
      const f0 = (base * tom) / sr;
      let x = 0;
      for (let v = 0; v < vozes.length; v++) {
        const inc = f0 * 2 ** (vozes[v] / 12);
        ph[v] += inc;
        if (ph[v] >= 1) ph[v] -= 1;
        x += serra(ph[v], inc);
      }
      const v3 = x - z2; const v1 = a1 * z1 + a1 * g * v3; const v2 = z2 + g * v1;
      z1 = 2 * v1 - z1; z2 = 2 * v2 - z2;
      ps += f0;
      let y = v2 * 0.55 + Math.sin(TAU * ps) * (tipo === 'sub' ? 1 : sub);
      y = Math.tanh(y * sujeira) * norma;
      const e = Math.min(1, s / 0.004) * (s > dur ? Math.max(0, 1 - (s - dur) / r) : 1) * (cai ? Math.exp(-s / cai) : 1);
      const j = i0 + i;
      y *= e * vel * (1 - bombeia * (1 - duck[j >> 6]));
      L[j] += y;
      R[j] += y;
    }
  }

  /** Naipe de metais: serras com ataque de sopro e uma leve subida de afinação. */
  metais(t, dur, notas, { vel = 0.4, ...resto } = {}) {
    this.serras(t, dur, notas, { vozes: 3, desafina: 0.08, corte: 1500, abre: 5200, fecha: 0.2, a: 0.014, d: 0.16, s: 0.72, r: 0.06, q: 1, manda: 0.28, bombeia: 0.3, desliza: 0.7, ...resto, vel });
  }

  /** Sino de 808 afinado, a cara do phonk: duas quadradas brigando numa quinta torta. */
  sino(t, dur, midi, { vel = 0.3, pan = 0, manda = 0.18, sujeira = 2.4, bombeia = 0.3, longo = 0.2 } = {}) {
    const { sr, L, R, S, duck } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor((dur + 0.12) * sr));
    const d1 = hz(midi) / sr;
    const d2 = d1 * 1.4826;
    const g = Math.tan(Math.PI * Math.min(0.4, (hz(midi) * 2.6) / sr));
    const k = 1 / 0.8;
    const a1 = 1 / (1 + g * (g + k));
    const norma = 1 / Math.tanh(sujeira);
    let p1 = 0; let p2 = 0.3; let z1 = 0; let z2 = 0;
    const quad = (p, d) => { const q = p + 0.5; return (serra(p, d) - serra(q >= 1 ? q - 1 : q, d)) * 0.5; };
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      p1 += d1; if (p1 >= 1) p1 -= 1;
      p2 += d2; if (p2 >= 1) p2 -= 1;
      const x = quad(p1, d1) + quad(p2, d2) * 0.7;
      const v3 = x - z2; const v1 = a1 * z1 + a1 * g * v3; const v2 = z2 + g * v1;
      z1 = 2 * v1 - z1; z2 = 2 * v2 - z2;
      let e = 0.45 * Math.exp(-s / 0.02) + 0.55 * Math.exp(-s / longo);
      if (i < 30) e *= i / 30;
      if (s > dur) e *= Math.max(0, 1 - (s - dur) / 0.12);
      const j = i0 + i;
      const y = Math.tanh((v1 * k + v2 * 0.25) * sujeira * e) * norma * vel * (1 - bombeia * (1 - duck[j >> 6]));
      L[j] += y * (1 - pan);
      R[j] += y * (1 + pan);
      S[j] += y * manda;
    }
  }

  /** Triângulo do forró: abafado ou solto. */
  triangulo(t, { solto = false, vel = 0.09, pan = 0.35 } = {}) {
    const { sr, L, R, S } = this;
    const i0 = Math.round(t * sr);
    const cai = solto ? 0.13 : 0.018;
    const n = Math.min(this.n - i0, Math.floor(cai * 6 * sr));
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      const v = (Math.sin(TAU * 4150 * s) + 0.7 * Math.sin(TAU * 6730 * s) + 0.45 * Math.sin(TAU * 9480 * s)) * Math.exp(-s / cai) * vel * Math.min(1, i / 12);
      L[i0 + i] += v * (1 - pan);
      R[i0 + i] += v * (1 + pan);
      S[i0 + i] += v * 0.12;
    }
  }

  /** Apito de mestre de bateria: dois tons e a bolinha tremendo. */
  apito(t, dur = 0.3, { vel = 0.1, pan = -0.2 } = {}) {
    const { sr, L, R, S, ruido } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor(dur * sr));
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      ph += (2480 + 90 * Math.sin(TAU * 34 * s)) / sr;
      const treme = 0.62 + 0.38 * Math.sin(TAU * 34 * s + 1);
      const e = Math.min(1, s / 0.012) * Math.min(1, (dur - s) / 0.03) * treme * vel;
      const v = (Math.sin(TAU * ph) + 0.5 * Math.sin(TAU * ph * 1.063) + ruido[(i * 5) & 131071] * 0.12) * e;
      L[i0 + i] += v * (1 - pan);
      R[i0 + i] += v * (1 + pan);
      S[i0 + i] += v * 0.4;
    }
  }

  /** Coro gritando uma vogal: vozes desafinadas passando por três formantes que se movem. */
  coro(t, dur, midi, { vel = 0.2, de = [560, 1650, 2500], para = [420, 2050, 2700], vozes = 7, sobe = 3, manda = 0.4, bombeia = 0.2 } = {}) {
    const { sr, L, R, S, ruido, duck } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor((dur + 0.1) * sr));
    const osc = Array.from({ length: vozes }, (_, v) => ({
      ph: this.rnd(), dt: hz(midi + (v % 3 === 2 ? 12 : 0) + (this.rnd() - 0.5) * 0.7) / sr, atraso: this.rnd() * 0.02, pan: (v / (vozes - 1)) * 1.2 - 0.6, treme: 4.5 + this.rnd() * 2,
    }));
    const forma = [1, 0.7, 0.4];
    const zl = new Float64Array(6); const zr = new Float64Array(6);
    const g = [0, 0, 0]; const a1 = [0, 0, 0];
    const k = 1 / 7;
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      if (i % PASSO === 0) {
        const p = Math.min(1, s / dur);
        for (let f = 0; f < 3; f++) {
          g[f] = Math.tan((Math.PI * (de[f] + (para[f] - de[f]) * p)) / sr);
          a1[f] = 1 / (1 + g[f] * (g[f] + k));
        }
      }
      let xl = ruido[(i * 3) & 131071] * 0.1;
      let xr = ruido[(i * 3 + 999) & 131071] * 0.1;
      for (const o of osc) {
        const inc = o.dt * 2 ** ((-sobe * Math.exp(-s / 0.045) + 0.12 * Math.sin(TAU * o.treme * s)) / 12);
        o.ph += inc; if (o.ph >= 1) o.ph -= 1;
        if (s < o.atraso) continue;
        const v = serra(o.ph, inc);
        xl += v * (0.5 - o.pan * 0.5);
        xr += v * (0.5 + o.pan * 0.5);
      }
      let yl = 0; let yr = 0;
      for (let f = 0; f < 3; f++) {
        let v3 = xl - zl[f * 2 + 1]; let v1 = a1[f] * zl[f * 2] + a1[f] * g[f] * v3; let v2 = zl[f * 2 + 1] + g[f] * v1;
        zl[f * 2] = 2 * v1 - zl[f * 2]; zl[f * 2 + 1] = 2 * v2 - zl[f * 2 + 1];
        yl += v1 * k * forma[f];
        v3 = xr - zr[f * 2 + 1]; v1 = a1[f] * zr[f * 2] + a1[f] * g[f] * v3; v2 = zr[f * 2 + 1] + g[f] * v1;
        zr[f * 2] = 2 * v1 - zr[f * 2]; zr[f * 2 + 1] = 2 * v2 - zr[f * 2 + 1];
        yr += v1 * k * forma[f];
      }
      const j = i0 + i;
      const e = Math.min(1, s / 0.018) * (s > dur ? Math.max(0, 1 - (s - dur) / 0.1) ** 2 : 1) * vel * 2.2 * (1 - bombeia * (1 - duck[j >> 6]));
      L[j] += yl * e;
      R[j] += yr * e;
      S[j] += (yl + yr) * 0.5 * e * manda;
    }
  }

  /** Rolha de champanhe: um "pop" que sobe e um sopro de gás. */
  rolha(t, { vel = 0.8, gas = 0.35 } = {}) {
    const { sr, L, R, S } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor(0.11 * sr));
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      ph += (330 + 1500 * Math.min(1, s / 0.05) ** 1.6) / sr;
      const v = Math.sin(TAU * ph) * Math.exp(-s / 0.022) * Math.min(1, i / 20) * vel;
      L[i0 + i] += v;
      R[i0 + i] += v;
      S[i0 + i] += v * 0.3;
    }
    this.sopro(t, { vel: vel * 0.5, dur: 0.012, f: 1800, q: 0.8, modo: 'bp' });
    if (gas) this.sopro(t + 0.03, { vel: gas, dur: 0.22, f: 6800, modo: 'hp', manda: 0.3, ataque: 0.02 });
  }

  /** Borbulhas: pinguinhos agudos espalhados entre t0 e t1, cada vez mais juntos. */
  bolhas(t0, t1, { vel = 0.07, porSegundo = 14 } = {}) {
    const { sr, L, R, S } = this;
    for (let t = t0; t < t1;) {
      const x = (t - t0) / (t1 - t0);
      const f = 1100 + this.rnd() * 2600;
      const pan = this.rnd() * 1.4 - 0.7;
      const v = vel * (0.4 + this.rnd() * 0.6);
      const i0 = Math.round(t * sr);
      const n = Math.min(this.n - i0, Math.round(t1 * sr) - i0, Math.floor(0.05 * sr));
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const s = i / sr;
        ph += (f * (1 + 7 * s)) / sr;
        const y = Math.sin(TAU * ph) * Math.exp(-s / 0.011) * Math.min(1, i / 16) * v;
        L[i0 + i] += y * (1 - pan);
        R[i0 + i] += y * (1 + pan);
        S[i0 + i] += y * 0.4;
      }
      t += (0.4 + this.rnd() * 1.2) / (porSegundo * (0.4 + 1.6 * x));
    }
  }

  /** Subida de ruído e tom que termina exatamente em t1. */
  subida(t0, t1, { vel = 0.2, tom = 57, oitavas = 2 } = {}) {
    const { sr, L, R, S, ruido } = this;
    const i0 = Math.round(t0 * sr);
    const n = Math.min(this.n, Math.round(t1 * sr)) - i0;
    let z1 = 0; let z2 = 0; let g = 0; let a1 = 0; let ph = 0; let ph2 = 0; let inc = 0;
    const k = 1 / 1.6;
    for (let i = 0; i < n; i++) {
      const p = i / n;
      if (i % PASSO === 0) {
        g = Math.tan(Math.PI * Math.min(0.4, (350 * 30 ** p) / sr));
        a1 = 1 / (1 + g * (g + k));
        inc = hz(tom + oitavas * 12 * p * p) / sr;
      }
      const x = ruido[(i * 3 + 9) & 131071];
      const v3 = x - z2; const v1 = a1 * z1 + a1 * g * v3; const v2 = z2 + g * v1;
      z1 = 2 * v1 - z1; z2 = 2 * v2 - z2;
      ph += inc; if (ph >= 1) ph -= 1;
      ph2 += inc * 1.008; if (ph2 >= 1) ph2 -= 1;
      const e = vel * p * p;
      const a = v1 * k * e;
      const b = (serra(ph, inc) + serra(ph2, inc)) * 0.16 * e;
      const w = Math.sin(TAU * i / sr * (0.5 + p * 3)) * 0.35;
      L[i0 + i] += a * (1 + w) + b;
      R[i0 + i] += a * (1 - w) + b;
      S[i0 + i] += (a + b) * 0.35;
    }
  }

  /**
   * Sirene da subida: serras que escalam e são picotadas cada vez mais rápido, em 4, 2, 1 e meio passo.
   * O tom sobe devagar no começo e dispara no fim, que é o que dá a sensação de aperto.
   */
  sirene(t0, t1, { midi = 60, oitavas = 2, vel = 0.2, passo = 0.12, corte = 700, corteFim = 9500 } = {}) {
    const { sr, L, R, S } = this;
    const i0 = Math.round(t0 * sr);
    const n = Math.min(this.n, Math.round(t1 * sr)) - i0;
    const vozes = [-0.16, 0, 0.16, 12.07].map((d) => ({ ph: this.rnd(), d, pan: d === 12.07 ? 0 : d * 4 }));
    const k = 1 / 1.5;
    const liso = 1 - Math.exp(-1 / (0.0018 * sr));
    let l1 = 0; let l2 = 0; let r1 = 0; let r2 = 0; let g = 0; let a1 = 0; let porta = 0; let aberta = 1;
    for (let i = 0; i < n; i++) {
      const y = i / n;
      if (i % PASSO === 0) {
        g = Math.tan(Math.PI * Math.min(0.4, (corte * (corteFim / corte) ** y) / sr));
        a1 = 1 / (1 + g * (g + k));
        const cada = (y < 0.5 ? 4 : y < 0.75 ? 2 : y < 0.9 ? 1 : 0.5) * passo;
        aberta = ((i / sr) / cada) % 1 < 0.58 ? 1 : 0;
        for (const v of vozes) v.inc = hz(midi + v.d + oitavas * 12 * y ** 1.7) / sr;
      }
      porta += liso * (aberta - porta);
      let xl = 0; let xr = 0;
      for (const v of vozes) {
        v.ph += v.inc; if (v.ph >= 1) v.ph -= 1;
        const x = serra(v.ph, v.inc);
        xl += x * (0.5 - v.pan * 0.5);
        xr += x * (0.5 + v.pan * 0.5);
      }
      let v3 = xl - l2; let v1 = a1 * l1 + a1 * g * v3; let v2 = l2 + g * v1;
      l1 = 2 * v1 - l1; l2 = 2 * v2 - l2; xl = v2;
      v3 = xr - r2; v1 = a1 * r1 + a1 * g * v3; v2 = r2 + g * v1;
      r1 = 2 * v1 - r1; r2 = 2 * v2 - r2; xr = v2;
      const e = porta * vel * (0.25 + 0.75 * y);
      L[i0 + i] += xl * e;
      R[i0 + i] += xr * e;
      S[i0 + i] += (xl + xr) * 0.5 * e * 0.35;
    }
  }

  /** Pancada do drop: grave que despenca e nuvem de prato. */
  impacto(t, { vel = 0.6 } = {}) {
    const { sr, L, R } = this;
    const i0 = Math.round(t * sr);
    const n = Math.min(this.n - i0, Math.floor(2.4 * sr));
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      ph += (32 + 70 * Math.exp(-s / 0.25)) / sr;
      const v = Math.sin(TAU * ph) * Math.exp(-s / 0.55) * vel * 0.55 * Math.min(1, s / 0.002);
      L[i0 + i] += v;
      R[i0 + i] += v;
    }
    this.sopro(t, { vel: vel * 0.55, dur: 0.7, f: 5200, modo: 'hp', manda: 0.6, pan: -0.25 });
    this.sopro(t, { vel: vel * 0.5, dur: 0.9, f: 6400, modo: 'hp', manda: 0.6, pan: 0.25 });
    this.sopro(t, { vel: vel * 0.5, dur: 0.35, f: 700, modo: 'lp', manda: 0.9 });
  }

  /** Mar ao fundo: ruído grave que vai e vem, uma onda a cada ~5 s. */
  mar(t0, t1, { vel = 0.09 } = {}) {
    const { sr, L, R, ruido } = this;
    const i0 = Math.round(t0 * sr);
    const n = Math.min(this.n, Math.round(t1 * sr)) - i0;
    let a = 0; let b = 0;
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      const onda = 0.35 + 0.65 * (0.5 - 0.5 * Math.cos(TAU * s / 5.2)) ** 2;
      const c = 0.03 + 0.16 * onda;
      a += c * (ruido[i & 131071] - a);
      b += c * (ruido[(i + 40000) & 131071] - b);
      const e = vel * onda * Math.min(1, s / 1.5) * Math.min(1, (n - i) / sr / 3) * 2.2;
      L[i0 + i] += a * e;
      R[i0 + i] += b * e;
    }
  }

  /** Corta tudo entre t0 e t1. É o silêncio de prender o ar antes do drop. */
  silencio(t0, t1) {
    const { sr, L, R, S } = this;
    const i0 = Math.round(t0 * sr);
    const i1 = Math.round(t1 * sr);
    const rampa = Math.floor(0.012 * sr);
    for (let i = i0; i < i1; i++) {
      const g = Math.max(0, 1 - (i - i0) / rampa);
      L[i] *= g;
      R[i] *= g;
      S[i] *= g;
    }
  }

  /** Tira o grave aos poucos entre t0 e t1, para ele fazer falta. */
  afinar(t0, t1, f0 = 25, f1 = 320) {
    const { sr } = this;
    const i0 = Math.round(t0 * sr);
    const i1 = Math.round(t1 * sr);
    for (const X of [this.L, this.R]) {
      let z1 = 0; let z2 = 0; let g = 0; let a1 = 0;
      const k = 1.3;
      for (let i = i0; i < i1; i++) {
        if ((i - i0) % PASSO === 0) {
          g = Math.tan(Math.PI * (f0 * (f1 / f0) ** ((i - i0) / (i1 - i0))) / sr);
          a1 = 1 / (1 + g * (g + k));
        }
        const x = X[i];
        const v3 = x - z2; const v1 = a1 * z1 + a1 * g * v3; const v2 = z2 + g * v1;
        z1 = 2 * v1 - z1; z2 = 2 * v2 - z2;
        X[i] = x - k * v1 - v2;
      }
    }
  }

  reverb(molhado = 0.3, sala = 0.84) {
    const { sr, S, duck, n } = this;
    const esc = sr / 44100;
    [[this.L, 0], [this.R, 23]].forEach(([X, dif]) => {
      const pentes = [1422, 1277, 1116, 1557].map((c) => ({ b: new Float32Array(Math.round((c + dif) * esc)), i: 0, z: 0 }));
      const passa = [556, 225].map((c) => ({ b: new Float32Array(Math.round((c + dif) * esc)), i: 0 }));
      const pre = Math.round(0.018 * sr);
      for (let i = 0; i < n; i++) {
        const x = i >= pre ? S[i - pre] * 0.25 : 0;
        let y = 0;
        for (let p = 0; p < 4; p++) {
          const c = pentes[p];
          const v = c.b[c.i];
          c.z = v * 0.72 + c.z * 0.28;
          c.b[c.i] = x + c.z * sala;
          if (++c.i === c.b.length) c.i = 0;
          y += v;
        }
        for (let p = 0; p < 2; p++) {
          const c = passa[p];
          const v = c.b[c.i];
          c.b[c.i] = y + v * 0.5;
          y = v - y * 0.5;
          if (++c.i === c.b.length) c.i = 0;
        }
        X[i] += y * molhado * (0.35 + 0.65 * duck[i >> 6]);
      }
    });
  }

  /** Equalização final: tira lama em volta de 250 Hz e devolve brilho nos agudos. */
  clarear(ar = 1.15, lama = 0.32) {
    const { sr, n } = this;
    const k = (f) => 1 - Math.exp((-TAU * f) / sr);
    const k1 = k(130); const k2 = k(420); const k3 = k(3200); const k4 = k(9000);
    for (const X of [this.L, this.R]) {
      let a = 0; let b = 0; let c = 0; let d = 0;
      for (let i = 0; i < n; i++) {
        const x = X[i];
        a += k1 * (x - a);
        b += k2 * (x - b);
        c += k3 * (x - c);
        d += k4 * (x - d);
        X[i] = x - lama * (b - a) + ar * (x - c) + 0.5 * (x - d);
      }
    }
  }

  /** Rampa de volume linear entre t0 e t1. */
  crescer(t0, t1, g1) {
    const i0 = Math.round(t0 * this.sr);
    const i1 = Math.min(this.n, Math.round(t1 * this.sr));
    for (let i = i0; i < i1; i++) {
      const g = 1 + ((g1 - 1) * (i - i0)) / (i1 - i0);
      this.L[i] *= g;
      this.R[i] *= g;
      this.S[i] *= g;
    }
  }

  /** Volume final: a subida fica um pouco abaixo do drop e o topo satura com maciez. */
  master({ drop, antes = 0.64, forca = 1.02 }) {
    const { L, R, n, sr } = this;
    const iDrop = Math.round(drop * sr);
    let pico = 0;
    const passo = 7;
    let soma = 0;
    let conta = 0;
    for (let i = iDrop; i < n; i += passo) { soma += L[i] * L[i] + R[i] * R[i]; conta += 2; }
    const g = (0.3 * forca) / Math.max(1e-6, Math.sqrt(soma / conta));
    for (let i = 0; i < n; i++) {
      const x = g * (i < iDrop ? antes : 1);
      L[i] = Math.tanh(L[i] * x);
      R[i] = Math.tanh(R[i] * x);
      const a = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      if (a > pico) pico = a;
    }
    const norma = 0.95 / Math.max(0.5, pico);
    const some = Math.min(n, Math.floor(0.02 * sr));
    for (let i = 0; i < n; i++) {
      const f = i < some ? i / some : 1;
      L[i] *= norma * f;
      R[i] *= norma * f;
    }
  }
}
