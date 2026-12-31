import test from 'node:test';
import assert from 'node:assert/strict';
import { FUSOS, FONTES, cruzar, falta, medir, relogio, virada } from '../js/tempo.js';

const utc = (s) => Date.parse(s);

test('a virada de Brasília é às 03:00 UTC', () => {
  const v = virada(utc('2026-12-31T16:30:00Z'), -3);
  assert.equal(v.alvo, utc('2027-01-01T03:00:00Z'));
  assert.equal(v.ano, 2027);
  assert.equal(v.passou, false);
});

test('cada fuso vira na sua hora', () => {
  const agora = utc('2026-12-31T20:00:00Z');
  assert.deepEqual(FUSOS.map((f) => new Date(virada(agora, f.utc).alvo).toISOString().slice(11, 13)), ['02', '03', '04', '05']);
});

test('às 03:30 UTC Brasília já virou e Manaus ainda não', () => {
  const agora = utc('2027-01-01T03:30:00Z');
  assert.deepEqual(virada(agora, -3), { alvo: utc('2027-01-01T03:00:00Z'), ano: 2027, passou: true });
  assert.equal(virada(agora, -4).passou, false);
  assert.equal(virada(agora, -4).ano, 2027);
});

test('no exato milissegundo da virada já passou; um antes, não', () => {
  const alvo = utc('2027-01-01T03:00:00Z');
  assert.equal(virada(alvo, -3).passou, true);
  assert.equal(virada(alvo - 1, -3).passou, false);
});

test('doze horas depois começa a contagem do ano seguinte', () => {
  assert.equal(virada(utc('2027-01-01T15:00:00Z'), -3).ano, 2028);
});

test('relógio e contagem', () => {
  assert.equal(relogio(utc('2027-01-01T02:59:59.900Z'), -3), '23:59:59');
  assert.equal(falta(1).total, 1);
  assert.equal(falta(0).total, 0);
  assert.equal(falta(-50).total, 0);
  assert.deepEqual(falta(37673e3), { total: 37673, dias: 0, h: 10, m: 27, s: 53 });
});

function servidorFalso({ offset, ida, volta, inteiro }) {
  let local = 5000;
  return {
    relogioLocal: () => local,
    esperar: async (ms) => { local += ms; },
    buscar: async () => {
      local += ida();
      const s = local + offset;
      local += volta();
      const txt = inteiro ? `h=x\nts=${Math.floor(s / 1000)}.000\n` : (s / 1000).toFixed(3);
      return { ok: true, text: async () => txt };
    },
  };
}

test('fonte com milissegundos: erro dentro da margem', async () => {
  const offset = 1798734738950.4;
  let n = 0;
  const s = servidorFalso({ offset, ida: () => [180, 40, 22, 35, 21, 60, 30][n++ % 7], volta: () => 25 });
  const r = await medir(FONTES[0], s);
  assert.ok(Math.abs(r.offset - offset) <= r.margem + 1, `erro ${r.offset - offset}`);
  assert.ok(r.margem < 30);
});

test('fonte em segundos inteiros converge para menos de 100 ms', async () => {
  for (const fase of [0, 137, 499, 731, 999]) {
    const offset = 1798734738000 + fase;
    const s = servidorFalso({ offset, ida: () => 30, volta: () => 30, inteiro: true });
    const r = await medir(FONTES[1], { ...s, vezes: 9 });
    assert.ok(Math.abs(r.offset - offset) <= r.margem + 1);
    assert.ok(r.margem < 100, `margem ${r.margem} na fase ${fase}`);
  }
});

test('sem rede devolve null; amostras contraditórias usam a mais estreita', async () => {
  const r = await medir(FONTES[0], { buscar: async () => { throw new Error('offline'); }, vezes: 3 });
  assert.equal(r, null);
  const c = cruzar([{ t0: 0, t1: 10, de: 1000, ate: 1000 }, { t0: 0, t1: 100, de: 5000, ate: 5000 }]);
  assert.equal(c.margem, 5);
});
