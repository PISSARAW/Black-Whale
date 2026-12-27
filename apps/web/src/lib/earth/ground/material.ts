import { MeshLambertMaterial } from 'three'

// Coordinates in metres keep joints, glass mullions and grain aligned even
// when many boxes with different dimensions share a single instanced mesh.
export function streetscapeMaterial() {
  const mat = new MeshLambertMaterial()
  mat.onBeforeCompile = (shader) => {
    const varyings =
      'varying vec3 sitePosition; varying vec3 faceNormal; varying vec3 dimensions;\n'
    shader.vertexShader =
      varyings +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      sitePosition=(instanceMatrix*vec4(position,1.)).xyz;
      faceNormal=normal;
      dimensions=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
    `,
      )
    shader.fragmentShader =
      varyings +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 p=sitePosition;
      float distanceFade=1.-smoothstep(28.,100.,length(p-cameraPosition));
      float side=abs(faceNormal.x)>.5?p.z:p.x;
      vec2 uv=abs(faceNormal.y)>.5?p.xz:vec2(side,p.y);
      vec3 grain=fract(vec3(floor(uv*43.),1.)*vec3(.1031,.11369,.13787));
      grain+=dot(grain,grain.yzx+19.19);
      float fleck=fract((grain.x+grain.y)*grain.z)-.5;
      diffuseColor.rgb*=1.+fleck*.19*distanceFade;
      if(abs(faceNormal.y)<.5){
        vec2 st=vec2(side/1.35,p.y/3.);
        vec2 joint=abs(fract(st)-.5);
        float mullion=smoothstep(.454,.493,joint.x);
        if(dimensions.y>1.2 && dimensions.y<1.6){
          float sheen=pow(1.-abs(dot(normalize(cameraPosition-p),faceNormal)),2.);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.42,.55),.17+sheen*.6);
          diffuseColor.rgb*=1.-mullion*.75*distanceFade;
        } else if(dimensions.y>2.){
          diffuseColor.rgb*=1.-.19*distanceFade*max(mullion,smoothstep(.488,.5,joint.y));
        }
        diffuseColor.rgb*=.72+.28*smoothstep(.0,4.,p.y);
      } else if(p.y<.2 && p.y>.08){
        vec2 gap=abs(fract(uv*.78)-.5);
        diffuseColor.rgb*=1.-.30*distanceFade*smoothstep(.482,.5,max(gap.x,gap.y));
      }
    `,
      )
  }
  return mat
}
