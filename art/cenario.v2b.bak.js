// survidle: cenário "Subúrbio em ruínas" (fim de tarde), hi-bit, 640x360, em camadas para parallax.
//
// Princípios (o que separa hi-bit de 16-bit):
//  - câmera perto: prédios grandes, material visível peça por peça (tijolo, laje, telha, pedra);
//  - cada peça com variação de cor + aresta de luz + sombra própria;
//  - rampas de 5-6 tons com matiz deslocado (sombra fria, luz quente);
//  - luz de sol baixa vinda da esquerda, raios, brilho; névoa quente no horizonte;
//  - objetos que contam história: posto abandonado, farmácia saqueada, varal, fiação, barricada.
//
// Build:   node ../.claude/skills/pxl-pixel-art/bin/pxl.js build cenario.px.js --scale 2
// Ao vivo: node ../.claude/skills/pxl-pixel-art/bin/pxl.js serve cenario.px.js
// Camadas: out/scenes/suburbio/<camada>.png

// ------------------------------------------------------------------ paleta (chaves automáticas)
// 0-9 e a-f são da paleta padrão (pico8) e não podem ser reaproveitadas por shades()
const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZghijklmnopqrstuvwxyz!$%&*+-/:;<=>?@^~|ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿαβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΞΠΣΦΨΩ"
let used = 0
const ramp = (base, n = 5, o) => { const k = POOL.slice(used, used + n); used += n; shades(k, base, o); return k }
const col = (hex) => { const k = POOL[used++]; pal({ [k]: hex }); return k }

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const lerpHex = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("")
function gradient(stops, n) {
  const out = []
  for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(t)); out.push(lerpHex(stops[k], stops[k + 1], t - k)) }
  return out
}
const SKY = gradient(["#3a63aa", "#5684c4", "#86acd6", "#bccbd6", "#e9d6b4", "#f4dcae"], 36).map(col)
ramps(SKY.join(""))
const SUN = [col("#fffaf0"), col("#ffeec2")]
const CL = ramp("#d2d6e2", 5, { spread: 0.34, shift: 22 })   // nuvem
const HZ = ramp("#a6aab8", 4, { spread: 0.22, sat: 0.6 })    // horizonte distante
const MH = ramp("#7f8aa2", 5, { spread: 0.4, sat: 0.6 })     // meia distância
const CO = ramp("#9a9389", 6)                                // concreto
const BR = ramp("#9e5a3e", 5)                                // tijolo
const PL = ramp("#d1ae86", 5)                                // reboco pintado
const WD = ramp("#86593a", 5)                                // madeira
const MT = ramp("#667a80", 5)                                // metal / zinco
const RU = ramp("#8f4a2c", 4)                                // ferrugem
const AS = ramp("#5c5760", 5, { spread: 0.4 })               // asfalto
const FO = ramp("#628f3c", 5)                                // vegetação
const GL = ramp("#3e5a70", 4)                                // vidro
const AW = ramp("#3d8a78", 4)                                // toldo verde-água
const YE = ramp("#d9a23a", 4)                                // amarelo do posto
const BL = ramp("#3f78b0", 4)                                // caixa d'água
const SB = ramp("#a8946a", 4)                                // saco de areia
const SM = ramp("#7c7a86", 4, { spread: 0.45 })                                // fumaça
const DK = col("#17141e"), DK2 = col("#26222f"), WIRE = col("#3a3446")              // vãos
const FI = [col("#fff6cf"), col("#ffd166"), col("#ff9a3c"), col("#dd5a2a")]   // fogo (claro -> escuro)
const LAUNDRY = [col("#c9b8d8"), col("#e8e2d0"), col("#7fa6c9")]

const up = (r, k, n = 1) => r[Math.min(r.length - 1, r.indexOf(k) + n)]
const dn = (r, k, n = 1) => r[Math.max(0, r.indexOf(k) - n)]

// Perspectiva atmosférica: cada rampa vira a rampa de névoa, mantendo a posição relativa de luz.
function hazeSwap(target, erase = "") {
  const map = {}
  for (const r of [CO, BR, PL, WD, MT, RU, GL, AW, YE, BL, SB]) for (let i = 0; i < r.length; i++)
    map[r[i]] = target[Math.round((i / (r.length - 1)) * (target.length - 1))]
  map[DK] = target[0]; map[DK2] = target[0]
  for (const k of FO) map[k] = erase ? "_" : target[1]
  return map
}
const HAZE_MID = hazeSwap(MH)
const HAZE_FAR = hazeSwap(HZ, "erase")

// ------------------------------------------------------------------ helpers de volume
function blob(c, cx, cy, rad, r5) {
  c.circ(cx + 1, cy + 2, rad, r5[0]); c.circ(cx, cy, rad, r5[1])
  if (rad > 2) c.circ(cx - 1, cy - 1, Math.round(rad * 0.72), r5[2])
  if (rad > 4) c.circ(cx - 2, cy - 2, Math.round(rad * 0.42), r5[3])
  if (r5[4] && rad > 6) c.circ(cx - 3, cy - 3, Math.round(rad * 0.18), r5[4])
}
// massa de bolhas desenhada em passes (vira um volume só: folhagem, nuvem, fumaça)
function mass(c, puffs, r5) {
  for (const [x, y, rad] of puffs) c.circ(x + 2, y + 2, rad, r5[0])
  for (const [x, y, rad] of puffs) c.circ(x, y, rad, r5[1])
  for (const [x, y, rad] of puffs) c.circ(x - 1, y - 2, Math.round(rad * 0.72), r5[2])
  for (const [x, y, rad] of puffs) if (rad > 4) c.circ(x - 3, y - 3, Math.round(rad * 0.4), r5[3])
  if (r5[4]) for (const [x, y, rad] of puffs) if (rad > 8) c.circ(x - 4, y - 5, Math.round(rad * 0.16), r5[4])
}
function cyl(c, x, y, w, h, r) {
  const n = r.length
  for (let i = 0; i < w; i++) {
    const t = i / Math.max(1, w - 1)
    const lv = t < 0.08 ? n - 3 : t < 0.38 ? n - 2 : t < 0.5 ? n - 3 : t < 0.75 ? n - 4 : 0
    c.vline(x + i, y, h, r[Math.max(0, lv)])
  }
  if (w > 6) c.vline(x + Math.round(w * 0.24), y, h, r[n - 1])
}
function topAt(c, x, y0, y1) { for (let y = y0; y < y1; y++) if (c.is(x, y, "*")) return y; return -1 }
function vines(c, r, x0, y0, w, y1, count, maxLen) {
  for (let i = 0; i < count; i++) {
    const x = x0 + Math.floor(r() * w), ty = topAt(c, x, y0, y1)
    if (ty < 0) continue
    let wx = x
    const len = Math.floor(8 + r() * maxLen)
    for (let yy = ty; yy < Math.min(y1, ty + len); yy++) {
      if (r() < 0.25) wx += r() < 0.5 ? -1 : 1
      c.px(wx, yy, FO[1]); c.px(wx + 1, yy, FO[0])
      if (r() < 0.2) blob(c, wx, yy, 1 + Math.floor(r() * 2), FO)
    }
    blob(c, x, ty, 2 + Math.floor(r() * 3), FO)
  }
}

