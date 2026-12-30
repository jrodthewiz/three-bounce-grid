import * as T from 'three'
export { bake } from './bake.js'
export function volume({ data, size, bounds }) {
  const texture = new T.Data3DTexture(data, size, size, size)
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  const strength = { value: 1 }
  return {
    texture,
    strength,
    material(options = {}) {
      const m = new T.MeshStandardMaterial(options)
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, {
          field: { value: texture },
          amount: strength,
          low: { value: new T.Vector3(...bounds.slice(0, 3)) },
          high: { value: new T.Vector3(...bounds.slice(3)) },
        })
        s.vertexShader =
          'varying vec3 samplePoint;\n' +
          s.vertexShader.replace(
            '#include <project_vertex>',
            '#include <project_vertex>\nsamplePoint=(modelMatrix*vec4(transformed,1.)).xyz;',
          )
        s.fragmentShader =
          'varying vec3 samplePoint; uniform highp sampler3D field; uniform vec3 low,high; uniform float amount;\n' +
          s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
 vec3 uvw=(samplePoint-low)/(high-low);
 if(all(greaterThanEqual(uvw,vec3(0.))) && all(lessThanEqual(uvw,vec3(1.)))){
 vec4 lightCell=texture(field,uvw);
 outgoingLight=mix(outgoingLight,outgoingLight*(.6+.4*lightCell.a)+lightCell.rgb*diffuseColor.rgb*1.7,amount);
 }
 #include <opaque_fragment>`,
          )
      }
      return m
    },
  }
}
