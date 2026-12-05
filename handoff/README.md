# Survidle — pacote de passagem para direção de arte e design

> Atualizado em 05/12/2026 · Nome do jogo ainda provisório ("Survidle" / "Survivor Idle")

## Em uma frase

**Idle RPG de apocalipse zumbi para celular e navegador**: um esquadrão de 5 sobreviventes luta sozinho, ao vivo, contra hordas; o jogador monta o **loadout** (armas, acessórios, munição, equipamento) e vê o resultado acontecer na tela.

## Quem é quem

| Pessoa | Papel |
|---|---|
| Dev (sênior) | Código: motor de combate, cliente, servidor |
| Você | QA + direção de arte + design (visual, mecânicas, sensação do jogo) |

## Como ler esta pasta

| Arquivo | O que tem | Ler primeiro? |
|---|---|---|
| `01-visao-do-jogo.md` | Conceito, pilares, público, o que nos diferencia | ✅ |
| `02-decisoes.md` | Tudo que já foi decidido (e o que está aberto) | ✅ |
| `03-estado-atual.md` | O que já existe e funciona, como rodar o protótipo | ✅ |
| `04-mecanicas.md` | Todas as regras e números do combate e da progressão | Design |
| `05-direcao-de-arte.md` | Briefing de arte: estilo, tamanhos, lista de sprites e animações | Arte |
| `06-ui-ux.md` | Telas, layout retrato, HUD, modos de visualização | Arte + design |
| `07-roadmap-e-monetizacao.md` | Fases do projeto, modos futuros, como o jogo ganha dinheiro | Contexto |
| `08-perguntas-em-aberto.md` | O que precisamos que **você** decida ou proponha | ✅ |
| `09-personagens.md` | Proposta: glossário das camadas, raridade, potencial, os 15 sobreviventes e suas habilidades | Design |
| `10-baus-e-conveniencias.md` | Proposta: baús (com rádio que chama personagem), transferência de XP, ações em massa, VIP | Design |
| `11-itens.md` | Proposta: estrutura do item, procedência, linhas extras, conjuntos, peso | Design |
| `12-fases-e-ondas.md` | Proposta: fase como rua com 5 ondas, caminhada, moldes de onda, as 10 ruas da Zona 1 | Design |
| `13-zumbis-e-zonas.md` | Proposta: 20 mapas com bônus, 19 zumbis, chefes, variantes, loadout por bônus, ciclos infinitos | Design |
| `referencia/analise-valor-idle.md` | Análise completa do jogo que serviu de referência de mercado | Contexto |
| `referencia/documento-de-design-vivo.md` | Documento de design original (vai sendo atualizado) | Opcional |
| `arte-provisoria/` | Sprites gratuitos de armas usados no protótipo + prancha ampliada | Arte |

## Status em 30 segundos

- ✅ **Motor de combate** pronto e testado (determinístico, leve: 0,6 ms por luta inteira).
- ✅ **Protótipo jogável** no navegador: luta ao vivo, 3 mapas × 10 fases em dificuldades de Dia e Noite sem fim, bônus de mapa, variantes, 15 personagens com kit, itens com raridade, conjuntos e modificações, bolsa de baús, loadouts com troca automática, 3 modos de ver a luta.
- ⏳ **Arte**: tudo provisório (corpos desenhados por código + pacote gratuito de armas). **É aqui que você entra.**
- ⏳ **Servidor/contas**: ainda não existe; progresso fica no navegador.

## O que esperamos de você agora

1. Ler `01`, `02`, `03` e `08`.
2. Rodar o protótipo (instruções em `03-estado-atual.md`) e anotar o que sente: ritmo, clareza, o que é chato, o que é legal.
3. Propor a **direção de arte**: referências visuais, paleta, um sobrevivente e um zumbi de teste no tamanho final (ver `05`).
4. Responder/propor o que está em `08-perguntas-em-aberto.md`.

> Regra importante: o jogo é **inspirado no gênero** (idle RPG tipo Valor Idle), mas **não copia** nome, personagens, arte ou identidade de nenhum jogo existente.
