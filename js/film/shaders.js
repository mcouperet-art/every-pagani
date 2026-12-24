/* The programs that run on the graphics card. */
const glsl = String.raw;

export const carVertexShader = glsl`
  attribute vec2 position;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

/**
 * Paints the whole picture: smoke, floor, the car lit by moving bars, headlights and grain.
 * `photo` is the car. `lightMap` holds which way each part of the body faces (red, green)
 * and how hidden it is from the back light (blue).
 */
export const carFragmentShader = glsl`
  precision highp float;

  uniform vec2 resolution;
  uniform vec2 pointer;
  uniform vec4 box;
  uniform float time;
  uniform float dissolve;
  uniform float gust;
  uniform float pointerPresence;
  uniform float barA;
  uniform float barB;
  uniform float barC;
  uniform float key;
  uniform float headlights;
  uniform float backlight;
  uniform float exposure;
  uniform float motionBlur;
  uniform float carVisibility;
  uniform vec3 introTint;
  uniform sampler2D photo;
  uniform sampler2D lightMap;

  const vec3 COOL = vec3(0.56, 0.68, 1.0);
  const vec3 WARM = vec3(1.0, 0.72, 0.42);
  const vec3 WHITE = vec3(1.0, 0.96, 0.9);

  float random(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(random(cell), random(cell + vec2(1, 0)), f.x),
      mix(random(cell + vec2(0, 1)), random(cell + vec2(1, 1)), f.x),
      f.y
    );
  }

  float clouds(vec2 p) {
    float total = 0.0;
    float weight = 0.5;
    for (int i = 0; i < 5; i++) {
      total += weight * noise(p);
      p = p * 2.03 + vec2(17.1, 9.2);
      weight *= 0.5;
    }
    return total;
  }

  float falloff(vec2 offset, float sharpness) {
    return exp(-dot(offset, offset) * sharpness);
  }

  float band(float distance, float width) {
    return exp(-distance * distance / (width * width));
  }

  vec3 lampGlow(vec2 p, vec2 lamp, float strength, float ratio) {
    vec2 d = (p - lamp) * vec2(1.0, 1.0 / ratio);
    float r = length(d);
    vec3 core = vec3(1.0, 0.95, 0.86) * (0.00055 / (r * r + 0.00018));
    vec3 streak = vec3(0.62, 0.74, 1.0) * exp(-abs(d.y) * 230.0) * exp(-abs(d.x) * 7.0) * 0.55;
    vec3 haze = vec3(0.75, 0.8, 1.0) * exp(-r * 11.0) * 0.16;
    return (core + streak + haze) * strength;
  }

  void main() {
    vec2 pixel = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y);
    vec2 uv = pixel / resolution;
    vec2 square = vec2(resolution.x / resolution.y, 1.0);
    vec2 onCar = (pixel - box.xy) / box.zw;
    float ratio = box.z / box.w;

    // Smoke, drifting with the wind.
    vec2 air = uv * square;
    float slowSmoke = clouds(
      air * vec2(1.3, 2.6) + vec2(time * (0.10 + gust * 0.12), -time * 0.02)
    );
    float fastSmoke = clouds(
      air * vec2(2.4, 5.2) + vec2(time * (0.2 + gust * 0.25), slowSmoke * 1.6)
    );
    float smoke = pow(slowSmoke * 0.6 + fastSmoke * 0.55, 2.2);

    // The room: a halo behind the car, the floor, and the pointer's torch in the smoke.
    float halo = falloff((onCar - vec2(0.52, 0.36)) * vec2(1.05, 1.25), 2.6);
    float floorLight = smoothstep(0.62, 1.25, onCar.y);
    vec3 haloColour = mix(
      vec3(0.10, 0.13, 0.24),
      vec3(0.24, 0.17, 0.11),
      smoothstep(0.2, 1.0, onCar.x + 0.25 * sin(time * 0.12))
    );
    vec3 colour = vec3(0.008, 0.009, 0.013);
    colour += haloColour * halo * backlight * (0.45 + smoke * 1.5);
    colour += vec3(0.09, 0.10, 0.14) * floorLight * (1.0 - smoothstep(1.1, 1.9, onCar.y))
      * backlight * (0.5 + 0.8 * fastSmoke) * exp(-pow((onCar.x - 0.5) * 1.5, 2.0));
    colour += introTint * falloff((uv - vec2(0.5, 0.43)) * square, 3.2) * (0.25 + smoke * 1.5);
    float torch = falloff((uv - pointer) * square, 16.0) * pointerPresence;
    colour += mix(COOL, WARM, 0.55) * torch * smoke * 0.32;

    // The wind eats the car away from the front, leaving a glowing edge.
    vec2 p = onCar;
    float solid = 1.0;
    float edge = 0.0;
    if (dissolve > 0.0) {
      float grain = clouds(onCar * vec2(7.0, 15.0) + vec2(-time * 0.25, 0.0)) * 0.7
        + clouds(onCar * vec2(26.0, 60.0) + vec2(-time * 0.6, 3.0)) * 0.3;
      float threshold = dissolve * 1.75 - 0.35;
      float strength = grain * 0.8 + onCar.x * 0.55;
      solid = smoothstep(threshold, threshold + 0.11, strength);
      edge = solid * (1.0 - smoothstep(threshold + 0.05, threshold + 0.13, strength));
      p.x -= (1.0 - smoothstep(threshold, threshold + 0.4, strength)) * 0.05 * dissolve;
    }

    if (p.x > 0.0 && p.x < 1.0 && p.y > 0.0 && p.y < 1.0) {
      vec4 texel = texture2D(photo, p);
      if (abs(motionBlur) > 0.0002) {
        for (int i = 1; i < 6; i++) {
          vec2 offset = vec2(float(i) * motionBlur, 0.0);
          texel += texture2D(photo, p + offset) + texture2D(photo, p - offset);
        }
        texel /= 11.0;
      }
      vec3 surface = texture2D(lightMap, p).rgb;
      vec3 normal = vec3(surface.rg * 2.0 - 1.0, 0.0);
      normal.z = sqrt(max(0.02, 1.0 - dot(normal.xy, normal.xy)));

      vec3 paint = pow(texel.rgb, vec3(1.25));
      float brightness = dot(texel.rgb, vec3(0.3, 0.55, 0.15));

      // Light bars slide along the body, bent by its shape.
      float along = p.x + normal.x * 0.34 - (p.y - 0.5) * 0.22 - normal.y * 0.10;
      float softA = band(along - barA, 0.17);
      float softB = band(along - barB, 0.20);
      float softC = band(along - barC, 0.13);
      float coolGlint = band(along - barA, 0.03) + band(along - barC, 0.026);
      float warmGlint = band(along - barB, 0.032);

      vec3 light = vec3(0.012);
      light += COOL * softA * 1.9 + WARM * softB * 1.75 + COOL * softC * 1.6;
      light += WHITE * key * (0.45 + 0.75 * max(0.0, -normal.y));
      light += WHITE * headlights * 0.10;

      vec2 fromPointer = (p - (pointer * resolution - box.xy) / box.zw) * vec2(1.0, 1.0 / ratio);
      vec3 toPointer = normalize(vec3(-fromPointer, 0.16));
      light += mix(WHITE, WARM, 0.3) * falloff(fromPointer, 26.0) * pointerPresence
        * (0.35 + 1.5 * max(0.0, dot(normal, toPointer)));

      vec3 car = paint * light * 1.55;
      float sheen = smoothstep(0.03, 0.5, brightness + 0.12);
      car += (COOL * coolGlint + WARM * warmGlint) * 0.42 * sheen * (0.35 + normal.z * 0.5);
      float rim = pow(1.0 - normal.z, 1.6) * smoothstep(1.0, 0.35, surface.b);
      car += mix(COOL, WARM, smoothstep(0.3, 0.8, p.x)) * rim
        * (0.35 * backlight + 0.9 * softA + 0.9 * softB) * 0.55 * smoothstep(0.95, 0.4, p.y);
      car += pow(brightness, 3.0) * (COOL * softA + WARM * softB + WHITE * key * 0.6) * 0.7;

      colour = mix(colour, car, smoothstep(0.12, 0.9, texel.a) * solid * carVisibility);
      vec3 ember = mix(vec3(0.55, 0.65, 1.0), vec3(1.0, 0.62, 0.3), noise(onCar * 9.0));
      colour += ember * edge * texel.a * 0.42 * carVisibility;
    }

    // Four headlights, wherever the camera is.
    float lamps = headlights * (1.0 - smoothstep(0.0, 0.55, dissolve)) * carVisibility;
    if (lamps > 0.002) {
      colour += lampGlow(onCar, vec2(0.482, 0.479), lamps, ratio);
      colour += lampGlow(onCar, vec2(0.544, 0.479), lamps * 0.9, ratio);
      colour += lampGlow(onCar, vec2(0.119, 0.348), lamps * 0.55, ratio);
      colour += lampGlow(onCar, vec2(0.101, 0.382), lamps * 0.4, ratio);
    }

    // Smoke in front, dark corners, exposure, then a little film grain.
    colour += mix(COOL, WARM, uv.x) * pow(fastSmoke, 3.0) * (0.05 + 0.16 * floorLight)
      * (backlight * 0.8 + gust * 0.5);
    vec2 corner = (uv - 0.5) * vec2(0.9, 1.05);
    colour *= clamp(1.0 - dot(corner, corner) * 1.15, 0.0, 1.0);
    colour = 1.0 - exp(-colour * 1.5 * exposure);
    colour = pow(colour, vec3(0.9));
    colour += (random(pixel + fract(time) * 61.0) - 0.5) * 0.022;
    gl_FragColor = vec4(colour, 1.0);
  }
