/**
 * The GLSL the aura is drawn with, and nothing else.
 *
 * Kept apart from `NenSceneAura.ts` because it is a different language: the
 * class reads as scene graph assembly, these read as shading, and a reader
 * looking for one had to scroll through three hundred lines of the other.
 */

export const commonShaderFunctions = `
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
  vec3 fade(vec3 t) {return t*t*t*(t*(t*6.0-15.0)+10.0);}
  float cnoise(vec3 P){
    vec3 Pi0 = floor(P); vec3 Pi1 = Pi0 + vec3(1.0);
    Pi0 = mod(Pi0, 289.0); Pi1 = mod(Pi1, 289.0);
    vec3 Pf0 = fract(P); vec3 Pf1 = Pf0 - vec3(1.0);
    vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x); vec4 iy = vec4(Pi0.yy, Pi1.yy);
    vec4 iz0 = Pi0.zzzz; vec4 iz1 = Pi1.zzzz;
    vec4 ixy = permute(permute(ix) + iy);
    vec4 ixy0 = permute(ixy + iz0); vec4 ixy1 = permute(ixy + iz1);
    vec4 gx0 = ixy0 / 7.0; vec4 gy0 = fract(floor(gx0) / 7.0) - 0.5;
    gx0 = fract(gx0); vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
    vec4 sz0 = step(gz0, vec4(0.0));
    gx0 -= sz0 * (step(0.0, gx0) - 0.5); gy0 -= sz0 * (step(0.0, gy0) - 0.5);
    vec4 gx1 = ixy1 / 7.0; vec4 gy1 = fract(floor(gx1) / 7.0) - 0.5;
    gx1 = fract(gx1); vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
    vec4 sz1 = step(gz1, vec4(0.0));
    gx1 -= sz1 * (step(0.0, gx1) - 0.5); gy1 -= sz1 * (step(0.0, gy1) - 0.5);
    vec3 g000 = vec3(gx0.x,gy0.x,gz0.x); vec3 g100 = vec3(gx0.y,gy0.y,gz0.y);
    vec3 g010 = vec3(gx0.z,gy0.z,gz0.z); vec3 g110 = vec3(gx0.w,gy0.w,gz0.w);
    vec3 g001 = vec3(gx1.x,gy1.x,gz1.x); vec3 g101 = vec3(gx1.y,gy1.y,gz1.y);
    vec3 g011 = vec3(gx1.z,gy1.z,gz1.z); vec3 g111 = vec3(gx1.w,gy1.w,gz1.w);
    vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
    g000 *= norm0.x; g010 *= norm0.y; g100 *= norm0.z; g110 *= norm0.w;
    vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
    g001 *= norm1.x; g011 *= norm1.y; g101 *= norm1.z; g111 *= norm1.w;
    float n000 = dot(g000, Pf0); float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
    float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z)); float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
    float n001 = dot(g001, vec3(Pf0.xy, Pf1.z)); float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
    float n011 = dot(g011, vec3(Pf0.x, Pf1.yz)); float n111 = dot(g111, Pf1);
    vec3 fade_xyz = fade(Pf0);
    vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
    vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
    float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x); 
    return 2.2 * n_xyz;
  }
  float fbm(vec3 x) {
    float v = 0.0;
    float a = 0.5;
    vec3 shift = vec3(100);
    for (int i = 0; i < 4; ++i) {
      v += a * cnoise(x);
      x = x * 2.0 + shift;
      a *= 0.5;
    }
    return v;
  }
`

// TEN
export const tenVertexShader = `
  uniform float u_time;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  ${commonShaderFunctions}
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec3 noisePos = position * 0.5;
    noisePos.y += u_time * 0.2;
    float noiseVal = cnoise(noisePos);
    vec3 newPosition = position + normal * noiseVal * 0.05; // very subtle
    vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`