// ------------------------------------------------------------------ materiais
function bricks(c, x, y, w, h, seed) {
  const r = c.rng(seed), bw = 8, bh = 4
  c.rect(x, y, w, h, BR[0])                                         // argamassa
  for (let row = 0, yy = y; yy < y + h; row++, yy += bh) {
    for (let xx = x - (row % 2 ? bw / 2 : 0); xx < x + w; xx += bw) {
      const bx = Math.max(x, xx), ww = Math.min(x + w, xx + bw - 1) - bx, hh = Math.min(bh - 1, y + h - yy)
      if (ww <= 0) continue
      const v = r(), base = v < 0.18 ? BR[1] : v < 0.82 ? BR[2] : BR[3]
      c.rect(bx, yy, ww, hh, base)
      c.hline(bx, yy, Math.max(1, ww - 2), up(BR, base))
      c.px(bx + ww - 1, yy + hh - 1, dn(BR, base))
      if (r() < 0.1) c.px(bx + 2 + Math.floor(r() * Math.max(1, ww - 4)), yy + 1, BR[0])
    }
  }
}
// reboco: chapado + manchas com causa (escorrido sob peitoris, umidade subindo do chão)
function plaster(c, x, y, w, h, P, seed) {
  const r = c.rng(seed)
  c.rect(x, y, w, h, P[2])
  let sh = 10                                                         // umidade subindo do chão
  for (let xx = x; xx < x + w; xx++) {
    sh = Math.max(5, Math.min(16, sh + Math.round((r() - 0.5) * 3)))
    c.vline(xx, y + h - sh, sh, P[1]); c.vline(xx, y + h - Math.round(sh * 0.35), Math.round(sh * 0.35), P[0])
  }
  for (let i = 0; i < w / 30; i++) {                                // reboco caído mostrando tijolo
    const px_ = x + Math.floor(r() * (w - 20)), py_ = y + 8 + Math.floor(r() * (h - 30)), pw = 8 + Math.floor(r() * 14), ph = 5 + Math.floor(r() * 7)
    const poly = [px_, py_ + 2, px_ + 3, py_, px_ + pw, py_ + 1, px_ + pw - 2, py_ + ph, px_ + 2, py_ + ph - 1]
    c.clip(poly, () => bricks(c, px_ - 2, py_ - 2, pw + 4, ph + 4, seed + i))
    c.line(px_ + 3, py_, px_ + pw, py_ + 1, P[3])
  }
}
function window_(c, x, y, w, h, kind, r) {
  c.rect(x - 2, y - 2, w + 4, h + 2, PL[3]); c.hline(x - 2, y - 2, w + 4, PL[4]); c.vline(x + w + 1, y - 1, h + 1, PL[1])
  c.rect(x - 3, y + h, w + 6, 2, CO[4]); c.hline(x - 3, y + h + 2, w + 6, CO[1])                // peitoril
  for (const [dx, len] of [[1, 6], [w - 4, 9], [w >> 1, 4]]) c.rect(x + dx, y + h + 3, 2, len, PL[1])   // escorrido
  if (kind === "boarded") {
    c.rect(x, y, w, h, DK)
    for (let yy = y + 1; yy < y + h - 1; yy += 5) {
      const k = r() < 0.5 ? WD[2] : WD[3]
      c.rect(x - 1, yy, w + 2, 4, k); c.hline(x - 1, yy, w + 2, up(WD, k)); c.hline(x - 1, yy + 3, w + 2, WD[0])
      c.px(x + 1, yy + 1, MT[0]); c.px(x + w - 2, yy + 1, MT[0])
    }
    c.line(x, y + h - 2, x + w - 1, y + 2, WD[1], 3); c.line(x, y + h - 3, x + w - 1, y + 1, WD[3])
  } else if (kind === "shutter") {
    c.rect(x, y, w, h, WD[2])
    for (let yy = y; yy < y + h; yy += 2) { c.hline(x, yy, w, WD[3]); c.hline(x, yy + 1, w, WD[1]) }
    c.vline(x + (w >> 1), y, h, WD[0])
    if (r() < 0.6) c.poly([x + (w >> 1) + 1, y + 3, x + w, y + 1, x + w, y + h - 6], DK)        // folha quebrada
  } else {
    c.rect(x, y, w, h, GL[1]); c.rect(x, y, w, 3, GL[0])
    c.line(x + 2, y + h - 2, x + w - 6, y + 4, GL[3], 2); c.line(x + 7, y + h - 2, x + w - 3, y + 8, GL[2])   // reflexo
    c.vline(x + (w >> 1), y, h, PL[2]); c.hline(x, y + (h >> 1), w, PL[2])
    if (kind === "broken") {
      c.poly([x + 1, y + 1, x + w - 1, y + 2, x + (w >> 1) + 2, y + h - 4, x + 3, y + (h >> 1)], DK)
      c.line(x + 1, y + 1, x + (w >> 1) + 2, y + h - 4, GL[3])
    }
  }
}

// ------------------------------------------------------------------ prédios do primeiro plano
const GROUND = 292

