// A playlist em si, sem tela: ler links, levar a lista no endereço e juntar com a que já existe.

export const LIMITE = 50;

/** Aceita links de vídeo, encurtados, Shorts, YouTube Music, ou só o código. */
export function lerLink(texto) {
  const s = texto.trim();
  if (/^[\w-]{11}$/.test(s)) return { video: s, inicio: 0 };
  let u;
  try { u = new URL(/^https?:/i.test(s) ? s : `https://${s}`); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let video = null;
  if (host === 'youtu.be') video = u.pathname.slice(1, 12);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') video = u.searchParams.get('v') ?? /^\/(?:shorts|embed|live)\/([\w-]{11})/.exec(u.pathname)?.[1];
  if (!video || !/^[\w-]{11}$/.test(video)) return null;
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(u.searchParams.get('t') ?? '');
  return { video, inicio: m ? (m[1] | 0) * 3600 + (m[2] | 0) * 60 + (m[3] | 0) : 0 };
}

/** Separa os vídeos do que não é link. Numa linha com texto em volta, só conta o que tem cara de endereço. */
export function lerLinks(texto) {
  const links = [];
  const sobra = [];
  for (const linha of texto.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const palavras = linha.split(/\s+/);
    const lidos = palavras.filter((p) => palavras.length === 1 || p.includes('/')).map(lerLink).filter(Boolean);
    if (lidos.length) links.push(...lidos); else sobra.push(linha);
  }
  return { links, sobra: sobra.join('\n') };
}

export const minutos = (s) => {
  const d = Math.round(s * 10);
  return `${Math.floor(d / 600)}:${String(Math.floor(d / 10) % 60).padStart(2, '0')},${d % 10}`;
};

/**
 * CODIGO + drop em centésimos, separados por ponto: "JRfuAukYTKg7636.gCYcHz2k5x0".
 * O código tem sempre 11 caracteres. Arquivos do aparelho ficam de fora.
 */
export const escreverLista = (itens) => itens
  .filter((i) => i.tipo === 'youtube')
  .map((i) => i.video + (i.drop === null ? '' : Math.round(i.drop * 100)))
  .join('.');

export function lerLista(texto) {
  if (!texto || !/^[\w-]{11}\d{0,7}(\.[\w-]{11}\d{0,7})*$/.test(texto)) return [];
  const vistos = new Map();
  for (const t of texto.split('.')) {
    const drop = t.slice(11);
    if (!vistos.has(t.slice(0, 11))) vistos.set(t.slice(0, 11), { video: t.slice(0, 11), drop: drop ? Number(drop) / 100 : null });
  }
  return [...vistos.values()].slice(0, LIMITE);
}

/** Junta a lista de um link à que já está no aparelho. Para a mesma música, vale o drop que veio no link. */
export function juntarLista(itens, recebidos, novo) {
  const fica = itens.map((i) => {
    const r = i.tipo === 'youtube' && recebidos.find((x) => x.video === i.video);
    return r && r.drop !== null ? { ...i, drop: r.drop } : i;
  });
  const chegam = recebidos.filter((r) => !itens.some((i) => i.video === r.video));
  return [...fica, ...chegam.slice(0, Math.max(0, LIMITE - fica.length)).map(novo)];
}

/** O que foi lido do aparelho pode ser de outra versão do site, ou ter sido mexido. */
export const listaValida = (x) => (Array.isArray(x) ? x : []).filter((i) => i && typeof i.id === 'string' && typeof i.nome === 'string'
  && (i.tipo === 'arquivo' || (i.tipo === 'youtube' && /^[\w-]{11}$/.test(i.video)))
  && (i.drop === null || (Number.isFinite(i.drop) && i.drop >= 0))).slice(0, LIMITE);
