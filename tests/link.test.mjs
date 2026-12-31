import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { lerLink, minutos } from '../js/playlist.js';
import { CLASSICOS, classicoEm } from '../js/classicos.js';

test('lê os formatos de link do YouTube', () => {
  const v = 'JRfuAukYTKg';
  for (const s of [v, `https://www.youtube.com/watch?v=${v}`, `https://youtu.be/${v}?si=abc`, `m.youtube.com/watch?app=desktop&v=${v}`, `https://music.youtube.com/watch?v=${v}&list=x`, `https://youtube.com/shorts/${v}`]) {
    assert.equal(lerLink(s)?.video, v, s);
  }
  assert.equal(lerLink(`https://youtu.be/${v}?t=76`).inicio, 76);
  assert.equal(lerLink(`https://youtu.be/${v}?t=1m16s`).inicio, 76);
  for (const s of ['', 'oi', 'https://exemplo.com/watch?v=JRfuAukYTKg', 'https://youtube.com/@canal', 'javascript:alert(1)']) assert.equal(lerLink(s), null, s);
});

test('formata o ponto do drop', () => {
  assert.equal(minutos(61.94), '1:01,9');
  assert.equal(minutos(59.97), '1:00,0');
  assert.equal(minutos(0), '0:00,0');
});

test('clássicos têm código válido e drop plausível', () => {
  for (const c of CLASSICOS) {
    assert.match(c.video, /^[\w-]{11}$/);
    assert.ok(c.drop > 5 && c.drop < 600 && c.nome && c.artista, c.nome);
  }
  assert.equal(new Set(CLASSICOS.map((c) => c.video)).size, CLASSICOS.length);
});

test('as escolhidas para a virada abrem a lista, na ordem combinada', () => {
  assert.deepEqual(CLASSICOS.slice(0, 7).map((c) => c.nome), ['Innerbloom', 'Titanium', 'Time', 'The Nights', "Don't Stop Me Now", 'Shine On You Crazy Diamond', 'In the Air Tonight']);
  assert.ok(CLASSICOS.every((c, i) => (c.grupo === 'virada') === (i < 7)));
});

test('link antigo de um clássico corrigido abre no drop novo', () => {
  const corrigidos = CLASSICOS.filter((c) => c.antes);
  assert.ok(corrigidos.length);
  for (const c of corrigidos) {
    for (const velho of [c.antes].flat()) {
      assert.ok(Math.abs(velho - c.drop) > 0.1, c.nome);
      assert.equal(classicoEm(c.video, velho), c);
    }
    assert.equal(classicoEm(c.video, c.drop), c);
    assert.equal(classicoEm(c.video, c.drop + 5), undefined);
  }
});

test('o cache offline lista todos os módulos do site', () => {
  const sw = readFileSync('sw.js', 'utf8');
  for (const f of [...readdirSync('js').filter((x) => x.endsWith('.js')).map((x) => `js/${x}`), ...readdirSync('js/som').map((x) => `js/som/${x}`)]) assert.ok(sw.includes(`'${f}'`), f);
});
