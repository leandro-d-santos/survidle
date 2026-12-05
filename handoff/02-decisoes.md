# 02 · Decisões tomadas

Legenda: ✅ fechada · 🟡 provisória (pode mudar) · ❓ aberta

## Produto

| # | Decisão | Status | Por quê |
|---|---|---|---|
| D1 | Gênero: idle RPG / auto-battler, tema **apocalipse zumbi** | ✅ | Espaço pouco explorado em idle de navegador no Brasil; combina com loadout de armas |
| D2 | Plataforma: navegador + celular (PWA), apps nas lojas depois | ✅ | Um código só para tudo |
| D3 | Diferencial: **loadout detalhado** | ✅ | Pilar do jogo |
| D4 | Modos: PvE, PvP e Guild (chamada de "Colônia") | ✅ | PvE primeiro; PvP e Colônia nas fases seguintes |
| D5 | Objetivo: produto comercial do time | ✅ | — |
| D6 | Equipe: 1 dev + 1 QA/diretor de arte e design | ✅ | — |
| D10 | Nome: "Survidle" / "Survivor Idle" | 🟡 | Falta checar domínio `.com.br` e marca no INPI |

## Visual

| # | Decisão | Status | Por quê |
|---|---|---|---|
| D11 | Celular em **retrato** | ✅ | Uma mão, combina com idle; luta numa faixa no topo, menus embaixo |
| D12 | **Pixel art de alta qualidade** ("quase não parece pixel art", estilo hi-bit) | ✅ | Pedido do time; substituiu a spec inicial de 32×32 |
| D12a | Personagens ~64 px de altura, chefes 128–192 px, cena 640×360 | 🟡 | Proposta técnica; a direção de arte pode ajustar |
| D12b | Iluminação dinâmica (flash de tiro, fogo, lanterna) | 🟡 | É o que tira a cara de "pixel art simples" |
| D12c | Arte provisória: pacote gratuito de armas (`arte-provisoria/`) | 🟡 | **Licença não confirmada** — não pode ir para o produto final sem checar |

## Jogo / mecânicas

