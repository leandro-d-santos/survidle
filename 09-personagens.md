# 09 · Personagens: camadas, raridade, potencial e os 15 sobreviventes (proposta)

> Status: 🟡 **proposta de design** (4ª versão, 04/12/2026). Nada disto está no código ainda. Números são 1ª passada.
> As 5 funções detalhadas (15 personagens). Resumo do que muda no motor na seção 13.
> Baús, transferência de XP, ações em massa e VIP: `10-baus-e-conveniencias.md`.

---

## 1. Glossário: como chamamos cada camada

| Camada | O que é | Quantos | Muda? | Exemplo |
|---|---|---|---|---|
| **Função** | Papel na luta e no filtro do mercado | 5 | — | Tanque |
| **Personagem** | Uma pessoa, com nome, **profissão** (o subtítulo), atributo ★, passiva e 5 habilidades | 15 (3 por função) | Nunca | Bruto · *Segurança de boate* |
| **Cópia** | O exemplar que o jogador tem. Pode ter várias do mesmo personagem | ilimitadas | Raridade e atributos **nunca**; nível sobe | Bruto Elite, potencial 37, nível 12 |
| **Raridade** | Da cópia: multiplicador + teto dos atributos | 7 | Nunca | Elite |
| **Atributos** | Da cópia: 6 valores sorteados | 6 | Nunca | Força 30 |
| **Atributo ★** | Do personagem: com o que as habilidades escalam; é o que mais pesa no potencial | 1 | Nunca | Força |
| **Potencial** | Da cópia: nota 0–100 que resume os atributos | 1 | Nunca | 37 · Fraco |
| **Poder** | Força geral da cópia **agora** (nível + itens) | 1 | Sobe | 155 |
| **Passiva** | Do personagem, sempre ativa | 1 | Nunca | Mão pesada |
| **Habilidades** | Do personagem; o jogador equipa 2 de 5 | 5 | Nunca (só qual está equipada) | Varrida |
| **Loadout** | Itens equipados na cópia | — | Jogador troca | Machado + colete |
| **Esquadrão** | Até 5 cópias em luta, composição livre (pode repetir) | 5 | Jogador troca | — |

> "Classe" não é usada como termo: no jogo, **função** é o papel e **profissão** é o subtítulo do personagem.

---

## 2. O que o jogador decide e o que acontece sozinho

| O jogador decide | Acontece sozinho |
|---|---|
| Quem entra no esquadrão (até 5, pode repetir) e a ordem | A luta inteira; habilidades usadas automaticamente |
| Loadout de cada cópia | XP de luta para quem está no esquadrão |
| 2 habilidades equipadas de cada cópia | Maestria de arma |
| Abrir baús, treinar, transferir XP, bloquear, vender no mercado | — |

Nada é vendido, convertido ou descartado sozinho.

### Por que não vale ter 5 iguais

Pode, mas **nenhum personagem se garante sozinho**:
- Cada personagem tem uma **fraqueza** clara (coluna "Fraco contra" nas tabelas).
- A **mesma** habilidade de **FORTALECER EQUIPE** ou **marca**, e a mesma **passiva de equipe**, vinda de duas cópias **não acumula**: vale só a maior. Cinco Engenheiros iguais dão o bônus de um. Habilidades **diferentes** somam, mesmo mexendo no mesmo número (Formação tartaruga + Solda de placa somam armadura).
- A horda mistura ameaças (Corredor, Blindado, Cuspidor à distância, Inchado que explode). Um esquadrão de uma nota só trava numa delas.

---

## 3. Raridade

Nomes **temáticos** (decidido em 04/12). Os mesmos 7 níveis e cores valem para personagens e itens, cada um com o nome que faz sentido para ele:

| Nível | Cor | Personagem | Item | Multiplicador do personagem (status e habilidades) | Teto do atributo |
|---|---|---|---|---|---|
| 1 | Cinza | **Civil** | Sucata | ×1,00 | 50 |
| 2 | Verde | **Calejado** | Improvisado | ×1,15 | 60 |
| 3 | Azul | **Veterano** | Comercial | ×1,30 | 70 |
| 4 | Roxo | **Especialista** | Policial | ×1,50 | 80 |
| 5 | Dourado | **Elite** | Militar | ×1,75 | 90 |
| 6 | Vermelho | **Lenda** | Forças Especiais | ×2,00 | 100 |
| 7 | Furta-cor | **Mito** | Protótipo | ×2,50 | 100 |

O multiplicador e o teto acima são dos personagens; a escala dos itens por nível fica para o documento de itens.

## 4. Atributos (6)

Cada um é sorteado de **0 até o teto** da raridade, independente dos outros.

| Atributo | Mexe em |
|---|---|
| **Vigor** | Vida máxima |
| **Resistência** | Armadura |
| **Força** | Dano corpo a corpo, habilidades físicas, capacidade de carga |
| **Pontaria** | Dano de arma de fogo; +até 5% de crítico |
| **Manuseio** | Cadência, recarga, frequência de arremesso |
| **Técnica** | Habilidades técnicas: barricada, cura, torreta, marca, isca |

Fator: `0,5 + atributo ÷ 100` (0 → ×0,5 · 50 → ×1,0 · 100 → ×1,5). As habilidades usam o fator do ★.

```
status final = base do personagem × (1 + 0,04 × (nível − 1)) × raridade × fator do atributo + equipamento
```

## 5. Potencial e Poder

```
potencial = Σ (peso × atributo) ÷ Σ (peso × 100) × 100       (o ★ tem o maior peso)
Poder     = DPS × 2 + vida efetiva × 0,2 + cura por segundo × 2 + suporte × 2
vida efetiva = vida ÷ (1 − redução da armadura)
suporte   = valor médio dos bônus que a cópia dá à equipe (Engenheiro, Batedor)
```

| 0–39 | 40–59 | 60–74 | 75–89 | 90–97 | 98+ |
|---|---|---|---|---|---|
| Fraco | Bom | Ótimo | Excelente | Fenomenal | Perfeito |

