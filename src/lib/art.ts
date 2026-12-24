/**
 * Tranh áp phích tự vẽ cho kho phim mở. Mỗi cảnh gồm bầu trời, lớp nền chạy hết
 * chiều ngang, và chủ thể vẽ trong khung 400×400 đứng trên đường chân trời y=400.
 */
interface Scene {
  sky: [string, string]
  ground: string
  /** Lớp phía sau, vẽ theo chiều rộng w và đường chân trời h. */
  back?: (w: number, h: number) => string
  subject: string
}

const p = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`
const c = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`
const r = (x: number, y: number, w: number, h: number, fill: string, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`
const line = (d: string, stroke: string, width: number, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`
const many = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join('')
/** Số giả ngẫu nhiên cố định, để tranh luôn giống nhau. */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}

const stars = (fill: string) => (w: number, h: number) =>
  many(Math.round(w / 14), (i) =>
    c(rnd(i) * w, rnd(i + 500) * h * 0.8, 0.8 + rnd(i + 90) * 1.8, fill, `opacity="${(0.3 + rnd(i + 7) * 0.6).toFixed(2)}"`),
  )
const peaks = (fill: string, height: number, step: number, seed = 0) => (w: number, h: number) => {
  let d = `M-20 ${h + 2}`
  for (let x = -20, i = seed; x <= w + step; x += step, i++)
    d += `L${x} ${h - height * (0.25 + rnd(i) * 0.3)}L${x + step / 2} ${h - height * (0.65 + rnd(i + 40) * 0.35)}`
  return p(`${d}V${h + 2}Z`, fill)
}
const hills = (fill: string, height: number, step: number) => (w: number, h: number) => {
  let d = `M-50 ${h + 2}V${h - height * 0.5}`
  for (let x = -50, i = 0; x < w + step; x += step, i++)
    d += `q${step / 2} ${i % 2 ? height * 0.7 : -height * 0.7} ${step} 0`
  return p(`${d}V${h + 2}Z`, fill)
}
const towers = (fill: string, lit: string, height: number, width: number, seed = 0) => (w: number, h: number) =>
  many(Math.ceil(w / width) + 1, (i) => {
    const th = height * (0.35 + rnd(i + seed) * 0.65)
    const x = i * width - 10
    return (
      r(x, h - th, width - 3, th + 2, fill) +
      many(Math.floor(th / 26), (j) =>
        rnd(i * 31 + j + seed) > 0.45 ? r(x + 6 + rnd(i + j) * (width - 24), h - th + 12 + j * 26, 7, 11, lit) : '',
      )
    )
  })
const roofs = (fill: string, lit: string, height: number) => (w: number, h: number) =>
  many(Math.ceil(w / 90) + 1, (i) => {
    const th = height * (0.45 + rnd(i + 3) * 0.55)
    const x = i * 90 - 20
    return (
      p(`M${x} ${h + 2}V${h - th}l12 -34h66l12 34V${h + 2}Z`, fill) +
      r(x + 62, h - th - 58, 11, 40, fill) +
      (rnd(i) > 0.4 ? r(x + 24, h - th + 16, 14, 20, lit) : '')
    )
  })
const waves = (fill: string, height: number) => (w: number, h: number) => {
  let d = `M-40 ${h + 2}V${h - height}`
  for (let x = -40; x < w + 40; x += 40) d += 'q10 -14 20 0t20 0'
  return p(`${d}V${h + 2}Z`, fill)
}
const layers =
  (...draw: ((w: number, h: number) => string)[]) =>
  (w: number, h: number) =>
    draw.map((f) => f(w, h)).join('')

const wheel = (x: number, y: number, radius: number, a: string, b: string) =>
  c(x, y, radius, a) +
  c(x, y, radius * 0.78, b) +
  many(4, (i) => {
    const t = (i * Math.PI) / 4
    const dx = Math.cos(t) * radius * 0.8
    const dy = Math.sin(t) * radius * 0.8
    return line(`M${x - dx} ${y - dy}L${x + dx} ${y + dy}`, a, radius * 0.11)
  }) +
  c(x, y, radius * 0.2, a)
const gear = (x: number, y: number, radius: number, fill: string, hole: string) =>
  many(12, (i) => r(x - radius * 0.12, y - radius * 1.17, radius * 0.24, radius * 0.4, fill, `transform="rotate(${i * 30} ${x} ${y})"`)) +
  c(x, y, radius, fill) +
  c(x, y, radius * 0.62, hole) +
  many(3, (i) => r(x - radius * 0.08, y - radius * 0.8, radius * 0.16, radius * 1.6, fill, `transform="rotate(${i * 60} ${x} ${y})"`)) +
  c(x, y, radius * 0.24, fill)

