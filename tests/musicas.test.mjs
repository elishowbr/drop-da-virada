import test from 'node:test';
import assert from 'node:assert/strict';
import { MUSICAS, dropDe, fimDe } from '../js/musicas.js';
import { compor } from '../js/som/compor.js';
import { acharDrop } from '../js/som/achar-drop.js';

const SR = 44100;
const rms = (x, a, b) => {
  let s = 0;
  for (let i = Math.round(a * SR); i < Math.round(b * SR); i++) s += x[i] * x[i];
  return Math.sqrt(s / ((b - a) * SR));
};

test('são duas marés de sete ondas, com ids, cores e cenas únicos', () => {
  assert.equal(MUSICAS.length, 14);
  assert.equal(MUSICAS.filter((m) => m.mare === 2).length, 7);
  for (const campo of ['id', 'nome', 'fundo', 'visual']) assert.equal(new Set(MUSICAS.map((m) => m[campo])).size, 14, campo);
});

// ONDA=id limita a uma faixa, para rodar várias em paralelo.
for (const musica of MUSICAS.filter((m) => !process.env.ONDA || m.id === process.env.ONDA)) {
  test(`${musica.nome}: o drop bate na amostra certa`, () => {
    const { esquerda: L, direita: R, drop, fim } = compor(musica.id, SR);
    assert.equal(drop, dropDe(musica));
    assert.equal(L.length, Math.ceil(fimDe(musica) * SR));
    assert.equal(fim, fimDe(musica));

    let pico = 0;
    for (let i = 0; i < L.length; i++) {
      assert.ok(L[i] === L[i] && R[i] === R[i], 'amostra inválida');
      pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
    }
    assert.ok(pico <= 0.96 && pico > 0.8, `pico ${pico}`);

    const antes = rms(L, drop - 0.1, drop);
    const golpe = rms(L, drop, drop + 0.1);
    assert.ok(antes < 0.03, `faltou silêncio antes do drop: ${antes}`);
    assert.ok(golpe > 0.2, `drop fraco: ${golpe}`);
    assert.ok(rms(L, drop, fim) > 1.8 * rms(L, drop / 4, drop), 'a festa precisa ser bem mais alta que a subida');

    let i = Math.round((drop - 0.05) * SR);
    while (Math.abs(L[i]) < 0.15) i++;
    assert.ok(Math.abs(i / SR - drop) < 0.004, `ataque a ${((i / SR - drop) * 1000).toFixed(1)} ms do drop`);

    const achado = acharDrop([L, R], SR);
    assert.ok(Math.abs(achado - drop) < 0.03, `detector achou ${achado}, era ${drop}`);
  });
}
