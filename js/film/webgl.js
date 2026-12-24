/* Small helpers that hide the wordy parts of WebGL. */

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`Shader did not compile: ${gl.getShaderInfoLog(shader)}`);
  }
  return shader;
};

/**
 * Builds a program. Attributes get the positions 0, 1, 2… in the order given.
 * `set` accepts every uniform by name, as a number or an array of numbers.
 */
export const createProgram = (gl, vertexSource, fragmentSource, attributes) => {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentSource));
  attributes.forEach((name, index) => gl.bindAttribLocation(program, index, name));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Program did not link: ${gl.getProgramInfoLog(program)}`);
  }

  const locations = new Map();
  const locate = (name) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name);
  };
  const setters = { 2: 'uniform2fv', 3: 'uniform3fv', 4: 'uniform4fv' };

  return {
    use: () => gl.useProgram(program),
    set(values) {
      for (const [name, value] of Object.entries(values)) {
        if (Array.isArray(value)) gl[setters[value.length]](locate(name), value);
        else gl.uniform1f(locate(name), value);
      }
    },
    setTexture: (name, unit) => gl.uniform1i(locate(name), unit),
  };
};

export const createBuffer = (gl, data) => {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return buffer;
};

/** Points an attribute at a buffer. Bytes are read as 0 to 1. */
export const useBuffer = (gl, index, buffer, size, type = gl.FLOAT) => {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(index);
  gl.vertexAttribPointer(index, size, type, type === gl.UNSIGNED_BYTE, 0, 0);
};

export const bindTexture = (gl, unit, image) => {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
};

export const loadImage = async (url) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
};

/** A box in CSS pixels as the shader wants it: device pixels, in one array. */
export const toDevicePixels = ({ x, y, width, height }, ratio) =>
  [x, y, width, height].map((value) => value * ratio);
