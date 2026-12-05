# 13 · Mapas e zumbis (proposta, 3ª versão)

> Status: 🟢 **beta implementado: mapas 1–3** (05/12/2026; ver seção 12). Mapas 4–20 seguem como proposta. Substitui as versões anteriores.
> Mudança principal: **sem campanha e sem história**. O jogo é infinito desde o começo: **20 mapas** (como o Valor) que se repetem em **dificuldades de Dia e de Noite**.
> "Mapa" é o que antes chamávamos de "zona". Fases e ondas: `12`. Baús: `10`. Conjuntos de itens: `11`, seção 9.

---

## 1. Princípios

1. **Infinito desde o começo.** 20 mapas × 10 fases = 200 fases por dificuldade. Os mapas se repetem em **dificuldades de Dia e de Noite**, cada vez mais fortes, sem fim (seção 7). Não há história nem fim.
2. **Quem esquece o jogo um dia nunca perde nada.** O jogo avança sozinho até onde consegue vencer; ao perder, volta uma fase; o ganho offline continua (M7, M8).
3. **O mapa muda o que é melhor, nunca anula o que já funciona.** Cada mapa dá um **bônus** a um estilo de jogo. Quem não mexe segue igual; quem percebe e adapta vai mais longe.
4. **Teto de impacto**: nenhuma regra de mapa mexe mais de **15%** em nada. **Nenhum zumbi é imune** a nada (no máximo resistente).
5. **Adaptar é um clique (ou nenhum)**: loadout salvo por mapa, troca automática (seção 6).
6. **O vírus é a única coisa estranha.** Os zumbis têm origem plausível; os mais esquisitos aparecem nos mapas mais altos.
7. **Humor é bem-vindo** nos mini chefes e em alguns chefes (decidido em 04/12): o tom é sombrio com personalidade.

### Teste de todo mapa ou zumbi novo

| Pergunta | Tem que ser |
|---|---|
| Quem não mexe no loadout continua avançando (mais devagar, talvez)? | Sim |
| Quem adapta vai mais longe? | Sim |
| Tem imunidade ou anula um estilo de jogo? | Não |
| Algum efeito passa de 15%? | Não |

---

## 2. Bônus de mapa

Cada mapa tem **um** bônus. Ele aparece no mapa e na tela de luta, com uma dica quando o jogador tem itens que aproveitam o bônus ("Você tem 2 escopetas na mochila").

| Código | Bônus | Ideia |
|---|---|---|
| **A** | Escopeta e corpo a corpo +15% de dano | Espaço apertado |
| **B** | Cura e habilidades de PROTEGER +15% | Lugar com recursos médicos |
| **C** | Arremessáveis +15% de dano | Horda que se amontoa |
| **D** | Rifle, fuzil e besta +15% de dano | Espaço aberto, visão longa |
| **E** | Munições especiais com efeito +15% | Muito material para saquear |
| **F** | +15% de dano crítico | Posições altas, boa mira |
| **G** | Habilidades recarregam 15% mais rápido | Lugar com equipamento e ferramentas |
| **H** | +15% de armadura | Muita cobertura |
| **I** | −15% de barulho | O ambiente abafa os tiros |
| **J** | +15% de velocidade de deslocamento | Caminho livre (mais lutas por hora) |

O clima do mapa (fumaça, escuro, neblina, chuva) é **só visual**.

---

## 3. Os 20 mapas

