#version 300 es
precision highp float;
uniform sampler2D detailMap;
uniform vec3 detailBox;
uniform sampler2D innerMap;
uniform sampler2D outerMap;
uniform sampler2D innerCloud;
uniform sampler2D outerCloud;
uniform vec4 box;
uniform vec2 center;
uniform vec2 size;
uniform float r;
uniform float zoom;
uniform float clockTime;
uniform bool cloud;
uniform bool flatMap;
uniform bool nested;
out vec4 pixel;

float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 uv) {
  vec2 i=floor(uv), f=fract(uv);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float edge(vec2 p) {return min(min(p.x,p.y),min(1.-p.x,1.-p.y));}
vec2 project(vec2 uv) {
  if(flatMap) return center+uv/vec2(2.,-1.2);
  float z=sqrt(max(0.,1.-dot(uv,uv)));
  float tilt=(.5-center.y)*1.56;
  float longitude=center.x+atan(uv.x,z*cos(tilt)-uv.y*sin(tilt))/2.6;
  longitude-=2.41660973*round((longitude-.5)/2.41660973);
  return vec2(longitude,.5-asin(clamp(z*sin(tilt)+uv.y*cos(tilt),-1.,1.))/1.56);
}
vec3 surface(vec2 p, bool local, float density) {
  vec2 warp=vec2(noise2(p*156.),noise2(p*156.+5.))-.5;
  vec2 bend=vec2(noise2(p*58.+warp*.43),noise2(p*58.+warp*.43+17.))-.5;
  vec2 q=p+bend*.0042+warp*.0019+(vec2(noise2(p*736.),noise2(p*736.+32.))-.5)*.00057;
  vec4 texel=local?texture(innerMap,q):texture(outerMap,q);
  float sea=smoothstep(.35,.65,texel.a);
  vec2 uv=q*370.+warp*.65;
  float pixels=density;
  float crag=0.;
  float gain=1.;
  float slope=0.;
  float fine=0.;
  for(int i=0;i<6;i++) {
    float weight=smoothstep(330.,920.,density);
    if(weight<=.001) break;
    float n=noise2(uv);
    float ridge=abs(n-.5)-abs(noise2(uv+vec2(.24,.17))-.5);
    slope+=gain*weight*ridge;
    crag+=weight*gain*(.5-abs(n-.5));
    gain*=.79;
    fine+=weight*(n-.5);
    uv=mat2(1.64,1.16,-1.16,1.64)*uv;
    density*=.5;
  }
  // Sunlit slopes and shaded gullies share one orientation at all scales.
  float green=smoothstep(.01,.17,texel.g-texel.r);
  float rock=smoothstep(.23,.67,texel.r)*(1.-green);
  float relief=mix(.53,.87,rock);
  vec3 land=texel.rgb*clamp(1.+slope*relief,.47,1.52);
  land+=vec3(.027,.032,.014)*fine;
  land+=green*vec3(.056,.044,-.012)*(noise2(q*97.+warp*2.)-.5);
  land+=vec3(.038,.032,.024)*rock*max(0.,crag-.98);
  land=mix(land,vec3(.18,.26,.33),.13*smoothstep(.08,.38,-slope));
  float shoal=1.-smoothstep(.48,.99,texel.a);
  vec3 water=texel.rgb+vec3(-.018,.035,.064)*(.65+fine*.17);
  float shelf=smoothstep(.25,.55,texel.g);
  water=mix(water,vec3(.09,.53,.58),.48*shoal);
  water+=vec3(.014,.075,.062)*shelf*(noise2(q*201.+warp*3.)-.5);
  float surf=(1.-smoothstep(.06,.22,abs(texel.a-.66)))*smoothstep(1000.,5000.,pixels);
  water+=vec3(.26,.26,.22)*surf*(.54+.46*noise2(q*870.));
  vec2 waves=q*vec2(115.,435.)+vec2(clockTime*.09,0.);
  float glint=pow(noise2(waves+warp),5.)*exp(-dot(q-vec2(.36,.34),q-vec2(.36,.34))*19.);
  water+=vec3(.28,.29,.29)*glint+fine*.008;
  water*=vec3(.91,.97,1.08);
  vec3 rgb=mix(land,water,sea);
  if(cloud && zoom<31.){
    vec2 at=vec2(fract(p.x-clockTime*.00016),p.y);
    float vapor=local?texture(innerCloud,at).r:texture(outerCloud,at).r;
    float shade=local?texture(innerCloud,at-.004).r:texture(outerCloud,at-.004).r;
    float strength=1.-smoothstep(4.,31.,zoom);
    float curl=noise2(at*69.+warp*2.7);
    float billow=noise2(at*213.+curl*2.);
    vapor=clamp(vapor*(.86+.64*curl+.31*billow),0.,.92);
    vec3 cloudColor=mix(vec3(.74,.82,.91),vec3(1.),.43+.51*billow);
    rgb=mix(rgb*(1.-shade*.37*strength),cloudColor,vapor*strength);
  }
  return rgb;
}
// Shared, georeferenced relief. Blend the outermost tile back into the
// resident base, so the camera never encounters an unloaded edge.
vec3 refine(vec3 base,vec2 p){
  vec2 uv=(p*detailBox.z-detailBox.xy)/3.;
  float fade=smoothstep(.002,.15,edge(uv))*smoothstep(4.,8.,zoom);
  if(fade<.001) return base;
  vec4 t=texture(detailMap,uv);
  vec2 texel=1./vec2(textureSize(detailMap,0));
  vec2 sun=texel*vec2(.8,.6);
  float slope=texture(detailMap,uv+sun).r-texture(detailMap,uv-sun).r;
  float foam=1.-smoothstep(.06,.32,abs(t.g-.55));
  float river=smoothstep(.38,.93,t.b)*(1.-t.g);
  float shelf=smoothstep(.28,.65,t.g)*(1.-smoothstep(.65,.97,t.g));
  vec3 bank=mix(vec3(.25,.36,.19),vec3(.11,.35,.41),river);
  vec3 land=base*(1.+clamp(slope*1.35,-.24,.25)+.27*(t.a-.5));
  land=mix(land,bank,.72*smoothstep(.14,.73,t.b));
  vec3 water=mix(base,vec3(.10,.52,.56),.52*shelf);
  water+=vec3(.37,.40,.34)*foam*(.8+.2*sin(clockTime*1.2+t.a*27.));
  return mix(base,mix(land,water,t.g),fade);
}
void main() {
  vec2 uv=(gl_FragCoord.xy-size*.5)/r;
  if(!flatMap && dot(uv,uv)>1.) discard;
  vec2 p=project(uv);
  float margin=edge(p);
  if(margin<0.) discard;
  float density=r*(flatMap?2.:2.6);
  vec2 q=(p-box.xy)/box.zw;
  float weight=nested?smoothstep(0.,.036,edge(q)):1.;
  vec3 rgb=vec3(0.);
  if(weight<1.) rgb=surface(p,false,density);
  if(weight>0.) rgb=mix(rgb,surface(q,true,density*box.z),weight);
  rgb=refine(rgb,p);
  float alpha=smoothstep(0.,nested?.084:.036,margin);
  pixel=vec4(rgb*alpha,alpha);
}
