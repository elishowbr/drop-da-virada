import { Mesa } from './mesa.js';
import { compasso, dropDe, fimDe, musicaPorId } from '../musicas.js';
import { QUATRO, casa, funk, quebrada } from './baterias.js';
import { SEGUNDA_MARE } from './segunda-mare.js';

// Cada partitura diz os acordes (um por compasso, em loop), os baixos, o tema de 4 compassos
// [passo, nota, duração] e o que acontece em cada compasso da festa.
const PARTITURAS = {
  'sete-ondas': {
    acordes: [[62, 65, 69, 74], [58, 62, 65, 70], [60, 65, 69, 72], [60, 64, 67, 72]],
    graves: [38, 34, 41, 36],
    tema: [
      [[0, 81, 3], [3, 81, 3], [6, 79, 2], [8, 77, 4], [12, 79, 4]],
      [[0, 77, 3], [3, 77, 3], [6, 74, 2], [8, 77, 8]],
      [[0, 81, 3], [3, 84, 3], [6, 81, 2], [8, 79, 4], [12, 77, 4]],
      [[0, 79, 3], [3, 79, 3], [6, 76, 2], [8, 79, 8]],
    ],
    bumboFesta: () => QUATRO, pausa: 2, duck: [0.8, 0.26],
    festa(c, b) {
      const { m, t, p } = c;
      casa(c, b);
      for (const s of [0, 3, 6, 8, 11, 14]) {
        const d = (s === 6 || s === 14 ? 1.8 : 2.7) * p;
        m.serras(t(b, s), d, c.acorde(b), { vel: 0.42, vozes: 7, desafina: 0.2, corte: 5200, abre: 5000, fecha: 0.1, oitava: 0.7, s: 0.75, manda: 0.28 });
        m.grave(t(b, s), d, c.grave(b), { vel: 0.42, corte: 420, abre: 900 });
      }
      if (c.f(b) >= 8) c.tocar(b, (n, d, q) => m.serras(q, d * 0.92, [n], { vel: 0.3, vozes: 5, desafina: 0.12, corte: 7000, manda: 0.4, oitava: 0.5, desliza: 1, bombeia: 0.6 }));
      else c.tocar(b, (n, d, q) => m.dedo(q, n, { vel: 0.2, eco: 3 * p, corte: 2500 }));
      if (c.f(b) >= 16) for (let s = 0; s < 16; s += 2) m.dedo(t(b, s), c.acorde(b)[(s / 2) % 4] + 12, { vel: 0.1, corte: 2000 });
    },
  },

  'folha-de-louro': {
    acordes: [[55, 58, 62, 67], [55, 58, 62, 67], [55, 58, 63, 67], [53, 57, 60, 65]],
    graves: [31, 31, 27, 29],
    tema: [
      [[0, 74, 3], [6, 74, 2], [10, 77, 2], [12, 74, 4]],
      [[0, 72, 3], [6, 70, 2], [10, 72, 2], [12, 67, 4]],
      [[0, 70, 3], [6, 70, 2], [10, 74, 2], [12, 70, 4]],
      [[0, 69, 3], [6, 72, 2], [10, 69, 2], [12, 65, 4]],
    ],
    bumboFesta: () => QUATRO, pausa: 2, duck: [0.85, 0.2],
    festa(c, b) {
      const { m, t, p } = c;
      casa(c, b);
      const r = c.grave(b) + 12;
      const linha = b % 2
        ? [[0, 0, 2, 12], [3, 0, 2, 0], [6, 12, 1, 0], [7, 0, 2, 0], [10, 3, 2, 0], [12, 0, 1, 12], [14, -2, 2, 0]]
        : [[0, 0, 3, 12], [4, 0, 1, 0], [6, 0, 2, 7], [9, 0, 1, 0], [10, 12, 2, 0], [13, 0, 3, -5]];
      for (const [s, i, d, g] of linha) m.grave(t(b, s), d * p * 0.92, r + i, { vel: 0.62, tipo: 'boca', corte: 160, abre: 2600, q: 3.2, desliza: g, sub: 0.75, sujeira: 2.4 });
      if (c.f(b) >= 8) c.tocar(b, (n, d, q) => m.serras(q, d * 0.7, [n], { vel: 0.38, vozes: 3, desafina: 0.06, corte: 1500, abre: 3000, q: 3.5, quadrada: true, manda: 0.5, desliza: 2, bombeia: 0.5 }));
      if (c.f(b) >= 16) for (const s of [2, 6, 10, 14]) m.serras(t(b, s), p * 1.4, c.acorde(b), { vel: 0.2, vozes: 5, corte: 3200, abre: 2500, manda: 0.4 });
      for (let s = 0; s < 16; s++) m.sopro(t(b, s), { vel: s % 4 === 2 ? 0.12 : 0.055, dur: 0.022, f: 6500, modo: 'bp', pan: 0.35 });
    },
  },

  lentilha: {
    acordes: [[57, 60, 64, 69], [57, 60, 64, 69], [58, 62, 65, 70], [57, 60, 64, 69]],
    graves: [33, 33, 34, 33],
    tema: [
      [[0, 76, 2], [3, 76, 2], [6, 77, 2], [8, 76, 2], [11, 74, 2], [14, 72, 2]],
      [[0, 74, 2], [3, 74, 2], [6, 76, 2], [8, 74, 2], [11, 72, 2], [14, 69, 2]],
      [[0, 77, 2], [3, 77, 2], [6, 79, 2], [8, 77, 2], [11, 76, 2], [14, 74, 2]],
      [[0, 76, 2], [3, 72, 2], [6, 69, 2], [8, 76, 2], [10, 77, 1], [11, 76, 2], [14, 72, 2]],
    ],
    bumboVerso: (b) => (b % 2 ? [0, 8, 10] : [0, 8]),
    bumboFesta: (b) => (b % 4 === 3 ? [0, 7, 8, 10] : [0, 8, 10]), pausa: 2, duck: [0.6, 0.14],
    batida: funk,
    festa(c, b) {
      const { m, t, p } = c;
      funk(c, b, 1);
      for (const [s, d] of [[0, 5], [6, 2], [8, 2], [10, 5]]) m.grave(t(b, s), d * p * 0.9, c.grave(b), { vel: 0.6, tipo: 'sub', sujeira: 2.6, desliza: s === 0 ? 7 : 0, bombeia: 0.5 });
      const alto = c.f(b) >= 16 ? 0.5 : 0.42;
      c.tocar(b, (n, d, q) => {
        m.serras(q, d * 0.55, [n], { vel: alto, vozes: 3, desafina: 0.07, corte: 2200, abre: 4500, fecha: 0.05, q: 2.2, quadrada: true, manda: 0.22, bombeia: 0.3 });
        if (c.f(b) >= 8) m.serras(q, d * 0.5, [n - 12], { vel: 0.34, vozes: 5, desafina: 0.2, corte: 3000, abre: 3000, manda: 0.15, bombeia: 0.3 });
      });
      if (c.f(b) >= 8) [[0, 0], [3, 1], [6, 0], [10, 1], [12, 0]].forEach(([s, g]) => m.agogo(t(b, s), { grave: !g, vel: 0.12 }));
    },
  },

  'rosa-no-mar': {
    acordes: [[65, 69, 72, 76], [62, 67, 71, 74], [64, 67, 71, 74], [64, 69, 72, 76]],
    graves: [41, 43, 40, 45],
    tema: [
      [[0, 84, 4], [4, 83, 2], [6, 79, 4], [12, 76, 4]],
      [[0, 83, 4], [4, 81, 2], [6, 79, 4], [12, 74, 4]],
      [[0, 79, 4], [4, 81, 2], [6, 83, 4], [12, 79, 4]],
      [[0, 81, 6], [6, 84, 2], [8, 88, 8]],
    ],
    bumboFesta: () => QUATRO, pausa: 2, duck: [0.7, 0.2],
    festa(c, b) {
      const { m, t, p } = c;
      casa(c, b);
      for (const s of b % 2 ? [0, 3, 6, 10, 13] : [0, 3, 6, 9, 12, 14]) {
        m.piano(t(b, s), 2.2 * p, [...c.acorde(b), c.acorde(b)[0] - 12], { vel: 0.62, brilho: 1.12 });
      }
      for (const [s, i] of [[2, 0], [6, 0], [7, 12], [10, 0], [14, 0], [15, 7]]) m.grave(t(b, s), 1.5 * p, c.grave(b) - 12 + i, { vel: 0.52, corte: 500, abre: 1500, sub: 0.7 });
      if (c.f(b) >= 8) c.tocar(b, (n, d, q) => m.serras(q, d * 0.95, [n], { vel: 0.24, vozes: 5, desafina: 0.13, corte: 5500, manda: 0.5, a: 0.015, bombeia: 0.5 }));
      if (c.f(b) >= 16) m.serras(t(b), 15.5 * p, c.acorde(b), { vel: 0.2, vozes: 5, corte: 2600, a: 0.05, manda: 0.4 });
      for (let s = 0; s < 16; s++) m.sopro(t(b, s), { vel: [0.13, 0.05, 0.08, 0.12][s % 4], dur: 0.02, f: 9000, pan: -0.3 });
    },
  },

  roma: {
    acordes: [[59, 64, 67, 71], [59, 64, 67, 71], [60, 64, 67, 72], [60, 64, 67, 72], [59, 62, 67, 71], [59, 62, 67, 71], [57, 62, 66, 69], [57, 62, 66, 69]],
    graves: [28, 28, 24, 24, 31, 31, 26, 26],
    tema: [
      [[0, 76, 6], [6, 79, 6], [12, 78, 4]],
      [[0, 76, 4], [4, 74, 4], [8, 71, 8]],
      [[0, 76, 6], [6, 79, 6], [12, 83, 4]],
      [[0, 81, 8], [8, 79, 4], [12, 76, 4]],
      [[0, 79, 6], [6, 81, 6], [12, 83, 4]],
      [[0, 81, 4], [4, 79, 4], [8, 74, 8]],
      [[0, 78, 6], [6, 81, 6], [12, 78, 4]],
      [[0, 76, 4], [4, 78, 4], [8, 74, 8]],
    ],
    bumboVerso: () => [0, 10],
    bumboFesta: (b) => (b % 4 === 3 ? [0, 7, 10] : [0, 10]), pausa: 2, duck: [0.6, 0.12],
    batida: quebrada,
    festa(c, b) {
      const { m, t, p } = c;
      quebrada(c, b, 1);
      const r = c.grave(b) + 12;
      const linha = b % 2 ? [[0, 0, 3], [3, 0, 3], [6, 12, 2], [8, 0, 4], [12, 3, 2], [14, -2, 2]] : [[0, 0, 6], [6, 0, 4], [10, 0, 6]];
      for (const [s, i, d] of linha) m.grave(t(b, s), d * p * 0.96, r + i, { vel: 0.58, tipo: 'reese', corte: 700, abre: 900, fecha: 0.2, q: 1.8, sub: 0.9, sujeira: 2.2, lfo: 1 / (p * (b % 4 < 2 ? 6 : 3)) });
      if (c.f(b) >= 8) c.tocar(b, (n, d, q) => m.serras(q, d * 0.95, [n], { vel: 0.3, vozes: 5, desafina: 0.14, corte: 5200, manda: 0.5, oitava: 0.5, bombeia: 0.4 }));
      if (c.f(b) >= 16) for (const s of [0, 6, 12]) m.piano(t(b, s), 3 * p, c.acorde(b), { vel: 0.4, manda: 0.4 });
      if (c.f(b) >= 24) for (const s of [0, 2, 5, 7, 9, 11, 12, 14]) m.tambor(t(b, s), { f: 620, sobe: 1.2, dur: 0.03, vel: 0.16, pan: 0.4 });
    },
  },

  'doze-uvas': {
    acordes: [[61, 66, 69, 73], [62, 66, 69, 74], [61, 64, 69, 73], [59, 64, 68, 71]],
    graves: [42, 38, 45, 40],
    tema: [
      [[0, 78, 6], [6, 80, 2], [8, 81, 6], [14, 80, 2]],
      [[0, 78, 6], [6, 76, 2], [8, 74, 8]],
      [[0, 76, 6], [6, 78, 2], [8, 81, 6], [14, 83, 2]],
      [[0, 80, 10], [10, 76, 6]],
    ],
    bumboFesta: () => QUATRO, pausa: 2, duck: [0.8, 0.2],
    festa(c, b) {
      const { m, t, p } = c;
      casa(c, b);
      for (let s = 0; s < 16; s++) if (s % 4) m.grave(t(b, s), p * 0.85, c.grave(b) - 12 + (s % 4 === 3 ? 12 : 0), { vel: 0.5, corte: 380, abre: 1500, fecha: 0.05, bombeia: 0.5 });
      c.tocar(b, (n, d, q) => m.serras(q, d * 0.96, [n], { vel: 0.4, vozes: 7, desafina: 0.18, corte: 7500, manda: 0.5, oitava: 0.6, bombeia: 0.55 }));
      const ac = c.acorde(b);
      for (let s = 0; s < 16; s++) m.dedo(t(b, s), ac[[0, 2, 1, 3][s % 4]] + (s % 8 > 4 ? 12 : 0), { vel: c.f(b) >= 8 ? 0.17 : 0.11, corte: 1800, abre: 4200, bombeia: 0.8 });
      if (c.f(b) >= 16) m.serras(t(b), 15.6 * p, ac, { vel: 0.26, vozes: 7, desafina: 0.2, corte: 3800, manda: 0.4 });
    },
  },

  'roupa-branca': {
    acordes: [[62, 65, 69, 74], [60, 64, 67, 72], [58, 62, 65, 70], [57, 61, 64, 69]],
    graves: [38, 36, 34, 33],
    tema: [
      [[0, 74, 3], [3, 74, 3], [6, 77, 2], [8, 76, 4], [12, 74, 4]],
      [[0, 72, 3], [3, 72, 3], [6, 76, 2], [8, 74, 4], [12, 72, 4]],
      [[0, 70, 3], [3, 70, 3], [6, 74, 2], [8, 72, 4], [12, 70, 4]],
      [[0, 69, 4], [4, 73, 4], [8, 76, 4], [12, 81, 4]],
    ],
    bumboFesta: () => QUATRO, pausa: 2, duck: [0.92, 0.2],
    bumboSom: { f1: 52, f0: 300, dur: 0.3, sujeira: 5, clique: 0.5, queda: 0.028 },
    festa(c, b) {
      const { m, t, p } = c;
      casa(c, b);
      for (const s of [2, 6, 10, 14]) m.grave(t(b, s), p * 1.9, c.grave(b), { vel: 0.62, corte: 600, abre: 1400, q: 1.6, sujeira: 3, sub: 0.8, bombeia: 0.4 });
      c.tocar(b, (n, d, q) => m.serras(q, d * 0.9, c.f(b) >= 16 ? [n, n + 12] : [n], { vel: 0.44, vozes: 7, desafina: 0.22, corte: 8000, manda: 0.35, oitava: 0.7, desliza: 1.5, bombeia: 0.6 }));
      if (c.f(b) >= 8) m.serras(t(b), 15.6 * p, c.acorde(b), { vel: 0.3, vozes: 7, desafina: 0.2, corte: 3400, manda: 0.3 });
      if (c.f(b) % 8 === 7) for (let s = 8; s < 16; s++) c.bumboExtra(b, s);
    },
  },

  ...SEGUNDA_MARE,
};

