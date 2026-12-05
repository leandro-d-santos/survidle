# 03 · Estado atual do jogo

> Situação em 05/12/2026.

## O que já existe

### Motor de combate (pronto e testado)

O "cérebro" da luta. Calcula tudo: tiros, dano, recarga, habilidades, zumbis andando, explosões.

- **Determinístico**: a mesma luta com a mesma "semente" dá sempre o mesmo resultado em qualquer aparelho. Isso permite ao servidor conferir se ninguém trapaceou, sem precisar transmitir a luta.
- **Leve**: uma luta inteira (~1 min de jogo) é calculada em **~3,6 ms** (era 0,6 ms antes dos kits). 10 mil jogadores ao mesmo tempo custam ~0,45 núcleo de processador para validar 100% das lutas.
- **92 testes automáticos** passando (inclui ondas, caminhada, retaguarda, cópias, raridade, potencial, itens, os 15 kits com as 75 habilidades, e os mapas: fase global sem fim, bônus, Gritador, fogo, poças, invocação, variantes, conjuntos, modificações e linhas do Protótipo).
- Já contém: 15 personagens com kit, armas, acessórios, munições, 3 corpo a corpo com 7 modificações, arremessáveis, equipamento com 3 conjuntos (17 peças novas), 15 tipos de zumbi (7 do Subúrbio + 8 dos mapas 2 e 3) e 4 variantes, 3 mapas × 10 fases em dificuldades de Dia e Noite sem fim. Detalhes em `04-mecanicas.md`, `11` e `13`.

### Protótipo jogável (navegador, sem servidor)

| Recurso | Situação |
|---|---|
| Luta ao vivo (20 atualizações/s) com cenário, tiros, números de dano, explosões, tremor de tela | ✅ arte provisória |
| Modo **Animação** / **Números** / **Barra flutuante** | ✅ |
| Luta continua com a aba em segundo plano | ✅ |
| Ganho com o jogo fechado (50% até 8 h) + janela "Enquanto você esteve fora" | ✅ |
| 3 mapas (Subúrbio, Centro, Hospital) × 10 fases, cada uma uma rua com 5 ondas (6 na Noite) e caminhada (ver `12`, `13`), avançar sozinho sem fim, perdeu → volta uma fase | ✅ |
| Dificuldades de Dia (5) e Noite (sem fim), bônus de mapa, variantes, zumbis com fogo, poça, grito, regeneração e invocação | ✅ |
| Tela de mapas com Poder recomendado por fase; 2 loadouts ligados a bônus com troca automática | ✅ |
| Bolsa de baús: Abrir 1 / Abrir 10 com animação; "Todos" (VIP) desligado (ver `10`) | ✅ |
| Ouro, XP, subir de nível, **treinar** (comprar nível com ouro) | ✅ |
| Itens como exemplares: raridade, nível, linhas extras, peso; gerados pelos baús (ver `11`, seção 15) | ✅ |
| Editor de loadout completo + ordem da formação | ✅ |
| Cópias com raridade, atributos e potencial; 15 personagens com kit (passiva + 2 de 5 habilidades); rádio nos baús (ver `09`, seção 15) | ✅ |
| Passar o bastão (XP de uma cópia para outra, em ouro, com limite diário; ver `10`, seção 2) | ✅ |
| Mochila por tipo: quem usa, travar, vender, vender Sucata livres (grátis no protótipo, "VIP no lançamento"; preço em `11`) | ✅ |
| Conjuntos Obra/Bombeiro/Socorrista, linhas Antichamas e Antiácido, modificações de corpo a corpo, linha única do Protótipo (ver `11`, seção 16) | ✅ |
| Equipar melhores (por personagem e no esquadrão), Remover todos, Fixar peça | ✅ |
| Escudo, ranking, VIP | ❌ depois (ranking precisa de servidor) |
| Estatísticas, salvar, apagar progresso | ✅ |
| Save | ⚠️ só no navegador (localStorage) |
| Servidor, contas, login | ❌ ainda não |
| Abrigo, Oficina (combinar itens, `11` §17), incursões, torre, passe, loja, PvP, Colônia, mercado | ❌ fases futuras |
| Arte final, sons, música | ❌ **frente da direção de arte** |

