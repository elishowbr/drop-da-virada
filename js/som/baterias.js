// Levadas de bateria usadas pelas partituras. Cada uma escreve um compasso de 16 passos.

export const QUATRO = [0, 4, 8, 12];

/** Bateria de pista: palma no 2 e 4, prato aberto no contratempo. */
export function casa({ m, t, f }, b) {
  for (const s of [4, 12]) m.palma(t(b, s), { vel: 0.62 });
  for (const s of [2, 6, 10, 14]) m.sopro(t(b, s), { vel: 0.26, dur: 0.075, f: 8200, pan: 0.12 });
  for (let s = 1; s < 16; s += 2) m.sopro(t(b, s), { vel: 0.07, dur: 0.02, f: 10000, pan: -0.25 });
  if (f(b) >= 16) for (const s of QUATRO) m.sopro(t(b, s), { vel: 0.13, dur: 0.16, f: 6200, pan: 0.3 });
}

/** Tum, tcha-tcha, tum, tcha-tcha. */
export function funk({ m, t }, b, forca = 1) {
  for (const [s, v] of [[3, 1], [6, 0.85], [11, 1], [14, 0.85]]) {
    m.palma(t(b, s), { vel: 0.55 * v * forca, manda: 0.15, f: 1900 });
    m.tambor(t(b, s), { f: s % 8 === 3 ? 290 : 230, dur: 0.09, vel: 0.5 * v * forca, pan: s % 8 === 3 ? -0.2 : 0.2 });
  }
  for (const [s, f] of [[5, 340], [9, 260], [13, 340], [15, 200]]) m.tambor(t(b, s), { f, dur: 0.05, vel: 0.2 * forca, pan: 0.35 });
  for (let s = 0; s < 16; s += 2) m.sopro(t(b, s), { vel: 0.1 * forca, dur: 0.018, f: 9000, pan: -0.3 });
}

/** Batida quebrada de drum and bass, com notas fantasmas. */
export function quebrada({ m, t }, b, forca = 1) {
  for (const s of [4, 12]) m.caixa(t(b, s), { vel: 0.95 * forca, tom: 205, dur: 0.08 });
  for (const s of b % 2 ? [7, 9, 15] : [7, 14]) m.caixa(t(b, s), { vel: 0.2 * forca, tom: 230, dur: 0.035 });
  for (let s = 0; s < 16; s += 2) m.sopro(t(b, s), { vel: (s % 4 === 2 ? 0.2 : 0.12) * forca, dur: s % 8 === 6 ? 0.07 : 0.025, f: 8800, pan: 0.2 });
}

/** Piseiro: zabumba em 3+3+2, triângulo sem parar e estalo no contratempo. */
export function piseiro({ m, t }, b, forca = 1) {
  for (const s of [4, 12]) m.palma(t(b, s), { vel: 0.55 * forca, manda: 0.18, f: 1700 });
  for (const [s, f] of [[3, 250], [6, 370], [11, 250], [14, 370]]) m.tambor(t(b, s), { f, dur: 0.06, vel: 0.42 * forca, pan: f > 300 ? 0.25 : -0.2, estalo: 0.4 });
  for (let s = 0; s < 16; s++) m.triangulo(t(b, s), { solto: s % 4 === 2, vel: (s % 4 === 2 ? 0.075 : s % 2 ? 0.035 : 0.055) * forca });
}

/** Samba-reggae: surdos conversando, repique na clave e caixa por baixo. */
export function sambaReggae({ m, t }, b, forca = 1) {
  for (const s of [0, 8]) m.tambor(t(b, s), { f: 92, sobe: 1.35, dur: 0.2, vel: 0.62 * forca, pan: -0.18 });
  for (const s of [4, 12]) m.tambor(t(b, s), { f: 66, sobe: 1.4, dur: 0.26, vel: 0.85 * forca, pan: 0.12 });
  for (const s of b % 2 ? [7, 14, 15] : [14, 15]) m.tambor(t(b, s), { f: 118, sobe: 1.3, dur: 0.13, vel: 0.5 * forca });
  for (const s of [0, 3, 6, 10, 12]) {
    m.tambor(t(b, s), { f: 410, sobe: 1.25, dur: 0.055, vel: 0.5 * forca, pan: 0.3, estalo: 0.5, manda: 0.12 });
    m.caixa(t(b, s), { vel: 0.42 * forca, tom: 240, dur: 0.06, manda: 0.16 });
  }
  for (let s = 0; s < 16; s++) m.caixa(t(b, s), { vel: (s % 4 === 2 ? 0.13 : 0.07) * forca, tom: 260, dur: 0.02, manda: 0.05 });
}

/** Frevo: caixa rufando com acentos, surdo no tempo fraco e pandeiro. */
export function frevo({ m, t }, b, forca = 1) {
  const acento = new Set([0, 3, 6, 8, 11, 14]);
  for (let s = 0; s < 16; s++) m.caixa(t(b, s), { vel: (acento.has(s) ? 0.46 : 0.15) * forca, tom: 230, dur: acento.has(s) ? 0.055 : 0.025, manda: 0.12 });
  for (const s of [4, 12]) m.tambor(t(b, s), { f: 72, sobe: 1.4, dur: 0.2, vel: 0.75 * forca });
  for (const s of [2, 6, 10, 14]) m.sopro(t(b, s), { vel: 0.2 * forca, dur: 0.06, f: 8200, pan: 0.25 });
  if (b % 4 === 3) for (const s of [13, 14, 15]) m.caixa(t(b, s), { vel: 0.4 * forca, tom: 300, dur: 0.04 });
}

/** Afro house: congas, ganzá e aro de caixa. */
export function afro({ m, t }, b, forca = 1) {
  for (const [s, f, v] of [[2, 240, 0.4], [3, 240, 0.3], [6, 330, 0.5], [9, 240, 0.35], [11, 330, 0.45], [14, 200, 0.5], [15, 240, 0.3]]) m.tambor(t(b, s), { f, dur: 0.1, vel: v * forca, pan: f > 300 ? 0.35 : -0.3, manda: 0.16 });
  for (let s = 0; s < 16; s++) m.sopro(t(b, s), { vel: [0.06, 0.05, 0.15, 0.08][s % 4] * forca, dur: 0.026, f: 7200, modo: 'bp', q: 1.4, pan: s % 2 ? 0.4 : -0.1, ataque: 0.008 });
  for (const s of [4, 12]) m.palma(t(b, s), { vel: 0.45 * forca, manda: 0.4 });
  if (b % 2) m.tambor(t(b, 7), { f: 780, sobe: 1.1, dur: 0.025, vel: 0.35 * forca, pan: 0.4, estalo: 0.6 });
}

/** Psytrance: prato aberto no contratempo, palma e chimbal em rolo. */
export function psy({ m, t, f }, b, forca = 1) {
  for (const s of [4, 12]) m.palma(t(b, s), { vel: 0.5 * forca, manda: 0.22 });
  for (const s of [2, 6, 10, 14]) m.sopro(t(b, s), { vel: 0.27 * forca, dur: 0.06, f: 8600, pan: 0.15 });
  for (let s = 0; s < 16; s++) if (s % 4) m.sopro(t(b, s), { vel: 0.07 * forca, dur: 0.016, f: 10500, pan: s % 2 ? -0.35 : 0.35 });
  if (f(b) >= 16) for (const s of [3, 7, 10, 13]) m.tambor(t(b, s), { f: 520, sobe: 1.6, dur: 0.04, vel: 0.2 * forca, pan: 0.4 });
}
