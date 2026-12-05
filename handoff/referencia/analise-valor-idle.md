# Análise — VALOR IDLE (valoridle.com.br)

> Data da análise: 04/12/2026 · Versão observada: **Beta 0.9.0**
> Método: navegação somente leitura numa conta logada (conta nova, Mundo 1). Nada comprado, nenhum baú aberto, nenhuma configuração alterada.

---

## 1. Visão geral

- **Gênero:** RPG idle (auto-battler) em pixel art, 100% navegador (desktop e celular).
- **Origem:** brasileiro, todo em PT-BR.
- **Loop:** equipe de até 5 heróis luta sozinha nos mundos → ganha EXP, ouro, fragmentos e baús → equipa/refina itens → avança fases e modos extras.
- **Público:** ~327–336 jogadores online no momento da análise; conta analisada era a #4725 no ranking (base > 4,7 mil contas).
- **Tecnologia observada:**
  - Canvas para a cena de luta + UI em HTML.
  - ~17 MB de JavaScript inline (página pesada; a aba crashou uma vez ao executar script).
  - Login com reCAPTCHA Enterprise.
  - Save automático a cada 30 s (local + nuvem), "código do save" para levar a outro lugar.
  - Pagamentos via Mercado Pago (Pix ou cartão).
- **Modos de exibição:** normal, **Modo economia** (luta roda sem desenhar a tela, só relatório leve), **Modo barra** (janelinha fina sempre por cima de outros programas), **Tela cheia**, **Modo soneca**.
- **Moedas:** ouro (jogo), diamantes 💎 (pagos), fragmentos de refino, Fragmentos da Hidra, Fragmentos do Infinito.

---

## 2. Navegação (abas principais)

Jogar · Heróis · Inventário · Baús · Masmorras · Forja · PvP · World Boss · Torre · Loja do Abismo · Guild · Mercado · Passe · Loja

Barra superior: jogadores online · Ranking · Login do mês · Novidades e ofertas · Correio · Ajustes · fragmentos · diamantes · ouro · perfil (menu) · Indique um amigo · Modo soneca · tema claro/escuro.

Cada aba abre com um **guia/tutorial** apresentado por um herói (ex.: "Loja · Seraphine", 1/4 passos).

---

## 3. Campanha (aba Jogar)

- **10 fases por mundo**, mini chefe no fim de cada fase, **chefe do mundo na fase 10**.
- Cada fase mostra **poder recomendado** (ex.: M1 F1 = 697, F10 = 1,91K).
- "Caiu? Treina na anterior": se a equipe perde, volta para a fase anterior.
- Opção **Avançar sozinho** e botão **Ir para a fronteira**.
- **20 mundos por dificuldade.** Ex.: Mundo 1 "Vila Miragem", chefe "Escorpião de Ferro".
- **Dificuldades:**
  - Reino Valor: Normal → Difícil → Pesadelo → Tormenta → Inferno
  - Reino Invertido: Eclipse → Abismo → Ruína / Caos / Vazio (em breve)
  - Cada uma libera ao concluir o Mundo 20 da anterior.
- Chefe: 1ª vitória garante baú Dourado ou Vermelho; depois só se o chefe estiver "à sua altura".
- HUD: DPS da equipe, EXP/min, relatório da fase (dano, cura, escudo, quem mais tankou).
- Botões **Montar melhor equipe** (1 tanque, 2 DPS, curandeiro, amplificador) e **Equipar melhores itens**.

---

## 4. Heróis

- **12 heróis:** Isa, Mirelle, Raga, Rey, Aeron, Brax, Kael, Thorum, Elyon, Seraphine, Corrupt, Karen.
- **5 funções:** Tanque, DPS, Curandeiro, Amplificador, Supressor.
- **7 raridades:** Comum, Incomum, Raro, Épico, Lendário, Mítico, Supremo.
- **Potencial (0–100):** mede o quanto os atributos de nascença estão perto do máximo da raridade (Fraco / Bom / Ótimo / Excelente / Fenomenal). Dois heróis iguais podem ter potenciais bem diferentes.
- **Atributos:** Ataque, Defesa, Vel. de Ataque, Vel. de Movimento, Crítico, Suporte.
- **Habilidades:** 5 por herói, o jogador escolhe 2 (com recarga). Ex.: Raga — Espada Sagrada, Velocidade Sagrada, Corte Divino, Lâmina Certeira, Rajada de Luz.
- **Skins:** cada herói tem várias (ex.: Original 1/3).
- **Equipes salvas:** 2 de graça (+2 pagas).
- **Ações no herói:** Detalhes, Comparar, Bloquear, Receber EXP, Anunciar no chat, Vender, Remover da equipe.
- **Reserva:** filtros por função/raridade, ordenação (poder, raridade, nível, potencial, novos), seleção múltipla, **Reciclar duplicatas até X** e **Vender toda a reserva até X**.
- Limite inicial: **200 vagas de heróis**.

