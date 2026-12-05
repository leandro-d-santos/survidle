# 05 · Direção de arte — briefing

## Alvo visual

**Pixel art de alta qualidade, "quase não parecendo pixel art"** (estilo hi-bit): muitos quadros de animação, sombreamento suave, iluminação dinâmica, partículas, câmera com movimento suave. A leitura no celular precisa ser imediata.

Palavras-chave para a busca de referências: *hi-bit pixel art*, *pixel art com iluminação dinâmica*, *pixel art com mapa normal*, *apocalipse urbano*, *sobrevivência*.

> Referências servem para estudar técnica e clima. **Nada de copiar** personagens, cenários ou identidade de jogos existentes.

## Restrições técnicas

| Item | Proposta atual | Observação |
|---|---|---|
| Resolução lógica da cena | **640 × 360** (16:9) | Cena fica numa faixa no topo da tela em retrato |
| Escala | Sempre inteira (×1, ×2, ×3) na renderização, filtro "nearest" (sem borrar) | |
| Sobrevivente / zumbi comum | **~64 px de altura** (quadro do sprite 96×96 para caber arma e efeitos) | |
| Chefes | **128–192 px** | Matriarca é a maior |
| Arma na mão | 48–64 px de comprimento | Precisa mostrar acessórios (mira, supressor, carregador) |
| Ícone de item (inventário) | 32×32 ou 48×48 | Separado do sprite na mão |
| Formato | PNG com transparência; animações em **tira horizontal** (quadros do mesmo tamanho lado a lado) | Dev converte para atlas |
| Velocidade de animação | 8–12 quadros por segundo (andar/parado), mais rápido para tiro | Sugestão |

### ⚠️ Tamanho real na tela do celular

A faixa da luta ocupa a largura do celular. Num celular comum (~390 px de largura em CSS), **a cena de 640 px aparece reduzida para ~0,6×**: um personagem de 64 px aparece com **~39 px** na tela. Em telas de alta densidade os detalhes continuam nítidos, mas a **silhueta precisa ser legível pequena**:

- Contorno/silhueta forte, cores de função bem distintas.
- Arma e acessório com contraste do corpo.
- Teste os desenhos reduzidos a 40% antes de detalhar.

(Se preferir personagens maiores, dá para reduzir a cena para 480×270 ou mostrar menos campo — decisão sua com o dev; ver `08`.)

### Pontos de referência que o código usa

Para encaixar a arte sem retrabalho, cada sprite precisa de:

| Ponto | Onde |
|---|---|
| **Origem** | centro dos pés, no chão |
| **Mão** (sobrevivente) | onde a arma é segurada |
| **Boca do cano** (cada arma) | de onde sai o flash e o rastro do tiro |
| **Topo** | para posicionar barra de vida, marca e números de dano |

Basta indicar as coordenadas (em px, a partir do canto superior esquerdo do quadro) numa planilha ou num arquivo de texto ao lado do PNG.

## Paleta e luz

- Paleta fechada (sugestão: ~32 cores), tons de **apocalipse**: oliva, ferrugem, cinza, terra, azul noturno.
- **Vermelho reservado** para sangue, dano e alertas (o jogador precisa ler perigo na hora).
- Cada **função** tem uma cor de identidade (hoje no protótipo):

| Função | Cor atual (provisória) |
|---|---|
| Tanque | azul aço `#4f6b8a` |
| Atirador | marrom `#8a5a3a` |
| Médico | branco sujo `#d8d8d0` |
| Engenheiro | amarelo `#c7a03a` |
| Batedor | verde mato `#55704a` |

- Cores dos **números de dano** hoje: branco (normal), amarelo (crítico), laranja (fogo), azul claro (torreta), vermelho (dano no esquadrão), verde (cura).
- Luz dinâmica planejada: flash de tiro, fogo do molotov, explosões, lanternas/postes à noite. Se for usar **mapa normal** nos sprites, combine com o dev antes de produzir em massa.

## Lista de arte (por prioridade)

### P0 — substituir o provisório do protótipo

**Sobreviventes (5): Bruto, Kaio, Dona Cida, Tina Solda, Rato**

