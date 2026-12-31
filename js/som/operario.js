import { compor } from './compor.js';

self.onmessage = ({ data }) => {
  try {
    const f = compor(data.id, data.sr);
    self.postMessage({ pedido: data.pedido, ...f }, [f.esquerda.buffer, f.direita.buffer]);
  } catch (erro) {
    self.postMessage({ pedido: data.pedido, erro: String(erro) });
  }
};