`;

/** Moves each grain from its place in the sand to its place on the car. */
export const sandVertexShader = glsl`
  attribute vec2 sandPosition;
  attribute vec2 carPosition;
  attribute vec4 sandColour;
  attribute vec4 carColour;
  attribute vec4 seed;

  uniform vec4 sandBox;
  uniform vec4 carBox;
  uniform vec2 resolution;
  uniform vec2 pointer;
  uniform float gathered;
  uniform float time;
  uniform float wind;
  uniform float calm;
  uniform float strength;
  uniform float blowing;
  uniform float pointerPresence;
  uniform float grainSize;

  varying vec4 colour;

  void main() {
    // Grains leave at different moments and take a curved path.
    float travel = smoothstep(seed.x * 0.5, seed.x * 0.5 + 0.5, gathered);
    float arc = sin(travel * 3.14159);
    vec2 p = mix(
      sandBox.xy + sandPosition * sandBox.zw,
      carBox.xy + carPosition * carBox.zw,
      travel
    );
    p += arc * vec2(
      resolution.x * (0.04 + 0.20 * seed.y),
      resolution.y * (0.17 * sin(seed.z * 6.283 + time * 0.6 + p.y * 0.0035 / grainSize) - 0.07 * seed.w)
    );
    p += grainSize * (1.9 - 1.45 * calm) * vec2(
      sin(time * (0.8 + seed.y * 2.0) + seed.z * 40.0),
      cos(time * (0.7 + seed.w * 2.0) + seed.x * 50.0)
    );

    // Loose grains stream away downwind and fade.
    float fade = 1.0;
    if (max(step(0.86, seed.w), blowing) > 0.0) {
      float flight = fract(seed.x * 7.0 + seed.z + wind * (0.05 + 0.07 * seed.y));
      p += vec2(
        flight * flight * resolution.x * 0.42,
        (sin(seed.z * 30.0 + flight * 5.0) - 0.6) * flight * resolution.y * 0.09
      );
      fade = (1.0 - flight) * smoothstep(0.0, 0.12, flight);
      fade *= fade;
    }

    // The pointer pushes grains aside.
    vec2 away = p - pointer * resolution;
    float reach = resolution.y * 0.13;
    float push = exp(-dot(away, away) / (reach * reach)) * pointerPresence;
    p += normalize(away + 0.01) * push * reach * 0.55;

    float twinkle = 0.62 + 0.38 * sin(time * (1.0 + seed.y * 2.5) + seed.z * 60.0);
    colour = mix(sandColour, carColour, travel);
    colour.rgb *= strength * fade * twinkle * (0.85 + 0.4 * calm + push * 0.7 + arc * 0.35);
    colour.a = 1.0;

    gl_Position = vec4(p / resolution * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
    float size = grainSize * (1.05 + 1.5 * seed.y * seed.y + arc * 0.5);
    gl_PointSize = max(1.0, size * (blowing > 0.0 ? 1.25 : 1.0));
  }
`;

export const sandFragmentShader = glsl`
  precision mediump float;
  varying vec4 colour;

  void main() {
    float distance = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(colour.rgb * smoothstep(0.55, 0.12, distance), 1.0);
  }
`;
