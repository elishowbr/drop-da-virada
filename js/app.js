import { FUSOS, HoraCerta, falta, fusoPorId, relogio, virada } from './tempo.js';
import { MUSICAS, dropDe, musicaPorId } from './musicas.js';
import { CLASSICOS, GRUPOS, classicoEm } from './classicos.js';
import { AVISO_ANUNCIO, Som, TocadorAudio, TocadorYouTube } from './tocadores.js';
import { CORES, MAR, faixas, prepararTela } from './calcadao.js';
import { Palco, escreverDigitos, tintaSobre } from './palco.js';
import { contexto, desenharAntes, desenharFesta, desenharFogos, solta } from './cenas.js';
import { abrirArquivo, montarSua } from './sua.js';
import { escreverLista, lerLista, minutos } from './playlist.js';
import { montarConvite } from './convite.js';
import { lembrado, lembrar } from './guardar.js';

const $ = (id) => document.getElementById(id);
const ENSAIO = 20; // segundos
const RESERVA = 'sete-ondas';
const LARGURAS = {
  'sete-ondas': 104, 'folha-de-louro': 78, lentilha: 122, 'rosa-no-mar': 92, roma: 150, 'doze-uvas': 112, 'roupa-branca': 84,
  'fita-do-bonfim': 80, 'tres-pulinhos': 86, champanhe: 100, 'nota-no-sapato': 74, 'mala-na-porta': 82, 'sal-grosso': 112, 'pe-direito': 104,
};

const hora = new HoraCerta();
const som = new Som();
som.ajuste = lembrado('ajuste') ?? 0;
const estado = { fuso: fusoPorId('brasilia'), escolha: { tipo: 'onda', id: 'sete-ondas' } };

// ---------- Escolha ----------

function detalhes(e = estado.escolha) {
  if (e.tipo === 'onda') {
    const m = musicaPorId(e.id);
    return { nome: m.nome, drop: dropDe(m), fundo: m.fundo, visual: m.visual, bpm: m.bpm };
  }
  const c = CLASSICOS.find((x) => x.video === e.video);
  return { nome: e.nome, drop: e.drop, fundo: e.fundo ?? '#FFC91F', visual: c?.visual ?? 'confete', bpm: e.bpm ?? c?.bpm ?? 126 };
}

function lerEndereco() {
  const q = new URLSearchParams(location.search);
  if (q.has('fuso')) estado.fuso = fusoPorId(q.get('fuso'));
  const recebidos = lerLista(q.get('lista'));
  if (recebidos.length) sua.receber(recebidos);
  const onda = musicaPorId(q.get('onda'));
  const video = q.get('yt');
  const drop = Number(q.get('drop'));
  if (onda) estado.escolha = { tipo: 'onda', id: onda.id };
  else if (video && /^[\w-]{11}$/.test(video) && drop >= 0 && drop < 36000) {
    const nome = (q.get('nome') ?? '').slice(0, 80);
    const c = classicoEm(video, drop);
    estado.escolha = sua.daPlaylist(video, drop, nome) ?? (c ? doClassico(c) : { tipo: 'youtube', video, drop, nome: nome || 'Música do YouTube' });
  } else return false;
  return true;
}

/** O arquivo do aparelho não cabe num link: na barra de endereço ele some, no convite a reserva entra no lugar. */
function endereco({ convite = false } = {}) {
  const q = new URLSearchParams();
  const e = estado.escolha;
  if (e.tipo === 'onda') q.set('onda', e.id);
  if (e.tipo === 'arquivo' && convite) q.set('onda', RESERVA);
  if (e.tipo === 'youtube') { q.set('yt', e.video); q.set('drop', String(e.drop)); q.set('nome', e.nome); }
  const lista = escreverLista(sua.itens());
  if (lista) q.set('lista', lista);
  q.set('fuso', estado.fuso.id);
  return `${location.origin}${location.pathname}?${q}`;
}

const doClassico = (c) => ({ tipo: 'youtube', video: c.video, drop: c.drop, nome: c.nome, bpm: c.bpm, fundo: CORES[CLASSICOS.indexOf(c) % CORES.length] });

function escolher(e) {
  estado.escolha = e;
  history.replaceState(null, '', endereco());
  lembrar('escolha', e.tipo === 'arquivo' ? { tipo: 'arquivo', item: e.item, nome: e.nome, drop: e.drop } : e);
  lembrar('fuso', estado.fuso.id);
  vestir();
}

