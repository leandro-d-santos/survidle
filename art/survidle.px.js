// survidle: arte inicial (fatia vertical) em pxl.
// Estilo-alvo: hi-bit, luz baixa de entardecer, paleta dessaturada de apocalipse,
// vermelho reservado para sangue/dano. Luz sempre de cima-esquerda.
//
// Build:  node ../.claude/skills/pxl-pixel-art/bin/pxl.js build survidle.px.js --scale 4
// Ao vivo: node ../.claude/skills/pxl-pixel-art/bin/pxl.js serve survidle.px.js
//
// Quadros de personagem: 96x96 (94 + 1px de contorno seletivo em cada lado).
// Pontos de referência (coordenadas no quadro final 96x96) estão em ANCHORS, no fim do arquivo.

// ------------------------------------------------------------------ paleta
pal({ k: "#141118" })                         // contorno / sombra mais funda
shades("1234", "#c58c64")                     // pele
shades("567", "#4a3628")                      // cabelo
shades("abcd", "#6e7148")                     // oliva (calça, lona)
shades("efgh", "#7d5c40")                     // couro / terra
shades("ijlm", "#6e7682")                     // aço
shades("nopq", "#9c5434")                     // ferrugem
shades("uvwx", "#2e3b58")                     // azul noturno
shades("ABC", "#4f6b8a")                      // função: tanque
shades("DEF", "#8a5a3a")                      // função: atirador
shades("GHI", "#cfcfc4")                      // função: médico
shades("JKL", "#c7a03a")                      // função: engenheiro
shades("MNO", "#55704a")                      // função: batedor
shades("PQRS", "#7f8c6a")                     // pele de zumbi
shades("WXY", "#a3242c")                      // sangue (reservado)
pal({ y: "#ffe39a", z: "#ff9a3c" })           // luz quente (janelas, flash, fogo)

const SK = "1234", HR = "567", OL = "abcd", LE = "efgh", ST = "ijlm", RU = "nopq", ZS = "PQRS"

// ------------------------------------------------------------------ armas
// Fuzil de assalto, apontando para a direita. Pega em (12,8), guarda-mão em (28,7), cano em (47,4).
sprite("_rifle_ar", { w: 48, h: 12 },
  rect(0, 3, 11, 5, ST[0]), rect(0, 2, 2, 7, "k"), hline(2, 3, 9, ST[1]),           // coronha
  rect(11, 2, 16, 5, ST[1]), hline(11, 2, 16, ST[2]), px(19, 4, "k"),               // receptor
  rect(13, 0, 7, 2, ST[0]), hline(14, 0, 5, ST[1]),                                 // alça/mira
  rect(27, 3, 11, 4, ST[0]), hline(27, 3, 11, ST[1]), px(30, 5, "k"), px(33, 5, "k"), // guarda-mão
  rect(38, 4, 8, 2, ST[1]), hline(38, 4, 8, ST[2]), rect(45, 3, 3, 4, ST[0]),       // cano + boca
  vline(36, 0, 3, ST[0]),                                                           // massa de mira
  poly([16, 7, 21, 7, 22, 12, 17, 12], ST[0]), vline(17, 7, 4, ST[1]),              // carregador
  poly([12, 7, 15, 7, 14, 11, 11, 11], LE[0]))                                     // empunhadura

// ------------------------------------------------------------------ sobreviventes
const ROLES = {
  bruto: { r: "ABC", w: 2, head: "helmet" },
  kaio: { r: "DEF", w: 0, head: "cap" },
  cida: { r: "GHI", w: 0, head: "bun", coat: true },
  tina: { r: "JKL", w: 0, head: "goggles" },
  rato: { r: "MNO", w: -1, head: "hood" },
}

