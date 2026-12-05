# Survidle (nome provisório) — Documento de design

> Status: rascunho vivo · Início: 04/12/2026
> Referência de mercado: `analise-valor-idle.md`

---

## 0. Decisões tomadas

| # | Decisão | Valor |
|---|---|---|
| D1 | Gênero | Idle RPG / auto-battler, tema apocalipse zumbi |
| D2 | Plataforma | Navegador + celular (mobile-first), PWA → Capacitor depois |
| D3 | Diferencial | Loadout detalhado (armas, acessórios, munição, equipamento) |
| D4 | Modos | PvE, PvP, Guild (Colônia) |
| D5 | Arte | Pixel art, feita em conjunto |
| D6 | Equipe | 1 dev sênior (fullstack) + 1 QA / diretor de arte e design |
| D7 | Stack | TypeScript ponta a ponta (ver seção 3) |
| D8 | Economia inicial | Mercado só com ouro; arquitetura pronta para moeda paga |
| D9 | Monetização | Modelo do Valor Idle como base (VIP, cosméticos, passe, boosts), sem lootbox paga |
| D10 | Nome | Provisório: "Survidle" / "Survivor Idle" |
| D11 | Orientação no celular | **Retrato** (luta numa faixa no topo, menus embaixo, uso com uma mão) |
| D12 | Pixel art | Hi-bit de alta qualidade ("quase não parece pixel art"): personagens ~64 px, chefes 128–192 px, cena 640×360, luz dinâmica. Provisório: pacote `firearmsexample/` |

---

## 1. Batalha em tempo real (o que prende o jogador)

A luta é **ao vivo e contínua** na tela. O ponto é **onde** ela roda:

- **O cliente roda a simulação** de verdade, em tempo real, localmente.
- **O servidor não transmite a luta.** Ele entrega sementes e valida resultados.
- Rede = pacotes pequenos a cada 30–60 s. CPU/GPU = só o que o modo de visualização pedir.

### 1.1 Motor de simulação (`@survidle/sim`)

- TypeScript puro, **sem DOM, sem render**, roda igual no navegador, no Web Worker e no Node.
- **Determinístico:** mesma semente + mesma equipe + mesmo loadout = mesmo resultado, bit a bit.
  - Passo fixo (ex.: 20 ticks/s), sem `Date.now()` nem `Math.random()` dentro do motor.
  - RNG próprio com semente (ex.: xoshiro128**/PCG).
  - Matemática em inteiros/ponto fixo nos cálculos que decidem resultado (evita diferença de float entre dispositivos).
- Saída: **fluxo de eventos** (`spawn`, `shot`, `hit`, `crit`, `kill`, `heal`, `skill`, `drop`, `waveEnd`…).
- Os modos de visualização são **consumidores** desse fluxo.

### 1.2 Modos de visualização

| Modo | O que mostra | Custo |
|---|---|---|
| **Animação** | Cena completa em PixiJS: sprites, tiros, sangue, números de dano | GPU/CPU normal; qualidade automática (alta/média/baixa) |
| **Números (economia)** | Mesma luta ao vivo, só barras de vida, DPS, kills, log compacto em HTML | Quase zero: sem WebGL, atualiza a UI ~4×/s |
| **Barra (flutuante)** | Janelinha fina sempre por cima de outros programas: onda atual, HP do esquadrão, kills/min, alertas | Mínimo; mesma UI do modo números, compacta |

**Modo barra — como fazer:**
- **Desktop (Chrome/Edge):** API **Document Picture-in-Picture** → janela HTML real, sempre por cima, com qualquer conteúdo. É o caminho para "janela flutuante" no navegador.
- **Firefox/Safari:** sem suporte → fallback: aba compacta + notificações.
- **Celular (web):** sistema não deixa página flutuar sobre outros apps → fallback: notificações (horda chegando, baú pronto, energia cheia).
- **Android (app Capacitor, fase posterior):** possível com permissão de sobreposição; avaliar custo/benefício.

