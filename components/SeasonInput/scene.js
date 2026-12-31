const { sin, cos, PI } = Math
const leaves = ['#c34320', '#f68e36', '#a72e1d', '#f5bf58', '#e45d27']

function ellipse(ctx, x, y, rx, ry, angle, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, PI * 2)
  ctx.fill()
}

function leaf(ctx, x, y, angle, size, index) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(size, size)
  for (let i = -2; i <= 2; i++) {
    ctx.rotate(i * 0.85)
    ctx.fillStyle = leaves[(index + i + 2) % leaves.length]
    ctx.beginPath()
    ctx.moveTo(0, 1)
    ctx.lineTo(-1.7, -2)
    ctx.lineTo(0, i === 0 ? -7 : -5)
    ctx.lineTo(1.7, -2)
    ctx.fill()
    ctx.rotate(-i * 0.85)
  }
  ctx.fillRect(0, 0, 0.7, 5)
  ctx.restore()
}

function garden(ctx, width, time) {
  for (let i = 0; i < 3; i++) {
    const x = width * (0.23 + i * 0.27 + 0.085 * sin(time + i * 4))
    const y = -68 + 17 * cos(time * 1.6 + i * 7) + 4 * sin(time * 4)
    const wing = 1 + 3 * Math.abs(sin(time * 13 + i))
    for (const side of [-1, 1]) {
      ellipse(ctx, x + side * wing, y, wing, 5, side * 0.7, '#f7a441')
      ellipse(ctx, x + side * wing, y + 4, wing * 0.7, 2, 0, '#ffdc88')
    }
  }
}

function glow(ctx, x, y, width, height, shear, color, intensity) {
  ctx.save()
  ctx.transform(width, 0, shear * height, height, x, y)
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  light.addColorStop(0, `rgba(${color},${intensity})`)
  light.addColorStop(0.45, `rgba(${color},${intensity * 0.35})`)
  light.addColorStop(1, `rgba(${color},0)`)
  ctx.fillStyle = light
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

function ocean(ctx, width, time) {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const sun = '255,217,146'
  const drift = sin(time * 0.45) * 5
  glow(ctx, width * 0.68 + drift, -20, width * 0.28, 125, -0.54, sun, 0.08)
  ;[0.44, 0.6, 0.67, 0.73].forEach((position, i) => {
    const phase = time * 0.7 + i * 4
    const x = width * position + drift + sin(phase) * 4
    const strength = 0.11 + 0.04 * cos(phase) + i * 0.015
    const y = -5 + sin(x / 32 + time) * 2
    glow(ctx, x + 16, -32, 25 + i * 6, 105, -0.58, sun, strength)
    glow(ctx, x, y, 42 + i * 6, 9, 0, sun, strength * 2)
    glow(ctx, x - 7, 10, 32 + i * 5, 88, -0.35, '126,222,239', strength * 0.56)
  })
  ctx.restore()
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = `rgba(153,231,248,${i === 9 ? 0.8 : 0.22})`
    ctx.beginPath()
    for (let x = 5; x < width - 4; x += 2) {
      const edge = Math.max(0, 26 - Math.min(x, width - x))
      const wave = sin(x / 32 + time + i / 7) * 2 + cos(x / 15 - time * 1.5 + i / 4)
      ctx.lineTo(x, wave + i - 10 + edge * edge / 29)
    }
    ctx.stroke()
  }
  for (let i = 0; i < 6; i++) {
    const x = (time * 24 + i * 16) % (width - 110) + 50
    const y = 90 + 8 * sin(i * 4 + time) + 3 * sin(time * 3 + i)
    ellipse(ctx, x, y, 5, 1.4, -0.12, '#91babb')
    ellipse(ctx, x - 6, y, 2, 1, sin(time * 9 + i), '#64878d')
  }
}

