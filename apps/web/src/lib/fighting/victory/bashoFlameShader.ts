export const BASHO_FLAME_VERTEX = `varying vec2 vUv;
void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`

export const BASHO_FLAME_FRAGMENT = `
varying vec2 vUv;
uniform float uTime, uSeed, uOpacity;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))) * 43758.5453);}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
void main() {
  float h = vUv.y;
  float sway = sin(h*8.0-uTime*4.4+uSeed)*0.14*h;
  float x = vUv.x - 0.5 + sway;
  float n = noise(vec2(x*8.0+uSeed,h*5.0-uTime*2.9));
  float grain = noise(vec2(x*45.0,h*31.0-uTime*8.0));
  float width = (0.32+n*0.16)*pow(1.0-h,0.7);
  float edge = width - abs(x) + (grain-0.5)*0.085;
  float tips = 0.65 + n * 0.41;
  float a = smoothstep(-0.02,0.065,edge)*smoothstep(0.0,0.07,h)
    * (1.0-smoothstep(tips-0.17,tips,h));
  float heat = smoothstep(0.08,0.32,edge+0.07*n) * (1.0-h);
  vec3 deep = vec3(0.7,0.055,0.019);
  vec3 hot = vec3(1.5,0.38,0.047);
  vec3 colour = mix(deep, hot, smoothstep(0.07,0.44,heat));
  colour = mix(colour,vec3(2.2,1.03,0.24),smoothstep(0.36,0.83,heat));
  gl_FragColor=vec4(colour, a*uOpacity*(0.78+0.22*grain));
  #include <colorspace_fragment>
}
`