### 1.3 Aba em segundo plano e app fechado

Navegadores **desaceleram timers** em aba oculta e celular **suspende** a página. Solução:

1. Simulação roda num **Web Worker** com relógio próprio.
2. Ao voltar (`visibilitychange`), o motor **avança rápido** (simula o tempo perdido sem desenhar), até um limite (ex.: 10 min).
3. Acima do limite, ou com o jogo fechado: **ganho offline por fórmula** no servidor (taxa × tempo, com teto diário; percentual menor que ativo, igual ao conceito de "soneca").
4. Resultado: o jogador sempre vê o progresso coerente, sem o servidor precisar rodar luta 24 h.

### 1.4 Validação no servidor (antitrapaça)

- Servidor emite **lote de sementes** por sessão (ex.: próximas N ondas).
- Cliente simula, envia resultado resumido a cada 30–60 s: `{seed, waveId, outcome, kills, ticks, hash}`.
- Servidor **re-simula** (mesmo pacote `sim`, Node headless):
  - **Sempre:** chefes, avanço de fronteira, torre, masmorras, PvP.
  - **Por amostragem:** ondas comuns de farm + checagem de limites (kills/min possíveis para aquele poder).
- **Drops e moedas são decididos/confirmados pelo servidor**, nunca aceitos do cliente.
- Estimativa de custo: luta de ~30 s simulada headless ≈ poucos ms → 10 mil jogadores ≈ 1–2 núcleos para validação. Escala horizontal com workers.

### 1.5 Eventos ao vivo (Mega-horda / World Boss)

- Servidor simula **uma vez** com todos os participantes.
- Transmite só **semente + lista de participantes + resultado** via WebSocket/CDN.
- Cada cliente **reproduz** a mesma luta localmente (determinismo) → milhares assistindo, tráfego mínimo.

---

## 2. Conceito de jogo

### 2.1 Esquadrão e funções
| Função | Papel |
|---|---|
| Tanque | Brutamontes com escudo, segura a horda |
| Atirador | Dano à distância (DPS) |
| Médico | Cura e escudos |
| Engenheiro | Torretas, armadilhas, buffs |
| Batedor | Controle e debuff (lentidão, marcação, atordoar) |

- Sobreviventes com raridade (7 níveis), **potencial** (0–100) e **traços** (ex.: "Insone", "Mão firme", "Claustrofóbico").

### 2.2 Loadout (diferencial)
- **Armas:** primária, secundária, corpo a corpo, arremessável.
- **Acessórios por arma:** mira, carregador, cano/supressor, coronha, empunhadura.
- **Munição:** perfurante, incendiária, expansiva, subsônica.
- **Equipamento:** capacete, colete, calça, bota, **mochila** (capacidade de loot), **gadget** (rádio, sinalizador, kit médico).
- **Barulho:** arma barulhenta atrai mais zumbis → mais loot, mais risco.
- **Conjuntos** com bônus em 2/4/6 peças (equivalente aos sets do Valor).

### 2.3 Inimigos
Corredor · Blindado · Cuspidor · Explosivo · Horda · Mutantes (chefes). Cada tipo pede contra-build (munição/arma).

### 2.4 Estrutura de modos
| Valor Idle | Survidle |
|---|---|
| Mundos/fases | Zonas da cidade + ciclo dia/noite |
| Masmorras | Incursões (delegacia, hospital, base militar) |
| Torre | Arranha-céu infestado |
| World Boss | Mega-horda / Mutante (horário fixo) |
| Guild | Colônia (muro compartilhado, expedições, horda semanal) |
| PvP | Saque assíncrono ao abrigo de outros jogadores |
| — | **Abrigo** (horta, oficina, enfermaria, rádio) |

---

## 3. Stack