| # | Mapa | Bônus | Zumbi novo | Mini chefe | Chefe (fase 10) | Conjunto |
|---|---|---|---|---|---|---|
| 1 | **Subúrbio** | — | (os 7 de hoje) | Brutamontes | Matriarca | Obra |
| 2 | **Centro** | A | Gritador, Carbonizado | Bombeiro | Tocha | Bombeiro |
| 3 | **Hospital** | B | Paciente, Hemorrágico | Maqueiro | Paciente Zero | Socorrista |
| 4 | **Campus universitário** | G | — | Segurança do campus | O Reitor 😄 | — |
| 5 | **Shopping** | C | Segurança | Papai Noel do shopping 😄 | Colosso | — |
| 6 | **Estádio** | F | Torcedor | Mascote do time 😄 | Puxador da torcida | — |
| 7 | **Metrô** | A | Rastejante | Maquinista | Mãe dos túneis | — |
| 8 | **Rodovia** | J | — | Motoboy | Caminhoneiro | — |
| 9 | **Zona industrial** | H | — | Soldador | Operário de aço | Obra |
| 10 | **Porto** | D | Afogado | Estivador | Contêiner infestado | — |
| 11 | **Orla da praia** | J | — | Vendedor de mate 😄 | O Náufrago | — |
| 12 | **Aeroporto** | E | — | Segurança do raio-x | A Tripulação | — |
| 13 | **Presídio** | H | Detento | Carcereiro | Chefão do pavilhão | Choque |
| 14 | **Zona rural** | D | Cão infectado | Peão | Touro infectado | Caçador |
| 15 | **Usina** | G | — | Técnico de manutenção | O Eletricista | — |
| 16 | **Mata** | I | — | Mateiro | Cão alfa | Caçador |
| 17 | **Cidade histórica** | F | — | Guia turístico 😄 | O Sineiro | — |
| 18 | **Parque de diversões** | C | — | Palhaço 😄 | O Mascote gigante 😄 | — |
| 19 | **Laboratório** | B | Cobaia | Cientista | Cobaia Ômega | Socorrista |
| 20 | **Base militar** | E | Soldado | Antibomba | Hospedeiro | Militar |

- Vencer o chefe da fase 10 libera o próximo mapa.
- **Beta**: mapas 1 a 3 (repetindo nas dificuldades para testar). **Lançamento**: os 20.
- 😄 = mini chefe ou chefe com humor.
- Conjuntos que se repetem (Obra, Socorrista, Caçador) caem nos dois mapas; os mapas sem conjunto dão itens comuns, e podem ganhar conjuntos novos depois.
- As **Incursões** do `07` continuam à parte (Delegacia, Farmácia, Paiol).

### Ruas

Cada mapa tem **10 ruas com nome** (as do Subúrbio estão no `12`, seção 5). Para não multiplicar a arte: **1 cenário base por mapa + 3 ou 4 variações** (objetos, carros, luz), com o nome da rua como rótulo. Fica em 20 cenários em vez de 200.

---

## 4. Zumbis

### Os 7 de hoje

| Zumbi | Origem | Papel | Como resolver melhor |
|---|---|---|---|
| **Andarilho** | O morador comum | Volume | Dano em área |
| **Corredor** | Infectado recente, ainda inteiro | Chega antes | Tanque, controle |
| **Blindado** | Policial ou segurança com colete | Aguenta tiro | Perfuração |
| **Cuspidor** | Bile ácida | Ataca de longe; ácido | Alcance, médico, Fumaça, Provocar |
| **Inchado** | Gás da decomposição | Explode ao chegar | Matar longe; Antichamas |
| **Brutamontes** | Homem enorme, vírus avançado | Mini chefe | Dano em alvo único |
| **Matriarca** | A primeira infectada do bairro | Chefe | Esquadrão completo |

### Os 12 novos

Valores **base** (antes da força do mapa e da fase), na escala de `04`. Referência: Andarilho = 160 de vida, 22 de dano, 6 m/s.
Cada um **pressiona** um estilo de jogo, **nunca anula**.

