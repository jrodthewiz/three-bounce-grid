import * as T from 'three'
import * as ui from './studio.js'
import { volume } from './index.js'
ui.view([6.25, 5.35, 9.45], [0, 1.33, 0])
const sun = new T.DirectionalLight(0xfff3e0, 1.68)
sun.position.set(3, 6, 4)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.normalBias = 0.012
ui.renderer.shadowMap.enabled = true
ui.renderer.shadowMap.type = T.PCFSoftShadowMap
ui.scene.add(sun, new T.HemisphereLight(0xfff9ee, 0xc5cede, 0.88))
const panel = new T.MeshStandardMaterial()
const box = (dims, at, mat) => ui.mesh(new T.BoxGeometry(...dims), mat, at)
const wall = box([0.12, 3.2, 3.9], [-1.33, 1.6, 0], panel)
const worker = new Worker(new URL('./worker.js', import.meta.url), {
  type: 'module',
})
let color = 'Vermilion',
  size = 24,
  enabled = true,
  id = 0,
  grid,
  room,
  show = false
const colors = { Vermilion: 0xf33d1f, Azure: 0x1464ed, Jade: 0x00ae74 }
function request() {
  panel.color.setHex(colors[color])
  ui.draw()
  worker.postMessage({
    id: ++id,
    size,
    panels: [
      {
        center: [wall.position.x + 0.06, 1.6, 0],
        width: 3.9,
        height: 3.2,
        rgb: panel.color.toArray(),
      },
    ],
  })
}
const slice = document.createElement('canvas')
slice.style.cssText =
  'position:absolute;inset:auto;height:auto;bottom:14%;right:5%;width:20%;border:2px solid white;image-rendering:pixelated'
slice.hidden = true
document.getElementById('overlay').append(slice)
function report(bytes) {
  ui.stats('Diffuse light   /   ' + (enabled ? 'ON' : 'OFF'), {
    Grid: size + ' × ' + size + ' × ' + size,
    Texture: (bytes / 1024).toFixed(1) + ' KiB',
    'Panel samples': 25,
  })
}
worker.onmessage = ({ data }) => {
  if (data.id !== id) return
  const result = data.result
  grid?.texture.dispose()
  grid = volume(result)
  grid.strength.value = Number(enabled)
  const mat = grid.material({ color: 0xebe9df, roughness: 0.72 })
  if (!room) {
    room = [
      box([4.8, 0.2, 4.2], [0, -0.1, 0], mat),
      box([4.8, 3.2, 0.14], [0, 1.6, -2], mat),
      ui.mesh(new T.SphereGeometry(0.82, 60, 40), mat, [-0.33, 0.83, 0.52]),
      ui.mesh(new T.CylinderGeometry(0.52, 0.52, 2, 64), mat, [0.56, 1, -0.89]),
      box([0.94, 0.88, 0.94], [1.28, 0.44, 0.5], mat),
    ]
    for (const item of [...room, wall])
      item.receiveShadow = item.castShadow = true
  } else {
    room[0].material.dispose()
    for (const o of room) o.material = mat
  }
  slice.width = slice.height = size
  const ctx = slice.getContext('2d'),
    pixels = ctx.createImageData(size, size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const a = (x + size * (y + size * Math.floor(size / 2))) * 4
      pixels.data.set(
        [...result.data.slice(a, a + 3).map((v) => Math.min(255, v * 2)), 255],
        (x + (size - y - 1) * size) * 4,
      )
    }
  ctx.putImageData(pixels, 0, 0)
  report(result.data.length)
  ui.draw()
}
ui.control('Panel color', color, Object.keys(colors), (v) => {
  color = v
  request()
})
ui.control('Wall position', -1.33, [-2.27, -1.22, 0.01], (v) => {
  wall.position.x = v
  request()
})
ui.control('Grid resolution', String(size), ['12', '24', '40'], (v) => {
  size = Number(v)
  request()
})
ui.control('Grid slice', show, null, (v) => (slice.hidden = !v))
ui.action('Turn bounce off', (el) => {
  enabled = !enabled
  if (grid) {
    grid.strength.value = Number(enabled)
    report(grid.texture.image.data.length)
  }
  el.textContent = enabled ? 'Turn bounce off' : 'Turn bounce on'
})
request()
ui.play()
