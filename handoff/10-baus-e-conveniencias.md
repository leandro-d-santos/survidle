# 10 · Baús, transferência de XP, ações em massa e VIP (proposta)

> Status: 🟡 **proposta de design** (04/12/2026), baseada no que o Valor Idle faz (prints analisados em 04/12).
> Lógica de monetização do gênero: **tudo é possível de graça, mas lento ou um por um. O VIP faz em massa.**

---

## 1. Baús

### Como o Valor faz

- 4 tipos de baú, cada um ligado a um **tipo de inimigo**, com **tempo mínimo entre drops** ("no máximo 1 a cada X").
- Cada baú mostra a **tabela de chance por raridade** (transparência).
- Abrir: **Abrir** (1), **Abrir 10** (que nada mais é do que abrir 1 dez vezes; cada abertura tem animação, então demora) e **VIP · Abrir todos**. No topo, **VIP · Abrir todos os baús** (de todos os tipos).
- Contadores: baús abertos, "críticos", baús raros conquistados.

### Proposta para o Survidle

Mesma mecânica, com recipientes do tema. **Só caem jogando. Nunca à venda.**

| Baú (cor) | Nome | Cai de | No máximo | Cinza | Verde | Azul | Roxo | Dourado | Vermelho | Furta-cor |
|---|---|---|---|---|---|---|---|---|---|---|
| Branco | **Mochila abandonada** | Zumbi comum | 1 a cada 3 min (era 1 min; ajuste da simulação de 04/12, `03`) | 78% | 17% | 4% | 0,8% | 0,2% | — | — |
| Azul | **Bolsa tática** | Mini chefe (Brutamontes) | 1 a cada 8 min | 20% | 30% | 38% | 10% | 1,6% | 0,4% | — |
| Dourado | **Caixa militar** | Chefe da zona: 50% na 1ª vitória; nas repetições, 60% se o chefe estiver à sua altura | 1 a cada 15 min | — | — | 30% | 40% | 24,5% | 5% | 0,5% |
| Vermelho | **Lançamento aéreo** | Chefe da zona: 50% na 1ª vitória; nas repetições, 10% se o chefe estiver à sua altura | 1 a cada 2 h | — | — | — | 50% | 40% | 9% | 1% |

- **À noite** (quando houver o ciclo dia/noite): o tempo mínimo cai pela metade. É um motivo para jogar a noite, que é mais difícil.
- "À sua altura" = o Poder do esquadrão perto do recomendado da fase. Isso evita farmar chefe fácil.
- Conteúdo: **um item** (arma, acessório, equipamento, munição especial) **ou um rádio** (ver abaixo), da raridade sorteada.
- **Animação** por abertura (~1,5 s), com destaque quando sai roxo ou mais (Especialista / Policial). É ela que torna o "Abrir todos" do VIP valioso.

### Personagens: o rádio dentro do baú

Os personagens vêm **dos mesmos baús**. Às vezes, em vez de um item, o baú traz um **rádio HT** sintonizado num pedido de socorro. O rádio **chama um sobrevivente**: personagem aleatório, com a raridade que o baú sorteou e atributos sorteados na hora.

| Baú | Chance de vir rádio em vez de item |
|---|---|
| Mochila abandonada | 3% |
| Bolsa tática | 10% |
| Caixa militar | 20% |
| Lançamento aéreo | 35% |

- Na abertura, o rádio tem animação própria: chiado, voz pedindo ajuda, a carta do personagem aparecendo. Destaque maior que o de item.
- O rádio é usado na hora (não vai para a mochila), então o "Abrir todos" do VIP também traz todos os personagens de uma vez.
- Futuro: "**rádio sintonizado**" (raro, de evento ou incursão) que chama um personagem **específico**, mas com raridade e atributos ainda sorteados.

---

## 2. Transferência de XP ("Passar o bastão")

### Como o Valor faz

- Item comprado na loja. Uso: abre o herói que vai **receber** e toca em **Receber EXP**.
- Passa uma **porcentagem** da XP total de um herói para outro. **O herói de origem é consumido.**
- **Nunca passa 100%**, nem pagando.

| Item | Paga com | Limite |
|---|---|---|
| 10% | Ouro (200 mil) | 5 por dia |
| 20% | Ouro (400 mil) | 3 por dia |
| 30% | Ouro (800 mil) | 2 por dia |
| 20% | Diamante (20) | Sem limite |
| 50% | Diamante (35) | Sem limite |
| 80% | Diamante (70) | Sem limite |

### Proposta para o Survidle

Mesma mecânica, com nome realista: **Passar o bastão**. O veterano treina o novato e **se aposenta**.

- No lançamento, o aposentado sai da conta. No futuro, ele pode ir **trabalhar no Abrigo** (horta, oficina), o que suaviza a perda e dá uso a cópias fracas.
- Por que existe: deixa o jogador trocar uma cópia upada e fraca por uma recém-chegada melhor (potencial alto) **sem perder tudo**. Também gira o mercado: dá para upar uma cópia boa para vender.

| Item | Paga com | Limite |
|---|---|---|
| Bastão 10% | Ouro | 5 por dia |
| Bastão 20% | Ouro | 3 por dia |
| Bastão 30% | Ouro | 2 por dia |
| Bastão 20% | Diamante | Sem limite |
| Bastão 50% | Diamante | Sem limite |
| ~~Bastão 80%~~ | Diamante | **Em discussão** (ver abaixo) |