| Zumbi | Aparece no mapa | Vida | Armadura | Dano | Ataque a cada | Velocidade | Especial | Pressiona |
|---|---|---|---|---|---|---|---|---|
| **Gritador** | 2 | 140 | 0 | 10 | 1,5 s | 4,5 m/s | Para a 60 m e grita a cada 5 s: +150 de barulho | Esquadrão silencioso |
| **Carbonizado** | 2 | 200 | 20 | 24 | 1,0 s | 7 m/s | Resistente a fogo (−50%); o golpe põe fogo leve | Munição incendiária |
| **Paciente** | 3 | 70 | 0 | 10 | 0,8 s | 15 m/s | Bandos grandes | Alvo único |
| **Hemorrágico** | 3 | 220 | 0 | 26 | 1,0 s | 6 m/s | Ao morrer, poça de 2 m por 3 s (ácido fraco) | Corpo a corpo |
| **Segurança** | 5 | 300 | 50 | 28 | 1,2 s | 6 m/s | Colete leve: Blindado mais rápido e mais fraco | Sem perfuração |
| **Torcedor** | 6 | 150 | 0 | 18 | 1,0 s | 6 m/s | Em grupo de 5+, todos andam 10% mais rápido | Dano em área fraco |
| **Rastejante** | 7 | 120 | 0 | 18 | 1,0 s | 3 m/s | Atravessa a barricada devagar (2 s nela); 15% dos tiros erram | Barricada, arma de fogo |
| **Afogado** | 10 | 600 | 15 | 40 | 1,4 s | 3,5 m/s | 1 por onda, pela retaguarda, lento | Médico no fim da fila |
| **Detento** | 13 | 400 | 0 | 30 | 1,0 s | 6 m/s | Resistente a atordoar (−50% do tempo) | Controle |
| **Cão infectado** | 14 | 90 | 0 | 14 | 0,6 s | 18 m/s | Em matilha de 3; um deles vai pela retaguarda | Linha da frente lenta |
| **Cobaia** | 19 | 350 | 30 | 30 | 0,8 s | 14 m/s | Regenera 1%/s se ficar 3 s sem tomar dano | Dano lento |
| **Soldado** | 20 | 450 | 110 | 36 | 1,2 s | 6 m/s | Capacete: −20% de chance de crítico contra ele | Crítico |

Depois que aparece, o zumbi **continua** nos mapas seguintes, misturado aos outros.

### Mini chefes e chefes

Todos com valores base na faixa de hoje (mini chefe ~2.200–3.200 de vida; chefe ~8.000–14.000), multiplicados pela força do mapa. Alguns exemplos de mecânica (lista completa vai para a planilha de conteúdo):

| Chefe | Mapa | Mecânica |
|---|---|---|
| Tocha | 2 | Aura de fogo de 4 m |
| Paciente Zero | 3 | Regenera; solta Pacientes a cada 25% de vida perdida |
| O Reitor 😄 | 4 | Toca o sinal: chama uma onda extra de alunos (Andarilhos) uma vez |
| Colosso | 5 | Pancada no chão: atordoa a linha da frente por 1 s |
| Puxador da torcida | 6 | Enquanto vivo, os Torcedores ficam +15% mais rápidos |
| Mãe dos túneis | 7 | Rastejante enorme; solta Rastejantes |
| Caminhoneiro | 8 | Investida que derruba os dois primeiros da fila |
| Contêiner infestado | 10 | **Não anda**: solta 2 zumbis a cada 4 s até ser destruído (aprovado) |
| O Náufrago | 11 | Chefe que vem **pela retaguarda** |
| A Tripulação | 12 | **Três** chefes menores ao mesmo tempo |
| Chefão do pavilhão | 13 | Fica mais forte quando a escolta de Detentos morre |
| Touro infectado | 14 | Investida em linha |
| O Eletricista | 15 | Descarga em linha reta a cada 10 s (atordoa 0,5 s) |
| O Sineiro | 17 | Toca o sino: muito barulho (atrai zumbis) |
| O Mascote gigante 😄 | 18 | Fofo e assustador; solta mini mascotes |
| Hospedeiro | 20 | Massa de corpos fundidos; cuspe em área; gera Cobaias |

---

## 5. Variantes (zumbi "de elite")

✅ Aprovado (04/12). O mesmo sprite com um efeito por cima.

| Variante | Efeito | Visual |
|---|---|---|
| **Encouraçado** | +50 de armadura | Crosta acinzentada |
| **Faminto** | +40% de velocidade | Mais magro, olhos vermelhos |
| **Putrefato** | Ao morrer, nuvem de gás de 3 m por 3 s (dano fraco que ignora armadura) | Verde, moscas |
| **Resistente** | +100% de vida | Maior (escala 1,15×) |

