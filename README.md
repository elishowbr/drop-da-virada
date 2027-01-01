# Drop da Virada

Escolha a música e o drop bate exatamente à meia-noite do dia 31, no horário de Brasília ou em outro fuso do Brasil.

## Como funciona

1. **Hora certa.** Ao abrir, a página mede a diferença entre o relógio do aparelho e um servidor de tempo em UTC (Akamai, com Cloudflare de reserva) e mostra a margem de erro. Os fusos são fixos (Brasília é UTC−3): celulares com tabela de fusos antiga ainda somam uma hora de horário de verão.
2. **Conta para trás.** Se o drop está em 1:01 da música, ela entra às 23:58:59. O áudio é agendado no relógio da placa de som, não em `setTimeout`, e conferido três vezes por segundo.
3. **Sete segundos, sete ondas.** No fim da contagem, uma cor cobre a tela a cada segundo, até o drop.
4. **Cada música tem sua cena.** Depois do zero, a tela anima no compasso exato da faixa, com fogos: taças brindando em Champanhe, sombrinhas em Pé Direito, uma uva por batida em Doze Uvas. Os desenhos estão em [`js/cenas.js`](js/cenas.js).

## A playlist

Em "Ou traga a sua música" cabem até 50 músicas, de links do YouTube (um por linha) ou arquivos do aparelho. Cada uma guarda o próprio drop, e uma delas é escolhida para tocar na virada; as outras ficam de opção. A lista fica no aparelho.

"Chamar a galera" leva a playlist, os drops e a música da virada no link. Arquivos não vão: se a música da virada for um arquivo, quem abrir o link ouve Sete Ondas. A lógica está em [`js/playlist.js`](js/playlist.js), e a tela, em [`js/sua.js`](js/sua.js) e [`js/convite.js`](js/convite.js).

## As músicas

| Origem | Precisão | Precisa de internet na hora |
| --- | --- | --- |
| Ondas: 14 faixas originais, sintetizadas no próprio aparelho | milissegundos | não, depois da primeira visita |
| Arquivo do aparelho, com detecção automática do drop | milissegundos | não |
| YouTube: clássicos ou qualquer link | cerca de 0,1 s; o app espera os anúncios passarem e, se o vídeo não estiver tocando a 6 s do zero, Sete Ondas assume | sim |

As 14 faixas são código: [`js/som/compor.js`](js/som/compor.js) e [`js/som/segunda-mare.js`](js/som/segunda-mare.js) têm as partituras, [`js/som/baterias.js`](js/som/baterias.js) os ritmos e [`js/som/mesa.js`](js/som/mesa.js) os sintetizadores. Nenhum áudio é hospedado aqui.

## Rodar

Não há dependências nem etapa de build.

```
npm run dev    # http://localhost:4321
npm test       # relógio, músicas, cenas, playlist e detector de drop
```

Para adicionar um clássico, inclua o vídeo, o segundo do drop, o andamento, o grupo da lista e a cena em [`js/classicos.js`](js/classicos.js). Só entra música com subida, um instante de silêncio e um drop que explode. Se corrigir um drop já publicado, guarde o valor velho em `antes` (ou uma lista, se já houver outro): os links antigos passam a abrir no ponto novo.

## Links que já abrem prontos

- `?onda=lentilha&fuso=brasilia`
- `?yt=CODIGO_DO_VIDEO&drop=76.1&nome=Minha%20música`
- `?lista=CODIGO7636.CODIGO` junta músicas à playlist: o código do vídeo seguido do drop em centésimos de segundo, se já estiver marcado
