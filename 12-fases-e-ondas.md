# 12 · Fases com ondas e deslocamento (proposta)

> Status: 🟢 **implementado** (04–05/12/2026), a partir da decisão M19 (`02`). Substitui o "esquadrão parado" de `04-mecanicas.md`, seção 2. Números são 1ª passada.
> Unidades como no motor: 20 passos por segundo; "metros de jogo" (o Andarilho anda 6 m/s).

---

## 1. A fase vira uma rua

```
 Fase 4 · Ponto de ônibus                                              [Onda 3/5]
 ├──────●──────────●──────────●──────────●──────────💀──┤
 início onda 1     onda 2     onda 3     onda 4     chefe  fim
          ↑ o esquadrão caminha entre os pontos, para, luta, segue
```

- Cada **fase** é um trecho de rua com **5 ondas**: 4 normais + 1 de **chefe** (mini chefe; na fase 10, o chefe da zona).
- Entre as ondas, o esquadrão **caminha** até o próximo grupo de zumbis ("Caminhando até os próximos zumbis").
- **Vence a fase** quem limpa as 5 ondas. **Perde** quem tem o esquadrão inteiro caído (volta uma fase, regra M7) ou passa de **4 minutos**.
- Duração-alvo, com o Poder recomendado: **70–100 s** por fase.

## 2. Ciclo de uma onda

| Etapa | O que acontece | Duração |
|---|---|---|
| **Caminhar** | O esquadrão anda **36 m** em fila, na ordem da formação. Cenário rolando | 6 s na velocidade cheia (6 m/s) |
| **Parar** | Avista o grupo. A Graça monta a barricada (1 s). Os zumbis "acordam" e vêm | 1 s |
| **Lutar** | Igual à luta de hoje (habilidades, tiros, barulho) | ~10–20 s |
| **Limpo** | Último zumbi da onda cai (incluindo os atraídos que chegaram) | — |

### Velocidade (peso)

- Velocidade cheia: **6 m/s**.
- O esquadrão anda no ritmo do **mais lento** (`11-itens.md`, seção 6): até −50% com sobrepeso.
- Efeito prático: com o mais lento a −50%, cada caminhada leva 12 s em vez de 6 s, e a fase fica ~25 s mais longa. Resultado: menos fases por hora, menos ouro, XP e baús.

### O que acontece na caminhada

| Coisa | Regra |
|---|---|
| Pente | **Recarrega sozinho** ao começar a andar (recarga tática) |
| Recarga de habilidade | **Continua correndo** |
| Habilidades de cura | Continuam (o médico cuida de quem está ferido) |
| Habilidades de ataque e controle | Não disparam (não tem alvo) |
| Bônus temporários | Continuam até acabar o tempo |
| Vida | **Não regenera sozinha**: é trabalho do médico |
| Caído | **Continua caído** até o fim da fase (ou até o Reanimar da Jéssica) ✅ decidido |
| Barulho | O medidor continua esvaziando (60 por segundo) |
| Barricada da Graça | Fica para trás; uma nova é montada na próxima parada |

## 3. Barulho com ondas

- O medidor de barulho vale para a **fase inteira**: não zera entre as ondas.
- Atraído pelo barulho durante a luta: entra na **onda atual**, como hoje.
- Atraído pendente quando a onda acaba: entra na **próxima onda**, junto com o grupo.
- Teto de atraídos por fase: igual ao de hoje (10 + 2 × fase).
### Ataque pela retaguarda (✅ entra no lançamento)

O barulho atrai zumbis **de todos os lados**, não só da frente.

- **25% dos atraídos** surgem **atrás** do esquadrão, a 40 m.
- Eles vão no **último da formação** que estiver de pé (geralmente o médico ou o batedor).
- A barricada da Graça só protege a **frente**. O Empurrão só pega quem está perto do tanque.
- Atiradores miram no zumbi mais próximo **dos dois lados**, então parte do fogo vira para trás quando a retaguarda aperta.
- Atraídos da retaguarda que ainda não chegaram quando a onda acaba também passam para a próxima onda.

O que isso cria:
- **Barulho tem custo de verdade**: o Tião em "Sem economia" pode trazer zumbi nas costas da Dona Cida.
- **A formação importa nas duas pontas**: vale pensar em quem fecha a fila (um segundo tanque? um Bruto atrás?).
- **O Batedor ganha mais um papel**: o Rato (passiva e Despistar) e a Iara (besta silenciosa) diminuem os atraídos e, com isso, o perigo pelas costas.

## 4. Tipos de onda

Cinco moldes. Cada fase tem a sua sequência fixa (tabela da seção 5); as posições dos zumbis dentro do molde vêm da semente da luta.

