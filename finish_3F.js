window.FINISH = {
  ink: '#4e4a47',
  floor: { size: 0.6, joint: 0.003, origin: [0, 12], color: '#4a4644' },
  ceiling: { joint: 0.0, color: '#4e4a47', zones: [
    { id: '넥스트', box: [51.65, 88.5, -1, 17], tile: [100, 100], origin: [25, 25] },
    { id: '창고', box: [47.5, 51.65, 11.65, 17], tile: [100, 100], origin: [25, 25] },
  ] },
  wall: { base: 0.1, baseColor: '#f1f0eb', paint: { color: '#4e4a47', top: 2.95, box: [47.72, 87.53, -0.62, 16.42], skip: [51.6, 11.66] } },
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