function pharmacy(c, x, w) {
  const h = 128, top = GROUND - h, r = c.rng(101)
  bricks(c, x, top + 10, w, h - 10, 101)
  // cornija com dentículos
  c.rect(x - 3, top + 2, w + 6, 8, CO[3]); c.hline(x - 3, top + 2, w + 6, CO[5]); c.hline(x - 3, top + 9, w + 6, CO[1])
  for (let xx = x; xx < x + w; xx += 6) c.rect(xx, top + 10, 3, 2, CO[2])
  c.shade([x, top + 12, w, 4], 1)                                                    // sombra da cornija
  // canto quebrado (direita, alto)
  c.poly([x + w - 34, top, x + w + 4, top, x + w + 4, top + 44, x + w - 6, top + 30, x + w - 18, top + 14], "_")
  c.line(x + w - 34, top + 1, x + w - 18, top + 14, CO[5]); c.line(x + w - 18, top + 14, x + w - 6, top + 30, BR[3])
  c.vline(x + w - 24, top - 6, 12, RU[1]); c.vline(x + w - 12, top + 8, 14, RU[0])            // vergalhões
  // 2º andar: janelas
  const kinds = ["glass", "boarded", "broken"]
  for (let i = 0; i < 3; i++) window_(c, x + 14 + i * 46, top + 26, 24, 30, kinds[i], r)
  // letreiro
  c.rect(x + 8, top + 66, w - 16, 14, PL[3]); c.hline(x + 8, top + 66, w - 16, PL[4]); c.hline(x + 8, top + 79, w - 16, PL[0])
  c.text(x + 24, top + 70, "FARMACIA", BR[0], { scale: 1, gap: 2 })
  c.rect(x + 14, top + 68, 9, 9, AW[3]); c.rect(x + 17, top + 69, 3, 7, AW[0]); c.rect(x + 15, top + 71, 7, 3, AW[0])  // cruz (verde)
  // toldo rasgado, listras
  const ay = top + 82
  c.poly([x + 4, ay, x + w - 4, ay, x + w + 2, ay + 12, x - 2, ay + 12], AW[2])
  for (let xx = x + 4; xx < x + w; xx += 12) c.poly([xx, ay, xx + 6, ay, xx + 8, ay + 12, xx + 2, ay + 12], PL[4])
  c.hline(x + 4, ay, w - 8, AW[3])
  for (let xx = x - 2; xx < x + w + 2; xx += 4) c.poly([xx, ay + 12, xx + 4, ay + 12, xx + 2, ay + 14 + (xx % 3)], AW[1])   // franja
  c.poly([x + 92, ay + 12, x + 104, ay + 12, x + 100, ay + 30, x + 96, ay + 26], AW[1])                                   // pedaço pendurado
  c.shade([x, ay + 14, w, 6], 1); c.shade([x, ay + 14, w, 2], 1)                                                           // sombra do toldo
  // porta de enrolar meio aberta
  const sx = x + 16, sy = ay + 18, sw = 80, shH = GROUND - sy
  c.rect(sx, sy, sw, shH, DK)
  for (let yy = sy; yy < sy + 18; yy += 2) { c.hline(sx, yy, sw, MT[3]); c.hline(sx, yy + 1, sw, MT[1]) }
  c.hline(sx, sy + 18, sw, MT[0]); c.hline(sx, sy, sw, MT[4])
  c.poly([sx + 40, sy + 4, sx + 46, sy + 2, sx + 54, sy + 8], AW[1]); c.line(sx + 20, sy + 6, sx + 34, sy + 12, YE[2])     // pichação
  c.rect(sx + 6, sy + 24, 18, shH - 24, DK2); c.rect(sx + 50, sy + 28, 14, 8, WD[1])                                     // interior: prateleira, caixa
  // porta lateral
  c.rect(x + w - 34, sy + 2, 20, shH - 2, WD[1]); c.vline(x + w - 34, sy + 2, shH - 2, WD[3]); c.px(x + w - 18, sy + 22, YE[3])
  // ar-condicionado, cano com ferrugem escorrida
  c.rect(x + 108, top + 50, 16, 10, CO[4]); c.hline(x + 108, top + 50, 16, CO[5])
  for (let xx = x + 110; xx < x + 123; xx += 2) c.vline(xx, top + 53, 5, CO[2])
  c.vline(x + 116, top + 60, 10, RU[1])
  c.vline(x + 2, top + 12, h - 12, MT[2]); c.vline(x + 3, top + 12, h - 12, MT[0])
  // trepadeira subindo do chão pela esquerda + caindo do topo
  vines(c, r, x, top, 30, GROUND, 6, 70)
  // sombra: lado direito mais escuro
  c.shade([x + w - 40, top, 18, h], 1, 0.5); c.shade([x + w - 22, top, 26, h], 1)
}