Exemplo, mesmo personagem e nível: um Elite com potencial 37 (★ = 30) chega a ×1,40, enquanto um Veterano com potencial 65 (★ = 68) chega a ×1,53 e **ganha**.

## 6. Habilidades

- **Passiva**: sempre ativa; é a identidade do personagem.
- **5 habilidades**, todas disponíveis desde o nível 1; o jogador **equipa 2**. Na luta, são usadas sozinhas quando a recarga fica pronta.
- **Etiquetas**: `PROTEGER` · `CONTROLAR` · `ATACAR` · `CURAR` · `FORTALECER EQUIPE` · `MARCAR`.
- Toda habilidade escala com o ★ do personagem.

### Como a habilidade escala

- **Dano e cura** de habilidade usam o **poder de habilidade**, que já inclui nível, raridade e ★.
- **Bônus em %** (marcado com ↑ nas tabelas) usam:

  ```
  bônus real = bônus da tabela × (0,6 + 0,4 × raridade × fator do ★)
  ```

  O valor da tabela é o de uma cópia **Civil com ★ 50** (×1,0). Uma cópia Elite com ★ 30 fica em ×1,16; uma Mito com ★ 100, em ×2,1. Assim, +50% nunca vira +190%.
- **Duração e recarga não escalam.**

---

## 7. Mapa das 5 funções

| Função | Papel | Equivalente no gênero | Personagens |
|---|---|---|---|
| **Tanque** | Fica na frente e segura a horda | Tanque | Nery, Bruto, Graça |
| **Atirador** | Dano | DPS | Kaio, Duda, Tião |
| **Médico** | Cura e mantém de pé | Curandeiro | Dona Cida, Jéssica, Seu Osvaldo |
| **Engenheiro** | Fortalece a equipe com equipamento | Amplificador | Tina Solda, Seu Valdir, Cris |
| **Batedor** | Atrapalha e enfraquece os zumbis | Supressor | Rato, Iara, Zé Fogueteiro |

### Os 15 de relance

| Função | Personagem | Profissão | ★ | Estilo | Fraco contra |
|---|---|---|---|---|---|
| Tanque | **Nery** | Cabo do batalhão de choque | Resistência | Aguenta e protege o grupo | Mata devagar; chefe fica muito tempo vivo |
| Tanque | **Bruto** | Segurança de boate | Força | Mata no corpo a corpo | Cuspidor (longe); Inchado (explode colado) |
| Tanque | **Graça** | Mestre de obras | Técnica | Segura a horda numa barricada | Corredor em massa (quebra a barricada) |
| Atirador | **Kaio** | Atirador do Exército | Pontaria | Alvo único, chefes, Blindado | Horda grande (um tiro por vez) |
| Atirador | **Duda** | Atiradora esportiva | Manuseio | Cadência, pistola e submetralhadora | Blindado (pouca perfuração) |
| Atirador | **Tião** | Caçador de javali | Força | Área: escopeta e metralhadora | Barulho alto (atrai horda) |
| Médico | **Dona Cida** | Enfermeira aposentada | Vigor | Cura forte no mais ferido | Dano espalhado em todos |
| Médico | **Jéssica** | Socorrista do SAMU | Manuseio | Curas rápidas + reanimar quem cai | Pancada grande de uma vez (chefe) |
| Médico | **Seu Osvaldo** | Farmacêutico | Técnica | Remédios: cura ao longo do tempo e reforços | Luta curta (o remédio demora a agir) |
| Engenheiro | **Tina Solda** | Soldadora | Técnica | Defesa: armadura, torreta, armadilha; acessórios da equipe +15% | Pouco dano próprio |
| Engenheiro | **Seu Valdir** | Dono de loja de caça | Manuseio | Munição e recarga para a equipe | Nada sem atiradores no esquadrão |
| Engenheiro | **Cris** | Técnica de rádio | Pontaria | Coordena a equipe: crítico e cadência | Frágil; precisa de tanque bom |
| Batedor | **Rato** | Motoboy | Técnica | Marca, isca sonora, controla o barulho | Pouca vida |
| Batedor | **Iara** | Guia de mato | Pontaria | Besta silenciosa + cão que atrasa os zumbis | Horda rápida (o cão segura um por vez) |
| Batedor | **Zé Fogueteiro** | Fogueteiro | Manuseio | Fogos: área, fumaça, bomba de luz | Chefes (resistem a controle); os fogos fazem barulho |

> Kaio, Dona Cida, Tina Solda, Rato e Bruto já existem no protótipo. O Empurrão de hoje passa do Bruto para a Graça.

---

## 8. Tanque (detalhado)

### Status base (nível 1, antes de raridade e atributo)

| | Vida | Armadura | Dano de arma de fogo | Dano corpo a corpo | Poder de habilidade |
|---|---|---|---|---|---|
| Nery | 850 | 60 | ×0,8 | ×1,0 | 25 |
| Bruto | 950 | 35 | ×0,9 | **×1,3** | 30 |
| Graça | 800 | 40 | ×1,0 | ×1,0 | **40** |

### Pesos do potencial

| | Vigor | Resistência | Força | Pontaria | Manuseio | Técnica |
|---|---|---|---|---|---|---|
| Nery | 3 | **4 ★** | 1 | 1 | 1 | 1 |
| Bruto | 3 | 1 | **4 ★** | 0 | 2 | 1 |
| Graça | 2 | 2 | 1 | 1 | 1 | **4 ★** |

### Nery · Cabo do batalhão de choque · ★ Resistência

**Passiva · Treino de choque**: 10% de chance de **bloquear** ataque corpo a corpo (dano 0); +10% com escudo.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Firmar | PROTEGER | 6 s | 3 s com −50% de dano recebido; zumbi que bate nele fica atordoado 0,3 s |
| Golpe de escudo | CONTROLAR | 5 s | Atordoa o zumbi mais forte colado por 1,5 s (2 s com escudo); dano = poder |
| Provocar | CONTROLAR | 12 s | Bate no escudo e grita: por 6 s os Cuspidores só miram nele |
| Cobertura | PROTEGER | 10 s | Por 5 s, 50% de chance de entrar na frente do cuspe que ia num aliado |
| Formação tartaruga | FORTALECER EQUIPE | 16 s | Por 8 s, aliados ganham 20% da armadura do Nery |

