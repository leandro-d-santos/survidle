// survidle: cenário "Vila abandonada" no estilo de idle RPG hi-bit (referência de técnica: ValorIdle).
//
// Técnica copiada da referência (não o conteúdo):
//  - contorno marrom-escuro de 1px em TUDO (pedras, janelas, folhas, objetos): leitura nítida;
//  - palco em faixa 640x200, prédios grandes ocupando a altura;
//  - paleta clara, quente e saturada; luz de dia vinda de cima-esquerda;
//  - pedras irregulares de canto arredondado (luz no topo, sombra embaixo), chão de pedra em perspectiva;
//  - folhagem farta com flores; muito objeto de cena.
// Tema: apocalipse "aconchegante": tábuas pregadas, barricada, ruína, ferrugem, mato tomando conta.
//
// Build:   node ../.claude/skills/pxl-pixel-art/bin/pxl.js build cenario.px.js --scale 3
// Camadas: out/scenes/vila/<camada>.png

// ------------------------------------------------------------------ paleta
const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZghijklmnopqrstuvwxyz!$%&*+-/:;<=>?@^~|ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿαβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΞΠΣΦΨΩ"
let used = 0
const ramp = (base, n = 5, o) => { const k = POOL.slice(used, used + n); used += n; shades(k, base, o); return k }
const col = (hex) => { const k = POOL[used++]; pal({ [k]: hex }); return k }
const hand = (hexes) => { const k = hexes.map(col).join(""); ramps(k); return k }
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const lerpHex = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("")
const gradient = (stops, n) => Array.from({ length: n }, (_, i) => {
  const t = (i / (n - 1)) * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(t)); return lerpHex(stops[k], stops[k + 1], t - k)
})

const OL = col("#4a2c22")                              // contorno marrom-escuro (o "segredo" do estilo)
const SKY = hand(gradient(["#5aa6e6", "#86c0ee", "#bfe0f6", "#e6f3f8"], 22))
const CL = hand(["#9cc6e6", "#c4def2", "#e6f2fa", "#ffffff"])  // nuvem
const S = ramp("#d8b07c", 5, { spread: 0.5 })        // pedra arenito
const P = ramp("#ecd3a4", 5, { spread: 0.42 })       // reboco
const T = ramp("#c9693f", 5)                         // telha / terracota
const W = ramp("#9b6236", 5)                         // madeira
const B = ramp("#3b7f9c", 5)                         // persiana azul-petróleo
const GL = ramp("#3d6684", 4)                        // vidro / interior
const F = ramp("#4f9b3c", 5)                         // folhagem
const FLW = [col("#f6cf4e"), col("#ffe98a"), col("#ee8fb0")]  // flores
const G = ramp("#c9a171", 5, { spread: 0.48 })       // pedra do chão
const R = ramp("#a0552f", 4)                         // ferrugem
const M = ramp("#7f8c92", 4)                         // ferro / zinco
const H = ramp("#dcc9a8", 4, { spread: 0.22, sat: 0.6 })   // prédios ao fundo (névoa)
const HO = col("#b79f86")                             // contorno da névoa (mais claro)
const O = ramp("#e48a3a", 4)                          // laranja (toldo)
const SB = ramp("#c2ab78", 4)                         // saco de areia
const FI = [col("#fff4c4"), col("#ffcf55"), col("#ff8f33")]   // fogo
const SUNK = col("#fffdf2")
const FLAGS = [col("#e0a23a"), col("#3fa39a"), col("#c86d9a"), col("#5f86c9")]

