// As cenas do palco. Cada música tem a sua, desenhada em cores chapadas como o calçadão.
//
// Tudo é função do tempo, sem estado: o mesmo instante desenha sempre o mesmo quadro.
// O contexto `c` traz:
//   g, w, h      tela e tamanho em pixels de CSS
//   t, r         segundos corridos e segundos que faltam para o zero
//   b            batidas desde o drop (negativo antes dele)
//   pulso        1 na batida, caindo até 0 antes da próxima
//   grave        energia do grave que está tocando
//   cor          cor de fundo da música
//   q            qualidade de 0 a 1: aparelho lento desenha menos coisas

import { CORES, MAR, crista, faixas } from './calcadao.js';

const [AZUL, VERDE, AMARELO, ROSA, VERMELHO, ROXO, BRANCO] = CORES;
const LARANJA = '#FF6B1A';
const TAU = Math.PI * 2;
const OURO = Math.PI * (3 - Math.sqrt(5));

export const solta = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
const mod = (a, n) => ((a % n) + n) % n;
const de = (lista, i) => lista[mod(i, lista.length)];
const acaso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Tempo que anda aos trancos: corre no começo da batida e assenta até a próxima. */
const tranco = (b, pressa = 2.2) => Math.floor(b) + solta((b - Math.floor(b)) * pressa);