/** Aplica a cor da escolha e atualiza todos os textos que dependem dela. */
function vestir() {
  const d = detalhes();
  const raiz = document.documentElement.style;
  raiz.setProperty('--fundo', d.fundo);
  raiz.setProperty('--tinta', tintaSobre(d.fundo));
  document.querySelector('meta[name=theme-color]').content = d.fundo;
  for (const i of document.querySelectorAll('input[name=musica]')) i.checked = i.value === chave(estado.escolha);
  planejar();
  convite.atualizar();
}
const chave = (e) => (e.item ? `playlist:${e.item}` : e.tipo === 'onda' ? e.id : e.tipo === 'youtube' ? `${e.video}@${e.drop}` : 'arquivo');

function negrito(texto) { const b = document.createElement('b'); b.textContent = texto; return b; }

function planejar() {
  const { utc, nome: lugar } = estado.fuso;
  const v = virada(hora.agora(), utc);
  const d = detalhes();
  const entra = relogio(v.alvo - d.drop * 1000, utc);
  const p = $('plano');
  if (v.passou) p.replaceChildren(`Já é ${v.ano} em ${lugar}. Ainda dá para soltar o drop de `, negrito(d.nome), ' quantas vezes quiser.');
  else p.replaceChildren(negrito(d.nome), ` entra às ${entra} e o drop bate às 00:00:00, horário de ${lugar}.`);
  $('entrar').textContent = v.passou ? 'Soltar o drop' : 'Entrar na contagem';
  $('barra-entrar').textContent = $('entrar').textContent;
  $('barra-texto').textContent = v.passou ? `${d.nome}. Feliz ${v.ano}!` : `${d.nome} entra às ${entra}`;
  $('ensaiar').hidden = v.passou;
  $('barra-ensaiar').hidden = v.passou;
  for (const el of document.querySelectorAll('[data-drop]')) el.textContent = `Play às ${relogio(v.alvo - Number(el.dataset.drop) * 1000, utc)}`;
  estado.passou = v.passou;
  sua.atualizar(estado.escolha.item);
}

// ---------- Listas ----------

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function radio(valor, aoEscolher) {
  const i = criar('input');
  i.type = 'radio';
  i.name = 'musica';
  i.value = valor;
  i.onchange = aoEscolher;
  return i;
}

MUSICAS.forEach((m, k) => {
  const li = criar('li', 'onda');
  const largura = [240, 310, 270, 350, 220, 290, 330][k % 7];
  li.style.cssText = `--of:${m.fundo};--ot:${m.tinta};--largura:${LARGURAS[m.id]}%;--comprimento:${largura}px;--desvio:${-k * 67}px`;
  const label = criar('label');
  label.append(
    radio(m.id, () => escolher({ tipo: 'onda', id: m.id })),
    criar('span', 'onda-nome', m.nome),
    criar('span', 'onda-desejo', m.desejo),
    criar('span', 'onda-nota', `${m.genero}, ${m.bpm} bpm`),
  );
  const ouvir = criar('button', 'botao', 'Ouvir');
  ouvir.type = 'button';
  ouvir.setAttribute('aria-label', `Ouvir o drop de ${m.nome}`);
  ouvir.onclick = () => previa(m, ouvir);
  const linha = criar('div', 'onda-linha');
  linha.append(label, ouvir);
  li.append(linha);
  $(`mare-${m.mare ?? 1}`).append(li);
});

function linhaDoClassico(c) {
  const li = criar('li', 'classico');
  const label = criar('label');
  const hora1 = criar('span', 'hora');
  hora1.dataset.drop = c.drop;
  label.append(radio(`${c.video}@${c.drop}`, () => escolher(doClassico(c))), criar('strong', '', c.nome), criar('span', '', c.artista), hora1);
  const b = criar('button', 'botao', 'Ensaiar');
  b.type = 'button';
  b.setAttribute('aria-label', `Ensaiar com ${c.nome}`);
  b.onclick = () => { escolher(doClassico(c)); entrar(true); };
  li.append(label, b);
  return li;
}