const SCENES: Record<string, Scene> = {
  metropolis: {
    sky: ['#0f3d44', '#e9a04b'], ground: '#0a1d22',
    back: layers(
      (w, h) => many(9, (i) => p(`M${w / 2} ${h}L${-w * 0.3 + i * w * 0.2} -20h${w * 0.07}Z`, '#ffe2a0', 'opacity=".13"')),
      towers('#1c5a5f', '#f5c56b', 330, 62), towers('#103a42', '#ffd98a', 210, 48, 20),
    ),
    subject:
      p('M118 400l8-120 40-26h68l40 26 8 120Z', '#c98a35') + p('M200 254h34l40 26 8 120H200Z', '#8a5a22') +
      p('M150 290q50 46 100 0l-8 62q-42 24-84 0Z', '#f0c069') + p('M200 312v54q24 0 42-14l8-62q-24 22-50 22Z', '#c98a35') +
      r(182, 226, 36, 40, '#8a5a22') + p('M146 168q0-70 54-70t54 70q0 74-54 74t-54-74Z', '#f0c069') +
      p('M200 98q54 0 54 70 0 74-54 74Z', '#c98a35') + p('M192 60h16l6 60h-28Z', '#f8dc9a') +
      p('M160 166q18-14 34 0-16 14-34 0ZM206 166q16-14 34 0-18 14-34 0Z', '#0a1d22') + p('M200 172l-8 28h16Z', '#8a5a22') +
      line('M184 216h32', '#0a1d22', 5) + c(140, 170, 14, '#8a5a22') + c(260, 170, 14, '#8a5a22') +
      many(3, (i) => line(`M${158 + i * 6} ${128 - i * 10}q42 -22 ${84 - i * 12} 0`, '#8a5a22', 3)),
  },
  sintel: {
    sky: ['#24506b', '#f2b28c'], ground: '#e9eef0',
    back: layers((w, h) => c(w * 0.3, h * 0.45, h * 0.13, '#ffe9c9'), peaks('#5e8296', 340, 230), peaks('#a9c3cc', 200, 170, 9)),
    subject:
      p('M392 60q-90-34-150 40Q176 30 60 66q52 14 62 60 34-18 58 6 22-16 44 8 38-52 82-28 10-34 86-52Z', '#6d1f22') +
      p('M242 100Q176 30 60 66q52 14 62 60 34-18 58 6 22-16 44 8Z', '#9c2f2a') +
      p('M222 128q40-30 66 4 26 46 82 26-30 44-88 26-46-14-60-56Z', '#4b1417') + p('M226 132q-34-22-60 2l-26 6 30 12q32 8 60-2Z', '#4b1417') +
      c(178, 136, 4, '#ffcf6b') +
      p('M170 400l14-92q-4-26 16-28 22 0 18 28l16 92Z', '#3b2a2c') + c(200, 262, 19, '#e3b08f') + p('M180 262q-2-26 22-26 22 2 18 34-10-20-40-8Z', '#a33a24') +
      line('M226 306l34-46', '#3b2a2c', 11) + line('M262 400V214', '#54331f', 6) + p('M254 218l8-32 8 32Z', '#dfe7ea') + p('M0 402q90-30 200-12t200 12Z', '#e9eef0'),
  },
  nosferatu: {
    sky: ['#0d2b2a', '#7fae8a'], ground: '#071513',
    back: layers((w, h) => c(w * 0.5, h * 0.42, h * 0.33, '#e8efc4'), peaks('#2c5a4e', 190, 150), peaks('#143832', 120, 110, 5)),
    subject:
      p('M128 400q-6-150 30-196 42-20 84 0 36 46 30 196Z', '#071513') + p('M160 150q-4-72 40-72t40 72q-4 66-40 66t-40-66Z', '#0b211e') +
      p('M162 142q-26-34-22-2 6 28 26 30ZM238 142q26-34 22-2-6 28-26 30Z', '#0b211e') +
      c(184, 142, 8, '#e8efc4') + c(216, 142, 8, '#e8efc4') + c(185, 143, 3, '#071513') + c(215, 143, 3, '#071513') +
      p('M192 186h16l-3 15-5-9-5 9Z', '#e8efc4') +
      line('M150 232Q84 250 78 168', '#071513', 24) + line('M250 232q66 18 72-64', '#071513', 24) +
      many(4, (i) => line(`M78 168l${-34 + i * 17} ${-58 - (i % 3) * 9}`, '#071513', 7) + line(`M322 168l${34 - i * 17} ${-58 - (i % 3) * 9}`, '#071513', 7)),
  },
  'len-mat-trang': {
    sky: ['#10254c', '#3f7f9c'], ground: '#0b1a36', back: stars('#fff3cf'),
    subject:
      c(200, 200, 160, '#f3dfa6') + p('M200 40a160 160 0 0 1 0 320q90-150 0-320Z', '#d9b973') +
      c(120, 122, 20, '#dcc283') + c(262, 306, 24, '#c9a65f') + c(106, 270, 13, '#dcc283') + c(290, 206, 12, '#c9a65f') +
      c(150, 182, 22, '#fff8e3') + c(154, 186, 10, '#2a2230') + line('M122 150q26-20 50-4', '#8f6d35', 7) +
      p('M196 192q-20 44-6 54 18 4 22-8Z', '#c9a65f') + p('M140 278q58 34 112-6-10 48-58 46-42-2-54-40Z', '#8c2f2a') + p('M154 286q46 16 82-4l-4 12q-40 16-72 2Z', '#fff8e3') +
      `<g transform="rotate(34 244 168)">${p('M214 176V84q30-52 60 0v92Z', '#7d8a94')}${p('M244 52q18 8 30 32v92h-30Z', '#4f5b66')}${r(210, 150, 68, 12, '#c2502f')}${c(244, 112, 12, '#ffd98a')}</g>` +
      p('M222 190q34-20 58 14-30 24-58-14Z', '#8c2f2a'),
  },
  'the-general': {
    sky: ['#e8743b', '#fbd38b'], ground: '#3a1c17',
    back: layers((w, h) => c(w * 0.24, h * 0.62, h * 0.14, '#fff0c2'), hills('#b9502f', 110, 260), hills('#7a3226', 60, 190)),
    subject:
      many(5, (i) => c(118 + i * 48 + (i % 2) * 8, 96 - i * 17, 24 + i * 9, '#fff1d6', 'opacity=".85"')) +
      r(94, 236, 214, 82, '#20363b') + r(94, 236, 214, 24, '#3d6067') + c(94, 277, 43, '#14252a') + c(94, 277, 31, '#c2502f') + c(94, 277, 10, '#fbd38b') +
      p('M98 236l-10-70h-8l-6-34h68l-6 34h-8l-6 70Z', '#14252a') + p('M170 236q0-36 22-36t22 36Z', '#fbd38b') + r(240, 208, 24, 28, '#c2502f') +
      r(290, 166, 98, 152, '#c2502f') + r(276, 152, 124, 18, '#14252a') + r(310, 190, 54, 48, '#fbd38b') + r(60, 316, 340, 16, '#14252a') +
      p('M60 330L4 394h74Z', '#c2502f') + many(4, (i) => line(`M58 334L${16 + i * 16} 390`, '#14252a', 4)) +
      c(66, 206, 18, '#fff0c2') + wheel(150, 354, 39, '#14252a', '#c2502f') + wheel(238, 354, 39, '#14252a', '#c2502f') + wheel(330, 362, 31, '#14252a', '#c2502f') +
      line('M150 366h180', '#fbd38b', 8) + r(-20, 392, 440, 9, '#20363b'),
  },
  'les-vampires': {
    sky: ['#2b1c46', '#d0566a'], ground: '#160f26',
    back: layers((w, h) => c(w * 0.62, h * 0.4, h * 0.2, '#ffe4c4'), roofs('#5a2f5c', '#ffc27a', 190), roofs('#31204a', '#ffc27a', 90)),
    subject:
      line('M92 402L126 180l34 222M108 300h36M98 350h56M116 248h20', '#4c2a55', 8) +
      p('M20 402l30-46h330l30 46Z', '#241738') +
      p('M196 356l12-94q-14-54 22-68 40-4 42 50l-14 48 28 64h-34l-22-52-10 52Z', '#0c0815') + p('M208 170q-2-40 32-40t30 42q-4 32-30 32t-32-34Z', '#0c0815') +
      p('M214 160q26-14 50 0v14q-24 12-50 0Z', '#f1c9ab') + c(228, 167, 4, '#0c0815') + c(250, 167, 4, '#0c0815') +
      line('M212 214l-44 44-6 60M266 220l46 28 6-46', '#0c0815', 16) + c(318, 194, 10, '#f1c9ab') + many(5, (i) => c(300 + i * 8, 178 - Math.abs(i - 2) * -5, 4, '#ffe9a8')),
  },
  'hoang-tu-achmed': {
    sky: ['#1f5f8b', '#f6c65b'], ground: '#0c1626',
    back: layers((w, h) => c(w * 0.5, h * 0.5, h * 0.34, '#fff0b8'), hills('#1a3b5c', 90, 170), stars('#fff')),
    subject:
      p('M70 238q30-52 100-46 46 6 82-26 10-44 50-60l6-20 10 18q32 12 40 46l-16 12-32-14q-8 44-34 66-20 26-70 24-60 2-86 18Z', '#0c1626') +
      p('M200 190Q150 90 58 74q18 26 14 44-24-6-36-2 26 16 34 34-22 0-32 8 70 24 118 54Z', '#0c1626') +
      line('M254 214l50 40 34-10M236 226l28 58 34 14M104 238l-42 40-34-6M128 236l-22 60-34 16', '#0c1626', 12) + line('M72 230Q20 200 6 250t-14 40', '#0c1626', 10) +
      p('M178 190q-2-60 24-74 24 6 22 66Z', '#0c1626') + c(204, 98, 15, '#0c1626') + p('M186 92q18-32 38 0l-18-4Z', '#0c1626') + line('M210 132l44 10 26-20', '#0c1626', 8) +
      c(320, 118, 4, '#fff0b8') + many(6, (i) => c(100 + i * 18, 214 - i * 3, 3, '#f6c65b')) +
      p('M30 402v-46q-16-24 16-50 32 26 16 50v46ZM330 402v-34q-14-20 14-42 28 22 14 42v34Z', '#0c1626'),
  },
  'safety-last': {
    sky: ['#5fb3c4', '#fbe3b4'], ground: '#5a3427',
    back: layers(towers('#8fc3c4', '#fbe3b4', 280, 70), towers('#d8a878', '#fff3d6', 150, 56, 8)),
    subject:
      p('M150 0h270v402H150Z', '#a4573a') + r(150, 0, 22, 402, '#7c3d2a') + many(6, (i) => r(172, 40 + i * 64, 248, 5, '#8a462f')) +
      c(236, 150, 100, '#4b2a20') + c(236, 150, 86, '#fff3d6') +
      many(12, (i) => r(233, 72, 6, 16, '#4b2a20', `transform="rotate(${i * 30} 236 150)"`)) +
      line('M236 150L176 196M236 150v-58', '#2a1a18', 9) + c(236, 150, 9, '#c23b26') +
      p('M120 244q26-16 52 0l8 74-14 62h-16l-6-54-16 52-18-4 10-62Z', '#22222c') + line('M130 252l44-54M160 252l22-52', '#22222c', 14) + c(178, 196, 9, '#f0c7a0') +
      c(142, 218, 19, '#f0c7a0') + r(116, 196, 52, 7, '#e7c06b', 'transform="rotate(-12 142 200)"') + r(126, 182, 30, 17, '#e7c06b', 'transform="rotate(-12 142 200)"') +
      line('M130 219h22', '#22222c', 2) + c(134, 219, 5, 'none', 'stroke="#22222c" stroke-width="2"') + c(150, 219, 5, 'none', 'stroke="#22222c" stroke-width="2"'),
  },
  caligari: {
    sky: ['#d9d2b0', '#e2793f'], ground: '#1d1714',
    back: (w, h) =>
      many(Math.ceil(w / 110) + 1, (i) => {
        const x = i * 110 - 40
        const t = 170 + rnd(i) * 190
        return p(`M${x} ${h + 2}L${x + 26} ${h - t}L${x + 80 + rnd(i + 5) * 40} ${h - t - 60}L${x + 104} ${h + 2}Z`, i % 2 ? '#4f3a33' : '#7a5340') +
          p(`M${x + 44} ${h - t + 40}l28 -14 -6 44 -18 4Z`, '#f3e5a4')
      }),
    subject:
      p('M0 402L96 300l70 34 60-96 60 80 114 84Z', '#1d1714') + p('M150 402l90-164 30 164Z', '#f3e5a4', 'opacity=".5"') +
      p('M176 402l14-190q22-22 46 0l22 190Z', '#0f0c0b') + c(212, 180, 25, '#efe6c6') + p('M184 184q-4-42 30-42t28 38q-14-26-32-20-20 0-26 24Z', '#0f0c0b') +
      p('M196 178l14 2-10 10ZM218 180l14-4-6 13Z', '#0f0c0b') + line('M194 222L128 262l-46-34M234 222l70-6 30-46', '#0f0c0b', 13) +
      many(3, (i) => line(`M82 228l${-18 + i * 7} ${-18 - i * 6}M334 170l${-2 + i * 10} ${-24 + i * 5}`, '#efe6c6', 4)),
  },
  'the-gioi-da-mat': {
    sky: ['#c33d2a', '#f9c55d'], ground: '#17261c',
    back: layers(
      (w, h) => p(`M${w * 0.02} ${h}L${w * 0.3} ${h - 300}h70L${w * 0.72} ${h}Z`, '#6f2a28') + p(`M${w * 0.3} ${h - 300}h70l-14 90 -20 -40 -16 70Z`, '#ffdf7a') +
        many(6, (i) => c(w * 0.3 + 30 + i * 26, h - 330 - i * 20, 26 + i * 9, '#7d2f2f', 'opacity=".75"')),
      hills('#3f5a35', 120, 160),
    ),
    subject:
      p('M8 330q60-20 96-64 44-46 116-36 42 4 60-26 16-54 14-96-2-44 42-50 40-2 56 26l-6 18-44 6q-8 60-20 108-12 64-62 82l4 104h-34l-10-80h-60l-14 80h-34l-2-94q-46 30-102 22Z', '#17261c') +
      p('M220 230q42 4 60-26 16-54 14-96-2-44 42-50-26 20-22 60-2 70-24 106-24 26-70 6Z', '#3f6b3f') + c(352, 78, 5, '#f9c55d') +
      many(5, (i) => line(`M${350 + i * 13} 402q-4-50 ${16 - i * 9} -${84 + i * 10}`, '#0f1a13', 8)) + many(5, (i) => line(`M${4 + i * 11} 402q0-40 ${-16 + i * 9} -70`, '#0f1a13', 7)),
  },
  'sherlock-jr': {
    sky: ['#241c2b', '#5b3a4a'], ground: '#140f18',
    back: (w, h) => many(Math.ceil(w / 60), (i) => p(`M${i * 60} 0h34v${h}h-34Z`, '#7c2f3c', 'opacity=".45"')),
    subject:
      r(70, 40, 300, 224, '#f4e7c6') + r(70, 40, 300, 224, 'none', 'stroke="#140f18" stroke-width="12"') + p('M76 258l60-70 50 40 70-90 108 100v20Z', '#c9b68c') + c(130, 96, 24, '#e4a25a') +
      p('M196 402l10-140q-6-54 34-56 42 2 34 56l12 140h-38l-10-88-10 88Z', '#1c1720') + c(240, 172, 27, '#eec9a4') + r(204, 150, 72, 9, '#1c1720') + p('M216 152l4-24h42l4 24Z', '#1c1720') +
      line('M212 226l-52 30 4-54', '#1c1720', 17) + c(158, 182, 25, 'none', 'stroke="#d0893c" stroke-width="8"') + c(158, 182, 21, '#bfe3df', 'opacity=".6"') + line('M162 208l4 28', '#d0893c', 9) +
      many(6, (i) => p(`M${-10 + i * 74} 402v-24q28-34 56 0v24Z`, '#0c090f')),
  },
  'big-buck-bunny': {
    sky: ['#63bde0', '#e8f4c1'], ground: '#4f8f32',
    back: layers((w, h) => many(4, (i) => c(w * (0.1 + i * 0.27), h * (0.16 + rnd(i) * 0.16), h * 0.06, '#fff') + c(w * (0.1 + i * 0.27) + h * 0.07, h * (0.18 + rnd(i) * 0.16), h * 0.045, '#fff')), hills('#a4cf63', 150, 280), hills('#74b043', 70, 200)),
    subject:
      p('M156 116Q112 14 150 6q34 4 36 104ZM244 116Q288 14 250 6q-34 4-36 104Z', '#a79f9b') + p('M160 100Q134 34 152 26q18 8 20 70ZM240 100q26-66 8-74-18 8-20 70Z', '#eeb7b0') +
      p('M92 402q-14-150 108-156 122 6 108 156Z', '#a79f9b') + p('M130 402q-4-104 70-108 74 4 70 108Z', '#ded7cf') + p('M118 178q2-86 82-86t82 86q-4 86-82 86t-82-86Z', '#b8b0ab') +
      p('M200 92q80 0 82 86-4 86-82 86 60-60 0-172Z', '#a0978f') + c(168, 160, 15, '#fff') + c(232, 160, 15, '#fff') + c(171, 163, 8, '#2b2422') + c(229, 163, 8, '#2b2422') +
      p('M160 204q40-34 80 0 0 38-40 38t-40-38Z', '#efe8e0') + p('M188 188h24l-12 15Z', '#d9736c') + r(189, 216, 22, 20, '#fff', 'rx="4"') + line('M200 216v20', '#c9bfb6', 2) +
      many(7, (i) => c(20 + i * 60, 388 - (i % 2) * 14, 9, i % 3 ? '#fff' : '#ffd25e') + c(20 + i * 60, 388 - (i % 2) * 14, 4, '#e8743b')),
  },
  'bong-ma-nha-hat': {
    sky: ['#5a0f1a', '#b3232c'], ground: '#23060c',
    back: (w, h) => many(Math.ceil(w / 46), (i) => p(`M${i * 46} 0q26 ${h / 2} 0 ${h}h22q20-${h / 2} 0-${h}Z`, '#7c1620', 'opacity=".75"')),
    subject:
      line('M200 0v36', '#e7b85c', 5) + p('M110 60q90 44 180 0l-14 22q-76 32-152 0Z', '#e7b85c') + many(7, (i) => r(112 + i * 28, 38 - (i % 2) * 6, 7, 26, '#fff0c9') + c(115 + i * 28, 32 - (i % 2) * 6, 7, '#ffd77a')) +
      p('M44 402q10-118 96-138h120q86 20 96 138Z', '#14040a') + p('M200 300l-34-38-20 26 54 114 54-114-20-26Z', '#f3e7da') + p('M178 292l22 14 22-14v28l-22-12-22 12Z', '#14040a') +
      p('M132 176q0-76 68-76t68 76q-4 98-68 98t-68-98Z', '#e8c2a6') + p('M200 100q-68 0-68 76 4 98 68 98-18-30 0-70Z', '#fbf5ea') + p('M126 164q-4-82 74-82t74 82q-16-46-74-46t-74 46Z', '#14040a') +
      p('M148 178q22-20 42 2-20 18-42-2Z', '#14040a') + p('M212 180q18-16 38-2-16 14-38 2Z', '#fff') + c(231, 180, 6, '#14040a') + line('M212 162q18-14 40-2', '#14040a', 5) + line('M186 238q20 8 38-4', '#8c1f2a', 6),
  },
  fantomas: {
    sky: ['#17414f', '#d6b36a'], ground: '#0d1a20',
    back: layers(roofs('#2d5a60', '#ffd98a', 120)),
    subject:
      p('M70 402q-2-150 74-178h112q76 28 74 178Z', '#0d1116') + p('M200 330l-36-90h72Z', '#f3ead8') + p('M182 242l18 12 18-12v24l-18-10-18 10Z', '#0d1116') +
      p('M144 142q0-54 56-54t56 54q-2 92-56 92t-56-92Z', '#e9c4a2') + p('M200 88q56 0 56 54-2 92-56 92 34-60 0-146Z', '#c99a78') + p('M140 134q60-26 120 0v32q-32 14-60-8-28 22-60 8Z', '#0d1116') +
      p('M156 148q16-12 32 2-16 12-32-2ZM212 150q16-14 32-2-16 14-32 2Z', '#f3ead8') + c(174, 149, 4, '#0d1116') + c(228, 149, 4, '#0d1116') + line('M180 206q20 8 40-2', '#7a2c26', 5) +
      p('M142 100l6-104h104l6 104Z', '#0d1116') + r(146, 74, 108, 18, '#a8322b') + p('M104 98q96-22 192 0l-8 16q-88-18-176 0Z', '#0d1116') +
      line('M306 396L352 262', '#e6edf0', 9) + line('M334 268l36 12', '#d6b36a', 9) + c(300, 398, 18, '#f3ead8'),
  },
  potemkin: {
    sky: ['#b9231f', '#f0d9b0'], ground: '#161a1f',
    back: layers((w, h) => many(8, (i) => p(`M${w * 0.5} ${h}L${-w * 0.2 + i * w * 0.2} 0h${w * 0.09}Z`, '#d9402f', 'opacity=".5"')), waves('#3f5f6b', 40)),
    subject:
      p('M10 402l60-134h278l46 134Z', '#2b343c') + p('M200 268h148l46 134H200Z', '#1b2229') + r(120, 206, 164, 62, '#4a5862') + r(146, 156, 108, 50, '#5d6d78') + r(200, 156, 54, 50, '#4a5862') +
      r(158, 72, 32, 88, '#2b343c') + r(212, 72, 32, 88, '#1b2229') + r(158, 86, 32, 10, '#b9231f') + r(212, 86, 32, 10, '#b9231f') +
      many(4, (i) => c(180 - i * 30, 52 - i * 12, 18 + i * 8, '#2b343c', 'opacity=".7"')) + line('M286 206V20M286 60h38M286 60l-36 100', '#1b2229', 5) + p('M288 20l64 16-64 24Z', '#d9402f') +
      p('M84 262q0-30 32-30t32 30Z', '#1b2229') + line('M92 242L18 216M104 236L36 200', '#1b2229', 9) + many(7, (i) => c(110 + i * 34, 312, 7, '#f0d9b0')) +
      p('M-20 402q20-26 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0Z', '#5f8290'),
  },
  'dem-xac-song': {
    sky: ['#1a2418', '#8da33f'], ground: '#0c110b',
    back: layers((w, h) => c(w * 0.72, h * 0.3, h * 0.12, '#eef2b8'), hills('#33421f', 90, 240)),
    subject:
      p('M118 402V220l92-74 92 74v182Z', '#141c11') + p('M102 226l108-88 108 88-12 12-96-76-96 76Z', '#0c110b') + r(254, 138, 22, 54, '#0c110b') +
      r(146, 244, 42, 48, '#f3d65c') + r(232, 244, 42, 48, '#f3d65c') + line('M167 244v48M146 268h42M253 244v48M232 268h42', '#141c11', 5) + r(190, 316, 42, 86, '#f3d65c') + p('M200 402v-52q10-14 20 0v52Z', '#141c11') +
      line('M46 402V250M46 300L10 262M46 280l34-40M46 256l-12-46', '#0c110b', 9) +
      [30, 104, 292, 356].map((x, i) => p(`M${x - 13} 402l6-${58 + i * 8} -8 -40 7 0 6 22 2 -30 7 0 1 30 5 -26 7 2 -4 34 8 -14 6 4 -13 34 1 ${46 + i * 8}Z`, i % 2 ? '#5f7431' : '#495a26')).join(''),
  },
  'ten-trom-bagdad': {
    sky: ['#2a1f5e', '#ef8a62'], ground: '#1a1236',
    back: layers(stars('#ffe9c0'), (w, h) =>
      many(Math.ceil(w / 130) + 1, (i) => {
        const x = i * 130 - 30, t = 60 + rnd(i) * 80
        return r(x, h - t, 84, t + 2, '#5a2f6e') + p(`M${x + 4} ${h - t}q-10-50 38-86 48 36 38 86Z`, '#7d3f78') + r(x + 98, h - t - 90, 14, t + 92, '#5a2f6e') + p(`M${x + 94} ${h - t - 88}q11-40 22 0Z`, '#7d3f78')
      })),
    subject:
      p('M36 236q80-46 160-8t170-24l-10 40q-84 48-164 14t-150 14Z', '#c93a35') + p('M50 240q74-36 148-4t154-20l-4 14q-80 44-156 10t-140 14Z', '#ffc65c') +
      many(8, (i) => line(`M${34 + i * 5} ${246 + i * 3}l-10 14M${360 - i * 3} ${212 + i * 4}l12 12`, '#ffc65c', 3)) +
      p('M168 222q-6-68 32-76 38 4 34 72Z', '#f1ead8') + p('M150 230q48-34 104-6l-14 16q-44-12-78 6Z', '#2d6f73') + c(200, 120, 19, '#c98a62') + p('M178 116q0-34 24-34t22 30q-22-8-46 4Z', '#c93a35') + c(204, 86, 5, '#ffc65c') +
      line('M222 160l52-34M178 162l-34 34', '#c98a62', 11) + p('M160 260q40 20 100 0l-14 20q-40 10-72 0Z', '#1a1236', 'opacity=".2"'),
  },
  'con-sot-vang': {
    sky: ['#3f7690', '#dfeaea'], ground: '#f6f8f6',
    back: layers(peaks('#86a9b5', 300, 240, 3), peaks('#c3d6da', 170, 160, 12)),
    subject:
      p('M160 402q-6-90 50-130h200v130Z', '#f6f8f6') + p('M160 402q-6-90 50-130l30 0q-50 50-40 130Z', '#c8d8db') +
      `<g transform="rotate(-13 230 260)">${r(130, 168, 176, 100, '#7a4a2c')}${many(4, (i) => r(130, 188 + i * 22, 176, 4, '#573220'))}${p('M108 172l110-74 110 74Z', '#573220')}${p('M104 168l114-80 114 80-12 6-102-66-102 66Z', '#fff')}${r(158, 196, 36, 34, '#ffc65c')}${r(236, 196, 38, 72, '#2f1c14')}${r(270, 88, 20, 46, '#573220')}</g>` +
      p('M48 402l8-56q-4-34 20-36 26 2 22 36l8 56h-22l-6-34-6 34Z', '#22222a') + c(77, 292, 16, '#efc7a4') + r(56, 280, 42, 6, '#22222a') + p('M64 282q0-24 13-24t13 24Z', '#22222a') + r(72, 297, 9, 5, '#22222a') + line('M100 330l24 24 4 46', '#7a4a2c', 5) +
      many(26, (i) => c(rnd(i + 60) * 400, rnd(i + 160) * 380, 2 + rnd(i) * 3, '#fff')),
  },
  'tears-of-steel': {
    sky: ['#28313d', '#e58a4e'], ground: '#12161c',
    back: layers((w, h) => many(3, (i) => p(`M${w * (0.02 + i * 0.36)} ${h}q${w * 0.13}-${h * 0.8} ${w * 0.26} 0Z`, '#5d5560', 'opacity=".6"')), roofs('#343a47', '#8fe0e8', 110)),
    subject:
      p('M96 402l14-124 50-42h80l50 42 14 124Z', '#3f4d5c') + p('M200 236h40l50 42 14 124H200Z', '#2a3541') + c(200, 306, 28, '#12161c') + c(200, 306, 19, '#7be3ee') + c(200, 306, 9, '#fff') +
      r(180, 206, 40, 34, '#1b232c') + p('M132 116l22-40h92l22 40-10 78-28 20h-60l-28-20Z', '#5e7081') + p('M200 76h46l22 40-10 78-28 20h-30Z', '#3f4d5c') + r(142, 124, 116, 34, '#12161c', 'rx="17"') + c(174, 141, 10, '#ff5a3c') + c(226, 141, 10, '#ff5a3c') +
      many(5, (i) => line(`M${172 + i * 14} 180v22`, '#12161c', 5)) + line('M246 76l20-48', '#5e7081', 6) + c(268, 24, 8, '#ff5a3c') + c(98, 282, 32, '#5e7081') + c(302, 282, 32, '#2a3541') + line('M90 306L58 380M310 306l32 74', '#3f4d5c', 24),
  },
  'the-kid': {
    sky: ['#7b6a5a', '#e9c994'], ground: '#33261f',
    back: (w, h) =>
      r(0, 0, w, h, '#a8683f') +
      many(Math.ceil(h / 26), (j) => many(Math.ceil(w / 62) + 1, (i) => (rnd(i * 7 + j * 13) > 0.62 ? r(i * 62 - (j % 2) * 31, j * 26, 56, 20, rnd(i + j) > 0.5 ? '#b97748' : '#965a36') : ''))),
    subject:
      p('M70 402V150q130-110 260 0v252Z', '#4a2f22') + p('M92 402V164q108-88 216 0v238Z', '#241813') + r(50, 384, 300, 18, '#c9a77c') + r(30, 394, 340, 10, '#a08259') +
      p('M130 384l8-92q-10-60 34-64 42 6 34 62l6 94h-32l-10-60-10 60Z', '#0f0c0c') + p('M160 236h24v50h-24Z', '#d9cbb4') + c(172, 200, 24, '#efc7a4') + p('M144 192q4-44 28-44t28 44Z', '#0f0c0c') + r(136, 188, 72, 8, '#0f0c0c') + r(165, 208, 14, 7, '#0f0c0c') +
      p('M218 384l4-50q-6-34 20-36 26 2 20 36l4 50h-20l-4-26-4 26Z', '#77705f') + line('M230 304l22 60', '#d9cbb4', 5) + c(242, 280, 19, '#efc7a4') + p('M218 276q0-28 26-28 30 2 22 26l10 6Z', '#8a6a4a') + line('M204 262l16 40', '#0f0c0c', 13),
  },
  haxan: {
    sky: ['#2a0f1f', '#c2402a'], ground: '#12060d',
    back: layers((w, h) => c(w * 0.5, h * 0.38, h * 0.27, '#ffcf7a'), peaks('#5e1c25', 130, 60), peaks('#360f1c', 80, 40, 14)),
    subject:
      [[60, 70, 1], [190, 170, 1.25], [20, 270, 0.75]].map(([x, y, s]) =>
        `<g transform="translate(${x} ${y}) scale(${s})">${line('M-10 70L150 40', '#12060d', 6)}${p('M-10 62l-44 2 6 22 44-8Z', '#12060d')}${p('M40 58q10-44 44-48l22 34 18 0-6 12-40 4-10 22-14-2 4-20Z', '#12060d')}${c(96, 4, 12, '#12060d')}${p('M78 0l36 4-8-10-2-34-18 30Z', '#12060d')}${p('M50 44Q20 10-6 22q20 10 22 30Z', '#12060d')}</g>`).join('') +
      p('M120 402q40-60 80-60t80 60Z', '#12060d') + many(5, (i) => p(`M${160 + i * 18} 366q-10-34 8-${54 + (i % 2) * 24} 14 30 6 54Z`, i % 2 ? '#ffcf7a' : '#ff7a3c')),
  },
  'hai-van-dam': {
    sky: ['#4cb8b0', '#0b4a63'], ground: '#06283a',
    back: layers((w, h) => many(7, (i) => p(`M${i * w * 0.16} 0h${w * 0.05}l${-w * 0.1} ${h}h${-w * 0.08}Z`, '#d5f5dc', 'opacity=".16"')), hills('#0d5c73', 90, 180), hills('#08394f', 50, 120)),
    subject:
      p('M22 210q60-74 190-74 120 0 170 70-46 74-176 74-130 0-184-70Z', '#8d5a35') + p('M22 210q180 34 360-4-46 74-176 74-130 0-184-70Z', '#5e3823') + p('M156 140l16-46h70l20 46Z', '#8d5a35') + r(196, 66, 12, 30, '#5e3823') + line('M202 68h26', '#5e3823', 9) +
      many(9, (i) => p(`M${60 + i * 34} ${152 - Math.sin((i / 8) * Math.PI) * 18}l9-16 9 16Z`, '#d98f4e')) + c(114, 204, 25, '#d98f4e') + c(114, 204, 18, '#ffe9a0') + [186, 242, 294].map((x) => c(x, 202, 15, '#d98f4e') + c(x, 202, 10, '#ffe9a0')).join('') +
      p('M98 190L-160 130v150l258-62Z', '#ffe9a0', 'opacity=".22"') + p('M376 180l34-30v112l-34-30Z', '#d98f4e') +
      many(9, (i) => c(330 + rnd(i) * 60, 120 - i * 13, 3 + rnd(i + 2) * 6, 'none', 'stroke="#d5f5dc" stroke-width="2"')) +
      many(4, (i) => line(`M${40 + i * 96} 402q-20-30 0-54t0-${36 + i * 6}`, '#2e8f7a', 9)),
  },
  'co-xe-ma': {
    sky: ['#16243f', '#8fb0c4'], ground: '#0b1220',
    back: layers(stars('#fff'), (w, h) => c(w * 0.5, h * 0.4, h * 0.24, '#e6eef0'), hills('#2c425f', 70, 240)),
    subject:
      p('M44 396l14-74q-30-26-24-60-22-10-24-36l28-30 24 12q40 28 100 24l22 24-8 62 14 78h-14l-20-66-46 4-24 62h-14l8-68Z', '#0b1220') + line('M150 260h80M40 230l190 0', '#0b1220', 6) +
      p('M214 318l12-76h140l22 76Z', '#0b1220') + p('M352 318V176h10l30 142Z', '#0b1220') + wheel(246, 350, 48, '#0b1220', '#7694aa') + wheel(346, 350, 48, '#0b1220', '#7694aa') +
      p('M248 246q0-92 38-106 38 16 34 106Z', '#0b1220') + p('M268 168q16-20 30 0l-4 22h-22Z', '#e6eef0') + c(278, 172, 4, '#0b1220') + c(290, 172, 4, '#0b1220') + line('M314 236L330 60', '#0b1220', 6) + p('M334 62q-60-34-104 16 50-26 102 2Z', '#0b1220'),
  },
  'may-quay': {
    sky: ['#e9e0c9', '#d9b48a'], ground: '#1c1c1e',
    back: layers((w, h) => many(12, (i) => p(`M${w / 2} ${h * 0.45}L${w / 2 + Math.cos((i * Math.PI) / 6) * w} ${h * 0.45 + Math.sin((i * Math.PI) / 6) * w}L${w / 2 + Math.cos((i * Math.PI) / 6 + 0.26) * w} ${h * 0.45 + Math.sin((i * Math.PI) / 6 + 0.26) * w}Z`, '#d8412f')), towers('#3a3a3e', '#e9e0c9', 110, 58)),
    subject:
      line('M200 250L112 400M200 250l88 150M200 250v150', '#1c1c1e', 11) + r(120, 130, 160, 124, '#1c1c1e') + r(120, 130, 160, 20, '#48484d') + c(160, 92, 44, '#1c1c1e') + c(244, 92, 44, '#1c1c1e') + c(160, 92, 13, '#e9e0c9') + c(244, 92, 13, '#e9e0c9') +
      c(200, 196, 52, '#48484d') + c(200, 196, 43, '#fbf6ea') + p('M160 196q40-38 80 0-40 38-80 0Z', '#fff', 'stroke="#1c1c1e" stroke-width="5"') + c(200, 196, 17, '#2d7f96') + c(200, 196, 8, '#1c1c1e') + c(206, 190, 4, '#fff') + line('M280 204h30v26', '#1c1c1e', 8) + c(310, 234, 9, '#d8412f'),
  },
  'elephants-dream': {
    sky: ['#17302e', '#b98a3e'], ground: '#0d1817',
    back: (w, h) => many(Math.ceil(w / 120) + 1, (i) => r(i * 120, 0, 22, h, '#254743') + r(i * 120, 0, 7, h, '#37645d') + line(`M${i * 120 + 14} ${60 + rnd(i) * 200}h120`, '#254743', 12)),
    subject:
      gear(120, 128, 78, '#c78f3d', '#2b4a44') + gear(272, 178, 92, '#8b5a2b', '#17302e') + gear(140, 276, 52, '#e0b566', '#2b4a44') + r(-20, 366, 440, 14, '#0d1817') + many(9, (i) => line(`M${-10 + i * 54} 366v-34`, '#0d1817', 4)) + line('M-20 332h440', '#0d1817', 5) +
      p('M120 366l6-54q-2-34 18-36 22 2 18 36l8 54Z', '#0d1817') + c(144, 260, 14, '#e8c9a0') + p('M128 256q2-16 18-16t16 14Z', '#e6e6e0') + line('M160 300l24 20v46', '#0d1817', 5) +
      p('M226 366l4-64q0-30 18-32 20 2 18 32l6 64Z', '#162826') + c(248, 252, 14, '#e8c9a0') + p('M232 250q0-20 18-18 18 2 14 16Z', '#5b2c1c'),
  },
}

const cache = new Map<string, string>()

export function artUrl(name: string, wide: boolean): string {
  const key = `${name}${wide}`
  const hit = cache.get(key)
  if (hit) return hit
  const scene = SCENES[name]
  if (!scene) return ''
  const [w, h, horizon, scale, x] = wide ? [1600, 900, 800, 1.8, 800] : [400, 600, 440, 1, 0]
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
    `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${scene.sky[0]}"/><stop offset="1" stop-color="${scene.sky[1]}"/></linearGradient></defs>` +
    r(0, 0, w, h, 'url(#s)') +
    (scene.back?.(w, horizon) ?? '') +
    `<g transform="translate(${x} ${horizon - 400 * scale}) scale(${scale})">${scene.subject}</g>` +
    r(0, horizon, w, h - horizon, scene.ground) +
    '</svg>'
  const url = `data:image/svg+xml,${encodeURIComponent(svg)}`
  cache.set(key, url)
  return url
}

export const artGround = (name: string) => SCENES[name]?.ground ?? '#170a0c'
export const artNames = Object.keys(SCENES)
