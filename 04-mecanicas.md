# 04 · Mecânicas (regras e números)

> Todos os números são **1ª passada de balanceamento** — servem para o protótipo e serão ajustados.
> Fonte da verdade no código: `survidle/packages/sim/src/content.ts` e `engine.ts`.
> Conversões usadas aqui: o motor roda a **20 passos por segundo**; distância em "metros de jogo" (o campo tem ~110 m da linha do esquadrão até onde os zumbis surgem).

---

## 1. O loop do jogo

```
Monta o loadout → luta roda sozinha → vitória: ouro + XP + chance de item
      ↑                                         ↓
      └──── equipa o item novo / treina ←── avança de fase (ou volta uma se perder)
```

- Cada **fase** é uma luta de ~45 s a 2 min. Entre lutas há 1,5 s de pausa.
- **Vitória**: matar todos os zumbis (incluindo o chefe e os atraídos pelo barulho).
- **Derrota**: todos os sobreviventes caem. **Tempo esgotado** (3 min) também conta como derrota.

## 2. O campo de batalha

```
 [Rato][Tina][Cida][Kaio][Bruto]|barricada        ← zumbis andam ←   [surgem aqui]
  8 m   11 m  14 m  17 m  20 m                                          120–130 m
```

> ⚠️ **Vai mudar** (decisão M19, 04/12): a fase passa a ser uma rua com várias ondas; o esquadrão caminha até o próximo grupo, para e luta, no ritmo do mais lento (peso). Proposta completa em `12-fases-e-ondas.md`. Esta seção descreve o protótipo atual.

- O esquadrão fica parado; **o primeiro da formação** fica na frente (20 m) e os outros atrás, a cada 3 m.
- Zumbis surgem à direita e andam até alcançar o **sobrevivente mais à frente**.
- Zumbis comuns atacam **quem está na frente**. O **Cuspidor** ataca de longe e escolhe um alvo aleatório.
- Se o da frente cai, a linha recua para o próximo.

## 3. Como o dano funciona

- **Armadura** reduz dano: redução = armadura ÷ (armadura + 100). Ex.: 45 de armadura = 31% menos dano; 100 = 50%. Nunca chega a 100%.
- **Perfuração** ignora parte da armadura do alvo (50% de perfuração = conta só metade da armadura).
- **Crítico**: chance por tiro; multiplica o dano (×1,5 a ×2,0 conforme a arma).
- **Queimadura**: dano extra ao longo de 3 s (em pulsos a cada 0,25 s).
- **Marcado** (pelo Batedor): o zumbi toma +25% de dano e anda 35% mais devagar por 5 s.
- Todo dano mínimo é 1.
- **Nível do sobrevivente**: cada nível dá **+4%** de vida, armadura, dano das armas e poder de habilidade.

## 4. Comportamento de cada sobrevivente (a cada passo)

1. Usa a **habilidade** da função quando estiver pronta (e fizer sentido).
2. Se tiver **arremessável** pronto e houver um grupo de 3+ zumbis (ou um chefe), arremessa no maior grupo.
3. Se um zumbi estiver **colado** (alcance do corpo a corpo) e ele tiver arma corpo a corpo → bate (economiza munição).
4. Senão atira com a **primária** no zumbi mais próximo dentro do alcance.
5. Se a primária estiver **recarregando**, usa a **secundária**.
6. Pente vazio → recarrega automaticamente.

## 5. Sobreviventes

| Nome | Função | Vida | Armadura | Poder de hab. | Traço |
|---|---|---|---|---|---|
| Bruto | Tanque | 900 | 45 | 30 | +10% vida |
| Kaio | Atirador | 420 | 12 | 20 | +3% chance de crítico |
| Dona Cida | Médico | 400 | 10 | 45 | +15% cura |
| Tina Solda | Engenheiro | 450 | 18 | 22 | −10% tempo de recarga |
| Rato | Batedor | 380 | 8 | 18 | −25% barulho |

### Habilidades por função

| Função | Habilidade | Recarga | Efeito |
|---|---|---|---|
| Tanque | **Empurrão** | 2 s | Bate em todos os zumbis a até 6 m: dano = 2× poder, empurra 4 m para trás e atordoa 0,5 s |
| Atirador | **Foco** | 5 s | Os próximos 3 tiros são crítico garantido |
| Médico | **Cura** | 2,5 s | Cura o aliado mais ferido (em %) pelo valor de Cura |
| Engenheiro | **Torreta** | 12 s | Torreta por 8 s; atira a cada 0,4 s, dano = poder, alcance 80 m |
| Batedor | **Marcar** | 4 s | Marca o zumbi com mais vida a até 110 m: +25% dano recebido e −35% velocidade por 5 s |

- A primeira habilidade sai na metade da recarga. O gadget **Rádio** reduz as recargas.

## 6. Armas

