import { MeshStandardMaterial } from 'three'

const declarations = `
attribute vec2 region;
attribute vec4 motion;
attribute vec3 jacketTint;
varying vec3 fabricColor;
varying vec3 localPoint;
varying vec2 garment;
mat2 swivel(float a){
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
}
vec3 clothes(float dye,float id){
  vec3 skin=mix(vec3(.24,.101,.052),vec3(.83,.51,.34),fract(.36+id*.718));
  vec3 hair=mix(vec3(.016,.01,.009),vec3(.22,.094,.035),pow(fract(id*.61),3.));
  if(dye==1.)return skin;
  if(dye==2.)return hair;
  if(dye==3.)return mix(vec3(.018,.021,.027),vec3(.082,.123,.17),fract(.17+id*.63));
  if(dye==4.)return jacketTint*.48;
  if(dye==5.)return vec3(.24,.204,.156);
  if(dye==6.)return mix(vec3(.013),vec3(.42,.405,.36),step(.51,fract(id*.37)));
  if(dye==7.)return skin*vec3(.62,.32,.38);
  if(dye==8.)return vec3(.58,.54,.48);
  if(dye==9.)return vec3(.063,.044,.031);
  return jacketTint;
}
`
const gait = `
  vec3 body=position;
  localPoint=position;
  float part=abs(region.x),side=sign(region.x);
  float id=motion.z;
  fabricColor=clothes(region.y,id);
  float cut=mod(id,4.);
  garment=vec2(cut,region.y);
  if(part==0. && region.y!=3. && body.y<1.17){
    float hem=1.-smoothstep(.88,1.17,body.y);
    body.y-=hem*motion.w;
    body.xz*=1.+hem*motion.w*.75;
  }
  if(part==4. || part==6.){
    body.x*=.95+.13*fract(id*.37);
    body.y+=.018*fract(id*.52)*smoothstep(1.48,1.71,body.y);
  }
  float width=mix(.85,1.08,fract(id*.42+.55));
  body.x*=mix(width,1.,smoothstep(1.34,1.47,body.y));
  body.z*=mix(width,1.,smoothstep(1.34,1.47,body.y));
  float swing=motion.x*side;
  float lift=max(.0,motion.y*side);
  float rise=.029*abs(motion.x);
  if(part==1. || part==2.){
    float lower=1.-smoothstep(.10,.50,position.y);
    float upper=smoothstep(.48,.89,position.y);
    float knee=1.-lower-upper;
    float angle=mix(-.29*swing-.40*lift,.40*lift-.29*swing,lower);
    body.z+=.255*swing*(lower+.5*knee)+.144*lift*knee;
    body.y+=.117*lift*lower+rise*upper+.042*lift*knee;
    if(part==1.) objectNormal.yz=swivel(angle)*objectNormal.yz;
  }else{
    body.y+=rise;
    if(part==3.){
      float a=.31*swing;
      body.yz=swivel(a)*(body.yz-vec2(1.33+rise,0.))+vec2(1.33+rise,0.);
      objectNormal.yz=swivel(a)*objectNormal.yz;
    }
    float twist=.054*motion.x*smoothstep(.9,1.32,position.y);
    if(part==4. || part==6.)twist=.13*sin(id*4.4)+motion.x*.028;
    body.xz=swivel(twist)*body.xz;
    objectNormal.xz=swivel(twist)*objectNormal.xz;
  }
  if((part==5. && mod(id,3.)!=1.) || (part==6. && mod(id,4.)!=2.))body=vec3(0.,1.15,0.);
`
export function walkerMaterial() {
  const mat = new MeshStandardMaterial({ roughness: 0.82 })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      declarations +
      shader.vertexShader
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + gait)
        .replace('#include <begin_vertex>', 'vec3 transformed=body;')
    shader.fragmentShader =
      'varying vec3 fabricColor,localPoint;varying vec2 garment;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      diffuseColor.rgb=fabricColor;
      if(garment.y==0.){
        float lapel=abs(localPoint.x)-max(.0,localPoint.y-1.11)*.35;
        if(garment.x<1.5 && localPoint.z>.057 && localPoint.y>1.11){
          if(lapel<.0)diffuseColor.rgb=vec3(.69,.66,.59);
          else if(lapel<.032)diffuseColor.rgb*=.59;
        }
        if(garment.x==2. && localPoint.y>1.34)diffuseColor.rgb*=.51;
        if(garment.x==3. && localPoint.y>.89 && localPoint.y<1.33){
          float seam=smoothstep(.35,.5,abs(fract(localPoint.y*13.+.22*localPoint.x)-.5));
          diffuseColor.rgb*=1.-.43*seam;
        }
      }
      float weave=sin(localPoint.y*622.)*sin(localPoint.x*810.);
      float fibre=1.-smoothstep(.001,.008,length(fwidth(localPoint)));
      diffuseColor.rgb*=1.+.112*weave*fibre;
      float fold=sin(localPoint.y*96.+localPoint.z*43.+localPoint.x*20.);
      diffuseColor.rgb*=1.+.084*fold*(1.-smoothstep(1.36,1.46,localPoint.y));
    `,
      )
  }
  return mat
}