// ------------------------------------------------------------------ primitivas com contorno
// retângulo com contorno + luz em cima/esquerda + sombra embaixo/direita
function panel(c, x, y, w, h, r5, o = {}) {
  c.rect(x, y, w, h, OL)
  if (w < 3 || h < 3) return
  c.rect(x + 1, y + 1, w - 2, h - 2, r5[2])
  c.hline(x + 1, y + 1, w - 2, r5[3]); c.vline(x + 1, y + 2, h - 3, r5[3])
  c.hline(x + 2, y + h - 2, w - 3, r5[1]); c.vline(x + w - 2, y + 2, h - 3, r5[1])
  if (o.hi) c.hline(x + 1, y + 1, Math.max(1, w - 4), r5[4])
}
// pedra irregular de canto arredondado; o vão entre pedras é o contorno
function stone(c, x, y, w, h, r5, r) {
  if (w < 3 || h < 3) return
  const base = r() < 0.35 ? r5[2] : r5[3]
  c.rect(x + 1, y, w - 2, h, base); c.rect(x, y + 1, w, h - 2, base)
  c.hline(x + 1, y, w - 2, up(r5, base)); c.vline(x, y + 1, Math.max(1, h - 3), up(r5, base))
  c.hline(x + 2, y + h - 1, w - 3, r5[1]); c.vline(x + w - 1, y + 2, Math.max(1, h - 3), r5[1])
  if (r() < 0.3) c.px(x + 2 + Math.floor(r() * Math.max(1, w - 5)), y + 2 + Math.floor(r() * Math.max(1, h - 4)), r5[1])
  if (r() < 0.12 && w > 8) c.line(x + 2, y + 1, x + 5, y + h - 2, r5[1])      // trinca
}
const up = (r5, k) => r5[Math.min(r5.length - 1, r5.indexOf(k) + 1)]
function stoneWall(c, x, y, w, h, r5, seed, o = {}) {
  const r = c.rng(seed)
  c.clip([x, y, w, h], () => {
    c.rect(x, y, w, h, OL)
    for (let yy = y; yy < y + h;) {
      const rh = (o.rowH ?? 9) + Math.floor(r() * (o.rowVar ?? 4))
      for (let xx = x - Math.floor(r() * 12); xx < x + w;) {
        const sw = (o.minW ?? 12) + Math.floor(r() * (o.varW ?? 12))
        stone(c, xx + 1, yy + 1, sw - 1, rh - 1, r5, r)
        xx += sw
      }
      yy += rh
    }
  })
}
// folhagem farta: tufos com contorno, luz em cima, flores nos tufos iluminados
function leaves(c, pts, r, flowers = 0.25) {
  for (const [x, y, rad] of pts) c.circ(x, y, rad + 1, OL)
  for (const [x, y, rad] of pts) c.circ(x, y, rad, F[1])
  for (const [x, y, rad] of pts) c.circ(x - 1, y - 1, Math.max(1, rad - 1), F[2])
  for (const [x, y, rad] of pts) if (rad > 2) c.circ(x - 1, y - 2, Math.max(1, rad - 2), F[3])
  for (const [x, y, rad] of pts) if (rad > 3) c.px(x - 2, y - 3, F[4])
  for (const [x, y, rad] of pts) if (r() < flowers) { c.px(x + Math.round((r() - 0.5) * rad), y - Math.round(r() * rad), FLW[r() < 0.8 ? 0 : 2]); }
}
// cortina de trepadeira pendurada de uma borda
function curtain(c, x0, y0, w, maxLen, r, flowers = 0.3) {
  const pts = []
  for (let x = x0; x < x0 + w; x += 3) {
    const len = Math.floor(maxLen * (0.3 + r() * 0.7) * Math.sin(Math.PI * (x - x0 + 2) / (w + 4)) + 4)
    for (let y = y0; y < y0 + len; y += 3) pts.push([x + Math.round((r() - 0.5) * 2), y, 2 + Math.floor(r() * 2)])
  }
  leaves(c, pts, r, flowers)
}
function bush(c, cx, by, w, h, r) {
  const pts = []
  for (let i = 0; i < w * h / 18; i++) {
    const t = r(), x = Math.round(cx - w / 2 + r() * w), y = Math.round(by - r() * h * Math.sin(Math.PI * (x - cx + w / 2) / w))
    pts.push([x, y, 2 + Math.floor(r() * 3)])
  }
  pts.sort((a, b) => a[1] - b[1])
  leaves(c, pts, r, 0.35)
}

