# 11 · Itens: estrutura, raridade, linhas, conjuntos e peso (proposta)

> Status: 🟢 **implementado em grande parte** (04–05/12/2026; ver seções 15 e 16). Falta escudo e modificações de escudo. Números são 1ª passada.
> Catálogo atual (armas, acessórios, munições, equipamento): `04-mecanicas.md`, seção 6. Personagens: `09-personagens.md`. Baús: `10-baus-e-conveniencias.md`.

---

## 1. Princípios

1. **O loadout é o pilar do jogo.** Item bom precisa mudar a luta de forma visível, não só somar número.
2. **Realista**: raridade é **procedência** (de onde o item veio), e as linhas extras são coisas que existem (gatilho ajustado, cano flutuado, costura reforçada). Nada de "+5 de fogo sagrado".
3. **Idle**: nada de durabilidade nem conserto obrigatório. Item não quebra.
4. **Livre**: qualquer personagem usa qualquer item. Os únicos limites são realistas: o escudo só com primária de uma mão e o peso.

## 2. O que forma um item

```
Item (exemplar que o jogador tem)
├─ Base        → o tipo, do catálogo fixo: "Fuzil de assalto", "Colete com placa"
├─ Raridade    → procedência: Sucata … Protótipo (sorteada no baú)
├─ Nível       → a fase onde caiu (1–10 na Zona 1, 11–20 na Zona 2…)
├─ Linhas      → 0 a 3 atributos extras sorteados, conforme a raridade
├─ Linha única → só no Protótipo: efeito especial fixo daquela base
└─ Conjunto    → algumas bases fazem parte de um conjunto (bônus por peças)
```

Raridade, nível e linhas **nunca mudam** depois que o item cai, como na cópia de personagem.

## 3. Raridade (procedência)

Mesmos 7 níveis e cores dos personagens (`09`, seção 3):

| Cor | Item | Multiplicador do valor principal | Linhas extras |
|---|---|---|---|
| Cinza | **Sucata** | ×1,00 | 0 |
| Verde | **Improvisado** | ×1,15 | 1 |
| Azul | **Comercial** | ×1,30 | 1 |
| Roxo | **Policial** | ×1,50 | 2 |
| Dourado | **Militar** | ×1,75 | 2 |
| Vermelho | **Forças Especiais** | ×2,00 | 3 |
| Furta-cor | **Protótipo** | ×2,50 | 3 + linha única |

## 4. Valor principal e escala

Cada tipo de item tem **um valor principal**, que escala com raridade e nível. O resto da base (cadência, pente, alcance, encaixes) é **fixo**.

| Tipo | Valor principal | O que é fixo da base |
|---|---|---|
| Arma de fogo | Dano por tiro | Cadência, pente, recarga, alcance, crítico, perfuração, barulho, encaixes |
| Corpo a corpo | Dano por golpe | Velocidade, alcance |
| Arremessável | Dano | Raio, recarga, alcance |
| Escudo | Armadura | Chance de bloqueio |
| Capacete, colete, calça, bota | Armadura e/ou vida | Peso |
| Mochila | Vida | Capacidade de carga |
| Gadget, acessório | Efeito em % | Encaixe |

```
valor fixo (dano, armadura, vida) = base × raridade × 1,06^(nível − 1)
valor em %  (gadget, acessório, linhas) = base × (0,6 + 0,4 × raridade)
```

- O **nível** faz o item acompanhar a força dos zumbis em cada zona. A curva de 6% por nível é chute: balancear junto com a dos zumbis.
- Valores em % **não** escalam com o nível, só com a raridade, e de forma abrandada. Senão +30% de cura vira +200%. É a mesma regra das habilidades.
- **Sem nível mínimo para usar**: um item de nível 30 pode ir num personagem de nível 5. Quem cai na fase alta é premiado.

**Exemplo**: Fuzil de assalto, **Militar**, nível 14. Dano = 38 × 1,75 × 1,06¹³ (2,13) = **141 por tiro**. Linhas: *Gatilho ajustado* +6% de cadência; *Cano flutuado* +3 de crítico. Encaixes: os 5.

## 5. Linhas extras

