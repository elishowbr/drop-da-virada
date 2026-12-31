// Segunda maré: mais sete partituras, cada uma num ritmo que a primeira não tinha.
// O formato é o mesmo de compor.js: acordes e graves por compasso, tema em [passo, nota, duração].
import { QUATRO, afro, casa, frevo, funk, piseiro, psy, sambaReggae } from './baterias.js';

export const SEGUNDA_MARE = {
  'fita-do-bonfim': {
    acordes: [[55, 59, 62, 67], [54, 57, 62, 66], [55, 59, 64, 67], [55, 60, 64, 67]],
    graves: [31, 38, 28, 36],
    tema: [
      [[0, 83, 3], [3, 83, 3], [6, 81, 2], [8, 79, 4], [12, 74, 4]],
      [[0, 78, 3], [3, 81, 3], [6, 79, 2], [8, 78, 6]],
      [[0, 79, 3], [3, 79, 3], [6, 83, 2], [8, 86, 4], [12, 83, 4]],
      [[0, 84, 3], [3, 83, 3], [6, 81, 2], [8, 79, 3], [11, 81, 2], [14, 83, 2]],
    ],
    bumboVerso: () => [0, 8],
    bumboFesta: () => QUATRO, pausa: 2, aperto: 0.6, duck: [0.55, 0.18],
    batida: sambaReggae,
    festa(c, b) {
      const { m, t, p } = c;
      sambaReggae(c, b, 1);
      const r = c.grave(b);
      for (const [s, i, d] of [[0, 0, 3], [3, 0, 3], [6, 12, 2], [8, 7, 2], [10, 0, 2], [12, 0, 4]]) m.grave(t(b, s), d * p * 0.92, r + i, { vel: 0.52, corte: 420, abre: 1300, sub: 0.8, sujeira: 2 });
      c.tocar(b, (n, d, q) => {
        m.metais(q, d * 0.86, c.f(b) >= 8 ? [n, n - 12] : [n], { vel: 0.52 });
        if (c.f(b) >= 16) m.serras(q, d * 0.9, [n], { vel: 0.2, vozes: 5, desafina: 0.16, corte: 7000, manda: 0.4, bombeia: 0.4 });
      });
      const ac = c.acorde(b).map((n) => n + 12);
      for (const s of [2, 6, 10, 14]) m.piano(t(b, s), p * 1.3, ac, { vel: 0.4, brilho: 1.05 });
      if (c.f(b) >= 8) for (const [s, alto] of b % 2 ? [[0, 0], [6, 1], [12, 0]] : [[4, 1], [12, 1]]) m.coro(t(b, s), p * 2.4, r % 12 + 60, { vel: 0.3, sobe: alto ? 4 : 2, ...(alto ? {} : { de: [430, 820, 2500], para: [400, 760, 2450] }) });
      if (c.f(b) >= 8) [[0, 0], [2, 1], [4, 1], [7, 0], [10, 1], [12, 0], [14, 1]].forEach(([s, g]) => m.agogo(t(b, s), { grave: !g, vel: 0.085 }));
      if (c.f(b) % 8 === 0) m.apito(t(b), p * 3.5);
    },
  },

  'tres-pulinhos': {
    acordes: [[57, 60, 64, 69], [55, 59, 64, 67], [57, 60, 65, 69], [55, 59, 62, 67]],
    graves: [33, 28, 29, 31],
    tema: [
      [[0, 81, 2], [2, 81, 2], [4, 79, 2], [6, 81, 2], [8, 84, 3], [11, 81, 3], [14, 79, 2]],
      [[0, 76, 2], [2, 76, 2], [4, 74, 2], [6, 76, 2], [8, 79, 3], [11, 76, 3], [14, 74, 2]],
      [[0, 77, 2], [2, 77, 2], [4, 76, 2], [6, 77, 2], [8, 81, 3], [11, 77, 3], [14, 76, 2]],
      [[0, 74, 2], [2, 76, 2], [4, 77, 2], [6, 79, 2], [8, 83, 3], [11, 81, 1], [12, 79, 2], [14, 76, 2]],
    ],
    bumboVerso: () => [0, 6, 8, 14],
    bumboFesta: (b) => ((b - 40) % 16 >= 8 ? QUATRO : [0, 6, 8, 14]), pausa: 3, aperto: 0.6, duck: [0.55, 0.12],
    batida: piseiro,
    /** Três pulinhos no silêncio, e o quarto é o drop. */
    pausaCom({ m, p }, fim) {
      for (const [k, f] of [[3, 180], [2, 220], [1, 270]]) {
        m.tambor(fim - k * 4 * p, { f, sobe: 1.9, dur: 0.045, vel: 0.75, estalo: 0.5, manda: 0 });
        m.sopro(fim - k * 4 * p, { vel: 0.3, dur: 0.012, f: 2400, modo: 'bp' });
      }
    },
    festa(c, b) {
      const { m, t, p } = c;
      piseiro(c, b, 1);
      const r = c.grave(b) + 12;
      for (const [s, i, d] of [[0, 0, 3], [3, 0, 3], [6, 7, 2], [8, 0, 3], [11, 0, 3], [14, 7, 2]]) m.grave(t(b, s), d * p * 0.85, r + i - 12 * (i > 5), { vel: 0.56, corte: 520, abre: 1500, fecha: 0.06, sub: 0.85, sujeira: 2 });
      c.tocar(b, (n, d, q) => {
        m.serras(q, d * 0.72, [n], { vel: 0.42, vozes: 3, desafina: 0.1, corte: 3400, abre: 5000, fecha: 0.06, q: 1.4, quadrada: true, d: 0.12, s: 0.6, manda: 0.2, bombeia: 0.3 });
        if (c.f(b) >= 8) m.serras(q, d * 0.72, [n - 12, n - 5], { vel: 0.3, vozes: 3, desafina: 0.12, corte: 2600, abre: 2600, manda: 0.16, bombeia: 0.3 });
      });
      const ac = c.acorde(b).map((n) => n + 12);
      for (const s of [2, 6, 10, 14]) m.serras(t(b, s), p * 1.2, ac, { vel: 0.26, vozes: 3, desafina: 0.12, corte: 3000, abre: 2200, quadrada: true, manda: 0.2, bombeia: 0.4 });
      if (c.f(b) >= 16) for (const s of [4, 12]) m.coro(t(b, s), p * 2.2, 64, { vel: 0.3 });
      if (c.f(b) >= 24) for (let s = 0; s < 16; s += 2) m.dedo(t(b, s), c.acorde(b)[(s / 2) % 4] + 24, { vel: 0.12, corte: 2600, abre: 5000 });
    },
  },

  champanhe: {
    acordes: [[61, 65, 68, 73], [63, 67, 70, 75], [60, 65, 68, 72], [63, 68, 72, 75]],
    graves: [37, 39, 41, 32],
    tema: [
      [[0, 80, 2], [2, 80, 2], [4, 82, 2], [6, 84, 4], [10, 80, 2], [12, 77, 4]],
      [[0, 79, 2], [2, 79, 2], [4, 80, 2], [6, 82, 4], [10, 79, 2], [12, 75, 4]],
      [[0, 80, 2], [2, 80, 2], [4, 82, 2], [6, 84, 4], [10, 87, 2], [12, 84, 4]],
      [[0, 82, 4], [4, 80, 4], [8, 75, 8]],
    ],
    bumboFesta: () => QUATRO, pausa: 2, aperto: 1, impacto: 1, duck: [0.82, 0.24],
    bumboSom: { f1: 46, f0: 320, dur: 0.4, queda: 0.03, sujeira: 5, clique: 0.6 }, master: { forca: 1.14 },
    verso({ m, t, B }, b) { if (b === B * 0.5) m.bolhas(t(b), t(B) - 0.8, { vel: 0.07 }); },
    /** A rolha salta um tempo antes; o drop é a espuma. */
    pausaCom({ m, p }, fim) { m.rolha(fim - 4 * p, { vel: 1, gas: 0 }); },
    festa(c, b) {
      const { m, t, p } = c;
      casa(c, b);
      const f = c.f(b);
      if (f % 8 === 0) { m.rolha(t(b), { vel: 0.7 }); m.bolhas(t(b), t(b + 1), { vel: 0.08, porSegundo: 20 }); }
      // Os oito primeiros compassos são só bumbo e um riff seco. A melodia abre depois, com a pista já pulando.
      if (f < 8) { riff(c, b); return; }
      const ac = c.acorde(b);
      for (let s = 0; s < 16; s += 2) m.serras(t(b, s), p * 1.7, ac, { vel: s % 4 ? 0.36 : 0.24, vozes: 7, desafina: 0.2, corte: 4600, abre: 4200, fecha: 0.09, oitava: 0.6, manda: 0.26 });
      for (const s of [2, 6, 10, 14]) m.grave(t(b, s), p * 1.8, c.grave(b), { vel: 0.5, corte: 480, abre: 1100, sub: 0.8 });
      c.tocar(b, (n, d, q) => m.serras(q, d * 0.94, f >= 16 ? [n, n + 12] : [n], { vel: 0.4, vozes: 7, desafina: 0.17, corte: 8000, manda: 0.42, oitava: 0.6, desliza: 1, bombeia: 0.55 }));
      for (let s = 0; s < 16; s++) m.dedo(t(b, s), ac[[0, 1, 2, 3, 2, 1][s % 6]] + 12, { vel: 0.12, corte: 2400, abre: 5000, bombeia: 0.8 });
      if (f >= 16) for (const s of [6, 14]) m.coro(t(b, s), p * 1.8, 65, { vel: 0.26 });
    },
  },

  'nota-no-sapato': {
    acordes: [[54, 57, 61, 66], [55, 59, 62, 67], [54, 57, 61, 66], [52, 56, 59, 64]],
    graves: [30, 31, 30, 28],
    tema: [
      [[0, 78, 2], [2, 78, 1], [3, 81, 3], [6, 78, 2], [8, 76, 2], [10, 78, 2], [12, 73, 4]],
      [[0, 79, 2], [2, 79, 1], [3, 78, 3], [6, 76, 2], [8, 74, 2], [10, 76, 2], [12, 78, 4]],
      [[0, 78, 2], [2, 78, 1], [3, 81, 3], [6, 83, 2], [8, 81, 2], [10, 78, 2], [12, 76, 4]],
      [[0, 76, 2], [2, 76, 1], [3, 78, 3], [6, 76, 2], [8, 73, 2], [10, 71, 2], [12, 73, 4]],
    ],
    bumboVerso: (b) => (b % 2 ? [0, 8, 10] : [0, 8]),
    bumboFesta: () => QUATRO, pausa: 2, aperto: 1, impacto: 1, duck: [0.78, 0.16],
    bumboSom: { f1: 44, f0: 250, dur: 0.38, sujeira: 6, clique: 0.55 }, master: { forca: 1.16 },
    batida: funk,
    verso({ m, t, p, B }, b) { if (b >= B / 2 && b < B * 0.75) for (const [s, n] of [[0, 66], [3, 69], [6, 66], [12, 61]]) m.sino(t(b, s), p * 2, n, { vel: 0.16, sujeira: 1.4 }); },
    festa(c, b) {
      const { m, t, p } = c;
      const f = c.f(b);
      funk(c, b, 0.95);
      for (const [s, d, g] of [[0, 3, 5], [3, 3, 0], [6, 2, 0], [8, 3, 5], [11, 3, 0], [14, 2, -2]]) m.grave(t(b, s), d * p * 0.9, c.grave(b), { vel: 0.74, tipo: 'reese', corte: 420, abre: 1500, fecha: 0.09, q: 1.7, sub: 1, sujeira: 6.5, desliza: g, bombeia: 0.7 });
      c.tocar(b, (n, d, q) => {
        m.sino(q, d * 0.95, n, { vel: 0.58, pan: -0.12, sujeira: 3.2 });
        m.sino(q, d * 0.95, n - 12, { vel: 0.32, pan: 0.2, sujeira: 4 });
        if (f >= 16) m.serras(q, d * 0.8, [n - 12, n], { vel: 0.24, vozes: 5, desafina: 0.24, corte: 3800, manda: 0.25, bombeia: 0.5 });
      });
      if (f >= 8) m.serras(t(b), 15.5 * p, c.acorde(b), { vel: 0.17, vozes: 5, desafina: 0.2, corte: 1700, a: 0.04, manda: 0.4 });
      if (f >= 8) for (const s of [7, 15]) m.sino(t(b, s), p, 90, { vel: 0.16, pan: 0.5, longo: 0.05 });
      for (let s = 0; s < 16; s++) m.sopro(t(b, s), { vel: s % 4 === 2 ? 0.2 : 0.06, dur: s % 4 === 2 ? 0.05 : 0.016, f: 8800, pan: 0.2 });
      if (f >= 24) for (const s of [13, 13.5, 14, 14.5, 15, 15.5]) m.sopro(t(b, s), { vel: 0.13, dur: 0.012, f: 9500, pan: -0.4 });
    },
  },

  'mala-na-porta': {
    acordes: [[60, 63, 67, 70], [60, 63, 67, 68], [60, 63, 65, 68], [58, 62, 65, 67]],
    graves: [36, 32, 29, 31],
    tema: [
      [[0, 79, 3], [3, 75, 3], [6, 77, 2], [8, 79, 3], [11, 82, 3], [14, 79, 2]],
      [[0, 80, 3], [3, 79, 3], [6, 75, 2], [8, 72, 6]],
      [[0, 77, 3], [3, 75, 3], [6, 72, 2], [8, 77, 3], [11, 80, 3], [14, 77, 2]],
      [[0, 79, 3], [3, 77, 3], [6, 74, 2], [8, 70, 4], [12, 74, 4]],
    ],
    bumboFesta: () => QUATRO, pausa: 2, aperto: 0.6, duck: [0.7, 0.2],
    batida: afro,
    festa(c, b) {
      const { m, t, p } = c;
      const f = c.f(b);
      afro(c, b, 1);
      for (const s of [2, 6, 10, 14]) m.sopro(t(b, s), { vel: 0.2, dur: 0.07, f: 8000, pan: 0.1 });
      const r = c.grave(b);
      const tronco = b % 2
        ? [[0, 0, 3, 7], [3, 0, 3, 0], [6, 12, 2, 5], [8, 12, 2, 0], [11, 7, 3, 5], [14, 0, 2, 7]]
        : [[0, 0, 5, 7], [6, 0, 2, 5], [10, 12, 3, 5], [13, 7, 3, 0]];
      for (const [s, i, d, g] of tronco) m.grave(t(b, s), d * p * 0.98, r + i, { vel: 0.72, tipo: 'sub', sujeira: 3.4, desliza: g, cai: 0.34, bombeia: 0.45 });
      c.tocar(b, (n, d, q) => {
        m.piano(q, d * 0.95, [n, n - 12], { vel: 0.55, brilho: 0.62, manda: 0.36, bombeia: 0.4 });
        if (f >= 8) m.serras(q, d * 0.9, [n], { vel: 0.26, vozes: 5, desafina: 0.12, corte: 5200, a: 0.02, manda: 0.5, bombeia: 0.5 });
      });
      const ac = c.acorde(b);
      for (const s of [3, 6, 11, 14]) m.serras(t(b, s), p * 1.5, ac, { vel: 0.24, vozes: 5, desafina: 0.12, corte: 2400, abre: 3600, fecha: 0.09, manda: 0.42, bombeia: 0.6 });
      if (f >= 16) {
        m.serras(t(b), 15.6 * p, ac.map((n) => n + 12), { vel: 0.18, vozes: 5, corte: 3000, a: 0.06, manda: 0.5 });
        for (const s of [0, 6]) m.coro(t(b, s), p * 4, [60, 56, 60, 58][b % 4], { vel: 0.28, sobe: 2, de: [420, 800, 2450], para: [390, 740, 2400] });
      }
    },
  },

  'sal-grosso': {
    acordes: [[53, 56, 60, 65], [53, 56, 60, 65], [54, 58, 61, 66], [51, 55, 58, 63]],
    graves: [29, 29, 30, 27],
    tema: [
      [[0, 77, 2], [2, 77, 1], [3, 78, 2], [5, 77, 1], [6, 80, 2], [8, 77, 2], [10, 75, 1], [11, 77, 2], [14, 72, 2]],
      [[0, 77, 2], [2, 77, 1], [3, 78, 2], [5, 77, 1], [6, 84, 2], [8, 82, 2], [10, 80, 1], [11, 78, 2], [14, 77, 2]],
      [[0, 78, 2], [2, 78, 1], [3, 80, 2], [5, 78, 1], [6, 82, 2], [8, 78, 2], [10, 77, 1], [11, 78, 2], [14, 73, 2]],
      [[0, 75, 2], [2, 75, 1], [3, 77, 2], [5, 75, 1], [6, 79, 2], [8, 82, 2], [10, 79, 1], [11, 75, 2], [14, 74, 2]],
    ],
    bumboFesta: () => QUATRO, pausa: 2, aperto: 1, impacto: 1, duck: [0.8, 0.09],
    bumboSom: { f1: 50, f0: 300, dur: 0.24, queda: 0.024, sujeira: 4, clique: 0.7 }, master: { forca: 1.14 },
    graveVerso(c, b, forca) { rolar(c, b, 0.55 * forca, 160, 500); },
    festa(c, b) {
      const { m, t, p } = c;
      const f = c.f(b);
      psy(c, b, 1);
      // Nos últimos oito compassos o baixo vira em três: a pista percebe antes de entender.
      if (f >= 24) for (let k = 0; k < 12; k++) { if (k % 3) m.grave(t(b, (k * 4) / 3), p * 1.05, c.grave(b), { vel: 0.78, corte: 280, abre: 2300, fecha: 0.04, q: 2, sub: 0.95, sujeira: 3.4, bombeia: 0.4 }); }
      else rolar(c, b, 0.78, 280, 2200, 3.4);
      const r = c.grave(b) + 36;
      const acido = [0, 12, 0, 1, 0, 7, 0, 3, 0, 12, 10, 0, 7, 0, 3, 1];
      for (let s = 0; s < 16; s++) if (f >= 8 || s % 4 !== 1) m.grave(t(b, s), p * 0.7, r + acido[(s + (b % 2) * 5) % 16], { vel: 0.24, corte: 500 + 900 * (0.5 - 0.5 * Math.cos((f / 16) * Math.PI * 2)), abre: 4200, fecha: 0.045, q: 5, sub: 0.12, sujeira: 2.6, bombeia: 0.3, desliza: s % 3 ? 0 : -5 });
      // Pancada de serras no um: marca o drop e a volta de cada frase.
      if (f % 4 === 0) m.serras(t(b), p * 5, [r - 12, r, r + 7, r + 12], { vel: 0.5, vozes: 7, desafina: 0.24, corte: 1200, abre: 7000, fecha: 0.16, manda: 0.5, desliza: 3, bombeia: 0.2 });
      if (f >= 8) c.tocar(b, (n, d, q) => m.serras(q, d * 0.8, f >= 16 ? [n, n + 12] : [n], { vel: 0.36, vozes: 5, desafina: 0.15, corte: 6500, abre: 3000, q: 1.6, manda: 0.36, desliza: 2, bombeia: 0.35 }));
      if (f >= 16) m.serras(t(b), 15.6 * p, c.acorde(b).map((n) => n + 12), { vel: 0.18, vozes: 5, desafina: 0.2, corte: 3200, manda: 0.4 });
      if (f % 4 === 3) for (let k = 0; k < 6; k++) m.dedo(t(b, 12 + k * 0.66), 89 - k * 3, { vel: 0.14, corte: 3000, abre: 6000, manda: 0.6 });
    },
  },

  'pe-direito': {
    acordes: [[60, 64, 67, 72], [61, 64, 67, 69], [62, 65, 69, 74], [59, 62, 65, 67]],
    graves: [36, 33, 38, 31],
    tema: [
      [[0, 79, 2], [2, 76, 1], [3, 77, 1], [4, 79, 2], [6, 84, 2], [8, 83, 1], [9, 84, 1], [10, 83, 1], [11, 81, 1], [12, 79, 4]],
      [[0, 76, 2], [2, 73, 1], [3, 74, 1], [4, 76, 2], [6, 81, 2], [8, 79, 1], [9, 81, 1], [10, 79, 1], [11, 77, 1], [12, 76, 4]],
      [[0, 77, 2], [2, 74, 1], [3, 76, 1], [4, 77, 2], [6, 81, 2], [8, 86, 2], [10, 84, 2], [12, 81, 4]],
      [[0, 83, 2], [2, 81, 1], [3, 79, 1], [4, 77, 2], [6, 74, 2], [8, 71, 1], [9, 72, 1], [10, 74, 1], [11, 77, 1], [12, 79, 4]],
    ],
    bumboVerso: () => [0, 8],
    bumboFesta: () => QUATRO, pausa: 2, aperto: 0.6, duck: [0.62, 0.15],
    batida: frevo,
    pausaCom({ m, p }, fim) { m.apito(fim - 4 * p, 3 * p * 0.55, { vel: 0.16 }); },
    festa(c, b) {
      const { m, t, p } = c;
      const f = c.f(b);
      frevo(c, b, 1);
      const r = c.grave(b);
      for (const [s, i] of [[0, 0], [2, 12], [4, 7], [6, 12], [8, 0], [10, 12], [12, 7], [14, 12]]) m.grave(t(b, s), p * 1.6, r + i - 12 * (r > 35), { vel: 0.5, corte: 520, abre: 1200, fecha: 0.06, sub: 0.85, sujeira: 2 });
      c.tocar(b, (n, d, q) => {
        m.metais(q, d * 0.82, [n], { vel: 0.5 });
        m.metais(q, d * 0.82, [n - 12], { vel: 0.3, corte: 1200 });
        if (f >= 8) m.serras(q, d * 0.85, [n], { vel: 0.26, vozes: 5, desafina: 0.16, corte: 7500, manda: 0.35, bombeia: 0.45 });
      });
      // Trombones respondem no fim da frase.
      for (const [s, d] of b % 2 ? [[12, 1], [13, 1], [14, 2]] : [[6, 2], [14, 2]]) m.metais(t(b, s), d * p * 0.8, c.acorde(b).slice(0, 3), { vel: 0.38, corte: 1000, abre: 3000 });
      if (f >= 16) for (let s = 0; s < 16; s++) m.dedo(t(b, s), c.acorde(b)[[0, 2, 1, 3][s % 4]] + 24, { vel: 0.1, corte: 3000, abre: 5000 });
      if (f >= 16) m.serras(t(b), 15.5 * p, c.acorde(b), { vel: 0.2, vozes: 5, desafina: 0.18, corte: 3000, manda: 0.35 });
      if (f % 8 === 0) m.apito(t(b), p * 5, { vel: 0.1 });
      if (f >= 8) for (const s of [4, 12]) m.coro(t(b, s), p * 2, 67, { vel: 0.24 });
    },
  },
};