- Chance: 0% no mapa 1, **+1% por mapa** (19% no mapa 20), **+5% a cada dificuldade**; na Noite, o dobro. Teto de 40%.
- Variante vale **o dobro de ouro e XP**.

---

## 6. Adaptar sem esforço: loadout por mapa

| Recurso | Como funciona | Grátis / VIP |
|---|---|---|
| **Loadouts salvos** | Salva o esquadrão inteiro (quem, ordem, itens, habilidades) | 2 grátis; mais no VIP |
| **Loadout por bônus** | Liga um loadout salvo a um **bônus** (A a J). Ao entrar num mapa com aquele bônus (inclusive avançando sozinho ou offline), o jogo troca sozinho | Grátis |
| **Montar melhor esquadrão** | Considera o bônus do mapa atual | Grátis |
| **Dica do mapa** | "Neste mapa, escopetas rendem +15%. Você tem 2 na mochila" | Grátis |

Ligar ao **bônus** (e não ao mapa) faz a configuração valer para todos os mapas com aquele bônus, inclusive em todas as dificuldades.

---

## 7. Infinito: dificuldades de Dia e de Noite

Os 20 mapas se repetem em **dificuldades**, como no Valor (Normal, Difícil, Pesadelo…). Aqui elas vêm em dois grupos: **Dia** e **Noite**. Toda dificuldade de Noite é mais difícil que todas as de Dia.

| Ordem | Grupo | Dificuldade | ★ | Libera quando |
|---|---|---|---|---|
| 1 | ☀️ Dia | **Normal** | ★ | Desde o começo |
| 2 | ☀️ Dia | **Alerta** | ★★ | Vencer o mapa 20 da anterior |
| 3 | ☀️ Dia | **Surto** | ★★★ | idem |
| 4 | ☀️ Dia | **Epidemia** | ★★★★ | idem |
| 5 | ☀️ Dia | **Colapso** | ★★★★★ | idem |
| 6 | 🌙 Noite | **Anoitecer** | ★ | Vencer Colapso |
| 7 | 🌙 Noite | **Meia-noite** | ★★ | idem |
| 8 | 🌙 Noite | **Madrugada** | ★★★ | idem |
| 9 | 🌙 Noite | **Breu** | ★★★★ | idem |
| 10 | 🌙 Noite | **Sem amanhecer** | ★★★★★ | idem |
| 11+ | 🌙 Noite | **Sem amanhecer II, III, IV…** | ★★★★★ | idem (**sem fim**) |

### O que muda de uma dificuldade para outra

| | Dia | Noite |
|---|---|---|
| Força dos zumbis | Continua a curva da seção 8 (cada dificuldade começa acima da anterior) | Idem, e a Noite começa acima do Colapso |
| Ondas por fase | 5 (4 + chefe) | **6** (5 + chefe) |
| Variantes | +5% por dificuldade | +5% por dificuldade, com **o dobro** da chance de Dia |
| Baús | Tabelas do `10` | **Tempo mínimo entre baús pela metade** |
| Nível dos itens que caem | Pela fase global (seção 8) | Idem (fases de Noite dão itens de nível mais alto) |
| Cenário | Dia | **O mesmo cenário à noite**: filtro escuro + luzes (lanterna, fogo, flash do tiro). Barato para a arte |
| Bônus do mapa | O mesmo | O mesmo + **Escuro**: Lanterna tática e Sinalizador rendem +15% (bônus, não penalidade) |

### Tela de mapas (como a do Valor)

- Seletor de dificuldade com os dois grupos (☀️ Dia / 🌙 Noite) e as ★.
- Os 20 mapas em fila, com cadeado nos que faltam, ★ nos já vencidos e "AQUI" no atual.
- Trilha das 10 fases do mapa com o **poder recomendado** de cada uma: **verde** se o esquadrão alcança, **laranja** se está abaixo. Caveira no chefe da fase 10.
- **Avançar sozinho** (ligado por padrão) e **Ir para a fronteira**. O avançar sozinho **atravessa as dificuldades**: ao vencer o mapa 20, passa sozinho para o mapa 1 da próxima. Quem esquece o jogo um dia continua subindo.
- Legenda: "1ª vitória contra o chefe dá baú dourado ou vermelho; depois, só se ele estiver à sua altura" (regra do `10`).