Sorteadas quando o item cai: quantidade pela raridade, valor dentro da faixa (já com o fator da raridade). **A mesma linha não se repete** no mesmo item.

### Armas (de fogo e corpo a corpo)

| Linha | Efeito | Faixa base | Só em |
|---|---|---|---|
| Bem conservada | +dano | 4–8% | — |
| Gatilho ajustado | +cadência | 3–6% | Fogo |
| Cano flutuado | +crítico | 2–4 pontos | Fogo |
| Câmara polida | Recarga mais rápida | 4–8% | Fogo |
| Cano longo | +alcance | 5–10% | Fogo |
| Raiamento novo | +perfuração | 4–8% | Fogo |
| Silenciosa | −barulho | 8–15% | Fogo |
| Fio de navalha | +crítico | 3–5 pontos | Corpo a corpo |
| Cabo emborrachado | Golpe mais rápido | 4–8% | Corpo a corpo |
| Leve | −peso | 10–20% | — |

### Equipamento (capacete, colete, calça, bota, mochila, escudo)

| Linha | Efeito | Faixa base |
|---|---|---|
| Costura reforçada | +armadura | 4–8 (escala com nível) |
| Acolchoado | +vida | 3–6% |
| Bolsos extras | +pente | 5–10% |
| Ajuste firme | Recarga mais rápida | 3–6% |
| Antichamas | −dano de fogo e explosão | 8–15% |
| Antiácido | −dano do ácido do Cuspidor | 10–20% |
| Leve | −peso | 10–20% |

### Linha única do Protótipo (exemplos)

O Protótipo (raridade máxima) ganha, além das 3 linhas sorteadas, **um efeito especial com nome**: é o "item lendário" do gênero, em versão realista.

A linha é **fixa por base** (✅ decidido em 04/12): **todo** Fuzil de assalto Protótipo tem a Mira térmica; **todo** Colete com placa Protótipo tem a Placa cerâmica. O jogador sabe o que está caçando ("quero o fuzil protótipo por causa da mira térmica"), e o mercado fica fácil de entender. A alternativa seria sortear a linha de uma lista, o que dá mais variedade, mas vira loteria dentro da loteria.

| Base | Linha única |
|---|---|
| Fuzil de assalto | **Mira térmica**: +10% de crítico à noite e vê o Inchado de longe (prioriza atirar nele antes de chegar) |
| Rifle de ferrolho | **Munição experimental**: atravessa o primeiro zumbi |
| Colete com placa | **Placa cerâmica**: o primeiro golpe de cada zumbi é zerado |
| Escudo balístico | **Visor blindado**: o bloqueio também vale contra o cuspe |
| Bota | **Solado de kevlar**: imune à armadilha e ao fogo no chão |

## 6. Peso

| Item | Peso |
|---|---|
| Pistola / revólver | 1 |
| Submetralhadora / besta | 3 |
| Fuzil / escopeta | 4 |
| Rifle de ferrolho | 5 |
| Metralhadora leve | 8 |
| Corpo a corpo | 1–3 |
| Escudo | 4 (placa) a 8 (balístico) |
| Colete kevlar / com placa | 3 / 8 |
| Capacete, calça, bota | 1–2 cada |
| Arremessável, gadget | 1 |

✅ **Entra no lançamento** (decidido em 04/12).

- **Capacidade** = 20 + Força ÷ 5 + mochila (trilha +8, tática +12).
- O peso mexe em **duas coisas**:

| Carga (peso ÷ capacidade) | Deslocamento | Cadência e recarga |
|---|---|---|
| Até 50% | 100% | Normal |
| 50% a 100% | Cai até −20% | Normal |
| Acima de 100% | −2% por ponto excedente (até −50%) | −2% por ponto excedente (até −40%) |

- **O esquadrão anda no ritmo do mais lento.** É realista e é a graça: um Nery com escudo balístico e placa atrasa o grupo inteiro.
- Andar mais devagar = **menos lutas por hora** = menos ouro, XP e baús. O jogador escolhe entre um esquadrão blindado e lento ou um leve e rápido.
- A tela mostra a barra de peso no loadout e a velocidade do esquadrão (com o "mais lento" destacado).