| Molde | Composição | Onde surgem | O que testa |
|---|---|---|---|
| **Bando** | Andarilhos + alguns Corredores | 70–110 m à frente | Dano em área, o básico |
| **Emboscada** | Só Corredores | **40 m** à frente (perto: susto) | Tanque e controle (cão, Bomba de luz, Isca) |
| **Muralha** | Blindados na frente, Cuspidores atrás, alguns Andarilhos | 70–110 m | Perfuração (Kaio, Valdir) e o ácido (médico) |
| **Gás** | Inchados no meio de Andarilhos | 70–110 m | Matar o Inchado longe; resistência a explosão |
| **Chefe** | Mini chefe (ou chefe da zona) + escolta | 90–110 m | Dano em alvo único, aguentar pancada |

### Tamanho de cada molde (por número da fase, F)

| Molde | Andarilho | Corredor | Blindado | Cuspidor | Inchado | Chefe |
|---|---|---|---|---|---|---|
| Bando | 3 + ⌈F/2⌉ | 1 + ⌊F/3⌋ | — | — | — | — |
| Emboscada | — | 3 + ⌊F/2⌋ | — | — | — | — |
| Muralha | 2 | — | 1 + ⌊F/4⌋ | 1 + ⌊F/5⌋ | — | — |
| Gás | 3 + ⌊F/3⌋ | — | — | — | 1 + ⌊F/5⌋ | — |
| Chefe | 2 + ⌊F/3⌋ | — | — | — | — | Brutamontes |
| Chefe da zona (fase 10) | 4 | — | 2 | — | — | Matriarca |

A força dos zumbis por fase continua a de hoje (+0% na fase 1 até +283,5% na fase 10, `04`, seção 9).

## 5. Zona 1 · Subúrbio: as 10 ruas

Os moldes novos entram na mesma ordem em que os zumbis entram hoje (Blindado na fase 3, Cuspidor na 4, Inchado na 5).

| Fase | Rua (proposta de cenário) | Onda 1 | Onda 2 | Onda 3 | Onda 4 | Onda 5 |
|---|---|---|---|---|---|---|
| 1 | Rua do mercadinho | Bando | Bando | Bando | Bando | Chefe |
| 2 | Praça da igreja | Bando | Bando | Emboscada | Bando | Chefe |
| 3 | Escola municipal | Bando | Emboscada | Bando | Muralha* | Chefe |
| 4 | Ponto de ônibus | Bando | Emboscada | Muralha | Bando | Chefe |
| 5 | Posto de gasolina | Bando | Gás | Emboscada | Muralha | Chefe |
| 6 | Feira livre | Emboscada | Gás | Muralha | Bando | Chefe |
| 7 | Campo de várzea | Bando | Muralha | Gás | Emboscada | Chefe |
| 8 | Oficina mecânica | Gás | Emboscada | Muralha | Muralha | Chefe |
| 9 | Viaduto | Muralha | Gás | Emboscada | Muralha | Chefe |
| 10 | Terminal de ônibus | Bando | Muralha | Gás | Emboscada | **Matriarca** |

\* Na fase 3, a Muralha vem sem Cuspidor (ele só aparece na fase 4).

Cada rua é um **cenário** (ajuda a arte: 10 fundos por zona, com elementos que se repetem). ✅ Ideia aprovada; nomes ainda podem mudar.

**Conferência com hoje** (fase 10): ~20 Andarilhos, 12 Corredores, 4 Blindados, 3 Cuspidores, 3 Inchados + Matriarca. Um pouco menos que os 32/14/6/4/3 de hoje, mas em grupos, então o aperto de cada onda é maior. Balancear rodando a simulação.

## 6. Recompensas

Sem mudança na lógica, só no momento em que aparecem:

| Recompensa | Quando |
|---|---|
| Ouro e XP por abate | Na hora (como hoje) |
| Ouro e XP da fase | Ao limpar a onda 5 |
| Baús | Pelas regras do `10` (Mochila por zumbi comum, Bolsa tática pelo mini chefe, Caixa militar e Lançamento aéreo pelo chefe da zona) |
| Derrota | Fica com o ouro dos abates (1,5 por abate, como hoje) |

## 7. Tela

- **Barra da rua** no topo: marcadores das 5 ondas, a atual acesa, ícone de caveira no chefe. Na onda do chefe, vira a barra de vida dele (como a do Valor).
- Texto de estado: "Caminhando até os próximos zumbis" / "Onda 3/5" / "Chefe!".
- Velocidade do esquadrão na aba Esquadrão, com o **mais lento** destacado e o motivo (peso).
- No modo **Números**: a mesma barra da rua, sem cena.

## 8. O que muda no motor (nota para o dev)

