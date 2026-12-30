# Bounce Grid

Give a room some reflected color without tracing rays every frame. A worker samples rectangular panels into a small 3D texture. Ordinary meshes read the texture at their world position.

[**Open the interactive playground ↗**](https://jrodthewiz.github.io/three-bounce-grid/)

[![A vermilion partition casts a warm tint across three white shapes](preview.png)](https://jrodthewiz.github.io/three-bounce-grid/)

## Try it

1. Change **Panel color** from vermilion to azure. Watch the white ball nearest the wall.
2. Use **Turn bounce off** to isolate the direct lighting without moving the camera.
3. Move the wall and toggle **Grid slice** to inspect a vertical cross-section of the field.

## Use it in a scene

Copy [bake.js](bake.js) and [index.js](index.js) into a Three.js 0.180.0 scene with lights. This short example bakes on the calling thread. The playground uses [worker.js](worker.js) and transfers the finished buffer.

```js
import * as THREE from 'three'
import { bake, volume } from './index.js'

const result = bake({
  size: 24,
  bounds: [-3, 0, -3, 3, 4, 3],
  panels: [{ center: [-1, 1.5, 0], width: 3, height: 3, rgb: [1, 0.1, 0] }]
})
const field = volume(result)
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.6), field.material())
ball.position.y = 1
scene.add(ball)
```

Each panel is parallel to the YZ plane. Linear RGB represents reflected radiance. Set `side: -1` to emit toward negative X. The approximation integrates 25 patches per panel and estimates sky coverage. It ignores intervening objects, further bounces and surface orientation. Use regular meshes without instancing. Set `field.strength.value` to 0 to compare and dispose of `field.texture` and the materials when finished.

## Run locally

From the repo root, use Node 22 or newer for the tests. The browser example uses WebGL 2 and imports Three.js 0.180.0 from jsDelivr. It needs an internet connection and no account.

```sh
npm install
npm test
python -m http.server 8000 --bind 127.0.0.1
```

Open `localhost:8000` in your browser. Drag to orbit, scroll to zoom and use **Reset** to start over. [demo.js](demo.js) connects the controls to the scene. [test.js](test.js) contains the checks.