### Ranking e temporadas

- **Semente igual para todos**: a mesma fase é igual para todo mundo, o que deixa o ranking justo.
- **Ranking**: fase global mais alta, **semanal e geral**.
- **Temporadas** (passe, `07`) trazem as **cepas**: zumbis e variantes temporários misturados nas fases durante a temporada, e uma **coleção** de cosméticos com prazo (como a "coleção" no topo da tela de mapas do Valor).
- **Prestígio**: depois, se a curva pedir. Não entra no lançamento.

---

## 8. Força por fase

```
G = (dificuldade − 1) × (mapas × 10) + (mapa − 1) × 10 + fase     (fase global: 1, 2, 3… sem fim)
força do zumbi (vida e dano), implementado em 05/12:
  Normal, mapa 1   → tabela do Subúrbio (+30% na fase 1 até +1.203% na fase 9; fase 10 do chefe ×0,6)
  Depois          → cada mapa novo começa na força da fase 9 anterior × 1,2; dentro do mapa, +8% por fase;
                    a fase 10 (chefe) fica com ×0,85 (a dificuldade dela está no chefe)
```

No beta são 3 mapas, então G = (dificuldade − 1) × 30 + (mapa − 1) × 10 + fase. Números de força em `CURVE` (`packages/sim/src/content.ts`).

Números grandes são normais no gênero; a tela abrevia (12,4 mil · 3,2 mi · 1,1 bi · 1 tri).
**Poder recomendado** (só na tela): máx(1.500; 333 × força^1,11), ×1,55 na fase do chefe. Ajustado nas paredes da simulação.


---

## 9. Itens novos que os mapas sugerem

| Item | Tipo | Efeito |
|---|---|---|
| **Lanterna tática** | Acessório (encaixe de empunhadura) | +5% de crítico |
| **Máscara de gás** | Gadget | −50% de dano de gás e ácido |
| **Sinalizador** | Arremessável | Ilumina a área: +15% de crítico da equipe nos zumbis dentro dela por 6 s |

---

## 10. O que muda no motor (nota para o dev)

| Mudança | Tamanho |
|---|---|
| **Mapa** como dado: bônus (um `Mod` de equipe), zumbis liberados, mini chefe, chefe, ruas | Médio |
| Dificuldades (Dia e Noite) e fase global G, sem limite; 6ª onda e filtro noturno na Noite; números grandes | Pequeno |
| Traços novos de zumbi (gritar, resistências, queimadura, poça, barricada, errar tiro, retaguarda, crítico, regenerar, bônus de grupo) | Médio (cada um é pequeno) |
| Chefes com mecânica (aura, área, invocar, objeto parado, vindo pela retaguarda, trio) | Médio a grande (20 chefes) |
| Variantes como modificador ao surgir (semente) | Pequeno |
| Queimadura e ácido nos sobreviventes | Pequeno |
| Loadouts salvos e troca automática por bônus | Médio (cliente + save) |
| Ranking | Depende do servidor (fase Protótipo+) |

---

## 11. Decisões e perguntas

Decidido em 04/12: lista dos 20 mapas ok (**sem favela/comunidade**) · 1 cenário base + 3–4 variações por mapa · nomes com humor ok · dificuldades em dois grupos, **Dia e Noite**, com a Noite sempre mais difícil.

Decidido também: nomes das dificuldades ok · **avançar sozinho atravessa as dificuldades** · Noite com **6 ondas e força maior** (os dois).

**Princípio de dificuldade (04/12):** o jogo **não pode ser fácil**. A parede é intencional: segura o jogador e dá valor a cada drop raro, junto com as chances baixas dos baús. Ao balancear, a pergunta é "o jogador fica preso tempo suficiente para querer o próximo baú?", não "está fácil passar?". O que não pode é **perder progresso** (princípio 2).

