import type * as Three from 'three'
import type { SceneRuntime } from './TourRenderer'

export const initialShot = {
  pan: 0,
  tilt: 0,
  roll: 0,
  forward: 0,
  side: 0,
  lift: 0,
  zoom: 1,
  exposure: 0,
  focus: 4,
  blur: 0,
}
export type Shot = typeof initialShot
export interface PhotoStudio {
  open: () => void
  draw: (canvas: HTMLCanvasElement, shot: Shot, hd: boolean) => void
  close: () => void
}
export function shotSize(aspect: number, hd: boolean) {
  const edge = hd ? 1920 : 960
  return {
    width: Math.max(1, Math.round(edge * Math.min(1, aspect))),
    height: Math.max(1, Math.round(edge / Math.max(1, aspect))),
  }
}

// The depth and colour attachments always come from the same camera and render.
const fragmentShader = /* glsl */ `
varying vec2 point;
uniform sampler2D imageMap;
uniform sampler2D depthMap;
uniform vec2 pixel;
uniform float nearPlane, farPlane, focus, aperture, light;
float distanceAt(vec2 uv) {
  float depth=texture2D(depthMap,uv).r;
  return nearPlane*farPlane/(farPlane-depth*(farPlane-nearPlane));
}
void main() {
  float z=distanceAt(point);
  float radius=aperture*min(1.,abs(z-focus)/max(.1,z));
  vec3 colour=texture2D(imageMap,point).rgb;
  float total=1.;
  if(radius>.35){
    for(int i=1;i<=16;i++){
      float a=float(i)*2.399963;
      vec2 uv=point+vec2(cos(a),sin(a))*sqrt(float(i)/16.)*pixel*radius;
      float w=smoothstep(.72,.96,distanceAt(uv)/z);
      colour+=texture2D(imageMap,uv).rgb*w;
      total+=w;
    }
  }
  vec2 edge=point-.5;
  vec3 radiance=colour*light/total;
  radiance*=.84-.5*dot(edge,edge);
  gl_FragColor=vec4(pow(max(radiance,vec3(0.)),vec3(1.17)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

function photoLens(T: typeof Three, camera: Three.PerspectiveCamera) {
  const target = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1) })
  const uniforms = {
    imageMap: { value: target.texture },
    depthMap: { value: target.depthTexture },
    nearPlane: { value: camera.near },
    farPlane: { value: camera.far },
    pixel: { value: new T.Vector2() },
    focus: { value: 4 },
    aperture: { value: 0 },
    light: { value: 1 },
  }
  const screen = new T.Scene()
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const material = new T.ShaderMaterial({
    uniforms,
    fragmentShader,
    vertexShader: 'varying vec2 point; void main(){point=uv; gl_Position=vec4(position.xy,0.,1.);}',
    depthTest: false,
    depthWrite: false,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  screen.add(quad)
  return {
    target,
    uniforms,
    screen,
    flat,
    dispose() {
      target.dispose()
      quad.geometry.dispose()
      material.dispose()
    },
  }
}

export function positionShot(
  camera: Three.PerspectiveCamera,
  origin: Three.PerspectiveCamera,
  shot: Shot,
) {
  const rad = Math.PI / 180
  camera.copy(origin)
  camera.translateX(shot.side)
  camera.translateY(shot.lift)
  camera.translateZ(-shot.forward)
  camera.rotateY(-shot.pan * rad)
  camera.rotateX(shot.tilt * rad)
  camera.rotateZ(shot.roll * rad)
  camera.zoom = origin.zoom * shot.zoom
  camera.updateProjectionMatrix()
}

/** Stop the dolly at the first visible wall, leaving space for the near plane. */
export function limitDolly(
  ray: Three.Raycaster,
  cameras: { camera: Three.PerspectiveCamera; origin: Three.PerspectiveCamera },
  surfaces: Three.Object3D[],
) {
  const { camera, origin } = cameras
  const path = camera.position.clone().sub(origin.position)
  const distance = path.length()
  if (!distance) return
  ray.set(origin.position, path.normalize())
  const clearance = Math.max(0.12, camera.near * 2)
  ray.far = distance + clearance
  const hit = ray.intersectObjects(surfaces, false)[0]
  if (hit)
    camera.position
      .copy(origin.position)
      .addScaledVector(path, Math.max(0, hit.distance - clearance))
}

export function createPhotoStudio(
  T: typeof Three,
  runtime: SceneRuntime,
  controls: { pause: (active: boolean) => void; walls: () => Three.Object3D[] },
): PhotoStudio {
  const { renderer, scene } = runtime
  const ray = new T.Raycaster()
  const origin = runtime.camera.clone()
  const camera = origin.clone()
  let lens: ReturnType<typeof photoLens> | undefined
  return {
    open() {
      origin.copy(runtime.camera)
      lens ??= photoLens(T, origin)
      controls.pause(true)
    },
    draw(canvas, shot, hd) {
      if (!lens) return
      const { target, uniforms, screen, flat } = lens
      const { width, height } = shotSize(origin.aspect, hd)
      const size = renderer.getSize(new T.Vector2())
      const ratio = renderer.getPixelRatio()
      const old = renderer.getRenderTarget()
      positionShot(camera, origin, shot)
      limitDolly(ray, { camera, origin }, controls.walls())
      target.setSize(width, height)
      uniforms.pixel.value.set(1 / width, 1 / height)
      uniforms.light.value = 2 ** shot.exposure
      uniforms.focus.value = shot.focus
      uniforms.aperture.value = (shot.blur * Math.max(width, height)) / 960
      try {
        renderer.setRenderTarget(target)
        renderer.render(scene, camera)
        renderer.setRenderTarget(null)
        renderer.setSize(width / ratio, height / ratio, false)
        renderer.render(screen, flat)
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        if (!context) throw Error('Canvas unavailable')
        context.drawImage(renderer.domElement, 0, 0, width, height)
      } finally {
        renderer.setSize(size.x, size.y, false)
        renderer.setRenderTarget(old)
      }
    },
    close() {
      lens?.dispose()
      lens = undefined
      controls.pause(false)
    },
  }
}
