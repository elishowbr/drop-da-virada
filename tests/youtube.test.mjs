// O player do YouTube aqui é de mentira: imita os estados medidos no de verdade (anúncio = estado -1 com a posição andando).
import test from 'node:test';
import assert from 'node:assert/strict';

let falso;
class Player {
  constructor(alvo, { events }) {
    Object.assign(this, { events, pos: 0, estado: -1, feito: [] });
    falso = this;
    setTimeout(() => events.onReady(), 5);
  }
  mudar(e) { this.estado = e; this.events.onStateChange({ data: e }); }
  getCurrentTime() { return this.pos; }
  getDuration() { return 240; }
  mute() {} unMute() {} setVolume() {}
  playVideo() { this.feito.push('play'); }
  pauseVideo() { this.feito.push('pausa'); }
  seekTo(s) { this.feito.push(`pula ${s}`); }
  stopVideo() {}
  destroy() { this.feito.push('fim'); }
}
globalThis.window = { YT: { Player } };
globalThis.document = { createElement: () => ({}) };
globalThis.location = { origin: 'http://teste' };
const { TocadorYouTube, AVISO_ANUNCIO } = await import('../js/tocadores.js');
const lugar = { replaceChildren() {} };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const novo = () => new TocadorYouTube({ ajuste: 0 }, 'abcdefghijk', 60, lugar);

test('espera o anúncio passar antes de pausar o vídeo', async () => {
  const t = novo();
  const avisos = [];
  t.aoAnuncio = (tem) => avisos.push(tem);
  const pronto = t.preparar();
  await espera(20);
  for (let i = 0; i < 6; i++) { falso.pos += 0.5; await espera(120); }
  assert.deepEqual(avisos, [true]);
  assert.ok(!falso.feito.includes('pausa'), 'não pausa no meio do anúncio');
  assert.equal(t.aviso, AVISO_ANUNCIO);
  assert.equal(t.emRisco(), true);
  falso.pos = 0; falso.mudar(1);
  await pronto;
  assert.deepEqual(avisos, [true, false]);
  assert.deepEqual(falso.feito, ['play', 'pausa', 'pula 0']);
  assert.equal(t.aviso, '');
  assert.equal(t.emRisco(), false);
});

test('anúncio na hora de entrar: não mexe nele e alcança a posição certa depois', async () => {
  const t = novo();
  const pronto = t.preparar();
  await espera(20); falso.mudar(1); await pronto;
  falso.feito.length = 0;
  falso.mudar(2);
  t.agendar(performance.now() + 60_100); // entra daqui a 0,1 s
  falso.mudar(-1); falso.pos = 0.3; t.conferir();
  await espera(500);
  falso.pos = 0.8; t.conferir(); t.conferir();
  assert.deepEqual(falso.feito, []);
  assert.equal(t.aviso, AVISO_ANUNCIO);
  falso.pos = 0; falso.mudar(1); t.conferir();
  assert.match(falso.feito.join(), /^pula 0\.[4-9]/);
});

test('vídeo recusado vira erro, e não aviso apagado', async () => {
  const t = novo();
  const pronto = t.preparar();
  await espera(20); falso.events.onError({ data: 150 });
  await assert.rejects(pronto, /dono deste vídeo/);
  assert.equal(t.emRisco(), true);
});

test('sair durante o anúncio encerra o player', async () => {
  const t = novo();
  const pronto = t.preparar();
  await espera(20); t.parar(); await pronto;
  assert.ok(falso.feito.includes('fim'));
  assert.ok(!falso.feito.includes('pausa'));
});