// janela em arco com persianas; tipo: aberta | fechada | tabuas | quebrada
function archWindow(c, x, y, w, h, kind, r) {
  const cx = x + w / 2, rr = Math.floor(w / 2)
  // moldura de pedra
  c.circ(Math.floor(cx), y + rr, rr + 2, OL); c.rect(x - 2, y + rr, w + 4, h - rr + 2, OL)
  c.circ(Math.floor(cx), y + rr, rr + 1, S[3]); c.rect(x - 1, y + rr, w + 2, h - rr + 1, S[3])
  c.circ(Math.floor(cx), y + rr, rr, OL); c.rect(x, y + rr, w, h - rr, OL)
  // interior
  c.circ(Math.floor(cx), y + rr, rr - 1, GL[1]); c.rect(x + 1, y + rr, w - 2, h - rr - 1, GL[1])
  c.rect(x + 1, y + rr, w - 2, 2, GL[0])
  if (kind === "tabuas") {
    for (let yy = y + 3; yy < y + h - 2; yy += 5) panel(c, x - 2, yy, w + 4, 5, W)
    c.px(x, y + 5, M[0]); c.px(x + w - 1, y + 10, M[0])
  } else {
    c.vline(Math.floor(cx), y + 1, h - 2, OL); c.hline(x + 1, y + rr + 3, w - 2, OL)        // caixilho
    c.line(x + 2, y + h - 3, x + w - 4, y + rr, GL[3]); c.px(x + 2, y + rr + 1, GL[3])      // reflexo
    if (kind === "quebrada") c.poly([x + 2, y + rr, x + w - 2, y + rr + 2, Math.floor(cx), y + h - 4], GL[0])
  }
  // persianas
  if (kind !== "tabuas") {
    const sw = Math.max(5, Math.floor(w / 2))
    for (const sx of kind === "fechada" ? [x, x + sw] : [x - sw - 2, x + w + 2]) {
      c.rect(sx, y + rr - 2, sw, h - rr + 2, OL); c.rect(sx + 1, y + rr - 1, sw - 2, h - rr, B[2])
      for (let yy = y + rr; yy < y + h - 1; yy += 2) c.hline(sx + 1, yy, sw - 2, B[1])
      c.vline(sx + 1, y + rr - 1, h - rr, B[3])
    }
  }
  // peitoril + floreira
  panel(c, x - 3, y + h, w + 6, 4, S, { hi: true })
  if (r() < 0.75) {
    panel(c, x - 1, y + h + 4, w + 2, 5, T)
    const pts = []; for (let k = 0; k < w; k += 3) pts.push([x + k + 1, y + h + 3, 2])
    leaves(c, pts, r, 0.6)
  }
}

// ------------------------------------------------------------------ prédios
const GY = 152       // linha onde os prédios encostam no chão
const SPR = {}       // tamanhos para posicionar pela base

function def(name, w, h, fn, opts = {}) { SPR[name] = [w, h]; sprite(name, { w, h, ...opts }, fn) }

def("casa_a", 156, 148, (c) => {
  const r = c.rng(1)
  // telhado de telha com beiral
  c.poly([0, 22, 18, 6, 138, 6, 156, 22], OL)
  for (let row = 0; row < 4; row++) for (let x = 3 + row * 4 - (row % 2) * 3; x < 154 - row * 4; x += 7) {
    const y = 8 + row * 4
    c.rect(x, y, 7, 4, OL); c.rect(x + 1, y, 5, 3, row % 2 ? T[2] : T[3]); c.hline(x + 1, y, 5, T[4])
  }
  c.rect(2, 22, 152, 4, OL); c.rect(3, 22, 150, 2, W[3]); c.hline(3, 24, 150, W[1])
  // paredes de reboco + cunhais de pedra
  c.rect(6, 26, 144, 112, OL); c.rect(7, 26, 142, 111, P[2])
  c.rect(7, 26, 142, 4, P[1])                                        // sombra do beiral
  for (let y = 30; y < 136; y += 9) { const lw = (y / 9) % 2 ? 12 : 8; stone(c, 7, y, lw, 8, S, r); stone(c, 149 - lw, y, lw, 8, S, r) }
  // reboco caído mostrando pedra
  c.clip([60, 92, 26, 16], () => stoneWall(c, 56, 88, 34, 24, S, 7, { rowH: 6, minW: 8, varW: 6 }))
  c.poly([60, 96, 66, 92, 86, 93, 84, 106, 62, 107], ".")
  // trincas
  c.line(118, 32, 112, 46, P[0]); c.line(112, 46, 116, 58, P[0])
  // janelas do 2º andar
  archWindow(c, 22, 38, 16, 26, "aberta", r); archWindow(c, 70, 38, 16, 26, "tabuas", r); archWindow(c, 118, 38, 16, 26, "fechada", r)
  // faixa entre andares
  panel(c, 6, 82, 144, 5, S, { hi: true })
  // porta em arco, pregada com tábuas + X pintado
  archWindow(c, 62, 100, 30, 38, "tabuas", { __proto__: null, valueOf: 0 } && r)
  c.line(66, 106, 88, 132, FLAGS[0]); c.line(88, 106, 66, 132, FLAGS[0])
  archWindow(c, 20, 100, 16, 22, "quebrada", r); archWindow(c, 120, 100, 16, 22, "aberta", r)
  // base de pedra
  stoneWall(c, 6, 136, 144, 12, S, 3, { rowH: 6, minW: 10 })
  // sombra no lado direito
  c.shade([132, 26, 18, 112], 1)
  // trepadeira caindo do beiral
  curtain(c, 100, 24, 52, 44, r)
  curtain(c, 6, 24, 24, 30, r)
})

