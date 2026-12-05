# 06 · Interface e experiência (UI/UX)

## Princípios

- **Retrato, uma mão.** Ações principais na metade de baixo da tela (zona do polegar).
- **A luta sempre visível** no topo, em qualquer aba.
- Alvos de toque com **44 px ou mais**.
- Informação em camadas: o essencial na tela, detalhes ao tocar.
- Funciona igual no computador (coluna central de até 520 px).

## Layout atual do protótipo

```
┌─────────────────────────────────┐
│ SURVIDLE   💰 1.250 ⚡ 860 🚩 6/10 │  ← cabeçalho fixo
├─────────────────────────────────┤
│                                 │
│      CENA DA LUTA (16:9)        │  ← Animação ou Números
│  [Subúrbio·Fase 6] [☠ 23] [⏱ 41s]│     (selos por cima da cena)
│                                 │
├─────────────────────────────────┤
│ [🎬 Animação][📊 Números][📌 Barra]│  ← modos de ver a luta
├─────────────────────────────────┤
│ [Bruto][Kaio][Cida][Tina][Rato] │  ← vida + munição de cada um
├─────────────────────────────────┤
│                                 │
│     CONTEÚDO DA ABA (rola)      │
│                                 │
├─────────────────────────────────┤
│ ⚔Batalha ☰Esquadrão 🎒Mochila ⚙Ajustes │  ← navegação fixa embaixo
└─────────────────────────────────┘
```

## Telas existentes

| Aba | Conteúdo |
|---|---|
| **Batalha** | Grade das 10 fases (cadeado nas bloqueadas, caveira na do chefe), "avançar sozinho", "ir para a fronteira", "reiniciar luta", inimigos da fase atual, como funciona |
| **Esquadrão** | Formação (subir/descer), ficha do sobrevivente (nível, XP, treinar com ouro, atributos, poder), arma primária e secundária com encaixes de acessório, munição, corpo a corpo, arremessável, 6 encaixes de equipamento, atributos calculados da arma |
| **Mochila** | Itens achados por categoria (X de Y encontrados), atributos em verde (bom) e vermelho (ruim) |
| **Ajustes** | Estatísticas, explicação dos modos, salvar, apagar progresso (com confirmação) |

### Elementos por cima

- **Cartão de resultado** (3,5 s sobre a cena): vitória/derrota, ouro, item achado, nova fase liberada, quem subiu de nível.
- **Janela "Enquanto você esteve fora"**: minutos fora e ouro ganho.
- **Barra de erro** (ex.: acessório que não encaixa).

## Os 3 modos de ver a luta

| Modo | O que mostra | Para quê |
|---|---|---|
| 🎬 **Animação** | Cena completa | Jogar olhando |
| 📊 **Números** | Mesma luta, sem desenho: fase, tempo, abates, zumbis na tela, DPS, atraídos, medidor de barulho, vida do chefe, registro de eventos | Economizar bateria; deixar rodando |
| 📌 **Barra** | Janela fina **sempre por cima de outros programas**: fase, abates, ouro, vida dos 5, DPS / vida do chefe | Jogar "de canto de olho" no PC enquanto trabalha/estuda |

> A barra usa um recurso do navegador que só existe no **Chrome e Edge do computador**. No celular não é possível (o sistema não deixa página flutuar sobre apps); lá a alternativa será notificação.

**Para a arte:** o modo Números e a Barra não têm cena — a identidade vem de **ícones, tipografia e cores**. Vale desenhar uma versão "compacta" da identidade.

## HUD da luta (hoje)

- Cards dos 5 sobreviventes: nome, função, vida (verde → laranja abaixo de 35%), munição "12/15" ou "recarr.", "caído".
- Na cena: barra de vida sobre cada sobrevivente e zumbi ferido; barra grande do chefe no topo; números de dano flutuando; nome da habilidade quando usada.

## Telas futuras (para planejar o visual)

- **Abrigo** (construções que rendem recursos parado)
- **Mapa da cidade** (zonas)
- **Loja** (VIP, cosméticos, pacotes — sem sorteio)
- **Passe de temporada** (trilha grátis e paga)
- **Login diário**, **Correio**, **Ranking**, **Perfil** (retrato, moldura, título)
- **Colônia** (guild), **PvP de saque**, **Mercado**
- **Tutorial guiado** por um personagem em cada aba (o Valor Idle faz isso bem)

## Pontos de atenção que já notamos

- A aba Esquadrão está densa (muitos seletores). Precisa de um desenho melhor: talvez **arrastar e soltar** itens no boneco, com o boneco mostrando o loadout.
- Falta **comparar** item novo com o equipado (setas verde/vermelha).
- Falta feedback forte quando um **item novo** cai (hoje é só texto no cartão).
- Falta **tutorial**.