function pump(c, x) {
  const y = GROUND - 30
  c.rect(x, y, 16, 30, PL[4]); c.vline(x, y, 30, PL[3]); c.vline(x + 15, y, 30, PL[1]); c.hline(x, y, 16, SUN[1])
  c.rect(x, y + 4, 16, 3, YE[2]); c.rect(x + 3, y + 10, 10, 6, DK); c.rect(x + 4, y + 11, 3, 2, GL[2])
  c.rect(x - 1, GROUND - 3, 18, 3, CO[2])
  c.line(x + 15, y + 12, x + 22, y + 26, DK2); c.rect(x + 19, y + 24, 4, 3, MT[1])                 // mangueira caída
  c.poly([x, y + 24, x + 6, y + 21, x + 10, y + 26, x + 16, y + 23, x + 16, y + 30, x, y + 30], RU[2]); c.hline(x, y + 29, 16, RU[1])
}
function station(c, x) {
  const top = GROUND - 90, r = c.rng(55)
  // loja de conveniência ao fundo
  plaster(c, x + 26, GROUND - 52, 120, 52, PL, 7)
  c.rect(x + 26, GROUND - 56, 120, 5, CO[3]); c.hline(x + 26, GROUND - 56, 120, CO[5])
  window_(c, x + 40, GROUND - 42, 40, 22, "broken", r); c.rect(x + 92, GROUND - 40, 16, 40, DK); c.vline(x + 92, GROUND - 40, 40, MT[3])
  c.rect(x + 116, GROUND - 46, 24, 8, PL[4]); c.text(x + 118, GROUND - 44, "LOJA", BR[1])
  // pilares
  for (const p of [x + 30, x + 158]) {
    c.rect(p, top + 16, 9, GROUND - top - 16, CO[3]); c.vline(p, top + 16, GROUND - top - 16, CO[5]); c.vline(p + 8, top + 16, GROUND - top - 16, CO[1])
    c.rect(p - 1, GROUND - 4, 11, 4, CO[2])
  }
  // cobertura (lado direito cedendo)
  const cv = [x, top, x + 120, top + 2, x + 200, top + 18, x + 200, top + 30, x + 120, top + 14, x, top + 14]
  c.poly(cv, PL[4])
  c.poly([x, top + 4, x + 120, top + 6, x + 200, top + 22, x + 200, top + 26, x + 120, top + 10, x, top + 8], YE[2])
  c.poly([x, top + 5, x + 120, top + 7, x + 200, top + 23, x + 200, top + 24, x + 120, top + 8, x, top + 6], YE[3])
  c.line(x, top, x + 120, top + 2, SUN[1]); c.line(x + 120, top + 2, x + 200, top + 18, PL[3])
  c.poly([x + 2, top + 14, x + 120, top + 14, x + 198, top + 30, x + 198, top + 33, x + 120, top + 17, x + 2, top + 17], DK2)  // borda de baixo
  for (let i = 0; i < 6; i++) c.rect(x + 12 + i * 28, top + 15 + Math.max(0, i - 3) * 4, 14, 2, i === 2 ? DK : CO[4])          // luminárias
  c.line(x + 176, top + 28, x + 180, top + 52, MT[0]); c.rect(x + 176, top + 52, 8, 3, CO[3])                                   // fio pendurado
  c.text(x + 12, top + 6, "POSTO", BR[0], { gap: 2 })
  // bombas
  pump(c, x + 64); pump(c, x + 112)
  // placa de preços
  const sxp = x + 214
  c.rect(sxp + 8, top - 30, 4, GROUND - top + 30, MT[1]); c.vline(sxp + 8, top - 30, GROUND - top + 30, MT[3])
  c.rect(sxp, top - 56, 22, 28, PL[4]); c.hline(sxp, top - 56, 22, SUN[1]); c.vline(sxp + 21, top - 56, 28, PL[1])
  c.rect(sxp + 2, top - 52, 18, 5, YE[2]); c.rect(sxp + 2, top - 44, 18, 6, DK); c.text(sxp + 3, top - 43, "9", YE[3]); c.text(sxp + 8, top - 43, "99", YE[3])
  c.rect(sxp + 2, top - 36, 18, 6, DK); c.text(sxp + 3, top - 35, "5", YE[3])
  c.poly([sxp + 12, top - 36, sxp + 20, top - 36, sxp + 20, top - 30], "_")
}

function apartment(c, x, w) {
  const fh = 42, floors = 4, h = floors * fh + 8, top = GROUND - h, r = c.rng(303)
  const P = ramp_peach
  plaster(c, x, top, w, h, P, 303)
  // faixas de laje entre andares
  for (let f = 1; f <= floors; f++) { const y = top + f * fh; c.rect(x - 2, y - 3, w + 4, 3, CO[3]); c.hline(x - 2, y - 3, w + 4, CO[5]); c.hline(x - 2, y, w + 4, P[0]) }
  // platibanda + caixa d'água + antena
  c.rect(x - 2, top - 6, w + 4, 8, CO[3]); c.hline(x - 2, top - 6, w + 4, CO[5]); c.hline(x - 2, top + 1, w + 4, CO[1])
  cyl(c, x + 30, top - 26, 26, 20, BL); c.clip([x + 28, top - 34, 30, 9], () => c.ellipse(x + 43, top - 26, 13, 4, BL[2])); c.ellipse(x + 40, top - 28, 5, 1, BL[3])
  c.rect(x + 32, top - 8, 3, 3, CO[1]); c.rect(x + 51, top - 8, 3, 3, CO[1])
  c.vline(x + w - 30, top - 30, 24, MT[1]); c.line(x + w - 38, top - 26, x + w - 22, top - 22, MT[2]); c.line(x + w - 36, top - 18, x + w - 24, top - 16, MT[2])
  for (let f = 0; f < floors; f++) {
    const y = top + 8 + f * fh
    const kinds = f === floors - 1 ? ["shutter", "boarded", "glass"] : ["glass", "shutter", "broken"]
    for (let i = 0; i < 3; i++) window_(c, x + 16 + i * 64, y + 4, 22, 26, kinds[(i + f) % 3], r)
    // sacada no meio
    if (f < floors - 1) {
      const bx = x + 70, by = y + fh - 6
      if (f === 1) {                                               // sacada desabada, pendurada
        c.poly([bx, by, bx + 40, by + 10, bx + 40, by + 13, bx, by + 3], CO[2]); c.line(bx, by, bx + 40, by + 10, CO[5])
        for (let k = 0; k < 40; k += 4) c.vline(bx + k, by + Math.round(k / 4) - 9, 9, MT[0])
      } else {
        c.rect(bx, by, 44, 3, CO[3]); c.hline(bx, by, 44, CO[5]); c.rect(bx, by + 3, 44, 3, P[1]); c.hline(bx, by + 3, 44, P[0])
        c.hline(bx, by - 11, 44, MT[3]); for (let k = 0; k < 44; k += 3) c.vline(bx + k, by - 10, 10, MT[1])
        blob(c, bx + 6, by - 4, 4, FO); blob(c, bx + 36, by - 5, 5, FO); c.rect(bx + 3, by - 3, 6, 3, RU[1])
        // varal
        c.wire(bx + 10, by - 18, bx + 30, by - 18, 3, DK2)
        c.rect(bx + 12, by - 17, 5, 8, LAUNDRY[0]); c.rect(bx + 20, by - 16, 6, 6, LAUNDRY[1]); c.rect(bx + 27, by - 17, 3, 9, LAUNDRY[2])
      }
    }
    c.rect(x + w - 24, y + 14, 14, 9, CO[4]); c.hline(x + w - 24, y + 14, 14, CO[5]); c.vline(x + w - 17, y + 23, 6 + f, RU[1])
  }
  // rachadura grande diagonal
  let cx = x + 150, cy = top + 10
  while (cy < top + 110) { const nx = cx + (r() < 0.5 ? -2 : 1), ny = cy + 3; c.line(cx, cy, nx, ny, DK2); c.px(cx + 1, cy, P[3]); cx = nx; cy = ny }
  vines(c, r, x + w - 30, top - 8, 30, GROUND, 5, 90)
  c.shade([x + w - 40, top - 8, 16, h + 8], 1, 0.5); c.shade([x + w - 24, top - 8, 28, h + 8], 1)
}
const ramp_peach = ["#76586a", "#a26e70", "#c88c78", "#dda886", "#efc69e"].map(col)
ramps(ramp_peach.join(""))