/** Último quarto da subida: caixa acelerando, ruído subindo e o tema gaguejando. */
function acelerar(c) {
  const { m, B, t } = c;
  const a = B / 4;
  const t0 = t(a * 3);
  const fim = t(B);
  m.sopro(t0, { vel: 0.3, dur: 0.6, f: 6000, manda: 0.6 });
  m.subida(t0, fim, { vel: 0.5, tom: c.grave(0) + 24, oitavas: 2 });
  for (let b = a * 3; b < B; b++) {
    const y = (b - a * 3) / a;
    const salto = y < 0.5 ? 4 : y < 0.75 ? 2 : 1;
    for (let s = 0; s < 16; s += b === B - 1 && s >= 8 ? 0.5 : salto) {
      const v = 0.2 + 0.45 * ((b - a * 3) * 16 + s) / (a * 16);
      m.caixa(t(b, s), { vel: v, tom: 180 + 140 * y, dur: 0.05, manda: 0.3 });
    }
    if (y >= 0.5) {
      const n = c.acorde(b)[3];
      for (let s = 0; s < 16; s += y < 0.75 ? 2 : 1) m.dedo(t(b, s), n + (y >= 0.75 ? 12 : 0), { vel: 0.12 + 0.12 * y, corte: 2000 + 3000 * y, abre: 5000 });
    }
  }
  m.afinar(t(B - a / 2), fim, 30, 300);
  m.crescer(t0, fim, 1.6);
}