> ⚠️ **Muda o combate de hoje**: no protótipo o esquadrão fica **parado** e os zumbis vêm até ele (`04`, seção 2). Com o deslocamento, a fase passa a ser **uma rua com várias ondas**: o esquadrão **caminha** até o próximo grupo (alguns segundos, como no Valor: "Caminhando até os próximos inimigos"), **para e luta**. A barricada da Graça é montada a cada parada. Ver pergunta 1.

## 7. Escudo

- Ocupa o encaixe **secundário**.
- Só com primária **de uma mão**: pistola, revólver, submetralhadora.
- Bases: Placa de trânsito, Porta de carro, Escudo de choque, Escudo balístico (detalhes no `09`, Nery).

## 8. Modificações (o "melhorar" do Survidle)

**Não tem "+1 a +10".** Subir número de item clicando repetidas vezes não combina com idle e precisa de automação para não virar trabalho.

O "melhorar" é **gambiarra**, no estilo dos mods do Dying Light, mas realista:
- A arma de fogo já tem a dela: os **acessórios** (mira, carregador, cano, coronha, empunhadura).
- A arma **corpo a corpo** e o **escudo** ganham **1 encaixe de modificação**.
- A modificação é um **item que cai no baú** (com raridade, como os acessórios). Encaixar é como pôr uma mira: uma decisão de loadout, uma vez só. Nada de grind.

### Modificações de corpo a corpo

| Modificação | Efeito | Combina com |
|---|---|---|
| **Pregos** | +dano; golpes causam sangramento | Taco |
| **Arame farpado** | Sangramento mais forte; o zumbi fica 15% mais lento | Taco, machado |
| **Pano com gasolina** | Golpes põem fogo (queimadura por 3 s) | Qualquer um |
| **Lâmina serrilhada** | +crítico; crítico causa sangramento | Facão |
| **Fita no cabo** | Golpes 10% mais rápidos | Qualquer um |
| **Taser na lâmina** | 15% de chance de atordoar por 0,5 s | Facão, faca |
| **Cabeça de marreta** | +dano; empurra 1 m | Taco |

### Modificações de escudo

| Modificação | Efeito |
|---|---|
| **Espetos** | Quem bate no escudo toma dano |
| **Visor** | +5% de bloqueio |
| **Lanterna de choque** | Ao bloquear, 20% de chance de atordoar por 0,5 s |
| **Revestimento de borracha** | −20% de dano de explosão |

- Os valores das modificações escalam com a raridade, como os acessórios.
- **Futuro, com o Abrigo**: a **oficina** pode **fabricar** modificações com peças (de desmontar itens), numa **fila que anda sozinha**, inclusive com o jogo fechado. Aí sim dá para ter um "melhorar" automatizado e com cara de idle.

## 9. Conjuntos

Peças dos **6 encaixes de equipamento** (capacete, colete, calça, bota, mochila, gadget). O bônus vem com 2, 4 e 6 peças do mesmo conjunto, **de qualquer raridade**. Cada conjunto cai num **lugar que faz sentido**.

| Conjunto | Onde cai | Peças | 2 peças | 4 peças | 6 peças |
|---|---|---|---|---|---|
| **Choque** | Incursão Delegacia | Capacete de choque, colete de choque, calça tática, coturno, mochila tática, rádio | +5% de bloqueio | +15% de armadura | Ao bloquear, atordoa o zumbi por 0,5 s |
| **Bombeiro** | Zona do centro (incêndios) | Capacete de bombeiro, jaqueta antichamas, calça antichamas, bota de bombeiro, cilindro de ar, lanterna | −30% de dano de fogo e explosão | +15% de vida | Imune a queimadura; +20% de dano com machado |
| **Caçador** | Zona rural (futura) | Boné, colete de caça, calça camuflada, bota de trilha, mochila de caça, binóculo | −20% de barulho | +8% de crítico | O primeiro tiro em zumbi sem dano causa +50% |
| **Socorrista** | Zona do hospital | Boné, jaqueta refletiva, calça, tênis, bolsa de socorro, kit médico | +10% de cura | +15% de vida | Curas também dão vida temporária de 20% do valor curado |
| **Obra** | Subúrbio (Zona 1) | Capacete de obra, colete refletivo, calça de brim, botina, cinto de ferramentas, furadeira | +20% de vida da barricada | +15% de armadura | A barricada começa com um Reforço extra |
| **Militar** | Base militar (só Militar ou acima) | Capacete militar, colete balístico, calça, coturno, mochila militar, rádio militar | +10 de armadura | +10% de dano | +10% de vida, dano e armadura |

