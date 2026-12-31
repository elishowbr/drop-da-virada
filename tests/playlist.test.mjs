import test from 'node:test';
import assert from 'node:assert/strict';
import { LIMITE, escreverLista, juntarLista, lerLinks, lerLista, listaValida } from '../js/playlist.js';

const A = 'JRfuAukYTKg';
const B = 'Qr0-7Ds79zo';
const C = '_ovdm2yX4MA';
const video = (v, drop = null) => ({ id: `id-${v}`, tipo: 'youtube', video: v, nome: v, drop, dur: null });
const arquivo = { id: 'x', tipo: 'arquivo', nome: 'Minha festa', drop: 12.5, dur: 200 };

test('lê vários links e devolve o que não é', () => {
  const r = lerLinks(`https://youtu.be/${A}\n\n  Time: https://www.youtube.com/watch?v=${B} \nminha música preferida\n${C}\nhttps://exemplo.com/x`);
  assert.deepEqual(r.links.map((l) => l.video), [A, B, C]);
  assert.equal(r.sobra, 'minha música preferida\nhttps://exemplo.com/x');
  assert.deepEqual(lerLinks(`https://youtu.be/${A} https://youtu.be/${B}`).links.length, 2);
});

test('palavra de 11 letras no meio de uma frase não vira vídeo', () => {
  assert.deepEqual(lerLinks('tocar Adicionando hoje'), { links: [], sobra: 'tocar Adicionando hoje' });
});

test('a lista vai e volta pelo endereço, sem os arquivos', () => {
  const itens = [video(A, 76.36), arquivo, video(B), video(C, 0)];
  const q = new URLSearchParams({ lista: escreverLista(itens) }).toString();
  assert.equal(q, `lista=${A}7636.${B}.${C}0`); // nada para o navegador escapar
  assert.deepEqual(lerLista(new URLSearchParams(q).get('lista')), [{ video: A, drop: 76.36 }, { video: B, drop: null }, { video: C, drop: 0 }]);
});

test('lista malformada é ignorada por inteiro', () => {
  for (const s of [null, '', 'oi', `${A}76.4*${B}`, `${A}.`, `${A}7636,${B}`, `${A}<b>`, `${A}123456789`]) assert.deepEqual(lerLista(s), [], String(s));
});

test('lista repetida ou enorme tem teto', () => {
  assert.equal(lerLista(`${A}1.${A}2`).length, 1);
  const muitos = Array.from({ length: 80 }, (_, i) => `abcdefgh${String(i).padStart(3, '0')}`);
  assert.equal(lerLista(muitos.join('.')).length, LIMITE);
  assert.equal(juntarLista([arquivo], lerLista(muitos.join('.')), (r) => video(r.video, r.drop)).length, LIMITE);
});

test('juntar mantém o que é da pessoa e aceita o drop do link', () => {
  const junta = juntarLista([video(A, 10), arquivo, video(B, 5)], [{ video: A, drop: 76.36 }, { video: B, drop: null }, { video: C, drop: 1 }], (r) => video(r.video, r.drop));
  assert.deepEqual(junta.map((i) => [i.video ?? i.nome, i.drop]), [[A, 76.36], ['Minha festa', 12.5], [B, 5], [C, 1]]);
});

test('descarta o que não reconhece no que estava guardado', () => {
  assert.deepEqual(listaValida(null), []);
  assert.deepEqual(listaValida({}), []);
  assert.deepEqual(listaValida([video(A, 1), null, { id: 1 }, { ...video(B), video: 'curto' }, { ...arquivo, drop: 'x' }, arquivo]).map((i) => i.id), [`id-${A}`, 'x']);
});