/**
 * Último quarto com mais aperto: caixa e bumbo dobram até virar rufo, a sirene escala picotada,
 * a galera grita nos tempos e o grave some inteiro antes do silêncio. forca vai de 0 a 1.
 */
function apertar(c, forca) {
  const { m, B, t, p } = c;
  const a = B / 4;
  const t0 = t(a * 3);
  const fim = t(B);
  const meio = t(B - a / 2);
  m.sopro(t0, { vel: 0.3, dur: 0.6, f: 6000, manda: 0.6 });
  m.sopro(meio, { vel: 0.34, dur: 0.5, f: 6600, manda: 0.6 });
  m.subida(t0, fim, { vel: 0.5, tom: c.grave(0) + 24, oitavas: 2 });
  m.subida(meio, fim, { vel: 0.3 * forca, tom: c.grave(0) + 36, oitavas: 2 });
  m.sirene(t0, fim, { midi: c.grave(0) + 24, oitavas: 2, vel: 0.2 + 0.16 * forca, passo: p });
  for (let b = a * 3; b < B; b++) {
    const y = (b - a * 3) / a;
    const ultimo = b === B - 1;
    const salto = y < 0.5 ? 4 : y < 0.75 ? 2 : 1;
    for (let s = 0; s < 16; s += ultimo ? 0.5 : salto) {
      const z = ((b - a * 3) * 16 + s) / (a * 16);
      const forte = s % 4 === 0 ? 1 : 0.8;
      m.caixa(t(b, s), { vel: (0.2 + 0.5 * z) * forte, tom: 175 * 2 ** (1.25 * z), dur: 0.05, manda: 0.3 });
    }
    // O bumbo dobra junto e vai ficando fino: some do peito antes de sumir do ouvido.
    for (let s = 0; s < 16; s += y < 0.5 ? 4 : y < 0.75 ? 2 : 1) m.bumbo(t(b, s), { vel: 0.42 * forca * (1 - 0.35 * y), f1: 50 + 60 * y, dur: 0.12, clique: 0.5, sujeira: 2.4 });
    const n = c.acorde(b)[3];
    if (y >= 0.5) for (let s = 0; s < 16; s += y < 0.75 ? 2 : 1) m.dedo(t(b, s), n + (y >= 0.75 ? 12 : 0) + (ultimo && s >= 8 ? 5 : 0), { vel: 0.12 + 0.12 * y, corte: 2000 + 3000 * y, abre: 5000 });
    if (y >= 0.5) for (const s of ultimo ? [0, 4, 8, 12] : [4, 12]) m.coro(t(b, s), p * 1.6, c.acorde(b)[0] + 12, { vel: 0.12 + 0.2 * y * forca });
  }
  m.afinar(meio, fim, 30, 300 + 420 * forca);
  m.crescer(t0, fim, 1.6);
}

