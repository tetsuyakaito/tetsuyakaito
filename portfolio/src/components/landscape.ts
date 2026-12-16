// Paint each depth layer on a fixed character grid once. Only the water highlights
// and the relative positions of the layers change during the animation.
type Brush = CanvasRenderingContext2D
const sin = Math.sin
const abs = Math.abs
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const noise = (x: number, y: number) => {
  const n = sin(x * 31.831 + y * 67.73) * 18711.151
  return n - Math.floor(n)
}
const ramp = ' .:;=+*x%#@'
const sun = ['#9f4431', '#c45239', '#e76747', '#ef7256', '#f47c59']
const ink = ['#2e3936','#42534c','#586b60','#6e8274','#99ab97','#c6ccbb','#e1dfce','#fff9e8']

export function landscape(el: HTMLCanvasElement) {
  const width = el.clientWidth
  const height = el.clientHeight
  const screen = el.getContext('2d')
  if (!screen || !width || !height) return
  const scale = Math.min(2, window.devicePixelRatio || 1)
  el.width = Math.round(width * scale)
  el.height = Math.round(height * scale)
  const columns = Math.round(Math.max(98, Math.min(160, width / 4.45)))
  const rows = Math.round(columns * height / width / 1.65)
  const dx = el.width / columns, dy = el.height / rows
  const font = 'bold ' + (dx * 1.64) + 'px Consolas, "Courier New", monospace'

  function layer() {
    const canvas = document.createElement('canvas')
    canvas.width = el.width
    canvas.height = el.height
    const brush = canvas.getContext('2d')!
    brush.font = font
    brush.textBaseline = 'middle'
    return brush
  }
  const sky = layer(), fuji = layer(), shore = layer()
  const cell = (ctx: Brush, i: number, j: number, char: string, color: string, a = 1) => {
    ctx.fillStyle = color
    ctx.globalAlpha = clamp(a)
    ctx.fillText(char, i * dx, (j + .55) * dy)
  }
  const horizon = .755
  const ripples: [number, number, number, number][] = []
  for (let i = 0; i < columns; i++) {
    const x = (i + .5) / columns
    const u = x - .465
    const fall = Math.max(0, abs(u) - .041)
    const summit = .242 + (1 - (1 - fall / .53) ** 1.97) * .496
      + .005 * sin(62*x) + .004 * sin(150*x) + .008 * (noise(i,2) - .5)
    const edge = clamp((.5 - abs(.5 - x)) * 11)
    const ridge = .63 + .054 * sin(11*x - 3.5) + .016 * sin(32*x) + .008 * sin(77*x)
      - .05 * noise(i,1) ** 4
    const trees = .72 - .18 * Math.abs(2*x - 1) ** 2 + .016 * sin(20*x)
      + .013 * sin(42*x) - .05 * noise(i,4) ** 3
    for (let j = 0; j < rows; j++) {
      const y = (j + .5) / rows
      const rnd = noise(i,j)
      const ds = Math.hypot((x - .71) * width / height, y - .265)
      const distance = clamp((.92 - y) * 6) * edge
      if (ds < .195) {
        const cloud = y > .29 && noise(30,j) > .77
        const level = Math.floor(clamp(.66 + .65 * (rnd - .5) - y * .7) * 4.95)
        cell(sky, i, j, cloud ? '--==...:'[i%8] : '@#8%&$@#'[Math.floor(rnd*8)], sun[level], cloud ? .48 : 1)
      } else if (y < .58 && rnd > .987) {
        cell(sky,i,j, rnd > .995 ? '+' : '.', ink[4], .58 * edge)
      }
      if (y > .21 && y < .47 && sin(j*68) > .58) {
        const cloud = .55 * sin(x*15+j*25) + .4 * sin(x*5+j*82)
        if (cloud > .24) cell(sky, i,j, rnd>.33 ? '_' : '-', ink[4], cloud*.58*edge)
      }

      if (y >= summit && y < horizon) {
        // Radial ridges run down from the crater. Each channel breaks the
        // snow line at a different height, like dry ink on the flank.
        const t = y - .23
        const a = Math.atan2(u, t + .02)
        const cut = sin(30*a + 4*t) + .56*sin(67*a - 5*t) + .4*sin(113*a)
        const light = .58 - .22 * a + .23 * cut + .36*(rnd-.5)
        const snow = t < .184 - .055*abs(a) + .039*cut + rnd*.048
        const rock = clamp(light * (1.12 - t) + .14 * (1-t) + .14 * sin(63*a+t*7))
        const tone = snow ? clamp(.85 + .18*cut + .13 * (rnd-.45) - .12*a) : rock*.98
        const glyph = snow && rnd>.79 ? (u<0 ? '/' : '\\') : ramp[1 + Math.round(9*tone)]
        cell(fuji, i, j, glyph, ink[Math.round(tone*7)], distance * clamp(1.55-t*2.4))
      }

      if (y < horizon && (y > ridge || y > trees)) {
        const near = y > trees
        const depth = near ? y - trees : y - ridge
        const shade = (.29 + .64*rnd) * clamp(1.16-depth*5)
        const glyph = near && depth < .019 ? '^' : ramp[Math.floor(1+shade*9)]
        cell(shore,i,j,glyph,ink[near ? 1+Math.round(shade*2) : 2+Math.round(shade*2)],edge*(near ? .96 : .78))
      }
      if (y >= horizon) {
        const wave = sin(x*32 + j*6) * .7 + sin(105*x-j) * .35 + rnd
        if (wave > .45 || y < .785) {
          const fade = clamp((.98-y)*6) * edge
          const lit = abs(x-.71) < (rnd*.125+.012)
          const shade = lit ? sun[2] : ink[4]
          cell(shore,i,j,wave > 1.1 ? '=' : (rnd>.27 ? '-' : '.'),shade, fade*(.27+rnd*.47))
          if (rnd > .48) ripples.push([i,j,fade,lit ? 1 : 0])
        }
      }
    }
  }
  // Birds made from the same monospaced marks as the rest of the sky.
  cell(sky,.16*columns,.26*rows,'-v-',ink[5],.83)
  cell(sky,.22*columns,.19*rows,'\\_/',ink[5],.75)
  cell(sky,.28*columns,.235*rows,'v',ink[5],.82)
  screen.font = font
  screen.textBaseline = 'middle'
  return {
    paint(time: number, x: number, y: number) {
      screen.clearRect(0,0,el.width,el.height)
      screen.globalAlpha = 1
      screen.drawImage(sky.canvas, Math.round(scale*(x*17 + sin(time*.25)*1.6)), Math.round(scale*y*10))
      screen.drawImage(fuji.canvas, Math.round(scale*x*6), Math.round(scale*y*4))
      screen.drawImage(shore.canvas,0,0)
      for (const [i,j,fade,lit] of ripples) {
        const shimmer = sin(i*.37 + j*4 - time*1.7)
        if (shimmer > .48) cell(screen,i,j,'~',lit ? sun[3] : ink[6], (shimmer-.48)*fade*1.5)
      }
    }
  }
}