export const tenFragmentShader = `
  uniform float u_time;
  uniform vec3 u_colorCore;
  uniform vec3 u_colorEdge;
  uniform float u_opacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  ${commonShaderFunctions}
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = clamp(1.0 - dot(normal, viewDir), 0.0, 1.0);
    fresnel = pow(fresnel, 3.0); // very smooth edge
    
    // Extremely subtle base (0.01) + barely visible edge (0.05)
    float alpha = (0.01 + fresnel * 0.05) * u_opacity;
    
    vec3 color = mix(u_colorCore, u_colorEdge, fresnel);
    gl_FragColor = vec4(color, alpha);
  }
`

// REN
export const renVertexShader = `
  uniform float u_time;
  uniform float u_renPressure;
  uniform float u_renStability;
  uniform float u_renIntent;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  ${commonShaderFunctions}
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    float power = u_renPressure * u_renPressure;
    float fatigue = (1.0 - u_renStability) * (1.0 - u_renIntent * 0.72);
    float tempo = mix(1.55, 0.78, u_renStability) * (1.0 + u_renIntent * 0.4);
    float reach = mix(0.2, 1.65, power);
    float turbulence = mix(1.9, 0.4, u_renStability);
    vec3 noisePos = position * mix(5.2, 2.2, u_renStability);
    noisePos.y += u_time * 4.0 * tempo;
    float noiseVal = cnoise(noisePos);
    vec3 newPosition = position + normal * noiseVal * 0.24 * reach * turbulence;
    // Exhausted Ren rocks as a whole before its light gutters in the fragment pass.
    newPosition.x += sin(u_time * 2.15 + position.y * 0.55) * fatigue * 0.2 * position.y;
    newPosition.z += sin(u_time * 1.7 + 1.8 + position.y) * fatigue * 0.12 * position.y;
    // A dominant, controlled output climbs like a sustained flame rather than swelling sideways.
    float blaze = smoothstep(0.68, 1.0, u_renPressure) * u_renStability;
    newPosition.y += max(0.0, noiseVal) * blaze * 0.3 * smoothstep(0.1, 1.8, position.y);
    float crown = smoothstep(0.42, 1.0, uv.y);
    float flameTongue = max(0.0, cnoise(vec3(position.x * 6.0, position.z * 6.0, u_time * 4.2)));
    newPosition.y += crown * blaze * (0.12 + flameTongue * 0.48);
    float hostileBeat = 1.0 + sin(u_time * (3.0 + u_renIntent * 7.0)) * u_renIntent * 0.2;
    newPosition.xz *= hostileBeat;
    // Hostility makes narrow outward teeth: recognisably dangerous even in silhouette.
    float threatNoise = max(0.0, cnoise(position * 11.0 + vec3(0.0, u_time * 7.0, u_time * 2.0)));
    float spike = pow(threatNoise, 3.0) * u_renIntent * (0.22 + u_renPressure * 0.55);
    newPosition += normal * (max(0.0, noiseVal) * u_renIntent * 0.1 + spike);
    if(position.y > 0.0) {
        float sway = 0.36 * reach * mix(1.55, 0.35, u_renStability);
        newPosition.x += cnoise(vec3(position.x, position.y + u_time * 5.0 * tempo, position.z)) * sway * position.y;
        newPosition.z += cnoise(vec3(position.x + 10.0, position.y + u_time * 5.0 * tempo, position.z)) * sway * position.y;
    }
    vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`