def("arco", 150, 118, (c) => {
  const r = c.rng(2)
  stoneWall(c, 0, 10, 150, 108, S, 11, { rowH: 10, rowVar: 4, minW: 14, varW: 14 })
  // topo quebrado à direita, pedras soltas
  c.poly([96, 0, 150, 0, 150, 40, 138, 30, 124, 22, 110, 14], "_")
  c.rect(0, 0, 150, 10, "_"); c.poly([0, 10, 96, 10, 110, 14, 124, 22, 138, 30, 150, 40, 150, 42, 136, 32, 122, 24, 108, 16, 96, 12, 0, 12], ".")
  // abertura em arco
  const cx = 75, cy = 64, rr = 26
  c.circ(cx, cy, rr + 9, OL)
  for (let a = 0; a < 9; a++) {                                       // aduelas
    const t0 = Math.PI + (a / 9) * Math.PI, t1 = Math.PI + ((a + 1) / 9) * Math.PI
    const pts = [cx + Math.cos(t0) * (rr + 1), cy + Math.sin(t0) * (rr + 1), cx + Math.cos(t0) * (rr + 8), cy + Math.sin(t0) * (rr + 8),
      cx + Math.cos(t1) * (rr + 8), cy + Math.sin(t1) * (rr + 8), cx + Math.cos(t1) * (rr + 1), cy + Math.sin(t1) * (rr + 1)].map(Math.round)
    c.poly(pts, a === 4 ? S[4] : a % 2 ? S[3] : S[2])
    c.line(pts[0], pts[1], pts[2], pts[3], OL)
  }
  c.rect(cx - rr - 9, cy, 2 * rr + 18, 60, OL)
  for (const sx of [cx - rr - 8, cx + rr + 1]) for (let y = cy; y < 118; y += 9) stone(c, sx, y + 1, 7, 8, S, r)
  c.circ(cx, cy, rr, "_"); c.rect(cx - rr, cy, 2 * rr + 1, 60, "_")
  // barricada de tábuas dentro do arco
  for (const [y0, y1] of [[78, 70], [90, 96], [104, 100]]) { c.line(cx - rr + 1, y0, cx + rr - 1, y1, OL, 6); c.line(cx - rr + 1, y0, cx + rr - 1, y1, W[2], 4); c.line(cx - rr + 1, y0 - 1, cx + rr - 1, y1 - 1, W[3]) }
  c.line(cx - 18, 112, cx + 14, 74, OL, 5); c.line(cx - 18, 112, cx + 14, 74, W[1], 3)
  // sombra no intradorso
  c.shade([cx + rr - 10, cy - rr, 12, 80], 1)
  // trepadeira farta no topo
  curtain(c, 0, 8, 100, 60, r, 0.4)
  curtain(c, 104, 16, 30, 40, r, 0.4)
})

