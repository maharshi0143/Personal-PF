import { RippleButtonShader } from "./RippleButtonShader.jsx";

const MATRIX_SURFACE = `
const float PITCH = 5.;

vec3 surface(vec2 p) {
  vec2 margin = mod(size, PITCH) / 2.;
  vec2 cell = floor((p - margin) / PITCH);
  vec2 led = (cell + .5) * PITCH + margin;
  float dim = mix(1., .22, label(led));

  float side = pow(abs(led.x / size.x - .5) * 2., 1.5);
  float level = .22 + .5 * side * (.45 + .55 * noise(vec2(cell.x * .45, 3))) + .16 * noise(vec2(cell.x, 7));
  float above = level - 1. + led.y / size.y;
  float lit = smoothstep(-.06, .06, above);
  float peak = lit * (1. - smoothstep(0., .22, above));

  float front = min(ring(led, 7.), 1.);
  float trail = wake(led, 34.) * (.5 + .5 * noise(cell + 9.));
  float glow = min(front + trail * .6, 1.4);

  vec3 tint = mix(vec3(.52, 1., .14), vec3(.84, 1., .48), clamp(peak + trail * 1.4, 0., 1.));
  tint = mix(tint, vec3(.97, 1., .9), front);
  float radius = min(.85 + .75 * lit + 1.25 * glow, 2.2);
  float bulb = 1. - smoothstep(-.35, .35, distance(p, led) - radius);
  bulb *= step(2.4, edge(led)) * min(.28 + .75 * lit + 1.6 * glow, 1.5);

  vec3 c = mix(vec3(.045, .055, .035), vec3(.022, .03, .02), p.y / size.y);
  c += vec3(.2, .38, .08) * (.45 * pow(p.y / size.y, 3.) + .35 * glow * dim);
  return c + tint * bulb * dim;
}
`;

export default function MatrixButton({
  children,
  className = "",
  variant = "primary",
  as = "button",
  ...props
}) {
  return (
    <RippleButtonShader
      shader={MATRIX_SURFACE}
      rippleColor="#b8ff3c"
      as={as}
      className={`matrix-btn matrix-btn-${variant} ${className}`.trim()}
      {...props}
    >
      {children}
    </RippleButtonShader>
  );
}