function corrugated(c, x, w, h) {
  const y = GROUND - h
  for (let xx = x; xx < x + w; xx += 4) {
    const k = ((xx - x) / 4) % 7 === 3 ? RU : MT
    c.vline(xx, y, h, k[3]); c.vline(xx + 1, y, h, k[2]); c.vline(xx + 2, y, h, k[1]); c.vline(xx + 3, y, h, k[0])
  }
  for (let xx = x + 2; xx < x + w; xx += 7) c.rect(xx, y + h - 6 - (xx % 5), 2, 6 + (xx % 5), RU[1])   // ferrugem por baixo
  c.hline(x, y, w, MT[4])
  for (let xx = x; xx < x + w; xx += 3) c.px(xx, y - 2 - (xx % 2), DK2)          // arame farpado
  c.wire(x, y - 2, x + w, y - 2, 2, MT[0])
}

function powerPole(c, x, wiresTo) {
  const top = GROUND - 170
  c.rect(x, top, 5, 170, CO[2]); c.vline(x, top, 170, CO[4]); c.vline(x + 4, top, 170, CO[0])
  c.rect(x - 16, top + 10, 38, 3, CO[3]); c.hline(x - 16, top + 10, 38, CO[5])
  cyl(c, x + 7, top + 22, 10, 16, MT); c.rect(x + 6, top + 21, 12, 2, MT[0])           // transformador
  for (const [dx, dy] of [[-14, 9], [-4, 9], [8, 9], [19, 9]]) c.rect(x + dx, top + dy, 2, 2, PL[4])
  for (const [tx, ty, sag] of wiresTo) for (const [dx, dy] of [[-14, 10], [8, 10], [19, 10]]) c.wire(x + dx, top + dy, tx + dx, ty, sag, WIRE)
  for (let i = 0; i < 4; i++) c.ellipse(x + 6, top + 60 + i * 2, 7 - i, 3, WIRE, true)     // rolo de fio embolado
}

// ------------------------------------------------------------------ fundo: horizonte, torres, refinaria
function skyline(c) {
  const r = c.rng(17)
  let x = -10
  while (x < 650) {
    const w = 18 + Math.floor(r() * 40), h = 30 + Math.floor(r() * 100), y = GROUND - 20 - h
    c.rect(x, y, w, h + 30, HZ[1]); c.vline(x, y, h, HZ[2])
    let lv = 0
    for (let xx = x; xx < x + w; xx += 3) { lv = Math.max(0, Math.min(18, lv + Math.round((r() - 0.5) * 8))); c.rect(xx, y - 1, 3, lv + 1, "_"); c.hline(xx, y + lv, 3, HZ[3]) }
    for (let yy = y + 20; yy < y + h; yy += 7) for (let xx = x + 3; xx < x + w - 2; xx += 5) if (r() < 0.3) c.rect(xx, yy, 2, 3, HZ[0])
    x += w + Math.floor(r() * 10) - 4
  }
}

function tower(seed, w, h, o = {}) {
  const fh = o.fh ?? 10, bw = o.bw ?? 9, sw = o.sw ?? 8
  return (c) => {
    const r = c.rng(seed)
    c.rect(0, 0, sw, h, CO[4]); c.rect(sw, 0, w - sw, h, CO[3])
    const gutted = []
    for (let y0 = 0; y0 < h; y0 += fh) if (r() < 0.14) gutted.push(y0)
    for (let y0 = 0; y0 < h; y0 += fh) {
      c.hline(0, y0, sw, CO[5]); for (let sx = 1; sx + 2 < sw; sx += 4) c.rect(sx, y0 + 3, 2, fh - 5, CO[2])
      c.hline(sw, y0, w - sw, CO[4]); c.hline(sw, y0 + 1, w - sw, CO[3])
      for (let x = sw; x + bw <= w; x += bw) {
        c.vline(x, y0 + 2, fh - 2, CO[4])
        const ox = x + 2, oy = y0 + 2, ow = bw - 2, oh = fh - 2, roll = r()
        if (roll < (o.rust ?? 0)) { c.rect(ox, oy, ow, oh, RU[1]); for (let k = ox + 1; k < ox + ow; k += 2) c.vline(k, oy, oh, RU[2]); c.hline(ox, oy, ow, RU[0]) }
        else if (roll < (o.rust ?? 0) + (o.holes ?? 0)) c.rect(ox, oy, ow, oh, "_")
        else { c.rect(ox, oy, ow, oh, DK2); c.hline(ox, oy, ow, DK); c.vline(ox, oy, oh, DK) }
      }
    }
    for (const y0 of gutted) { c.rect(sw + 1, y0 + 2, w - sw - 3, fh - 2, DK2); for (let x = sw + 4; x < w - 4; x += bw * 2) c.vline(x, y0 + 2, fh - 2, CO[2]) }
    c.rect(w - 2, 0, 2, h, CO[1]); c.vline(sw, 0, h, CO[2])
    let x = 0, lvl = 0
    while (x < w) {
      const seg = 2 + Math.floor(r() * 5)
      lvl = Math.max(0, Math.min(o.ruin ?? 16, lvl + Math.round((r() - 0.45) * (o.ruin ?? 16) * 0.6)))
      if (lvl > 0) c.rect(x, 0, seg, lvl, "_")
      c.hline(x, lvl, seg, CO[5])
      if (r() < 0.35 && lvl > 3) c.vline(x + 1, lvl - 2 - Math.floor(r() * 6), 6, RU[0])
      x += seg
    }
    if (o.vines) vines(c, r, 0, 0, w, h, o.vines, 50)
  }
}
sprite("tower_a", { w: 70, h: 200 }, tower(7, 70, 200, { rust: 0.14, holes: 0.08, ruin: 34, vines: 8 }))
sprite("tower_b", { w: 56, h: 170 }, tower(9, 56, 170, { holes: 0.16, ruin: 44, vines: 4 }))