const rgb = (cor) => [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16));
export function misturar(a, b, x) {
  const [p, q] = [rgb(a), rgb(b)];
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * x).toString(16).padStart(2, '0')).join('')}`;
}

// ---------- Formas, centradas em 0,0 e com raio perto de 1 ----------

const memoria = new Map();
const forma = (d) => { if (!memoria.has(d)) memoria.set(d, new Path2D(d)); return memoria.get(d); };

const FOLHA = 'M0-1C.52-.5.5.42 0 1C-.5.42-.52-.5 0-1Z';
const PETALA = 'M0 1C-.95.5-1.05-.6-.4-.95Q0-.72.4-.95C1.05-.6.95.5 0 1Z';
const SEMENTE = 'M0-1C.68-.5.78.35.46.74Q0 1.1-.46.74C-.78.35-.68-.5 0-1Z';
const CORACAO = 'M0 .92C-1.35 0-1-.95-.48-.9C-.16-.87 0-.66 0-.48C0-.66.16-.87.48-.9C1-.95 1.35 0 0 .92Z';
const AVIAO = 'M0-1C.15-.86.15-.52.15-.3L1 .3V.52L.15.24L.1.7L.42.94V1.08L0 .96L-.42 1.08V.94L-.1.7L-.15.24L-1 .52V.3L-.15-.3C-.15-.52-.15-.86 0-1Z';
const SOLA = 'M-.08-1C.44-1.05.5-.5.36-.05C.28.3.42.6.3.85C.15 1.1-.25 1.08-.36.8C-.46.5-.36.2-.44-.15C-.55-.6-.5-.98-.08-1Z';
const TIRA = 'M-.02-.6C-.26-.46-.38-.2-.4.06M-.02-.6C.22-.46.32-.2.34.06';
const TACA = 'M-.27-1H.27C.3-.3.17.04.05.1V.8L.3.92V1H-.3V.92L-.05.8V.1C-.17.04-.3-.3-.27-1Z';
const VINHO = 'M-.23-.78H.23C.23-.3.12-.02 0 .02C-.12-.02-.23-.3-.23-.78Z';
const ESTRELA = 'M0-1Q.13-.13 1 0Q.13.13 0 1Q-.13.13-1 0Q-.13-.13 0-1Z';
const LACO = 'M-.28-1H.28V-.2L.62.55L.2.5L0 .16L-.2.5L-.62.55L-.28-.2Z';

function carimbo(g, d, x, y, s, giro, cor, achata = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  g.scale(s * achata, s);
  g.fillStyle = cor;
  g.fill(forma(d));
  g.restore();
}

function bola(g, x, y, s, cor) {
  g.fillStyle = cor;
  g.beginPath();
  g.arc(x, y, Math.max(0, s), 0, TAU);
  g.fill();
}

function argola(g, x, y, s, linha, cor) {
  g.strokeStyle = cor;
  g.lineWidth = linha;
  g.beginPath();
  g.arc(x, y, Math.max(0, s), 0, TAU);
  g.stroke();
}

function chinelo(g, x, y, s, giro, sola, tira, espelho = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  g.scale(s * espelho, s);
  g.fillStyle = sola;
  g.fill(forma(SOLA));
  g.strokeStyle = tira;
  g.lineWidth = 0.15;
  g.lineCap = 'round';
  g.stroke(forma(TIRA));
  g.restore();
}

function cedula(g, x, y, s, giro, vira, corpo, tinta) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  g.scale(s, s * vira);
  g.fillStyle = corpo;
  g.fillRect(-1, -0.5, 2, 1);
  g.fillStyle = tinta;
  g.beginPath();
  g.rect(-0.88, -0.39, 1.76, 0.78);
  g.rect(0.8, -0.31, -1.6, 0.62);
  g.fill();
  g.beginPath();
  g.arc(0, 0, 0.22, 0, TAU);
  g.arc(-0.56, 0, 0.08, 0, TAU);
  g.arc(0.56, 0, 0.08, 0, TAU);
  g.fill();
  g.restore();
}

function cubo(g, x, y, s, giro, [cima, esq, dir]) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  g.scale(s, s);
  g.fillStyle = cima; g.fill(forma('M0-1L.87-.5L0 0L-.87-.5Z'));
  g.fillStyle = esq; g.fill(forma('M-.87-.5L0 0V1L-.87.5Z'));
  g.fillStyle = dir; g.fill(forma('M.87-.5L0 0V1L.87.5Z'));
  g.restore();
}

function sombrinha(g, x, y, s, giro, cores) {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const z = ((i + 1) / 8) * TAU;
    g.fillStyle = de(cores, i);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * s, Math.sin(a) * s);
    g.quadraticCurveTo(Math.cos((a + z) / 2) * s * 0.92, Math.sin((a + z) / 2) * s * 0.92, Math.cos(z) * s, Math.sin(z) * s);
    g.fill();
  }
  bola(g, 0, 0, s * 0.07, MAR);
  g.restore();
}

function poligono(g, x, y, s, lados, giro) {
  g.beginPath();
  for (let i = 0; i < lados; i++) g.lineTo(x + Math.cos(giro + (i / lados) * TAU) * s, y + Math.sin(giro + (i / lados) * TAU) * s);
  g.closePath();
}

const pintar = (c, cor) => { c.g.fillStyle = cor; c.g.fillRect(0, 0, c.w, c.h); };

/** Malha de pontos em quincôncio cobrindo a tela a partir do centro. */
function malha(c, passo, fn) {
  const linha = passo * 0.866;
  const ny = Math.ceil(c.cy / linha) + 1;
  const nx = Math.ceil(c.w / 2 / passo) + 1;
  const abaixo = Math.ceil((c.h - c.cy) / linha) + 1;
  for (let j = -ny; j <= abaixo; j++) for (let i = -nx; i <= nx; i++) fn(c.cx + (i + (j & 1 ? 0.5 : 0)) * passo, c.cy + j * linha, i, j);
}

/** Anéis que nascem no centro e crescem até sair da tela. fn(raio, número do anel, 0 a 1). */
function tunel(c, n, andar, curva, fn) {
  const base = Math.floor(andar);
  const f = andar - base;
  for (let i = n; i >= 0; i--) {
    const x = (i + f) / n;
    fn(c.raio * 1.12 * x ** curva, i - base, x);
  }
}

// ---------- Cenas ----------

// enfeite: o objeto solto, usado antes do drop e na crista das sete ondas.
// festa: a tela inteira depois do drop.
// queda: velocidade com que o enfeite cai antes do drop (negativa sobe).
const CENAS = {
  ondas: {
    queda: -0.035,
    enfeite: (g, x, y, s, giro, cor) => bola(g, x, y, s * 0.55, cor),
    festa: (c) => {
      faixas(c.g, c.w, c.h, {
        topo: -c.h * 0.12, amp: (18 + 95 * c.grave * c.abre) * c.calma * Math.min(1, c.h / 700),
        comp: Math.max(280, c.w / 3.2), fase: c.t * 1.6 * c.calma, grossura: c.h / 9, deslize: c.t * 0.55 * c.calma, cores: CORES,
      });
    },
  },

  louro: {
    queda: 0.045,
    enfeite: (g, x, y, s, giro, cor) => carimbo(g, FOLHA, x, y, s, giro, cor),
    festa: (c) => {
      const { g, cx, cy, t } = c;
      pintar(c, VERDE);
      const tons = [MAR, AMARELO, BRANCO, '#00713F', ROSA];
      tunel(c, 7, tranco(c.b) / 2, 1.5, (raio, k) => {
        const n = 13;
        const gira = (k & 1 ? 1 : -1) * t * 0.22;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + gira;
          const s = raio * 0.2 * (1 + 0.12 * c.pulso);
          for (const lado of [-1, 1]) carimbo(g, FOLHA, cx + Math.cos(a) * raio * (1 + lado * 0.09), cy + Math.sin(a) * raio * (1 + lado * 0.09), s, a + (k & 1 ? 0 : Math.PI) + lado * 0.5, de(tons, k), 0.85);
        }
      });
    },
  },

  graos: {
    queda: 0.07,
    enfeite: (g, x, y, s, giro, cor) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, s * 0.62, s * 0.4, giro, 0, TAU); g.fill(); },
    // Lentilhas em cima do alto-falante: cada bumbo empurra um anel para fora.
    festa: (c) => {
      const { g } = c;
      pintar(c, AMARELO);
      const passo = Math.max(34, Math.sqrt(c.w * c.h) / (9 + 5 * c.q));
      const tons = [MAR, VERMELHO, BRANCO, VERDE, MAR, AZUL, BRANCO, ROSA];
      const anda = tranco(c.b, 1.5);
      malha(c, passo, (x, y) => {
        const d = Math.hypot(x - c.cx, y - c.cy);
        const f = d / (passo * 3.2) - anda;
        const v = 0.5 + 0.5 * Math.cos(f * TAU);
        const s = passo * (0.1 + 0.4 * v);
        const k = 1 + (v * passo * 0.35) / (d + passo);
        g.fillStyle = de(tons, Math.round(f));
        g.beginPath();
        g.ellipse(c.cx + (x - c.cx) * k, c.cy + (y - c.cy) * k, s, s * 0.76, 0.5, 0, TAU);
        g.fill();
      });
    },
  },

  rosa: {
    queda: 0.035,
    enfeite: (g, x, y, s, giro, cor) => carimbo(g, PETALA, x, y, s * 0.8, giro, cor),
    // A rosa abre sem parar: pétalas nascem no miolo e vão para a borda no ângulo de ouro.
    festa: (c) => {
      const { g, cx, cy } = c;
      pintar(c, ROSA);
      const tons = ['#FF4C98', ROSA, BRANCO, VERMELHO, '#FFB9D8'];
      const n = Math.round(34 + 26 * c.q);
      const anda = tranco(c.b, 1.4) * 1.5;
      const base = Math.floor(anda);
      const f = anda - base;
      for (let i = n; i >= 0; i--) {
        const x = (i + f) / n;
        const k = i - base;
        const a = k * OURO + c.t * 0.12;
        const raio = c.raio * 1.05 * x ** 0.78;
        const s = c.u * 3 + raio * 0.4;
        carimbo(g, PETALA, cx + Math.cos(a) * raio, cy + Math.sin(a) * raio, s * (1 + 0.07 * c.pulso), a + Math.PI / 2, de(tons, k));
      }
    },
  },

  roma: {
    queda: 0.08,
    enfeite: (g, x, y, s, giro, cor) => carimbo(g, SEMENTE, x, y, s * 0.6, giro, cor),
    // A fruta estoura de novo a cada batida.
    festa: (c) => {
      const { g, cx, cy, b } = c;
      raiar(c, 22, [VERMELHO, '#B50B22'], c.t * 0.25);
      const vida = 5;
      for (let j = vida; j >= 0; j--) {
        const k = Math.floor(b) - j;
        const x = (b - k) / (vida + 1);
        const raio = c.raio * 1.15 * solta(x * 0.8);
        const n = 15;
        for (let i = 0; i < n; i++) {
          const a = ((i + (k & 1) * 0.5) / n) * TAU + k * 0.13;
          carimbo(g, SEMENTE, cx + Math.cos(a) * raio, cy + Math.sin(a) * raio, c.u * 2 + raio * 0.11, a - Math.PI / 2, de([BRANCO, ROSA, AMARELO, MAR], k));
        }
      }
    },
  },

  uvas: {
    queda: 0.05,
    enfeite: (g, x, y, s, giro, cor) => bola(g, x, y, s * 0.6, cor),
    // Doze uvas em roda, como as horas. No último minuto amadurece uma a cada quatro segundos.
    antes: (c) => {
      const prontas = Math.max(0, Math.min(12, (60 - c.r) / 4));
      relogioDeUvas(c, (x, y, s, i) => {
        const viva = solta(prontas - i);
        bola(c.g, x, y, s * (0.42 + 0.58 * viva) * (1 + 0.1 * c.pulso * viva), viva > 0 ? misturar('#8B52E8', '#C9A6FF', viva) : '#8B52E8');
        if (viva > 0.5) bola(c.g, x - s * 0.3, y - s * 0.32, s * 0.2 * viva, BRANCO);
      });
    },
    // Cada batida morde uma uva, e a cor dela toma a tela.
    festa: (c) => {
      const { g, b } = c;
      pintar(c, ROXO);
      const tons = [ROSA, AZUL, AMARELO, ROXO, BRANCO, VERDE, VERMELHO];
      const lugar = [];
      relogioDeUvas(c, (x, y, s) => lugar.push([x, y, s]));
      const agora = Math.floor(b);
      for (let j = 9; j >= 0; j--) {
        const k = agora - j;
        const [x, y] = lugar[mod(k, 12)];
        bola(g, x, y, c.raio * 2.3 * ((b - k) / 10) ** 0.85, de(tons, k));
      }
      lugar.forEach(([x, y, s], i) => {
        const vez = mod(agora, 12) === i;
        const m = s * (vez ? 1.1 + 0.55 * c.pulso : 1);
        bola(g, x, y, m * 1.14, MAR);
        bola(g, x, y, m, vez ? BRANCO : '#A46BFF');
        bola(g, x - m * 0.3, y - m * 0.32, m * 0.2, vez ? ROXO : BRANCO);
      });
    },
  },

  branca: {
    queda: 0.03,
    enfeite: (g, x, y, s, giro, cor) => carimbo(g, ESTRELA, x, y, s * 0.8, giro * 0.4, cor),
    // O calçadão visto do meio de um redemoinho, em preto e branco.
    festa: (c) => {
      const { g, cx, cy, t } = c;
      const pontas = 9;
      const passos = Math.round(54 + 42 * c.q);
      tunel(c, 11, tranco(c.b, 1.8) * 0.5, 1.3, (raio, k) => {
        g.fillStyle = mod(k, 16) === 0 ? de(CORES, Math.floor(k / 16)) : k & 1 ? MAR : BRANCO;
        g.beginPath();
        for (let i = 0; i <= passos; i++) {
          const a = (i / passos) * TAU;
          const z = raio * 1.12 * (1 + (0.05 + 0.05 * c.grave) * Math.sin(a * pontas + t * 1.5 + k * 0.45));
          g.lineTo(cx + Math.cos(a) * z, cy + Math.sin(a) * z);
        }
        g.fill();
      });
    },
  },

  fitas: {
    queda: 0.04,
    enfeite: (g, x, y, s, giro, cor) => carimbo(g, LACO, x, y, s * 0.95, giro * 0.5, cor),
    // As fitas do gradil da igreja, todas ao vento.
    festa: (c) => {
      const { g, w, h, t, b } = c;
      pintar(c, '#E5007D');
      const larga = Math.max(26, w / 30);
      const n = Math.ceil(w / larga) + 3;
      const tons = [AMARELO, AZUL, BRANCO, VERDE, LARANJA, ROXO, '#00B5BF', VERMELHO, ROSA];
      const sopro = (0.5 + 0.7 * c.pulso) * larga * 1.5;
      const puxa = tranco(b, 1.6) * 0.8;
      const passos = Math.round(9 + 7 * c.q);
      for (const camada of [0, 1]) {
        for (let i = -1; i < n; i++) {
          if ((i & 1) !== camada) continue;
          const x0 = (i + 0.1) * larga;
          const fim = h * (0.8 + 0.35 * acaso(i + 40));
          const onda = (y) => Math.sin((y / h) * 5.5 - puxa * 1.6 + i * 0.55) * sopro * (y / h) + Math.sin(t * 1.3 + i) * larga * 0.35 * (y / h);
          g.fillStyle = de(tons, i * 2 + camada);
          g.beginPath();
          for (let k = 0; k <= passos; k++) { const y = (k / passos) * fim; g.lineTo(x0 + onda(y), y); }
          g.lineTo(x0 + larga * 0.4 + onda(fim), fim - larga * 0.5);
          for (let k = passos; k >= 0; k--) { const y = (k / passos) * fim; g.lineTo(x0 + larga * 0.8 + onda(y), y); }
          g.fill();
          // Os três nós.
          g.fillStyle = MAR;
          for (const no of [0.2, 0.27, 0.34]) { const y = fim * no; g.fillRect(x0 - larga * 0.06 + onda(y), y, larga * 0.92, larga * 0.16); }
        }
      }
    },
  },

  chinelos: {
    queda: 0.05,
    enfeite: (g, x, y, s, giro, cor, i) => chinelo(g, x, y, s * 0.95, giro * 0.5, cor, misturar(cor, MAR, 0.35), i & 1 ? 1 : -1),
    festa: (c) => {
      const { g, b } = c;
      pintar(c, LARANJA);
      const pares = [[AZUL, BRANCO], [BRANCO, ROSA], [VERDE, AMARELO], [MAR, ROSA], [AMARELO, AZUL], [ROXO, AMARELO], ['#00B5BF', BRANCO]];
      const passo = c.u * (34 - 6 * c.q);
      const s = passo * 0.29;
      malha(c, passo, (x, y, i, j) => {
        const lado = (i + j) & 1;
        const f = mod(b + lado * 0.5, 1);
        const pulo = 4 * f * (1 - f);
        const amassa = 1 - 0.16 * Math.max(0, 1 - Math.min(f, 1 - f) * 9);
        const [sola, tira] = de(pares, i * 3 + j * 5);
        g.fillStyle = '#D44A00';
        g.beginPath();
        g.ellipse(x, y + s * 1.02, s * (1.05 - 0.4 * pulo), s * (0.24 - 0.1 * pulo), 0, 0, TAU);
        g.fill();
        const cima = y - pulo * passo * 0.42;
        const giro = (lado ? 1 : -1) * 0.16 * pulo;
        chinelo(g, x - s * 0.52, cima, s * amassa, giro - 0.1, sola, tira, 1);
        chinelo(g, x + s * 0.52, cima, s * amassa, giro + 0.1, sola, tira, -1);
      });
    },
  },

  brinde: {
    queda: -0.07,
    enfeite: (g, x, y, s, giro, cor) => argola(g, x, y, s * 0.5, Math.max(2, s * 0.16), cor),
    festa: (c) => {
      const { g, w, h, t, b } = c;
      pintar(c, '#F3D37A');
      const n = Math.round(34 + 40 * c.q);
      for (let i = 0; i < n; i++) {
        const s = c.u * (0.8 + 4 * acaso(i) ** 2);
        const y = h * 1.1 - mod(acaso(i + 31) + t * (0.1 + 0.16 * acaso(i + 7)) + tranco(b) * 0.045, 1) * h * 1.25;
        const x = acaso(i + 90) * w + Math.sin(t * 2 + i) * s * 0.8;
        argola(g, x, y, s, Math.max(2, s * 0.24), i % 5 ? BRANCO : LARANJA);
      }
      // Um esguicho de espuma por batida.
      for (let j = 0; j < 3; j++) {
        const k = Math.floor(b) - j;
        const s = b - k;
        for (let i = 0; i < 16; i++) {
          const a = -Math.PI / 2 + (acaso(k * 17 + i) - 0.5) * 1.7;
          const forca = h * (0.55 + 0.4 * acaso(k * 7 + i + 3));
          bola(g, c.cx + Math.cos(a) * forca * s * 0.62, h + Math.sin(a) * forca * s * 0.95 + h * 0.21 * s * s, c.u * (2.6 - 0.7 * s), i % 4 ? BRANCO : '#FFB000');
        }
      }
      // Taças que se inclinam e brindam em pares.
      const pares = Math.max(2, Math.round(w / (c.u * 46)));
      const alto = c.u * 25;
      const bate = 0.5 - 0.5 * Math.cos(Math.PI * tranco(b, 1.8));
      for (let i = 0; i < pares * 2; i++) {
        const lado = i & 1 ? -1 : 1;
        const x = ((Math.floor(i / 2) + 0.5) / pares) * w - lado * alto * (0.62 - 0.26 * bate);
        const y = h - alto * 0.72 - alto * 0.1 * bate;
        const giro = lado * 0.36 * bate;
        carimbo(g, TACA, x, y, alto * 1.08, giro, MAR);
        carimbo(g, TACA, x, y, alto, giro, BRANCO);
        carimbo(g, VINHO, x, y, alto, giro, i % 4 < 2 ? '#FFB000' : ROSA);
      }
      g.fillStyle = BRANCO;
      const bolhas = Math.ceil(w / (c.u * 9)) + 1;
      for (let i = 0; i < bolhas; i++) bola(g, i * c.u * 9, h + c.u * 2, c.u * (5.5 + 2.2 * acaso(i) + 2.4 * c.pulso), BRANCO);
    },
  },

  dinheiro: {
    queda: 0.06,
    enfeite: (g, x, y, s, giro, cor) => cedula(g, x, y, s * 0.95, giro * 0.6, 1, cor, misturar(cor, MAR, 0.25)),
    festa: (c) => {
      const { g, w, h, t, b } = c;
      raiar(c, 18, ['#B9E51B', '#A3CF0E'], -c.t * 0.18);
      const notas = [[VERDE, BRANCO], [MAR, '#B9E51B'], [BRANCO, VERDE], [AMARELO, MAR], [ROXO, ROSA]];
      const colunas = Math.max(4, Math.round(w / (c.u * (30 - 8 * c.q))));
      const linhas = Math.max(5, Math.round(h / (c.u * (24 - 5 * c.q))));
      const larga = w / colunas;
      // Cai em bloco, uma linha por batida.
      const cai = tranco(b, 1.7);
      for (let i = 0; i < colunas; i++) {
        const passo = h / linhas;
        const desce = mod(cai * (i & 1 ? 1 : 0.5), 1);
        const base = Math.floor(cai * (i & 1 ? 1 : 0.5));
        for (let j = -1; j <= linhas; j++) {
          const k = j - base;
          const id = i * 31 + k * 17;
          const x = (i + 0.5) * larga + (acaso(id) - 0.5) * larga * 0.35;
          const y = (j + desce + 0.5) * passo;
          const vira = Math.cos(t * (1.6 + acaso(id + 3) * 2.4) + id);
          const [corpo, tinta] = de(notas, id);
          cedula(g, x, y, larga * 0.44 * (1 + 0.08 * c.pulso), (acaso(id + 9) - 0.5) * 1.1, Math.abs(vira) < 0.08 ? 0.08 : vira, corpo, tinta);
        }
      }
    },
  },

  viagem: {
    queda: 0,
    enfeite: (g, x, y, s, giro, cor) => carimbo(g, AVIAO, x, y, s, giro, cor),
    // Aviões cruzando o céu, sempre para algum lugar.
    antes: (c) => {
      const { g, w, h, t } = c;
      const cor = misturar(c.cor, BRANCO, 0.35);
      const n = Math.round(5 + 8 * c.forca);
      const folga = c.u * 50;
      g.strokeStyle = cor;
      g.lineWidth = Math.max(1.5, c.u * 0.35);
      for (let i = 0; i < n; i++) {
        const vai = i & 1 ? 1 : -1;
        const x = mod(acaso(i) + t * (0.02 + 0.02 * acaso(i + 5)), 1) * (w + folga * 2) - folga;
        const px = vai > 0 ? x : w - x;
        const y = h * (0.1 + 0.62 * acaso(i + 20)) - Math.sin((x / w) * Math.PI) * h * 0.06;
        const s = c.u * (2.2 + 2 * acaso(i + 8));
        g.setLineDash([s * 0.7, s * 0.7]);
        g.beginPath(); g.moveTo(px - vai * s * 1.6, y); g.lineTo(px - vai * s * 11, y + s * 0.8); g.stroke();
        g.setLineDash([]);
        carimbo(g, AVIAO, px, y, s, vai * Math.PI / 2, cor);
      }
    },
    // Sol de praia com aviões em órbita.
    festa: (c) => {
      const { g, w, h, cx, cy, t, b } = c;
      raiar(c, 28, ['#00B5BF', '#00A0AA'], t * 0.1);
      const sol = c.u * (40 + 5 * c.pulso);
      for (const [k, cor] of [[1.34, LARANJA], [1.17, ROSA], [1, AMARELO]]) bola(g, cx, cy, sol * k, cor);
      g.save();
      g.beginPath(); g.arc(cx, cy, sol, 0, TAU); g.clip();
      g.fillStyle = LARANJA;
      const f = mod(tranco(b) * 0.5, 1);
      for (let i = 0; i < 7; i++) { const x = (i + f) / 7; g.fillRect(cx - sol, cy + sol * (x * 1.1 - 0.05), sol * 2, sol * 0.1 * x); }
      g.restore();
      const rx = w * 0.5;
      const ry = h * 0.42;
      [[0.62, 1, 3, BRANCO], [0.86, -1, 4, MAR], [1.12, 1, 6, AMARELO]].forEach(([k, sentido, n, cor], anel) => {
        g.strokeStyle = cor;
        g.lineWidth = c.u * 0.5;
        g.setLineDash([c.u * 1.6, c.u * 1.6]);
        g.lineDashOffset = -sentido * t * c.u * 6;
        g.beginPath(); g.ellipse(cx, cy, rx * k, ry * k, 0, 0, TAU); g.stroke();
        g.setLineDash([]);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + sentido * (tranco(b, 1.3) * 0.16 + anel);
          const dx = -Math.sin(a) * rx * sentido;
          const dy = Math.cos(a) * ry * sentido;
          carimbo(g, AVIAO, cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, c.u * (5 + anel * 1.4), Math.atan2(dy, dx) + Math.PI / 2, cor);
        }
      });
      const amp = c.u * (2.4 + 3 * c.pulso);
      faixas(g, w, h, { topo: h * 0.86, amp, comp: Math.max(220, w / 5), fase: t * 2, grossura: Math.max(16, h * 0.04), cores: [MAR, BRANCO] });
    },
  },

  cristal: {
    queda: 0.04,
    enfeite: (g, x, y, s, giro, cor) => cubo(g, x, y, s * 0.6, giro * 0.5, [misturar(cor, BRANCO, 0.6), cor, misturar(cor, MAR, 0.18)]),
    // Túnel de cristal: a cada quatro compassos muda o número de lados.
    festa: (c) => {
      const { g, cx, cy, t, b } = c;
      const lados = de([4, 6, 3, 8], Math.floor(b / 16));
      const tons = [MAR, '#C7D5E3', BRANCO, '#00B5BF', MAR, BRANCO, '#E5007D', '#C7D5E3'];
      const n = Math.round(11 + 5 * c.q);
      tunel(c, n, tranco(b, 1.5), 1.55, (raio, k) => {
        g.fillStyle = de(tons, k);
        poligono(g, cx, cy, raio * (lados === 3 ? 2.1 : lados === 4 ? 1.5 : 1.2), lados, k * 0.17 + t * 0.35);
        g.fill();
      });
      for (let j = 0; j < 4; j++) {
        const k = Math.floor(b) - j;
        const x = (b - k) / 4;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + k * 0.9;
          const raio = c.raio * solta(x * 0.75);
          cubo(g, cx + Math.cos(a) * raio, cy + Math.sin(a) * raio, c.u * (2 + 5 * x), a + t, [BRANCO, '#C7D5E3', '#8FA6BF']);
        }
      }
    },
  },

  frevo: {
    queda: 0.045,
    enfeite: (g, x, y, s, giro, cor) => sombrinha(g, x, y, s * 0.95, giro, [cor, misturar(cor, BRANCO, 0.45)]),
    festa: (c) => {
      const { g, b } = c;
      pintar(c, '#B79CFF');
      const jogos = [[AZUL, AMARELO, VERMELHO, VERDE], [VERMELHO, BRANCO], [VERDE, AMARELO], [AZUL, BRANCO, ROSA, BRANCO], [ROXO, AMARELO]];
      const passo = c.u * (44 - 10 * c.q);
      malha(c, passo, (x, y, i, j) => {
        const lado = (i + j) & 1 ? 1 : -1;
        const gira = lado * tranco(b, 1.5) * (TAU / 8);
        const s = passo * 0.47 * (0.88 + 0.2 * (lado > 0 ? c.pulso : 1 - mod(b + 0.5, 1)));
        sombrinha(g, x, y + lado * c.u * 2.2 * c.pulso, s, gira, de(jogos, i * 2 + j * 3));
      });
    },
  },

  raios: {
    queda: 0.03,
    enfeite: (g, x, y, s, giro, cor) => carimbo(g, ESTRELA, x, y, s, giro * 0.3, cor),
    festa: (c) => {
      const { g, cx, cy, b } = c;
      const passo = tranco(b, 1.8);
      raiar(c, 14, CORES, passo * (TAU / 28));
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU - passo * 0.2;
        const raio = c.u * (52 + 5 * c.pulso);
        carimbo(g, ESTRELA, cx + Math.cos(a) * raio * Math.max(1, c.w / c.h * 0.8), cy + Math.sin(a) * raio, c.u * (7 + 5 * c.pulso), -a, i & 1 ? BRANCO : MAR);
      }
    },
  },

  disco: {
    queda: 0.03,
    enfeite: (g, x, y, s, giro, cor) => { argola(g, x, y, s * 0.55, s * 0.4, cor); },
    // Vinil girando a 33 rotações, com ondas de cor saindo da borda.
    festa: (c) => {
      const { g, cx, cy, t, b } = c;
      tunel(c, 6, tranco(b, 1.6) * 0.5, 1, (raio, k) => bola(g, cx, cy, raio * 1.25, de(CORES, k)));
      const s = c.u * (47 + 3 * c.pulso);
      bola(g, cx, cy, s, MAR);
      g.strokeStyle = '#25396E';
      g.lineWidth = Math.max(1, c.u * 0.35);
      for (let i = 1; i < 9; i++) { g.beginPath(); g.arc(cx, cy, s * (0.42 + i * 0.062), 0, TAU); g.stroke(); }
      const gira = t * (33.3 / 60) * TAU;
      g.fillStyle = '#25396E';
      for (const a of [gira, gira + Math.PI]) { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, s * 0.97, a, a + 0.32); g.fill(); }
      raiar(c, 8, [AMARELO, VERMELHO], gira, s * 0.4);
    },
  },

  confete: {
    queda: 0.06,
    enfeite: (g, x, y, s, giro, cor) => { g.save(); g.translate(x, y); g.rotate(giro); g.fillStyle = cor; g.fillRect(-s * 0.5, -s * 0.24, s, s * 0.48); g.restore(); },
    festa: (c) => {
      const { g, w, h, t, b } = c;
      pintar(c, de([AZUL, ROXO, VERMELHO, VERDE], Math.floor(b / 16)));
      const tons = [AMARELO, BRANCO, ROSA, '#00B5BF', LARANJA, MAR];
      // Serpentinas.
      g.lineCap = 'round';
      const fitas = Math.max(4, Math.round(w / (c.u * 24)));
      for (let i = 0; i < fitas; i++) {
        g.strokeStyle = de(tons, i);
        g.lineWidth = c.u * 1.5;
        g.beginPath();
        const x0 = ((i + 0.5) / fitas) * w;
        const desce = mod(acaso(i + 70) + t * 0.09, 1) * h * 1.7 - h * 0.7;
        for (let k = 0; k <= 60; k++) g.lineTo(x0 + Math.sin(k * 0.36 + t * 2 + i) * c.u * (3 + 2 * c.pulso), desce + (k / 60) * h * 0.62);
        g.stroke();
      }
      const n = Math.round(70 + 90 * c.q);
      const cai = tranco(b, 1.5) * 0.05;
      for (let i = 0; i < n; i++) {
        const y = mod(acaso(i + 200) + t * (0.05 + 0.08 * acaso(i + 1)) + cai, 1) * h * 1.15 - h * 0.07;
        const x = acaso(i + 400) * w + Math.sin(t * 1.4 + i) * c.u * 3;
        g.save();
        g.translate(x, y);
        g.rotate(i + t * (1 + acaso(i)));
        g.scale(1, Math.cos(t * (3 + 4 * acaso(i + 6)) + i));
        g.fillStyle = de(tons, i);
        g.fillRect(-c.u * 1.3, -c.u * 0.8, c.u * 2.6, c.u * 1.6);
        g.restore();
      }
    },
  },

  globo: {
    queda: -0.03,
    enfeite: (g, x, y, s, giro, cor) => { g.fillStyle = cor; poligono(g, x, y, s * 0.6, 4, giro * 0.5 + Math.PI / 4); g.fill(); },
    // Globo de espelhos e as luzes dele correndo pelo salão.
    festa: (c) => {
      const { g, w, cx, t, b } = c;
      pintar(c, MAR);
      const tons = [AMARELO, ROSA, AZUL, VERDE, BRANCO, VERMELHO, ROXO];
      const topo = c.h * 0.2;
      const luzes = 8;
      for (let i = 0; i < luzes; i++) {
        const a = Math.PI * (0.06 + 0.88 * mod((i + tranco(b, 1.4) * 0.5) / luzes, 1));
        g.fillStyle = misturar(MAR, de(tons, i - Math.floor(tranco(b) * 0.5 + 1e-6)), 0.62);
        g.beginPath();
        g.moveTo(cx, topo);
        g.lineTo(cx + Math.cos(a - 0.07) * c.raio * 2.4, topo + Math.sin(a - 0.07) * c.raio * 2.4);
        g.lineTo(cx + Math.cos(a + 0.07) * c.raio * 2.4, topo + Math.sin(a + 0.07) * c.raio * 2.4);
        g.fill();
      }
      const n = Math.round(26 + 34 * c.q);
      for (let i = 0; i < n; i++) {
        const x = mod(acaso(i) + t * 0.035 * (i & 1 ? 1 : -1), 1) * w * 1.1 - w * 0.05;
        const y = c.h * acaso(i + 60);
        g.fillStyle = de(tons, i + Math.floor(b));
        g.beginPath(); g.ellipse(x, y, c.u * (1.6 + 1.6 * c.pulso), c.u * (1 + c.pulso), 0.4, 0, TAU); g.fill();
      }
      const s = c.u * (19 + 1.5 * c.pulso);
      g.fillStyle = BRANCO;
      g.fillRect(cx - c.u * 0.4, 0, c.u * 0.8, topo);
      bola(g, cx, topo, s * 1.05, BRANCO);
      const fileiras = 7;
      for (let j = 0; j < fileiras; j++) {
        const y0 = -Math.cos((j / fileiras) * Math.PI) * s;
        const y1 = -Math.cos(((j + 1) / fileiras) * Math.PI) * s;
        const meia = Math.sin(((j + 0.5) / fileiras) * Math.PI) * s;
        for (let i = 0; i < 16; i++) {
          const a0 = mod((i / 16) * TAU + t * 0.7, TAU);
          if (a0 > Math.PI) continue;
          const x0 = -Math.cos(a0) * meia;
          const x1 = -Math.cos(Math.min(Math.PI, a0 + TAU / 16)) * meia;
          g.fillStyle = acaso(i * 7 + j * 13 + Math.floor(b * 2)) > 0.72 ? BRANCO : misturar(MAR, de(tons, i + j), 0.75);
          g.fillRect(cx + x0 + 0.5, topo + y0 + 0.5, Math.max(0, x1 - x0 - 1), Math.max(0, y1 - y0 - 1));
        }
      }
    },
  },

  plateia: {
    queda: 0.03,
    enfeite: (g, x, y, s, giro, cor) => carimbo(g, ESTRELA, x, y, s, giro * 0.3, cor),
    // Luz de show por cima, gente pulando por baixo.
    festa: (c) => {
      const { g, w, h, t, b } = c;
      const base = de([VERMELHO, AZUL, ROXO, VERDE], Math.floor(b / 16));
      pintar(c, base);
      const tons = [AMARELO, ROSA, BRANCO, LARANJA];
      for (let i = 0; i < 6; i++) {
        const x = ((i + 0.5) / 6) * w;
        const a = Math.PI / 2 + Math.sin(Math.PI * tranco(b, 1.3) * 0.5 + i * 1.1) * 0.62;
        g.fillStyle = misturar(base, de(tons, i), 0.72);
        g.beginPath();
        g.moveTo(x, -h * 0.05);
        g.lineTo(x + Math.cos(a - 0.12) * h * 1.6, Math.sin(a - 0.12) * h * 1.6);
        g.lineTo(x + Math.cos(a + 0.12) * h * 1.6, Math.sin(a + 0.12) * h * 1.6);
        g.fill();
      }
      g.lineCap = 'round';
      for (let fila = 0; fila < 3; fila++) {
        const s = c.u * (6 + fila * 2.2);
        const cor = [misturar(MAR, base, 0.45), misturar(MAR, base, 0.22), MAR][fila];
        const n = Math.ceil(w / (s * 2.1)) + 2;
        const y0 = h * (0.8 + fila * 0.085);
        g.fillStyle = cor;
        g.strokeStyle = cor;
        g.lineWidth = s * 0.42;
        g.fillRect(0, y0 + s * 1.5, w, h);
        for (let i = -1; i < n; i++) {
          const f = mod(b + ((i + fila) & 1) * 0.5, 1);
          const pulo = 4 * f * (1 - f) * s * 0.85;
          const x = (i + (fila & 1) * 0.5) * s * 2.1 + Math.sin(t + i * 3) * s * 0.15;
          const y = y0 - pulo;
          const bate = Math.sin(t * 2.2 + i * 2) * 0.25;
          bola(g, x, y, s * 0.55, cor);
          g.beginPath();
          g.moveTo(x - s * 0.5, y + s * 1.7); g.lineTo(x - s * 0.72, y + s * 0.7); g.lineTo(x - s * (0.7 + bate), y - s * 1.25);
          g.moveTo(x + s * 0.5, y + s * 1.7); g.lineTo(x + s * 0.72, y + s * 0.7); g.lineTo(x + s * (0.7 - bate), y - s * 1.25);
          g.moveTo(x, y + s * 1.1); g.lineTo(x, y + s * 2.6);
          g.stroke();
        }
      }
    },
  },

  coracao: {
    queda: -0.04,
    enfeite: (g, x, y, s, giro, cor) => carimbo(g, CORACAO, x, y, s * 0.8, Math.sin(giro) * 0.4, cor),
    // Corações dentro de corações, com a batida dupla de um de verdade.
    festa: (c) => {
      const { g, cx, cy, b } = c;
      const tons = [VERMELHO, ROSA, BRANCO, '#B50B22', ROSA, AMARELO];
      const f = mod(b, 1);
      const bate = Math.exp(-f * 9) + 0.6 * Math.exp(-Math.abs(f - 0.28) * 14);
      tunel(c, 8, tranco(b, 1.2) * 0.5, 1.35, (raio, k) => carimbo(g, CORACAO, cx, cy + raio * 0.06, raio * 1.75 * (1 + 0.06 * bate), 0, de(tons, k)));
    },
  },
};

/** Raios saindo do centro. Com `ate`, vira um disco. */
function raiar(c, n, tons, giro, ate = c.raio * 1.4) {
  const { g, cx, cy } = c;
  for (let i = 0; i < n * (tons.length > 2 ? 1 : 2); i++) {
    const total = n * (tons.length > 2 ? 1 : 2);
    const a = (i / total) * TAU + giro;
    g.fillStyle = de(tons, i);
    g.beginPath();
    g.moveTo(cx, cy);
    if (ate < c.raio) g.arc(cx, cy, ate, a, a + TAU / total + 0.01);
    else { g.lineTo(cx + Math.cos(a) * ate * 1.2, cy + Math.sin(a) * ate * 1.2); g.lineTo(cx + Math.cos(a + TAU / total + 0.01) * ate * 1.2, cy + Math.sin(a + TAU / total + 0.01) * ate * 1.2); }
    g.fill();
  }
}

function relogioDeUvas(c, fn) {
  const s = c.u * 5.4;
  const rx = Math.min(c.w * 0.5 - s * 1.5, c.h * 0.78);
  const ry = Math.min(c.h * 0.36, c.w * 0.86);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU - Math.PI / 2;
    fn(c.cx + Math.cos(a) * rx, c.cy + Math.sin(a) * ry, s, i);
  }
}

export const NOMES_DE_CENA = Object.keys(CENAS);
export const cenaPorNome = (nome) => CENAS[nome] ?? CENAS.confete;

/** Completa o contexto com as medidas que todas as cenas usam. */
export function contexto(base) {
  const { w, h } = base;
  return { calma: 1, abre: 1, q: 1, forca: 1, ...base, u: Math.min(w, h * 1.15) / 100, cx: w / 2, cy: h * 0.47, raio: Math.hypot(w, h) / 2 };
}

/** Antes do drop: os enfeites passeiam pela tela, mais numerosos conforme a hora chega. */
export function desenharAntes(c, nome) {
  const cena = cenaPorNome(nome);
  if (cena.antes) { cena.antes(c); return; }
  const { g, w, h, t } = c;
  const cor = misturar(c.cor, c.cor === BRANCO ? AZUL : BRANCO, c.cor === BRANCO ? 0.2 : 0.32);
  const sombra = misturar(c.cor, MAR, c.cor === BRANCO ? 0.1 : 0.13);
  const n = Math.round((7 + 24 * c.forca) * (0.6 + 0.4 * c.q));
  for (let i = 0; i < n; i++) {
    const s = c.u * (2.1 + 3.2 * acaso(i + 11)) * (1 + 0.14 * c.pulso);
    const anda = mod(acaso(i) + t * cena.queda * (0.6 + 0.8 * acaso(i + 50)), 1);
    const x = acaso(i + 9) * w + Math.sin(t * 0.7 + i * 2) * c.u * 4;
    cena.enfeite(g, x, anda * (h + s * 4) - s * 2, s, i + t * (0.3 + 0.5 * acaso(i + 3)) * (i & 1 ? 1 : -1), i % 3 ? cor : sombra, i);
  }
}

/** Enfeites surfando a crista de uma das sete ondas. */
export function desenharNaCrista(c, nome, { topo, amp, comp, fase, cor }) {
  const cena = cenaPorNome(nome);
  const n = Math.max(5, Math.round(c.w / (c.u * 24)));
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * c.w + Math.sin(c.t * 2 + i) * c.u * 2;
    const s = c.u * (4.6 + 2 * acaso(i));
    cena.enfeite(c.g, x, topo + amp * crista(x, comp, fase) + s * 0.4, s, Math.sin(c.t * 5 + i * 2) * 0.6, cor, i);
  }
}

const TROCA = 16; // batidas por bloco

/** Depois do drop: três blocos da cena da música, um do calçadão colorido, e recomeça. */
export function desenharFesta(c, nome) {
  const cena = cenaPorNome(nome);
  const bloco = Math.floor(c.b / TROCA);
  const qual = (k) => (k >= 0 && k % 4 === 3 ? CENAS.ondas : cena);
  const atual = qual(bloco);
  const antes = qual(bloco - 1);
  const x = c.b - bloco * TROCA;
  if (atual !== antes && x < 1.5 && bloco > 0) {
    antes.festa(c);
    c.g.save();
    c.g.beginPath();
    c.g.arc(c.cx, c.cy, c.raio * 1.1 * solta(x / 1.5), 0, TAU);
    c.g.clip();
    atual.festa(c);
    c.g.restore();
  } else atual.festa(c);
}

/**
 * Fogos: uma salva cheia nas dezesseis primeiras batidas, depois um a cada duas,
 * e uma salva nova a cada troca de cena.
 */
export function desenharFogos(c) {
  const { g, w, h, b } = c;
  if (b < 0) return;
  const vida = 4.2; // batidas
  g.lineCap = 'round';
  for (let k = Math.max(0, Math.floor(b - vida)); k <= b; k++) {
    const salva = k < 16 ? (k % 4 === 0 ? 3 : 2) : k % TROCA === 0 ? 3 : k % 2 ? 0 : 1;
    for (let j = 0; j < salva; j++) {
      const id = k * 11 + j * 5;
      const x = (b - k - j * 0.22) / vida;
      if (x <= 0 || x >= 1) continue;
      const px = w * (0.1 + 0.8 * mod(acaso(id) + j * 0.37, 1));
      const py = h * (0.08 + 0.42 * acaso(id + 2));
      estourar(c, px, py, c.u * (15 + 13 * acaso(id + 4)), x, id);
    }
  }
}

function estourar({ g, u, q }, x0, y0, tamanho, x, id) {
  const tons = [AMARELO, BRANCO, ROSA, '#00B5BF', LARANJA, VERDE];
  const cor = de(tons, id);
  const n = Math.round((14 + 10 * acaso(id + 1)) * (0.6 + 0.4 * q));
  // A ponta corre na frente e o rabo alcança: no fim o traço some sozinho.
  const abre = tamanho * solta(x * 1.6);
  const rabo = tamanho * solta(x) ** 2;
  if (rabo >= abre * 0.985) return;
  const cai = tamanho * 0.5 * x * x;
  const fina = u * 1.5 * (1 - x) ** 0.7;
  const tipo = id % 3;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + acaso(id + 8);
    const k = tipo === 1 && i & 1 ? 0.55 : 1;
    g.moveTo(x0 + Math.cos(a) * rabo * k, y0 + Math.sin(a) * rabo * k + cai);
    g.lineTo(x0 + Math.cos(a) * abre * k, y0 + Math.sin(a) * abre * k + cai);
  }
  g.strokeStyle = MAR;
  g.lineWidth = fina * 2.3;
  g.stroke();
  g.strokeStyle = cor;
  g.lineWidth = fina;
  g.stroke();
  if (tipo === 2) for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + acaso(id + 8);
    bola(g, x0 + Math.cos(a) * abre * 1.1, y0 + Math.sin(a) * abre * 1.1 + cai, fina * 1.1, de(tons, id + 2));
  }
}
