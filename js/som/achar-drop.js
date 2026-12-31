// Acha o drop de uma música qualquer: o ponto em que o grave volta com tudo depois de sumir.

const JANELA = 0.01; // segundos por quadro

/** Envelopes de volume, um valor a cada 10 ms: tudo e só o grave (abaixo de ~150 Hz). */
export function envelopes(canais, sr) {
  const passo = Math.max(1, Math.round(sr * JANELA));
  const n = Math.floor(canais[0].length / passo);
  const tudo = new Float32Array(n);
  const grave = new Float32Array(n);
  const k = 1 - Math.exp((-2 * Math.PI * 150) / sr);
  let a = 0;
  let b = 0;
  for (let q = 0; q < n; q++) {
    let st = 0;
    let sg = 0;
    for (let i = q * passo; i < (q + 1) * passo; i++) {
      let x = 0;
      for (const c of canais) x += c[i];
      x /= canais.length;
      a += k * (x - a);
      b += k * (a - b);
      st += x * x;
      sg += b * b;
    }
    tudo[q] = Math.sqrt(st / passo);
    grave[q] = Math.sqrt(sg / passo);
  }
  return { tudo, grave, quadro: passo / sr };
}

function somas(v) {
  const s = new Float64Array(v.length + 1);
  for (let i = 0; i < v.length; i++) s[i + 1] = s[i] + v[i];
  return (a, b) => {
    const i = Math.max(0, Math.min(v.length, a));
    const j = Math.max(i, Math.min(v.length, b));
    return j > i ? (s[j] - s[i]) / (j - i) : 0;
  };
}

/** Segundo provável do drop, ou null se a música for curta demais. */
export function acharDrop(canais, sr) {
  const { tudo, grave, quadro } = envelopes(canais, sr);
  const n = tudo.length;
  const q = (s) => Math.round(s / quadro);
  if (n < q(12)) return null;
  const mt = somas(tudo);
  const mg = somas(grave);
  const geralT = mt(0, n) + 1e-6;
  const geralG = mg(0, n) + 1e-6;
  let melhor = -Infinity;
  let onde = 0;
  for (let i = q(4); i < n - q(6); i++) {
    const depois = mg(i, i + q(6)) / geralG;
    const antes = mg(i - q(4), i) / geralG;
    const respiro = mt(i - q(0.25), i) / geralT;
    const pancada = mt(i, i + q(0.15)) / geralT;
    const nota = (depois - antes) * 1.6 + (pancada - respiro) + depois * 0.5 - i / n * 0.25;
    if (nota > melhor) { melhor = nota; onde = i; }
  }
  // Ajuste fino: o salto mais brusco perto dali.
  let salto = -Infinity;
  let fino = onde;
  for (let i = Math.max(3, onde - q(0.2)); i < Math.min(n - 3, onde + q(0.2)); i++) {
    const d = mt(i, i + 3) - mt(i - 3, i);
    if (d > salto) { salto = d; fino = i; }
  }
  return fino * quadro;
}