### Bruto · Segurança de boate · ★ Força

**Passiva · Mão pesada**: prefere o corpo a corpo sempre que tem zumbi no alcance; +30% de dano corpo a corpo.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Varrida | ATACAR | 2,5 s | Golpeia todos a até 5 m (1,5× o dano da arma corpo a corpo); não empurra |
| Quebra-crânio | ATACAR | 8 s | Próximo golpe mata na hora zumbi comum abaixo de 25% de vida; em chefe, dano ×3 |
| Fúria | ATACAR | 14 s | Por 6 s, golpes 40% mais rápidos; recebe +15% de dano |
| Adrenalina | PROTEGER | 10 s | Por 6 s, cada abate corpo a corpo dá vida temporária de 3% da vida máxima (até 20%) |
| Rasteira | CONTROLAR | 6 s | Derruba até 3 zumbis colados por 1 s |

### Graça · Mestre de obras · ★ Técnica

**Passiva · Barricada**: no começo da luta monta uma barricada 4 m à frente, com vida = 8× o poder de habilidade. Zumbis comuns param e batem nela; o Cuspidor ignora; o Inchado explode nela.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Empurrão | CONTROLAR | 2 s | Dano 2× poder em todos a até 6 m, empurra 4 m, atordoa 0,5 s; conserta 5% da barricada |
| Reforço | PROTEGER | 10 s | Conserta 25% da barricada |
| Arame farpado | CONTROLAR | 12 s | Por 8 s, quem bate na barricada toma 20% do poder por segundo e fica 15% mais lento |
| Gargalo | FORTALECER EQUIPE | 16 s | Por 8 s, zumbis parados na barricada tomam +20% de dano em área de toda a equipe |
| Segunda linha | PROTEGER | 30 s | Se a barricada caiu, monta outra com 50% da vida |

---

## 9. Atirador (detalhado)

O dano do esquadrão. Os três atiradores matam de jeitos diferentes:

| | **Kaio** | **Duda** | **Tião** |
|---|---|---|---|
| Profissão | Atirador do Exército | Atiradora esportiva | Caçador de javali |
| Estilo | Alvo único: chefe, Blindado | Cadência; protege a frente | Área: limpa a horda |
| ★ | Pontaria | Manuseio | Força |
| Combina com (sugestão) | Rifle de ferrolho ou fuzil + luneta + munição perfurante | Submetralhadora ou pistola + carregador estendido + expansiva | Escopeta ou metralhadora leve + empunhadura + incendiária |
| Fraco contra | Horda grande (um tiro por vez) | Blindado (pouca perfuração) | Barulho: atrai mais zumbi; alcance curto |
| Parceiro natural | Rato (Marcar) | Nery ou Bruto na frente | Graça (Gargalo) + Rato (barulho) |

### Status base (nível 1, antes de raridade e atributo)

| | Vida | Armadura | Dano de arma de fogo | Dano corpo a corpo | Poder de habilidade |
|---|---|---|---|---|---|
| Kaio | 420 | 12 | ×1,0 | ×0,8 | 20 |
| Duda | 400 | 10 | ×0,95 | ×0,9 | 20 |
| Tião | 520 | 20 | ×1,0 | ×1,1 | 20 |

### Pesos do potencial

| | Vigor | Resistência | Força | Pontaria | Manuseio | Técnica |
|---|---|---|---|---|---|---|
| Kaio | 1 | 1 | 0 | **4 ★** | 2 | 1 |
| Duda | 1 | 1 | 0 | 2 | **4 ★** | 1 |
| Tião | 2 | 1 | **4 ★** | 2 | 1 | 0 |

### Kaio · Atirador do Exército · ★ Pontaria

**Passiva · Olho treinado**: +5% de crítico e +30% de dano crítico. **Escolhe o alvo**: dentro do alcance, mira primeiro em chefe e Blindado (os outros miram no mais próximo).

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Foco | ATACAR | 5 s | Os próximos 3 tiros são crítico garantido *(já existe)* |
| Tiro na cabeça | ATACAR | 10 s | O próximo tiro mata na hora um zumbi que não seja chefe; em chefe, dano ×3↑ |
| Ponto fraco | MARCAR | 10 s | Por 6 s, o alvo perde 50%↑ da armadura (para a equipe toda) |
| Respirar fundo | ATACAR | 12 s | Por 5 s, +50% de alcance e +20%↑ de dano |
| Transfixante | ATACAR | 8 s | O próximo tiro atravessa até 3 zumbis em fila (100% / 70% / 50% do dano) |

### Duda · Atiradora esportiva · ★ Manuseio

**Passiva · Troca rápida**: troca de arma instantânea (sem pausa entre a primária e a secundária); recarga 20% mais rápida.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Rajada controlada | ATACAR | 6 s | Por 3 s, +50%↑ de cadência |
| Recarga tática | ATACAR | 8 s | Enche o pente na hora; os próximos 5 tiros causam +25%↑ de dano |
| Limpar a frente | ATACAR | 10 s | Por 4 s, mira sempre no zumbi mais perto do tanque, com +30%↑ de dano |
| Fogo de supressão | CONTROLAR | 12 s | Por 4 s, os zumbis atingidos ficam 30%↑ mais lentos |
| Pente extra | FORTALECER EQUIPE | 16 s | Por 8 s, a equipe recarrega 20%↑ mais rápido |

### Tião · Caçador de javali · ★ Força

**Passiva · Aguenta o coice**: com escopeta e metralhadora, o dano usa **Força** no lugar de Pontaria (segurar arma pesada é força, não mira); escopeta ganha +1 bago.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Tiro de espalhar | CONTROLAR | 6 s | O próximo tiro de escopeta dobra os bagos e empurra 2 m; com outra arma, acerta em área de 2 m |
| Chumbo grosso | ATACAR | 8 s | O próximo pente inteiro ganha +40%↑ de perfuração (cobre a fraqueza contra Blindado) |
| Varrer a rua | ATACAR | 12 s | Por 4 s, cada tiro respinga 40%↑ do dano em quem estiver a até 3 m do alvo |
| Fogo contínuo | ATACAR | 12 s | Por 5 s, atira sem precisar recarregar |
| Sem economia | ATACAR | 14 s | Por 6 s, +40%↑ de cadência e **+100% de barulho** (mais horda, mais loot, mais risco) |