| Arma | Dano | Tiros/s | Pente | Recarga | Alcance | Crítico | Perfur. | Barulho | Encaixes |
|---|---|---|---|---|---|---|---|---|---|
| Pistola 9mm | 30 | 2,0 | 15 | 1,5 s | 60 m | 5% ×1,5 | 0 | 40 | mira, carregador, cano |
| Revólver .38 | 55 | 1,25 | 6 | 2,25 s | 65 m | 10% ×1,6 | 15% | 60 | mira |
| Submetralhadora | 16 | 6,7 | 30 | 2,0 s | 50 m | 3% ×1,5 | 0 | 35 | todos os 5 |
| Fuzil de assalto | 38 | 4,0 | 30 | 2,25 s | 85 m | 5% ×1,5 | 15% | 60 | todos os 5 |
| Escopeta de bomba | 20 × 6 bagos | 1,1 | 6 | 3,0 s | 35 m | 3% ×1,5 | 0 | 80 | mira, carregador, coronha, empunhadura |
| Rifle de ferrolho | 220 | 0,5 | 5 | 3,5 s | 120 m | 25% ×2,0 | 50% | 100 | mira, carregador, cano, coronha |
| Besta | 90 | 0,67 | 1 | 1,25 s | 75 m | 15% ×1,8 | 30% | **4** | mira, coronha (não usa munição) |

- Escopeta: se o alvo morre no meio da rajada, os bagos restantes vão para o próximo zumbi.
- A **besta é quase silenciosa** — combina com o Batedor.

### Acessórios

| Acessório | Encaixe | Efeito |
|---|---|---|
| Mira red dot | Mira | +3% crítico, +10% alcance |
| Luneta 4x | Mira | +8% crítico, +40% alcance, −10% cadência |
| Carregador estendido | Carregador | +50% pente, recarga 15% mais lenta |
| Carregador rápido | Carregador | recarga 30% mais rápida |
| Supressor | Cano | −60% barulho, −8% dano |
| Compensador | Cano | +2% crítico, +5% cadência |
| Coronha tática | Coronha | recarga 10% mais rápida, +2% crítico |
| Empunhadura vertical | Empunhadura | +8% cadência |

### Munições (vale para todas as armas de fogo do sobrevivente)

| Munição | Efeito | Boa contra |
|---|---|---|
| Comum (FMJ) | — | — |
| Perfurante | +40% perfuração, −10% dano | Blindado, chefes |
| Incendiária | 30% do dano extra em fogo por 3 s, −5% dano | Hordas |
| Expansiva | +20% dano, −30% perfuração | Zumbis sem armadura |
| Subsônica | −50% barulho, −5% dano | Evitar atrair horda |

### Corpo a corpo (crítico = dano ×2)

| Arma | Dano | A cada | Alcance | Crítico |
|---|---|---|---|---|
| Facão | 60 | 0,7 s | 4 m | 8% |
| Taco com pregos | 85 | 1,1 s | 4,2 m | 5% |
| Machado de bombeiro | 120 | 1,5 s | 4,5 m | 10% |

### Arremessáveis (só usa com 3+ zumbis agrupados ou um chefe)

| Item | Efeito | Raio | A cada | Alcance |
|---|---|---|---|---|
| Granada caseira | 140 de dano em área (30% perfuração) | 6 m | 15 s | 70 m |
| Coquetel molotov | 180 de dano em fogo ao longo de 3 s | 7 m | 13 s | 65 m |
| Bomba de luz | 15 de dano + atordoa 2 s | 9 m | 12 s | 65 m |

### Equipamento (6 encaixes: capacete, colete, calça, bota, mochila, gadget)

| Item | Encaixe | Efeito |
|---|---|---|
| Capacete de moto | Capacete | +10 armadura, +40 vida |
| Colete de kevlar | Colete | +25 armadura |
| Colete com placa | Colete | +45 armadura, recarga 8% mais lenta |
| Calça cargo | Calça | +60 vida, +10% pente |
| Coturno | Bota | +50 vida, +5 armadura |
| Mochila de trilha | Mochila | +30 vida (futuro: capacidade de loot) |
| Rádio | Gadget | habilidades 15% mais rápidas |
| Kit médico | Gadget | +30% cura |
| Abafador | Gadget | +4% crítico |

## 7. Barulho

- Todo tiro soma o **barulho** da arma num medidor do esquadrão. O medidor esvazia sozinho (60 pontos por segundo).
- A cada **900** pontos acumulados, surge um **zumbi atraído** (75% Andarilho, 25% Corredor).
- Teto de atraídos por fase: 10 + 2 × número da fase. Só atrai enquanto ainda há zumbis em campo.
- **Decisão de build**: barulho = mais abates (mais ouro) e mais risco. Supressor + subsônica + besta = esquadrão silencioso.

## 8. Zumbis

