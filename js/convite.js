// O painel "Chamar a galera": mostra o que vai no link antes de copiar ou enviar.
import { minutos } from './playlist.js';

const $ = (id) => document.getElementById(id);

/**
 * ler() devolve { url, virada: { nome, drop }, outras: [{ nome, drop }], arquivos, arquivoNaVirada }
 * enviar() abre o compartilhamento do aparelho
 */
export function montarConvite({ ler, enviar, recado }) {
  const painel = $('convite');
  const botao = $('chamar');

  function linha(nome, drop, forte) {
    const li = document.createElement('li');
    const n = document.createElement(forte ? 'b' : 'span');
    const p = document.createElement('span');
    n.textContent = nome;
    p.textContent = drop === null ? 'Sem drop' : `Drop em ${minutos(drop)}`;
    li.append(n, p);
    return li;
  }

  function nota({ arquivos, arquivoNaVirada }) {
    if (arquivoNaVirada) return 'A música da virada é um arquivo seu e não vai no link: a galera vai ouvir Sete Ondas. Para todos ouvirem o mesmo drop, escolha uma do YouTube.';
    if (!arquivos) return '';
    return `${arquivos === 1 ? '1 arquivo do seu aparelho fica' : `${arquivos} arquivos do seu aparelho ficam`} de fora: só músicas do YouTube vão no link.`;
  }

  function desenhar() {
    const d = ler();
    $('convite-frase').textContent = `Quem abrir o link recebe ${d.temPlaylist ? 'a sua playlist com os drops marcados' : 'a música da virada com o drop marcado'}. O drop bate junto em todas as casas.`;
    $('convite-lista').replaceChildren(linha(`${d.virada.nome} toca na virada`, d.virada.drop, true), ...d.outras.map((o) => linha(o.nome, o.drop)));
    $('convite-nota').textContent = nota(d);
    $('convite-link').value = d.url;
    $('convite-copiar').textContent = 'Copiar link';
  }

  function abrir() {
    painel.hidden = false;
    botao.setAttribute('aria-expanded', 'true');
    desenhar();
    painel.focus({ preventScroll: true });
  }

  function fechar({ foco = false } = {}) {
    if (painel.hidden) return;
    painel.hidden = true;
    botao.setAttribute('aria-expanded', 'false');
    if (foco) botao.focus({ preventScroll: true });
  }

  $('convite-enviar').hidden = !navigator.share;
  $('convite-copiar').classList.toggle('forte', !navigator.share);
  $('convite-enviar').onclick = enviar;
  $('convite-copiar').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('convite-link').value);
      $('convite-copiar').textContent = 'Link copiado ✓';
      recado('Link copiado. Cole no grupo da festa.');
    } catch {
      $('convite-link').select();
      recado('O navegador não deixou copiar. O link está selecionado: copie por ele.');
    }
  };
  $('convite-fechar').onclick = () => fechar({ foco: true });
  botao.onclick = () => (painel.hidden ? abrir() : fechar());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar({ foco: true }); });
  document.addEventListener('pointerdown', (e) => { if (!painel.contains(e.target) && !botao.contains(e.target)) fechar(); });

  return { fechar, atualizar() { if (!painel.hidden) desenhar(); } };
}
