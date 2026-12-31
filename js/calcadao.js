// O calçadão de Copacabana como forma de onda.

export const CORES = ['#1457FF', '#00A862', '#FFC91F', '#FF7DB8', '#E0162F', '#6B2AD6', '#FFFFFF'];
export const MAR = '#04153A';

/** Ajusta o canvas à tela e devolve o contexto em pixels de CSS. */
export function prepararTela(canvas, limite = 2) {
  const dpr = Math.min(limite, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { g, w, h };
}

/** Curva do mosaico: senoide de ombros cheios, como a pedra portuguesa. */
export const crista = (x, comp, fase) => {
  const a = (x / comp) * Math.PI * 2 + fase;
  return Math.sin(a + 0.35 * Math.sin(a));
};

export function faixas(g, w, h, { topo, amp, comp, fase, grossura, cores, deslize = 0 }) {
  const passo = 10;
  const inicio = -Math.floor(deslize);
  const resto = (deslize % 1) * grossura;
  let y = topo + resto - (deslize ? grossura : 0);
  for (let k = inicio - (deslize ? 1 : 0); y - amp < h; k++, y += grossura) {
    g.fillStyle = cores[((k % cores.length) + cores.length) % cores.length];
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + passo; x += passo) g.lineTo(x, y + amp * crista(x, comp, fase));
    g.lineTo(w + passo, h);
    g.fill();
  }
}