---

## 5. Inventário e itens

- **6 slots por herói:**
  - Arma, Peitoral, Calça, Bota → atributos
  - Capacete → melhora habilidades (poder, recarga, golpes/alvos extras, duração de efeitos)
  - Acessório (anel) → efeito estratégico (cura, escudo, roubo de vida, dano em chefe, redução de dano, esquiva, cura ao eliminar, dano crítico, EXP/ouro da equipe, vel. de movimento, devolver dano)
- Pontos dos itens somam ao atributo base e crescem com o nível do herói.
- Filtros: situação (livres, equipados, bloqueados, novos), atributo, raridade mínima, ordenação "Melhor p/ Tanque/DPS/...".
- **Venda automática de drops** por raridade e por tipo de peça (inclusive heróis).
- **Consumíveis** (boosts etc.) ficam numa aba separada / "Bolsa".
- Limite inicial: **200 espaços de itens**.

---

## 6. Baús

Cada baú dá 1 item ou herói. **2% de chance de CRÍTICO** (dá 2). Sem VIP, "Abrir 10" abre um depois do outro; "Abrir todos" é VIP.

| Baú | Como ganha | Limite | Chances |
|---|---|---|---|
| Branco | Eliminar monstro comum | 1 a cada 1 min | Comum 80% · Incomum 15% · Raro 4% · Épico 0,8% · Lendário 0,2% |
| Azul | Eliminar mini boss | 1 a cada 8 min | Comum 20% · Incomum 30% · Raro 40% · Épico 8% · Lendário 1,5% · Mítico 0,5% |
| Dourado | Chefe de mundo (50% na 1ª vitória; 70% nas repetições se à sua altura) | 1 a cada 15 min | Raro 29,5% · Épico 40% · Lendário 25% · Mítico 5% · Supremo 0,5% |
| Vermelho | Chefe de mundo (50% na 1ª; 10% nas repetições) | 1 a cada 2 h | Épico 50% · Lendário 40% · Mítico 9% · Supremo 1% |

> A loja **não vende baús nem sorteios por diamantes**. O jogo cita a lei brasileira sobre caixas de recompensa pagas em jogos acessíveis a menores.

---

## 7. Forja

Subabas: **Refino · Extrair · Combinar · Conjuntos · Registro**

- **Refino:** custa fragmentos + ouro (ex.: item Raro +1 = 10 fragmentos + 1K ouro). Até +3 nunca falha. No **+6** o item ganha uma linha extra aleatória (atributo ou efeito). Fragmentos caem dos chefes de mundo.
- **Extrair:** destrói item refinado e devolve metade dos fragmentos e ouro gastos (contando falhas).
- **Combinar:** 4 itens (ou heróis) da mesma raridade → 1 de raridade acima, com chance:
  - Comum→Incomum 25% · Incomum→Raro 15% · Raro→Épico 10% · Épico→Lendário 6% · Lendário→Mítico 4% · Mítico→Supremo 2%
  - Falha: volta 1 item da raridade original (ex.: "75%: volta 1 Comum").
  - Feito no servidor, resultado "certificado". Peças antigas sem certificado entram só até Épico (120/dia).
  - "Combinar todos" é VIP.
- **Conjuntos (8 famílias, 6 peças cada, bônus em 2/4/6 peças):**
  - O bônus usa a **média das raridades** (valores base para Lendário; Comum 40%, Incomum 50%, Raro 62%, Épico 78%, Mítico 115%, Supremo 135%).

| Conjunto | Foco | Efeito especial (6/6) |
|---|---|---|
| Rúnico | Magos/habilidades | +32% poder, -15% recarga, +1 golpe extra, Eco Rúnico (4ª habilidade se repete) |
| Bastião | Tanques | +60 Defesa, -10% dano, devolve 25%, escudo abaixo de 30% vida |
| Andarilho | Agilidade/esquiva | +14% esquiva, Contra-ataque (crítico após esquivar) |
| Alado | Crítico/fogo | +24 Crítico, +18% dano crítico, críticos queimam |
| Sagrado | Suporte/cura | +45 Suporte, curas/escudos +22%, Bênção (cura periódica), atordoar |
| Sombrio | Assassinos | +18 Vel. Ataque, +15% dano crítico, Execução (+40% em alvo <30% vida) |
| Hidra | Chefes (World Boss) | Três Cabeças: todo 3º acerto ataca mais 2 vezes |
| Infinito | Torre do Infinito | Ascensão: +3% dano a cada 10 s vivo (até 10x) |