### Itens que o Atirador puxa

| Item | Situação | Para quem |
|---|---|---|
| Metralhadora leve | Já planejada (`04`, seção 11) | Tião |
| Escopeta de cano duplo | Já planejada | Tião (2 tiros rápidos, recarga longa) |
| Mira holográfica, bipé | Novos acessórios (proposta) | Kaio (bipé: +dano, −cadência) |

### Exemplos de esquadrão com atirador

| Esquadrão | Ideia |
|---|---|
| Nery · Kaio · Kaio · Rato · Dona Cida | Caça-chefe: o Nery segura, o Rato marca, dois Kaio com Ponto fraco derrubam o chefe. Sofre com horda grande |
| Graça · Tião · Tião · Rato · Jéssica | Gargalo: a horda presa na barricada, dois Tião varrendo, o Rato abafando o barulho do "Sem economia" |
| Bruto · Duda · Kaio · Seu Valdir · Dona Cida | Equilibrado: a Duda limpa a frente do Bruto, o Kaio cuida do Blindado, o Valdir dá a munição |

> Ponto fraco (−armadura) e Marcar do Rato (+dano recebido) são efeitos **diferentes**, então somam. Dois Ponto fraco no mesmo alvo **não** somam.

## 10. Médico (detalhado)

Mantém o esquadrão de pé. Os três cuidam de jeitos diferentes:

| | **Dona Cida** | **Jéssica** | **Seu Osvaldo** |
|---|---|---|---|
| Profissão | Enfermeira aposentada | Socorrista do SAMU | Farmacêutico |
| Estilo | Cura forte em quem mais precisa | Muitas curas pequenas + levanta quem caiu | Remédios: cura ao longo do tempo + reforços para a equipe |
| ★ | Vigor | Manuseio | Técnica |
| Combina com (sugestão) | Kit médico (gadget) + colete (ela não pode cair) | Rádio (gadget: recarga) | Kit médico + mochila (cura ao longo do tempo pede luta longa) |
| Fraco contra | Dano espalhado em todos (Inchado, Cuspidor) | Pancada grande de uma vez (chefe) | Luta curta e explosão de dano (o remédio demora a agir) |
| Parceiro natural | Nery (um tanque que apanha muito e concentrado) | Bruto (Fúria aumenta o dano recebido) | Graça (luta longa na barricada) + atiradores (Estimulante) |

### Status base (nível 1, antes de raridade e atributo)

| | Vida | Armadura | Dano de arma de fogo | Dano corpo a corpo | Poder de habilidade |
|---|---|---|---|---|---|
| Dona Cida | 460 | 10 | ×0,8 | ×0,7 | **45** |
| Jéssica | 430 | 14 | ×0,85 | ×0,8 | 35 |
| Seu Osvaldo | 380 | 8 | ×0,8 | ×0,7 | 40 |

**Cura** = poder de habilidade (com nível, raridade, ★ e bônus de cura do equipamento). É o que já existe hoje: a Cura da Dona Cida cura 1× esse valor.

### Pesos do potencial

| | Vigor | Resistência | Força | Pontaria | Manuseio | Técnica |
|---|---|---|---|---|---|---|
| Dona Cida | **4 ★** | 1 | 0 | 1 | 1 | 2 |
| Jéssica | 2 | 1 | 0 | 1 | **4 ★** | 2 |
| Seu Osvaldo | 1 | 1 | 0 | 1 | 2 | **4 ★** |

### Dona Cida · Enfermeira aposentada · ★ Vigor

**Passiva · Coração de mãe**: para ela, o poder de habilidade usa **Vigor** (fôlego de 30 anos de plantão); +15% de cura *(traço atual)*. **Olho clínico**: entre aliados com a mesma % de vida, cuida primeiro de quem está na frente.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Curativo | CURAR | 2,5 s | Cura 1× no aliado mais ferido *(já existe)* |
| Sutura | CURAR | 8 s | Cura 4× no aliado com a menor % de vida |
| Triagem | CURAR | 12 s | Cura 1,5× em **todos** os aliados abaixo de 50% de vida |
| Calma, meu filho | PROTEGER | 14 s | Por 6 s, o aliado mais ferido recebe −30%↑ de dano |
| Soro | FORTALECER EQUIPE | 16 s | Por 8 s, a equipe recebe +25%↑ de cura (de qualquer fonte) |

### Jéssica · Socorrista do SAMU · ★ Manuseio

**Passiva · Atendimento rápido**: as habilidades dela recarregam 25% mais rápido. Para ela, o poder de habilidade usa Manuseio (mão rápida = atendimento melhor).

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Primeiros socorros | CURAR | 1,5 s | Cura 0,6× no aliado mais ferido |
| Correria | CURAR | 12 s | Por 4 s, a cada 0,5 s cura 0,5× um aliado diferente (rodízio) |
| Torniquete | PROTEGER | 10 s | O aliado mais ferido ganha vida temporária = 3× a cura (5 s) e perde o ácido |
| Estabilizar | PROTEGER | 20 s | O próximo aliado que cairia fica com 1 de vida e recebe −50% de dano por 2 s |
| Reanimar | CURAR | 40 s | Levanta um aliado caído com 30%↑ da vida |

### Seu Osvaldo · Farmacêutico · ★ Técnica