function head(c, R, b) {
  const y = 31 + b
  c.rect(45, 36 + b, 5, 4, SK[0])                        // pescoço
  c.ellipse(48, y, 6, 7, SK[1])
  c.ellipse(46, y - 2, 3, 3, SK[2])                      // lado iluminado
  c.rect(51, y + 3, 4, 2, SK[0])                         // queixo/mandíbula em sombra
  c.px(55, y, SK[1]); c.px(55, y + 1, SK[1])             // nariz
  c.px(52, y - 1, "k")                                   // olho
  c.hline(51, y - 3, 3, HR[0])                           // sobrancelha
  c.rect(44, y, 2, 3, SK[0])                             // orelha

  const r = R.r
  switch (R.head) {
    case "helmet":
      c.clip([38, 20 + b, 20, 10], () => c.ellipse(47, y - 3, 9, 6, OL[1]))
      c.ellipse(45, y - 7, 4, 2, OL[2])
      c.hline(38, y - 2, 19, OL[0])
      c.hline(42, y + 5, 9, "k")                         // jugular
      break
    case "cap":
      c.ellipse(47, y - 5, 7, 3, r[1]); c.ellipse(45, y - 6, 3, 1, r[2])
      c.rect(40, y - 4, 15, 2, r[1])
      c.rect(54, y - 3, 5, 1, r[0])                      // aba
      c.rect(41, y - 2, 3, 4, HR[0])                     // cabelo na nuca
      break
    case "bun":
      c.ellipse(46, y - 4, 7, 4, ST[3]); c.ellipse(44, y - 5, 3, 2, ST[2])
      c.rect(41, y - 3, 4, 6, ST[2])
      c.circ(40, y - 5, 2, ST[2])                        // coque
      break
    case "goggles":
      c.ellipse(46, y - 4, 7, 4, HR[1]); c.ellipse(44, y - 5, 3, 2, HR[2])
      c.rect(41, y - 3, 4, 7, HR[1])
      c.hline(41, y - 3, 14, "k")                        // tira
      c.rect(50, y - 5, 5, 3, ST[0]); c.rect(51, y - 4, 3, 1, "z")  // óculos de solda na testa
      break
    case "hood":
      c.poly([39, y - 3, 44, y - 8, 52, y - 8, 55, y - 4, 52, y - 4, 48, y + 2, 47, y + 8, 39, y + 8], r[0])
      c.poly([42, y - 4, 45, y - 7, 51, y - 7, 49, y - 4], r[1])
      c.rect(49, y + 2, 7, 3, r[1]); c.hline(49, y + 2, 7, r[2])   // bandana
      break
  }
}

function survivor(c, R, b) {
  const r = R.r, W = R.w
  const x0 = 39 - W, x1 = 56 + W

  // braço de trás (lado longe, mais escuro), atrás do tronco
  c.line(47, 45 + b, 56, 55 + b, r[0], 4)

  // perna de trás
  c.poly([40, 62, 47, 62, 46, 85, 40, 85], OL[0])
  c.rect(38, 84, 9, 6, LE[0])

  // perna da frente
  c.poly([46, 62, 55, 62, 55, 73, 54, 85, 47, 85], OL[1])
  c.vline(47, 63, 21, OL[2])
  c.rect(49, 72, 4, 2, OL[2])
  c.poly([46, 84, 55, 84, 59, 87, 59, 90, 46, 90], LE[1])
  c.hline(47, 84, 8, LE[2])
  c.hline(46, 89, 13, LE[0])

  // tronco
  c.poly([x0 + 2, 40 + b, x1 - 2, 40 + b, x1, 44 + b, x1, 62, x0, 62, x0, 44 + b], r[1])
  c.rect(x0, 44 + b, 3, 16 - b, r[2])
  c.hline(x0 + 2, 40 + b, 6, r[2])
  c.rect(x1 - 3, 44 + b, 3, 16 - b, r[0])
  if (R.coat) {                                          // jaleco até o joelho
    c.poly([x0, 58, x1, 58, x1 + 1, 76, x0 - 1, 76], r[1])
    c.rect(x0 - 1, 58, 3, 18, r[2]); c.rect(x1 - 2, 58, 3, 18, r[0])
    c.vline(51, 50 + b, 26 - b, r[0])                    // abertura
    c.rect(42, 47 + b, 5, 5, r[2]); c.rect(44, 47 + b, 1, 5, "M"); c.rect(42, 49 + b, 5, 1, "M") // cruz (verde: vermelho é reservado)
  } else {
    c.rect(x0, 59, x1 - x0, 3, LE[0]); c.rect(47, 59, 3, 3, ST[2])   // cinto + fivela
  }
  if (R.head === "helmet") {                             // colete com placa
    c.rect(x0 + 1, 45 + b, x1 - x0 - 2, 13, OL[1]); c.hline(x0 + 1, 45 + b, x1 - x0 - 2, OL[2])
    c.rect(x1 - 4, 45 + b, 3, 13, OL[0]); c.rect(42, 50 + b, 4, 3, OL[0]); c.rect(48, 50 + b, 4, 3, OL[0])
  }

  head(c, R, b)

  // arma + mãos
  c.stamp("_rifle_ar", 40, 43 + b)
  c.rect(67, 49 + b, 4, 4, SK[1]); c.px(67, 49 + b, SK[2])               // mão de trás no guarda-mão
  c.line(44, 45 + b, 46, 55 + b, r[1], 5)                                  // braço da frente
  c.line(46, 55 + b, 51, 54 + b, r[1], 4)
  c.vline(42, 44 + b, 8, r[2])
  c.rect(51, 51 + b, 4, 4, SK[1]); c.px(51, 51 + b, SK[2])                // mão no gatilho
}