> ⚠️ **Ponto de atenção (pilar 4, monetização justa)**: transferir 80% por diamante é praticamente **comprar nível**, e isso pesa no PvP e no mercado. Proposta: teto de **50%** no diamante, ou o 80% só para ouro com limite semanal.

Preços em ouro: definir quando a economia de ouro estiver balanceada (no Valor, 200 mil de ouro é muito mais que uma sessão de jogo).

### ✅ Implementado no protótipo (04/12/2026), só a parte em ouro

Aba Esquadrão, ficha de uma cópia (a que doa) → "Passar o bastão": escolhe quem recebe, toca no nível do bastão e confirma com um segundo toque.

| Bastão | Passa | Limite por dia | Preço |
|---|---|---|---|
| 10% | 10% da XP total | 5 | 1 ouro por XP passada |
| 20% | 20% | 3 | 1 ouro por XP passada |
| 30% | 30% | 2 | 1,33 ouro por XP passada |

- O dia vira à meia-noite UTC (no servidor, vai ser o dia do servidor).
- A cópia que doa **some**, e os itens dela voltam para a mochila. Não pode doar se estiver bloqueada, se for a única do esquadrão, sem XP, sem ouro ou com o limite do dia usado. A tela diz o motivo.
- Preço por XP para acompanhar o jogo: a XP total cresce com a fase, então o bastão fica caro no fim e barato no começo.
- **Achado**: na zona 1 o robô quase não usa (0 a 1 aposentada em 12 jogadores). As cópias do banco ficam com 0 XP, então não têm o que passar. O bastão deve pesar mais tarde, quando o jogador trocar uma cópia upada por outra melhor.
- Diamante: não implementado.

---

## 3. Ações em massa (grátis)

Tiram a chatice sem dar vantagem. **Grátis para todos**:

| Onde | Botão | O que faz |
|---|---|---|
| Esquadrão | **Montar melhor esquadrão** | Coloca as 5 cópias de maior Poder |
| Esquadrão | **Equipar melhores itens no esquadrão** | "Equipar melhores" em todos os 5 |
| Personagem | **Equipar melhores** | Melhores itens da mochila nos encaixes, pelo Poder |
| Personagem | **Remover todos** | Tira todos os itens |
| Personagem | **Fixar todos** / fixar peça | Trava a peça para os botões automáticos não trocarem |
| Personagem | **Bloquear** | Impede vender ou consumir (bastão) por engano |
| Personagem | **Comparar** | Compara com outra cópia |
| Personagem | **Simular nível** | Mostra como a cópia fica em outro nível |
| Luta | **Modo Números** + **Relatório** | Já temos. Falta o relatório com % de dano e cura por sobrevivente |

## 4. VIP: o que é em massa só no VIP

| Grátis | VIP |
|---|---|
| Abrir 1 ou 10 baús (com animação cada) | **Abrir todos** de um tipo; **Abrir todos os baús** de uma vez (só a tela de resumo) |
| Vender 1 item por vez | **Vender ou desmontar em lote** (por raridade) — proposta |
| 50% de rendimento offline até 8 h | Mais rendimento offline — já previsto em `07` |

Regra: o VIP **economiza tempo, nunca dá poder**. A sorte de cada baú é igual para todo mundo.

### ✅ Implementado no protótipo (05/12/2026)

- **Bolsa de baús**: baú ganho na luta vai para a bolsa (não abre sozinho). Aba Mochila, cartão **Baús**: quantidade por tipo, chances, **Abrir 1** e **Abrir 10**. A abertura segue sozinha: cada baú treme ~1,2 s e mostra o item por 0,9 s (1,8 s para roxo ou acima e para rádio). O X fecha a janela e a abertura continua por trás ("🎁 Abrindo n/N" reabre). **Pular** vai ao fim; 2+ baús terminam num resumo por raridade.
- **"🔧 Todos"**: abre todos os baús do tipo, direto no resumo. Grátis no protótipo para teste, VIP no lançamento (decisão M26, provisória).
- **Grátis** (seção 3): Montar melhor esquadrão (agora conta o bônus do mapa), **Equipar melhores itens no esquadrão**, e por personagem **Equipar melhores**, **Remover todos** e **Fixar** (o automático não troca a peça fixada). Comparar, Simular nível e relatório por sobrevivente ficaram para depois.
- **Venda em lote**: "vender Sucata livres" segue grátis no protótipo, com o aviso "(VIP no lançamento)" (decisão M25, provisória).
- **Baú repetido**: fase já vencida só dá baú se o Poder do esquadrão for até 1,5 × o recomendado (evita farmar fase fácil). Na Noite os tempos mínimos entre baús caem pela metade.

---

## 5. Perguntas em aberto

1. **Bastão 80% por diamante**: entra (como no Valor), tem teto de 50%, ou o 80% fica só no ouro com limite?
2. Cópia aposentada vira **trabalhador do Abrigo** (futuro) ou some?
3. Chances de vir rádio (3% / 10% / 20% / 35%): ok? Elas definem quantos personagens o jogador vê por dia.
4. "Crítico" ao abrir baú (aparece no contador do Valor): adotamos? Proposta: 5% de chance de sair **uma raridade acima** da sorteada.
5. Tempos mínimos e tabelas: copiar a escala do Valor (1 min / 8 min / 15 min / 2 h) ou ajustar ao nosso ritmo de lutas (~1 min cada)?