---

## 8. Modos extras

### Masmorras
- 6 masmorras × 10 níveis, cada uma com chefe próprio e focada em **um tipo de peça**:
  - Arsenal Subterrâneo (Rei das Mil Lâminas) → Arma
  - Forja das Couraças (Forjador Neon) → Peitoral
  - Trilha dos Andarilhos (Errante da Nevasca) → Bota
  - Tecelagem Antiga (Tecelã das Marés) → Calça
  - Salão dos Elmos (Guardião dos Elmos) → Capacete
  - Cripta dos Anéis (Lich dos Anéis) → Acessório
- Nível 1 grátis; depois **2 entradas/dia**. Entrada só é gasta ao derrotar o chefe final. Limite de 2 min por tentativa.

### PvP (Arena)
- Elos (começa em Ferro; 200 pontos → Bronze), Ranking, Histórico, Treino.
- Equipe de **Ataque** e de **Defesa** separadas.
- **5 entradas/dia** (VIP +1). Entrada extra: **2 💎** (até 5 extras/dia).
- Rivais próximos dos seus pontos; trocar rivais (VIP +2 trocas).

### World Boss — Hidra das Ruínas
- **Todo dia às 21h** (inscrição 20h30–21h, luta 21h–21h05, horário de Brasília).
- Cada jogador manda **1 herói**; todos lutam juntos por 4 min e assistem à mesma luta.
- Prêmios via Correio: 5 Fragmentos da Hidra por participar; top 100/10/1 em cada categoria (Dano, Cura, Escudo, Tanque, Apoio) +10/+20/+30; chance de peça do Conjunto Hidra (conta com 2+ dias).

### Torre do Infinito
- Só chefes, cada andar mais forte. Derrubar em **90 s** para subir.
- **5 entradas/dia** (VIP +1). Libera na fase 101 da campanha.
- Guardiões a cada 10 andares com modificadores (ex.: "Fúria: +30% dano").
- Prêmios por andar: Fragmentos do Infinito, ouro, fragmentos de refino. A cada 5: Baú Azul · 10: Dourado · 20: Vermelho.
- **Renda da Torre** passiva: 1 + 1 a cada 10 andares do recorde (até 21).
- Títulos: Escalador (10), Guardião da Torre (50), Além das Nuvens (100), Infinito (200).
- **Build da Torre:** itens e habilidades que valem só na Torre.
- Ranking: topo no andar 18 no momento.

### Loja do Abismo
- **Fragmentos da Hidra:** Baú da Hidra (5, até 3/dia), Baú Vermelho (30), Dourado (15), Azul (4), boosts 1 h (3, até 2/dia cada), título Caçador de Hidras (150), moldura e skin (em breve).
- Conjunto Hidra: atributos 20% acima das peças de baú da mesma raridade; só cai da Hidra.
- **Fragmentos do Infinito:** loja da Torre.
- Fragmentos não podem ser vendidos no Mercado.

### Guild
- Criar guild: **10 💎**. Ou pedir para entrar.
- Boss semanal, expedições (2 simultâneas por padrão), ranking por Poder / Nível / Dano no boss da semana.
- Guilds de até 50 membros, nível até ~18. Líder do ranking: 81,2B de dano semanal.
- Estandarte, emblema e panos personalizáveis (premium pagos).

### Mercado
- **Compra na hora** ou **Leilão** (23 h), em **ouro ou diamante**.
- Vende heróis, itens e fragmentos (pacote de 1K fragmentos = 50 💎 → 20 fragmentos por diamante).
- Filtros: raridade, moeda, tipo, tipo de item, função, atributo (inclusive efeitos de capacete/acessório), potencial, nível do herói.
- Abas: Mercado, Anunciar, Meus anúncios, Meus lances, Histórico.
- **Conta nova:** Mercado, trocas e presentes liberam 24 h após criar a conta.
- 5 anúncios simultâneos (VIP: 10; até 20 com compras). VIP: taxa de 7%.
- Exemplos observados: heróis Míticos/Lendários de potencial alto por 3–6 💎; itens Lendários por 250K–445K de ouro.