### Como a arte está hoje (provisória)

- **Sobreviventes**: retângulos coloridos por função (cabeça, tronco, pernas) desenhados por código, segurando o sprite da arma.
- **Zumbis**: formas por código, cor e tamanho por tipo; barra de vida; marca vermelha quando o Batedor marca.
- **Armas**: sprites do pacote gratuito (`arte-provisoria/`), escalados 1,5×, com flash do cano.
- **Cenário**: céu em faixas, lua, prédios com janelas acesas, rua, barricada, neblina — tudo por código.
- **Efeitos**: rastro de tiro, número de dano (branco normal, amarelo crítico, laranja fogo, azul torreta), círculo de explosão, tremor de tela.

## Como rodar o protótipo

Pré-requisito: **Node.js 24** ou mais novo.

```bash
cd survidle
npm install
npm run dev
```

Abra o endereço mostrado (normalmente `http://localhost:5173`). Para testar **no celular**: mesmo Wi-Fi, use o endereço "Network" que aparece no terminal.

> Problema conhecido: se aparecer `Cannot find module @rollup/rollup-win32-x64-msvc`, o registro de pacotes usado não tem o binário nativo da versão mais nova do rollup. O `package.json` da raiz já fixa `rollup` em uma versão que existe (`overrides`). Se acontecer de novo, apague `node_modules` e `package-lock.json`, confira a última versão disponível com `npm view @rollup/rollup-win32-x64-msvc version` e ajuste o `overrides`.

### Roteiro de teste sugerido (QA)

1. Deixe a primeira luta rodar inteira. A interface explica o que está acontecendo?
2. Troque para **Números** e volte para **Animação**. A luta continua igual?
3. No Chrome/Edge do PC, abra a **Barra**. Ela fica por cima de outros programas?
4. Minimize a aba por 2 min e volte. A luta "alcançou" o tempo?
5. Feche o jogo por 5+ min e abra. Aparece "Enquanto você esteve fora"?
6. Na aba **Esquadrão**, coloque um supressor e munição subsônica em todos. Os zumbis "atraídos pelo barulho" diminuem?
7. Mude a formação (quem vai na frente). O que acontece quando o Tanque não é o primeiro?
8. Anote onde você **travou** no progresso e por quanto tempo.

## Números do ritmo atual

**Atualização 05/12 (3 mapas, tudo ligado)**: robô abre todos os baús da bolsa após cada luta e usa "Equipar melhores". Mediana de 4 jogadores, jogo aberto:

| Mapa | Chefe cai em (somado) | Faixa |
|---|---|---|
| 1 · Subúrbio | 10h18 | 7h39–11h38 |
| 2 · Centro | 26h55 | 23h38–29h04 |
| 3 · Hospital | 42h43 | 40h55–43h38 |

Ouro até o fim do mapa 3: lutas ~555 mil, vendas ~185 mil, treino ~725 mil (64 níveis comprados, ~188 por XP). Curva de força: `CURVE` em `packages/sim/src/content.ts`; para testar outra: `MAPSTEP=12000 STAGESTEP=10800 BOSSBP=8500 node apps/client/scripts/progression.ts 4 70`. Detalhes em `13`, seção 12.

Abaixo, histórico da zona 1 antes dos mapas (04/12).

Simulação de progressão (04/12): um robô joga com as regras reais do protótipo (ouro, XP, baús, rádio, itens, treino). A cada luta ele veste os melhores itens pelo Poder, monta o melhor esquadrão, treina quem tem menos nível e vende o que sobra. O tempo conta só as lutas, como se o jogo ficasse aberto. Rodar: `node apps/client/scripts/progression.ts [jogadores] [horas] [off=train,gear,radio,baton]`. Relatório dos kits: `node packages/sim/scripts/kits.ts`.