- Os conjuntos combinam com personagens (Choque ↔ Nery, Obra ↔ Graça, Socorrista ↔ médicos), mas **qualquer um usa**.
- A tela do personagem mostra os conjuntos com o contador de peças ("Choque 4/6") e o "Conjunto ideal" (atalho que equipa as peças que o jogador tem).

## 10. Munição

- Munição **não tem raridade**: é um **tipo desbloqueado** (Comum, Perfurante, Incendiária, Expansiva, Subsônica), infinito, como hoje.
- Desbloqueia ao cair pela primeira vez. Vale para todas as armas de fogo do personagem.
- A munição do Seu Valdir **soma** com a munição equipada (`09`, Engenheiro).

## 11. Catálogo: o que entra além do atual

| Tipo | Novos | Para quem |
|---|---|---|
| Arma de fogo | Metralhadora leve, Escopeta de cano duplo | Tião |
| Acessório | Mira holográfica (mira), Bipé (empunhadura: +dano, −cadência) | Kaio |
| Escudo | Placa de trânsito, Porta de carro, Escudo de choque, Escudo balístico | Nery |
| Equipamento | 36 peças dos 6 conjuntos | — |

## 12. O que fazer com item que sobra

| Ação | Resultado | Em massa |
|---|---|---|
| **Vender para a loja** | Ouro (pela raridade e pelo nível) | VIP |
| **Vender no mercado** | Preço definido pelo jogador, em ouro (decisão E3) | — |
| **Desmontar** | Peças (recurso para a oficina do Abrigo, futuro) | VIP |
| **Combinar** (futuro) | 4 da mesma raridade viram 1 item novo, com chance de subir de raridade (seção 17) | VIP |
| **Bloquear** | Não vende, não desmonta, não sai no "equipar melhores" de outro | — |
| **Fixar** | Os botões automáticos não tiram do personagem | Fixar todos (grátis) |

Nada acontece sozinho: a mochila enche, e o jogador decide.

## 13. O que muda no motor (nota para o dev)

| Mudança | Tamanho |
|---|---|
| Item vira **exemplar** (base + raridade + nível + linhas) em vez de "desbloqueado" | Médio (`types.ts`, `stats.ts`, save) |
| Linhas e conjuntos como `Mod` (o sistema já existe) | Pequeno |
| Linha única do Protótipo: efeitos especiais | Médio (caso a caso) |
| Peso e capacidade | Pequeno |
| **Deslocamento**: fase vira rua com ondas; o esquadrão anda no ritmo do mais lento | **Grande** (muda o combate de hoje) |
| Escudo no secundário | Pequeno |
| Encaixe de modificação (corpo a corpo, escudo) + sangramento | Pequeno |
| Geração do item no baú (base pela zona, raridade pela tabela, linhas pela semente) | Médio |

## 14. Decisões e perguntas

Decidido em 04/12:
- **Sem "+1 a +10"**: melhorar = **modificação** (gambiarra) encaixada, como acessório. Fabricar com fila automática só com o Abrigo.
- **Peso entra no lançamento** e também tira **velocidade** (o esquadrão anda no ritmo do mais lento).
- Conjunto conta peça **de qualquer raridade**.
- Linha única do Protótipo é **fixa por base**.
- **Deslocamento com ondas**: a fase vira uma rua com várias ondas; o esquadrão caminha, para e luta; a barricada é montada a cada parada. Substitui o "esquadrão parado" de `04`, seção 2.
- Curva de **6% por nível** de item como ponto de partida.

Em aberto: nada neste documento por enquanto.

## 15. Implementado (04/12)

Primeira versão no motor e no protótipo:

- **Item é exemplar**: base + raridade (Sucata a Protótipo) + nível + linhas. Raridade, nível e linhas nunca mudam. Um item fica com uma pessoa por vez.
- **Escala**: valor fixo (dano, vida, armadura) × multiplicador da raridade × 1,06^(nível−1). Valor em % (crítico, tiro mais rápido) × (0,6 + 0,4 × raridade), sem nível. Só o lado bom cresce: a luneta continua com −10% de cadência em qualquer raridade.
- **Linhas extras**: quantidade por raridade 0/1/1/2/2/3/3, sem repetir. 14 linhas (arma de fogo, corpo a corpo e equipamento), entre elas "Bem cuidada", "Gatilho ajustado", "Silenciosa", "Fio de navalha", "Bolsos extras" e "Leve" (−peso). Acessório, arremessável e munição não têm linha.
- **Peso**: capacidade = 20 + Força ÷ 5 + mochila. Até 50% de carga, nada muda. De 50% a 100%, anda mais devagar (até −20%). Acima de 100%, cada ponto excedente tira 2% de cadência e recarga (no máximo −40%; caminhada no máximo −50%). O esquadrão anda no ritmo do mais lento.
- **Baú gera o item**: a base sai pela fase (cada base tem fase mínima), a raridade pela tabela do baú (doc 10), o nível pela fase menos 0 a 3 (sorteado: item melhor é sorte, não garantia) e as linhas pela semente. Munição não tem raridade: achar um tipo libera ele para todos.
- **Mochila nova**: abas por tipo, ordem por raridade e nível, linhas com nome, quem está usando, travar e vender. O botão "vender Sucata livres" vende de uma vez o que não está equipado nem travado.
- **Preço de venda** (passe de economia, 04/12): 12 × (nível + 3) × multiplicador da raridade². Sucata nível 1 = 48 ouro. Na simulação, vender dá ~15% do ouro da zona 1 (lutas ~40–70 mil, vendas ~5–15 mil); o treino gasta quase tudo.
- **Conflito com o doc 10** (venda em lote no VIP): resolvido por ora (05/12, M25). Fica grátis no protótipo, com o aviso "(VIP no lançamento)".
- **Save v3**: o save antigo é convertido sozinho. Cada item que a pessoa tinha vira um exemplar Sucata nv 1, e os ids desconhecidos são ignorados.

Ficou para depois: escudo no secundário (seção 7) e modificações de escudo (seção 8). O resto entrou em 05/12 (seção 16).

## 16. Implementado (05/12)

- **Conjuntos** (seção 9): **Obra** (mapa 1), **Bombeiro** (mapa 2) e **Socorrista** (mapa 3), bônus com 2, 4 e 6 peças de qualquer raridade. Obra: barricada +20% de vida, +15% de armadura, barricada +50%. Bombeiro: −30% de fogo e explosão, +15% de vida, imune a queimadura e +20% de dano com machado. Socorrista: +10% de cura, +15% de vida, cura dá vida temporária de 20% do valor curado. 17 peças novas (o Kit médico entra no Socorrista). **Cada peça só cai no mapa dela.** A aba Esquadrão mostra as faixas do conjunto (ativas em destaque).
- **Linhas Antichamas** (−8 a −15% de dano de fogo) e **Antiácido** (−10 a −20% de ácido e gás), só em equipamento. Somadas ao conjunto, o piso é −50% (nada vira imune).
- **Modificações de corpo a corpo** (seção 8): encaixe "Modificação" embaixo da arma corpo a corpo, 7 peças (pregos, arame farpado, pano com gasolina, lâmina serrilhada, fita reforçada, taser, marreta). Efeitos: sangramento, lentidão, queimadura, atordoar e empurrar. Caem a partir da fase 3–9.
- **Linha única do Protótipo** (raridade 7, fixa por base): fuzil "Mira térmica" (mira primeiro no que explode; +10% de crítico à noite); sniper "Experimental" (o tiro atravessa e acerta o zumbi de trás); colete de placa "Cerâmica" (o primeiro golpe de cada zumbi não causa dano); bota militar "Sola de kevlar" (ignora poças e gás no chão). Bases sem linha única recebem só as linhas normais.
- **Equipar melhores / Remover todos / Fixar** (doc 10, seção 3).