sprite("smokestack", { w: 20, h: 150 }, (c) => {
  cyl(c, 3, 4, 14, 146, CO)
  for (const by of [10, 22]) cyl(c, 3, by, 14, 6, RU)
  cyl(c, 1, 0, 18, 4, CO); c.hline(1, 0, 18, CO[5])
  c.vline(12, 30, 116, CO[0]); c.vline(16, 30, 116, CO[0]); for (let y = 30; y < 146; y += 4) c.hline(13, y, 3, CO[0])
})
sprite("tank", { w: 64, h: 44 }, (c) => {
  cyl(c, 2, 10, 60, 34, CO)
  c.clip([0, 0, 64, 11], () => { c.ellipse(32, 11, 30, 9, CO[3]); c.ellipse(26, 9, 18, 5, CO[4]); c.ellipse(22, 8, 8, 2, CO[5]) })
  for (let y = 17; y < 44; y += 9) c.hline(2, y, 60, CO[2])
  c.line(6, 43, 40, 9, CO[0]); c.rect(10, 24, 18, 7, RU[1]); c.hline(10, 24, 18, RU[2])
})
sprite("smoke", { w: 100, h: 170 }, (c) => {
  const r = c.rng(77), puffs = []
  for (let i = 0; i < 50; i++) {
    const t = i / 49
    puffs.push([Math.round(70 - t * 40 + Math.sin(t * 5) * 8 + (r() - 0.5) * (8 + t * 28)), Math.round(164 - t * 140 + (r() - 0.5) * 10), Math.round(4 + t * 13 + r() * 5)])
  }
  mass(c, puffs, SM)
})
anim("pumpjack", { w: 72, h: 46, frames: 8, fps: 5 }, (c) => {
  const a = Math.sin(c.phase * Math.PI * 2) * 0.28, px_ = 34, py_ = 14
  const L = [px_ - Math.round(26 * Math.cos(a)), py_ + Math.round(26 * Math.sin(a))]
  const R2 = [px_ + Math.round(22 * Math.cos(a)), py_ - Math.round(22 * Math.sin(a))]
  const ang = c.phase * Math.PI * 2, cp = [56 + Math.round(Math.cos(ang) * 5), 34 + Math.round(Math.sin(ang) * 5)]
  c.rect(0, 42, 72, 4, CO[2]); c.hline(0, 42, 72, CO[4])
  c.rect(4, 36, 8, 6, CO[2]); c.vline(8, L[1] + 6, Math.max(1, 36 - L[1] - 6), DK)
  c.line(24, 42, px_, py_, RU[0], 3); c.line(44, 42, px_, py_, RU[1], 3)
  c.line(R2[0], R2[1], cp[0], cp[1], CO[0], 2)
  c.circ(56, 34, 6, CO[2]); c.circ(55, 33, 4, CO[3]); c.circ(cp[0], cp[1], 2, RU[1]); c.rect(52, 36, 10, 6, CO[2])
  c.line(L[0], L[1], R2[0], R2[1], YE[1], 4); c.line(L[0], L[1] - 1, R2[0], R2[1] - 1, YE[2])
  c.poly([L[0] - 5, L[1] - 6, L[0] + 3, L[1] - 4, L[0] + 2, L[1] + 7, L[0] - 3, L[1] + 7], YE[0])
  c.circ(px_, py_, 2, CO[0])
})

// ------------------------------------------------------------------ objetos de cena
sprite("sandbags", { w: 76, h: 30 }, (c) => {
  const rows = [[4, 24, 6], [8, 17, 5], [14, 10, 4]]
  for (const [x0, y, n] of rows) for (let i = 0; i < n; i++) {
    const cx = x0 + 6 + i * 12
    c.ellipse(cx, y + 1, 7, 4, SB[0]); c.ellipse(cx, y, 6, 3, SB[1]); c.ellipse(cx - 1, y - 1, 4, 2, SB[2]); c.hline(cx - 3, y - 2, 3, SB[3])
    c.px(cx + 6, y, SB[0]); c.px(cx - 6, y, SB[0])
  }
})
anim("drum_fire", { w: 22, h: 46, frames: 8, fps: 10 }, (c) => {
  cyl(c, 2, 24, 18, 22, RU); c.hline(2, 30, 18, RU[0]); c.hline(2, 39, 18, RU[0])
  c.ellipse(11, 24, 9, 2, DK); c.hline(3, 22, 16, RU[3])
  const k = c.phase * Math.PI * 2
  for (const [i, key] of [[0, FI[3]], [1, FI[2]], [2, FI[1]], [3, FI[0]]]) {
    const s = 1 - i * 0.22, hgt = Math.round((20 + Math.sin(k + i) * 3) * s)
    c.poly([11 - Math.round(8 * s), 24, 11 + Math.round(Math.sin(k * 2 + i) * 2), 24 - hgt, 11 + Math.round(8 * s), 24, 11 + Math.round(4 * s), 18 - Math.round(Math.sin(k) * 2), 11 - Math.round(3 * s), 20], key)
  }
  const sy = Math.round(((c.phase * 2) % 1) * 18)
  c.px(6 + (c.frame % 3), 10 - sy / 2, FI[1]); c.px(15 - (c.frame % 2), 4 + (18 - sy) / 3, FI[2])
})
sprite("tires", { w: 26, h: 22 }, (c) => {
  for (const [y, x] of [[16, 0], [10, 2], [4, 1]]) { c.ellipse(x + 12, y + 1, 12, 4, DK); c.ellipse(x + 12, y, 12, 3, DK2); c.ellipse(x + 12, y, 6, 1, DK); c.hline(x + 4, y - 2, 10, AS[2]) }
})
sprite("cone", { w: 10, h: 14 }, (c) => {
  c.poly([3, 0, 6, 0, 9, 12, 0, 12], YE[2]); c.poly([3, 0, 4, 0, 2, 12, 0, 12], YE[3]); c.rect(1, 5, 8, 2, PL[4]); c.rect(0, 12, 10, 2, DK2)
})
sprite("car_wreck", { w: 92, h: 34 }, (c) => {
  const body = [2, 18, 10, 15, 24, 14, 32, 3, 62, 3, 72, 14, 88, 16, 90, 27, 2, 27]
  c.poly(body, BL[1]); c.poly([2, 18, 10, 15, 24, 14, 32, 3, 62, 3, 60, 6, 34, 6, 27, 16, 4, 20], BL[2])
  c.hline(33, 3, 28, BL[3]); c.hline(10, 15, 14, BL[3])
  c.poly([34, 6, 46, 6, 46, 14, 28, 14], DK2); c.poly([48, 6, 60, 6, 69, 14, 48, 14], DK2); c.line(36, 7, 42, 13, GL[2])
  c.rect(2, 22, 88, 5, BL[0]); c.poly([6, 22, 18, 20, 30, 23, 44, 21, 58, 24, 76, 21, 88, 23, 88, 27, 6, 27], RU[1]); c.poly([40, 8, 50, 7, 54, 12, 42, 13], RU[2])
  c.vline(47, 15, 12, BL[0]); c.rect(80, 18, 8, 3, PL[4]); c.rect(3, 19, 4, 3, FI[3])
  for (const wx of [20, 72]) { c.ellipse(wx, 28, 8, 5, DK); c.ellipse(wx, 28, 4, 2, MT[1]); c.rect(wx - 9, 32, 18, 2, DK) }
  blob(c, 40, 3, 2, FO); c.px(55, 2, FO[2])
})
sprite("_rub0", { w: 12, h: 8 }, poly([0, 6, 3, 1, 9, 0, 11, 5, 8, 7, 2, 7], CO[2]), poly([1, 5, 3, 2, 8, 1, 6, 4], CO[4]), hline(3, 1, 5, CO[5]))
sprite("_rub1", { w: 9, h: 6 }, poly([0, 4, 3, 0, 7, 1, 8, 5, 1, 5], BR[2]), hline(3, 0, 4, BR[4]), hline(1, 5, 7, BR[0]))
sprite("_rub2", { w: 6, h: 4 }, rect(0, 1, 6, 3, CO[3]), hline(1, 1, 4, CO[5]), hline(0, 3, 6, CO[1]))
sprite("_rub3", { w: 5, h: 3 }, rect(0, 0, 5, 3, BR[2]), hline(0, 0, 5, BR[4]))
group("rubble", ["_rub0", "_rub1", "_rub2", "_rub2", "_rub3", "_rub3"])
sprite("_tuft0", { w: 5, h: 4 }, px(2, 0, FO[3]), vline(1, 1, 3, FO[2]), vline(3, 1, 3, FO[1]), hline(0, 3, 5, FO[1]))
sprite("_tuft1", { w: 3, h: 3 }, px(1, 0, FO[3]), hline(0, 1, 3, FO[2]), hline(0, 2, 3, FO[1]))
sprite("rubble_pile", { w: 70, h: 24 }, (c) => {
  c.poly([0, 24, 10, 12, 24, 5, 38, 3, 52, 9, 62, 15, 70, 24], CO[2])
  c.poly([6, 18, 14, 11, 24, 6, 36, 4, 30, 11, 18, 15], CO[3]); c.poly([16, 10, 24, 6, 32, 5, 26, 8], CO[4])
  c.line(40, 6, 46, -2, RU[0]); c.line(50, 10, 58, 4, RU[1])
}, scatter("rubble", 0, 0, 70, 24, 30, { on: "*", rflip: "x" }), scatter("_tuft*", 0, 0, 70, 24, 6, { on: CO }))

