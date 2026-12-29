const AUTO_OPEN = 0.95
const STORE_DOOR = [12.971, 15.093], STORE_OPEN = 0
const TOP = 2.6
const box = (b, mat, x) => ({ type: 'box', box: b, mat, ...x })
let BLIND = new URLSearchParams(location.search).get('blind') === 'up' ? 'up' : 'down'
const BL = { top: 2.58, head: 0.1, depth: 0.1, bottom: 0.03, rail: 0.035, rolled: 0.06, max: 1.8, gap: 0.006 }
const blindLine = (id, a, b, n) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.ceil(L / BL.max), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], out = []
  const at = (s, d) => [a[0] + t[0] * s + n[0] * d, a[1] + t[1] * s + n[1] * d]
  const slab = (id2, s0, s1, d, h0, h1, mat) => ({ type: 'prism', id: id2, mat, pts: [at(s0, -d), at(s1, -d), at(s1, d), at(s0, d)], h: [h0, h1] })
  const hb = BL.top - BL.head
  for (let i = 0; i < k; i++) {
    const s0 = (L / k) * i + BL.gap / 2, s1 = (L / k) * (i + 1) - BL.gap / 2
    out.push(slab(id + ' 헤드레일', s0, s1, BL.depth / 2, hb, BL.top, 'rubber'))
    for (const [st, low] of [['내림', BL.bottom], ['올림', hb - BL.rolled]]) {
      out.push(slab(id + ' 원단(' + st + ')', s0 + 0.003, s1 - 0.003, 0.004, low + BL.rail, hb, 'rubber'))
      out.push(slab(id + ' 하단바(' + st + ')', s0 + 0.003, s1 - 0.003, 0.012, low, low + BL.rail, 'rubber'))
    }
  }
  return out
}
const D = 0.2, R2 = Math.SQRT1_2
const BLINDS = [
  ...[[48.0, 51.55], [51.76, 55.04], [55.54, 62.94], [63.44, 70.84], [71.34, 78.69]].flatMap(([a, b]) => blindLine('동쪽 창 블라인드', [a, 16.4 - D], [b, 16.4 - D], [0, -1])),
  ...[[67.41, 70.84], [71.34, 78.74], [79.24,82.135 - D / R2 + (-0.6 + D)]].flatMap(([a, b]) => blindLine('서쪽 창 블라인드', [a, -0.6 + D], [b, -0.6 + D], [0, 1])),
  ...blindLine('만입부 창 블라인드', [63.82, 2.0 + D], [66.6 + D, 2.0 + D], [0, 1]),
  ...blindLine('만입부 창 블라인드', [66.6 + D, 0.3], [66.6 + D, 2.0 + D - 0.005], [1, 0]),
  ...blindLine('사선창 블라인드', [82.135 - D / R2 + (-0.6 + D), -0.6 + D], [87.5 - D, 87.5 - D - (82.135 - D / R2)], [-R2, R2]),
  ...[[87.5 - D - (82.135 - D / R2), 7.64], [8.14, 11.71]].flatMap(([a, b]) => blindLine('남쪽 창 블라인드', [87.5 - D, a], [87.5 - D, b], [-1, 0])),
]
{
  const show = () => {
    const P = window.__pl; if (!P || !P.scene) return
    const want = BLIND === 'down' ? '(내림)' : '(올림)', other = BLIND === 'down' ? '(올림)' : '(내림)'
    P.scene.traverse((o) => { if (!o.name) return; if (o.name.endsWith(want)) o.visible = true; else if (o.name.endsWith(other)) o.visible = false })
    P.draw && P.draw()
  }
  const wait = setInterval(() => { const P = window.__pl; if (P && P.error) clearInterval(wait); if (P && P.ready) { clearInterval(wait); show(); if (!new URLSearchParams(location.search).has('still')) button() } }, 100)
  const button = () => {
    const b = document.createElement('button')
    const label = () => { b.textContent = BLIND === 'down' ? '블라인드: 내림 (누르면 올림)' : '블라인드: 올림 (누르면 내림)' }
    b.style.cssText = 'position:fixed;left:20px;top:18px;z-index:30;border:0;border-radius:6px;padding:8px 12px;font:inherit;font-size:13px;background:#222;color:#fff;cursor:pointer'
    b.onclick = () => { BLIND = BLIND === 'down' ? 'up' : 'down'; show(); label(); try { const s = new URLSearchParams(location.search); s.set('blind', BLIND); history.replaceState(null, '', '?' + s) } catch (e) {} }
    label(); document.body.append(b)
  }
}
const LINES = [
  [14.438, 51.743, 78.672], [11.84, 51.743, 78.672], [9.241, 51.743, 87.24], [6.642, 51.743, 87.24],
  [4.042, 63.8, 82.6], [4.042, 83.28, 85.8], [1.441, 66.86, 83.2],
]
{
  const L = window.LIGHTS, busy = L.items.filter((o) => /ac_|diff|spr/.test(o.k)), R = { ac_cassette: 0.48, diffuser: 0.15, sprinkler: 0.05 }
  const hall = (o) => o.u < 51.6 && o.v < 11.66
  L.items = L.items.filter((o) => !/^(linear|down)$/.test(o.k) || hall(o))
  L.kinds.line_pt = { w: 0.03, d: 0.03, lumen: 95 }, L.kinds.down6 = { w: 0.16, d: 0.16, round: true, lumen: 0.64 }
  LINES.forEach(([v, a, b], i) => {
    L.kinds['line' + i] = { w: b - a, d: 0.05, trim: 0.008, lumen: 0 }
    L.items.push({ k: 'line' + i, u: (a + b) / 2, v })
    const n = Math.round((b - a) / 0.6), t = (b - a) / n
    for (let q = 0; q < n; q++) L.items.push({ k: 'line_pt', u: a + (q + 0.5) * t, v })
  })
  for (const [v, a, b, t] of [[13.16, 52.53, 78.2, 1.2], [10.38, 52.53, 86.8, 1.2], [7.9, 52.54, 86.8, 2.4]])
    for (let u = a; u < b; u += t) if (!busy.some((o) => Math.abs(o.u - u) < R[o.k] + 0.1 && Math.abs(o.v - v) < R[o.k] + 0.1)) L.items.push({ k: 'down6', u, v })
  for (const [u, v] of [[48.9, 12.75], [50.5, 12.75], [48.9, 15.05], [50.5, 15.05]]) L.items.push({ k: 'down6', u, v })
}
window.EDIT = {
  ceiling: 2.591, vTop: 2.55,
  ceilingAt: (u, v) => (u < 51.6 && v < 11.66 ? 2.78 : 2.591),
  lumenAt: (l) => (l.u < 51.6 && l.v < 11.66 ? 3 : 1),
  lightIn: (l) => l.u > 48.4,
  flatCeiling: [[2.7, 2.98, 2.591, 51.7, 88, -1, 17], [2.7, 2.98, 2.591, 47.6, 51.8, 11.66, 17]],
  sinkFloor: [-0.06, 0.003, 0.03],
  moveFrame: [{ u: [81.95, 87.32], v: [-0.45, 4.93], diff: [82.19, 82.6], by: [-0.105, 0.105] }],
  snapCeiling: 1.3,
  whiteWalls: true,
  remove: [
    ...[[55.3, 7.9], [63.2, 7.9]].map(([u, v]) => ({ id: '도면에 없는 기둥 ' + u, box: [u - 0.25, u + 0.25, v - 0.25, v + 0.25, -0.3, 3.4], g: ['floor', 'struct', 'wall', 'frame'], mat: /^paint/ })),
    { id: '도면에 없는 복도 함', box: [48, 51.55, 11.2, 11.7, 0.15, 2.4], g: ['wall'], mat: /^(powderCoat|steelWhite|alu|stainless|rubberDark|paintWhite|emit)/ },
    { id: '검은 걸레받이', box: [47, 88, -1, 17, -0.05, 0.11], g: ['wall'], mat: /^rubberDark/ },
    { id: '걸레받이 윗선', box: [47, 88, -1, 17, 0.08, 0.106], g: ['wall'], mat: /^powderCoat/ },
    { id: '바닥 실선', box: [47.7, 53.2, 8, 16.3, 0.0003, 0.0054], g: ['wall'], mat: /^paintMatte/ },
    { id: '복도 손잡이 벽(도면 면으로 다시 세움)', box: [47.8, 49.8, 5.9, 9.25, -0.1, 2.8], g: ['wall'], mat: /^paint/, vertical: true },
    ...[68.13, 69.53, 72.08, 73.47, 76.02, 77.42, 79.98, 80.83].map((u) => ({ id: '서쪽 창 흰 띠 ' + u, box: [u - 0.12, u + 0.12, -0.57, -0.53, -0.1, 4.5], g: ['frame'], mat: /^powderCoat/, vertical: true })),
    ...[[51.73, 54.96, 5.985, 6.03], [51.735, 51.78, 5.9, 11.7], [51.53, 51.566, 5.85, 11.6], [47.755, 47.8, 11.6, 16.4]].map((b, i) => ({ id: '돌출 걸레받이 ' + (i + 1), box: [...b, -0.05, 0.112], g: ['wall'], mat: /^paint/ })),
    { id: '북쪽 안 쓰는 곳', box: [20, 47.44, -3, 45, -7, 7], g: ['wall', 'struct', 'frame', 'floor', 'furniture'], any: true },
    { id: '동쪽 외벽 바깥 조각', box: [40, 90, 16.6, 45, -7, 7], any: true },
    { id: '서쪽 외벽 바깥 날개', box: [40, 90, -3, -0.64, -7, 7], any: true },
    { id: '출입구 양개문', box: [51.45, 52.75, 8.78, 10.98, -0.1, 2.4], g: ['wall', 'frame'], vertical: true },
    { id: '문 옆 잔해(복도 쪽)', box: [51.3, 51.567, 8.3, 8.8, 0.005, 2.75], g: ['wall', 'frame'] },
    { id: '문 옆 잔해(실 쪽)', box: [51.738, 52.75, 10.9, 11.75, 0.005, 2.55], g: ['wall', 'frame'] },
    { id: '소화전함(옮김)', box: [47.765, 48.05, 14.55, 15.2, 0.01, 2.5], g: ['wall'] },
    { id: '계단실 열린 문짝', box: [86.4, 86.6, 12.0, 13.1, -0.1, 2.5], g: ['wall'], vertical: true },
  ],
  keepExt: [[47.3, 87.62, -0.7, 16.6, -0.1, 3.05]],
  outline: 0.45,
  block: [[[47.72, 16.38], [78.45, 16.38], [78.45, 16.5], [87.5, 16.5], [87.5, 5.43], [81.52, -0.55], [66.6, -0.55], [66.6, 2], [63.8, 2], [63.8, -0.55], [47.72, -0.55], [47.72, 16.38]]],
  add: [
    ...[[47.75, 51.5, 11.6, 16.396], [51.5, 55.1, 5.9, 16.396], [55.1, 63.36, 3.9, 16.396], [63.36, 63.796, -0.596, 16.396], [63.796, 66.604, 2.004, 16.396], [66.604, 79.1, -0.596, 16.396], [79.1, 81.53, -0.596, 12]].map(([a, b, c, d]) => box([a, b, c, d, -0.015, -0.001], 'floor')),
    ...[[47.8, 51.65, 9, 11.6], [49.6, 51.65, 5.8, 9]].map(([a, b, c, d]) => box([a, b, c, d, -0.015, -0.0005], 'tile')),
    { type: 'quad', id: '사선창 바닥', pts: [[81.53, -0.596], [87.496, 5.361], [87.496, 12], [81.53, 12]], h: -0.001 },
    ...[[47.75, 48.2], [51.35, 51.95], [55.3, 55.9], [59.25, 59.85], [62.6, 63.2], [66.55, 67.15], [70.5, 71.1], [74.45, 75.05], [78.4, 79.35]].map(([a, b]) => box([a + 0.06, b - 0.06, 16.36, 16.54, -0.04, 2.98], 'white')),
    ...[[47.4, 48], [51.35, 51.95], [55.3, 55.9], [59.25, 59.85], [63.25, 63.79], [66.61, 67.15], [70.5, 71.1], [74.45, 75.05], [78.4, 79], [81.3, 81.85]].map(([a, b]) => box([a + 0.06, b - 0.06, -0.74, -0.56, -0.04, 2.98], 'white')),
    ...[[5.1, 5.6], [7.95, 8.45], [11.5, 12.05], [15.5, 16.5]].map(([c, d]) => box([87.46, 87.64, c + 0.06, d - 0.06, -0.04, 2.98], 'white')),
    { type: 'autodoor', id: '자동문', from: [51.65, 8.78], to: [51.65, 10.97], h: 2.04, open: AUTO_OPEN },
    box([51.565, 51.735, 8.6, 8.78, 0, 2.8], 'wall'), box([51.565, 51.735, 10.97, 11.06, 0, 2.8], 'wall'), box([51.565, 51.735, 8.78, 10.97, 2.2, 2.8], 'wall'),
    box([51.558, 51.6, 5.9, 8.78, 0, 2.8], 'wall'), box([51.558, 51.6, 10.97, 11.6, 0, 2.8], 'wall'), box([51.7, 51.743, 5.97, 8.78, 0, TOP], 'wall'), box([51.7, 51.743, 10.97, STORE_DOOR[0], 0, TOP], 'wall'),
    box([51.74, 54.95, 5.9, 5.993, 0, TOP], 'wall'), box([47.7, 47.764, 11.66, 16.34, 0, TOP], 'wall'),
    box([51.58, 51.735, 11.06, STORE_DOOR[0], 0, TOP], 'wall'), box([51.58, 51.743, STORE_DOOR[1], 16.37, 0, TOP], 'wall'), box([51.58, 51.743, ...STORE_DOOR, 2.15, TOP], 'wall'),
    { type: 'door', id: '창고문', from: [51.6625, STORE_DOOR[0]], to: [51.6625, STORE_DOOR[1]], h: 2.1, leaves: 2, open: STORE_OPEN, swing: 1, mat: 'ink', frame: 'ink' },
    box([47.75, 47.88, 9.0, 11.7, 0, 2.8], 'wall'), box([49.6, 51.6, 5.76, 5.9, 0, 2.8], 'wall'),
    box([47.8, 51.58, 5.8, 11.64, 2.78, 2.84], 'ceiling'),
    box([63.5, 63.8, 1.96, 2.2, 0, TOP], 'wall'), box([47.74, 47.97, 16.33, 16.53, -0.05, 2.97], 'white'),
    { type: 'prism', id: '사선창 서쪽 끝', pts: [[81.5, -0.565], [81.94, -0.125], [82.08, -0.265], [81.78, -0.565]], h: [-0.04, 2.98] },
    { type: 'prism', id: '사선창 남쪽 끝', pts: [[87.03, 4.965], [87.455, 5.39], [87.62, 5.39], [87.62, 5.27], [87.17, 4.82]], h: [-0.04, 2.98] },
    box([63.4, 63.8, -0.56, 1.97, -0.04, 2.98], 'white'), box([63.4, 63.8, -0.56, 2.2, 2.98, 4.4], 'white', { top: true }), box([66.625, 66.66, -0.56, 2.0, 2.612, 4.4], 'white', { top: true }),
    box([63.4, 63.506, 2.2, 4.25, 0, TOP], 'wall'),
    ...[[66.6, 81.85, -0.72, -0.604], [47.75, 78.5, 16.404, 16.52]].map(([a, b, c, d]) => box([a, b, c, d, -0.2, -0.03], 'white')), box([87.504, 87.6, 5.1, 11.8, -0.2, -0.03], 'white'),
    box([55.61, 61.94, 3.72, 3.922, 0, TOP], 'wall'),
    { type: 'door', id: 'EPS문', from: [61.94, 3.885], to: [62.76, 3.885], h: 2.1, depth: 0.09 }, box([62.76, 62.9, 3.74, 3.922, 0, TOP], 'wall'), box([61.94, 62.76, 3.74, 3.922, 2.15, TOP], 'wall'),
    box([78.69, 85.5, 11.72, 12.09, 0, TOP], 'wall'), box([78.69, 79.1, 12.09, 16.37, 0, TOP], 'wall'),
    { type: 'door', id: '계단실문', from: [85.5, 11.96], to: [86.6, 11.96], h: 2.15 }, box([85.5, 86.6, 11.72, 12.09, 2.2, TOP], 'wall'), box([86.6, 87.46, 11.72, 12.09, 0, TOP], 'wall'),
    box([78.672, 78.7, 11.88, 12.9, 0.3, 2.1], 'steel', { id: '옥내소화전' }), box([78.66, 78.673, 11.905, 12.875, 0.325, 2.075], 'sus', { id: '옥내소화전' }), box([78.635, 78.661, 11.96, 11.985, 1.1, 1.28], 'steel', { id: '옥내소화전' }),
    ...[[63.56, 66.84, 2, 2.7], [63.5, 63.86, 2.2, 4.3], [66.54, 67.4, -0.6, 2.7], [61.4, 62.95, 3.8, 4.8]].map((b) => box([...b, 2.595, 2.61], 'ceiling')),
    { type: 'prism', id: '사선창 천장 받침', mat: 'ceiling', pts: [[81.1, -0.6], [81.53, -0.6], [87.5, 5.37], [87.5, 6.2]], h: [2.595, 2.61] },
    box([47.55, 47.74, -0.56, 16.36, -0.04, TOP], 'white'), box([79.35, 86.65, 16.38, 16.54, -0.04, TOP], 'white'),
    box([47.8, 49.72, 9.05, 9.17, 0, 2.8], 'wall'), box([49.6, 49.72, 5.88, 9.05, 0, 2.8], 'wall'), box([47.8, 51.58, 11.585, 11.66, 0, 2.8], 'wall'),
    ...BLINDS,
    box([70.795, 71.385, 16.04, 16.395, 0, 2.59], 'white'),
  ],
  envAt: [69, 8],
  views: [
    { id: 'blindE', name: '블라인드 · 동쪽 창', eye: [57.81, 11.03, 1.6], look: [62, 16.4, 1.36], fov: 70 },
    { id: 'blindW', name: '블라인드 · 서쪽 창', eye: [67.76, 10.09, 1.6], look: [72, -0.6, 1.3], fov: 70 },
    { id: 'blindR', name: '블라인드 · 만입부', eye: [63.77, 4.81, 1.6], look: [65.84, 2.0, 0.9], fov: 70 },
    { id: 'blindS', name: '블라인드 · 사선 · 남쪽 창', eye: [76.5, 9, 1.6], look: [86, 5, 1.3], fov: 70 },
    { id: 'entry', name: '입구에서', eye: [52.8, 9.9, 1.6], look: [70, 8.6, 1.3], fov: 70 },
    { id: 'door', name: '자동문 · 창고', eye: [58.6, 11.4, 1.6], look: [51.7, 12.1, 1.25], fov: 72 },
    { id: 'store', name: '창고 안', eye: [50.9, 15.6, 1.6], look: [48.6, 12.2, 1.2], fov: 78 },
    { id: 'hall', name: '복도에서', eye: [48.7, 10.3, 1.6], look: [53, 9.9, 1.35], fov: 72 },
    { id: 'mid', name: '가운데', eye: [66, 12, 1.6], look: [82, 4, 1.3], fov: 66 },
    { id: 'diag', name: '사선창', eye: [76.5, 7.5, 1.6], look: [85, 2, 1.3], fov: 70 },
    { id: 'corner', name: '남쪽 끝에서', eye: [85.5, 9.8, 1.6], look: [60, 7, 1.3], fov: 66 },
    { id: 'ceil', name: '천장', eye: [58, 13, 1.4], look: [72, 6, 3], fov: 70 },
    { id: 'rcp', name: '천장 평면', rcp: true, center: [67.5, 8], span: [24, 46] },
    { id: 'plan', name: '평면', plan: true, center: [67.5, 8], span: [24, 46] },
    { id: 'bird', name: '조감', bird: true, center: [67, 7], eye: [88, -26, 34] },
  ],
}