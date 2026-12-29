let BLIND = new URLSearchParams(location.search).get('blind') === 'up' ? 'up' : 'down'
const FOLD_1 = [0, 0, 0]
const FOLD_2 = [0, 0, 0, 0]
const STORE = { u0: 43.357, u1: 43.51, door: [3.252, 5.454], h: 2.1 }
const STORE_DOWN = [[46.662, 4.406], [46.662, 7.356], [46.4, 1.46]]
const TV_AXIS = 23.9
const TV_GAP = 10.6
const FOLD2_START = 16.0, FOLD2_END = STORE.u0
const BL = { top: 2.78, head: 0.1, depth: 0.1, bottom: 0.03, rail: 0.035, rolled: 0.06, max: 1.8, gap: 0.006 }
const blinds = (id, axis, at, a, b) => {
  const n = Math.ceil((b - a) / BL.max), w = (b - a) / n, out = []
  const box = (p, q, c0, c1, h0, h1) => axis === 'u' ? [c0, c1, p, q, h0, h1] : [p, q, c0, c1, h0, h1]
  const hb = BL.top - BL.head
  for (let i = 0; i < n; i++) {
    const p = a + w * i + BL.gap / 2, q = a + w * (i + 1) - BL.gap / 2
    out.push({ type: 'box', id: id + ' 헤드레일', box: box(p, q, at - BL.depth / 2, at + BL.depth / 2, hb, BL.top), mat: 'white' })
    for (const [st, low] of [['내림', BL.bottom], ['올림', hb - BL.rolled]]) {
      out.push({ type: 'box', id: id + ' 원단(' + st + ')', box: box(p + 0.003, q - 0.003, at - 0.004, at + 0.004, low + BL.rail, hb), mat: 'white' })
      out.push({ type: 'box', id: id + ' 하단바(' + st + ')', box: box(p + 0.003, q - 0.003, at - 0.012, at + 0.012, low, low + BL.rail), mat: 'white' })
    }
  }
  return out
}
const BLINDS = [
  ...blinds('전시존 북쪽 창 블라인드', 'u', -0.48, 11.85, 35.95),
  ...[[-0.45, 3.35], [3.95, 7.3], [7.9, 11.25], [11.85, 15.25]].flatMap(([a, b]) => blinds('전시존 동쪽 창 블라인드', 'v', 36.03, a, b)),
  ...blinds('폴딩도어1 블라인드', 'u', 16.8, 11.85, 35.2),
  ...[[15.85, 27.98], [31.27, STORE.u0 - 0.01], [STORE.u1 + 0.01, 47.0]].flatMap(([a, b]) => blinds('굿즈 서쪽 창 블라인드', 'v', -0.48, a, b)),
  ...blinds('굿즈 ㄷ자 창 블라인드', 'u', 27.96, 0.44, 2.245),
  ...blinds('굿즈 ㄷ자 창 블라인드', 'v', 2.24, 27.955, 31.295),
  ...blinds('굿즈 ㄷ자 창 블라인드', 'u', 31.29, 0.44, 2.245),
  ...[0, 1, 2, 3].flatMap((i) => { const p = FOLD2_START + 0.1, w = (FOLD2_END - 0.1 - p) / 4; return blinds('폴딩도어2 블라인드', 'v', 8.97, p + w * i, p + w * (i + 1)) }),
]
{
  const show = () => {
    const P = window.__pl; if (!P || !P.scene) return false
    const want = BLIND === 'down' ? '(내림)' : '(올림)', other = BLIND === 'down' ? '(올림)' : '(내림)'
    P.scene.traverse((o) => { if (!o.name) return; if (o.name.endsWith(want)) o.visible = true; else if (o.name.endsWith(other)) o.visible = false })
    P.draw && P.draw(); return true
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
const ST = { u: 4.24, v: TV_AXIS, gap: 0.955, s: 0.45, body: 0.37, h: 0.45, in: 0.012 }
const STOOLS = [0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3, 4, 5].flatMap((j) => {
  const u = ST.u + i * ST.gap, v = ST.v + (i % 2 ? 1 : -1) * ST.gap / 4 + (j - 2.5) * ST.gap, r = ST.s / 2, q = r - 0.004
  return [
    { type: 'box', id: '쿠션스툴 받침', box: [u - r + ST.in, u + r - ST.in, v - r + ST.in, v + r - ST.in, 0, 0.012], mat: 'dark' },
    { type: 'box', id: '쿠션스툴 몸체', box: [u - r, u + r, v - r, v + r, 0.012, ST.body], mat: 'stoolBody' },
    { type: 'box', id: '쿠션스툴 쿠션', box: [u - q, u + q, v - q, v + q, ST.body, ST.h], mat: 'stoolCushion', r: 0.022 },
  ]
}))
const DOOR_H = 2.7
const bays = (id, a, b, open, fold, panels) => open.map((o, i) => {
  const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  return { type: 'folding', id: id + '-' + (i + 1), from: p(i / open.length), to: p((i + 1) / open.length), h: DOOR_H, panels, open: o, fold, mat: 'white' }
})
const wall = { g: ['wall', 'struct', 'frame', 'light'], vertical: true }
const BZ = { u0: 34.09, u1: 34.242, uc: 34.166, r3: [51.576, 51.736, 51.656], s: 47.955, p1: [29.557, 29.703], p2: [23.157, 23.303], p3: [16.75, 16.902], p4: 11.746 }
const front = (id, u, v, doors) => { const a = v[0], b = v[v.length - 1]; return { type: 'glassfront', id, from: [u, b], to: [u, a], posts: v.map((x) => x - b), doors: doors.map(([p, q, o]) => ({ a: q - b, b: p - b, ...o })) } }
const FB_KEEP = ([u, v]) => v > 11 ? (u < 3 || v < 14 || v > 33) : (v < 3 || u < 19 || u > 46)
const SPLIT = { v: 23.64, gap: 0.3, t: 0.1, show: new URLSearchParams(location.search).get('split') === '1' }
{
  const L = window.LIGHTS
  L.items = L.items.flatMap((o) => {
    if (o.v < 11.8 || o.u > 17) return [o]
    if (o.k === 'line_pt') return Math.abs(o.v - SPLIT.v) < SPLIT.gap ? [] : [o]
    if (o.k !== 'line' || !(o.d > 20)) return [o]
    const a = o.v - o.d / 2, b = o.v + o.d / 2
    return [[a, SPLIT.v - SPLIT.gap], [SPLIT.v + SPLIT.gap, b]].map(([p, q]) => ({ ...o, v: (p + q) / 2, d: q - p }))
  })
}
{
  const L = window.LIGHTS, end = STORE.u0 - 0.53
  const goods = (o) => o.u > 15.6 && o.u < 49.7 && o.v < 9.1
  L.items = L.items.filter((o) => !(o.k === 'line_pt' && goods(o) && o.u > end)).map((o) => {
    if (o.k !== 'line' || !goods(o)) return o
    const a = o.u - o.w / 2
    return { ...o, u: (a + end) / 2, w: end - a }
  })
  for (const [u, v] of STORE_DOWN) L.items.push({ k: 'down6', u, v })
}
const FB_LIST_261218 = [
  [2.135, 33.596, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [5.633, 33.596, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [9.131, 33.596, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [12.636, 33.596, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [2.135, 29.644, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [5.633, 29.644, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [9.131, 29.644, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [12.636, 29.644, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [2.135, 25.699, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [5.633, 25.699, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [9.131, 25.699, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [12.636, 25.699, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [2.135, 21.747, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [5.633, 21.747, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [9.131, 21.747, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [12.636, 21.747, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [2.135, 17.795, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [5.633, 17.795, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [9.131, 17.795, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [12.636, 17.795, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [2.135, 13.85, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [5.633, 13.85, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [9.131, 13.85, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [12.636, 13.85, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [18.375, 2, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [21.88, 2, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [25.378, 2, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [33.901, 2, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [37.399, 2, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [40.904, 2, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [44.907, 2, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [18.375, 5.946, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [21.88, 5.946, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [25.378, 5.946, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [28.877, 5.946, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [32.375, 5.946, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [35.88, 5.946, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [39.378, 5.946, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [42.877, 5.946, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
  [46.375, 5.946, 0.2, 0.2, 'SYSTEM BOX – CONCRETE TYPE (원형), 전열 2구 + 모듈러 2구'],
].filter(FB_KEEP)
const FLOORBOX_261218 = FB_LIST_261218.flatMap(([u, v], i) => [
  { type: 'box', id: '플로어박스 견본 테 ' + i, box: [u - 0.004, u + 0.004, v - 0.004, v + 0.004, -0.001, 0.0015], mat: 'fbRim' },
  { type: 'box', id: '플로어박스 견본 덮개 ' + i, box: [u - 0.004, u + 0.004, v + 0.004, v + 0.012, -0.001, 0.0015], mat: 'fbCover' },
])
{
  const put = () => {
    const P = window.__pl; if (!P || !P.ready || !P.THREE) return false
    const T = P.THREE, find = (id) => { let m = null; P.scene.traverse((o) => { if (!m && o.name === id) o.traverse((c) => { if (!m && c.isMesh) m = c }) }); return m }
    const cyl = (src, r, h) => {
      const geo = new T.CylinderGeometry(r, r, h, 64), n = geo.attributes.position.count, a = src.geometry.attributes.irr, s = [0, 0, 0]
      for (let k = 0; k < a.count; k++) for (let j = 0; j < 3; j++) s[j] += a.array[k * 3 + j] / a.count
      const irr = new Float32Array(n * 3), col = new Float32Array(n * 3).fill(1)
      for (let k = 0; k < n; k++) irr.set(s, k * 3)
      geo.setAttribute('irr', new T.BufferAttribute(irr, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3))
      return new T.Mesh(geo, src.material)
    }
    const g = new T.Group(); g.name = '플로어박스 원형'
    for (const [i, [u, v, w, d, t]] of FB_LIST_261218.entries()) {
      const sr = find('플로어박스 견본 테 ' + i), sc = find('플로어박스 견본 덮개 ' + i); if (!sr || !sc || !sr.geometry.attributes.irr) return false
      const r = w / 2
      const rim = cyl(sr, r, 0.0035); rim.position.set(u, P.F0 - 0.001 + 0.00175, -v)
      const cov = cyl(sc, r - 0.008, 0.0005); cov.position.set(u, P.F0 + 0.0025 + 0.00025, -v)
      rim.name = cov.name = '플로어박스 ' + t; g.add(rim, cov)
    }
    P.scene.add(g); P.draw && P.draw(); return true
  }
  const wait = setInterval(() => { const P = window.__pl; if (P && P.error) clearInterval(wait); if (put()) clearInterval(wait) }, 100)
}
window.EDIT = {
  remove: [
    { id: '전시 동측 벽', box: [16.88, 17.3, 11.7, 35.32, -0.1, 3], ...wall },
    ...[[12.2, 15.5], [16.1, 19.45], [20.1, 27.35], [27.95, 35.2]].map(([a, b]) => ({ id: '전시 문짝', box: [15.4, 16.9, a, b, -0.1, 2.6], g: ['wall'], vertical: true })),
    { id: '굿즈 동측 벽', box: [16.05, 49.5, 8.98, 9.45, -0.1, 3], ...wall },
    ...[[16.2, 31.2], [32, 39.1], [39.9, 49.4]].map(([a, b]) => ({ id: '굿즈 문짝', box: [a, b, 7.4, 9.0, -0.1, 2.6], g: ['wall'], vertical: true })),
    { id: '보이드 옆 방', box: [19.3, 27.62, 11.4, 15.42, -0.1, 3], ...wall },
    { id: '보이드 옆 방 틀', box: [19.3, 27.7, 11.4, 15.42, -0.1, 2.9], g: ['frame'] },
    { id: '굿즈 북쪽 끝벽 위 원본 겹친 면', box: [15.2, 16.5, -0.3, 9.2, 1.95, 2.95], g: ['frame'] },
    { id: '굿즈 북동 모서리 잔여면', box: [15.85, 16.12, 8.85, 9.4, -0.1, 2.95], g: ['wall', 'struct', 'frame'], vertical: true },
    { id: 'OPEN 벽 모서리', box: [19.3, 19.72, 15.2, 15.75, -0.1, 2.95], g: ['wall', 'struct'], vertical: true },
    { id: '북쪽 외벽 바깥 조각', box: [-1.4, -0.72, 11.6, 36.3, -6, 3.4] },
    { id: '서쪽 외벽 바깥 날개', box: [15.3, 64.2, -1.3, -0.66, -6, 4.6], any: true },
    { id: '동쪽 창 위 처마 조각', box: [48, 63.8, 12.44, 13.2, 2.4, 3.4] },
    { id: '남쪽 외벽 바깥 조각', box: [48.08, 49.6, 12.9, 36.4, -6, 4.5] },
    { id: '홀 남쪽 창 바깥 조각', box: [32.13, 32.95, 36.3, 39.2, -6, 4.7], any: true },
    { id: '우묵한 곳 바닥 단면', box: [27.4, 31.9, -0.8, 2.9, -1.6, -0.02], g: ['struct', 'frame'] },
    { id: '복도 바닥의 얇은 띠', box: [-1, 64, -1, 37, 0.0003, 0.0055], g: ['wall'] },
    { id: '튀어나온 걸레받이', box: [-1, 64, -1, 41, -0.03, 0.1005], g: ['wall'], mat: /^paint(White|Matte)@f2x\+tint/, inside: true },
    { id: '고무 걸레받이', box: [-1, 64, -1, 41, -0.03, 0.1005], g: ['wall'], mat: /^rubberDark/, inside: true },
    ...[[19.03, 19.1, 35.45, 35.53], [27.52, 27.6, 18.94, 18.99], [41.05, 41.14, 11.81, 11.86], [41.37, 41.451, 11.55, 11.58], [53.26, 53.31, 3.85, 3.94]].map((b) => ({ id: '문 옆 세로판', box: [...b, 0.08, 1.15], mat: /^alu/, inside: true })),
    { id: '원본 스위치', box: [49.5, 49.565, 4.55, 4.75, 1.1, 1.3], g: ['wall'], mat: /^(powderCoat|rubberDark)/, any: true },
    ...[[11.7, 11.92, 11.7, 11.86], [15.68, 15.85, 6.5, 6.8], [48.5, 48.7, 4.2, 4.34], [27.25, 27.4, 37.08, 37.3], [43.28, 43.39, 20.05, 20.2], [36.92, 37.03, 11.6, 11.85]].map((b) => ({ id: '원본 콘센트', box: [...b, 0.2, 0.4], g: ['wall'], mat: /^(powderCoat|rubberDark|paintWhite@f2x$|paint(White|Matte)@f2x\+tint)/, inside: true })),
    { id: '걸레받이 위 짙은 줄눈', box: [-1, 64, -1, 41, 0.08, 0.115], g: ['wall'], mat: /^powderCoat/, inside: true },
    { id: '상상비즈 낮은 천장', box: [35.5, 47.97, 19.76, 31.65, 2.3, 2.779], g: ['ceiling'], any: true },
    { id: '상상비즈 앞쪽 낮은 천장', box: [35.5, 39.35, 11.8, 19.78, 2.3, 2.779], g: ['ceiling'], any: true },
    { id: '상상비즈 단차 세로면', box: [35.54, 35.58, 11.8, 31.65, 2.3, 2.8], g: ['wall'] }, { id: '상상비즈 단차 세로면', box: [35.5, 39.19, 19.73, 19.77, 2.3, 2.8], g: ['wall'] }, { id: '상상비즈 단차 세로면', box: [35.5, 47.95, 31.57, 31.62, 2.3, 2.8], g: ['wall'] },
    { id: '상상비즈 옛 천장 그림', box: [34.2, 48, 11.7, 36.2, 2.7, 2.8], g: ['ceiling'], mat: /^ceilTex/ },
    { id: '복도 · 화장실 낮은 천장판', box: [39.3, 51.7, 7.85, 19.74, 2.6, 2.779], g: ['ceiling'], any: true },
    { id: '상상비즈 옛 복도 벽', box: [33.95, 34.4, 11.725, 36.2, -0.1, 3], ...wall }, { id: '상상비즈 옛 복도 벽 윗면', box: [33.95, 34.4, 11.725, 36.2, 0.02, 2.99], g: ['wall', 'struct', 'frame'] },
    { id: '상상비즈 옛 문짝', box: [34.1, 35.3, 12.6, 32.8, -0.1, 2.7], g: ['wall', 'frame'], vertical: true },
    { id: '교육실3 옛 벽', box: [51.45, 51.85, 5.995, 12.27, -0.1, 3], ...wall }, { id: '교육실3 옛 벽 윗면', box: [51.45, 51.85, 5.995, 12.27, 0.02, 2.99], g: ['wall', 'struct', 'frame'] },
    { id: '교육실3 옛 문짝', box: [51.6, 52.8, 9.2, 11.5, -0.1, 2.7], g: ['wall', 'frame'], vertical: true },
    { id: 'AV실 열린 문짝', box: [50.5, 51.43, 3.3, 4.0, -0.1, 2.6], any: true },
    { id: 'AV실 문짝 · 도어클로저', box: [50.3, 51.57, 2.7, 4.1, -0.1, 2.6] },
    { id: 'AV실 문짝 남은 조각', box: [50.9, 51.575, 2.7, 4.1, 0.02, 2.5], any: true },
  ],
  keepExt: [[15.3, 49.9, -0.8, -0.4, -0.1, 3.05]],
  outline: 0.45,
  block: [[[-0.62, 11.7], [-0.62, 36.1], [15.4, 36.1], [15.4, 40.3], [26.3, 40.3], [26.3, 38.9], [32, 38.9], [32, 36.1], [47.95, 36.1], [47.95, 12.5], [63.75, 12.5], [63.75, -0.55], [31.1, -0.55], [31.1, 1.95], [28.15, 1.95], [28.15, -0.55], [15.6, -0.55], [15.6, 11.7], [-0.62, 11.7]]],
  mats: { ...(window.EDIT_MATS || {}), stoolBody: { color: '#eceae4', rough: 0.6 }, stoolCushion: { color: '#c9b596', rough: 0.95 }, fbCover: { color: '#c9c9c5', rough: 0.3, metal: 0.8, kind: 'steel' }, fbRim: { color: '#55524c', rough: 0.5, metal: 0.6 } },
  add: [
    ...FLOORBOX_261218,
    ...[[15.5, 28.198, -0.6, 11.8], [28.198, 31.052, 1.998, 11.8], [31.052, 51.6, -0.6, 11.7], [-0.62, 17.4, 11.6, 36.15], [17.4, 19.6, 11.6, 36.15], [19.6, 31.9, 11.6, 15.5], [31.65, 39.3, 11.6, 36.15], [39.3, 48, 19.7, 36.15], [19.6, 31.9, 27.65, 36.15], [47.9, 51.6, 11.6, 12.45], [51.6, 55.2, -0.6, 12.45], [55.2, 61.8, 3.7, 12.45], [61.8, 63.8, -0.6, 12.45]].map(([a, b, c, d]) => ({ type: 'box', box: [a, b, c, d, -0.03, -0.002], mat: 'floor' })),
    ...[[27.98, 28.198, -0.6, 1.998], [31.052, 31.27, -0.6, 1.998], [27.98, 31.27, 1.998, 2.2]].map(([a, b, c, d]) => ({ type: 'box', box: [a, b, c, d, -0.6, -0.028], mat: 'white' })),
    ...[[39.2, 51.75, 7.85, 11.75, 2.781], [47.95, 51.75, 11.75, 12.45, 2.781], [39.3, 47.6, 11.75, 19.72, 2.781]].map(([a, b, c, d, h]) => ({ type: 'box', box: [a, b, c, d, h, 2.82], mat: 'ceiling' })),
    ...[[47.58, 47.97, 36.08, 36.14], [-0.6, -0.2, 36.08, 36.14], [-0.6, -0.54, 35.78, 36.14]].map(([a, b, c, d]) => ({ type: 'box', box: [a, b, c, d, 0, 2.79], mat: 'white' })),
    ...[[19.15, 19.75], [23.1, 23.7], [27.05, 27.65], [31, 31.6], [35.75, 36.2]].map(([c, d]) => ({ type: 'box', box: [47.988, 48.005, c, d, -0.04, 2.98], mat: 'white' })),
    ...[[3.35, 3.95], [7.3, 7.9], [11.25, 11.85], [31.85, 32.75], [35.55, 36.15], [39.5, 40.1], [43.45, 44.05]].map(([a, b]) => ({ type: 'box', box: [a, b, 36.165, 36.18, -0.04, 2.98], mat: 'white' })),
    { type: 'box', box: [51.36, 51.76, -0.6, -0.56, -0.04, 2.98], mat: 'white' },
    ...[[47.99, 48.07, 12.6, 19.9, -5.4, 4.2], [47.99, 48.07, 19.9, 36.2, -5.4, -0.04], [47.99, 48.12, 19.9, 36.2, 2.96, 4.2], [15.26, 15.33, 36.2, 40.4, -5.4, 4.2], [-0.72, -0.64, 11.6, 36.2, -5.4, -0.04], [-0.72, 15.3, 36.18, 36.26, -5.4, -0.04], [26.3, 48.07, 36.18, 36.26, -5.4, -0.04]].map((b) => ({ type: 'box', box: b, mat: 'white' })),
    ...[[28.2, 28.25, -0.66, 2.0], [31.0, 31.05, -0.66, 2.0], [28.2, 31.05, 1.94, 1.99]].map(([a, b, c, d]) => ({ type: 'box', box: [a, b, c, d, 2.79, 4.6], mat: 'white' })),
    ...[[15.84, 23.4, 36.68, 36.75], [15.84, 23.4, 39.86, 39.93], [15.84, 15.9, 36.7, 39.9], [23.34, 23.4, 36.7, 39.9]].flatMap(([a, b, c, d]) => [[-3.2, -0.04], [2.7, 5.6]].map(([p, q]) => ({ type: 'box', box: [a, b, c, d, p, q], mat: 'wall' }))),
    ...[[-3.25, -3.2], [5.6, 5.65]].map(([p, q]) => ({ type: 'box', box: [15.84, 23.4, 36.7, 39.9, p, q], mat: 'wall' })),
    { type: 'box', id: '남동 모서리 창틀', box: [63.69, 63.803, 12.288, 12.403, -0.03, 2.592], mat: 'white' },
    { type: 'box', box: [47.098, 49.725, 4.1, 4.2675, 0, 2.79], mat: 'wall' },
    ...[[15.5, 28.198, -0.6, 11.8], [28.198, 31.052, 1.998, 11.8], [31.052, 51.6, -0.6, 11.7], [-0.62, 19.6, 11.6, 36.15], [19.6, 31.9, 11.6, 15.6], [31.6, 47.95, 11.6, 36.15], [19.6, 31.9, 27.55, 36.15]].map(([a, b, c, d]) => ({ type: 'box', box: [a, b, c, d, 2.7826, 2.82], mat: 'ceiling' })),
    { type: 'box', box: [19.499, 27.6, 15.35, 15.5, 0, 2.79], mat: 'wall' },
    { type: 'box', box: [19.499, 19.7, 15.35, 16.05, 0, 2.79], mat: 'wall' },
    { type: 'box', box: [15.5, 15.79, -0.4, 9.15, 0, 2.79], mat: 'white' },
    { type: 'box', box: [15.6, 15.765, 9.3, 11.75, 0, 2.79], mat: 'wall' },
    ...[[16.88, 17.31, 11.62, 11.83], [16.88, 17.31, 35.22, 35.4], [15.7, 16.07, 8.8, 9.36]].map(([a, b, c, d]) => ({ type: 'box', box: [a, b, c, d, 0, 2.79], mat: 'white' })),
    ...bays('폴딩도어1', [17.03, 11.8], [17.03, 35.25], FOLD_1, -1, 13),
    ...bays('폴딩도어2', [FOLD2_START, 9.17], [FOLD2_END, 9.17], FOLD_2, 1, 11),
    { type: 'box', id: '창고 복도쪽 벽', box: [STORE.u0, 49.734, 9.04, 9.19, 0, 2.79], mat: 'wall' },
    ...[[-0.55, STORE.door[0], 0], [STORE.door[1], 9.19, 0], [...STORE.door, STORE.h]].map(([a, b, h]) => ({ type: 'box', id: '창고 칸막이벽', box: [STORE.u0, STORE.u1, a, b, h, 2.79], mat: 'wall' })),
    { type: 'box', id: '창고 문짝', box: [STORE.u0 + 0.04, STORE.u0 + 0.08, STORE.door[0] + 0.01, STORE.door[1] - 0.01, 0.01, STORE.h - 0.01], mat: 'white' },
    ...[[STORE.u0 - 0.006, STORE.u0 + 0.04], [STORE.u0 + 0.08, STORE.u1 + 0.006]].flatMap(([p, q]) => {
      const [a, b] = STORE.door, m = (a + b) / 2, h = STORE.h
      return [[a, a + 0.012, 0, h], [b - 0.012, b, 0, h], [a, b, h - 0.012, h], [m - 0.004, m + 0.004, 0, h], [m - 0.07, m - 0.045, 0.9, 1.2], [m + 0.045, m + 0.07, 0.9, 1.2]].map(([c, d, r, s]) => ({ type: 'box', id: '창고 문 틈선', box: [p, q, c, d, r, s], mat: 'dark' }))
    }),
    ...[[BZ.u0, BZ.u1, 35.031, 36.125], [BZ.u0, BZ.u1, 29.132, 30.129], [BZ.u0, BZ.u1, 22.731, 23.728], [BZ.u0, BZ.u1, 16.324, 17.321], [BZ.u0, BZ.u1, 11.6, 12.597],
      [BZ.u1, BZ.s, ...BZ.p1], [BZ.u1, BZ.s, ...BZ.p2], [BZ.u1, 39.18, ...BZ.p3], [BZ.u1, 39.18, 11.65, BZ.p4],
      [BZ.r3[0], BZ.r3[1], 11.219, 12.27], [BZ.r3[0], BZ.r3[1], 5.9, 6.844]].map((b) => ({ type: 'box', box: [...b, 0, 2.79], mat: 'wall' })),
    ...[BZ.p1, BZ.p2].map(([a, b]) => ({ type: 'box', box: [BZ.s - 0.01, 47.992, a + 0.02, b - 0.02, 0, 2.79], mat: 'dark' })),
    front('교육실1 유리', BZ.uc, [35.016, 34.254, 33.492, 31.668, 30.91, 30.145], [[33.492, 31.668]]),
    front('교육실2 유리', BZ.uc, [29.117, 28.23, 27.34, 25.52, 24.63, 23.743], [[27.34, 25.52]]),
    front('로비 유리', BZ.uc, [22.716, 21.83, 20.94, 19.11, 18.226, 17.336], [[20.94, 19.11]]),
    front('운영사무실 유리', BZ.uc, [16.309, 15.382, 14.458, 13.535, 12.612], [[16.309, 15.382, { leaves: 1, hinge: 'b' }]]),
    front('교육실3 유리', BZ.r3[2], [11.204, 9.95, 8.12, 6.859], [[9.95, 8.12]]),
    ...[[31.85, 32.14, 38.5, 39.06, -5.4, 4.6], [31.95, 32.14, 36.27, 38.5, -5.4, -0.06]].map((b) => ({ type: 'box', box: b, mat: 'white' })),
    { type: 'box', box: [31.6, 31.9, 19.975, 20.415, 0, 2.79], mat: 'wall' }, { type: 'box', box: [31.72, 31.907, 15.573, 27.9575, 0, 2.79], mat: 'wall' },
    ...[[34.0765, 41.4535, 11.5855, 11.62], [17.305, 19.0545, 35.2345, 35.262], [25.6625, 28.7525, 35.2345, 35.262]].map((b) => ({ type: 'box', box: [...b, 0, 2.79], mat: 'wall' })),
    { type: 'box', box: [39.165, 39.196, 11.66, 20.136, 0, 2.79], mat: 'wall' },
    ...[[47.7, 47.776, 11.5862, 12.42], [47.77, 47.97, 12.3985, 12.45], [15.44, 15.6, 36.0985, 36.13]].map((b) => ({ type: 'box', box: [...b, 0, 2.79], mat: 'wall' })),
    ...[[15.79, 7.41, 90], [31.6, 7.719, 0], [39.5, 7.721, 0], [23.7, 0.43, 180], [31.6, 0.43, 180], [39.5, 0.43, 180]].map(([u, v, rot]) => ({ type: 'plate', id: '콘센트', kind: 'outlet', at: [u, v], rot, h: 0.5 })),
    ...[[0, 35.345, 0], [0, 27.858, 180], [0, 19.982, 180], [0, 12.124, 180], [15.8, 27.817, 180], [15.8, 19.968, 180], [15.8, 12.124, 180], [15.5, 35.6, -90]].map(([u, v, rot]) => ({ type: 'plate', id: '콘센트', kind: 'outlet', at: [u, v], rot, h: 0.5 })),
    ...[[19.497, 25.6, -90], [19.497, 17.7, -90], [31.907, 25.6, 90], [31.907, 17.7, 90], [23.7, 35.037, 0], [21.8, 15.35, 0], [25.7, 15.35, 0]].map(([u, v, rot]) => ({ type: 'plate', id: '콘센트', kind: 'outlet', at: [u, v], rot, h: 0.5 })),
    ...[[43.334, 20.128, 180], [36.971, 11.746, 180]].map(([u, v, rot]) => ({ type: 'plate', id: '콘센트', kind: 'outlet', at: [u, v], rot, h: 0.5 })),
    ...[[24, 35.037, 0], [34.09, 12.1, -90], [41.1, 11.5855, 0]].map(([u, v, rot]) => ({ type: 'plate', id: '스위치', kind: 'switch', at: [u, v], rot, h: 1.2 })),
    ...[[22.385, 22.925, 1.372, 1.378], [22.385, 22.925, 0.582, 0.588], [22.385, 22.391, 0.582, 1.378], [22.919, 22.925, 0.582, 1.378], [22.87, 22.885, 0.94, 1.04]].map(([a, b, p, q]) => ({ type: 'box', box: [a, b, 36.44, 36.47, p, q], mat: 'dark' })),
    ...[[1, 60], [-1, 120]].map(([s, rot]) => ({ type: 'tv', id: '이동식TV', at: [3.0 + 1.25 * 0.5, TV_AXIS + s * (1.25 * 0.866 + TV_GAP / 2)], rot, center: 1.45, housing: 'white' })),
    ...(SPLIT.show ? [{ type: 'box', id: '분할 확인용 칸막이', box: [-0.6, 16.98, SPLIT.v - SPLIT.t / 2, SPLIT.v + SPLIT.t / 2, 0, 2.79], mat: 'wall' }] : STOOLS),
    { type: 'box', id: 'AV실 닫힌 문', box: [51.55, 51.6, 2.76, 3.351, 0.01, 2.1], mat: 'white' },
    { type: 'box', id: 'AV실 문 위 벽', box: [51.55, 51.6, 2.76, 3.351, 2.1, 2.79], mat: 'wall' },
    ...[[2.76, 2.772, 0, 2.1], [3.339, 3.351, 0, 2.1], [2.76, 3.351, 2.088, 2.1], [2.8, 2.84, 0.98, 1.02]].map(([c, d, p, q]) => ({ type: 'box', id: 'AV실 문 틈선', box: [51.544, 51.55, c, d, p, q], mat: 'dark' })),
    ...BLINDS,
  ],
  steel: [[35.27, 35.72, 11.36, 11.595, 0.65, 1.55], [48.9, 49.34, 4.24, 4.5, 0.65, 1.55], [22.3, 22.98, 36.4, 36.56, 0.5, 1.46]],
  paint: [[41.24, 43.195, 11.5, 19.95, -0.1, 3], [41.2, 41.48, 11.5, 19.95, -0.1, 3, 1], [42.97, 43.24, 11.5, 19.95, -0.1, 3, 1]],
  evenTint: true,
  white: { level: 2.6, keep: 0.22, min: 0.8, hue: [1.3, 0.985, 0.675] },
  even: [{ id: '전시 서쪽 벽', box: [-0.7, 17.2, 11.6, 12.2], n: [0, 1] },
    { id: '굿즈 북쪽 벽', box: [15.6, 16.0, -0.7, 11.5], n: [1, 0] }, { id: '보이드 북쪽 벽', box: [19.3, 19.75, 15.2, 27.9], n: [-1, 0] }, { id: '보이드 남쪽 벽', box: [31.5, 32, 15.2, 27.9], n: [1, 0] }, { id: '보이드 서쪽 벽', box: [19.3, 32, 15.2, 15.6], n: [0, -1] },
    { id: '복도 벽', box: [34.2, 49.4, 11.4, 11.75], n: [0, -1] }, { id: '상상비즈 북쪽 벽(복도 쪽)', box: [33.6, 34.5, 11.6, 36.1], n: [-1, 0] }, { id: '화장실 바깥벽', box: [39.3, 47.95, 19.7, 20.3], n: [0, 1], k: 0.6 }],
  envAt: [10, 24],
  noLight: [[19.6, 31.8, 15.5, 27.6]],
  views: [
    { id: 'blindA', name: '블라인드 · 전시존 창', eye: [9.6, 22.4, 1.6], look: [0.5, 30, 1.45], fov: 62 },
    { id: 'blindB', name: '블라인드 · 폴딩도어1', eye: [9.6, 22.4, 1.6], look: [17, 19, 1.4], fov: 62 },
    { id: 'blindC', name: '블라인드 · 굿즈 창', eye: [32.3, 4.95, 1.6], look: [25, 0, 1.4], fov: 62 },
    { id: 'blindD', name: '블라인드 · 폴딩도어2', eye: [24.56, 6.89, 1.6], look: [31, 9.2, 1.4], fov: 62 },
    { id: 'blindE', name: '블라인드 · 굿즈 ㄷ자 창', eye: [28.21, 6.15, 1.6], look: [28.61, 2.0, 1.17], fov: 66 },
    { id: 'store', name: '창고 · 굿즈존 쪽', eye: [37.2, 6.6, 1.6], look: [43.4, 4.2, 1.2], fov: 66 },
    { id: 'storeIn', name: '창고 안', eye: [49.0, 8.4, 1.6], look: [44.2, 2.5, 1.1], fov: 78 },
    { id: 'storeHall', name: '창고 · 복도 쪽', eye: [37.5, 10.6, 1.6], look: [45, 9.2, 1.3], fov: 66 },
    { id: 'zone', name: '전시존', eye: [3, 14.5, 1.6], look: [12, 30, 1.2], fov: 62 },
    { id: 'tv', name: '이동식 TV 2대', eye: [11.5, 23.9, 1.6], look: [3.6, 23.9, 1.3], fov: 58 },
    { id: 'fold1', name: '폴딩도어 1', eye: [8.8, 17.5, 1.6], look: [17, 24, 1.3], fov: 66 },
    { id: 'fold1out', name: '홀에서 전시존', eye: [18.6, 14.2, 1.6], look: [15.5, 24, 1.3], fov: 68 },
    { id: 'void', name: '보이드 옆', eye: [18.4, 10.3, 1.6], look: [26, 15.2, 1.2], fov: 72 },
    { id: 'fold2', name: '폴딩도어 2', eye: [17.6, 2.4, 1.6], look: [30, 9.2, 1.2], fov: 66 },
    { id: 'goods', name: '굿즈창작존', eye: [42.4, 2, 1.6], look: [26, 7, 1.2], fov: 62 },
    { id: 'edu1', name: '상상비즈 교육실-1', eye: [35.2, 30.6, 1.6], look: [44, 34, 1.3], fov: 70 },
    { id: 'lobby', name: '상상비즈 로비', eye: [35, 17.9, 1.6], look: [42, 22.2, 1.3], fov: 72 },
    { id: 'edu3', name: '상상비즈 교육실-3', eye: [52.4, 11.3, 1.6], look: [60, 8, 1.2], fov: 70 },
    { id: 'ceil1', name: '전시존 천장', eye: [15.6, 13, 1.4], look: [6, 27, 3.2], fov: 70 },
    { id: 'ceil2', name: '굿즈 천장', eye: [42.6, 6.6, 1.4], look: [27, 4, 3], fov: 70 },
    { id: 'rcp', name: '천장 평면', rcp: true, center: [31.5, 18], span: [40, 55] },
    { id: 'plan', name: '평면', plan: true, center: [31.5, 19.8], span: [45, 69] },
    { id: 'bird', name: '조감', bird: true, center: [31.5, 19.8], eye: [69.5, -28.2, 52], fit: true },
  ],
}