### Passe de temporada
- Temporada 1 — "Noite dos Vampiros", ~20 dias restantes; 40 níveis (1K pontos/nível).
- Níveis liberam com o tempo da temporada (no dia: até o 35).
- **Trilha grátis e paga.** Paga = **25 💎**: +1 nível na compra, moldura vampírica no 20, skin "Isa Lua Sangrenta" no 40, mais diamantes, boosts, fragmentos. Sem baús/sorteio.
- **Pular nível:** +1 = 2 💎 · +5 = 8 💎 · +10 = 15 💎.
- Missões:
  - Diárias (+150): 1.500 monstros, 25 mini chefes, 30 fases, 60 min nos mundos.
  - Semanais (+1K): 40 fragmentos, 250 fases, 12.000 monstros, 15 refinos, 20 chefes, 5 masmorras.
  - Da temporada (+2K): 60K monstros, 1.000 fases, 80 chefes, 500 baús, 20 masmorras, 60 refinos, 30 fases novas, 2 baús vermelhos, 60 diárias, 2.400 min.

---

## 9. Engajamento e retenção

- **Login do mês (30 dias, não precisa ser seguido):**
  - D1 5 Baús Brancos · D2 50K ouro · D3 2 Azuis · D4 100 fragmentos · D5 Boost EXP 2 h · D6 3 Azuis · D7 1 Dourado · D8 100K ouro · D9 Transf. EXP 20% · **D10 Herói Épico sorteado** · D11 10 Brancos · D12 150 frag. · D13 Boost ouro 2 h · D14 1 Dourado · D15 200K ouro · D16 5 Azuis · D17 Boost frag. 2 h · D18 200 frag. · D19 2 Dourados · **D20 2 itens Lendários sorteados (principal)** · D21 300K ouro · D22 5 Azuis · D23 Boost EXP 3 h · D24 250 frag. · D25 2 Dourados · D26 Transf. EXP 20% · D27 Boost ouro 3 h · D28 1 Vermelho · D29 400K ouro · **D30 1 Vermelho + 300 frag. (final)**
- **Novidades e ofertas (pop-up ao entrar, 3 slides):** "Compre no beta e ganhe +20%", Pacote Lua Sangrenta (contador regressivo), "Siga no Instagram e ganhe 10 Baús Azuis".
- **Correio:** presentes, prêmios de códigos, avisos (cartas valem 30 dias). Campo para resgatar código.
- **Indique um amigo:** link com código; ganha **10% de todos os diamantes** que o indicado comprar, para sempre (contas novas de até 7 dias, não vale mesma rede).
- **Soneca / offline:** jogo fechado ou em soneca rende 50% por até 8 h/dia (VIP: 80% por 12 h). Aberto: 100%.
- **Comunidade:** Instagram, Discord (anúncios, códigos, bugs/ideias). Botão "Reportar bug".
- **Recompensas sociais:** chat com canais Global, Troca, Venda, Guild, Amigos; emotes; lista de amigos.

---

## 10. Perfil, ranking e ajustes

- **Perfil:** nick, título, retrato (herói), moldura (Padrão, VIP Salão de Ouro, Vampírica, Lua Sangrenta, Alpha, …), fronteira atual, contagem de heróis/itens Supremo e Mítico. "Moldura de raridade".
- **Ranking:** Fronteira · Poder da equipe · Heróis · PvP (atualiza a cada 5 min). Topo: Abismo Mundo 20, poder na casa de dezenas de bilhões.
- **Ajustes:**
  - Áudio por canal (geral, música, habilidades, baús) e som de habilidade por herói.
  - Vídeo: qualidade automática/alta/média/baixa, números de dano, tremor, animações reduzidas, FPS, avisos de Supremo, modo economia.
  - Conta e save (salvar agora, código do save, guias e tutorial).
  - Venda automática de drops por tipo e raridade.
  - Estatísticas: monstros, mini chefes, chefes, baús, críticos, tempo de luta, gráfico de tempo ativo/soneca/fora por dia.
  - **Apagar e recomeçar** (zera tudo exceto diamantes, VIP, compras e cosméticos; 1 vez a cada 7 dias).

---

## 11. Monetização (parte paga)

### Diamantes (1 💎 = R$ 1)

| Pacote | Preço | Bônus | Bônus efetivo |
|---|---|---|---|
| 10 💎 | R$ 10 | — | 0% |
| 55 💎 | R$ 50 | +5 | 10% |
| 115 💎 | R$ 100 | +15 | 15% |
| 250 💎 | R$ 200 | +50 | 25% |
| 550 💎 | R$ 400 | +150 | 37,5% |

- Beta: +20% em diamantes no lançamento oficial para quem comprar agora.
- "Diamantes não viram dinheiro de volta." Compras estornadas são revertidas.