**Passiva · Receita certa**: as curas ao longo do tempo duram 30% mais; as dele acumulam com as de outros médicos.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Analgésico | CURAR | 6 s | O aliado mais ferido recebe 3× a cura ao longo de 6 s |
| Polivitamínico | CURAR | 12 s | Todos recebem 1,5× a cura ao longo de 8 s |
| Estimulante | FORTALECER EQUIPE | 16 s | Por 8 s, a equipe ganha +10%↑ de dano |
| Anti-inflamatório | FORTALECER EQUIPE | 14 s | Por 8 s, a equipe recebe −10%↑ de dano |
| Antibiótico | PROTEGER | 18 s | Tira o ácido da equipe e deixa todos imunes ao ácido por 6 s |

### O que o Médico pede de mudança no jogo

| Mudança | Por quê |
|---|---|
| **Ácido do Cuspidor**: o cuspe passa a deixar 40% do dano extra ao longo de 4 s, **ignorando armadura** | Hoje não existe dano contínuo nos sobreviventes; sem isso, Torniquete e Antibiótico não têm o que limpar. Também torna o Cuspidor mais perigoso, que é a ideia |
| **Caído** como estado (não some da luta) | Reanimar precisa de alguém para levantar. No código, `alive = false` já existe; só falta permitir voltar |
| **Vida temporária** como regra comum | É a mesma do Bruto (Adrenalina) e da Jéssica (Torniquete): absorve dano antes da vida e some depois do tempo |

### Exemplos de esquadrão com médico

| Esquadrão | Ideia |
|---|---|
| Nery · Kaio · Kaio · Rato · Dona Cida | Caça-chefe: todo o dano cai no Nery; a Sutura da Cida segura ele |
| Bruto · Tião · Duda · Rato · Jéssica | Pancadaria: o Bruto em Fúria apanha muito; Estabilizar e Reanimar salvam as quedas |
| Graça · Tião · Tião · Seu Osvaldo · Dona Cida | Cerco longo: a barricada segura, o Osvaldo dá Estimulante aos dois Tião, a Cida cura a Graça |

> Não acumulam (vale só o maior): dois Soro, dois Estimulante, dois Anti-inflamatório. Acumulam: curas diretas e as curas ao longo do tempo do Osvaldo.

## 11. Engenheiro (detalhado)

O **amplificador** do esquadrão: pouco dano próprio, deixa os outros melhores. Cada um fortalece uma coisa:

| | **Tina Solda** | **Seu Valdir** | **Cris** |
|---|---|---|---|
| Profissão | Soldadora | Dono de loja de caça | Técnica de rádio (observadora) |
| Fortalece | **Defesa**: armadura, barricada, torreta, armadilha | **Munição**: perfuração, fogo, pente | **Coordenação**: crítico, cadência, recarga de habilidade |
| ★ | Técnica | Manuseio | **Pontaria** (é ela quem enxerga o alvo e passa a coordenada) |
| Combina com (sugestão) | Colete com placa (fica perto da frente) | Mochila + carregador estendido | Rádio (gadget) + arma de longo alcance |
| Fraco contra | Ácido do Cuspidor (ignora a armadura que ela dá) | Esquadrão de corpo a corpo (munição não ajuda o Bruto) | Frágil; tudo depende dos outros |
| Parceiro natural | Nery + Graça (muralha) | Tião e Duda (gastam muita bala) | Kaio (crítico) |

### Status base (nível 1, antes de raridade e atributo)

| | Vida | Armadura | Dano de arma de fogo | Dano corpo a corpo | Poder de habilidade |
|---|---|---|---|---|---|
| Tina Solda | 450 | 18 | ×0,9 | ×1,0 | 22 |
| Seu Valdir | 440 | 14 | ×1,0 | ×0,8 | 25 |
| Cris | 380 | 10 | ×0,85 | ×0,7 | 22 |

### Pesos do potencial

| | Vigor | Resistência | Força | Pontaria | Manuseio | Técnica |
|---|---|---|---|---|---|---|
| Tina Solda | 2 | 2 | 1 | 1 | 1 | **4 ★** |
| Seu Valdir | 1 | 1 | 0 | 2 | **4 ★** | 1 |
| Cris | 1 | 1 | 0 | **4 ★** | 1 | 2 |

### Tina Solda · Soldadora · ★ Técnica

**Passiva · Gambiarra**: os **acessórios de arma** de toda a equipe rendem +15% (mira, carregador, cano, coronha, empunhadura). É o elo direto com o pilar do loadout. *(Substitui o traço atual, −10% de recarga só dela.)*

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Torreta | ATACAR | 12 s | Torreta por 8 s; atira a cada 0,4 s, dano = poder, alcance 80 m *(já existe)* |
| Solda de placa | FORTALECER EQUIPE | 16 s | Por 8 s, a equipe ganha +15↑ de armadura |
| Reparo | PROTEGER | 10 s | Conserta 20% da barricada; sem barricada, o da frente ganha vida temporária = 3× o poder |
| Armadilha de prego | CONTROLAR | 14 s | Faixa no chão 10 m à frente, por 8 s: zumbis 30%↑ mais lentos e 0,5× o poder de dano por segundo |
| Lança-chamas caseiro | ATACAR | 12 s | Por 3 s, fogo até 8 m à frente: 1× o poder por segundo em todos e queimadura |

### Seu Valdir · Dono de loja de caça · ★ Manuseio

**Passiva · Estoque**: a equipe recarrega a arma 10%↑ mais rápido.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Munição perfurante | FORTALECER EQUIPE | 16 s | Por 8 s, os tiros da equipe ganham +30%↑ de perfuração |
| Munição incendiária | FORTALECER EQUIPE | 16 s | Por 8 s, os tiros da equipe queimam: 20%↑ do dano em fogo ao longo de 3 s |
| Ponta oca | FORTALECER EQUIPE | 16 s | Por 8 s, +15%↑ de dano da equipe contra zumbi sem armadura |
| Carregador cheio | FORTALECER EQUIPE | 14 s | Enche na hora o pente de todos |
| Caixa de granada | FORTALECER EQUIPE | 18 s | Zera a recarga do arremessável de todos |

> O bônus de munição **soma** com a munição equipada: perfurante equipada (+40%) + Munição perfurante (+30%) = +70%. Isso dá ao jogador a escolha de equipar outra munição e deixar a perfuração com o Valdir.