| # | Decisão | Status |
|---|---|---|
| M1 | Esquadrão de até 5, formação por ordem (o primeiro segura a frente) | ✅ |
| M2 | 5 funções: Tanque, Atirador, Médico, Engenheiro, Batedor | ✅ |
| M3 | Loadout: primária, secundária, corpo a corpo, arremessável, munição, 6 peças de equipamento | ✅ |
| M4 | Acessórios por encaixe (mira, carregador, cano, coronha, empunhadura), cada arma tem seus encaixes | ✅ |
| M5 | **Barulho**: tiro faz barulho, barulho atrai zumbis extras (mais loot, mais risco) | ✅ |
| M6 | Zona = 10 fases, mini chefe por fase, chefe na fase 10 | ✅ |
| M7 | Perdeu → volta uma fase para treinar; venceu → avança sozinho (opcional) | ✅ |
| M8 | Jogo fechado rende **50% por até 8 h**; aba em segundo plano rende 100% | ✅ |
| M9 | Números do balanceamento | 🟡 1ª passada, tudo ajustável |
| M11 | Personagens: 5 funções × 3 personagens; cada **cópia** tem raridade, 6 atributos e potencial sorteados, que nunca mudam (`09`) | ✅ 04/12 |
| M12 | Esquadrão livre, até 5, pode repetir personagem; a mesma habilidade de duas cópias não acumula (`09`) | ✅ 04/12 |
| M13 | Cada personagem: 1 passiva fixa + 5 habilidades, o jogador equipa 2 (`09`) | ✅ 04/12 |
| M14 | Raridades temáticas: personagem Civil…Mito, item Sucata…Protótipo, mesmas 7 cores (`09`, `11`) | ✅ 04/12 |
| M15 | Personagem vem do baú, como **rádio** que chama o sobrevivente (`10`) | ✅ 04/12 |
| M16 | Item = base + raridade + nível + linhas extras sorteadas; Protótipo com linha única fixa por base; 6% por nível (`11`) | ✅ 04/12 |
| M17 | Sem "+1 a +10": melhorar = **modificação** (gambiarra) no corpo a corpo e no escudo (`11`) | ✅ 04/12 |
| M18 | **Peso** no lançamento: tira velocidade; o esquadrão anda no ritmo do mais lento (`11`) | ✅ 04/12 |
| M19 | **Deslocamento com ondas**: a fase vira uma rua com várias ondas; o esquadrão caminha, para e luta. Substitui o "esquadrão parado" | ✅ 04/12 (implementado) |
| M21 | Fase = rua com 5 ondas (4 + chefe), 5 moldes de onda, cada fase é um lugar do bairro; caído fica caído até o fim da fase; 25% dos atraídos vêm **pela retaguarda**; noite depois (`12`) | ✅ 04/12 |
| M22 | Jogo **infinito desde o começo**, sem campanha nem história: 20 mapas × 10 fases que se repetem em **dificuldades de Dia (5) e de Noite (5 + infinitas)**, como as do Valor; mapa dá **bônus** (nunca penalidade, teto 15%, nada imune); loadout salvo por bônus com troca automática; variantes; humor permitido; ranking semanal + geral; beta com mapas 1–3 (`13`) | ✅ 04/12 · mapas 1–3 implementados 05/12 (sem ranking) |
| M23 | Noite: 6 ondas por fase **e** força maior; avançar sozinho atravessa as dificuldades | ✅ 04/12 · implementado 05/12 |
| M24 | **O jogo não pode ser fácil**: a parede segura o jogador e valoriza o drop raro (por isso as chances dos baús são baixas). Balancear por "fica preso o bastante para querer o próximo baú", nunca tirando progresso | ✅ 04/12 |
| M20 | Transferência de XP ("Passar o bastão"), baús com abrir 1/10 e "abrir todos" só no VIP (`10`) | 🟡 teto do diamante em aberto · abrir 1/10 implementado 05/12 |
| M25 | Venda em lote ("vender Sucata livres") **grátis no protótipo**, marcada "VIP no lançamento"; decidir antes de lançar (`10`, `11`) | 🟡 05/12 |
| M26 | "Abrir todos" os baús de um tipo (só resumo, sem animação) **grátis no protótipo** para o QA testar, marcado como "🔧 Todos" (VIP no lançamento); decidir junto com M20 e M25 antes de lançar (`10`) | 🟡 05/12 |
| M10 | Raridades de itens, calibres, novas armas (metralhadora leve, cano duplo) | ❓ ver `08` |

## Visualização da luta

| # | Decisão | Status |
|---|---|---|
| V1 | Luta **ao vivo** na tela (como no Valor Idle) | ✅ |
| V2 | 3 modos: **Animação** (cena completa), **Números** (mesma luta, sem desenho, economiza bateria), **Barra** (janela fina flutuante sobre outros programas) | ✅ |
| V3 | Barra flutuante só no Chrome/Edge do computador; no celular, notificações | ✅ (limitação técnica dos navegadores) |

## Economia e monetização

| # | Decisão | Status |
|---|---|---|
| E1 | **Sem caixa de recompensa paga** (baús só jogando) | ✅ (validar com advogado antes de lançar) |
| E2 | Modelo base: VIP barato, cosméticos, passe de temporada, boosts | 🟡 |
| E3 | Mercado entre jogadores **só com ouro** no começo; sistema já preparado para moeda paga | ✅ |
| E4 | Anúncio recompensado ("rádio de emergência") | ❓ |

## Técnica (resumo para contexto)

| # | Decisão | Status |
|---|---|---|
| T1 | TypeScript em tudo (cliente e servidor compartilham o motor de combate) | ✅ |
| T2 | Motor **determinístico**: mesma semente = mesma luta → o servidor confere lutas sem precisar transmitir nada | ✅ |
| T3 | Render: PixiJS (WebGL) · Interface: Svelte · Build: Vite | ✅ |
| T4 | Servidor (futuro): Node + PostgreSQL + Redis; aguenta 10 mil+ jogadores (validar todas as lutas custa ~0,1 núcleo de CPU) | ✅ |
| T5 | Pagamentos (futuro): Mercado Pago (Pix/cartão) | 🟡 |

## O que isso significa para a arte

- Tudo que for desenhado precisa funcionar **pequeno, em celular em retrato**.
- O **loadout precisa aparecer no boneco**: trocar a arma ou colocar um supressor deve ser visível.
- Os 3 modos de visualização mudam o que aparece: no modo Números não há cena, então ícones e UI carregam a identidade.