Em aberto: nada neste documento por enquanto. Os números (força, variantes, poder recomendado) se ajustam na simulação.

---

## 12. Implementado no beta (05/12/2026)

**Mapas**: 1 Subúrbio (sem bônus), 2 Centro (bônus A: escopeta e corpo a corpo), 3 Hospital (bônus B: cura e habilidades de PROTEGER). 10 ruas com nome em cada mapa, usando os mesmos moldes de onda (`12`). Cenário por mapa feito por código (provisório; o hospital tem cruzes vermelhas).

**Bônus A–J no motor** (todos +15%): A escopeta e corpo a corpo · B cura e PROTEGER · C arremessáveis · D fuzil, sniper e besta · E munição especial · F dano crítico · G recarga das habilidades · H armadura · I −15% de barulho da equipe · J velocidade. Só A e B têm mapa no beta; os outros já funcionam para os mapas futuros.

**Dificuldades**: 5 de Dia (Normal, Alerta, Surto, Epidemia, Colapso) e Noite sem fim (Anoitecer, Meia-noite, Madrugada, Breu, Sem amanhecer, depois "Sem amanhecer II", III…). Noite: 6 ondas, filtro escuro na cena, tempos de baú pela metade. Avançar sozinho atravessa mapas e dificuldades. Saves antigos (`z1_sN`) viram a fase global N.

**Zumbis novos**: mapa 2 Gritador e Carbonizado, mini chefe Bombeiro, chefe Tocha; mapa 3 Paciente e Hemorrágico, mini chefe Maqueiro, chefe Paciente Zero.
- **Gritador**: para a 60 m e grita 3 vezes (+150 de barulho cada), depois avança. Assim um esquadrão de alcance curto nunca fica travado.
- **Carbonizado**: o golpe põe fogo (30% do golpe em 3 s, ignora armadura); resiste a fogo.
- **Hemorrágico**: ao morrer deixa poça (50% do dano dele em 3 s para quem pisa). Curas de limpar (torniquete, reanimar, antibiótico) apagam fogo.
- **Tocha**: aura de fogo a cada 2 s em quem estiver perto (400). Ajustado para 9.000 de vida e 100 de dano: era uma parede de 12 h.
- **Paciente Zero**: regenera 1%/s depois de 3 s sem levar dano; chama 4 Pacientes a 75%, 50% e 25% da vida (12 no total).

**Variantes**: Encouraçado (+50 de armadura), Faminto (+40% de velocidade), Putrefato (gás ao morrer), Resistente (×2 de vida, 15% maior). Chance = (mapa − 1) × 1% + (dificuldade − 1) × 5%, dobrada na Noite, teto 40%. Nunca em chefe. Dão o dobro de ouro e XP. O mapa 1 Normal não tem variante, então as lutas antigas não mudaram.

**Loadouts** (seção 6): 2 espaços salvos (esquadrão, kits e habilidades), cada um ligado a um bônus. Antes da luta, o jogo troca sozinho para o loadout do bônus do mapa e avisa na tela da luta.

**Tela de mapas** (aba Fases): escolhe Dia ou Noite (com estrelas), botões de mapa (cadeado, AQUI, ★ do chefe), linha do bônus, trilha das 10 fases com o Poder recomendado (verde se o seu passa, laranja se não), força e chance de variante da fase atual.

**Ritmo** (simulação, robô atento, jogo aberto): mapa 1 em ~10 h (7h39–11h38), mapa 2 em ~27 h somadas (23h38–29h04), mapa 3 em ~43 h somadas (40h55–43h38). Mediana de 4 jogadores, 05/12, com conjuntos, modificações e linhas do Protótipo. Cada mapa é uma parede maior que a anterior (M24). As primeiras ~5 fases de um mapa novo caem rápido depois do chefe: um respiro, aceito.

**Ficou para depois**: mapas 4–20 e seus zumbis e chefes · ranking (precisa de servidor) · itens da seção 9 (lanterna, máscara de gás, sinalizador) · sprites (aguardando o pacote de arte).