| Animação | Observação |
|---|---|
| Parado (respirando) | loop |
| Atirar | por **tipo de pegada**: pistola (uma mão), fuzil/submetralhadora, escopeta (bomba), rifle de ferrolho (ferrolho), besta |
| Recarregar | idem por tipo |
| Corpo a corpo | golpe |
| Arremessar | granada/molotov/bomba de luz |
| Habilidade | Empurrão (Tanque), Foco (Atirador), Cura (Médico), Montar torreta (Engenheiro), Marcar (Batedor) |
| Tomar dano | 2–3 quadros |
| Cair | queda + caído |

**Zumbis (7): Andarilho, Corredor, Blindado, Cuspidor, Inchado, Brutamontes, Matriarca**

| Animação | Observação |
|---|---|
| Andar | Corredor bem diferente (corre) |
| Atacar | Cuspidor: cuspir (projétil) |
| Morrer | 2 variações para não repetir |
| Tomar dano | piscar/recuo |
| Especial | Inchado: inflar + explodir; Brutamontes e Matriarca: entrada de chefe |
| Atordoado / Queimando / Marcado | pode ser efeito sobreposto |

**Armas (7) na mão + ícone:** Pistola 9mm, Revólver .38, Submetralhadora, Fuzil de assalto, Escopeta de bomba, Rifle de ferrolho, Besta.

**Efeitos:** flash do cano (por arma), rastro de tiro, virote da besta, cápsulas caindo, sangue/impacto, explosão, fogo no chão (molotov), clarão (bomba de luz), cuspe ácido, torreta do Engenheiro (montar + atirar), marca do Batedor, atordoado.

**Cenário Subúrbio:** fundo em **3–4 camadas** (céu, prédios distantes, casas próximas, rua), barricada da linha do esquadrão. Versões **dia** e **noite**.

**Interface:** ícones de ouro, poder, fronteira, as 4 abas (Batalha, Esquadrão, Mochila, Ajustes) e os 3 modos (Animação, Números, Barra).

**Ícones de itens (27):** 8 acessórios, 5 munições, 3 corpo a corpo, 3 arremessáveis, 9 equipamentos (lista completa em `04-mecanicas.md`).

### P1 — logo depois

- **Acessórios visíveis na arma** (mira red dot, luneta, supressor, compensador, carregador estendido, coronha, empunhadura) — essencial para o pilar "loadout aparece".
- **Retratos** dos 5 sobreviventes (cards, perfil).
- **Molduras de raridade** (quando as raridades entrarem).
- **Logo** do jogo + ícone de app (PWA: 192×192 e 512×512).

### P2 — futuro

- Novas zonas (hospital, shopping, porto, base militar), novos zumbis e chefes.
- Abrigo (construções), mapa da cidade.
- Cosméticos: **camuflagens de arma** (por isso as versões em tons de cinza das armas são úteis: o jogo pode pintar em tempo real), roupas de sobrevivente, molduras, emotes.

## Pipeline sugerido (opcional)

Para uma equipe pequena produzir muitos quadros consistentes: **modelar e animar em 3D (Blender), renderizar em baixa resolução com shader de desenho (toon) e retocar à mão**. Vantagem: trocar arma/acessório sem redesenhar o personagem inteiro. É só uma sugestão — a decisão é sua.

## Arte provisória (o que está no protótipo)

Pasta `arte-provisoria/`:

- `pacote-armas-original/` — pacote gratuito encontrado na internet: 10 armas (32×16 px), animação de disparo, flash do cano, ícones de munição por calibre, versões em tons de cinza.
- `prancha-armas-ampliada-5x.png` — tudo ampliado para visualizar.

| Arquivo do pacote | Arma no jogo |
|---|---|
| HandGun-Glock | Pistola 9mm |
| HandGun-Revolver | Revólver .38 |
| SMG-MP5K | Submetralhadora |
| AssaultRifle-M4Carbine (e AKM) | Fuzil de assalto |
| ShotGun-12GA-870Magnum | Escopeta de bomba |
| SniperRifle-K98 | Rifle de ferrolho |
| Compound-CrossBow | Besta |
| ShotGun-DoubleBarreled | (futura) escopeta de cano duplo |
| LMG-M249 | (futura) metralhadora leve |
| SciFi-Rifle | fora do tema |

> ⚠️ **Licença não confirmada.** Origem e termos do pacote não vieram junto. Serve só para protótipo; **não pode ir para a versão comercial** sem confirmar a licença. O estilo dele (16 px) também é bem mais simples que o alvo.
