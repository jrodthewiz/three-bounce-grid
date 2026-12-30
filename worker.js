import { bake } from './bake.js'
self.onmessage = ({ data }) => {
  const result = bake(data)
  self.postMessage({ result, id: data.id }, [result.data.buffer])
}