## 17. Futuro: Oficina (combinar itens)

Proposta de 05/12, ainda **não decidida** e **fora do beta**. Referência: aba **Forja → Combinar** do Valor Idle (`referencia/analise-valor-idle.md`, seção 7). No Survidle o nome seria **Oficina** (ou "Bancada"): sobrevivente não forja, ele junta peças e faz gambiarra.

**Como funciona:**

- O jogador escolhe **4 itens da mesma raridade**. Os 4 são consumidos e viram **1 item novo**, do tipo de um dos 4.
- Com a **chance da tabela**, o item novo sai **uma raridade acima**. Se falhar, sai **1 item da mesma raridade** (os 4 viram 1).
- Não entram itens **equipados, travados ou fixados**.
- Isso não quebra a regra "raridade nunca muda" (seção 2): nenhum item sobe de raridade, porque a Oficina **cria um exemplar novo**.

| De | Para | Chance | Se falhar |
|---|---|---|---|
| Sucata | Improvisado | 25% | volta 1 Sucata |
| Improvisado | Comercial | 15% | volta 1 Improvisado |
| Comercial | Policial | 10% | volta 1 Comercial |
| Policial | Militar | 6% | volta 1 Policial |
| Militar | Forças Especiais | 4% | volta 1 Militar |
| Forças Especiais | Protótipo | 2% | volta 1 Forças Especiais |

As chances são as do Valor Idle e servem de ponto de partida. Precisam passar pela simulação de progressão, porque a Oficina acelera a raridade e mexe na "parede" das fases 7–10.

**Tela** (como na referência):

- Chips de raridade com a chance ("Sucata · 25% → Improvisado"). Tocar num chip filtra a mochila por essa raridade.
- 4 encaixes para os itens. Abaixo, a prévia: "**25% Improvisado** · 75%: volta 1 Sucata".
- Botões: **Escolher os 4 mais fracos** (menor nível; respeita travar e fixar), **Combinar** e **Combinar todos (N×)**, que é **VIP**. O VIP já prevê "abrir/combinar em lote" no doc `07`.
- Resultado em janela própria:
  - **Sucesso:** raios na cor da raridade nova, "**Subiu de raridade!** Sucata → Improvisado", nome e etiqueta do item.
  - **Falha:** fundo vermelho, "**Falhou!** Os 4 viraram 1 item Sucata. Tente de novo!".
  - Nas duas, o item mostra os valores e as linhas.

**O que fica de fora do Valor Idle:**

- **Refino** (+1 a +6) e **Extrair**: o "sem +1 a +10" foi decidido em 04/12 (seção 14). Melhorar o item continua sendo trabalho da modificação.

**Encaixe no resto:**

- Dá destino aos itens que sobram, ao lado de vender e desmontar (seção 12).
- A aba Oficina pode existir antes do Abrigo, só com Combinar. Quando o Abrigo chegar, ela ganha **Desmontar** e **Fabricar modificações** (fila automática, seção 8).
- **Servidor:** no protótipo o sorteio é local, como o baú. Com contas (Protótipo+), a combinação é sorteada no servidor (semente, decisão T2) e lançada no histórico do item, o que importa para o Mercado.
- **Monetização:** a chance **nunca** pode ser comprada com diamante (nada de "+10% de chance" pago), pelo mesmo motivo da decisão E1. O VIP só tira o trabalho (combinar em lote).

**Em aberto:**

1. Aba própria "Oficina" já no Protótipo+, ou só junto do Abrigo (V1)?
2. **Nível do item novo**: o maior dos 4, a média, ou o nível da fase atual menos 0 a 3 (como o baú)?
3. **Tipo do item novo**: sorteado entre os 4 (como no Valor Idle), ou o jogador escolhe um dos 4 como "base"?
4. **Peça de conjunto**: o item novo continua do mesmo conjunto? E se os 4 forem de conjuntos diferentes?
5. **Custo em ouro** por combinação, para gastar ouro? E um limite diário?
6. **Personagens também?** No Valor Idle, combinar heróis funciona igual. Aqui, competiria com aposentar e passar o bastão (doc `10`).
7. Chances finais, depois da simulação.