Primeiro resultado: a zona 1 caía em 1–2,5 h, fácil demais para a regra M24. O nível do item seguia a fase, a mochila caía quase toda luta e as fases 7–10 subiam pouco. Ajustes feitos, em loop com a simulação:
1. O item cai com nível entre a fase − 3 e a fase.
2. A Mochila abandonada cai no máximo 1 a cada 3 min (era 1 min).
3. As fases 7–10 ficam ×1,2 mais fortes por fase.

O treino ficou como estava: com as paredes maiores ele passou a pesar (sem treinar, a parede do chefe dobra). A meta assumida é a zona 1 em ~6–10 h de jogo aberto, ajustável.

Mediana de 12 jogadores, depois dos ajustes, dos kits e do passe de economia (04/12, noite):

| Fase | Chega em | Preso nela | Derrotas | Poder ao chegar | Nível médio | Item usado (raridade · nível) |
|---|---|---|---|---|---|---|
| 1–6 | 0–8 min | 1–2 min cada | 0 | 1.500–1.770 | 1–3 | Sucata · 1 |
| 7 | 10 min | 26 min | 7 | 1.780 | 3,2 | 1,2 · 1,3 |
| 8 | 37 min | 1h24 | 19 | 2.419 | 6,0 | 1,5 · 3,1 |
| 9 | 2h00 | 1h38 | 23 | 3.873 | 10,2 | 1,7 · 4,7 |
| 10 (chefe) | 3h42 | 4h51 | 55 | 5.174 | 13,6 | 1,7 · 5,2 |

O chefe da fase 10 cai entre **5h13 e 10h32** (mediana ~7,5 h). Antes dos kits: 5h21–13h36, mediana ~7 h.

Ouro de um jogador na zona 1 (passe de economia): lutas ~40–70 mil, vendas ~5–15 mil (~15%), treino gasta quase tudo (20–27 níveis comprados, contra 55–70 por XP). O bastão quase não é usado (0–1 aposentada): as cópias do banco não têm XP. Preços em `10` (seção 2) e `11` (seção 15).

Os números de antes dos ajustes (chefe em 1–2,5 h) e o teste de alavancas mostraram que **trocar item** é o que move o jogo: sem ele, ninguém vencia o chefe em 24 h. Treino e rádio quase não mexiam.

Fica para ver:
- Derrota não tira progresso (volta uma fase).
- O robô é atento: troca item a cada luta. O jogador real que olha pouco vai mais devagar.
- O tempo fora (só ouro, 50%) não entra na conta.

Balanceamento por nível: fase mais alta com alguma vitória (`scripts/stages.ts`, itens Sucata nível 1, depois dos ajustes de 04/12):

| Nível | Esquadrão inicial | Esquadrão equipado (Sucata) |
|---|---|---|
| 1 | fase 5 | fase 7 (17%) |
| 5 | fase 6 (33%) | fase 7 (67%) |
| 10 | fase 6 | fase 7 |
| 20 | fase 7 (50%) | fase 8 (33%) |
| 30 | fase 7 | — |

Leitura:
- **O loadout pesa muito**: um esquadrão nível 1 equipado vai tão longe quanto um nível 20 sem equipamento. É intencional, é o pilar do jogo.
- Da fase 8 em diante, só nível de personagem e item Sucata não bastam: é preciso item de nível e raridade maiores, ou cópia melhor.

## Onde está cada coisa (código)

```
survidle/
  packages/sim/      motor de combate (regras e números em src/content.ts)
  apps/client/       o jogo no navegador
    public/assets/weapons/   sprites provisórios das armas
    src/render/scene.ts      desenho da luta (onde a arte final vai entrar)
    src/ui/                  telas (Svelte)
```

> Para trocar números de balanceamento: `packages/sim/src/content.ts`. Todo número de lá está explicado em `04-mecanicas.md`.
