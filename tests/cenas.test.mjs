import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Path2D = class { constructor(d) { assert.match(d, /^M/); } };
const { NOMES_DE_CENA, contexto, desenharAntes, desenharFesta, desenharFogos, desenharNaCrista } = await import('../js/cenas.js');
const { CORES } = await import('../js/calcadao.js');
const { MUSICAS } = await import('../js/musicas.js');
const { CLASSICOS, GRUPOS } = await import('../js/classicos.js');

/** Canvas de mentira: conta o que foi desenhado e recusa número inválido, raio negativo e cor malformada. */
function caderno() {
  const conta = { pilha: 0, tinta: 0 };
  const g = new Proxy({}, {
    get: (_, nome) => (...args) => {
      for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `${String(nome)}(${args})`);
      if (nome === 'arc') assert.ok(args[2] >= 0, `raio ${args[2]}`);
      if (nome === 'ellipse') assert.ok(args[2] >= 0 && args[3] >= 0, `raios ${args[2]} ${args[3]}`);
      if (nome === 'save') conta.pilha++;
      if (nome === 'restore') assert.ok(--conta.pilha >= 0);
      if (['fill', 'stroke', 'fillRect'].includes(nome)) conta.tinta++;
    },
    set: (_, nome, valor) => {
      if (nome === 'fillStyle' || nome === 'strokeStyle') assert.match(valor, /^#[0-9a-f]{6}$/i, `${nome} ${valor}`);
      if (typeof valor === 'number') assert.ok(Number.isFinite(valor), `${String(nome)} ${valor}`);
      return true;
    },
  });
  return { g, conta };
}

const TELAS = [[1920, 1080], [390, 844], [360, 200]];

test('toda música tem uma cena que existe', () => {
  for (const m of [...MUSICAS, ...CLASSICOS]) assert.ok(NOMES_DE_CENA.includes(m.visual), `${m.nome}: ${m.visual}`);
  for (const c of CLASSICOS) assert.ok(c.grupo in GRUPOS && c.bpm >= 60 && c.bpm <= 200, c.nome);
});

for (const nome of NOMES_DE_CENA) {
  test(`cena ${nome}: desenha da contagem até uma hora depois do drop`, () => {
    for (const [w, h] of TELAS) for (const q of [0.3, 1]) {
      const { g, conta } = caderno();
      const pronto = (r, bpm = 128) => contexto({ g, w, h, t: 100 - r, r, b: (-r * bpm) / 60, pulso: 0.5, grave: 0.7, cor: '#FFC91F', q });
      for (const r of [3600, 59.3, 20, 8.01]) desenharAntes(pronto(r), nome);
      desenharNaCrista(pronto(4.4), nome, { topo: h / 2, amp: 20, comp: 300, fase: 1, cor: CORES[2] });
      for (let r = 0; r > -40; r -= 0.37) {
        const antes = conta.tinta;
        desenharFesta(pronto(r), nome);
        desenharFogos(pronto(r));
        assert.ok(conta.tinta > antes, `nada desenhado a ${r}`);
      }
      desenharFesta(pronto(-3600), nome);
      assert.equal(conta.pilha, 0, 'save sem restore');
    }
  });
}