def("caixa_agua", 72, 150, (c) => {
  const r = c.rng(3)
  // pernas + travamento em X
  for (const x of [10, 56]) { c.rect(x, 52, 6, 98, OL); c.rect(x + 1, 52, 4, 98, W[2]); c.vline(x + 1, 52, 98, W[3]) }
  for (let y = 60; y < 140; y += 26) { c.line(14, y, 58, y + 24, OL, 3); c.line(14, y, 58, y + 24, W[1]); c.line(58, y, 14, y + 24, OL, 3); c.line(58, y, 14, y + 24, W[2]) }
  c.rect(8, 50, 56, 5, OL); c.rect(9, 51, 54, 3, W[3])
  // tanque de chapa com ferrugem
  c.rect(6, 14, 60, 38, OL)
  for (let i = 0; i < 58; i++) { const t = i / 57; c.vline(7 + i, 15, 36, t < 0.1 ? M[2] : t < 0.4 ? M[3] : t < 0.7 ? M[2] : M[1]) }
  for (let y = 22; y < 50; y += 9) c.hline(7, y, 58, M[1])
  for (const x of [16, 30, 44, 58]) { c.vline(x, 24, 6 + (x % 9), R[1]); c.vline(x + 1, 24, 3 + (x % 5), R[2]) }
  // telhado cônico
  c.poly([2, 16, 36, 0, 70, 16], OL); c.poly([5, 15, 36, 2, 67, 15], T[2]); c.poly([5, 15, 36, 2, 30, 15], T[3]); c.line(36, 2, 67, 15, T[1])
  // escada
  c.vline(48, 50, 100, OL); c.vline(53, 50, 100, OL); for (let y = 54; y < 150; y += 5) c.hline(48, y, 6, OL)
  bush(c, 20, 148, 30, 14, r)
})

def("casa_b", 176, 152, (c) => {
  const r = c.rng(4)
  const top = 14
  // parede de reboco com cunhais
  c.rect(4, top, 168, 138, OL); c.rect(5, top + 1, 166, 136, P[3])
  for (let y = top + 2; y < 150; y += 9) { const lw = (y / 9) % 2 ? 12 : 8; stone(c, 5, y, lw, 8, S, r); stone(c, 171 - lw, y, lw, 8, S, r) }
  // platibanda com canto desabado (vigas expostas)
  panel(c, 0, top - 6, 176, 8, S, { hi: true })
  c.poly([120, 0, 176, 0, 176, 44, 160, 36, 148, 22, 132, 14], "_")
  c.poly([132, 14, 148, 22, 160, 36, 176, 44, 176, 47, 159, 39, 147, 25, 131, 17], OL)
  for (const [x0, y0] of [[140, 18], [154, 28]]) { c.line(x0, y0, x0 + 22, y0 - 10, OL, 4); c.line(x0, y0, x0 + 22, y0 - 10, W[2], 2) }
  // 3 andares
  for (let f = 0; f < 3; f++) {
    const y = top + 10 + f * 44
    const kinds = [["aberta", "fechada", "tabuas"], ["quebrada", "aberta", "fechada"], ["fechada", "tabuas", "aberta"]][f]
    for (let i = 0; i < 3; i++) if (!(f === 0 && i === 2)) archWindow(c, 26 + i * 54, y, 16, 26, kinds[i], r)
    if (f < 2) panel(c, 4, y + 38, 168, 4, S, { hi: true })
  }
  // sacada de madeira no 2º andar com varal
  const by = top + 90
  c.rect(60, by, 62, 4, OL); c.rect(61, by, 60, 2, W[3]); c.hline(61, by + 2, 60, W[1])
  c.rect(60, by - 14, 62, 2, OL); for (let x = 62; x < 122; x += 4) { c.vline(x, by - 12, 12, OL); c.vline(x + 1, by - 12, 12, W[2]) }
  c.hline(61, by - 14, 60, W[3])
  c.wire(62, by - 24, 120, by - 24, 4, OL)
  for (const [x, w, h, k] of [[70, 7, 10, FLAGS[1]], [82, 9, 8, P[4]], [96, 6, 11, FLAGS[3]], [106, 8, 7, FLAGS[2]]]) { c.rect(x, by - 22, w, h, OL); c.rect(x + 1, by - 21, w - 2, h - 2, k) }
  // porta de garagem de enrolar, amassada
  c.rect(20, 118, 40, 34, OL); for (let y = 119; y < 152; y += 3) { c.hline(21, y, 38, M[3]); c.hline(21, y + 1, 38, M[2]); c.hline(21, y + 2, 38, M[1]) }
  c.poly([40, 140, 52, 132, 59, 142, 59, 152, 42, 152], OL)
  // pichação
  c.line(28, 126, 34, 122, FLAGS[3]); c.line(34, 122, 38, 128, FLAGS[3]); c.line(38, 128, 46, 121, FLAGS[3])
  // sombra lado direito + base de pedra
  c.shade([154, top, 18, 138], 1)
  stoneWall(c, 64, 140, 108, 12, S, 9, { rowH: 6, minW: 10 })
  curtain(c, 4, top + 2, 40, 70, r, 0.35)
  curtain(c, 124, 40, 46, 50, r, 0.35)
})

