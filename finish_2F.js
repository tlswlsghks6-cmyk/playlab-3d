window.FINISH = {
  floor: { size: 0.6, joint: 0.004, origin: [0, 12], color: '#8f8e88' },
  ceiling: { joint: 0.005, color: '#e9e8e3', zones: [
    { id: '교육실1', box: [34.17, 47.97, 29.63, 36.15], tile: [0.6, 0.3], origin: [36.04, 34.51] }, { id: '교육실2', box: [34.17, 47.97, 23.23, 29.63], tile: [0.6, 0.3], origin: [35.74, 28.1] },
    { id: '로비', box: [34.17, 47.97, 20.05, 23.23], tile: [0.6, 0.3], origin: [35.14, 21.7] }, { id: '로비 앞', box: [34.17, 39.35, 16.83, 20.05], tile: [0.6, 0.3], origin: [35.14, 21.7] },
    { id: '운영사무실', box: [34.17, 39.35, 11.7, 16.83], tile: [0.6, 0.3], origin: [35.14, 15.65] }, { id: '교육실3', box: [51.66, 63.7, 5.9, 12.3], tile: [0.6, 0.3], origin: [53.16, 11.59] },
  ] },
  wall: { base: 0.1, baseColor: '#ecebe6' },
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