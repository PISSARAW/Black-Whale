import { interiors } from './interiors'
import { roadFinish } from './road'
export const streetUniforms = `
 uniform sampler2D heBlocks;
 uniform float heNight;
 float heHeight(vec2 p){
   return texture2D(heBlocks,p/128.+.5).r*42.5* (1.-smoothstep(61.,64.,max(abs(p.x),abs(p.y))));
 }
`
export const glazing = `
  // March a few distances along the reflected ray through the local height field.
  float hit=0.;
  for(int i=1;i<=6;i++){
    float t=float(i*i)*.85;
    vec3 sampleAt=hePosition+reflected*t;
    float roof=heHeight(sampleAt.xz);
    if(roof>max(.35,sampleAt.y) && hit==0.) hit=t;
  }
  float along=dot(hePosition.xz,vec2(-heN.z,heN.x));
  vec2 facade=vec2(along+dot(reflected.xz,vec2(-heN.z,heN.x))*hit,hePosition.y+reflected.y*hit);
  vec2 pattern=fract(facade/vec2(2.5,3.2));
  float window=step(.24,pattern.x)*step(.38,pattern.y);
  vec3 opposite=mix(vec3(.30,.24,.18),vec3(.055,.105,.14),window);
  heReflect=mix(heReflect,opposite,step(.1,hit)*.81);
  float unit=heNoise(vec3(floor(along/1.6),floor(hePosition.y/3.2),heLot));
  float slats=smoothstep(.72,.86,fract(hePosition.y*8.))*(1.-smoothstep(.012,.065,hePixel));
  float shade=step(.59,unit)*step(.52,fract(hePosition.y/3.2));
  heReflect*=.68+.46*unit;
  heReflect=mix(heReflect,vec3(.43,.39,.33)*(.85-.42*slats),shade*.66);
  heReflect=mix(heReflect,vec3(.018,.035,.065)+step(.68,unit)*vec3(.91,.52,.21)*(.9-.35*slats),heNight);
  ${interiors}
`
export const pavement = `
  if(heN.y>.91 && hePosition.y<.45 && hePosition.y>-.35 && heKind!=2.){
    vec2 p=hePosition.xz;
    vec2 r=vec2(.42,.0);
    float contact=heHeight(p+r)+heHeight(p-r)+heHeight(p+r.yx)+heHeight(p-r.yx);
    float ambient=heHeight(p+3.*r)+heHeight(p-3.*r)+heHeight(p+3.*r.yx)+heHeight(p-3.*r.yx);
    heShade*=1.-heFade*(.31*smoothstep(.0,3.,contact)+.19*smoothstep(.0,8.,ambient));
    ${roadFinish}
    float aggregate=heNoise(floor(hePosition*28.))-.5;
    float closeUp=1.-smoothstep(.014,.059,hePixel);
    heShade+=aggregate*.36*closeUp;
    heBump+=aggregate*.003*closeUp;
    if(road){
      float track=abs(abs(p.x)-2.65+.08*sin(p.y*.51));
      float rubber=1.-smoothstep(.08,.38,abs(track-.81));
      float tar=heStone(vec3(p*vec2(.88,.19),heSeed));
      float crack=abs(fract((p.y+.28*heSurface+.56*tar)/7.4)-.5)*7.4;
      float joint=1.-smoothstep(.004,.015+hePixel,crack);
      heShade+=heFade*(.48*(tar-.5)-.16*rubber-.43*joint);
      heBump-=.006*joint*heFade;
    }
  }
`

// Streaks follow gravity even on curved, hand-modelled walls.
export const wallPatina = `
  if((heWall || heKind==0.) && !heGlass && abs(heN.y)<.43 && hePosition.y>0.){
    float low=1.-smoothstep(.06,1.35,hePosition.y);
    vec3 runoff=hePosition*vec3(4.5,.25,4.5);
    float streak=heStone(runoff+heSeed);
    float deposit=smoothstep(.44,.8,streak+.18*(heSurface-.5));
    float ledge=heHeight(hePosition.xz+heN.xz*.79);
    float shelter=smoothstep(hePosition.y+.18,hePosition.y+2.7,ledge);
    heShade*=1.-heFade*(.26*low+.17*deposit+.21*shelter);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.104,.076),low*deposit*heFade*.36);
    heBump+=heFade*.006*(streak-.5);
  }
`
