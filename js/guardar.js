// Preferências no localStorage; arquivo de música no IndexedDB, para sobreviver a um recarregamento.
export const lembrar = (chave, valor) => { try { localStorage.setItem(`virada:${chave}`, JSON.stringify(valor)); } catch { /* modo privado */ } };
export const lembrado = (chave) => { try { return JSON.parse(localStorage.getItem(`virada:${chave}`)); } catch { return null; } };

function banco() {
  return new Promise((ok, falhou) => {
    const r = indexedDB.open('drop-da-virada', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('musica');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => falhou(r.error);
  });
}

async function pedir(modo, fn) {
  const db = await banco();
  try {
    return await new Promise((ok, falhou) => {
      const r = fn(db.transaction('musica', modo).objectStore('musica'));
      r.onsuccess = () => ok(r.result);
      r.onerror = () => falhou(r.error);
    });
  } finally { db.close(); }
}

export const guardarArquivo = (dados) => pedir('readwrite', (s) => s.put(dados, 'atual')).catch(() => null);
export const arquivoGuardado = () => pedir('readonly', (s) => s.get('atual')).catch(() => null);