// ------------------------------------------------------------------ chão
function street(c) {
  const r = c.rng(29)
  // calçada em placas
  c.rect(0, GROUND, 640, 13, CO[3])
  for (let x = -((GROUND * 3) % 24); x < 640; x += 24) {
    const v = r(), k = v < 0.2 ? CO[2] : v < 0.85 ? CO[3] : CO[4]
    c.rect(x + 1, GROUND + 1, 23, 11, k); c.hline(x + 1, GROUND + 1, 23, up(CO, k)); c.vline(x, GROUND, 13, CO[1])
    if (r() < 0.3) { let cx = x + 4 + Math.floor(r() * 14), cy = GROUND + 2; while (cy < GROUND + 12) { c.px(cx, cy, CO[1]); cx += r() < 0.5 ? 1 : -1; cy++ } }
    if (r() < 0.35) c.hline(x, GROUND + 12, 3, FO[1])
  }
  c.hline(0, GROUND, 640, CO[1])
  // meio-fio
  c.rect(0, GROUND + 13, 640, 5, CO[2]); c.hline(0, GROUND + 13, 640, CO[5]); c.hline(0, GROUND + 14, 640, CO[4]); c.hline(0, GROUND + 17, 640, CO[0])
  for (let x = 0; x < 640; x += 30) if ((x / 30) % 4 !== 2) { c.rect(x, GROUND + 14, 15, 3, YE[1]); c.hline(x, GROUND + 14, 15, YE[2]) }   // pintura amarela gasta
  // asfalto: claro ao fundo, escuro perto (granulado esparso)
  const ay = GROUND + 18
  c.grad(0, ay, 640, 360 - ay, [AS[3], AS[2], AS[1]], "v", 0.7)
  c.noise(0, ay, 640, 360 - ay, AS[3], 0.015, 4, AS[2]); c.noise(0, ay, 640, 360 - ay, AS[0], 0.012, 5, AS[1])
  c.hline(0, ay, 640, AS[0]); c.hline(0, ay + 1, 640, AS[1])                                  // sombra do meio-fio
  // remendos de asfalto
  for (const [x, y, w, h] of [[60, 318, 50, 14], [400, 330, 70, 20], [250, 344, 40, 12]]) {
    const pp = [x, y + 2, x + 6, y, x + w - 8, y + 1, x + w, y + 4, x + w - 3, y + h, x + 4, y + h - 1]   // remendo irregular
    c.poly(pp, AS[1]); c.line(x, y + 2, x + 6, y, AS[3]); c.line(x + 6, y, x + w - 8, y + 1, AS[3])
  }
  // faixa central apagada
  for (let x = 6; x < 640; x += 46) if (r() > 0.2) {                                          // faixa gasta: falhas, não pontilhado
    c.rect(x, 334, 28, 2, PL[2]); c.hline(x, 334, 28, PL[3])
    for (let k = 0; k < 3; k++) c.rect(x + Math.floor(r() * 24), 334, 2 + Math.floor(r() * 4), 2, AS[2])
  }
  // rachaduras ramificadas
  for (let i = 0; i < 12; i++) {
    let cx = Math.floor(r() * 640), cy = ay + 6 + Math.floor(r() * 46)
    for (let s = 0; s < 20 + r() * 30; s++) {
      c.px(cx, cy, AS[0]); c.px(cx, cy - 1, AS[3])
      if (r() < 0.12) { let bx = cx, by = cy; for (let t = 0; t < 8; t++) { c.px(bx, by, AS[0]); bx++; by += r() < 0.5 ? 1 : 0 } }
      cx++; cy += r() < 0.35 ? (r() < 0.5 ? -1 : 1) : 0
    }
  }
  // bueiro
  c.ellipse(500, 322, 12, 3, AS[0]); c.ellipse(500, 321, 11, 2, MT[1]); for (let k = -8; k <= 8; k += 3) c.vline(500 + k, 320, 3, MT[0]); c.hline(491, 320, 18, MT[3])
  // mancha de óleo (iridescente)
  c.ellipse(330, 342, 20, 4, DK2); c.ellipse(326, 341, 10, 2, AS[0]); c.px(322, 341, AW[2]); c.px(330, 342, YE[1]); c.px(336, 341, BL[2])
  // poças refletindo o céu
  for (const [x, y, w] of [[150, 350, 26], [590, 340, 18]]) { c.ellipse(x, y, w, 3, SKY[3]); c.ellipse(x - 4, y - 1, w - 10, 1, SKY[6]); c.hline(x + 6, y + 2, 8, SKY[2]) }
}