for (const [id, nome] of Object.entries(GRUPOS)) {
  const deste = CLASSICOS.filter((c) => c.grupo === id);
  const grupo = criar('details', 'grupo');
  // Fechar um grupo comprido não pode jogar a pessoa para o fim da página.
  grupo.ontoggle = () => { if (!grupo.open && grupo.getBoundingClientRect().top < 0) grupo.scrollIntoView({ behavior: 'instant' }); };
  const titulo = criar('summary');
  titulo.append(criar('span', 'grupo-nome', nome), criar('span', '', `${deste.length} músicas`));
  const ul = criar('ul');
  ul.append(...deste.map(linhaDoClassico));
  grupo.append(titulo, ul);
  $('lista-classicos').append(grupo);
}

// ---------- Prévia ----------

let tocando = null;
const telinha = criar('canvas');
telinha.setAttribute('aria-hidden', 'true');

function calar() {
  if (!tocando) return;
  clearTimeout(tocando.fim);
  tocando.tocador?.parar();
  tocando.botao.textContent = 'Ouvir';
  tocando.linha.classList.remove('tocando');
  telinha.remove();
  tocando = null;
}

async function previa(musica, botao) {
  const mesmo = tocando?.botao === botao;
  calar();
  sua.parar();
  if (mesmo) return;
  const minha = { botao, musica, linha: botao.closest('.onda') };
  tocando = minha;
  escolher({ tipo: 'onda', id: musica.id });
  botao.textContent = 'Afinando…';
  try {
    await som.ligar();
    const t = await TocadorAudio.daOnda(som, musica);
    if (tocando !== minha) return;
    minha.tocador = t;
    botao.textContent = 'Parar';
    minha.linha.classList.add('tocando');
    minha.linha.append(telinha);
    t.agendar(performance.now() + 6000);
    minha.fim = setTimeout(calar, 6000 + 16000);
  } catch {
    if (tocando === minha) calar();
    recado('Não deu para preparar esta música. Recarregue a página e tente de novo.');
  }
}

/** A cena da música no próprio lugar dela na lista, no compasso da prévia. */
function pintarPrevia() {
  const { tocador, musica } = tocando;
  const agora = performance.now();
  const r = (tocador.localDrop - agora) / 1000;
  const batida = (-r * musica.bpm) / 60;
  const { g, w, h } = prepararTela(telinha);
  const c = contexto({
    g, w, h, r, t: agora / 1000, cor: musica.fundo, forca: 1, abre: solta(-r / 0.5),
    b: calmo.matches ? batida * 0.12 : batida,
    pulso: calmo.matches ? 0 : Math.exp(-(((batida % 1) + 1) % 1) * 3.2),
    grave: calmo.matches ? 0 : som.nivel().grave,
    calma: calmo.matches ? 0.15 : 1,
  });
  if (r > 0) {
    g.fillStyle = musica.fundo;
    g.fillRect(0, 0, w, h);
    desenharAntes(c, musica.visual);
  } else {
    desenharFesta(c, musica.visual);
    desenharFogos(c);
  }
}

const sua = montarSua({
  som,
  aoTocar: calar,
  aoUsar: (e) => { escolher(e); recado(`${e.nome} vai virar o ano com você, com drop em ${minutos(e.drop)}.`); },
  aoMudar(item, saiu) {
    const e = estado.escolha;
    if (e.item !== item.id) escolher(e); // só a lista mudou: o endereço e o convite acompanham
    else if (!saiu) escolher({ ...e, nome: item.nome, drop: item.drop });
    else { escolher({ tipo: 'onda', id: RESERVA }); recado(`${item.nome} saiu da playlist. ${musicaPorId(RESERVA).nome} assume a virada.`); }
  },
  entra(drop) {
    const v = virada(hora.agora(), estado.fuso.utc);
    return v.passou ? null : relogio(v.alvo - drop * 1000, estado.fuso.utc);
  },
});

// ---------- Palco ----------

const palco = new Palco({ hora, som, aoCompartilhar: compartilhar, aoFechar: () => $('entrar').focus({ preventScroll: true }) });