| Camada | Escolha |
|---|---|
| Linguagem | TypeScript (monorepo: `sim`, `client`, `server`, `shared`) |
| Render | PixiJS (WebGL), atlas de sprites, escala inteira (pixel perfect) |
| UI | Svelte (ou Preact) |
| Entrega | PWA; Capacitor para lojas depois |
| API | Node.js + Fastify, stateless, horizontal |
| Banco | PostgreSQL |
| Cache/ranking/pub-sub | Redis |
| Tempo real | WebSocket só para chat/eventos (uWebSockets.js ou Centrifugo) |
| Assets | CDN, WebP/AVIF, meta < 2 MB no carregamento inicial |
| Pagamento (futuro) | Mercado Pago (Pix) via webhook |

---

## 4. Economia pronta para dinheiro real

Mesmo começando só com ouro:

- **Ledger de dupla entrada** para toda moeda (ouro, premium, fragmentos): toda alteração é um lançamento com origem e destino. Saldo = soma dos lançamentos. Auditável e à prova de duplicação.
- `currency` como enum desde o início (`GOLD`, `PREMIUM`, …). Mercado, loja e preços já aceitam qualquer moeda.
- **Feature flags** para moeda premium, loja paga e mercado com premium.
- Operações idempotentes (chave de idempotência por requisição) e transações no PostgreSQL para mercado/troca.
- Webhook de pagamento: crédito só após confirmação no servidor; estorno gera lançamento reverso.
- Sem lootbox paga (validar com advogado antes do lançamento).

---

## 5. Arte (pixel art)

**Direção (alvo final):** pixel art de alta qualidade, "quase não parecendo pixel art" (estilo hi-bit: muitos frames, sombreamento suave, iluminação dinâmica, partículas). Revisa a spec inicial de 32×32.

- **Personagens e zumbis:** ~64 px de altura (tela do sprite 96×96, sobra para arma e efeitos). **Chefes:** 128–192 px.
- **Cena base:** 640×360 px (faixa de luta no retrato), escala inteira, câmera com movimento suave (subpixel) para não "tremer".
- **Armas:** 48–64 px de comprimento no boneco; ícone de inventário separado.
- **Iluminação 2D:** mapas normais nos sprites + luz dinâmica (flash do tiro, fogo do molotov, lanternas à noite) via filtros do PixiJS — é o que tira a cara de "pixel art simples".
- **Pipeline sugerido para equipe pequena:** modelar e animar em 3D (Blender), renderizar em baixa resolução com shader toon e retocar à mão. Gera muitos frames consistentes e permite trocar arma/acessório sem redesenhar o boneco inteiro.
- **Versões em tons de cinza** das armas → pintura em tempo real para cor de raridade e camuflagens (cosmético pago).

**Provisório (protótipo):** pacote gratuito em `firearmsexample/` (armas 32×16, munição/ícones 16×16, flash e animação de disparo). Desenhado em baixa resolução (estilo 16 px): usar escalado ×2 até a arte final.

| Arquivo provisório | Arma no jogo |
|---|---|
| HandGun-Glock | `pistol_9mm` |
| HandGun-Revolver | `revolver_38` |
| SMG-MP5K | `smg_compact` |
| AssaultRifle-AKM / M4Carbine | `rifle_ar` (+1 variante) |
| ShotGun-12GA-870Magnum | `shotgun_pump` |
| ShotGun-DoubleBarreled | nova: escopeta de cano duplo |
| SniperRifle-K98 | `sniper_bolt` |
| Compound-CrossBow | `crossbow` |
| LMG-M249 | nova classe: metralhadora leve |
| SciFi-Rifle | fora do tema (talvez evento) |

> **Licença:** verificar a licença do pacote antes de qualquer uso comercial (origem e termos não estão na pasta).