function subir(c, part) {
  const { m, B, t, p, bar } = c;
  const a = B / 4; // quatro atos
  m.mar(0, a * 1.5 * bar);
  m.subida(0, t(a), { vel: 0.05, tom: 45, oitavas: 1 });
  for (let b = 0; b < B; b++) {
    const x = b / B;
    m.serras(t(b), bar * 0.99, c.acorde(b), { vel: 0.17 + 0.12 * x, vozes: 5, desafina: 0.16, corte: 380 * 13 ** x, corteFim: 380 * 13 ** ((b + 1) / B), a: b % 2 ? 0.02 : 0.05, s: 1, r: 0.16, manda: 0.45, bombeia: 0.5 });
    part.verso?.(c, b, x);
    if (b >= a / 2 && b < B - a / 2) c.tocar(b, (n, d, q) => m.dedo(q, n - (b < a ? 12 : 0), { vel: 0.17 + 0.08 * x, eco: 3 * p, corte: 700 + 1800 * x, abre: 2200 + 4000 * x }));
    if (b >= a && b < a * 3) {
      const forca = b < a * 2 ? 0.55 : 0.8;
      if (part.batida) part.batida(c, b, forca * 0.8);
      else {
        for (const s of [2, 6, 10, 14]) m.sopro(t(b, s), { vel: 0.14 * forca, dur: 0.05, f: 8500 });
        if (b >= a * 2) for (const s of [4, 12]) m.palma(t(b, s), { vel: 0.4 });
      }
      if (part.graveVerso) part.graveVerso(c, b, forca);
      else for (const s of [0, 3, 6, 10, 12]) m.grave(t(b, s), 1.8 * p, c.grave(b), { vel: 0.28 * forca + 0.08, corte: 260, abre: 500 });
    }
  }
  if (part.aperto) apertar(c, part.aperto);
  else acelerar(c);
  const fim = t(B);
  m.silencio(fim - part.pausa * 4 * p, fim);
  part.pausaCom?.(c, fim);
}

