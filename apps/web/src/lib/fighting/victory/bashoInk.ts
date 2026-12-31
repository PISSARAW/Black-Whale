import { Vector2, type Vector3 } from 'three'
import { ease } from '@black-whale/clash/victory/resources'
import type { VictoryContext } from './types'
import { BASHO_TIMING as T } from './bashoTrack'

export function bashoInk(context: VictoryContext, contact: Vector3) {
  const { age } = context
  const spread = ease((age - 195) / 476) * 0.62
  const impact = ease((age - (T.impact - 11)) / 11)
  const ink = Math.max(spread, impact) * (1 - 0.57 * ease((age - T.paperGone) / 60))
  const splash = age < T.impact ? 0 : 1 - ease((age - T.impact) / 48)
  const projected = contact.clone().project(context.camera)
  return {
    amount: ink,
    heat: ease((age - T.fire) / 19),
    splash,
    point: new Vector2(projected.x * 0.5 + 0.5, projected.y * 0.5 + 0.5),
  }
}

export const INK_PRINT_GLSL = `
uniform float inkAmount, inkHeat, inkSplash;
uniform vec2 inkOrigin;

float inkHash(vec2 xy) {
  return fract(sin(dot(xy, vec2(127.1, 311.7))) * 43758.5453);
}
float inkLight(vec3 rgb) { return dot(rgb, vec3(0.2126, 0.7152, 0.0722)); }
vec3 inkPrint(vec3 colour, vec2 uv, float metres) {
  vec2 stepSize = 2.0 / resolution;
  float tone = inkLight(colour);
  float h = inkLight(texture2D(plate, uv + vec2(stepSize.x, 0.0)).rgb)
          - inkLight(texture2D(plate, uv - vec2(stepSize.x, 0.0)).rgb);
  float v = inkLight(texture2D(plate, uv + vec2(0.0, stepSize.y)).rgb)
          - inkLight(texture2D(plate, uv - vec2(0.0, stepSize.y)).rgb);
  float contour = smoothstep(0.032, 0.22, length(vec2(h, v)));
  float fibres = inkHash(floor(gl_FragCoord.xy / vec2(4.0, 1.0))) - 0.5;
  float levels = floor(sqrt(clamp(tone, 0.0, 1.0)) * 8.0 + fibres * 0.8) / 8.0;
  float wash = clamp(0.21 + levels * 0.75 - contour * 0.41 + fibres * 0.031, 0.055, 0.96);
  float distanceWash = smoothstep(focus + 0.55, focus + 3.25, metres);
  float barePaper = 0.84 + levels * 0.095 - contour * 0.25 + fibres * 0.02;
  wash = mix(wash, barePaper, distanceWash * 0.89);
  float warm = smoothstep(0.18, 0.59, colour.r - colour.g)
             * smoothstep(0.1, 0.38, colour.r - colour.b);
  vec2 delta = uv - inkOrigin;
  delta.x *= resolution.x / resolution.y;
  float angle = atan(delta.y, delta.x);
  float sector = floor((angle + 3.141593) * 12.0);
  float bristle = pow(max(0.0, sin(angle * 34.0 + sector * 1.78)), 12.0);
  float radius = length(delta);
  float ray = bristle * smoothstep(0.045, 0.12, radius)
         * (1.0 - smoothstep(0.13, 0.39 + 0.23 * inkHash(vec2(sector, 6.0)), radius));
  float drop = step(0.982, inkHash(floor(delta * 180.0))) * (1.0 - smoothstep(0.06, 0.23, radius));
  wash *= 1.0 - (ray * 0.63 + drop * 0.43) * inkSplash;
  vec3 printColour = vec3(wash * wash);
  return mix(colour, mix(printColour, colour, warm * inkHeat), inkAmount);
}
`