**Spec inicial (substituída):**
- ~~Personagens 32×32, chefes 64×64, cena 360×200~~
- **Paleta:** fechada, 32 cores, tom apocalipse (oliva, ferrugem, cinza, terra); **vermelho reservado** para sangue, dano e alertas.
- **Layout retrato:** faixa da luta no topo (~40% da altura), HUD de esquadrão logo abaixo, menus e abas embaixo (alcance do polegar).
- **Animações por sobrevivente:** parado, andar, atirar (por tipo de arma), recarregar, habilidade, tomar dano, morrer.
- **Animações por zumbi:** andar, atacar, morrer (+ especial: cuspir, explodir).
- **Armas:** sprite próprio por arma e por acessório visível (mira, supressor, carregador) — loadout aparece no boneco.

---

## 6. Fases

1. **Protótipo:** esquadrão de 5 × ondas, 1 zona (10 fases + chefe), loadout com arma + acessórios + munição, drops, os 3 modos de visualização, ganho offline, login e save na nuvem.
2. **V1 (lançamento):** abrigo, incursões, torre, passe, loja com Pix, login diário.
3. **V2 (social):** chat, Colônia, Mega-horda ao vivo, PvP de saque, mercado.

---

## 7. Status de implementação

### `packages/sim` — motor de combate (feito)
- RNG xoshiro128** com semente, matemática inteira (basis points), hash FNV-1a de todos os eventos.
- Esquadrão de 1–5, formação por ordem (primeiro = linha de frente).
- Loadout: primária, secundária (usada enquanto a primária recarrega), corpo a corpo (quando o zumbi chega perto, poupa munição), arremessável (granada, molotov, bomba de luz — mira no maior grupo), munição, 6 peças de equipamento.
- 8 acessórios em 5 encaixes (mira, carregador, cano, coronha, empunhadura), validados por arma.
- 5 munições: comum, perfurante, incendiária (queima), expansiva, subsônica.
- Habilidades por função: Tanque (empurrão + atordoar), Atirador (3 críticos garantidos), Médico (cura o mais ferido), Engenheiro (torreta), Batedor (marca: +25% dano e lentidão).
- Zumbis: Andarilho, Corredor, Blindado, Cuspidor (à distância), Inchado (explode; se morrer antes, explode na horda), Brutamontes (mini chefe), Matriarca (chefe da fase 10).
- **Barulho:** cada tiro soma barulho; ao passar do limite atrai zumbi extra (com teto por fase).
- Zona 1 "Subúrbio" com 10 fases e curva de dificuldade.
- 19 testes (determinismo, render == validação, avanço rápido, loadout, RNG).

**Benchmark:** 0,58 ms por luta de ~58 s → simula ~100.000× mais rápido que tempo real. 10 mil jogadores ativos ≈ 173 lutas/s ≈ **0,1 núcleo** para validar 100%.

**Balanceamento atual (1ª passada):**
| Nível | Iniciante | Equipado |
|---|---|---|
| 1 | fase 5 | fase 8 |
| 5 | fase 6 | fase 9 |
| 10 | fase 7 | fase 10 |
| 20 | fase 8 | fase 10 |

### `apps/client` — protótipo jogável (feito, só local)
- Vite + Svelte 5 + PixiJS 8, layout retrato (máx. 520 px), navegação embaixo: Batalha · Esquadrão · Mochila · Ajustes.
- 3 modos de ver a luta: Animação, Números e Barra (Document Picture-in-Picture).
- Luta roda em `setInterval` (não para quando o canvas some) e alcança o tempo perdido em aba de fundo; lacuna > 10 min vira ganho offline.
- Progressão local: ouro, XP, treino com ouro, loot por fase, fronteira, avançar sozinho, voltar uma fase ao perder.
- Ritmo simulado (sem trocar loadout): fases 1–6 em ~5 min, fase 8 em ~1 h, fase 9 em ~3 h.
- **Falta para produção:** servidor (sementes, validação, loot e ouro decididos no servidor), contas, arte final.

---

## 8. Em aberto

- Nome definitivo (checar domínio `.com.br` e marca no INPI).
- Rewarded ads ("rádio de emergência") entra ou não.
- Lista inicial de armas, acessórios e zumbis.
