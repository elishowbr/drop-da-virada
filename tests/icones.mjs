// Gera os ícones a partir da mesma curva do calçadão: node tests/icones.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const CORES = ['#FFFFFF', '#04153A', '#FFFFFF', '#FFC91F', '#E0162F', '#00A862'];
const FUNDO = '#1457FF';
const curva = (x) => { const a = x * Math.PI * 2 * 1.5 + 0.6; return Math.sin(a + 0.35 * Math.sin(a)); };
const topo = 0.3;
const amp = 0.075;
const grossura = 0.125;
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

const caminhos = CORES.map((cor, k) => {
  const p = [];
  for (let i = 0; i <= 64; i++) p.push(`${i * 8} ${((topo + k * grossura + amp * curva(i / 64)) * 512).toFixed(1)}`);
  return `<path fill="${cor}" d="M0 512L${p.join('L')}L512 512Z"/>`;
});
writeFileSync('icones/icone.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${FUNDO}"/>${caminhos.join('')}</svg>\n`);

const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const bloco = (tipo, dados) => {
  const t = Buffer.concat([Buffer.from(tipo), dados]);
  const o = Buffer.alloc(8 + t.length);
  o.writeUInt32BE(dados.length, 0);
  t.copy(o, 4);
  o.writeUInt32BE(crc(t), 4 + t.length);
  return o;
};

/** Pinta uma imagem com 9 amostras por pixel; cor(x, y) recebe pixels e devolve #rrggbb. */
function gravar(nome, w, h, cor) {
  const linhas = Buffer.alloc(h * (w * 3 + 1));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const soma = [0, 0, 0];
      for (let s = 0; s < 9; s++) rgb(cor(x + ((s % 3) + 0.5) / 3, y + (Math.floor(s / 3) + 0.5) / 3)).forEach((v, i) => { soma[i] += v; });
      soma.forEach((v, i) => { linhas[y * (w * 3 + 1) + 1 + x * 3 + i] = Math.round(v / 9); });
    }
  }
  const cab = Buffer.alloc(13);
  cab.writeUInt32BE(w, 0);
  cab.writeUInt32BE(h, 4);
  cab.set([8, 2, 0, 0, 0], 8);
  writeFileSync(`icones/${nome}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', cab), bloco('IDAT', deflateSync(linhas, { level: 9 })), bloco('IEND', Buffer.alloc(0))]));
}

for (const n of [180, 192, 512]) {
  gravar(`icone-${n}`, n, n, (x, y) => {
    const k = Math.floor((y / n - topo - amp * curva(x / n)) / grossura);
    return k < 0 ? FUNDO : CORES[Math.min(k, CORES.length - 1)];
  });
}

// Capa do link: 00:00 sobre as sete ondas.
const ONDAS = ['#04153A', '#FFFFFF', '#00A862', '#FFC91F', '#FF7DB8', '#E0162F', '#6B2AD6', '#FFFFFF'];
const oval = (dx, dy, a, b) => Math.abs(dx / a) ** 4 + Math.abs(dy / b) ** 4 < 1;
gravar('capa', 1200, 630, (x, y) => {
  for (const cx of [187, 415, 785, 1013]) if (oval(x - cx, y - 200, 105, 145) && !oval(x - cx, y - 200, 26, 78)) return '#FFFFFF';
  if (Math.abs(x - 600) < 42 && (Math.abs(y - 135) < 38 || Math.abs(y - 292) < 38)) return '#FFFFFF';
  const a = (x / 400) * Math.PI * 2;
  const k = Math.floor((y - 420 - 34 * Math.sin(a + 0.35 * Math.sin(a))) / 34);
  return k < 0 ? FUNDO : ONDAS[Math.min(k, ONDAS.length - 1)];
});
