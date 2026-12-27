// Project into a virtual room behind each pane. Intersect the ray with the
// nearest wall, floor or ceiling, keeping the furnishing fixed as the eye moves.
export const interiors = `
  if(heDimensions.y>1.45 && min(heDimensions.x,heDimensions.z)<.32){
  vec2 roomSize=vec2(3.6,3.2);
  vec2 address=vec2(along,hePosition.y)/roomSize;
  float tenant=heNoise(vec3(floor(address),heSeed));
  vec3 ray=vec3(dot(-heView.xz,vec2(-heN.z,heN.x)),-heView.y,abs(dot(heView,heN)));
  vec2 start=fract(address)*roomSize;
  vec2 edge=mix(start,roomSize-start,step(vec2(0.),ray.xy))/max(abs(ray.xy),vec2(.0001));
  float back=(2.6+tenant)/max(.001,ray.z);
  float depth=min(back,min(edge.x,edge.y));
  vec3 room=vec3(start,0.)+ray*depth;
  float u=edge.x<min(back,edge.y)?room.z:room.x;
  vec3 paint=mix(vec3(.11,.092,.075),vec3(.37,.29,.21),tenant);
  float occlusion=smoothstep(.0,.45,min(room.y,3.2-room.y));
  vec3 interior=paint*(.4+.6*occlusion);
  if(edge.y<min(back,edge.x)){
    vec2 lamp=abs(fract(room.xz/vec2(1.8,1.48))-.5);
    float panel=step(lamp.x,.26)*step(lamp.y,.064)*step(1.,room.y);
    interior=paint*(room.y>1.?.75:.28)+vec3(1.,.84,.64)*panel*1.65;
  }else if(address.y<1. && heDimensions.y>1.9 && room.y<2.32 && room.z>.55 && tenant>.28){
    vec2 shelf=vec2(u*6.,room.y*2.35);
    float product=heNoise(vec3(floor(shelf),tenant));
    float goods=step(.16,fract(shelf.x))*step(fract(shelf.y),.46+.47*product);
    interior=mix(vec3(.048,.034,.023),mix(vec3(.46,.22,.11),vec3(.18,.32,.35),product),goods);
    interior*=.4+product;
    if(fract(shelf.y)<.085)interior=vec3(.54,.44,.33);
  }
  if(address.y>=1.){
    float pleat=.65+.22*sin(along*37.)+.11*sin(along*56.);
    float drape=smoothstep(.22,.31,abs(fract(along/1.6)-.5));
    interior=mix(interior*.58,paint*pleat,drape);
  }
  float clearGlass=(1.-frame)*(1.-shade*.82)*(1.-smoothstep(.035,.13,hePixel));
  float fresnel=pow(1.-abs(dot(heN,heView)),3.);
  vec3 roomLight=interior*(.91+heNight*step(.4,tenant)*2.1);
  heReflect=mix(heReflect,roomLight,clearGlass*(.57-.43*fresnel));
  diffuseColor.rgb=mix(diffuseColor.rgb,heReflect,heFade*clearGlass*.76);
  }
`
