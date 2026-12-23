(function () {
  if (new URLSearchParams(location.search).has('still')) return
  const wait = setInterval(() => { const P = window.__pl; if (P && P.error) clearInterval(wait); if (P && P.ready && P.THREE && P.cam) { clearInterval(wait); start(P) } }, 100)
  function start(P) {
    const T = P.THREE, FL = (P.data && P.data.floor) || '2F', KEY = 'playlab-feedback-' + FL, f2 = (x) => (Math.round(x * 100) / 100).toFixed(2), V3 = T.Vector3
    const KIND = { linear: '직사각 LED', down: '다운라이트', ac_cassette: '천장형 에어컨', diffuser: '디퓨저', sprinkler: '스프링클러' }
    let pins = [], on = false, open = null
    const css = document.createElement('style'); css.textContent = `
#fb{position:fixed;right:20px;bottom:18px;width:260px;display:flex;flex-direction:column;align-items:flex-end;gap:8px;font-size:13px;color:#222;pointer-events:none;z-index:20}
#fb *{box-sizing:border-box}#fb button,.fbx button{border:0;border-radius:6px;padding:8px 12px;font:inherit;background:#ffffffe8;color:#222;cursor:pointer}
#fb .go{pointer-events:auto;font-weight:700;background:#f2c230}#fb .go.on{background:#d8392b;color:#fff}
#fb .box{pointer-events:auto;width:100%;background:#fffffff2;border-radius:8px;padding:10px;display:none;flex-direction:column;min-height:0}#fb .box.show{display:flex}#fb .hd{display:flex;align-items:center;justify-content:space-between;gap:6px}#fb .hd button{padding:3px 7px;font-size:11px;background:#eee}#fb .go{flex:none}
#fb .list{flex:0 1 auto;max-height:38vh;min-height:0;overflow:auto;margin:6px 0}#fb .box.fold .list{display:none}#fb .box.fold .row{margin-top:8px}#fb .row{flex:none}#fb .it{display:flex;gap:8px;padding:7px 4px;border-top:1px solid #0001;cursor:pointer}#fb .it:hover{background:#0000000a}
#fb .it b,.fbp{background:#d8392b;color:#fff;border-radius:50%;width:22px;height:22px;display:grid;place-items:center;font-size:12px;font-weight:700;flex:none}
#fb .it div{min-width:0;flex:1}#fb .m{white-space:pre-wrap;overflow-wrap:anywhere}#fb .s{color:#777;font-size:11px;margin-top:2px}
#fb .it button{padding:2px 6px;font-size:11px;background:#eee;align-self:flex-start}#fb .row{display:flex;gap:6px}#fb .row button{flex:1;background:#222;color:#fff}
.fbp{position:fixed;left:0;top:0;margin:-11px 0 0 -11px;border:2px solid #fff;width:26px;height:26px;margin:-13px 0 0 -13px;box-shadow:0 1px 5px #0007;cursor:pointer;z-index:10}.fbp.dim{opacity:.3}
.fbx{position:fixed;width:280px;background:#fff;border-radius:8px;box-shadow:0 4px 22px #0005;padding:12px;z-index:30;font-size:13px;color:#222}.fbx .s{color:#666;font-size:12px;margin-bottom:8px}
.fbx textarea{width:100%;height:74px;min-height:50px;max-height:130px;box-sizing:border-box;border:1px solid #bbb;border-radius:6px;padding:8px;font:inherit;resize:vertical}.fbx .row{display:flex;gap:6px;justify-content:flex-end;margin-top:8px}.fbx .ok{background:#222!important;color:#fff!important}.fbx button{background:#eee!important}
#fbt{position:fixed;left:50%;top:20px;transform:translateX(-50%);background:#222d;color:#fff;border-radius:6px;padding:9px 14px;font-size:13px;z-index:40;display:none;pointer-events:none}`
    document.head.append(css)
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }
    const root = el('div'); root.id = 'fb'
    const box = el('div', 'box'), list = el('div', 'list'), head = el('b', null, '피드백'), row = el('div', 'row'), cp = el('button', null, '복사'), sv = el('button', null, '파일로 저장'), btn = el('button', 'go', '피드백 찍기 (F)'), toast = el('div'); toast.id = 'fbt'
    const hd = el('div', 'hd'), fold = el('button'), FK = 'playlab-feedback-fold'; let folded = false; try { folded = localStorage.getItem(FK) === '1' } catch (e) {}
    const setFold = () => { box.classList.toggle('fold', folded); fold.textContent = folded ? '목록 펴기' : '목록 접기' }; fold.onclick = () => { folded = !folded; setFold(); try { localStorage.setItem(FK, folded ? '1' : '0') } catch (e) {} fold.blur() }; setFold(); hd.append(head, fold)
    cp.id = 'fbcopy'; sv.id = 'fbsave'; row.append(cp, sv); box.append(hd, list, row); root.append(box, btn); document.body.append(root, toast)
    let tt; const say = (s) => { toast.textContent = s; toast.style.display = 'block'; clearTimeout(tt); tt = setTimeout(() => (toast.style.display = 'none'), 2600) }
    const mode = (v) => { on = v; btn.classList.toggle('on', on); btn.textContent = on ? '찍기 끝내기 (F)' : '피드백 찍기 (F)'; P.canvas.style.cursor = on ? 'crosshair' : ''; if (on) say('고치고 싶은 곳을 클릭하세요. 끌면 둘러볼 수 있습니다.') }
    btn.onclick = () => { mode(!on); btn.blur() }
    addEventListener('keydown', (e) => { if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName || '')) return; if (e.code === 'KeyF' && !e.repeat) mode(!on); if (e.code === 'Escape' && on) mode(false) })
    const ray = new T.Raycaster(), seen = () => { const a = []; const w = (o) => { if (!o.visible || o === P.sky) return; if (o.isMesh && !o.userData.ghost) a.push(o); for (const c of o.children) w(c) }; w(P.scene); return a }
    const flip = () => (P.current() && P.current().rcp ? -1 : 1)
    const cast = (x, y) => { ray.near = 0; ray.far = Infinity; P.cam.updateMatrixWorld(); ray.setFromCamera(new T.Vector2(flip() * ((x / innerWidth) * 2 - 1), 1 - (y / innerHeight) * 2), P.cam); if (!P.isWalking()) ray.near = P.cam.near; return ray.intersectObjects(seen(), false)[0] }
    const under = (o, g) => { while (o) { if (o === g) return true; o = o.parent } return false }
    const faces = (n) => { const a = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)], m = Math.max(...a); return m === a[1] ? (n.y > 0 ? '위' : '아래') : m === a[0] ? (n.x > 0 ? '남' : '북') : n.z < 0 ? '동' : '서' }
    const compass = (yaw) => { const a = (Math.atan2(Math.cos(yaw), -Math.sin(yaw)) * 180) / Math.PI; return ['남', '남동', '동', '북동', '북', '북서', '서', '남서'][(Math.round(a / 45) + 8) % 8] }
    const zone = (u, v) => {
      if (FL === '2F') { if (u < 17.2 && v > 11.6 && v < 36.4) return '전시존'; if (u > 15.4 && u < 49.7 && v < 9.35) return '굿즈창작존'; if (u > 34.1 && u < 48.2 && v > 11.6) return '상상비즈 쪽'; if (u > 49.7) return '코어·회의실 쪽'; return '홀·복도' }
      if (FL === 'B1' || FL === '1F') { for (const [n, b] of (window.PL_ZONES && window.PL_ZONES[FL]) || []) if (u >= b[0] && u <= b[1] && v >= b[2] && v <= b[3]) return n; return FL === 'B1' ? '지하1층' : '1층' }
      return u < 51.6 && v > 11.6 ? '창고' : u >= 51.6 ? '넥스트' : '복도'
    }
    const name = (h, n) => {
      const u = h.point.x, v = -h.point.z, y = h.point.y - P.F0
      if (under(h.object, P.G.light) && window.LIGHTS) {
        let b = null, d = 9; for (const l of LIGHTS.items) { const k = { ...LIGHTS.kinds[l.k], ...l }, q = Math.max(Math.abs(u - l.u) - (k.w || 0.2) / 2, Math.abs(v - l.v) - (k.d || k.w || 0.2) / 2, 0) + Math.hypot(u - l.u, v - l.v) * 0.01; if (q < d) { d = q; b = l } }
        if (b) return `${KIND[b.k] || (LIGHTS.kinds[b.k] && LIGHTS.kinds[b.k].name) || b.k} (중심 u ${f2(b.u)}, v ${f2(b.v)})`
      }
      if (under(h.object, P.G.add) || under(h.object, P.G.ceiling)) { let o = h.object; while (o && !o.name) o = o.parent; if (o && o.name && o.name !== 'box') return o.name }
      if (h.object.material.transparent) return '창 유리'
      if (under(h.object, P.G.ext)) return '건물 외부'
      const f = faces(n); if (f === '아래' && y > 2) return '천장'; if (f === '위' && y < 0.1) return '바닥'
      return f === '위' || f === '아래' ? '수평면(턱·상판)' : '벽·기둥·창틀'
    }
    async function shot(x, y) {
      const i = new Image(); i.src = P.capture(); await i.decode(); const k = Math.min(1, 1280 / i.width), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k)
      const g = c.getContext('2d'), X = (x / innerWidth) * c.width, Y = (y / innerHeight) * c.height; g.drawImage(i, 0, 0, c.width, c.height)
      for (const [w, s] of [[6, '#fff'], [3, '#d8392b']]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.arc(X, Y, 16, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(X + a * 7, Y + b * 7); g.lineTo(X + a * 30, Y + b * 30) } g.stroke() }
      return c.toDataURL('image/jpeg', 0.75)
    }
    let down = null
    P.canvas.addEventListener('pointerdown', (e) => { down = on && e.button === 0 ? { x: e.clientX, y: e.clientY, m: 0 } : null })
    P.canvas.addEventListener('pointermove', (e) => { if (down) down.m = Math.max(down.m, Math.hypot(e.clientX - down.x, e.clientY - down.y)) })
    P.canvas.addEventListener('pointerup', async (e) => {
      const d = down; down = null; if (!d || d.m >= 6 || open) return
      const x = e.clientX, y = e.clientY, h = cast(x, y); if (!h) return say('찍힌 면이 없습니다. 실내 쪽을 찍어 주세요.')
      const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (h.object.isInstancedMesh) n.copy(h.face.normal)
      if (n.dot(ray.ray.direction) > 0) n.negate()
      const c = P.cam, L = P.look(), w = P.isWalking(), cur = P.current()
      const p = { id: Date.now(), n: Math.max(0, ...pins.map((q) => q.n)) + 1, memo: '', u: h.point.x, v: -h.point.z, h: h.point.y - P.F0, what: name(h, n), face: faces(n), zone: zone(h.point.x, -h.point.z), cam: w ? { u: c.position.x, v: -c.position.z, h: c.position.y - P.F0, yaw: L[0], pitch: L[1], fov: c.fov } : { view: cur.id, name: cur.name }, time: new Date().toLocaleString('ko-KR') }
      open = p; p.img = await shot(x, y); if (open === p) edit(p, x, y, true)
    })
    const rect = (s) => { const e = document.querySelector(s), r = e && e.getBoundingClientRect(); return r && r.width && r.height ? r : null }
    function layout() {
      const u = rect('#ui'), m = rect('#keymap'), v = rect('#ve'), left = innerWidth - 280, b = u && u.right > left ? innerHeight - u.top + 8 : 18
      root.style.bottom = b + 'px'; root.style.maxHeight = Math.max(90, innerHeight - b - (m ? m.bottom + 10 : 10)) + 'px'; list.style.display = v && v.right > left - 6 ? 'none' : ''
    }
    function place(x, y) {
      const w = pop.offsetWidth, h = pop.offsetHeight, no = ['#keymap', '#fb', '#ui', '#ve'].map(rect).filter(Boolean); let best = null, low = Infinity
      for (let l = 10; l <= Math.max(10, innerWidth - w - 10); l += 14) for (let t = 10; t <= Math.max(10, innerHeight - h - 10); t += 14) {
        let c = Math.hypot(Math.max(l - x, 0, x - l - w), Math.max(t - y, 0, y - t - h)); if (c < 16) c += 4000
        for (const r of no) { const a = Math.min(l + w, r.right + 8) - Math.max(l, r.left - 8), d = Math.min(t + h, r.bottom + 8) - Math.max(t, r.top - 8); if (a > 0 && d > 0) c += 10000 + a * d }
        c += Math.abs(t + h / 2 - y) * 0.2; if (c < low) { low = c; best = [l, t] }
      }
      pop.style.left = best[0] + 'px'; pop.style.top = best[1] + 'px'
    }
    let at0 = [0, 0]; const relay = () => { layout(); if (pop) place(...at0) }
    addEventListener('resize', relay); addEventListener('pl-views', () => draw())
    const ro = new ResizeObserver(relay), eyes = setInterval(() => { for (const s of ['#ui', '#keymap', '#ve']) { const e = document.querySelector(s); if (e && !e.__fb) { e.__fb = 1; ro.observe(e) } } if (document.querySelector('#keymap') && document.querySelector('#ve')) clearInterval(eyes) }, 200)
    let pop = null
    const shut = () => { if (pop) pop.remove(); pop = null; open = null }
    function edit(p, x, y, fresh) {
      if (pop) shut(); open = p; pop = el('div', 'fbx'); const ta = el('textarea'); ta.value = p.memo; ta.placeholder = '여기를 어떻게 바꿀까요?'
      const r = el('div', 'row'), no = el('button', null, '취소'), ok = el('button', 'ok', '저장'); r.append(no, ok)
      pop.append(el('div', 's', `${p.n}번 · ${p.zone} · ${p.what}`), ta, r); document.body.append(pop)
      at0 = [x, y]; place(x, y)
      const save = () => { p.memo = ta.value.trim(); if (!p.memo) { ta.focus(); return say('메모를 적어 주세요.') } if (fresh) pins.push(p); shut(); store(); draw(); if (fresh) say(`${p.n}번 피드백을 저장했습니다.`) }
      no.onclick = shut; ok.onclick = save
      pop.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Escape') shut(); if (e.key === 'Enter' && !e.shiftKey && e.target === ta) { e.preventDefault(); save() } })
      ta.focus(); ta.select()
    }
    function store() { try { localStorage.setItem(KEY, JSON.stringify(pins)) } catch (e) { try { localStorage.setItem(KEY, JSON.stringify(pins.map(({ img, ...q }) => q))); say('저장 공간이 부족해, 새로고침하면 화면 이미지는 빠집니다. 파일로 저장해 주세요.') } catch (e2) {} } }
    try { pins = JSON.parse(localStorage.getItem(KEY) || '[]') || [] } catch (e) { pins = [] }
    function visit(p) { if (p.cam.view) { const v = P.views.find((q) => q.id === p.cam.view); if (v) P.go(v) } else { P.setPose(p.cam.u, p.cam.v, p.cam.yaw, p.cam.pitch); P.cam.position.y = P.F0 + p.cam.h; P.cam.fov = p.cam.fov; P.cam.updateProjectionMatrix() } }
    const marks = new Map(), changes = () => (window.__views ? { count: window.__views.count(), text: window.__views.text() } : { count: 0, text: '' })
    function draw() {
      const V = changes(); box.classList.toggle('show', !!(pins.length || V.count)); head.textContent = [pins.length && `피드백 ${pins.length}개`, V.count && `시점 변경 ${V.count}개`].filter(Boolean).join(' · '); fold.style.display = pins.length ? '' : 'none'; list.textContent = ''
      for (const m of marks.values()) m.remove(); marks.clear()
      for (const p of pins) {
        const it = el('div', 'it'), d = el('div'), e1 = el('button', null, '수정'), del = el('button', null, '삭제'); d.append(el('div', 'm', p.memo), el('div', 's', `${p.zone} · ${p.what}`)); it.append(el('b', null, p.n), d, e1, del); it.onclick = () => visit(p)
        e1.onclick = (e) => { e.stopPropagation(); edit(p, e.clientX, e.clientY) }; del.onclick = (e) => { e.stopPropagation(); pins = pins.filter((q) => q !== p); shut(); store(); draw() }
        list.append(it); const m = el('div', 'fbp', p.n); m.title = p.memo; m.onclick = (e) => edit(p, e.clientX, e.clientY); document.body.append(m); marks.set(p, m)
      }
      stale = true; layout()
    }
    const q = new V3(), at = (p) => q.set(p.u, P.F0 + p.h, -p.v); let stale = true, last = '', still = 0, todo = []
    function tick() {
      requestAnimationFrame(tick); if (!pins.length) return
      P.cam.updateMatrixWorld(); const now = performance.now(), s = P.cam.matrixWorld.elements.map((v) => v.toFixed(3)).join()
      if (s !== last || stale) { last = s; still = now; stale = false; todo = pins.slice() }
      for (const [p, m] of marks) { at(p).project(P.cam); const vis = q.z > -1 && q.z < 1 && Math.abs(q.x) < 1.02 && Math.abs(q.y) < 1.02; m.style.display = vis ? '' : 'none'; if (vis) m.style.transform = `translate(${((flip() * q.x + 1) / 2) * innerWidth}px,${((1 - q.y) / 2) * innerHeight}px)` }
      if (todo.length && now - still > 220) { const p = todo.shift(), m = marks.get(p); if (m && m.style.display !== 'none') { at(p); const o = P.cam.position, L = q.distanceTo(o); ray.set(o, q.clone().sub(o).normalize()); ray.near = P.isWalking() ? 0.05 : P.cam.near; ray.far = L - 0.06; m.classList.toggle('dim', ray.intersectObjects(seen().filter((k) => !k.material.transparent), false).length > 0) } }
    }
    const camText = (c) => (c.view ? `${c.name} 화면` : `u ${f2(c.u)}, v ${f2(c.v)}, 눈높이 ${f2(c.h)}m에서 ${compass(c.yaw)}쪽 (yaw ${f2(c.yaw)}, pitch ${f2(c.pitch)}, fov ${Math.round(c.fov)})`)
    const line = (p) => `${p.n}. [${p.zone}] ${p.what}\n   메모: ${p.memo.replace(/\n/g, '\n   ')}\n   위치: u ${f2(p.u)}, v ${f2(p.v)}, h ${f2(p.h)}m · 면 방향: ${p.face}\n   시점: ${camText(p.cam)}`
    const text = () => { const V = changes(), U = '(u=남쪽+, v=동쪽+, h=바닥에서 높이, 단위 m)', a = []; if (pins.length || !V.count) a.push(`${FL} 콘텐츠플레이랩 3D 피드백 ${pins.length}건 ${U}`, ...pins.map(line)); if (V.count) a.push((pins.length ? '' : `${FL} 콘텐츠플레이랩 3D `) + V.text); return a.join('\n\n') }
    cp.onclick = async () => {
      const s = text(); let ok = false; try { await navigator.clipboard.writeText(s); ok = true } catch (e) { const a = el('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy') } catch (e2) {} a.remove() }
      cp.blur(); say(ok ? '복사했습니다. Claude 대화창에 붙여넣으세요.' : '복사하지 못했습니다. 파일로 저장해 주세요.')
    }
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
    sv.onclick = () => {
      const d = new Date(), z = (n) => String(n).padStart(2, '0'), stamp = `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`
      const html = `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${FL} 피드백 ${stamp}</title><style>body{font-family:'Malgun Gothic',sans-serif;max-width:1000px;margin:30px auto;padding:0 16px;color:#222}section{border-top:1px solid #ccc;padding:18px 0}pre{white-space:pre-wrap;font:inherit;line-height:1.6}img{width:100%;border-radius:6px}</style><h1>${FL} 콘텐츠플레이랩 피드백 ${pins.length}건${changes().count ? ` · 시점 변경 ${changes().count}건` : ''}</h1><p>u=남쪽+, v=동쪽+, h=바닥에서 높이(m)</p>` + pins.map((p) => `<section><pre>${esc(line(p))}</pre>${p.img && /^data:image\/jpeg;base64,[\w+/=]+$/.test(p.img) ? `<img alt="${p.n}번 화면" src="${p.img}">` : ''}</section>`).join('') + (changes().count ? `<section><pre>${esc(changes().text)}</pre></section>` : '') + '</html>'
      const a = el('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = `${FL}_피드백_${stamp}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); sv.blur(); say('다운로드 폴더에 저장했습니다.')
    }
    draw(); tick()
    window.__fb = { pins: () => pins, text, mode }
  }
})()