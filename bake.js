// Each rectangular emitter lies in a YZ plane. RGB is linear reflected radiance.
// Integrate small patches against distance and the emitting face's cosine.
export function bake({ panels, size = 24, bounds = [-3, 0, -3, 3, 4, 3] }) {
  if (
    !Number.isInteger(size) ||
    size < 2 ||
    size > 96 ||
    bounds.length !== 6 ||
    !bounds.every(Number.isFinite) ||
    bounds.slice(0, 3).some((v, i) => v >= bounds[i + 3])
  )
    throw new RangeError('Invalid volume')
  const sources = []
  for (const { center, width, height, rgb, side = 1 } of panels) {
    if (
      center.length !== 3 ||
      rgb.length !== 3 ||
      ![...center, ...rgb, width, height].every(Number.isFinite) ||
      width <= 0 ||
      height <= 0 ||
      Math.abs(side) !== 1 ||
      rgb.some((v) => v < 0)
    )
      throw new RangeError('Invalid panel')
    const [x, y, z] = center
    for (let u = 0; u < 5; u++)
      for (let v = 0; v < 5; v++)
        sources.push({
          x,
          y: y + (height * (v - 2)) / 5,
          z: z + (width * (u - 2)) / 5,
          area: (width * height) / 25,
          side,
          rgb,
        })
  }
  const data = new Uint8Array(4 * size ** 3)
  const sample = (i, k) =>
    bounds[k] + ((i + 0.5) * (bounds[k + 3] - bounds[k])) / size
  let idx = 0
  for (let k = 0; k < size; k++)
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = sample(i, 0),
          y = sample(j, 1),
          z = sample(k, 2)
        let r = 0,
          g = 0,
          b = 0,
          cover = 0
        for (const p of sources) {
          const dx = p.side * (x - p.x)
          if (dx <= 0) continue
          const d2 = dx * dx + (p.y - y) ** 2 + (p.z - z) ** 2 + p.area * 0.25
          const weight = (p.area * dx) / (2 * Math.PI * d2 * Math.sqrt(d2))
          r += p.rgb[0] * weight
          g += p.rgb[1] * weight
          b += p.rgb[2] * weight
          if (p.y > y) cover += (weight * (p.y - y)) / Math.sqrt(d2)
        }
        for (const value of [r, g, b, 1 - cover])
          data[idx++] = Math.round(255 * Math.max(0, Math.min(1, value)))
      }
  return { size, bounds, data }
}
