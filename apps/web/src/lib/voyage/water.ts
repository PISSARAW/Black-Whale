import * as THREE from 'three'

const swell = /* glsl */ `
  vec3 waves(vec2 p) {
    vec3 a = vec3(.24*p.x + .28*p.y, .38*p.x - .21*p.y, .79*p.x + .66*p.y)
      - phase * vec3(3., 4., 7.);
    return waveScale * vec3(dot(sin(a), vec3(.86, .32, .075)),
      dot(cos(a), vec3(.2064, .1216, .05925)),
      dot(cos(a), vec3(.2408, -.0672, .0495)));
  }

  vec3 bowProfile(vec2 q) {
    float r = length(vec2((q.x+50.)*.69, q.y*.53));
    float ahead = 1.-smoothstep(-52.,-39.,q.x);
    float ridgeDistance = r-7.9+.43*sin(.28*q.y-2.1*phase);
    float troughDistance = r-12.8;
    float ridge = exp(-.12*ridgeDistance*ridgeDistance);
    float trough = exp(-.064*troughDistance*troughDistance);
    return vec3(r, ahead, ahead*(ridge*(.79+.21*sin(.53*q.y-3.1*phase))-.32*trough));
  }
`

export function seaHeight(
  x: number,
  z: number,
  { phase, wave, wake }: { phase: number; wave: number; wake: number },
) {
  const swell =
    0.86 * Math.sin(0.24 * x + 0.28 * z - 3 * phase) +
    0.32 * Math.sin(0.38 * x - 0.21 * z - 4 * phase) +
    0.075 * Math.sin(0.79 * x + 0.66 * z - 7 * phase)
  const bow = Math.abs(Math.hypot((x + 50) * 0.69, z * 0.53) - 7.2)
  const shore = 1 - THREE.MathUtils.smoothstep(x, -52, -39)
  return (
    wave * swell +
    wake * Math.exp(-0.096 * bow) * shore * (0.33 + 0.42 * Math.sin(0.61 * z - 7 * phase))
  )
}

type SeaPalette = {
  horizon: { value: THREE.Color }
  air: { value: THREE.Color }
  water: { value: THREE.Color }
  foam: { value: THREE.Color }
  tint: { value: number }
}

type SeaSettings = {
  span?: number
  segments?: number
  palette?: SeaPalette
  waveScale: { value: number }
  wakeScale: { value: number }
  daylight: { value: number }
}