### Cris · Técnica de rádio · ★ Pontaria

**Passiva · Comunicação**: a equipe ganha +5%↑ de cadência.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Coordenar fogo | FORTALECER EQUIPE | 16 s | Por 8 s, a equipe ganha +10%↑ de crítico e +15%↑ de dano crítico |
| Ritmo | FORTALECER EQUIPE | 14 s | Por 8 s, a equipe ganha +12%↑ de cadência |
| Frequência certa | FORTALECER EQUIPE | 20 s | Tira na hora 3 s da recarga de habilidade de todos os aliados |
| Drone de vigia | MARCAR · ATACAR | 14 s | O drone sobe e marca os 3 zumbis com mais vida (+10%↑ de dano recebido por 6 s). No fim, **mergulha** no marcado com mais vida e **explode**: 3× o poder, raio de 4 m (drone com explosivo, como nas guerras de hoje) |
| Abaixa! | PROTEGER | 18 s | Grito no rádio: por 4 s, a equipe recebe −20%↑ de dano |

### O que o Engenheiro pede de mudança no jogo

| Mudança | Por quê |
|---|---|
| **Área no chão** (faixa com duração) | Armadilha de prego e, depois, a fumaça do Zé Fogueteiro |
| **Bônus temporário de equipe** como sistema comum | Quase tudo do Engenheiro é "por 8 s, a equipe ganha X". Uma única regra (fonte, efeito, duração, não acumular a mesma habilidade) serve para todas as funções |
| Traço da Tina muda | De "−10% de recarga dela" para "acessórios da equipe +15%" |

### Exemplos de esquadrão com engenheiro

| Esquadrão | Ideia |
|---|---|
| Nery · Kaio · Kaio · Cris · Dona Cida | Crítico: o Coordenar fogo da Cris em cima do Foco e do Olho treinado do Kaio |
| Graça · Tião · Tião · Seu Valdir · Seu Osvaldo | Fogo no gargalo: horda presa, Munição incendiária + Varrer a rua |
| Nery · Bruto · Tina Solda · Dona Cida · Duda | Muralha: Formação tartaruga + Solda de placa, armadilha segurando a horda; mata devagar, quase não morre |
## 12. Batedor (detalhado)

O **supressor** do esquadrão: atrapalha e enfraquece os zumbis e cuida do **barulho**. Cada um atrapalha de um jeito:

| | **Rato** | **Iara** | **Zé Fogueteiro** |
|---|---|---|---|
| Profissão | Motoboy | Guia de mato | Fogueteiro |
| Estilo | Marca, engana e controla o barulho | Besta silenciosa + cão que segura os zumbis | Fogos: área, fumaça, atordoar |
| ★ | Técnica | Pontaria | Manuseio (arremesso rápido) |
| Combina com (sugestão) | Supressor + munição subsônica | Besta + luneta | Granada, molotov ou bomba de luz (arremessável) |
| Fraco contra | Pouca vida; quase não mata | Horda rápida (o cão segura poucos de cada vez) | Chefes (resistem a controle); **os fogos fazem barulho** |
| Parceiro natural | Kaio (Marcar) e Zé (abafa o barulho dele) | Kaio (caça-chefe) | Graça e Tião (horda presa e agrupada) |

### Status base (nível 1, antes de raridade e atributo)

| | Vida | Armadura | Dano de arma de fogo | Dano corpo a corpo | Poder de habilidade |
|---|---|---|---|---|---|
| Rato | 380 | 8 | ×0,9 | ×0,9 | 18 |
| Iara | 400 | 10 | ×1,0 | ×0,9 | 22 |
| Zé Fogueteiro | 410 | 10 | ×0,85 | ×0,8 | 25 |

### Pesos do potencial

| | Vigor | Resistência | Força | Pontaria | Manuseio | Técnica |
|---|---|---|---|---|---|---|
| Rato | 2 | 1 | 0 | 1 | 2 | **4 ★** |
| Iara | 1 | 1 | 1 | **4 ★** | 2 | 1 |
| Zé Fogueteiro | 1 | 1 | 1 | 1 | **4 ★** | 2 |

### Rato · Motoboy · ★ Técnica

**Passiva · Conhece as ruas**: −20%↑ de barulho da **equipe** *(o traço atual é −25% só dele; vira de equipe)*.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Marcar | MARCAR | 4 s | O zumbi com mais vida a até 110 m toma +25%↑ de dano e fica 35%↑ mais lento por 5 s *(já existe)* |
| Isca sonora | CONTROLAR | 14 s | Joga um radinho tocando a 40 m: zumbis a até 15 m dele andam até o rádio e ficam lá por 4 s |
| Despistar | CONTROLAR | 16 s | Por 6 s, o barulho da equipe não enche o medidor (não atrai zumbi novo) |
| Encurralar | MARCAR | 10 s | Marca o maior grupo: por 6 s, tomam +30%↑ de dano em área |
| Sumir | PROTEGER | 20 s | Quando ele cai abaixo de 30% de vida: os zumbis o ignoram por 4 s (Cuspidor escolhe outro alvo) |

### Iara · Guia de mato · ★ Pontaria

**Passiva · Silêncio**: a besta não faz barulho nenhum e causa +20% de dano. Os cães **só aparecem quando ela usa Cão de caça ou Matilha**: chegam correndo, seguram o zumbi e somem. Não ficam na cena, não ocupam vaga, não tomam dano.

| Habilidade | Etiqueta | Recarga | Efeito |
|---|---|---|---|
| Cão de caça | CONTROLAR | 12 s | O cão **segura** o zumbi mais rápido em campo por 3 s (parado, não ataca) |
| Flecha na perna | CONTROLAR | 6 s | O alvo fica 60%↑ mais lento por 4 s |
| Rastro de sangue | MARCAR | 8 s | O alvo sangra (0,5× o poder por segundo por 4 s) e toma +15%↑ de dano |
| Tocaia | ATACAR | 10 s | O próximo tiro, num zumbi que ainda não tomou dano, causa dano ×3↑ |
| Matilha | CONTROLAR | 18 s | Os cães da rua aparecem: seguram os 3 zumbis mais à frente por 3 s |