### Assinatura / recorrentes
- **VIP** — 7 dias 3 💎 · 15 dias 6 💎 · 30 dias 10 💎 (acumula até 90 dias):
  - +25% EXP (soma com boost)
  - Soneca 80% e 12 h/dia
  - 10 anúncios no Mercado, taxa de 7%
  - Abrir 10 de uma vez / abrir todos os baús; combinar todos
  - Moldura VIP e nick dourado
  - +1 entrada PvP (e Torre), +2 trocas de rivais
- **Pacto de Valor** — R$ 19,90 / 30 dias (em breve): 10 💎 na hora + 2 h/dia de boosts de EXP, ouro e fragmentos; acumula offline; não renova sozinho (até 60 dias).

### Pacotes de início (1x por conta)
| Pacote | Preço | Conteúdo |
|---|---|---|
| Iniciante | 10 💎 (vale 27) | VIP 7 d, 5 h de cada boost, +50 itens |
| Iniciante Plus | 50 💎 (vale 80) | VIP 15 d, 10 h boosts, +50 heróis, +50 itens, estandartes premium, 1 transf. 20% |
| Iniciante Extremo | 100 💎 (vale 197) | VIP 30 d, 24 h boosts, +100 heróis, +100 itens, estandartes, 1 transf. 50% + 2 de 20% |

### Progressão / conveniência
- Boosts +25% (EXP, fragmentos, ouro): 1 💎/h cada · kit 1 h 2 💎 · kit 3 h 5 💎 (até 24 h guardadas).
- +50 espaços de itens 10 💎 · +50 vagas de heróis 10 💎 · +2 equipes salvas 5 💎 · +1 vaga de expedição 10 💎 · +1 vaga no Mercado (7 dias) 5 💎.
- Troca de nick 5 💎 (1x/mês).
- Transferência de EXP: 10% (200K ouro, 5/dia), 20% (400K, 3/dia), 30% (800K, 2/dia), **50% (50 💎, sem limite)**. Herói de origem é consumido.
- Passe pago 25 💎; pular nível 2/8/15 💎.
- Entrada extra de PvP 2 💎.
- Criar guild 10 💎.

### Cosméticos
- **Coleção Lua Sangrenta** (tempo limitado): 3 skins + moldura premium + título "Vida Eterna" — 50 💎.
- **Coleção Herói do Espaço:** 12 skins a 5 💎 cada, ou pacote 12 skins + moldura + título por 48 💎 (separado 70).
- **Molduras:** 5 💎 cada (Bosque, Tempestade, Pirata, Doceria, Neon Arcade, Ossos e Velas, Escamas de Dragão, Natal) ou as 8 por 30 💎.
- **Emotes:** 4 grátis; pacote de 8 animados 5 💎.
- **Cor do nick:** 8 cores a 3 💎 (todas 15); 7 efeitos animados a 10 💎 (todos 45).
- **Estandartes de guild:** emblemas premium 5 💎; animados 15 💎 cada ou os 6 por 70 💎.
- **Ofertas do dia:** 4 itens com 25–40% de desconto, iguais para todos, 1 de cada por conta.

---

## 12. Avaliação

### Pontos fortes
- Monetização **transparente**: sem lootbox paga, chances de baú publicadas, "compra direta, nada sorteado".
- VIP barato (R$ 10/mês) e com valor claro.
- Muito conteúdo diário e semanal: campanha, masmorras, torre, world boss com horário fixo (evento social), PvP, passe, login.
- Profundidade de build: funções, potencial, 2 de 5 habilidades, conjuntos com efeitos especiais, refino +6 com linha extra.
- Qualidade de vida forte: montar melhor equipe, equipar melhores itens, venda automática, modo economia/barra, save na nuvem, tutoriais por aba.
- Ganchos de crescimento: indicação com 10% vitalício, Instagram por baús, Discord com códigos.

### Pontos de atenção
- **Pay-to-win indireto via Mercado:** heróis e itens raros vendidos por diamantes entre jogadores → dinheiro real compra poder. A regra "sem sorteio pago" é contornada pela economia de jogadores.
- Aceleradores pagos: boosts, pular níveis do passe, transferência de EXP 50%, entradas extras.
- Página muito pesada (~17 MB JS inline); pode pesar em máquinas fracas.
- Botão destrutivo "Apagar e recomeçar" visível em Ajustes.
- Ainda beta: Pacto, itens da Loja do Abismo e 3 dificuldades "em breve".

### Não observado
- Mercado bloqueado (conta < 24 h).
- Guild por dentro (boss, expedições) — conta sem guild.
- Fluxo de pagamento (não iniciado).