def("barraca", 96, 64, (c) => {
  const r = c.rng(5)
  // postes
  for (const x of [4, 88]) { c.rect(x, 10, 5, 54, OL); c.rect(x + 1, 10, 3, 54, W[2]); c.vline(x + 1, 10, 54, W[3]) }
  // toldo listrado rasgado
  c.poly([0, 4, 96, 4, 96, 18, 0, 18], OL)
  for (let x = 1; x < 95; x += 8) { c.rect(x, 5, 4, 12, O[2]); c.rect(x + 4, 5, 4, 12, P[4]); c.hline(x, 5, 8, x % 16 ? P[4] : O[3]) }
  for (let x = 0; x < 96; x += 8) { c.poly([x, 18, x + 8, 18, x + 4, 23], OL); c.poly([x + 1, 18, x + 7, 18, x + 4, 21], (x / 8) % 2 ? O[1] : P[3]) }
  c.poly([56, 18, 72, 18, 66, 40, 62, 34], OL); c.poly([57, 18, 70, 18, 65, 37, 62, 32], O[1])            // pedaço pendurado
  c.poly([30, 4, 44, 4, 40, 12], "_")                                                                     // rasgo
  // balcão
  c.rect(0, 40, 96, 24, OL); c.rect(1, 41, 94, 22, W[2]); for (let x = 1; x < 95; x += 6) c.vline(x, 41, 22, W[1]); c.hline(1, 41, 94, W[4])
  // caixotes, potes, sacos
  panel(c, 8, 28, 16, 13, W); c.line(9, 29, 22, 39, W[1]); panel(c, 26, 32, 12, 9, W)
  for (const x of [44, 54, 64]) { c.circ(x, 35, 5, OL); c.circ(x, 35, 4, T[2]); c.circ(x - 1, 34, 2, T[3]); c.rect(x - 2, 29, 5, 2, OL) }
  c.ellipse(80, 36, 7, 5, OL); c.ellipse(80, 36, 6, 4, SB[2]); c.ellipse(78, 34, 3, 2, SB[3])
})

def("barricada", 84, 40, (c) => {
  const r = c.rng(6)
  // sacos de areia (cada um com contorno)
  for (const [x0, y, n] of [[2, 32, 6], [8, 24, 5], [18, 16, 3]]) for (let i = 0; i < n; i++) {
    const cx = x0 + 7 + i * 13
    c.ellipse(cx, y, 7, 5, OL); c.ellipse(cx, y, 6, 4, SB[1]); c.ellipse(cx - 1, y - 1, 5, 3, SB[2]); c.hline(cx - 3, y - 3, 4, SB[3]); c.px(cx + 5, y, OL)
  }
  // tábuas cruzadas + placa de aviso
  c.line(52, 38, 70, 6, OL, 5); c.line(52, 38, 70, 6, W[2], 3); c.line(62, 38, 80, 10, OL, 5); c.line(62, 38, 80, 10, W[3], 3)
  c.rect(58, 12, 22, 12, OL); c.rect(59, 13, 20, 10, O[3]); for (let x = 59; x < 79; x += 6) c.poly([x, 23, x + 3, 23, x + 6, 13, x + 3, 13], OL)
  // pneu
  c.ellipse(74, 33, 10, 6, OL); c.ellipse(74, 33, 9, 5, M[0]); c.ellipse(74, 33, 4, 2, OL); c.hline(68, 28, 10, M[1])
})

def("poste", 20, 92, (c) => {
  c.rect(8, 14, 4, 78, OL); c.vline(9, 15, 76, M[2]); c.vline(10, 15, 76, M[1])
  c.rect(5, 84, 10, 8, OL); c.rect(6, 85, 8, 6, M[2]); c.hline(6, 85, 8, M[3])
  c.rect(3, 2, 14, 14, OL); c.rect(4, 4, 12, 10, FI[1]); c.rect(4, 4, 6, 10, FI[0]); c.poly([2, 3, 10, 0, 18, 3], OL)
  c.vline(10, 4, 10, OL); c.px(13, 6, M[3])
})

