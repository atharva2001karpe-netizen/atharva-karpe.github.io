export const vertexShader = /* glsl */ `
  attribute vec3 aShape1;
  attribute vec3 aShape2;
  attribute vec3 aShape3;
  attribute vec3 aShape4;
  attribute vec4 aRand;

  uniform float uTime;
  uniform float uMorph;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uVelocity;
  uniform vec3  uMouse;
  uniform float uMouseStrength;
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uColorC;
  uniform vec3  uColorD;

  varying vec3  vColor;
  varying float vAlpha;

  vec3 shapeAt(float i) {
    if (i < 0.5) return position;
    if (i < 1.5) return aShape1;
    if (i < 2.5) return aShape2;
    if (i < 3.5) return aShape3;
    return aShape4;
  }

  void main() {
    float m  = clamp(uMorph, 0.0, 4.0);
    float i0 = floor(m);
    float t  = m - i0;
    // Stagger: each particle starts its trip at a slightly different time.
    float tt = clamp((t - aRand.y * 0.4) / 0.6, 0.0, 1.0);
    tt = tt * tt * (3.0 - 2.0 * tt);

    vec3 p = mix(shapeAt(i0), shapeAt(min(i0 + 1.0, 4.0)), tt);

    // Burst outward mid-flight, then settle.
    float flight = sin(tt * 3.14159);
    float amp = 0.035 + uVelocity * 0.35 + flight * (0.35 + aRand.x * 0.9);
    p += vec3(
      sin(uTime * 0.7 + p.y * 1.7 + aRand.z * 6.2831),
      cos(uTime * 0.6 + p.x * 1.4 + aRand.w * 6.2831),
      sin(uTime * 0.5 + p.z * 1.9 + aRand.x * 6.2831)
    ) * amp;

    vec4 world = modelMatrix * vec4(p, 1.0);

    // Cursor repulsion in world space (mouse is projected onto z = 0).
    vec3 d = world.xyz - uMouse;
    float dist = length(d.xy);
    float push = smoothstep(1.9, 0.0, dist) * uMouseStrength;
    world.xy += normalize(d.xy + 0.0001) * push * 0.85;
    world.z  += push * 0.6;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    float size = uSize * (0.35 + aRand.x * 0.9);
    if (aRand.w > 0.985) size *= 2.4;          // a few bright "stars"
    gl_PointSize = size * uPixelRatio * (1.0 / -mv.z);

    // Colour: blue → cyan across x, violet toward the top, amber sparks.
    float gx = smoothstep(-4.0, 4.0, world.x + sin(uTime * 0.2) * 1.5);
    vec3 col = mix(uColorA, uColorB, gx);
    col = mix(col, uColorC, smoothstep(0.2, 2.6, world.y) * 0.75);
    if (aRand.z > 0.965) col = uColorD;
    col += push * 0.6;
    vColor = col;

    float depth = smoothstep(-6.0, 3.0, world.z);
    vAlpha = (0.35 + depth * 0.65) * (0.55 + aRand.y * 0.45) + push * 0.4;
  }
`;

export const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3  vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 2.2);
    gl_FragColor = vec4(vColor * (0.6 + glow * 0.9), glow * vAlpha * uOpacity);
  }
`;
