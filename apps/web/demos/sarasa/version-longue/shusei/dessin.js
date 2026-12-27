// Planche fixe : le contour est calculé dans le moteur, à partir de la profondeur et des matériaux.
const paperScene = new THREE.Scene()
const paperCamera = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
const rt = new THREE.WebGLRenderTarget(width,height,{depthTexture:new THREE.DepthTexture(width,height)})
rt.texture.colorSpace=THREE.SRGBColorSpace
const mask=new THREE.WebGLRenderTarget(width,height,{depthTexture:new THREE.DepthTexture(width,height)})
const flat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide})
const pen=new THREE.ShaderMaterial({
 uniforms:{fgZ:{value:mask.depthTexture},allInk:{value:0},surface:{value:rt.texture},zmap:{value:rt.depthTexture},stepUV:{value:new THREE.Vector2(1/width,1/height)}},
 vertexShader:'varying vec2 q; void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 uniform sampler2D surface,zmap,fgZ;uniform float allInk;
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
  float fg=texture2D(fgZ,q).x;
  float actor=max(allInk,step(fg,.999999)*step(fg,texture2D(zmap,q).x+.000002));
  float ink=max(smoothstep(.058,.21,edge),smoothstep(.008,.045,fold));
  float value=.025+.08*(1.-smoothstep(.2,.52,y))+.43*(1.-smoothstep(.04,.19,y));
  vec3 back=mix(vec3(1.,.997,.986),vec3(.39,.50,.56),max(.055*(1.-y),.65*m));
  vec3 front=mix(vec3(1.,.992,.967),vec3(.065,.115,.155),max(value,ink));
  gl_FragColor=vec4(mix(back,front,actor),1.);
 }`
})
paperScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),pen))
window.paperKey=(globalFrame,jaw,voice,side)=>{
 const index=globalFrame-offset*24
 speech[index]=[0,0,0,0,0]
 if(voice>=0)speech[index][voice]=jaw
 renderer.setRenderTarget(rt)
 render(index)
 const view=sceneAt(globalFrame/24)
 if(globalFrame>=1991 && globalFrame<=2022){
   const kept=secondTape.kept
   const corner=new THREE.Vector3(.075,-.044,.014)
   const hold=kept.localToWorld(corner.clone())
   const inv=kept.getWorldQuaternion(new THREE.Quaternion()).invert()
   const dir=camera.position.clone().sub(kept.position).normalize().applyQuaternion(inv)
   const theta=Math.atan2(dir.x,dir.z)
   kept.rotateY(theta-(theta<0?-1:1)*1.44)
   kept.position.add(hold.sub(kept.localToWorld(corner.clone())))
   renderer.render(view,camera)
 }
 if(globalFrame>=1030 && globalFrame<=1036){
   const target=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(5).add(camera.position)
   camera.position.y+=1.55
   camera.lookAt(target)
   renderer.render(view,camera)
 }
 if(side || (globalFrame>=1584&&globalFrame<1674)){
  const at=kuroro.model.root.position
  camera.position.set(at.x+side,1.32,at.z+1.50)
  camera.lookAt(at.x-.02,1.30,at.z)
  renderer.render(view,camera)
 }
 const fg=[franklin,sharl,kuroro,reveal?.actor,reveal?.machi,bikeArrival?.phinks.cast,bikeArrival?.feitan.cast].filter(Boolean)
 const active=[...fg.map(a=>a.model.root),cassette,reveal?.rock,bikeArrival?.bike.root,secondTape?.kept].filter(Boolean)
 const n=globalFrame
 const save=[]
 const turn=(joint,x,y,z)=>{
    const original=joint.quaternion.clone()
    save.push(()=>joint.quaternion.copy(original))
    joint.rotation.x+=x;joint.rotation.y+=y;joint.rotation.z+=z
 }
 const k=kuroro.rig, s=sharl.rig, f=franklin.rig, u=reveal?.actor.rig
 if(n>=298&&n<456)turn(f.head,n<324?.05:n>400?.14:.015,-.07,-.04)
 if(n>=456&&n<611)turn(s.head,n===538?-.085:.025,.045,n===538?-.095:.022)
 if(n>=611&&n<716)turn(k.head,n>=674?-.06:.025,n>=674?.12:0,-.045)
 if(n>=766&&n<840)turn(k.head,-.12,-.16,.045)
 if(n>=934&&n<960)turn(s.head,-.035,-.065,n===944?.095:.03)
 if(n>=969&&n<981){turn(s.head,-.1,-.12,-.16);turn(s.arms[1],-.14,.03,.13)}
 if(n>=998&&n<1030){turn(u.arms[0],-.38,.05,-.22);turn(u.arms[1],.43,0,.24);turn(reveal.actor.model.joints.knees[0],.22,0,0);turn(u.head,.13,0,0)}
 if(n>=1030&&n<1037){turn(u.torso,.11,0,0);turn(u.arms[0],-.37,0,-.21);turn(u.arms[1],-.24,0,.19)}
 if(n>=1120&&n<1182||n>=1369&&n<1400){
   const push=n===1137||n===1154||n===1170||n===1384
   turn(k.arms[0],push?-.44:.28,0,-.13)
   turn(kuroro.model.joints.elbows[0],-.38,0,0)
   turn(k.head,.04,-.09,0)
 }
 if(n>=1303&&n<1313)turn(k.head,-.08,-.24,-.08)
 if(n>=1282&&n<1330&&!(n>=1303&&n<1313)){
  camera.position.y+=.50
  const to=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(5).add(camera.position)
  to.y-=.81;camera.lookAt(to)
  camera.fov*=1.08;camera.updateProjectionMatrix()
  const old=sharl.model.root.position.clone()
  sharl.model.root.position.addScaledVector(new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),1.25)
  save.push(()=>sharl.model.root.position.copy(old))
  // Retirer du champ les seules épaves proches entre les pieds et la caméra.
  camera.updateMatrixWorld()
  const dump=view
  const near=franklin.model.root.position.distanceTo(camera.position)+.15
  if(dump)dump.traverse(obj=>{
    if(!obj.isMesh||!obj.visible)return;for(let p=obj;p;p=p.parent)if(active.includes(p))return
    const box=new THREE.Box3().setFromObject(obj)
    const center=box.getCenter(new THREE.Vector3())
    if(box.getSize(new THREE.Vector3()).length()>2.3||center.distanceTo(camera.position)>near)return
    const point=center.project(camera)
    if(point.y<-.36&&Math.abs(point.x)<.8){
      obj.visible=false;save.push(()=>obj.visible=true)
    }
  })
 }
 if(n>=1330&&n<1369){turn(u.head,n===1337?-.16:.04,n>1340?.15:0,.085);turn(f.head,.05,-.06,-.07)}
 if(n>=1505&&n<1525)turn(k.head,n===1505?.04:-.045,-.06,.035)
 if(n>=1584&&n<1674)turn(k.head,n>=1652?.055:-.05,.52,.02)
 if(n>=1584&&n<1674||n>=1716&&n<1727||n>=1303&&n<1313){
  const lips=kuroro.rig.head.getObjectByName('face-mouth')
  if(lips){const visible=lips.visible;lips.visible=false;save.push(()=>lips.visible=visible)}
 }
 if(n>=1584&&n<1674){
  const moto=bikeArrival.bike.root;const visible=moto.visible;moto.visible=false;save.push(()=>moto.visible=visible)
 }
 if(n>=1761&&n<1821)turn(bikeArrival.phinks.cast.rig.head,n===1778?.095:-.02,-.04,n>=1813?.11:-.055)
 if(n>=1892&&n<1930)turn(k.head,n===1929?.14:-.015,.035,n===1909?.065:.02)
 if(n>=1991&&n<=2022)turn(k.head,.035,0,.045)
 if(n===1337||n===1343){
   // Deux diagonales distinctes. Les poignets se croisent en projection, jamais en profondeur.
   for(const [actor,side,sign] of [[franklin,1,1],[reveal.actor,0,-1]]){
    const arm=actor.rig.arms[side],original=arm.quaternion.clone()
    save.push(()=>arm.quaternion.copy(original))
    const local=arm.parent.getWorldQuaternion(new THREE.Quaternion()).invert()
    const axis=new THREE.Vector3(0,0,1).applyQuaternion(local)
    arm.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, -sign*(n===1337?(sign===1?.58:.72):(sign===1?.67:.71))))
   }
 }
 // Deuxième passe de profondeur, limitée aux personnages et aux accessoires.
 for(const obj of active)obj.traverse(o=>o.layers.enable(2))
 camera.updateMatrixWorld()
 renderer.render(view,camera)
 renderer.setRenderTarget(mask)
 const oldMat=view.overrideMaterial
 view.overrideMaterial=flat
 camera.layers.set(2)
 renderer.render(view,camera)
 camera.layers.set(0)
 view.overrideMaterial=oldMat
 pen.uniforms.allInk.value=n<298?1:0
 const info={}
 const project=p=>{const c=p.clone().project(camera);return [+(800*(1+c.x)).toFixed(2),+(450*(1-c.y)).toFixed(2)]}
 const actors={F:franklin,S:sharl,K:kuroro,U:reveal?.actor,M:reveal?.machi,P:bikeArrival?.phinks.cast,T:bikeArrival?.feitan.cast}
 const v=new THREE.Vector3()
 for(const [name,actor] of Object.entries(actors)){
  if(!actor||!actor.model.root.visible)continue
  const head=actor.rig.head
  const parts={}
  for(const key of ['face-eye-left','face-eye-right','face-mouth','face-brow-left','face-brow-right']){
   const obj=head.getObjectByName(key)
   if(!obj)continue
   const box=new THREE.Box3().setFromObject(obj,true)
   const center=box.getCenter(new THREE.Vector3())
   parts[key]=[...project(center),...box.getSize(v).toArray().map(x=>+x.toFixed(3)),+center.distanceTo(camera.position).toFixed(3)]
  }
  const forward=head.getWorldQuaternion(new THREE.Quaternion())
  const facing=new THREE.Vector3(0,0,1).applyQuaternion(forward).dot(camera.position.clone().sub(head.getWorldPosition(v)).normalize())
  const floor=actor.model.joints.feet.map(f=>{
    const box=new THREE.Box3().setFromObject(f,true)
    const p=box.getCenter(new THREE.Vector3());p.y=box.min.y
    return [...project(p),p.y,box.getSize(v).length()*height*camera.projectionMatrix.elements[5]/(2*camera.position.distanceTo(p))]
  })
  info[name]={facing,floor,parts,feet:actor.model.joints.feet.map(f=>project(f.getWorldPosition(v))),hands:actor.model.joints.hands.map(f=>project(f.getWorldPosition(v)))}
 }
 for(const restore of save)restore()
 renderer.setRenderTarget(null)
 renderer.render(paperScene,paperCamera)
 return {info, png:renderer.domElement.toDataURL('image/png').split(',')[1]}
}
