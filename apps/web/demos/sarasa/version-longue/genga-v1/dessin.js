/* global THREE, width, height, offset, speech, renderer, render, sceneAt, secondTape, camera, kuroro */
// Planche fixe : le contour est calculé dans le moteur, à partir de la profondeur et des matériaux.
const paperScene = new THREE.Scene()
const paperCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
const rt = new THREE.WebGLRenderTarget(width, height, {
  depthTexture: new THREE.DepthTexture(width, height),
})
rt.texture.colorSpace = THREE.SRGBColorSpace
const pen = new THREE.ShaderMaterial({
  uniforms: {
    surface: { value: rt.texture },
    zmap: { value: rt.depthTexture },
    stepUV: { value: new THREE.Vector2(1 / width, 1 / height) },
  },
  vertexShader: 'varying vec2 q; void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `
 uniform sampler2D surface,zmap;
 uniform vec2 stepUV;
 varying vec2 q;
 float z(vec2 p){return log(max(0.00015,1.-texture2D(zmap,p).x));}
 float tone(vec2 p){return sqrt(dot(texture2D(surface,p).rgb,vec3(.29,.57,.14)));}
 void main(){
  float y=tone(q),d=z(q),edge=0.,fold=0.;
  for(int i=0;i<4;i++){
    float a=float(i)*.785398;
    vec2 h=vec2(cos(a),sin(a))*stepUV*1.04;
    float l=tone(q-h),r=tone(q+h);
    edge=max(edge,abs(l-r));
    fold=max(fold,abs(z(q-h)+z(q+h)-2.*d));
  }
  float m=max(smoothstep(.04,.22,edge),smoothstep(.007,.062,fold));
  vec3 paper=vec3(1.,.992,.966);
  vec3 line=vec3(.105,.157,.21);
  float shade=.04+.12*(1.-smoothstep(.095,.48,y))+.37*(1.-smoothstep(.015,.115,y));
  gl_FragColor=vec4(mix(paper,line,max(shade,.95*m)),1.);
 }`,
})
paperScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pen))
window.paperKey = (...[globalFrame, jaw, voice, side]) => {
  const index = globalFrame - offset * 24
  speech[index] = [0, 0, 0, 0, 0]
  if (voice >= 0) speech[index][voice] = jaw
  renderer.setRenderTarget(rt)
  render(index)
  const view = sceneAt(globalFrame / 24)
  if (globalFrame >= 1991 && globalFrame <= 2022) {
    const kept = secondTape.kept
    const corner = new THREE.Vector3(0.075, -0.044, 0.014)
    const hold = kept.localToWorld(corner.clone())
    const inv = kept.getWorldQuaternion(new THREE.Quaternion()).invert()
    const dir = camera.position.clone().sub(kept.position).normalize().applyQuaternion(inv)
    const theta = Math.atan2(dir.x, dir.z)
    kept.rotateY(theta - (theta < 0 ? -1 : 1) * 1.44)
    kept.position.add(hold.sub(kept.localToWorld(corner.clone())))
    renderer.render(view, camera)
  }
  if (globalFrame >= 1030 && globalFrame <= 1036) {
    const target = camera
      .getWorldDirection(new THREE.Vector3())
      .multiplyScalar(5)
      .add(camera.position)
    camera.position.y += 1.55
    camera.lookAt(target)
    renderer.render(view, camera)
  }
  if (side || (globalFrame >= 1584 && globalFrame < 1674)) {
    const at = kuroro.model.root.position
    camera.position.set(at.x + side, 1.32, at.z + 1.5)
    camera.lookAt(at.x - 0.02, 1.3, at.z)
    renderer.render(view, camera)
  }
  renderer.setRenderTarget(null)
  renderer.render(paperScene, paperCamera)
  return renderer.domElement.toDataURL('image/png').split(',')[1]
}