### Zé Fogueteiro · Fogueteiro · ★ Manuseio

**Passiva · Pavio curto**: o arremessável dele sai 25% mais rápido e ele arremessa mesmo com só 2 zumbis agrupados (os outros esperam 3).

| Habilidade | Etiqueta | Recarga | Barulho | Efeito |
|---|---|---|---|---|
| Rojão | ATACAR | 10 s | 150 | Foguete em linha: 2× o poder no primeiro zumbi e explosão de 3 m |
| Bomba de luz | CONTROLAR | 10 s | 100 | Atordoa todos num raio de 9 m por 2 s |
| Traque no chão | CONTROLAR | 8 s | 80 | Faixa no chão por 6 s: zumbis 25%↑ mais lentos e 0,3× o poder de dano por segundo |
| Fumaça | PROTEGER | 12 s | 0 | Nuvem na frente por 5 s: o Cuspidor erra 50%↑ dos ataques e quem está dentro anda 15% mais devagar |
| Festa de São João | ATACAR | 20 s | 300 | Chuva de bombinhas por 4 s num raio de 10 m: 0,8× o poder por segundo |

> O barulho das habilidades do Zé entra no medidor como tiro (900 = 1 zumbi atraído). É a fraqueza dele, e o Rato resolve.

### Regras que o Batedor exige

| Regra | Valor |
|---|---|
| **Controle em chefe e mini chefe** (atordoar, segurar, lentidão) | Vale **metade** do tempo e da força; chefe **não** segue isca |
| Lentidão máxima somando tudo | 80% |
| **Segurar** (cão) | Igual a atordoar, mas o zumbi segurado não pode ser empurrado |
| **Sangramento** | Mesma regra da queimadura que já existe (dano em pulsos) |
| **Isca** | O zumbi troca o destino da linha do esquadrão para o ponto da isca até o fim do efeito |

### Exemplos de esquadrão com batedor

| Esquadrão | Ideia |
|---|---|
| Nery · Kaio · Iara · Rato · Dona Cida | **Silencioso**: besta, supressor, Despistar. Quase não atrai zumbi: farm seguro, menos loot extra |
| Graça · Tião · Zé Fogueteiro · Rato · Jéssica | **Controle total**: barricada + Traque + Bomba de luz + Encurralar; o Rato abafa o barulho do Zé |
| Nery · Kaio · Iara · Cris · Seu Osvaldo | **Caça-chefe 2**: Rastro de sangue + Drone de vigia + Ponto fraco no mesmo chefe |
| Bruto · Tião · Zé Fogueteiro · Seu Valdir · Dona Cida | **Barulho máximo**: Sem economia + Festa de São João. Atrai horda de propósito: muito loot, muito risco |

---

## 13. O que muda no motor (resumo das 5 funções, nota para o dev)

| Sistema novo | Pedido por | Tamanho |
|---|---|---|
| Cópia com raridade, 6 atributos, potencial; fórmula de status | Todos | Médio (fora da luta + `stats.ts`) |
| Passiva + 2 habilidades equipadas de 5, por personagem (15 kits) | Todos | Grande (hoje é 1 habilidade por função) |
| Escala das habilidades (`0,6 + 0,4 × raridade × fator ★`) | Todos | Pequeno |
| **Bônus temporário de equipe** (fonte, efeito, duração; a mesma habilidade não acumula) | Engenheiro, Médico, Tanque | Médio |
| **Vida temporária** | Bruto, Jéssica, Tina | Pequeno |
| **Barricada** como entidade | Graça, Tina | Grande |
| Escudo no encaixe secundário + bloqueio | Nery | Pequeno |
| **Caído** pode voltar (Reanimar) | Jéssica | Pequeno |
| **Ácido** do Cuspidor (dano contínuo que ignora armadura) | Médico | Pequeno |
| **Área no chão** com duração | Tina, Zé | Médio |
| **Drone** como entidade no ar (marca, depois mergulha e explode) | Cris | Pequeno (parecido com a torreta) |
| **Segurar**, **isca**, **sangramento**, controle pela metade em chefe, lentidão máxima de 80% | Batedor | Médio |
| Barulho vindo de habilidade | Zé | Pequeno |
| Escolha de alvo por personagem (Kaio: chefe/Blindado; Duda: o mais perto do tanque) | Atirador | Pequeno |
| Força no lugar de Pontaria para arma pesada (Tião) | Atirador | Pequeno |

Tudo continua **determinístico**: chances (bloqueio, interceptar) usam a semente da luta.

## 14. Pendências e perguntas

| Item | Situação |
|---|---|
| Mutações | 🟡 Proposta: **de nascença**. ~5% das cópias nascem "portadoras" com 1 mutação (vantagem + sintoma) que nunca muda |
| Peso no loadout | 🟡 Proposta: Força + mochila = capacidade; acima dela, −cadência e −recarga |
| Escudo | ✅ No lugar da secundária, só com primária de uma mão |

Decidido em 04/12: nomes e profissões ok por enquanto · Dona Cida passa a ★ Vigor (Osvaldo segue Técnica) · raridades temáticas · cão da Iara só como habilidade.

1. Tião com ★ Força: resolvido pela passiva "Aguenta o coice" (escopeta e metralhadora usam Força no lugar de Pontaria). Ok?

## 15. Implementado (04/12/2026)

✅ No motor e no protótipo:
- **Cópias**: raridade (7), 6 atributos sorteados de 0 ao teto, potencial (com faixas Fraco … Perfeito), fórmula de status da seção 4 e Poder da seção 5.
- **Os 15 personagens** com status base, profissão, ★ e pesos das tabelas. Os kits vieram depois (ver "Kits" no fim desta seção).
- **Rádio nos baús** (doc 10): ao vencer, cai Mochila (1/min) e Bolsa tática (1/8 min); na fase 10, Caixa militar e Lançamento aéreo. Por enquanto o baú só abre o rádio; o item do baú vem com os itens como exemplares (próxima etapa).
- **Esquadrão de cópias**: pode repetir personagem, "Montar melhor esquadrão" (5 de maior Poder, tanque na frente e médico fechando a fila), bloquear cópia, ficha com barras de atributo e teto da raridade.
- **Save antigo migra sozinho**: os 5 viram cópias Civil com 50 em tudo, mantendo nível, XP e itens.
- 43 testes passando.