export function openSea(phase: { value: number }, settings?: SeaSettings) {
  const { span = 740, segments = 480 } = settings ?? {}
  const { waveScale, wakeScale, daylight } = settings ?? {
    waveScale: { value: 1 },
    wakeScale: { value: 1 },
    daylight: { value: 0 },
  }
  const palette = settings?.palette ?? {
    horizon: { value: new THREE.Color() },
    air: { value: new THREE.Color() },
    water: { value: new THREE.Color() },
    foam: { value: new THREE.Color() },
    tint: { value: 0 },
  }
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      worldToSea: { value: new THREE.Matrix4() },
      phase,
      waveScale,
      wakeScale,
      daylight,
      ...palette,
      submerged: { value: 0 },
      pressure: { value: 0 },
      shipOffset: { value: 0 },
      wakeAge: { value: 0 },
      longWake: { value: 0 },
      refraction: { value: null },
      refractionSize: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: /* glsl */ `
      uniform float phase;
      uniform float waveScale;
      uniform float wakeScale;
      uniform float pressure;
      uniform float shipOffset;
      varying vec3 sea;
      ${swell}
      void main() {
        vec2 p = position.xz;
        vec2 q = p - vec2(shipOffset, 0.);
        vec3 bow = bowProfile(q);
        float contact = exp(-.096*abs(bow.x-7.2))*bow.y;
        float surge = contact * (.33 + .42*sin(.61*p.y - 7.*phase));
        sea = vec3(p.x, waves(p).x + surge*wakeScale + pressure*bow.z, p.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(sea, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float phase;
      uniform float waveScale;
      uniform float wakeScale;
      varying vec3 sea;
      ${swell}
      uniform mat4 worldToSea;
      uniform float daylight;
      uniform vec3 horizon;
      uniform vec3 air;
      uniform vec3 water;
      uniform vec3 foam;
      uniform float tint;
      uniform float submerged;
      uniform float pressure;
      uniform float shipOffset;
      uniform float wakeAge;
      uniform float longWake;
      uniform sampler2D refraction;
      uniform vec2 refractionSize;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x),
          mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y);
      }
      void main() {
        vec3 localEye = (worldToSea * vec4(cameraPosition, 1.)).xyz;
        vec2 p = sea.xz;
        vec3 view = normalize(localEye - sea);
        vec3 wave = waves(p);
        if (submerged > 0. && !gl_FrontFacing) {
          float sheet = noise(p*1.35 + vec2(0.,-.73*phase));
          vec2 ripple = wave.yz + .055*vec2(sin(p.x*2.7 + sheet*3.-phase*4.), cos(p.y*2.4-phase*3.));
          vec3 normal = normalize(vec3(-ripple.x, 1., -ripple.y));
          float facing = abs(dot(view, normal));
          vec2 screen = gl_FragCoord.xy / refractionSize;
          vec2 distortion = ripple * (.023+.19*(1.-facing));
          vec3 ray = texture2D(refraction, clamp(screen+distortion, .001, .999)).rgb;
          float criticalWindow = smoothstep(.49,.74,facing);
          float streak = pow(.5+.5*sin(p.x*1.9-p.y*1.6+sheet*4.-3.*phase), 7.);
          vec3 waterGlow = mix(vec3(.013,.065,.09), vec3(.055,.20,.25), .2+.62*sheet);
          vec3 filtered = ray * vec3(.34,.72,.82) + vec3(.011,.026,.034);
          vec3 color = mix(waterGlow, filtered, .24+.69*criticalWindow) + .026*streak;
          gl_FragColor = vec4(color, 1.);
          #include <colorspace_fragment>
          return;
        }
        vec2 ripples = .049 * vec2(
          sin(dot(p, vec2(1.63, 1.15)) - 11.*phase) * cos(dot(p, vec2(.93, -2.05)) - 8.*phase),
          cos(dot(p, vec2(1.86, -.97)) - 9.*phase)
        );
        float nearWater = 1.-smoothstep(24.,82.,length(localEye-sea));
        vec2 smallChop = vec2(
          noise(p*1.65 + vec2(0.,-.43*phase)),
          noise(p*1.91 + vec2(-.38*phase,0.))
        )-.5;
        vec2 q = p - vec2(shipOffset, 0.);
        vec3 bowField = bowProfile(q);
        vec2 slope = wave.yz + ripples + .21 * smallChop * nearWater * tint;
        if (pressure > 0.) {
          vec2 rise = vec2(bowProfile(q+vec2(.45,0.)).z, bowProfile(q+vec2(0.,.45)).z);
          slope += pressure * (rise-bowField.z) / .45;
        }
        vec3 normal = normalize(vec3(-slope.x, 1., -slope.y));
        vec3 reflected = reflect(-view, normal);
        float sky = pow(1. - max(0., dot(view, normal)), 3.);
        vec3 farSea = mix(mix(vec3(.089, .152, .190), vec3(.34,.36,.4), daylight), horizon, tint);
        vec3 light = normalize(vec3(-.72, .29, -.62));
        float shimmer = pow(max(0., dot(reflected, light)), 22.);
        float distanceToEye = length(localEye - sea);
        vec3 deep = mix(vec3(.010, .037, .054) + vec3(.055,.058,.060)*daylight, water, tint);
        vec3 color = mix(deep, farSea, mix(.91, .54, tint)*sky);
        color += vec3(.15, .16, .15)*shimmer;

        // A broken pressure wave at the bow and Kelvin arms trailing beyond the stern.
        float side = abs(q.y);
        float bow = bowField.x;
        float curl = .78*sin(q.x*.22 + q.y*.31 - 4.*phase);
        float lead = 1. - smoothstep(-54., -42., q.x);
        float breaking = exp(-.60*abs(bow-7.15+curl))*lead;
        float breakWash = exp(-.21*abs(bow-7.7+curl))*lead;
        float flank = 30.5 * sqrt(max(0., 1.-pow(abs(q.x+1.)/55., 2.)));
        float rail = exp(-.32*abs(side-flank-2.7+curl))
          * smoothstep(-61., -49., q.x) * (1.-smoothstep(36., 54., q.x));
        float arm = side - 26. - .32*(q.x-43.) + curl;
        float trail = smoothstep(25., 49., q.x) * (1.-smoothstep(102., 182., q.x));
        float dissipation = 1.-wakeAge*smoothstep(42.,135., q.x)*.91;
        float wake = (exp(-.30*abs(arm)) + .38*exp(-.22*abs(arm+6.))) * trail * dissipation;
        float churn = exp(-.006*side*side) * smoothstep(50., 64., q.x)
          * (1.-smoothstep(88., 168., q.x))*dissipation;
        vec2 drift = vec2(cos(phase), sin(phase));
        float foamNoise = noise(p*vec2(.48,.72) + 2.5*drift) + .43*noise(p*1.7 + 4.*drift.yx);
        float turbulent = 3.6 * (foamNoise - .58) + .39*sin(p.x*1.21 + p.y*.77 - 8.*phase);
        float ribbons = sin(.46*p.x + side*.32 - 7.*phase);
        float whitecaps = smoothstep(.83, 1.14, wave.x/max(waveScale,.01)) * smoothstep(.31, 1.68, turbulent);
        float wash = (1.24*breaking + .39*breakWash + .48*rail + .68*wake + .36*churn)
          * smoothstep(-.75, 1.4, turbulent + .37*ribbons);
        float shreds = noise(vec2(q.x*.93+phase*.57, q.y*2.2));
        wash += pressure * .37 * breaking * smoothstep(.32,.68,shreds)
          * smoothstep(.10,.59,foamNoise);
        color += mix(vec3(.38, .47, .49), foam*.75, tint) * (.37*whitecaps + wash*wakeScale);
        float grooves = noise(p*vec2(4.4,1.3) - vec2(.55*phase,0.));
        float hatch = smoothstep(.66, .90, grooves) * smoothstep(.10,.48,sky);
        color *= 1. - .28*hatch*tint*nearWater;
        float foamFinger = noise(p*vec2(1.16,4.7) + vec2(.38*phase,-.25*phase));
        float breakLines = smoothstep(.78,1.16,wave.x/max(waveScale,.01));
        breakLines *= smoothstep(.59,.82,foamFinger)*smoothstep(.15,.55,foamNoise);
        color += foam * .53 * breakLines * nearWater * tint;
        color = mix(color, farSea, smoothstep(80., 340., distanceToEye));
        color = mix(color, air, smoothstep(270.,570.,distanceToEye)*tint);
        if (longWake > 0.) {
          float driftTrail = exp(-abs(q.y+1.6*curl)/(5.+.07*max(0.,q.x)));
          float tail = smoothstep(49.,83.,q.x)*(1.-smoothstep(178.,294.,q.x));
          float aging = 1.-wakeAge*(.42+.54*smoothstep(80.,250.,q.x));
          float streak = smoothstep(.34,.75,noise(q*vec2(.21,1.25)+vec2(-.42*phase,0.)));
          color += foam * longWake * tail * driftTrail * aging * (.06+.28*streak);
        }
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const geometry = new THREE.PlaneGeometry(span, span, segments, segments).rotateX(-Math.PI / 2)
  return new THREE.Mesh(geometry, material)
}
