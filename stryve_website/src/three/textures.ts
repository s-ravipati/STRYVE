import * as THREE from 'three'
import { MARK_BAR, MARK_BODY } from '../components/brand/Mark'

/** Small deterministic RNG, so the floor is the same on every visit. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

/** Maple strip flooring: narrow boards, staggered joints, faint grain. */
export function mapleTexture(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const r = rng(7)
  const strips = 16
  const h = size / strips
  for (let i = 0; i < strips; i++) {
    let x = -r() * size * 0.4
    while (x < size) {
      const w = size * (0.28 + r() * 0.42)
      g.fillStyle = `hsl(${31 + r() * 5} ${58 + r() * 12}% ${66 + r() * 9}%)`
      g.fillRect(x, i * h, w, h)
      g.save()
      g.beginPath()
      g.rect(x, i * h, w, h)
      g.clip()
      for (let k = 0; k < 16; k++) {
        const y = i * h + r() * h
        g.strokeStyle = `rgba(122,74,28,${0.03 + r() * 0.08})`
        g.lineWidth = (0.5 + r() * 1.6) * (size / 2048)
        g.beginPath()
        g.moveTo(x, y)
        g.bezierCurveTo(x + w * 0.3, y + (r() - 0.5) * h * 0.4, x + w * 0.7, y + (r() - 0.5) * h * 0.4, x + w, y)
        g.stroke()
      }
      g.restore()
      g.fillStyle = 'rgba(88,50,16,.5)'
      g.fillRect(x + w - 1.5 * (size / 2048), i * h, 2 * (size / 2048), h)
      x += w
    }
    g.fillStyle = 'rgba(88,50,16,.42)'
    g.fillRect(0, i * h, size, 2 * (size / 2048))
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 16
  return t
}

/** The PowerThru mark as one-colour court paint. */
export function markTexture() {
  const c = document.createElement('canvas')
  c.width = 1770
  c.height = 946
  const g = c.getContext('2d')!
  g.translate(-120, -580)
  g.fillStyle = '#fff'
  g.fill(new Path2D(MARK_BODY))
  g.fill(new Path2D(MARK_BAR))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 16
  return t
}

/** Soft contact darkening where the band meets the floor. */
export function contactTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(128, 128, 20, 128, 128, 128)
  grad.addColorStop(0, 'rgba(20,10,4,.75)')
  grad.addColorStop(0.35, 'rgba(20,10,4,.4)')
  grad.addColorStop(1, 'rgba(20,10,4,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}
