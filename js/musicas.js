// Catálogo das sete ondas. subida e festa em compassos; o drop cai no fim da subida.
export const MUSICAS = [
  { id: 'sete-ondas', nome: 'Sete Ondas', cor: 'azul', fundo: '#1457FF', tinta: '#FFFFFF', desejo: 'Azul, para um ano tranquilo', genero: 'House progressivo', bpm: 124, subida: 32, festa: 32 },
  { id: 'folha-de-louro', nome: 'Folha de Louro', cor: 'verde', fundo: '#00A862', tinta: '#04153A', desejo: 'Verde, para esperança e saúde', genero: 'Brazilian bass', bpm: 126, subida: 32, festa: 32 },
  { id: 'lentilha', nome: 'Lentilha', cor: 'amarelo', fundo: '#FFC91F', tinta: '#04153A', desejo: 'Amarelo, para chamar dinheiro', genero: 'Funk', bpm: 130, subida: 32, festa: 32 },
  { id: 'rosa-no-mar', nome: 'Rosa no Mar', cor: 'rosa', fundo: '#FF7DB8', tinta: '#04153A', desejo: 'Rosa, para o amor chegar', genero: 'Piano house', bpm: 125, subida: 32, festa: 32 },
  { id: 'roma', nome: 'Romã', cor: 'vermelho', fundo: '#E0162F', tinta: '#FFFFFF', desejo: 'Vermelho, para paixão', genero: 'Drum and bass', bpm: 174, subida: 40, festa: 48 },
  { id: 'doze-uvas', nome: 'Doze Uvas', cor: 'roxo', fundo: '#6B2AD6', tinta: '#FFFFFF', desejo: 'Roxo, um desejo para cada mês', genero: 'Trance', bpm: 138, subida: 32, festa: 32 },
  { id: 'roupa-branca', nome: 'Roupa Branca', cor: 'branco', fundo: '#FFFFFF', tinta: '#04153A', desejo: 'Branco, para paz (com volume)', genero: 'Hard dance', bpm: 150, subida: 32, festa: 32 },
];

export const musicaPorId = (id) => MUSICAS.find((m) => m.id === id);
export const compasso = (m) => 240 / m.bpm;
/** Segundo exato do drop dentro da faixa. */
export const dropDe = (m) => m.subida * compasso(m);
export const fimDe = (m) => (m.subida + m.festa) * compasso(m);
