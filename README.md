# Survidle (nome provisório)

Idle RPG de apocalipse zumbi para navegador e celular (retrato). Design: `../survidle-design.md`. Docs de passagem (design, arte, decisões, estado atual): `handoff/`.

## Estrutura

```
packages/
  sim/      motor de combate determinístico (TS puro, zero dependências)
apps/
  client/   jogo (Vite + Svelte 5 + PixiJS 8), layout retrato, PWA
handoff/    docs de design e direção de arte (01–13, decisões, estado atual)
```

## Requisitos

- Node.js >= 24 (roda TypeScript nativamente nos scripts e testes)

## Rodar o jogo

```bash
npm install        # na raiz: Vite, Svelte, PixiJS, tipos
npm run dev        # http://localhost:5173 (e na rede local, para testar no celular)
```

Outros comandos na raiz:

```bash
npm test           # testes do motor
npm run typecheck  # motor + scripts + cliente (svelte-check)
npm run build      # build de produção em apps/client/dist
```

Scripts do motor (em `packages/sim`):

```bash
node scripts/demo.ts      # 10 fases com 2 esquadrões
node scripts/balance.ts   # fronteira por nível (iniciante x equipado)
node scripts/bench.ts     # custo de re-simular lutas no servidor
```

## O que o protótipo tem

- Luta ao vivo a 20 ticks/s, com 3 modos: **Animação** (PixiJS), **Números** (sem desenho) e **Barra** (janela flutuante, Chrome/Edge no computador).
- A luta continua com a aba em segundo plano (alcança o tempo perdido); jogo fechado rende 50% por até 8 h.
- 10 fases do Subúrbio, "avançar sozinho", "caiu? volta uma fase".
- Ouro, XP, subir de nível, treinar com ouro, loot de armas, acessórios, munição e equipamento.
- Editor de loadout completo por sobrevivente e formação (quem fica na frente).
- Save local (localStorage) a cada 10 s. **Ainda sem servidor**: loot e ouro são decididos no aparelho só neste protótipo.
- Arte provisória: corpos desenhados por código + sprites gratuitos de armas (licença a confirmar).

## Regras do motor (`packages/sim`)

- **Determinístico:** mesma semente + mesmo esquadrão + mesmo conteúdo = mesmo resultado e mesmo hash, em qualquer dispositivo.
- **Proibido dentro do motor:** `Math.random`, `Date.now`, floats em cálculo que decide resultado, iterar `Map`/`Set` fora da ordem de inserção.
- **Inteiros e basis points** (10000 = 100%) em todo cálculo.
- **TypeScript só com sintaxe apagável** (`erasableSyntaxOnly`): nada de `enum`, `namespace` ou parameter properties. Use objetos `as const`.
- **Mudou regra de combate ou conteúdo?** Isso muda hashes de lutas. Versione o conteúdo (cliente e servidor precisam rodar a mesma versão).
- Teste de valores dourados do RNG trava a sequência: se falhar, replays e validações antigas quebram.