// 静态细节只在尺寸或主题变化时绘制，避免每帧重画花草和叶堆。
function landscape(ctx, width, theme) {
  const random = Math.random
  if (theme === 'winter') {
    const snow = ctx.createLinearGradient(0, -12, 0, 2)
    snow.addColorStop(0, '#fff')
    snow.addColorStop(1, '#bdcee1')
    ctx.fillStyle = snow
    ctx.beginPath()
    ctx.moveTo(12, 4)
    for (let x = 24; x < width - 21; x += 4) {
      ctx.lineTo(x, -9 + sin(x / 24) * 1.5 + cos(x / 9) + random())
    }
    ctx.lineTo(width - 12, 4)
    ctx.quadraticCurveTo(width - 23, 0, width - 33, 0)
    ctx.lineTo(32, 0)
    ctx.fill()
    for (let i = 0; i < 12; i++) {
      const x = i < 5 ? 31 + random() * 20 : width - 30 - random() * 58
      ctx.fillStyle = 'rgba(208,228,248,.5)'
      ctx.beginPath()
      ctx.moveTo(x - 2, 0)
      ctx.lineTo(x, random() * 16)
      ctx.lineTo(x + 2, 0)
      ctx.fill()
    }
    return
  }
  for (let i = 0; i < width; i++) {
    const x = 22 + random() * (width - 44)
    const hill = Math.pow(sin(2 * PI * x / width), 4)
    if (theme === 'autumn') {
      leaf(ctx, x, 2 - random() * (6 + hill * 12), random() * 7, 0.5 + random() * 0.65, i)
    } else if (theme === 'spring') {
      const bloom = i % 17 === 0
      const height = (7 + hill * (bloom ? 85 : 41)) * random() + 4
      const tilt = random() * 0.6 - 0.3
      ctx.save()
      ctx.translate(x, 3)
      ctx.rotate(tilt)
      ctx.fillStyle = '#7b994b'
      ctx.fillRect(0, -height, 0.8, height)
      for (let j = 0; j < height - 4; j += 6) {
        const side = random() > 0.5 ? 1 : -1
        ellipse(ctx, side * 3, -j, 5, 1.9, -side * 0.8, `hsl(${78 + random() * 24},39%,${19 + random() * 31}%)`)
      }
      if (bloom) {
        for (let j = 0; j < 10; j++) {
          const a = j * PI / 5
          ellipse(ctx, 4 * cos(a), -height + 4 * sin(a), 3, 1.35, a, i % 3 ? '#fff9df' : '#ff9971')
        }
        ellipse(ctx, 0, -height, 2.6, 2.6, 0, '#efab32')
      }
      ctx.restore()
    }
  }
}

export default function animate(canvas, theme) {
  const ctx = canvas.getContext('2d')
  const still = document.createElement('canvas')
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame

  function start() {
    cancelAnimationFrame(frame)
    const width = canvas.clientWidth
    if (!width) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = still.width = width * ratio
    canvas.height = still.height = canvas.clientHeight * ratio
    const base = still.getContext('2d')
    base.scale(ratio, ratio)
    base.translate(0, 180)
    landscape(base, width, theme)
    ctx.scale(ratio, ratio)
    ctx.translate(0, 180)
    const winter = theme === 'winter'
    function draw(now) {
      const t = now / 1000
      ctx.clearRect(0, -180, width, canvas.clientHeight)
      ctx.drawImage(still, 0, -180, width, canvas.clientHeight)
      if (theme === 'spring') garden(ctx, width, t)
      else if (theme === 'summer') ocean(ctx, width, t)
      else {
        for (let i = 0; i < (winter ? 80 : 14); i++) {
          const progress = (i * 0.618 + t * (0.1 + i % 7 * 0.012)) % 1
          const x = 25 + (i * 137.5 % (width - 50)) + 15 * sin(t * 1.4 + i)
          const y = -178 + progress * 172
          ctx.globalAlpha = Math.min(1, progress * 3, (1 - progress) * 16)
          if (winter) ellipse(ctx, x, y, 0.5 + i % 4 * 0.3, 1, 0, '#ebf6ff')
          else leaf(ctx, x, y, t * 2 + i, 0.65 + sin(i + t) * 0.3, i)
        }
        ctx.globalAlpha = 1
      }
      if (!motion.matches) frame = requestAnimationFrame(draw)
    }
    draw(performance.now())
  }
  const observer = new ResizeObserver(start)
  observer.observe(canvas)
  motion.addEventListener('change', start)
  return () => {
    observer.disconnect()
    motion.removeEventListener('change', start)
    cancelAnimationFrame(frame)
  }
}