export const renFragmentShader = `
  uniform float u_time;
  uniform vec3 u_colorCore;
  uniform vec3 u_colorEdge;
  uniform float u_opacity;
  uniform float u_renPressure;
  uniform float u_renStability;
  uniform float u_renIntent;
  uniform float u_povFalloff;
  uniform float u_whiteCore;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  ${commonShaderFunctions}
  void main() {
    vec2 noiseUv = vUv;
    float fatigue = (1.0 - u_renStability) * (1.0 - u_renIntent * 0.72);
    float tempo = mix(1.5, 0.82, u_renStability) * (1.0 + u_renIntent * 0.35);
    noiseUv.y -= u_time * 2.5 * tempo;
    float noiseVal = cnoise(vec3(noiseUv * mix(9.5, 7.0, u_renStability), u_time * 1.5 * tempo));
    noiseVal = noiseVal * 0.5 + 0.5;
    
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = dot(normal, viewDir);
    fresnel = clamp(1.0 - fresnel, 0.0, 1.0);
    fresnel = pow(fresnel, 1.5);
    
    float pulse = 1.0 + sin(u_time * (2.0 + u_renIntent * 7.0)) * u_renIntent * 0.42;
    float power = u_renPressure * u_renPressure;
    float blaze = smoothstep(0.7, 1.0, u_renPressure) * u_renStability;
    float threatNoise = max(0.0, cnoise(vec3(noiseUv * 14.0, u_time * 8.0)));
    float threatFlash = pow(threatNoise, 4.0) * u_renIntent * 4.0;
    float intensity = noiseVal * fresnel * 2.5 * mix(0.22, 1.82, power) * pulse;
    intensity += blaze * (0.12 + fresnel * 0.72) + threatFlash;
    vec3 color = mix(u_colorCore, u_colorEdge, min(1.0, intensity));
    
    // Saturate to white at high intensity
    color = mix(color, vec3(1.0), smoothstep(1.1, 2.1, intensity) * (0.55 + blaze * 0.45) * u_whiteCore);
    
    float verticalFade = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.6, vUv.y);
    // Low stability visibly loses the aura, then catches again. Hostility suppresses
    // this fatigue signature so a dangerous Ren snaps instead of merely flickering.
    float gutterWave = sin(u_time * (3.0 + fatigue * 7.0) + sin(u_time * 1.65) * 2.2);
    float gutter = smoothstep(-0.3, 0.48, gutterWave);
    float sustain = mix(1.0, mix(0.06, 1.0, gutter), pow(fatigue, 1.45));
    float alpha = intensity * u_opacity * verticalFade * sustain;
    if (u_povFalloff > 0.0) {
      float edge = abs(vViewPosition.x / max(0.01, vViewPosition.z)) * u_povFalloff;
      float wisps = cnoise(vec3(noiseUv * vec2(25.0, 3.8), u_time)) * 0.5 + 0.5;
      float ribbons = mix(0.55, 1.0, smoothstep(0.37, 0.72, wisps));
      alpha = min(alpha, 0.5) * mix(0.12, 1.0, smoothstep(0.3, 0.93, edge)) * ribbons;
    }
    
    gl_FragColor = vec4(color, alpha);
  }
`

// ON
export const onVertexShader = `
  uniform float u_time;
  uniform float u_intensityMultiplier;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  ${commonShaderFunctions}
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec3 noisePos = position * 4.0;
    noisePos.y += u_time * 2.0;
    // Chaotic FBM
    float noiseVal = abs(fbm(noisePos)) * 2.0 - 1.0; 
    vec3 newPosition = position + normal * noiseVal * 0.25 * u_intensityMultiplier;
    vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`

export const onFragmentShader = `
  uniform float u_time;
  uniform float u_intensityMultiplier;
  uniform vec3 u_colorCore;
  uniform vec3 u_colorEdge;
  uniform float u_opacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  ${commonShaderFunctions}
  void main() {
    vec2 noiseUv = vUv;
    noiseUv.y -= u_time * 1.5;
    float noiseVal = abs(fbm(vec3(noiseUv * 6.0, u_time * 1.0)));
    
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = clamp(1.0 - dot(normal, viewDir), 0.0, 1.0);
    
    // Intensity scales down as u_intensityMultiplier goes down
    float intensity = noiseVal * fresnel * 3.0 * u_intensityMultiplier;
    
    // Subtractive/Multiply blending: we want a dark/purple smoke. 
    // In multiply blending, white = transparent, dark = opaque.
    vec3 darkSmoke = mix(u_colorCore, u_colorEdge, noiseVal);
    // Mix with white based on intensity/opacity so it blends out
    float verticalFade = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
    float alpha = intensity * u_opacity * verticalFade;
    
    vec3 finalColor = mix(vec3(1.0), darkSmoke, clamp(alpha, 0.0, 1.0));
    gl_FragColor = vec4(finalColor, 1.0);
  }
`