async function entrar(ensaio) {
  calar();
  sua.parar();
  convite.fechar();
  const e = estado.escolha;
  const d = detalhes(e);
  const v = virada(hora.agora(), estado.fuso.utc);
  ensaio ||= v.passou;
  palco.abrir({ nome: d.nome, fundo: d.fundo, visual: d.visual, bpm: d.bpm, alvo: v.alvo, ano: v.ano, utc: estado.fuso.utc, lugar: estado.fuso.nome, ensaio: ensaio ? (v.passou ? 10 : ENSAIO) : 0 });
  const cena = palco.cena;
  const valendo = () => palco.aberto && palco.cena === cena;
  palco.avisar(e.tipo === 'youtube' ? 'Carregando o vídeo…' : 'Afinando a música…');
  try {
    let t;
    if (e.tipo === 'youtube') {
      som.ligar(); // aproveita o toque: a música reserva pode precisar do som mais tarde
      t = new TocadorYouTube(som, e.video, e.drop, palco.lugarDoVideo(), (erro) => { if (valendo() && !t.morto) palco.avisar(erro.message); });
      t.bpm = e.bpm;
      t.aoAnuncio = (tem) => { if (valendo()) palco.avisar(tem ? AVISO_ANUNCIO : 'Carregando o vídeo…'); };
      palco.preparando = t;
      if (!ensaio) vigiar(t, valendo);
      await t.preparar();
      t.aoAnuncio = null;
      if (t.morto) return;
    } else {
      await som.ligar();
      if (e.tipo === 'arquivo') {
        if (!e.buffer) {
          const blob = await sua.blobDe(e.item);
          if (!blob) throw new Error('A sua música não está mais neste aparelho. Escolha o arquivo de novo.');
          e.buffer = await abrirArquivo(som, blob);
        }
        t = new TocadorAudio(som, e.buffer, e.drop);
      } else t = await TocadorAudio.daOnda(som, musicaPorId(e.id));
    }
    if (!valendo()) { t.parar(); return; }
    palco.recomecar();
    palco.avisar('');
    palco.tocar(t);
  } catch (erro) {
    if (!valendo() || palco.tocador) return;
    const reserva = e.tipo === 'youtube' && !ensaio ? ` Se continuar assim, ${musicaPorId(RESERVA).nome} solta o drop.` : '';
    palco.avisar((erro.message || 'Não deu para preparar esta música. Saia e escolha outra.') + reserva);
  }
}

/** Anúncio, internet ou bloqueio podem segurar o vídeo. Se ele não estiver tocando no fim da contagem, a reserva assume. */
function vigiar(t, valendo) {
  const musica = musicaPorId(RESERVA);
  som.faixa(musica).catch(() => {});
  let chamada = false;
  const ronda = setInterval(async () => {
    const r = palco.resta();
    if (!valendo() || t.morto || r <= 0.2) { clearInterval(ronda); return; }
    if (chamada || r > 6 || !t.emRisco()) return;
    chamada = true;
    try {
      const reserva = await TocadorAudio.daOnda(som, musica);
      if (valendo() && !t.morto && t.emRisco()) palco.trocar(musica.nome, reserva);
    } catch { /* fica com o vídeo */ }
    chamada = false;
  }, 200);
}

$('entrar').onclick = $('barra-entrar').onclick = () => entrar(false);
$('ensaiar').onclick = $('barra-ensaiar').onclick = () => entrar(true);

// ---------- Compartilhar ----------

let fimRecado;
function recado(texto) {
  const r = $('recado');
  r.textContent = texto;
  r.hidden = false;
  clearTimeout(fimRecado);
  fimRecado = setTimeout(() => { r.hidden = true; }, 5000);
}