Decisões que tomei e que você pode mudar:
| Ponto | O que fiz | Por quê |
|---|---|---|
| Manuseio | Mexe na cadência, recarga e arremesso pela **metade** do fator (×0,75 a ×1,25), não ×0,5 a ×1,5 | Com o fator cheio, Manuseio 0 atiraria na metade da velocidade e pesaria mais que todo o resto da ficha |
| Pontaria | +0 a +5% de crítico (Pontaria 0 → +0; 100 → +5%) | Seção 4 |
| Raridade na cadência | Não mexe | "Status" = vida, armadura, dano e poder de habilidade |
| Equipe inicial | 5 cópias Civil com **50 em tudo** (potencial 50, o teto do Civil) | Mantém o ritmo das fases calibrado. Um Civil sorteado no rádio tem média 25 e sai mais fraco que os iniciais |
| Botão de teste | Ajustes → "Teste": abre um rádio na hora, de qualquer baú | Para testar cópias sem farmar. Sai na versão real |

Achados:
- **A raridade domina o Poder**: uma Lenda com potencial 41 (686) passa um Civil nível 6 com potencial 50 (565). Bate com a seção 5 (multiplicador ×2,0 contra fator ×0,9), mas o jogador vai ignorar o potencial nas raridades baixas. Ver se está ok.
- **"Montar melhor esquadrão" não olha a composição**: pode montar sem médico, se o médico tiver menos Poder. É a regra do doc 10, mas talvez valha "melhor de cada função".
- **Cadência exata**: o tempo entre tiros agora conta frações de passo. Antes, a empunhadura (−8%) numa submetralhadora virava −33%. As fases ficaram um pouco mais duras (equipado nv 20 não vence mais a fase 10).

### Kits (passiva + 5 habilidades) · implementado em 04/12/2026

✅ No motor e no protótipo:
- **15 kits e 75 habilidades**, com os textos desta página (`packages/sim/src/kits.ts`). Cada cópia equipa **2** das 5 do seu personagem. Na ficha (aba Esquadrão), "Habilidades" mostra a passiva e as 5, com recarga e multiplicador ↑. Tocar numa habilidade não equipada troca pela equipada há mais tempo.
- **Escala ↑**: 0,6 + 0,4 × multiplicador da raridade × fator do atributo ★. Civil ★50 = ×1,0; Elite ★30 = ×1,16; Mito ★100 = ×2,1.
- **Passivas de equipe** (conta uma vez, a melhor cópia): Valdir −10%↑ recarga, Cris +5%↑ cadência, Rato −20%↑ barulho, Tina +15% nos acessórios. **Passivas de ficha**: Tião (espingarda usa Força e ganha +1 chumbo), Iara (besta +20% dano, sem barulho), Jéssica (recarga das habilidades ×0,75), Zé (arremesso ×0,75).
- **Sistemas novos no motor**: bônus com tempo (a mesma chave renova, não acumula), vida temporária, ácido do Cuspidor (40% do dano em 4 s, ignora armadura), cura com o tempo, reanimar, **barricada da Graça** (refeita a cada onda), áreas no chão (pregos, traque, fumaça, festa), drone, isca, segurar, sangramento e marcas. Controle em chefe vale metade, inclusive o empurrão; lentidão no máximo 80%. Habilidades fazem barulho; "Despistar" silencia.
- **Na luta**: o nome da habilidade sobe sobre quem usou; "DE PÉ!" ao reanimar; barricada e faixas no chão desenhadas.
- **70 testes passando**: todas as 75 habilidades disparam numa luta real; barricada; reanimar; determinismo.
- **Relatório por personagem**: `node packages/sim/scripts/kits.ts [fase] [nível|0=auto] [sementes]` (taxa de vitória de cada par de habilidades).

Decisões que tomei e que você pode mudar:
| Ponto | O que fiz | Por quê |
|---|---|---|
| Par inicial | As 2 primeiras do kit, com exceções: Kaio Foco + Ponto fraco; Duda Rajada + Supressão; Osvaldo Analgésico + Estimulante; Valdir Munição perfurante + Carregador cheio; Cris Ritmo + Drone; Iara Tocaia + Matilha; Zé Bomba de luz + Traque | Melhor par no relatório de kits |
| Rojão | Dano 4× (2× na área) | Estava entre as mais fracas |
| Munição incendiária | 30% | Idem |
| Analgésico (Osvaldo) | 4× | Médico sem cura direta caía para 0% de vitória |
| Polivitamínico | 2× | Idem |
| Empurrão | Saiu do Bruto e ficou com a Graça, como nesta página. Em chefe, metade da distância | Segurava o chefe da fase 10 longe para sempre |
| Traços antigos | Recarga da Tina e barulho do Rato viraram passivas de equipe; Duda ganhou −20% de recarga | Seguir os kits desta página |
| Chefe da fase 10 | Força ×0,6 em relação à curva (ver `12`) | Depois dos kits, a fase 10 virou parede de ~22 h |

Achados:
- **Fase 10 com itens Sucata: só tanque com proteção (Nery, Graça) vence o chefe.** O kit do Bruto não tem proteção. Bate com o desenho, mas quem só tem Bruto fica preso até ter item melhor.
- **Médico precisa de cura direta.** Sem ela, o esquadrão cai. Vale revisar os kits de médico que só dão bônus.
- **Mais fracas no relatório**: Munição incendiária, Encurralar, Sem economia e Cobertura. O Rojão já foi reforçado.
- **O Poder não olha o kit**: continua pela função. "Montar melhor esquadrão" não escolhe par de habilidades.
- **Custo**: uma luta passou de 0,6 ms para ~3,6 ms. Com 10 mil jogadores validando 100% das lutas, ~0,45 núcleo. Ainda barato.