// FLUX (Gyo, Ko, Ryu)
export const fluxVertexShader = `
  uniform float u_time;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewPosition;
  ${commonShaderFunctions}
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
    vec3 newPosition = position + normal * cnoise(position * 3.0 + u_time) * 0.05;
    vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`

export const fluxFragmentShader = `
  uniform float u_time;
  uniform vec3 u_colorCore;
  uniform vec3 u_nodes[8];
  uniform float u_intensities[8];
  uniform float u_opacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vViewPosition;
  ${commonShaderFunctions}
  void main() {
    float nodeIntensity = 0.0;
    for(int i = 0; i < 8; i++) {
       float dist = distance(vWorldPos, u_nodes[i]);
       // falloff
       float influence = smoothstep(0.5, 0.0, dist);
       nodeIntensity += influence * u_intensities[i];
    }
    
    // Scroll noise
    vec2 noiseUv = vUv;
    noiseUv.y -= u_time * 2.0;
    float noiseVal = cnoise(vec3(noiseUv * 6.0, u_time)) * 0.5 + 0.5;
    
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = clamp(1.0 - dot(normal, viewDir), 0.0, 1.0);
    fresnel = pow(fresnel, 2.0);
    
    // Multiply by 100 for blinding effect on Ko (capped for rendering)
    float finalIntensity = nodeIntensity * noiseVal * fresnel * 5.0;
    
    vec3 color = mix(u_colorCore, vec3(1.0), min(1.0, finalIntensity * 0.5));
    float alpha = min(1.0, finalIntensity) * u_opacity;
    
    if (alpha < 0.01) discard;
    
    gl_FragColor = vec4(color, alpha);
  }
`

// EN (Depth Fade)
export const enVertexShader = `
  varying vec2 vUv;
  varying vec4 vScreenPos;
  void main() {
    vUv = uv;
    vScreenPos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = vScreenPos;
  }
`

export const enFragmentShader = `
  #include <packing>
  uniform sampler2D tDepth;
  uniform vec2 u_resolution;
  uniform float u_cameraNear;
  uniform float u_cameraFar;
  uniform vec3 u_color;
  uniform float u_opacity;
  
  varying vec2 vUv;
  varying vec4 vScreenPos;
  
  float readDepth(sampler2D depthSampler, vec2 coord) {
    float fragCoordZ = texture2D(depthSampler, coord).x;
    float viewZ = perspectiveDepthToViewZ(fragCoordZ, u_cameraNear, u_cameraFar);
    return viewZToOrthographicDepth(viewZ, u_cameraNear, u_cameraFar);
  }
  
  void main() {
    vec2 screenUv = (vScreenPos.xy / vScreenPos.w) * 0.5 + 0.5;
    
    float sceneDepth = readDepth(tDepth, screenUv);
    float sphereViewZ = perspectiveDepthToViewZ(gl_FragCoord.z, u_cameraNear, u_cameraFar);
    float sphereDepth = viewZToOrthographicDepth(sphereViewZ, u_cameraNear, u_cameraFar);
    
    // distance between sphere and scene geometry
    float depthDiff = abs(sceneDepth - sphereDepth) * (u_cameraFar - u_cameraNear);
    
    // Line intersection
    float intersection = smoothstep(1.5, 0.0, depthDiff);
    
    // Base sphere opacity
    float base = 0.05;
    
    float alpha = (base + intersection) * u_opacity;
    vec3 color = mix(u_color, vec3(1.0), intersection * 0.8);
    
    gl_FragColor = vec4(color, alpha);
  }
`