async function compartilhar() {
  const e = estado.escolha;
  const url = endereco({ convite: true });
  const v = virada(hora.agora(), estado.fuso.utc);
  const text = v.passou ? `Feliz ${v.ano}! Solta o drop:`
    : e.tipo === 'arquivo' ? 'Vamos virar o ano juntos. O drop bate à meia-noite em ponto:'
      : `Vamos virar o ano com ${detalhes().nome}. O drop bate à meia-noite em ponto:`;
  if (navigator.share) {
    try { await navigator.share({ title: 'Drop da Virada', text, url }); return; } catch (erro) { if (erro.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    recado('Link copiado. Cole no grupo da festa.');
  } catch { recado(url); }
}

const convite = montarConvite({
  recado,
  enviar: compartilhar,
  ler() {
    const e = estado.escolha;
    const itens = sua.itens();
    const videos = itens.filter((i) => i.tipo === 'youtube');
    const arquivoNaVirada = e.tipo === 'arquivo';
    const { nome, drop } = detalhes(arquivoNaVirada ? { tipo: 'onda', id: RESERVA } : e);
    return {
      url: endereco({ convite: true }),
      virada: { nome, drop },
      outras: videos.filter((i) => i.id !== e.item),
      temPlaylist: videos.length > 0,
      arquivos: itens.length - videos.length,
      arquivoNaVirada,
    };
  },
});

// ---------- Abertura ----------

for (const f of FUSOS) {
  const o = criar('option', '', f.curto);
  o.value = f.id;
  o.title = f.onde;
  $('fuso').append(o);
}
$('fuso').onchange = ({ target }) => { estado.fuso = fusoPorId(target.value); escolher(estado.escolha); };

function mostrarPrecisao() {
  const p = $('precisao');
  if (hora.margem === null) { p.textContent = 'Sem contato com o servidor de hora. Por enquanto vale o relógio deste aparelho.'; return; }
  const margem = Math.max(0.01, hora.margem / 1000).toFixed(2).replace('.', ',');
  const a = hora.atrasoDoAparelho / 1000;
  const aparelho = Math.abs(a) < 0.5 ? '' : ` O relógio deste aparelho está ${Math.abs(a).toFixed(1).replace('.', ',')} s ${a > 0 ? 'atrasado' : 'adiantado'}, e isso já foi corrigido.`;
  p.textContent = `Hora certa conferida, com margem de ${margem} s.${aparelho}`;
}

async function acertar() {
  await hora.sincronizar();
  mostrarPrecisao();
  planejar();
}

const dois = (n) => String(n).padStart(2, '0');
let ultimo = '';
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
let calcadaoVisivel = true;
const mar = $('calcadao');

function quadro() {
  if (!palco.aberto) {
    const agora = hora.agora();
    const rel = relogio(agora, estado.fuso.utc);
    if (rel !== ultimo) {
      ultimo = rel;
      $('relogio').textContent = rel;
      const v = virada(agora, estado.fuso.utc);
      const f = falta(v.alvo - agora);
      if (v.passou !== estado.passou) planejar();
      const texto = v.passou ? String(v.ano) : `${dois(f.h)}:${dois(f.m)}:${dois(f.s)}`;
      escreverDigitos($('contagem'), texto);
      $('marca').textContent = v.passou ? `${v.ano} chegou` : `${v.ano} está chegando`;
      $('titulo').classList.toggle('so-leitor', !v.passou && !f.dias);
      $('titulo').textContent = v.passou ? 'Feliz ano novo!' : f.dias ? `Faltam ${f.dias} dias e` : 'O drop bate à meia\u2060-\u2060noite em ponto';
      document.title = v.passou ? `Feliz ${v.ano}! Drop da Virada` : `${texto} para ${v.ano} | Drop da Virada`;
    }
    if (tocando?.tocador) pintarPrevia();
    if (calcadaoVisivel) {
      const { g, w, h } = prepararTela(mar);
      const n = som.nivel();
      const amp = h * (0.09 + 0.08 * n.grave);
      g.clearRect(0, 0, w, h);
      faixas(g, w, h, { topo: amp, amp, comp: Math.max(230, w / 5), fase: calmo.matches ? 0 : performance.now() / 2600, grossura: h / 5.5, cores: [MAR, '#FFFFFF'] });
    }
  }
  requestAnimationFrame(quadro);
}

new IntersectionObserver(([e]) => { calcadaoVisivel = e.isIntersecting; }).observe(mar);
new IntersectionObserver(([e]) => { $('barra').hidden = e.isIntersecting || e.boundingClientRect.top > 0; }).observe($('entrar').parentElement);

// ---------- Início ----------

const salvo = lembrado('escolha');
estado.fuso = fusoPorId(lembrado('fuso') ?? 'brasilia');
if (!lerEndereco() && salvo && (salvo.tipo !== 'onda' || musicaPorId(salvo.id))) {
  // A playlist pode ter mudado desde a última visita, até pelo próprio link que abriu a página.
  const item = salvo.item && sua.itens().find((i) => i.id === salvo.item);
  if (!salvo.item) { const c = classicoEm(salvo.video, salvo.drop); estado.escolha = c ? doClassico(c) : salvo; }
  else if (item && item.drop !== null) estado.escolha = { ...salvo, nome: item.nome, drop: item.drop };
}
$('fuso').value = estado.fuso.id;
vestir();
for (const [i, grupo] of [...document.querySelectorAll('.grupo')].entries()) grupo.open = i < 2 || !!grupo.querySelector('input:checked');
quadro();
acertar();
setInterval(() => { if (!palco.aberto && (hora.dormiu() || hora.margem === null)) acertar(); }, 20e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !palco.aberto) acertar(); });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
