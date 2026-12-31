// Clássicos tocados pelo player do YouTube.
// O critério: a subida aperta, a música prende a respiração e o drop explode. Refrão de cantar junto, sem subida, fica de fora.
// drop: segundo do vídeo em que a música volta com tudo, medido pela energia do áudio (erro de uns 0,05 s).
// antes: drop que o site já usou, ou a lista deles; links antigos passam a abrir no ponto certo.
// grupo: em que parte da lista aparece. visual: cena de js/cenas.js que toca no fundo do palco.
export const GRUPOS = { virada: 'Para a virada', adrenalina: 'Drop de adrenalina', pista: 'Para a pista', brasil: 'Do Brasil' };

export const CLASSICOS = [
  { video: 'Tx9zMFodNtA', nome: 'Innerbloom', artista: 'RÜFÜS DU SOL, na entrada dos metais', drop: 346.38, antes: 220.51, bpm: 122, grupo: 'virada', visual: 'rosa' },
  { video: 'JRfuAukYTKg', nome: 'Titanium', artista: 'David Guetta e Sia', drop: 76.36, bpm: 126, grupo: 'virada', visual: 'cristal' },
  { video: 'Qr0-7Ds79zo', nome: 'Time', artista: 'Pink Floyd, na entrada da banda', drop: 138.61, antes: 137.92, bpm: 131, grupo: 'virada', visual: 'disco' },
  { video: 'UtF6Jej8yb4', nome: 'The Nights', artista: 'Avicii', drop: 74.3, antes: 73.58, bpm: 126, grupo: 'virada', visual: 'raios' },
  { video: 'HgzGwKwLmgM', nome: "Don't Stop Me Now", artista: 'Queen, na entrada da bateria', drop: 38.04, bpm: 156, grupo: 'virada', visual: 'confete' },
  { video: 'Tu7oq3VNgpY', nome: 'Shine On You Crazy Diamond', artista: 'Pink Floyd, na entrada da bateria', drop: 270.39, bpm: 71, grupo: 'virada', visual: 'cristal' },
  { video: 'YkADj0TPrJA', nome: 'In the Air Tonight', artista: 'Phil Collins, na virada da bateria', drop: 196.53, antes: 197.31, bpm: 95, grupo: 'virada', visual: 'branca' },

  { video: 'gCYcHz2k5x0', nome: 'Animals', artista: 'Martin Garrix', drop: 90.74, bpm: 128, grupo: 'adrenalina', visual: 'plateia' },
  { video: 'irfSOiH1_Ns', nome: 'Epic', artista: 'Sandro Silva e Quintino', drop: 112.9, bpm: 128, grupo: 'adrenalina', visual: 'raios' },
  { video: '7C1htv0HNro', nome: 'Great Spirit', artista: 'Armin van Buuren, Vini Vici e Hilight Tribe', drop: 156.66, bpm: 138, grupo: 'adrenalina', visual: 'graos' },
  { video: '9vMh9f41pqE', nome: 'Tremor', artista: 'Dimitri Vegas, Martin Garrix e Like Mike', drop: 47.85, bpm: 128, grupo: 'adrenalina', visual: 'roma' },
  { video: 'KnL2RJZTdA4', nome: 'Wizard', artista: 'Martin Garrix e Jay Hardway', drop: 72.14, bpm: 128, grupo: 'adrenalina', visual: 'viagem' },
  { video: '0EWbonj7f18', nome: 'Tsunami', artista: 'DVBBS e Borgeous', drop: 77, antes: 136.98, bpm: 128, grupo: 'adrenalina', visual: 'ondas' },
  { video: '1FPRNHHw79g', nome: 'Bigfoot', artista: 'W&W', drop: 45.43, antes: 82.94, bpm: 128, grupo: 'adrenalina', visual: 'plateia' },
  { video: 'HMUDVMiITOU', nome: 'Turn Down for What', artista: 'DJ Snake e Lil Jon', drop: 78.32, bpm: 100, grupo: 'adrenalina', visual: 'plateia' },
  { video: 'cbE0EsY8y9s', nome: 'Greyhound', artista: 'Swedish House Mafia', drop: 61.33, bpm: 125, grupo: 'adrenalina', visual: 'cristal' },
  { video: 'cBSYJqv0Fjc', nome: 'Do It To It', artista: 'ACRAZE e Cherish', drop: 142.45, bpm: 125, grupo: 'adrenalina', visual: 'globo' },
  { video: 'YUMdd27gYbk', nome: 'Dharma', artista: 'Headhunterz e KSHMR', drop: 67.68, bpm: 128, grupo: 'adrenalina', visual: 'fitas' },
  { video: '-34cBHy0B6M', nome: 'Cannonball', artista: 'Showtek e Justin Prime', drop: 56.61, bpm: 128, grupo: 'adrenalina', visual: 'raios' },
  { video: 'IxxstCcJlsc', nome: 'Clarity', artista: 'Zedd e Foxes', drop: 211.97, antes: 69.47, bpm: 128, grupo: 'adrenalina', visual: 'cristal' },
  { video: 'Io0fBr1XBUA', nome: "Don't Let Me Down", artista: 'The Chainsmokers e Daya', drop: 65.31, antes: 161.34, bpm: 80, grupo: 'adrenalina', visual: 'coracao' },
  { video: 'ALZHF5UqnU4', nome: 'Alone', artista: 'Marshmello', drop: 74.45, antes: 115.01, bpm: 142, grupo: 'adrenalina', visual: 'confete' },
  { video: 'Dr1nN__-2Po', nome: 'Secrets', artista: 'Tiësto, KSHMR e Vassy', drop: 105.31, bpm: 128, grupo: 'adrenalina', visual: 'disco' },
  { video: 'e-IWRmpefzE', nome: 'Bonfire', artista: 'Knife Party', drop: 55.25, antes: 165.55, bpm: 87, grupo: 'adrenalina', visual: 'roma' },
  { video: 'WSeNSzJ2-Jw', nome: 'Scary Monsters and Nice Sprites', artista: 'Skrillex', drop: 41.27, antes: 39.12, bpm: 140, grupo: 'adrenalina', visual: 'raios' },

  { video: '_ovdm2yX4MA', nome: 'Levels', artista: 'Avicii', drop: 160.29, bpm: 126, grupo: 'pista', visual: 'raios' },
  { video: '1y6smkh6c-0', nome: "Don't You Worry Child", artista: 'Swedish House Mafia e John Martin', drop: 95.93, bpm: 129, grupo: 'pista', visual: 'coracao' },
  { video: 'PkQ5rEJaTmk', nome: 'One (Your Name)', artista: 'Swedish House Mafia e Pharrell', drop: 155.34, bpm: 125, grupo: 'pista', visual: 'globo' },
  { video: 'XGedo4rM9lU', nome: 'Spaceman', artista: 'Hardwell', drop: 120.06, antes: 75.05, bpm: 128, grupo: 'pista', visual: 'viagem' },
  { video: 'y8trd3gjJt0', nome: 'Pepas', artista: 'Farruko', drop: 66.82, bpm: 130, grupo: 'pista', visual: 'confete' },
  { video: 'u31thuMehjM', nome: 'Losing It', artista: 'Fisher', drop: 123.05, bpm: 125, grupo: 'pista', visual: 'globo' },
  { video: 'iRA82xLsb_w', nome: 'Opus', artista: 'Eric Prydz', drop: 342.36, bpm: 126, grupo: 'pista', visual: 'branca' },
  { video: 'y6120QOlsfU', nome: 'Sandstorm', artista: 'Darude', drop: 30.85, antes: [94.3, 150.71], bpm: 136, grupo: 'pista', visual: 'cristal' },
  { video: 'IcrbM1l_BoI', nome: 'Wake Me Up', artista: 'Avicii', drop: 93.26, bpm: 124, grupo: 'pista', visual: 'raios' },
  { video: 'FGBhQbmPwH8', nome: 'One More Time', artista: 'Daft Punk', drop: 94.86, bpm: 123, grupo: 'pista', visual: 'disco' },
  { video: 'KlJAiwwGHMg', nome: 'Bazaar', artista: 'KSHMR e Marnik', drop: 166.83, bpm: 128, grupo: 'pista', visual: 'fitas' },
  { video: 'YJVmu6yttiw', nome: 'Bangarang', artista: 'Skrillex e Sirah', drop: 27.26, antes: 149.47, bpm: 110, grupo: 'pista', visual: 'raios' },
  { video: 'ebXbLfLACGM', nome: 'Summer', artista: 'Calvin Harris', drop: 61.21, bpm: 128, grupo: 'pista', visual: 'viagem' },
  { video: 'kOkQ4T5WO9E', nome: 'This Is What You Came For', artista: 'Calvin Harris e Rihanna', drop: 62.92, bpm: 124, grupo: 'pista', visual: 'globo' },
  { video: 'L8tb7ffIsyg', nome: 'Kernkraft 400', artista: 'Zombie Nation, na versão de estádio', drop: 75.18, bpm: 140, grupo: 'pista', visual: 'plateia' },
  { video: 'Lgs9QUtWc3M', nome: 'Better Off Alone', artista: 'Alice Deejay', drop: 44.07, bpm: 137, grupo: 'pista', visual: 'globo' },

  { video: 'JVpTp8IHdEg', nome: 'Hear Me Now', artista: 'Alok, Bruno Martini e Zeeba', drop: 85.52, bpm: 122, grupo: 'brasil', visual: 'disco' },
  { video: '6-O5vrgz_i0', nome: 'Vale Vale', artista: 'Alok e Zafrir', drop: 73.15, bpm: 134, grupo: 'brasil', visual: 'graos' },
  { video: 'DNWyr-R9aEY', nome: 'Big Jet Plane', artista: 'Alok e Mathieu Koss', drop: 89.71, bpm: 125, grupo: 'brasil', visual: 'viagem' },
  { video: 'gprAWYQ47uY', nome: 'Pour Over', artista: 'Vintage Culture e Adam K', drop: 44.11, bpm: 118, grupo: 'brasil', visual: 'globo' },
];

/** O clássico tocado nesse ponto do vídeo, pelo drop de hoje ou por um que o site já usou. */
export const classicoEm = (video, drop) => CLASSICOS.find((c) => c.video === video && [c.drop, c.antes ?? []].flat().some((d) => Math.abs(d - drop) < 0.01));