// ------------------------------------------------------------------ nuvens
function cloud(c, r, cx, cy, w, h) {
  const n = Math.round(w / 8), puffs = []
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1 || 1), bell = Math.sin(t * Math.PI)
    puffs.push([Math.round(cx - w / 2 + t * w + (r() - 0.5) * 6), Math.round(cy - bell * h * 0.55 + r() * 4), Math.round(h * (0.22 + bell * 0.45) + r() * 4)])
  }
  const base = cy + Math.round(h * 0.25), hiLine = cy - h * 0.12
  c.clip((px_, py_) => py_ < base, () => {
    for (const [x, y, rad] of puffs) c.circ(x, y + 2, rad, CL[0])                      // barriga em sombra
    for (const [x, y, rad] of puffs) c.circ(x, y, rad, CL[1])
    for (const [x, y, rad] of puffs) c.circ(x - 1, y - 2, rad - 1, CL[2])
    for (const [x, y, rad] of puffs) if (y < hiLine) c.circ(x - 2, y - 4, Math.round(rad * 0.62), CL[3])   // luz só no topo
    for (const [x, y, rad] of puffs) if (y < hiLine - h * 0.15 && rad > 8) c.circ(x - 3, y - 6, Math.round(rad * 0.3), CL[4])
  })
}

// ------------------------------------------------------------------ cena
scene("suburbio", { w: 640, h: 360, layers: true },
  layer("sky", grad(0, 0, 640, GROUND, SKY.join(""), "v", 0),
    circ(96, 64, 14, SUN[1]), circ(96, 64, 12, SUN[0])),

  layer("clouds", (c) => {
    const r = c.rng(5)
    cloud(c, r, 260, 70, 120, 40); cloud(c, r, 520, 96, 170, 64); cloud(c, r, 400, 40, 70, 18); cloud(c, r, 40, 140, 90, 30)
  }),
  layer("far", (c) => skyline(c), stamp("smoke", 330, 92)),

  layer("mid",
    stamp("tower_a", 200, GROUND - 200 - 6, { swap: HAZE_MID }),
    stamp("tower_b", 452, GROUND - 170 - 8, { swap: HAZE_MID, flip: "x" }),
    stamp("smokestack", 300, GROUND - 150 - 4, { swap: HAZE_MID }),
    stamp("smokestack", 326, GROUND - 120 - 4, { swap: HAZE_MID }),
    stamp("tank", 350, GROUND - 48, { swap: HAZE_MID }),
    stamp("tank", 280, GROUND - 40, { swap: HAZE_MID, flip: "x" }),
    stamp("pumpjack", 400, GROUND - 50, { swap: HAZE_MID })),

  layer("near",
    (c) => pharmacy(c, -6, 170),
    (c) => corrugated(c, 164, 40, 46),
    (c) => station(c, 206),
    (c) => apartment(c, 438, 206),
    (c) => powerPole(c, 196, [[-20, 196, 14], [700, 188, 30]]),
    stamp("tires", 404, GROUND - 22), stamp("cone", 392, GROUND - 14), stamp("cone", 158, GROUND - 13, { rot: 90 })),
  layer("ground", (c) => street(c),
    scatter("_tuft*", 0, GROUND - 3, 640, 6, 50, { rflip: "x" })),
  layer("shadows", { shade: true },
    rect(0, GROUND, 640, 2, "*"),                                                                  // oclusão rente às fachadas
    poly([164, GROUND, 164, GROUND + 6, 196, GROUND + 12, 206, GROUND + 12], "*"),                 // farmácia sobre a calçada
    poly([197, GROUND + 1, 203, GROUND + 1, 240, GROUND + 22, 232, GROUND + 22], "*"),             // poste
    poly([236, GROUND + 1, 246, GROUND + 1, 262, GROUND + 12, 250, GROUND + 12], "*"),             // pilares do posto
    poly([364, GROUND + 1, 374, GROUND + 1, 390, GROUND + 12, 378, GROUND + 12], "*"),
    ellipse(147, GROUND + 20, 13, 2, "*"), ellipse(433, GROUND + 20, 13, 2, "*"),                  // tambores
    ellipse(522, GROUND + 37, 46, 3, "*"), ellipse(168, GROUND + 44, 40, 3, "*"),                          // carro, sacos
    ellipse(421, GROUND, 15, 2, "*"), ellipse(28, GROUND + 18, 36, 3, "*"), ellipse(630, GROUND + 16, 34, 3, "*")),
  layer("props",
    stamp("rubble_pile", -8, GROUND - 6), stamp("rubble_pile", 594, GROUND - 8, { flip: "x", seed: 3 }),
    stamp("car_wreck", 470, GROUND + 4),
    stamp("drum_fire", 132, GROUND - 26), stamp("drum_fire", 418, GROUND - 26, { delay: 300 }),
    stamp("sandbags", 126, GROUND + 14),
    scatter("rubble", 0, GROUND + 18, 640, 10, 24, { rflip: "x" }),
    scatter("rubble", 0, 350, 640, 10, 16, { rflip: "x", seed: 2 }),
    stamp("rubble_pile", -14, 344), stamp("rubble_pile", 600, 342, { flip: "x", seed: 2 })),
  glow(SUN.join(""), { r: 90, strength: 0.42 }),
  glow(FI.join(""), { r: 18, strength: 0.45 }),
)