/** Baixo de psytrance: três notas entre um bumbo e outro, sem parar. */
function rolar({ m, t, p, grave }, b, vel, corte, abre, sujeira = 2.2) {
  for (let s = 0; s < 16; s++) if (s % 4) m.grave(t(b, s), p * 0.78, grave(b), { vel, corte, abre, fecha: 0.038, q: 1.8, sub: 0.9, sujeira, bombeia: 0.35 });
}

/** Riff de festival: uma nota só, seca e rasgada, em 3+3+3+3+2+2, com o grave colado nela. */
function riff({ m, t, p, f }, b) {
  const nota = [41, 41, 44, 39][b % 4];
  const linha = b % 2
    ? [[0, 0, 2], [3, 0, 2], [6, 0, 2], [8, 12, 1], [9, 0, 2], [12, 3, 2], [14, -2, 2]]
    : [[0, 0, 2], [3, 0, 2], [6, 0, 2], [9, 0, 2], [12, 7, 2], [14, 3, 2]];
  for (const [s, i, d] of linha) {
    m.serras(t(b, s), d * p * 0.8, [nota + 24 + i, nota + 36 + i], { vel: 0.62, vozes: 3, desafina: 0.09, corte: 1500, abre: 7500, fecha: 0.06, q: 2.4, quadrada: true, d: 0.07, s: 0.5, r: 0.03, manda: 0.2, desliza: 4, bombeia: 0.35 });
    m.grave(t(b, s), d * p * 0.85, nota - 12 + i, { vel: 0.6, tipo: 'reese', corte: 500, abre: 1800, fecha: 0.06, q: 1.6, sub: 1, sujeira: 5, bombeia: 0.75 });
  }
  if (f(b) >= 4) for (const s of [4, 12]) m.coro(t(b, s), p * 1.8, 65, { vel: 0.3 });
}