| Mudança | Tamanho |
|---|---|
| Máquina de estados da fase: caminhar → parar → lutar → limpo → caminhar | Médio |
| `StageDef` passa a ter lista de ondas (molde + tamanho) em vez de grupos com tempo de surgimento | Médio (`types.ts`, `content.ts`) |
| Mundo "rola" durante a caminhada: o esquadrão fica no mesmo `x` e o cenário e os próximos zumbis se aproximam (mais simples que mover todo mundo) | Pequeno |
| Grupo surge parado à frente e só anda quando o esquadrão para | Pequeno |
| Velocidade do esquadrão pelo mais lento (peso) | Pequeno |
| Barulho: atraídos pendentes vão para a próxima onda | Pequeno |
| **Retaguarda**: zumbi que surge atrás, anda para a direita e mira o último de pé; alvo "mais próximo" passa a olhar os dois lados | Médio (hoje tudo assume zumbi vindo da direita) |
| Caído persiste entre ondas; pente recarrega na caminhada | Pequeno |
| Eventos novos para o cliente: início de caminhada, início de onda, onda limpa | Pequeno |
| Testes: tempo médio por fase e taxa de vitória por Poder (atualizar a tabela de ritmo do `03`) | Médio |

Continua **determinístico**: a ordem dos moldes e as posições vêm da semente.

## 9. Decisões

Decidido em 04/12:
- **Caído fica caído** até o fim da fase (ou até o Reanimar).
- **Ataque pela retaguarda entra no lançamento** (seção 3).
- **Cada fase é um lugar do bairro** (nomes ainda podem mudar).
- **Noite** virou o segundo grupo de **dificuldades** (`13`, seção 7): a mesma rua à noite tem +1 onda, zumbis mais fortes, mais variantes e baús com metade do tempo mínimo.

Em aberto: nada neste documento por enquanto. Os números (tamanho das ondas, 36 m de caminhada, 25% pela retaguarda) se ajustam na simulação.

## 10. Implementado no motor (04/12/2026)

✅ Tudo das seções 1–5 e 8 está no motor e no protótipo: ruas com 5 ondas, caminhada de 36 m, parada de 1 s, recarga tática, caído fica caído, velocidade pelo mais lento, barulho da fase inteira, ¼ dos atraídos pela retaguarda, atraídos que não chegaram passam para a próxima onda. Barra da rua no topo da luta e no modo Números. 25 testes passando, 0,6 ms por luta.

**Ajuste de força**: com ondas o jogo ficou fácil demais (recarga entre ondas e grupos menores). Os zumbis passaram a ter **+30% na fase 1 até +786% na fase 10** (antes +0% a +283,5%). Com isso a fronteira de cada esquadrão voltou a ser a de antes (iniciante nv 1 para na fase 5; equipado nv 20 vence a fase 10 em 20% das tentativas).

**Parede das fases 7–10 (04/12, simulação de progressão)**: as fases 7 a 10 ganharam ×1,2 por fase a mais. Os zumbis vão de +30% na fase 1 a +251% na fase 6 e **+1.737% na fase 10**. O esquadrão de referência equipado (só Sucata) agora para na fase 8: dali em diante precisa de item de nível e raridade maiores ou de cópia melhor. Tempos em `03`, "Números do ritmo atual".

**Chefe da fase 10 depois dos kits (04/12)**: com os kits (`09`, seção 15), a fase 10 virou uma parede de ~22 h. O Empurrão segurava o chefe longe, e a calibração antiga dependia disso. Correção: empurrão em chefe vale metade e a fase 10 ficou com ×0,6 da curva, ou seja +1.002% (era +1.737%). A fase 9 continua +1.203%, então a 10 fica um pouco mais fraca que a 9 em zumbis comuns: a dificuldade dela está no chefe. Zona 1 inteira: mediana ~7,5 h (`03`).

**Tempo por fase** (`node packages/sim/scripts/stages.ts`): 50–80 s nas fases fáceis, 130–230 s na fronteira. Alvo era 70–100 s com o Poder recomendado: ok.

**Achado para decidir**: a retaguarda quase não machuca. Só **1–4% do dano** recebido vem de trás, porque os atiradores viram e derrubam os atraídos no caminho (eles param a ~9 m). Alavancas, se quiser que o barulho doa mais: surgir a 25 m em vez de 40 m; mais Corredores entre os atraídos de trás; atiradores só virarem quando o zumbi de trás estiver a menos de X m.

**Noite e mapas (05/12)**: a Noite tem **6 ondas** por fase (um molde extra antes do chefe) e o tempo limite cresce junto (4.800 passos × ondas ÷ 5). Os mapas 2 e 3 usam os mesmos 5 moldes com os zumbis novos: Gritador na horda a partir da fase 2, Carbonizado e Cuspidor na barreira (mapa 2+), Pacientes na emboscada e Hemorrágicos no gás (mapa 3). Detalhes em `13`, seção 12.
