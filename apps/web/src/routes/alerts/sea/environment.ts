import * as T from 'three'
import { voyageHull } from '$lib/voyage/hull'
import { hullLight, seascape } from '$lib/reconstruction/film/seascape'

// The ocean grid is finite. Use one continuous view-space sample in the
// distance on both the skydome and the water, including during an orbit.
const distantSea = `
    vec3 farWater(vec3 v) {
      float angle = atan(v.z,v.x);
      float depth = -min(-.001,v.y);
      vec2 uv = vec2(70.*angle,3.8/depth+.16*phase);
      float chop=noise(uv)+.4*noise(uv*1.89)-.7;
      float hazeEdge = 1.-smoothstep(.017,.19,depth);
      float warmth=exp(-6.*abs(angle-atan(star.z,star.x)));
      vec3 seaShade=horizon*(1.+hazeEdge*(.25+.46*chop));
      seaShade+=vec3(.95,.39,.17)*warmth*hazeEdge*(.31+.46*chop);
      return seaShade;
    }
    void main() {
  `

// Keep the film's wave field and reflection vector. Let the low sun light
// one bank of clouds rather than tinting the entire water surface.
function evening(sky: ReturnType<typeof seascape>) {
  const material = sky.sky.material
  const water = sky.ocean.material

  const dusk = new T.Color(0x49687e)
  const blue = new T.Color(0x193b60)
  const foam = new T.Color(0xb7d4d8)
  material.fragmentShader = material.fragmentShader.replace('void main() {', distantSea).replace(
    'gl_FragColor=vec4(sky,1.);',
    `
    if(daylight < .7) {
      float haze = exp(-h*8.);
      float west = exp(-1.6*d);
      vec3 rose = mix(vec3(.23,.12,.19),vec3(.99,.33,.13),west);
      vec3 blue = mix(vec3(.018,.056,.127),vec3(.155,.209,.34),haze);
      vec3 air = mix(blue,rose,exp(-h*7.7)*.91);
      air += vec3(.99,.54,.25)*exp(-h*36.)*(.44+.5*west);
      vec2 bank = vec2(5.2*atan(v.z,v.x), 26.*h)+vec2(.014*phase,0.);
      float a=mass(bank+vec2(4.,1.));
      float b=mass(bank+vec2(4.,1.085));
      float c=smoothstep(.87,1.23,a)*smoothstep(.006,.064,h);
      vec3 shade=mix(vec3(.04,.065,.13),rose,.21+.29*haze);
      shade+=vec3(1.,.51,.21)*clamp((b-a)*6.,0.,1.)*(.13+west);
      vec3 veil=mix(air,shade,c*.83);
      veil+=vec3(1.,.44,.14)*(.53*exp(-d*4.8)+.94*exp(-d*20.));
      veil+=vec3(1.,.86,.55)*(1.-smoothstep(.019,.021,d))*(1.-c*.31);
      // The sea mesh ends before the skydome. Extend its horizon over the
      // remaining sliver with perspective-compressed wavelets.
      vec3 seaShade = farWater(v);
      sky=mix(seaShade,veil,smoothstep(-.013,-.009,v.y));
    }
    gl_FragColor=vec4(sky,1.);
  `,
  )
  water.fragmentShader = water.fragmentShader
    .replace('void main() {', distantSea)
    .replace(
      'if (longWake > 0.) {',
      `
        if(daylight < .7) color=mix(color,farWater(-view),smoothstep(230.,520.,distanceToEye));
        if (longWake > 0.) {
    `,
    )
    .replace(
      'vec3 color = mix(deep, farSea, mix(.91, .54, tint)*sky);',
      `
    vec3 color = mix(deep, farSea, mix(.91, .54, tint)*sky);
    if(daylight < .7) {
      float sunset=pow(max(0.,dot(normalize(reflected.xz), normalize(star.xz))),18.);
      color=mix(color,water,.45);
      color+=vec3(.27,.088,.024)*sky*sunset;
    }
  `,
    )
    .replace('smoothstep(118., 468., distanceToEye)', 'smoothstep(180., 670., distanceToEye)')
  return () => {
    sky.tones.horizon.value.copy(dusk)
    sky.tones.zenith.value.copy(blue)
    water.uniforms.water.value.setHex(0x092e44)
    water.uniforms.foam.value.copy(foam)
    water.uniforms.air.value.copy(dusk)
  }
}

export function environment() {
  const sky = seascape()
  const twilight = evening(sky)
  const whale = voyageHull()
  hullLight(whale, sky)
  const rim = new T.DirectionalLight(0xffdfad, 2.45)
  const blue = new T.DirectionalLight(0xbad9ff, 1.65)
  blue.position.set(-80, 56, 32)
  const ambient = new T.HemisphereLight(0xd0e8ff, 0x486074, 1.5)
  const root = new T.Group()
  root.add(whale, sky.sky, sky.ocean, ambient, blue, rim)
  const star = sky.sky.material.uniforms.star.value as T.Vector3
  const glimmer = new T.Color(0xffad5c),
    daylight = new T.Color(0xfff8ea)
  function update(camera: T.PerspectiveCamera, time: number, day: boolean) {
    sky.update(day ? 8.3 : 18.42, time)
    if (!day) twilight()
    sky.sky.position.copy(camera.position)
    const angle = 0.78 + Math.atan(0.235 * camera.aspect)
    star.set(Math.sin(angle), day ? 0.38 : 0.095, -Math.cos(angle)).normalize()
    rim.position.copy(star).multiplyScalar(90)
    rim.position.y += 14
    rim.color.copy(day ? daylight : glimmer)
    whale.position.y = Math.sin(time * 0.49) * 0.095
    whale.rotation.z = 0.0025 * Math.sin(time * 0.37)
    whale.rotation.x = 0.004 * Math.sin(time * 0.57)
  }
  return { root, whale, update }
}
