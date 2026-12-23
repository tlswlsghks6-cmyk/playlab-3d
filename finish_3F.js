window.FINISH = {
  floor: { size: 0.6, joint: 0.004, origin: [0, 12], color: '#8f8e88' },
  ceiling: { joint: 0.005, color: '#e9e8e3', zones: [
    { id: '넥스트', box: [51.65, 88.5, -1, 17], tile: [0.3, 0.6], origin: [0.083, 0] },
    { id: '창고', box: [47.5, 51.65, 11.65, 17], tile: [0.3, 0.6], origin: [0.083, 0] },
  ] },
  wall: { base: 0.1, baseColor: '#f1f0eb' },
  outside: { gain: 0.3, saturation: 1.35, tint: [1.2, 1.0, 0.7] },
}
;(() => {
  const D = window.PL; if (!D || !D.mats || !D.parts) return
  const copy = new Map()
  for (const p of D.parts) {
    const m = D.mats[p.m]
    if (!m || !/^powderCoat/.test(m.name) || !(p.g === 'frame' || /arch-win\/frames/.test(String(p.src)))) continue
    if (!copy.has(p.m)) { copy.set(p.m, D.mats.length); D.mats.push({ ...m, color: [0.86, 0.855, 0.83], map: null, vc: false, flat: true }) }
    p.m = copy.get(p.m)
  }
})()