| Zumbi | Vida | Armadura | Dano | Ataque a cada | Atravessa o campo em | Especial |
|---|---|---|---|---|---|---|
| Andarilho | 160 | 0 | 22 | 1,0 s | ~17 s | — |
| Corredor | 100 | 0 | 16 | 0,6 s | ~6 s | rápido |
| Blindado | 380 | 90 | 34 | 1,2 s | ~21 s | armadura alta (47% de redução) |
| Cuspidor | 180 | 0 | 30 | 2,0 s | para a 45 m | ataca de longe, alvo aleatório |
| Inchado | 260 | 10 | 160 | — | ~25 s | **explode** ao chegar (raio 7 m no esquadrão). Se morrer antes, explode no meio da horda (4× o dano, raio 5 m) |
| Brutamontes | 2200 | 45 | 70 | 1,5 s | ~25 s | mini chefe de toda fase |
| Matriarca | 9000 | 60 | 110 | 1,3 s | ~31 s | chefe da fase 10 |

- Vida e dano dos zumbis aumentam com a fase (tabela abaixo).

## 9. Fases (Zona 1 · Subúrbio)

Limite de 3 min por fase. Andarilhos surgem desde o início (1 a cada 1,1 s); corredores a partir de 6 s; blindados a partir de 15 s; cuspidores a partir de 17,5 s; inchados a partir de 20 s; chefe aos 35 s.

| Fase | Andarilhos | Corredores | Blindados | Cuspidores | Inchados | Chefe | Zumbis mais fortes | Máx. atraídos |
|---|---|---|---|---|---|---|---|---|
| 1 | 14 | 5 | — | — | — | Brutamontes | +0% | 12 |
| 2 | 16 | 6 | — | — | — | Brutamontes | +19,5% | 14 |
| 3 | 18 | 7 | 2 | — | — | Brutamontes | +42% | 16 |
| 4 | 20 | 8 | 3 | 2 | — | Brutamontes | +67,5% | 18 |
| 5 | 22 | 9 | 3 | 2 | 2 | Brutamontes | +96% | 20 |
| 6 | 24 | 10 | 4 | 3 | 2 | Brutamontes | +127,5% | 22 |
| 7 | 26 | 11 | 4 | 3 | 2 | Brutamontes | +162% | 24 |
| 8 | 28 | 12 | 5 | 3 | 3 | Brutamontes | +199,5% | 26 |
| 9 | 30 | 13 | 5 | 4 | 3 | Brutamontes | +240% | 28 |
| 10 | 32 | 14 | 6 | 4 | 3 | **Matriarca** | +283,5% | 30 |

## 10. Progressão (protótipo)

| Item | Regra |
|---|---|
| Ouro na vitória | 30 × fase + 2 por abate (fase 10: ×3) |
| Ouro na derrota | 1,5 por abate |
| XP na vitória | 20 + 10 × fase para cada sobrevivente (caído ganha metade) |
| XP na derrota | 5 + 3 × fase |
| XP para subir | 50 × nível^1,35 (nv 1→2: 50 · nv 5→6: 439 · nv 10→11: 1119) |
| Treinar (+1 nível com ouro) | 80 × nível^1,5 (nv 1: 80 · nv 5: 894 · nv 10: 2529) |
| Item na vitória | 50% de chance (fase 10: 100%). Desses, 75% dão um item novo do conjunto da fase; senão vira 25 × fase de ouro |
| Fronteira | Vencer a fase mais alta libera a próxima |
| Avançar sozinho | Ligado: após vencer, vai para a próxima fase liberada |
| Perdeu | Volta uma fase |
| Offline | 50% do ouro por minuto recente, até 8 h |

### Itens que caem e a partir de qual fase

| Fase | Itens novos no conjunto de loot |
|---|---|
| 1 | Mira red dot, Carregador rápido, Capacete de moto, Calça cargo |
| 2 | Coronha tática, Empunhadura vertical, Coturno, Mochila de trilha, Revólver .38, Taco com pregos, Munição expansiva |
| 3 | Compensador, Carregador estendido, Rádio, Kit médico, Granada caseira, Munição subsônica |
| 4 | Supressor, Colete com placa, Rifle de ferrolho, Coquetel molotov, Munição perfurante |
| 5 | Luneta 4x, Abafador, Bomba de luz |
| 6 | Machado de bombeiro, Munição incendiária |

Começa com: Escopeta, Fuzil, Pistola, Submetralhadora, Besta, Facão, Colete de kevlar, munição comum.

> No protótipo cada item é "desbloqueado" (qualquer sobrevivente pode usar). Raridade, cópias e atributos sorteados por item ainda não existem — ver `08-perguntas-em-aberto.md`.

## 11. Planejado (ainda não implementado)

- **Raridades** (7 níveis, como no gênero) com linhas extras de atributo.
- **Calibres** (9mm, 5.56, 7.62, .38, 12ga) com munição compartilhada.
- Novas armas: **metralhadora leve**, **escopeta de cano duplo**.
- **Ciclo dia/noite**, novas zonas (hospital, shopping, porto, base militar).
- **Abrigo** (horta, oficina, enfermaria, rádio), **Incursões**, **Arranha-céu infestado** (torre), **Mega-horda** ao vivo, **PvP de saque**, **Colônia**.
