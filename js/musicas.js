// Catálogo das músicas originais. subida e festa em compassos; o drop cai no fim da subida.
export const MUSICAS = [
  { id: 'sete-ondas', visual: 'ondas', nome: 'Sete Ondas', cor: 'azul', fundo: '#1457FF', tinta: '#FFFFFF', desejo: 'Azul, para um ano tranquilo', genero: 'House progressivo', bpm: 124, subida: 32, festa: 32 },
  { id: 'folha-de-louro', visual: 'louro', nome: 'Folha de Louro', cor: 'verde', fundo: '#00A862', tinta: '#04153A', desejo: 'Verde, para esperança e saúde', genero: 'Brazilian bass', bpm: 126, subida: 32, festa: 32 },
  { id: 'lentilha', visual: 'graos', nome: 'Lentilha', cor: 'amarelo', fundo: '#FFC91F', tinta: '#04153A', desejo: 'Amarelo, para chamar dinheiro', genero: 'Funk', bpm: 130, subida: 32, festa: 32 },
  { id: 'rosa-no-mar', visual: 'rosa', nome: 'Rosa no Mar', cor: 'rosa', fundo: '#FF7DB8', tinta: '#04153A', desejo: 'Rosa, para o amor chegar', genero: 'Piano house', bpm: 125, subida: 32, festa: 32 },
  { id: 'roma', visual: 'roma', nome: 'Romã', cor: 'vermelho', fundo: '#E0162F', tinta: '#FFFFFF', desejo: 'Vermelho, para paixão', genero: 'Drum and bass', bpm: 174, subida: 40, festa: 48 },
  { id: 'doze-uvas', visual: 'uvas', nome: 'Doze Uvas', cor: 'roxo', fundo: '#6B2AD6', tinta: '#FFFFFF', desejo: 'Roxo, um desejo para cada mês', genero: 'Trance', bpm: 138, subida: 32, festa: 32 },
  { id: 'roupa-branca', visual: 'branca', nome: 'Roupa Branca', cor: 'branco', fundo: '#FFFFFF', tinta: '#04153A', desejo: 'Branco, para paz (com volume)', genero: 'Hard dance', bpm: 150, subida: 32, festa: 32 },

  { id: 'fita-do-bonfim', visual: 'fitas', mare: 2, nome: 'Fita do Bonfim', cor: 'magenta', fundo: '#E5007D', tinta: '#FFFFFF', desejo: 'Magenta, três nós e três pedidos', genero: 'Samba-reggae', bpm: 100, subida: 24, festa: 24 },
  { id: 'tres-pulinhos', visual: 'chinelos', mare: 2, nome: 'Três Pulinhos', cor: 'laranja', fundo: '#FF6B1A', tinta: '#04153A', desejo: 'Laranja, para começar com energia', genero: 'Piseiro', bpm: 164, subida: 40, festa: 40 },
  { id: 'champanhe', visual: 'brinde', mare: 2, nome: 'Champanhe', cor: 'dourado', fundo: '#F3D37A', tinta: '#04153A', desejo: 'Dourado, para brindar o que vem', genero: 'Festival', bpm: 128, subida: 32, festa: 32 },
  { id: 'nota-no-sapato', visual: 'dinheiro', mare: 2, nome: 'Nota no Sapato', cor: 'verde-limão', fundo: '#B9E51B', tinta: '#04153A', desejo: 'Verde-limão, para o dinheiro render', genero: 'Phonk', bpm: 136, subida: 32, festa: 32 },
  { id: 'mala-na-porta', visual: 'viagem', mare: 2, nome: 'Mala na Porta', cor: 'turquesa', fundo: '#00B5BF', tinta: '#04153A', desejo: 'Turquesa, para viajar o ano todo', genero: 'Afro house', bpm: 122, subida: 32, festa: 32 },
  { id: 'sal-grosso', visual: 'cristal', mare: 2, nome: 'Sal Grosso', cor: 'prata', fundo: '#C7D5E3', tinta: '#04153A', desejo: 'Prata, para limpar o que passou', genero: 'Psytrance', bpm: 145, subida: 32, festa: 32 },
  { id: 'pe-direito', visual: 'frevo', mare: 2, nome: 'Pé Direito', cor: 'lilás', fundo: '#B79CFF', tinta: '#04153A', desejo: 'Lilás, para entrar com o pé certo', genero: 'Frevo', bpm: 142, subida: 32, festa: 32 },
];

export const musicaPorId = (id) => MUSICAS.find((m) => m.id === id);
export const compasso = (m) => 240 / m.bpm;
/** Segundo exato do drop dentro da faixa. */
export const dropDe = (m) => m.subida * compasso(m);
export const fimDe = (m) => (m.subida + m.festa) * compasso(m);