function festejar(c, part) {
  const { m, B, D, t, p } = c;
  m.impacto(t(B), { vel: part.impacto ?? 0.7 });
  for (let k = 8; k < D; k += 8) m.sopro(t(B + k), { vel: 0.4, dur: 0.6, f: 5600, manda: 0.6, pan: k % 16 ? 0.2 : -0.2 });
  for (let b = B; b < B + D; b++) {
    part.festa(c, b);
    if ((b - B) % 8 === 7) for (const [s, f] of [[8, 260], [10, 220], [12, 185], [13, 185], [14, 150], [15, 130]]) m.tambor(t(b, s), { f, dur: 0.12, vel: 0.5, pan: (f - 200) / 200, manda: 0.2 });
  }
  m.subida(t(B + D - 4), t(B + D), { vel: 0.22, tom: c.grave(0) + 24, oitavas: 1 });
  m.subida(t(B + D / 2 - 2), t(B + D / 2), { vel: 0.16, tom: c.grave(0) + 24, oitavas: 1 });
}

/** Devolve a faixa inteira: { esquerda, direita, drop, fim }, com drop e fim em segundos. */
export function compor(id, sr = 44100) {
  const musica = musicaPorId(id);
  const part = PARTITURAS[id];
  if (!musica || !part) throw new Error(`Música desconhecida: ${id}`);
  const bar = compasso(musica);
  const p = bar / 16;
  const B = musica.subida;
  const D = musica.festa;
  const m = new Mesa(sr, fimDe(musica), id.length * 101);
  const t = (b, s = 0) => (b * 16 + s) * p;
  const de = (lista, b) => lista[b % lista.length];
  const bumbos = [];
  const c = {
    m, t, p, bar, B, D,
    f: (b) => b - B,
    acorde: (b) => de(part.acordes, b),
    grave: (b) => de(part.graves, b),
    tocar: (b, fn) => de(part.tema, b).forEach(([s, n, d]) => fn(n, d * p, t(b, s))),
    bumboExtra: (b, s) => { if (s % 4) m.bumbo(t(b, s), { ...part.bumboSom, vel: 0.5, dur: 0.1 }); },
  };
  const verso = part.bumboVerso ?? (() => QUATRO);
  for (let b = B / 4; b < (B * 3) / 4; b++) for (const s of verso(b)) bumbos.push([t(b, s), 0.5]);
  for (let b = B; b < B + D; b++) for (const s of part.bumboFesta(b)) bumbos.push([t(b, s), 1]);
  m.bombear(bumbos.map(([q]) => q), ...part.duck);

  subir(c, part);
  festejar(c, part);
  for (const [q, v] of bumbos) m.bumbo(q, { ...part.bumboSom, vel: v * 0.92 });
  m.reverb(0.42);
  m.clarear();
  m.master({ drop: dropDe(musica), ...part.master });
  return { esquerda: m.L, direita: m.R, drop: dropDe(musica), fim: fimDe(musica) };
}