def("tambor_fogo", 18, 38, (c) => {
  c.rect(2, 18, 14, 20, OL); for (let i = 0; i < 12; i++) c.vline(3 + i, 19, 18, i < 2 ? R[2] : i < 6 ? R[3] : i < 9 ? R[2] : R[1])
  c.hline(3, 24, 12, OL); c.hline(3, 31, 12, OL)
  c.poly([2, 18, 5, 6, 8, 12, 9, 2, 12, 11, 14, 7, 16, 18], OL); c.poly([4, 17, 6, 8, 8, 13, 9, 4, 11, 12, 13, 9, 14, 17], FI[2])
  c.poly([6, 17, 8, 11, 9, 7, 11, 13, 12, 17], FI[1]); c.poly([8, 17, 9, 11, 10, 17], FI[0])
})
def("caixote", 18, 16, (c) => { panel(c, 0, 0, 18, 16, W); c.line(1, 1, 16, 14, W[1]); c.hline(1, 7, 16, OL) })
def("potes", 28, 16, (c) => {
  for (const [x, rad] of [[7, 6], [19, 5]]) { c.circ(x, 16 - rad, rad + 1, OL); c.circ(x, 16 - rad, rad, T[2]); c.circ(x - 2, 14 - rad, Math.max(1, rad - 3), T[3]); c.rect(x - 2, 14 - 2 * rad, 5, 3, OL) }
  c.ellipse(24, 14, 4, 2, OL); c.px(23, 13, T[1])
})
def("carro", 96, 40, (c) => {
  const body = [4, 22, 12, 18, 26, 17, 34, 5, 64, 5, 74, 17, 92, 20, 94, 32, 4, 32]
  c.poly(body.map((v, i) => i % 2 ? v + 1 : v), OL); c.poly(body, B[2])
  c.poly([6, 21, 13, 18, 27, 17, 35, 6, 63, 6, 62, 9, 37, 9, 30, 20, 8, 23], B[3])
  c.poly([37, 9, 48, 9, 48, 17, 31, 17], OL); c.poly([38, 10, 47, 10, 47, 16, 33, 16], GL[1]); c.line(40, 15, 45, 10, GL[3])
  c.poly([50, 9, 62, 9, 71, 17, 50, 17], OL); c.poly([51, 10, 61, 10, 68, 16, 51, 16], GL[0])
  c.rect(4, 26, 90, 6, B[1]); c.vline(49, 18, 14, OL); c.rect(84, 21, 8, 3, P[4])
  c.poly([8, 24, 22, 22, 34, 26, 30, 31, 10, 31], R[2]); c.poly([62, 22, 80, 21, 86, 27, 66, 30], R[1])     // ferrugem
  for (const wx of [22, 76]) { c.circ(wx, 33, 7, OL); c.circ(wx, 33, 5, M[0]); c.circ(wx, 33, 2, M[2]) }
  c.rect(0, 36, 96, 4, "_")
  const r = c.rng(8); leaves(c, [[44, 4, 2], [48, 3, 3], [52, 5, 2]], r, 0.5)
})
def("mato", 30, 14, (c) => bush(c, 15, 13, 28, 12, c.rng(9)))