const BREATH = [0, 0, 1, 1]
for (const id in ROLES) {
  anim(id + "_idle", { w: 94, h: 94, frames: 4, fps: 6, selout: "k" },
    (c) => survivor(c, ROLES[id], BREATH[c.frame]))
}

// ------------------------------------------------------------------ zumbi: andarilho
function walker(c, f) {
  const p = (f / 4) * Math.PI * 2, s = Math.sin(p), b = f % 2
  const hip = [46, 61 + b]
  // perna de trás
  const kb = [44 - Math.round(s * 3), 74], fb = [44 - Math.round(s * 6), 86]
  c.line(hip[0], hip[1], kb[0], kb[1], OL[0], 5); c.line(kb[0], kb[1], fb[0], fb[1], OL[0], 4)
  c.rect(fb[0] - 3, 86, 8, 4, LE[0])
  // perna da frente
  const kf = [48 + Math.round(s * 3), 74], ff = [48 + Math.round(s * 6), 86]
  c.line(hip[0] + 2, hip[1], kf[0], kf[1], OL[1], 5); c.line(kf[0], kf[1], ff[0], ff[1], OL[1], 4)
  c.rect(ff[0] - 3, 86, 8, 4, LE[1])
  // braço de trás, esticado à frente
  c.line(52, 45 + b, 66, 52 + b, ZS[0], 4); c.rect(66, 51 + b, 4, 3, ZS[0])
  // tronco curvado para a frente, camisa rasgada
  c.poly([40, 46 + b, 52, 40 + b, 58, 44 + b, 56, 62 + b, 41, 63 + b], RU[1])
  c.poly([40, 46 + b, 46, 43 + b, 45, 62 + b, 41, 63 + b], RU[2])
  c.poly([52, 44 + b, 58, 44 + b, 56, 62 + b, 51, 62 + b], RU[0])
  c.poly([47, 55 + b, 52, 54 + b, 50, 60 + b], ZS[1])                    // rasgo mostrando pele
  c.rect(43, 50 + b, 3, 4, "W"); c.px(44, 54 + b, "W")                   // mancha de sangue
  // cabeça projetada e baixa
  c.rect(54, 39 + b, 5, 5, ZS[0])
  c.ellipse(59, 36 + b, 6, 6, ZS[1]); c.ellipse(57, 34 + b, 3, 3, ZS[2])
  c.rect(61, 40 + b, 4, 3, ZS[0]); c.hline(62, 41 + b, 3, "k")           // boca aberta
  c.px(62, 35 + b, "y")                                                  // olho baço
  c.rect(53, 30 + b, 5, 3, HR[0])                                        // cabelo ralo
  // braço da frente
  c.line(51, 46 + b, 68, 55 + b, ZS[1], 4); c.hline(52, 45 + b, 8, ZS[2])
  c.rect(68, 53 + b, 5, 3, ZS[1])
}
anim("walker_walk", { w: 94, h: 94, frames: 4, fps: 8, selout: "k", flip: "x" }, (c) => walker(c, c.frame))

// ------------------------------------------------------------------ folhas
sheet("survivors", ["*_idle"], { pad: 2 })
sheet("zombies", ["walker_*"], { pad: 2 })

// ------------------------------------------------------------------ pontos de referência
// (quadro final 96x96; origem = centro dos pés no chão)
const ANCHORS = {
  survivor: { origin: [49, 90], hand: [53, 54], muzzle: [88, 48], top: [49, 21] },
  walker: { origin: [47, 90], top: [37, 29] },
}
