const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+-=<>@'
const MAX_POINTS = 90
const MAX_FLIGHTS = 4

const rand = (min, max) => min + Math.random() * (max - min)
const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const bezier = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c
const randomGlyph = () => GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length))

// 把单词画到离屏 canvas 上取样，得到粒子要落到的像素点
function sampleWord(text, font) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.font = font
  canvas.width = Math.ceil(ctx.measureText(text).width) + 4
  canvas.height = 24
  // 修改尺寸会重置画布状态，需要重新设置字体
  ctx.font = font
  ctx.textBaseline = 'top'
  ctx.fillText(text, 0, 3)

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const points = []
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (data[(y * canvas.width + x) * 4 + 3] > 80) points.push({ x, y })
    }
  }
  const stride = Math.max(1, points.length / MAX_POINTS)
  return points.filter((point, i) => Math.floor(i / stride) !== Math.floor((i - 1) / stride))
}

export default function createMound(canvas, { type, getLevel, isLive, onSettled }) {
  const ctx = canvas.getContext('2d')
  const isGlyph = type === 'glyphs'
  const cellW = isGlyph ? 4.8 : 5.6
  const cellH = isGlyph ? 6.4 : 5.6
  let width = 0
  let height = 0
  let cols = 0
  let rows = 0
  let cells = []
  let flights = []
  let queue = []
  let peak = 0.5
  let level = 0
  let time = 0
  let last = 0
  let raf = 0

  const drawDot = (x, y, radius, alpha) => {
    ctx.beginPath()
    ctx.fillStyle = 'rgba(245,245,245,' + alpha + ')'
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = rect.width
    height = rect.height
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    cols = Math.floor(width / cellW)
    rows = Math.floor((height * 0.7) / cellH)
    cells = Array.from({ length: cols * rows }, () => ({
      glyph: randomGlyph(),
      noise: Math.random(),
      big: Math.random() > 0.8
    }))
  }

  const drawMound = () => {
    if (level < 0.01) return
    ctx.font = '7px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
    for (let c = 0; c < cols; c++) {
      const gauss = Math.exp(-Math.pow(((c + 0.5) / cols - peak) / 0.19, 2))
      const wave = 0.86 + 0.14 * Math.sin(time * 2.1 + c * 0.37)
      const fade = isLive() ? 1 : Math.min(1, level * 5)
      const colH = Math.max(gauss > 0.08 ? 1.15 : 0.35, gauss * (0.34 + level * 0.78) * wave * rows) * fade
      for (let r = 0; r < rows && r <= colH; r++) {
        const cell = cells[r * cols + c]
        const edge = 1 - r / Math.max(1, colH)
        const alpha = clamp((0.12 + gauss * 0.66 + edge * 0.22 + level * 0.1) * fade, 0, 0.98)
        const x = c * cellW
        const y = height - r * cellH - 3
        if (isGlyph) {
          if (Math.random() < 0.08) cell.glyph = randomGlyph()
          ctx.fillStyle = 'rgba(240,240,240,' + alpha + ')'
          ctx.fillText(cell.glyph, x, y)
        } else {
          if (Math.random() < 0.02) cell.big = Math.random() > 0.8
          drawDot(x + 2.8, y - 2, cell.big ? 2.3 : 0.6 + cell.noise * 0.5, cell.big ? alpha : alpha * 0.6)
        }
      }
    }
  }

  const launch = ({ id, text, font, getTarget }) => {
    const target = getTarget()
    // 单词在排队时被识别修正删掉了
    if (!target) return
    const { x, y } = target
    const ox = width * peak
    const oy = height - (0.22 + level * 0.78) * rows * cellH - 4
    const particles = sampleWord(text, font).map((point, i) => ({
      sx: ox + rand(-14, 14),
      sy: oy + rand(-6, 10),
      cx: ox + (x - ox) * 0.35 + rand(-28, 18),
      cy: Math.min(oy, y) - rand(0, 30),
      px: point.x,
      py: point.y,
      start: time + i * 0.004 + rand(0, 0.08),
      duration: rand(0.52, 0.74)
    }))
    flights.push({ id, particles, target, getTarget, landed: false })
  }

  const pump = () => {
    while (queue.length && flights.filter((flight) => !flight.landed).length < MAX_FLIGHTS) launch(queue.shift())
  }

  const drawFlights = () => {
    flights = flights.filter((flight) => {
      let flying = 0
      let fading = 0
      flight.target = flight.getTarget() || flight.target
      flight.particles.forEach((p) => {
        const t = (time - p.start) / p.duration
        if (t < 1) flying++
        if (t < 0) return
        const tx = flight.target.x + p.px
        const ty = flight.target.y + p.py
        if (t < 1) {
          const k = ease(t)
          drawDot(bezier(k, p.sx, p.cx, tx), bezier(k, p.sy, p.cy, ty), 1.3 - k * 0.5, 0.55 + k * 0.45)
          return
        }
        // 落定后等整个单词到齐再淡出，与真实文字交叉过渡
        const alpha = flight.landed ? 1 - (time - flight.landedAt) / 0.16 : 1
        if (alpha > 0) {
          fading++
          drawDot(tx, ty, 0.8, alpha)
        }
      })
      if (!flying && !flight.landed) {
        flight.landed = true
        flight.landedAt = time
        onSettled(flight.id)
      }
      return flying || fading
    })
    pump()
  }

  const frame = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    time += dt
    peak = 0.5 + Math.sin(time * 0.35) * 0.04
    level += ((isLive() ? clamp(getLevel(), 0.12, 1) : 0) - level) * 0.1
    ctx.clearRect(0, 0, width, height)
    drawMound()
    drawFlights()
    raf = requestAnimationFrame(frame)
  }

  resize()
  raf = requestAnimationFrame(frame)

  return {
    resize,
    flyWord: (word) => queue.push(word),
    clear: () => {
      queue = []
      flights = []
    },
    destroy: () => cancelAnimationFrame(raf)
  }
}