// ------------------------------------------------------------------ fundo (névoa)
function backTown(c) {
  const r = c.rng(21)
  let x = -6
  while (x < 650) {
    const w = 34 + Math.floor(r() * 46), h = 50 + Math.floor(r() * 70), y = GY - h
    c.rect(x, y, w, h, HO); c.rect(x + 1, y + 1, w - 2, h - 1, H[2])
    c.vline(x + 1, y + 1, h - 1, H[3]); c.rect(x + w - 6, y + 1, 5, h - 1, H[1])
    const roof = r()
    if (roof < 0.35) { c.circ(x + (w >> 1), y, Math.min(14, w >> 2), HO); c.circ(x + (w >> 1), y, Math.min(13, (w >> 2) - 1), H[3]) }
    else if (roof < 0.7) { c.poly([x - 2, y + 1, x + (w >> 1), y - 14, x + w + 2, y + 1], HO); c.poly([x, y, x + (w >> 1), y - 12, x + w, y], H[1]) }
    else { c.poly([x + w - 14, y - 1, x + w, y - 1, x + w, y + 16], "_") }                        // ruína
    for (let yy = y + 12; yy < GY - 10; yy += 16) for (let xx = x + 6; xx < x + w - 8; xx += 12)
      if (r() < 0.7) { c.rect(xx, yy, 5, 8, HO); c.rect(xx + 1, yy + 1, 3, 6, H[0]) }
    x += w + Math.floor(r() * 8)
  }
}
function cloud(c, cx, cy, w, h, r) {
  const pts = []
  for (let i = 0; i < w / 7; i++) { const t = r(), bell = Math.sin(t * Math.PI); pts.push([Math.round(cx - w / 2 + t * w), Math.round(cy - bell * h * 0.5), Math.round(3 + bell * h * 0.5 + r() * 3)]) }
  c.clip((x, y) => y < cy + 3, () => {
    for (const [x, y, rad] of pts) c.circ(x, y + 2, rad, CL[0])
    for (const [x, y, rad] of pts) c.circ(x, y, rad, CL[1])
    for (const [x, y, rad] of pts) c.circ(x - 1, y - 2, Math.max(1, rad - 2), CL[2])
    for (const [x, y, rad] of pts) if (rad > 6) c.circ(x - 2, y - 3, Math.round(rad * 0.45), CL[3])
  })
}

// ------------------------------------------------------------------ chão de pedra em perspectiva
function cobbles(c) {
  const r = c.rng(33)
  c.rect(0, GY, 640, 200 - GY, OL)
  // meio-fio: blocos longos
  for (let x = -8; x < 640; x += 22) panel(c, x, GY, 22, 6, S, { hi: true })
  let y = GY + 6
  const rows = [4, 5, 6, 7, 8, 9, 10]
  for (const rh of rows) {
    for (let x = -Math.floor(r() * rh * 2); x < 640;) {
      const w = Math.round(rh * (1.4 + r() * 1.2))
      stone(c, x + 1, y + 1, w - 1, rh - 1, G, r)
      x += w
    }
    y += rh
    if (y >= 200) break
  }
  // mato nas juntas
  for (let i = 0; i < 40; i++) { const x = Math.floor(r() * 640), yy = GY + 7 + Math.floor(r() * 40); c.px(x, yy, F[2]); c.px(x + 1, yy - 1, F[3]); c.px(x - 1, yy, F[1]) }
}

// ------------------------------------------------------------------ cena
const at = (name, x, opts = {}) => stamp(name, x, GY - SPR[name][1] - 1 + (opts.dy ?? 0), opts)   // -1: contorno do selout

scene("vila", { w: 640, h: 200, layers: true },
  layer("sky", grad(0, 0, 640, GY, SKY, "v", 0), circ(560, 26, 13, FI[0]), circ(560, 26, 11, SUNK)),
  layer("clouds", (c) => { const r = c.rng(4); cloud(c, 120, 40, 110, 30, r); cloud(c, 400, 28, 80, 20, r); cloud(c, 330, 92, 160, 40, r); cloud(c, 600, 84, 90, 26, r) }),
  layer("back", (c) => backTown(c)),
  layer("main",
    at("casa_a", 0), at("poste", 168), at("arco", 192), at("barraca", 350), at("caixa_agua", 452), at("casa_b", 520),
    at("mato", 160, { dy: 2 }), at("mato", 440, { dy: 2 }), at("mato", 330, { dy: 2 })),
  layer("ground", (c) => cobbles(c)),
  layer("shadows", { shade: true },
    rect(0, GY + 6, 640, 3, "*"),
    ellipse(94, 186, 40, 3, "*"), ellipse(306, 170, 30, 3, "*"), ellipse(548, 184, 46, 3, "*"),
    ellipse(28, 196, 14, 2, "*"), ellipse(618, 192, 14, 2, "*")),
  layer("props",
    stamp("barricada", 52, 148, { selout: OL }),
    stamp("tambor_fogo", 20, 160), stamp("tambor_fogo", 610, 156),
    stamp("caixote", 286, 156), stamp("caixote", 296, 146), stamp("potes", 316, 158),
    stamp("carro", 500, 146)),
  glow(FI.join(""), { r: 14, strength: 0.4 }),
  glow(SUNK, { r: 50, strength: 0.35 }),
)
